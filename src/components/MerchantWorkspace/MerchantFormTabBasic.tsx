import { useEffect } from "react";
import { JalaliDatePicker } from "../JalaliDatePicker/JalaliDatePicker";
import { KeepaImageUploadField } from "./KeepaImageUploadField/KeepaImageUploadField";
import type { MerchantFormTabBasicProps } from "./MerchantFormTabBasic.type";
import { merchantFormTabBasicStyles } from "./MerchantFormTabBasic.style";
import { MerchantEnumSelect } from "./MerchantEnumSelect";
import {
  fieldClass,
  inputClass,
  inputLtrClass,
  isFieldInvalid,
  labelClass,
  plainInputLtrClass,
  textareaClass,
} from "./merchantFormField.class";
import { MerchantSaleChannelsSection } from "./MerchantSaleChannelsSection/MerchantSaleChannelsSection";
import { syncLegalFieldsFromKeepaEnums } from "./merchantKeepaFormSync.logical";
import { KeepaLoginPrompt } from "../KeepaLoginPrompt/KeepaLoginPrompt";
import { flattenCategoryOptions, useMerchantKeepaLookups } from "./merchantKeepaLookups.logical";

export function MerchantFormTabBasic({ form, onChange, invalidFieldIds, readOnly }: MerchantFormTabBasicProps) {
  void merchantFormTabBasicStyles;
  const isNatural = form.legalEntityType === "natural";
  const isLegal = form.legalEntityType === "private_legal" || form.legalEntityType === "state_legal";
  const inv = (id: string) => isFieldInvalid(invalidFieldIds, id);
  const {
    provinces,
    cities,
    categories,
    identityTypes,
    legalTypes,
    merchantSalesChannelTypes,
    saleInPersonTypes,
    saleCashTypes,
    acceptorAttractionTypes,
    enumsReady,
    authLookupsReady,
    loading,
    loadError,
    reloadLookups,
    isKeepaLoggedIn,
  } = useMerchantKeepaLookups(form.provinceId);
  const enumPending = loading && !enumsReady;
  const enumEmptyHint = enumPending ? "در حال بارگذاری..." : "بارگذاری ناموفق — دوباره تلاش کنید";
  const isLegalPerson = form.personType === 1;
  const categoryOptions = flattenCategoryOptions(categories);
  const selectedCategoryId = form.categoryIds[0]?.[0] ?? "";
  const onCategoryChange = (raw: string) => {
    const id = Number(raw);
    if (!id) {
      onChange({ categoryIds: [], storeCategoryLabel: "" });
      return;
    }
    const option = categoryOptions.find((item) => item.id === id);
    onChange({ categoryIds: [[id]], storeCategoryLabel: option?.label ?? "" });
  };

  useEffect(() => {
    if (readOnly || form.storeCategoryLabel.trim() || form.categoryIds.length === 0 || categoryOptions.length === 0) {
      return;
    }
    const selectedId = form.categoryIds[0]?.[0];
    if (!selectedId) {
      return;
    }
    const option = categoryOptions.find((item) => item.id === selectedId);
    if (option?.label) {
      onChange({ storeCategoryLabel: option.label });
    }
  }, [categoryOptions, form.categoryIds, form.storeCategoryLabel, onChange, readOnly]);

  return (
    <fieldset className="mw-form mw-formFieldset" disabled={readOnly}>
      <div className="mw-grid">
        <div className="mw-sectionTitle">مشخصات پذیرنده</div>

        {loadError ? (
          <div className="mw-banner mw-fieldFull">
            <span>{loadError}</span>
            <button type="button" className="mw-btn" onClick={() => void reloadLookups()}>
              بارگذاری مجدد
            </button>
          </div>
        ) : null}
        {loading ? (
          <div className="mw-banner mw-bannerInfo mw-fieldFull">در حال بارگذاری لیست‌ها از سرور Keepa...</div>
        ) : null}

        <div className="mw-formSection">
          <div className="mw-formSectionHead">نوع پذیرنده</div>
          <div className="mw-formSectionGrid">
      <div className={fieldClass(inv("personType"))}>
        <label className={labelClass(inv("personType"))} htmlFor="personType">
          نوع شخص
        </label>
        {identityTypes.length === 0 ? (
          <div className="mw-label">{enumEmptyHint}</div>
        ) : (
          <MerchantEnumSelect
            id="personType"
            invalid={inv("personType")}
            value={form.personType || ""}
            options={identityTypes.map((item) => ({ value: item.key, label: item.value }))}
            onChange={(raw) => {
              const key = Number(raw);
              if (!key) return;
              onChange(syncLegalFieldsFromKeepaEnums(key, form.legalTypeId, legalTypes));
            }}
          />
        )}
      </div>

      {isLegalPerson ? (
        <div className={fieldClass(inv("legalTypeId"))}>
          <label className={labelClass(inv("legalTypeId"))} htmlFor="legalTypeId">
            نوع شخصیت حقوقی
          </label>
          {legalTypes.length === 0 ? (
            <div className="mw-label">{enumEmptyHint}</div>
          ) : (
            <MerchantEnumSelect
              id="legalTypeId"
              invalid={inv("legalTypeId")}
              value={form.legalTypeId ?? ""}
              options={legalTypes.map((item) => ({ value: item.key, label: item.value }))}
              onChange={(raw) => {
                const key = Number(raw) || null;
                if (!key) return;
                onChange(syncLegalFieldsFromKeepaEnums(form.personType, key, legalTypes));
              }}
            />
          )}
        </div>
      ) : null}
          </div>
        </div>

        <div className="mw-formSection">
          <div className="mw-formSectionHead">فروش و جذب</div>
          <MerchantSaleChannelsSection
            form={form}
            invalidFieldIds={invalidFieldIds}
            merchantSalesChannelTypes={merchantSalesChannelTypes}
            saleInPersonTypes={saleInPersonTypes}
            saleCashTypes={saleCashTypes}
            enumEmptyHint={enumEmptyHint}
            onChange={onChange}
          />
          <div className="mw-formSectionGrid mw-formSectionGridSpaced">
      <div className={fieldClass(inv("acceptorAttractionType"))}>
        <label className={labelClass(inv("acceptorAttractionType"))} htmlFor="acceptorAttractionType">
          نحوه جذب پذیرنده
        </label>
        {acceptorAttractionTypes.length === 0 ? (
          <p className="mw-hint">{enumEmptyHint}</p>
        ) : (
          <MerchantEnumSelect
            id="acceptorAttractionType"
            invalid={inv("acceptorAttractionType")}
            value={form.acceptorAttractionType || ""}
            options={acceptorAttractionTypes.map((item) => ({ value: item.key, label: item.value }))}
            onChange={(raw) => {
              const key = Number(raw);
              if (!key) return;
              onChange({ acceptorAttractionType: key });
            }}
          />
        )}
      </div>
          </div>
        </div>

        <div className="mw-formSection">
          <div className="mw-formSectionHead">اطلاعات هویتی و تماس</div>
          <div className="mw-formSectionGrid">
      <div className={fieldClass(inv("personOrCompanyName"))}>
        <label className={labelClass(inv("personOrCompanyName"))} htmlFor="personOrCompanyName">
          نام شخص (حقیقی/حقوقی)
        </label>
        <input
          id="personOrCompanyName"
          className={inputClass(inv("personOrCompanyName"))}
          value={form.personOrCompanyName}
          onChange={(e) => onChange({ personOrCompanyName: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("storeOrBrand"))}>
        <label className={labelClass(inv("storeOrBrand"))} htmlFor="storeOrBrand">
          فروشگاه یا برند
        </label>
        <input
          id="storeOrBrand"
          className={inputClass(inv("storeOrBrand"))}
          value={form.storeOrBrand}
          onChange={(e) => onChange({ storeOrBrand: e.target.value })}
        />
      </div>

      {isNatural ? (
        <div className={fieldClass(inv("fatherName"))}>
          <label className={labelClass(inv("fatherName"))} htmlFor="fatherName">
            نام پدر
          </label>
          <input
            id="fatherName"
            className={inputClass(inv("fatherName"))}
            value={form.fatherName}
            onChange={(e) => onChange({ fatherName: e.target.value })}
          />
        </div>
      ) : null}

      {isNatural ? (
        <div className={fieldClass(inv("individualBirthDate"))}>
          <label className={labelClass(inv("individualBirthDate"))} htmlFor="individualBirthDate">
            تاریخ تولد
          </label>
          <JalaliDatePicker
            id="individualBirthDate"
            value={form.individualBirthDate}
            onChange={(value) => onChange({ individualBirthDate: value })}
            placeholder="۱۴۰۰/۰۱/۰۱"
            invalid={inv("individualBirthDate")}
          />
        </div>
      ) : null}

      {isLegal ? (
        <>
          <div className={fieldClass(inv("legalEstablishmentDate"))}>
            <label className={labelClass(inv("legalEstablishmentDate"))} htmlFor="legalEstablishmentDate">
              تاریخ ثبت شرکت
            </label>
            <JalaliDatePicker
              id="legalEstablishmentDate"
              value={form.legalEstablishmentDate}
              onChange={(value) => onChange({ legalEstablishmentDate: value })}
              placeholder="۱۴۰۰/۰۱/۰۱"
              invalid={inv("legalEstablishmentDate")}
            />
          </div>
          <div className={fieldClass(inv("ceoName"))}>
            <label className={labelClass(inv("ceoName"))} htmlFor="ceoName">
              نام مدیرعامل
            </label>
            <input
              id="ceoName"
              className={inputClass(inv("ceoName"))}
              value={form.ceoName}
              onChange={(e) => onChange({ ceoName: e.target.value })}
            />
          </div>
          <div className={fieldClass(inv("companyRegistration"))}>
            <label className={labelClass(inv("companyRegistration"))} htmlFor="companyRegistration">
              شماره ثبت شرکت
            </label>
            <input
              id="companyRegistration"
              className={inputLtrClass(inv("companyRegistration"))}
              value={form.companyRegistration}
              onChange={(e) => onChange({ companyRegistration: e.target.value })}
            />
          </div>
          <div className={fieldClass(inv("companyEconomicCode"))}>
            <label className={labelClass(inv("companyEconomicCode"))} htmlFor="companyEconomicCode">
              کد اقتصادی
            </label>
            <input
              id="companyEconomicCode"
              className={inputLtrClass(inv("companyEconomicCode"))}
              value={form.companyEconomicCode}
              onChange={(e) => onChange({ companyEconomicCode: e.target.value })}
            />
          </div>
        </>
      ) : (
        <div className={fieldClass(inv("ceoName"))}>
          <label className={labelClass(inv("ceoName"))} htmlFor="ceoName">
            نام مدیرعامل
          </label>
          <input id="ceoName" className={inputClass(inv("ceoName"))} value={form.ceoName} onChange={(e) => onChange({ ceoName: e.target.value })} />
        </div>
      )}

      <div className={fieldClass(inv("nationalId"))}>
        <label className={labelClass(inv("nationalId"))} htmlFor="nationalId">
          شناسه/کد ملی
        </label>
        <input
          id="nationalId"
          className={inputLtrClass(inv("nationalId"))}
          value={form.nationalId}
          onChange={(e) => onChange({ nationalId: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("phonePrimary"))}>
        <label className={labelClass(inv("phonePrimary"))} htmlFor="phonePrimary">
          شماره تماس
        </label>
        <input
          id="phonePrimary"
          className={inputLtrClass(inv("phonePrimary"))}
          inputMode="tel"
          value={form.phonePrimary}
          onChange={(e) => onChange({ phonePrimary: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("representativeName"))}>
        <label className={labelClass(inv("representativeName"))} htmlFor="representativeName">
          نام نماینده (مسئول پیگیری)
        </label>
        <input
          id="representativeName"
          className={inputClass(inv("representativeName"))}
          value={form.representativeName}
          onChange={(e) => onChange({ representativeName: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("representativePhone"))}>
        <label className={labelClass(inv("representativePhone"))} htmlFor="representativePhone">
          شماره تماس نماینده
        </label>
        <input
          id="representativePhone"
          className={inputLtrClass(inv("representativePhone"))}
          inputMode="tel"
          value={form.representativePhone}
          onChange={(e) => onChange({ representativePhone: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("postalCode"))}>
        <label className={labelClass(inv("postalCode"))} htmlFor="postalCode">
          کدپستی
        </label>
        <input
          id="postalCode"
          className={inputLtrClass(inv("postalCode"))}
          inputMode="numeric"
          value={form.postalCode}
          onChange={(e) => onChange({ postalCode: e.target.value })}
        />
      </div>

      <div className={`${fieldClass(inv("postalAddress"))} mw-fieldFull`}>
        <label className={labelClass(inv("postalAddress"))} htmlFor="postalAddress">
          آدرس پستی
        </label>
        <textarea
          id="postalAddress"
          className={textareaClass(inv("postalAddress"))}
          value={form.postalAddress}
          onChange={(e) => onChange({ postalAddress: e.target.value })}
        />
      </div>
          </div>
        </div>

        <div className="mw-formSection">
          <div className="mw-formSectionHead">همکاری‌ها</div>
          <div className="mw-formSectionGrid">
      <div className="mw-field">
        <div className="mw-label">همکاری با سایت ساز</div>
        <div className="mw-inline">
          <label className="mw-inline">
            <input
              type="checkbox"
              checked={form.siteBuilderCooperation}
              onChange={(e) => onChange({ siteBuilderCooperation: e.target.checked })}
            />
            بله
          </label>
        </div>
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="siteBuilderName">
          نام سایت ساز
        </label>
        <input
          id="siteBuilderName"
          className="mw-input"
          value={form.siteBuilderName}
          onChange={(e) => onChange({ siteBuilderName: e.target.value })}
        />
      </div>

      <div className="mw-field mw-fieldFull">
        <label className="mw-label" htmlFor="siteBuilderNotes">
          توضیحات سایت ساز
        </label>
        <textarea
          id="siteBuilderNotes"
          className="mw-textarea"
          value={form.siteBuilderNotes}
          onChange={(e) => onChange({ siteBuilderNotes: e.target.value })}
        />
      </div>

      <div className="mw-field">
        <div className="mw-label">صندوق فروشگاهی</div>
        <label className="mw-inline">
          <input
            type="checkbox"
            checked={form.posFundEnabled}
            onChange={(e) => onChange({ posFundEnabled: e.target.checked })}
          />
          بله
        </label>
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="posFundName">
          نام صندوق
        </label>
        <input
          id="posFundName"
          className="mw-input"
          value={form.posFundName}
          onChange={(e) => onChange({ posFundName: e.target.value })}
        />
      </div>

      <div className="mw-field mw-fieldFull">
        <label className="mw-label" htmlFor="posFundNotes">
          توضیحات صندوق
        </label>
        <textarea
          id="posFundNotes"
          className="mw-textarea"
          value={form.posFundNotes}
          onChange={(e) => onChange({ posFundNotes: e.target.value })}
        />
      </div>
          </div>
        </div>

        <div className="mw-formSection">
          <div className="mw-formSectionHead">فروشگاه و موقعیت</div>
          <div className="mw-formSectionGrid">
      <div className={fieldClass(inv("provinceId"))}>
        <label className={labelClass(inv("provinceId"))} htmlFor="provinceId">
          استان
        </label>
        <select
          id="provinceId"
          className="mw-select"
          value={form.provinceId ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value) || null;
            const title = provinces.find((p) => p.id === id)?.title ?? "";
            onChange({ provinceId: id, cityId: null, province: title, city: "" });
          }}
        >
          <option value="">انتخاب استان</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className={fieldClass(inv("cityId"))}>
        <label className={labelClass(inv("cityId"))} htmlFor="cityId">
          شهر
        </label>
        <select
          id="cityId"
          className="mw-select"
          value={form.cityId ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value) || null;
            const title = cities.find((c) => c.id === id)?.title ?? "";
            onChange({ cityId: id, city: title });
          }}
          disabled={!form.provinceId}
        >
          <option value="">انتخاب شهر</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className={`${fieldClass(inv("storeAddress"))} mw-fieldFull`}>
        <label className={labelClass(inv("storeAddress"))} htmlFor="storeAddress">
          آدرس فروشگاه
        </label>
        <textarea
          id="storeAddress"
          className={textareaClass(inv("storeAddress"))}
          value={form.storeAddress}
          onChange={(e) => onChange({ storeAddress: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("storeEmail"))}>
        <label className={labelClass(inv("storeEmail"))} htmlFor="storeEmail">
          ایمیل فروشگاه
        </label>
        <input
          id="storeEmail"
          className={inputLtrClass(inv("storeEmail"))}
          type="email"
          autoComplete="email"
          value={form.storeEmail}
          onChange={(e) => onChange({ storeEmail: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("storeWebsite"))}>
        <label className={labelClass(inv("storeWebsite"))} htmlFor="storeWebsite">
          آدرس سایت
        </label>
        <input
          id="storeWebsite"
          className={inputLtrClass(inv("storeWebsite"))}
          type="url"
          autoComplete="url"
          value={form.storeWebsite}
          onChange={(e) => onChange({ storeWebsite: e.target.value })}
        />
      </div>

      <div className={fieldClass(inv("categoryIds"))}>
        <label className={labelClass(inv("categoryIds"))} htmlFor="categoryIds">
          دسته‌بندی فروشگاه
        </label>
        {!authLookupsReady && categoryOptions.length === 0 ? (
          <KeepaLoginPrompt message="برای انتخاب دسته‌بندی فروشگاه، وارد Keepa شوید" />
        ) : (
          <select
            id="categoryIds"
            className="mw-select"
            value={selectedCategoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">انتخاب دسته</option>
            {categoryOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="salesCategory">
          رسته فروش
        </label>
        <input
          id="salesCategory"
          className="mw-input"
          value={form.salesCategory}
          onChange={(e) => onChange({ salesCategory: e.target.value })}
        />
      </div>

      <div className={`${fieldClass(inv("storeDescription"))} mw-fieldFull`}>
        <label className={labelClass(inv("storeDescription"))} htmlFor="storeDescription">
          توضیحات فروشگاه
        </label>
        <textarea
          id="storeDescription"
          className={textareaClass(inv("storeDescription"))}
          value={form.storeDescription}
          onChange={(e) => onChange({ storeDescription: e.target.value })}
        />
      </div>
          </div>

          <div className="mw-mediaGrid">
      <KeepaImageUploadField
        id="logoFileReference"
        label="لوگو"
        kind="logo"
        fileReference={form.logoFileReference}
        previewDataUrl={form.logoPreviewDataUrl}
        invalid={inv("logoFileReference")}
        readOnly={readOnly}
        isLoggedIn={isKeepaLoggedIn}
        hint="PNG با سایز 512×512 — حداکثر ۱ مگابایت"
        onChange={({ previewDataUrl, fileReference }) =>
          onChange({ logoPreviewDataUrl: previewDataUrl, logoFileReference: fileReference })
        }
      />

      <KeepaImageUploadField
        id="coverFileReference"
        label="کاور"
        kind="cover"
        fileReference={form.coverFileReference}
        previewDataUrl={form.coverPreviewDataUrl}
        invalid={inv("coverFileReference")}
        readOnly={readOnly}
        isLoggedIn={isKeepaLoggedIn}
        hint="PNG با سایز 668×176 — حداکثر ۱ مگابایت"
        onChange={({ previewDataUrl, fileReference }) =>
          onChange({ coverPreviewDataUrl: previewDataUrl, coverFileReference: fileReference })
        }
      />
          </div>

          <div className="mw-formSectionGrid">
      <div className="mw-field">
        <div className="mw-label">مجموعه زنجیره‌ای و شعبه</div>
        <label className="mw-inline">
          <input type="checkbox" checked={form.isChain} onChange={(e) => onChange({ isChain: e.target.checked })} />
          بله
        </label>
      </div>

      <div className="mw-field">
        <label className="mw-label" htmlFor="branchCount">
          تعداد شعب
        </label>
        <input
          id="branchCount"
          className={plainInputLtrClass()}
          inputMode="numeric"
          value={form.branchCount}
          onChange={(e) => onChange({ branchCount: e.target.value })}
        />
      </div>
          </div>
        </div>

      </div>
    </fieldset>
  );
}
