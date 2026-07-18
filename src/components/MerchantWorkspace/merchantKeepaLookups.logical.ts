import { useCallback, useEffect, useState } from "react";
import type { KeepaCategoryNode, KeepaGeographyItem, KeepaSelectItem } from "@shared/keepa/keepaApi.type";
import { keepaLoadMerchantEnums } from "@shared/keepa/keepaEnumsApi.logical";
import { isKeepaAuthenticated } from "@shared/keepa/keepaAuthSession.logical";
import { registerKeepaSessionChangeHandler } from "../../keepaAuthUi.logical";
import {
  keepaGetBanks,
  keepaGetCategories,
  keepaGetCities,
  keepaGetProvinces,
} from "@shared/keepa/keepaMerchantsApi.logical";

export type MerchantKeepaLookups = {
  provinces: KeepaGeographyItem[];
  cities: KeepaGeographyItem[];
  categories: KeepaCategoryNode[];
  banks: KeepaSelectItem[];
  identityTypes: KeepaSelectItem[];
  legalTypes: KeepaSelectItem[];
  saleDisplayTypes: KeepaSelectItem[];
  merchantSalesChannelTypes: KeepaSelectItem[];
  saleInPersonTypes: KeepaSelectItem[];
  saleCashTypes: KeepaSelectItem[];
  acceptorAttractionTypes: KeepaSelectItem[];
  positionConnectorTypes: KeepaSelectItem[];
  enumsReady: boolean;
  authLookupsReady: boolean;
  isKeepaLoggedIn: boolean;
  loading: boolean;
  loadError: string;
  reloadLookups: () => Promise<void>;
};

export function useMerchantKeepaLookups(provinceId: number | null): MerchantKeepaLookups {
  const [provinces, setProvinces] = useState<KeepaGeographyItem[]>([]);
  const [cities, setCities] = useState<KeepaGeographyItem[]>([]);
  const [categories, setCategories] = useState<KeepaCategoryNode[]>([]);
  const [banks, setBanks] = useState<KeepaSelectItem[]>([]);
  const [identityTypes, setIdentityTypes] = useState<KeepaSelectItem[]>([]);
  const [legalTypes, setLegalTypes] = useState<KeepaSelectItem[]>([]);
  const [saleDisplayTypes, setSaleDisplayTypes] = useState<KeepaSelectItem[]>([]);
  const [merchantSalesChannelTypes, setMerchantSalesChannelTypes] = useState<KeepaSelectItem[]>([]);
  const [saleInPersonTypes, setSaleInPersonTypes] = useState<KeepaSelectItem[]>([]);
  const [saleCashTypes, setSaleCashTypes] = useState<KeepaSelectItem[]>([]);
  const [acceptorAttractionTypes, setAcceptorAttractionTypes] = useState<KeepaSelectItem[]>([]);
  const [positionConnectorTypes, setPositionConnectorTypes] = useState<KeepaSelectItem[]>([]);
  const [enumsReady, setEnumsReady] = useState(false);
  const [authLookupsReady, setAuthLookupsReady] = useState(false);
  const [isKeepaLoggedIn, setIsKeepaLoggedIn] = useState(() => isKeepaAuthenticated());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadPublicLookups = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [provinceList, enums] = await Promise.all([keepaGetProvinces(), keepaLoadMerchantEnums()]);
      setProvinces(provinceList);
      setIdentityTypes(enums.identityTypes);
      setLegalTypes(enums.legalTypes);
      setSaleDisplayTypes(enums.saleDisplayTypes);
      setMerchantSalesChannelTypes(enums.merchantSalesChannelTypes);
      setSaleInPersonTypes(enums.saleInPersonTypes);
      setSaleCashTypes(enums.saleCashTypes);
      setAcceptorAttractionTypes(enums.acceptorAttractionTypes);
      setPositionConnectorTypes(enums.positionConnectorTypes);
      setEnumsReady(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "بارگذاری لیست‌ها ناموفق بود";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAuthLookups = useCallback(async () => {
    if (!isKeepaAuthenticated()) {
      setCategories([]);
      setBanks([]);
      setAuthLookupsReady(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const [categoryList, bankList] = await Promise.all([keepaGetCategories(), keepaGetBanks()]);
      setCategories(categoryList);
      setBanks(bankList);
      setAuthLookupsReady(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "بارگذاری دسته‌بندی و بانک ناموفق بود";
      setLoadError(message);
      setAuthLookupsReady(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const reloadLookups = useCallback(async () => {
    await loadPublicLookups();
    await loadAuthLookups();
  }, [loadAuthLookups, loadPublicLookups]);

  useEffect(() => {
    void loadPublicLookups();
  }, [loadPublicLookups]);

  useEffect(() => {
    void loadAuthLookups();
  }, [loadAuthLookups]);

  useEffect(() => {
    return registerKeepaSessionChangeHandler(() => {
      setIsKeepaLoggedIn(isKeepaAuthenticated());
      void reloadLookups();
    });
  }, [reloadLookups]);

  useEffect(() => {
    if (!provinceId) {
      setCities([]);
      return;
    }
    void (async () => {
      try {
        const list = await keepaGetCities(provinceId);
        setCities(list);
      } catch {
        setCities([]);
      }
    })();
  }, [provinceId]);

  return {
    provinces,
    cities,
    categories,
    banks,
    identityTypes,
    legalTypes,
    saleDisplayTypes,
    merchantSalesChannelTypes,
    saleInPersonTypes,
    saleCashTypes,
    acceptorAttractionTypes,
    positionConnectorTypes,
    enumsReady,
    authLookupsReady,
    isKeepaLoggedIn,
    loading,
    loadError,
    reloadLookups,
  };
}

export function flattenCategoryOptions(nodes: KeepaCategoryNode[]): { id: number; label: string }[] {
  const result: { id: number; label: string }[] = [];
  for (const node of nodes) {
    if (node.items?.length) {
      for (const child of node.items) {
        result.push({ id: child.id, label: `${node.title} / ${child.title}` });
      }
    } else {
      result.push({ id: node.id, label: node.title });
    }
  }
  return result;
}
