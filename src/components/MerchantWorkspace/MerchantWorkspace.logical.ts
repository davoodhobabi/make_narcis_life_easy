import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  formatJalali,
  isoToJalali,
  jalaliKey,
  merchantRecordJalaliKey,
  parseJalaliInput,
} from "@shared/jalaaliDate/jalaaliDate.logical";
import type {
  ChecklistItem,
  MerchantRecord,
  MerchantRegistrationForm,
  MerchantsFilePayload,
} from "@shared/merchantRegistration.type";
import {
  contractValidationFieldIds,
  firstContractValidationTab,
  formatContractValidationMessage,
  validateMerchantContractForm,
} from "@shared/merchantContractValidation/merchantContractValidation.logical";
import type { ContractFormFieldId } from "@shared/merchantContractValidation/merchantContractValidation.type";
import { KeepaApiError, KeepaAuthRequiredError } from "@shared/keepa/keepaApi.type";
import { isKeepaAuthenticated } from "@shared/keepa/keepaAuthSession.logical";
import { ensureKeepaMerchantImageReferences } from "@shared/keepa/ensureKeepaMerchantImageReferences.logical";
import { keepaCreateMerchant } from "@shared/keepa/keepaMerchantsApi.logical";
import { isMerchantFormReadOnly } from "@shared/keepa/merchantFormReadOnly.logical";
import { mapNarcisFormToMerchantsRequest } from "@shared/keepa/mapNarcisFormToMerchantsRequest.logical";
import { ensureShebaInquiryForCreate, mergeShebaInquiryReset } from "@shared/keepa/shebaInquiry.logical";
import { fetchAndMergeKeepaMerchantRecord } from "@shared/keepa/syncMerchantRecordFromKeepa.logical";
import {
  firstKeepaValidationTab,
  formatKeepaValidationMessage,
  keepaValidationFieldIds,
  validateMerchantForKeepaApi,
} from "@shared/keepa/validateMerchantForKeepaApi.logical";
import type { KeepaFormFieldId } from "@shared/keepa/validateMerchantForKeepaApi.type";
import { requestKeepaLogin, useKeepaAuthState } from "../../keepaAuthUi.logical";
import {
  createEmptyForm,
  createNewMerchantRecord,
  normalizeMerchantForm,
  normalizeMerchantRecord,
} from "../../merchantDefaults";
import type { WorkspaceTab } from "./MerchantWorkspace.type";

function sortMerchantsNewestFirst(list: MerchantRecord[]): MerchantRecord[] {
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function matchesJalaliRange(record: MerchantRecord, fromKey: number | null, toKey: number | null): boolean {
  if (fromKey === null && toKey === null) return true;
  const recordKey = merchantRecordJalaliKey(record);
  if (recordKey === null) return false;
  if (fromKey !== null && recordKey < fromKey) return false;
  if (toKey !== null && recordKey > toKey) return false;
  return true;
}

function applyFormPatch(record: MerchantRecord, patch: Partial<MerchantRegistrationForm>): MerchantRecord {
  return {
    ...record,
    updatedAt: new Date().toISOString(),
    form: { ...record.form, ...mergeShebaInquiryReset(patch) },
  };
}

function hasElectronApi(): boolean {
  return typeof window !== "undefined" && Boolean(window.electronApi);
}

export function useMerchantWorkspace() {
  const isKeepaLoggedIn = useKeepaAuthState();
  const [records, setRecords] = useState<MerchantRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("basic");
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [status, setStatus] = useState("");
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selected = useMemo(() => records.find((r) => r.id === selectedId) ?? null, [records, selectedId]);

  const isFormReadOnly = useMemo(
    () => isMerchantFormReadOnly(selected, isKeepaLoggedIn),
    [selected, isKeepaLoggedIn],
  );

  const dateFromKey = useMemo(() => {
    const parsed = parseJalaliInput(dateFrom);
    return parsed ? jalaliKey(parsed) : null;
  }, [dateFrom]);

  const dateToKey = useMemo(() => {
    const parsed = parseJalaliInput(dateTo);
    return parsed ? jalaliKey(parsed) : null;
  }, [dateTo]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = sortMerchantsNewestFirst(records);
    return sorted.filter((r) => {
      const matchesQuery =
        !q || r.title.toLowerCase().includes(q) || r.form.storeOrBrand.toLowerCase().includes(q);
      const matchesDate = matchesJalaliRange(r, dateFromKey, dateToKey);
      return matchesQuery && matchesDate;
    });
  }, [records, query, dateFromKey, dateToKey]);

  const formatRecordCreatedJalali = useCallback((record: MerchantRecord): string => {
    const jalali = isoToJalali(record.createdAt);
    return jalali ? formatJalali(jalali) : "—";
  }, []);

  const clearDateFilter = useCallback(() => {
    setDateFrom("");
    setDateTo("");
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (dateFromKey !== null) count += 1;
    if (dateToKey !== null) count += 1;
    return count;
  }, [dateFromKey, dateToKey]);

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [contractInvalidFieldIds, setContractInvalidFieldIds] = useState<Set<ContractFormFieldId>>(new Set());
  const [keepaInvalidFieldIds, setKeepaInvalidFieldIds] = useState<Set<KeepaFormFieldId>>(new Set());
  const [keepaSettingsOpen, setKeepaSettingsOpen] = useState(false);

  const persist = useCallback(async (next: MerchantRecord[]) => {
    if (!hasElectronApi()) return;
    const payload: MerchantsFilePayload = { version: 1, records: next };
    await window.electronApi.saveMerchants(payload);
  }, []);

  const schedulePersist = useCallback(
    (next: MerchantRecord[]) => {
      if (persistTimer.current) clearTimeout(persistTimer.current);
      persistTimer.current = setTimeout(() => {
        void persist(next);
      }, 700);
    },
    [persist],
  );

  useEffect(() => {
    void (async () => {
      if (!hasElectronApi()) {
        setStatus("برای ذخیره و خروجی، اپ را با npm run dev:full اجرا کنید.");
        const sample = createNewMerchantRecord();
        setRecords([sample]);
        setSelectedId(sample.id);
        return;
      }
      const data = await window.electronApi.loadMerchants();
      let list = sortMerchantsNewestFirst(data.records.map((r) => normalizeMerchantRecord(r)));
      if (!list.length) {
        list = [createNewMerchantRecord()];
        await window.electronApi.saveMerchants({ version: 1, records: list });
      }
      setRecords(list);
      setSelectedId(list[0]?.id ?? null);
      setContractInvalidFieldIds(new Set());
      setKeepaInvalidFieldIds(new Set());
      setStatus("آماده");
    })();
  }, []);

  useEffect(() => {
    setContractInvalidFieldIds(new Set());
    setKeepaInvalidFieldIds(new Set());
  }, [selectedId]);

  const updateRecords = useCallback(
    (updater: (prev: MerchantRecord[]) => MerchantRecord[], options?: { skipPersist?: boolean }) => {
      setRecords((prev) => {
        const next = updater(prev);
        if (!options?.skipPersist) {
          schedulePersist(next);
        }
        return next;
      });
    },
    [schedulePersist],
  );

  const onFormChange = useCallback(
    (patch: Partial<MerchantRegistrationForm>) => {
      if (!selected || isFormReadOnly) return;
      const nextPatch = { ...patch };
      if ("personType" in patch || "legalTypeId" in patch || "legalEntityType" in patch) {
        setContractInvalidFieldIds(new Set());
        setKeepaInvalidFieldIds(new Set());
      } else {
        setContractInvalidFieldIds((prev) => {
          if (!prev.size) return prev;
          const next = new Set(prev);
          for (const key of Object.keys(patch) as ContractFormFieldId[]) {
            next.delete(key);
          }
          return next;
        });
        setKeepaInvalidFieldIds((prev) => {
          if (!prev.size) return prev;
          const next = new Set(prev);
          for (const key of Object.keys(patch) as KeepaFormFieldId[]) {
            next.delete(key);
          }
          return next;
        });
      }
      updateRecords((prev) => prev.map((r) => (r.id === selected.id ? applyFormPatch(r, nextPatch) : r)));
    },
    [isFormReadOnly, selected, updateRecords],
  );

  const onTitleChange = useCallback(
    (title: string) => {
      if (!selected || isFormReadOnly) return;
      updateRecords((prev) =>
        prev.map((r) => (r.id === selected.id ? { ...r, title, updatedAt: new Date().toISOString() } : r)),
      );
    },
    [isFormReadOnly, selected, updateRecords],
  );

  const onChecklistChange = useCallback(
    (id: string, patch: Partial<ChecklistItem>) => {
      if (!selected || isFormReadOnly) return;
      updateRecords((prev) =>
        prev.map((r) => {
          if (r.id !== selected.id) return r;
          const checklist = r.checklist.map((item) => {
            if (item.id !== id) return item;
            const done = patch.done ?? item.done;
            const doneAt = done ? item.doneAt ?? new Date().toISOString() : null;
            return { ...item, ...patch, doneAt };
          });
          return { ...r, checklist, updatedAt: new Date().toISOString() };
        }),
      );
    },
    [isFormReadOnly, selected, updateRecords],
  );

  const addMerchant = useCallback(() => {
    const created = createNewMerchantRecord();
    updateRecords((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setActiveTab("basic");
    setStatus("پذیرنده جدید اضافه شد");
  }, [updateRecords]);

  const deleteMerchant = useCallback(
    (id: string) => {
      const ok = window.confirm("این پرونده حذف شود؟");
      if (!ok) return;
      setRecords((prev) => {
        const next = prev.filter((r) => r.id !== id);
        const finalList = next.length ? next : [createNewMerchantRecord()];
        schedulePersist(finalList);
        const sortedRemaining = sortMerchantsNewestFirst(next.length ? next : finalList);
        const nextSelectedId =
          selectedId === id ? sortedRemaining[0]?.id ?? null : selectedId ?? sortedRemaining[0]?.id ?? null;
        queueMicrotask(() => setSelectedId(nextSelectedId));
        return finalList;
      });
      setStatus("حذف شد");
    },
    [selectedId, schedulePersist],
  );

  const saveNow = useCallback(async () => {
    if (!hasElectronApi()) return;
    await window.electronApi.saveMerchants({ version: 1, records });
    setStatus("ذخیره شد");
  }, [records]);

  const exportPdf = useCallback(async () => {
    if (!selected || !hasElectronApi()) return;
    setStatus("در حال ساخت PDF...");
    try {
      const res = await window.electronApi.savePdfReport(normalizeMerchantRecord(selected));
      if (res.ok && res.path) {
        setStatus(`فرم PDF ذخیره شد: ${res.path}`);
        void window.electronApi.openPathInOs(res.path);
      } else if (res.canceled) {
        setStatus("");
      } else {
        setStatus(res.error ? `خطا در PDF: ${res.error}` : "ذخیره PDF ناموفق بود");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "خطای ناشناخته";
      setStatus(`خطا در PDF: ${message}`);
    }
  }, [selected]);

  const exportContractDocx = useCallback(async () => {
    if (!selected || !hasElectronApi()) return;

    const recordForExport = normalizeMerchantRecord(selected);
    const validation = validateMerchantContractForm(recordForExport.form);
    if (!validation.valid) {
      const invalidIds = contractValidationFieldIds(validation.issues);
      setContractInvalidFieldIds(invalidIds);
      const firstTab = firstContractValidationTab(validation.issues);
      if (firstTab) setActiveTab(firstTab);
      setStatus(formatContractValidationMessage(validation.issues));
      return;
    }

    setContractInvalidFieldIds(new Set());
    setStatus("در حال ساخت قرارداد Word...");
    try {
      const res = await window.electronApi.saveContractDocx(recordForExport);
      if (res.ok && res.path) {
        setStatus(`قرارداد Word ذخیره شد: ${res.path}`);
        void window.electronApi.openPathInOs(res.path);
      } else if (res.canceled) {
        setStatus("");
      } else {
        setStatus(res.error ? `خطا در Word: ${res.error}` : "ذخیره قرارداد ناموفق بود");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "خطای ناشناخته";
      setStatus(`خطا در Word: ${message}`);
    }
  }, [selected]);

  const mergedInvalidFieldIds = useMemo(() => {
    const merged = new Set<string>(contractInvalidFieldIds);
    keepaInvalidFieldIds.forEach((id) => merged.add(id));
    return merged;
  }, [contractInvalidFieldIds, keepaInvalidFieldIds]);

  const syncSelectedFromKeepa = useCallback(
    async (record: MerchantRecord, keepaMerchantId: number): Promise<void> => {
      const merged = await fetchAndMergeKeepaMerchantRecord(record, keepaMerchantId);
      updateRecords((prev) => prev.map((r) => (r.id === record.id ? merged : r)));
    },
    [updateRecords],
  );

  const createMerchantInKeepa = useCallback(async () => {
    if (!selected || !hasElectronApi()) return;

    const ensureLoggedIn = async (): Promise<boolean> => {
      if (isKeepaAuthenticated()) {
        return true;
      }
      try {
        await requestKeepaLogin();
        return isKeepaAuthenticated();
      } catch (error) {
        if (error instanceof Error && error.message === "KEEPA_LOGIN_CANCELED") {
          return false;
        }
        throw error;
      }
    };

    const runSyncOnly = async (): Promise<void> => {
      const keepaMerchantId = selected.keepaMerchantId;
      if (!keepaMerchantId) {
        return;
      }
      setStatus("در حال همگام‌سازی از Keepa...");
      await syncSelectedFromKeepa(selected, keepaMerchantId);
      setStatus("داده‌های پرونده از Keepa به‌روزرسانی شد");
    };

    if (selected.keepaMerchantId != null) {
      try {
        if (!(await ensureLoggedIn())) {
          setStatus("");
          return;
        }
        await runSyncOnly();
      } catch (error) {
        const message =
          error instanceof KeepaApiError
            ? error.details
            : error instanceof Error
              ? error.message
              : "خطای ناشناخته";
        setStatus(`خطا در همگام‌سازی: ${message}`);
      }
      return;
    }

    const validation = validateMerchantForKeepaApi(selected.form);
    if (!validation.valid) {
      setKeepaInvalidFieldIds(keepaValidationFieldIds(validation.issues));
      const tab = firstKeepaValidationTab(validation.issues);
      if (tab) setActiveTab(tab);
      setStatus(formatKeepaValidationMessage(validation.issues));
      return;
    }

    setKeepaInvalidFieldIds(new Set());

    const submitCreate = async (): Promise<void> => {
      const imageRefs = await ensureKeepaMerchantImageReferences(selected.form);
      const formForApi = normalizeMerchantForm({
        ...selected.form,
        logoFileReference: imageRefs.logoFileReference,
        coverFileReference: imageRefs.coverFileReference,
      });

      if (!imageRefs.logoFileReference.trim() || !imageRefs.coverFileReference.trim()) {
        throw new Error("آپلود لوگو و کاور برای ساخت پذیرنده در Keepa الزامی است");
      }

      const formWithShebaInquiry = await ensureShebaInquiryForCreate(formForApi);
      const body = mapNarcisFormToMerchantsRequest(formWithShebaInquiry);
      const keepaMerchantId = await keepaCreateMerchant(body);

      const recordWithRefs: MerchantRecord = {
        ...selected,
        form: formWithShebaInquiry,
      };
      await syncSelectedFromKeepa(recordWithRefs, keepaMerchantId);
    };

    try {
      if (!(await ensureLoggedIn())) {
        setStatus("");
        return;
      }
      setStatus("در حال ثبت پذیرنده در سیستم...");
      await submitCreate();
      setStatus("پذیرنده در سیستم Keepa ثبت شد و داده‌های پرونده به‌روزرسانی شد");
    } catch (error) {
      if (error instanceof KeepaAuthRequiredError) {
        setStatus("");
        try {
          if (!(await ensureLoggedIn())) {
            return;
          }
          setStatus("در حال ثبت پذیرنده در سیستم...");
          await submitCreate();
          setStatus("پذیرنده در سیستم Keepa ثبت شد و داده‌های پرونده به‌روزرسانی شد");
        } catch (retryError) {
          if (
            retryError instanceof KeepaAuthRequiredError ||
            (retryError instanceof Error && retryError.message === "KEEPA_LOGIN_CANCELED")
          ) {
            setStatus("");
            return;
          }
          const message = retryError instanceof Error ? retryError.message : "خطای ناشناخته";
          setStatus(`خطا در ثبت: ${message}`);
        }
        return;
      }
      if (error instanceof Error && error.message === "KEEPA_LOGIN_CANCELED") {
        setStatus("");
        return;
      }
      const message =
        error instanceof KeepaApiError
          ? error.details
          : error instanceof Error
            ? error.message
            : "خطای ناشناخته";
      setStatus(`خطا در ثبت: ${message}`);
    }
  }, [selected, syncSelectedFromKeepa]);

  return {
    records,
    filteredRecords,
    selected,
    selectedId,
    setSelectedId,
    activeTab,
    setActiveTab,
    query,
    setQuery,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    clearDateFilter,
    activeFilterCount,
    filterModalOpen,
    setFilterModalOpen,
    formatRecordCreatedJalali,
    status,
    onFormChange,
    onTitleChange,
    onChecklistChange,
    addMerchant,
    deleteMerchant,
    saveNow,
    exportPdf,
    exportContractDocx,
    createMerchantInKeepa,
    contractInvalidFieldIds,
    keepaInvalidFieldIds,
    mergedInvalidFieldIds,
    keepaSettingsOpen,
    setKeepaSettingsOpen,
    hasElectronApi: hasElectronApi(),
    isFormReadOnly,
    isKeepaLoggedIn,
  };
}
