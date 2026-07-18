import { APP_NAME } from "@shared/appMeta";
import { logoutKeepa, openKeepaLoginModal } from "../../keepaAuthUi.logical";
import { KeepaSettingsModal } from "../KeepaSettingsModal/KeepaSettingsModal";
import { TitleWithLogo } from "../TitleWithLogo/TitleWithLogo";
import { MerchantFilterModal } from "../MerchantFilterModal/MerchantFilterModal";
import { useMerchantWorkspace } from "./MerchantWorkspace.logical";
import { merchantWorkspaceCss } from "./MerchantWorkspace.style";
import type { WorkspaceTab } from "./MerchantWorkspace.type";
import { MerchantFormTabBasic } from "./MerchantFormTabBasic";
import { MerchantFormTabContract } from "./MerchantFormTabContract";
import { MerchantFormTabFinancial } from "./MerchantFormTabFinancial";
import { MerchantFormTabInternal } from "./MerchantFormTabInternal";

export function MerchantWorkspace() {
  const {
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
    mergedInvalidFieldIds,
    keepaSettingsOpen,
    setKeepaSettingsOpen,
    hasElectronApi,
    isFormReadOnly,
    isKeepaLoggedIn,
  } = useMerchantWorkspace();

  const tabButton = (id: WorkspaceTab, label: string) => (
    <button
      type="button"
      key={id}
      className={activeTab === id ? "mw-tab mw-tabActive" : "mw-tab"}
      onClick={() => setActiveTab(id)}
    >
      {label}
    </button>
  );

  return (
    <div className="mw-root">
      <style>{merchantWorkspaceCss}</style>
      <aside className="mw-sidebar">
        <TitleWithLogo className="mw-sidebarHead" logoSize="md">
          {APP_NAME}
        </TitleWithLogo>
        <div className="mw-sidebarActions">
          <button
            type="button"
            className={isKeepaLoggedIn ? "mw-sidebarActionBtn mw-sidebarActionBtnActive" : "mw-sidebarActionBtn"}
            onClick={() => {
              if (isKeepaLoggedIn) {
                void logoutKeepa();
                return;
              }
              openKeepaLoginModal();
            }}
            disabled={!hasElectronApi}
          >
            {isKeepaLoggedIn ? "خروج از Keepa" : "ورود به Keepa"}
          </button>
          <button
            type="button"
            className="mw-sidebarActionBtn"
            onClick={() => setKeepaSettingsOpen(true)}
            disabled={!hasElectronApi}
          >
            تنظیمات Keepa
          </button>
        </div>
        <div className="mw-searchRow">
          <input className="mw-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو..." />
          <button
            type="button"
            className={activeFilterCount > 0 ? "mw-filterBtn mw-filterBtnActive" : "mw-filterBtn"}
            onClick={() => setFilterModalOpen(true)}
            aria-label="فیلتر پرونده‌ها"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M3 6h18M6 12h12M10 18h4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {activeFilterCount > 0 ? <span className="mw-filterBadge">{activeFilterCount}</span> : null}
          </button>
        </div>
        <div className="mw-listWrap">
          <div className="mw-list">
          {filteredRecords.map((record) => (
            <div key={record.id} className={record.id === selectedId ? "mw-item mw-itemActive" : "mw-item"}>
              <button type="button" className="mw-itemMain" onClick={() => setSelectedId(record.id)}>
                <div className="mw-itemTitle">{record.title}</div>
                <div className="mw-itemSub">{record.form.storeOrBrand || "بدون نام فروشگاه"}</div>
                <div className="mw-itemDate">ثبت: {formatRecordCreatedJalali(record)}</div>
              </button>
              <button
                type="button"
                className="mw-itemDelete"
                aria-label="حذف پرونده"
                onClick={() => deleteMerchant(record.id)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7h12Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
          </div>
          <button type="button" className="mw-fab" onClick={addMerchant} aria-label="پذیرنده جدید" title="پذیرنده جدید">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </aside>

      <main className="mw-main">
        <div className="mw-toolbar">
          <input
            className="mw-titleInput"
            value={selected?.title ?? ""}
            disabled={!selected || isFormReadOnly}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="عنوان پرونده"
          />
          <button type="button" className="mw-btn mw-btnPrimary" onClick={() => void saveNow()} disabled={!hasElectronApi}>
            ذخیره
          </button>
          <button type="button" className="mw-btn mw-btnPrimary" onClick={() => void exportPdf()} disabled={!selected || !hasElectronApi}>
            خروجی PDF (MD-FR-02)
          </button>
          <button type="button" className="mw-btn mw-btnPrimary" onClick={() => void exportContractDocx()} disabled={!selected || !hasElectronApi}>
            خروجی Word قرارداد
          </button>
          <button
            type="button"
            className="mw-btn mw-btnAccent"
            onClick={() => void createMerchantInKeepa()}
            disabled={!selected || !hasElectronApi}
          >
            {selected?.keepaMerchantId != null ? "همگام‌سازی از Keepa" : "ساخت پذیرنده در سیستم"}
          </button>
        </div>

        <div className="mw-tabs">
          {tabButton("basic", "مشخصات پذیرنده")}
          {tabButton("contract", "اطلاعات قرارداد")}
          {tabButton("financial", "اطلاعات مالی")}
          {tabButton("internal", "تماس و داخلی")}
        </div>

        <div className="mw-body">
          {!selected ? (
            <div>پرونده‌ای انتخاب نشده است.</div>
          ) : (
            <>
              {isFormReadOnly ? (
                <div className="mw-banner mw-bannerWarn mw-fieldFull">
                  این پذیرنده در Keepa ثبت شده است. برای ویرایش پرونده وارد Keepa شوید.
                </div>
              ) : null}
              {activeTab === "basic" ? (
                <MerchantFormTabBasic
                  form={selected.form}
                  onChange={onFormChange}
                  invalidFieldIds={mergedInvalidFieldIds}
                  readOnly={isFormReadOnly}
                />
              ) : null}
              {activeTab === "contract" ? (
                <MerchantFormTabContract
                  form={selected.form}
                  onChange={onFormChange}
                  invalidFieldIds={mergedInvalidFieldIds}
                  readOnly={isFormReadOnly}
                />
              ) : null}
              {activeTab === "financial" ? (
                <MerchantFormTabFinancial
                  form={selected.form}
                  onChange={onFormChange}
                  invalidFieldIds={mergedInvalidFieldIds}
                  readOnly={isFormReadOnly}
                />
              ) : null}
              {activeTab === "internal" ? (
                <MerchantFormTabInternal
                  form={selected.form}
                  onChange={onFormChange}
                  invalidFieldIds={mergedInvalidFieldIds}
                  readOnly={isFormReadOnly}
                />
              ) : null}
              <div className="mw-checklist">
                <div className="mw-sectionTitle">چک‌لیست</div>
                {selected.checklist.map((item) => (
                  <div key={item.id} className="mw-checkRow">
                    <input
                      type="checkbox"
                      checked={item.done}
                      disabled={isFormReadOnly}
                      onChange={(e) => onChecklistChange(item.id, { done: e.target.checked })}
                    />
                    <div>{item.label}</div>
                    <input
                      className="mw-input"
                      value={item.note}
                      placeholder="یادداشت"
                      disabled={isFormReadOnly}
                      onChange={(e) => onChecklistChange(item.id, { note: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mw-status">{status}</div>
      </main>

      <MerchantFilterModal
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={clearDateFilter}
        activeFilterCount={activeFilterCount}
      />

      <KeepaSettingsModal open={keepaSettingsOpen} onClose={() => setKeepaSettingsOpen(false)} />
    </div>
  );
}
