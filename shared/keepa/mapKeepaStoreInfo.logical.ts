import type { MerchantRegistrationForm } from "../merchantRegistration.type";

export type ParsedStoreCategories = {
  categoryIds: number[][];
  categoryLabel: string;
};

export function parseStoreCategoriesFromApi(
  categories: Array<number | { id?: number; title?: string }> | null | undefined,
  fallbackIds: number[][],
  fallbackLabel: string,
): ParsedStoreCategories {
  if (!categories?.length) {
    return {
      categoryIds: fallbackIds,
      categoryLabel: fallbackLabel,
    };
  }

  const categoryIds: number[][] = [];
  const titles: string[] = [];

  for (const item of categories) {
    if (typeof item === "number" && Number.isInteger(item) && item > 0) {
      categoryIds.push([item]);
      continue;
    }

    if (item && typeof item === "object") {
      if (typeof item.id === "number" && item.id > 0) {
        categoryIds.push([item.id]);
      }
      const title = item.title?.trim();
      if (title) {
        titles.push(title);
      }
    }
  }

  return {
    categoryIds: categoryIds.length > 0 ? categoryIds : fallbackIds,
    categoryLabel: titles.length > 0 ? titles.join("، ") : fallbackLabel,
  };
}

export function normalizeStoreCategoriesToCategoryIds(
  categories: Array<number | { id?: number; title?: string }> | null | undefined,
  fallback: number[][],
): number[][] {
  return parseStoreCategoriesFromApi(categories, fallback, "").categoryIds;
}

export function formatCategoryIdsForDisplay(categoryIds: number[][] | undefined): string {
  if (!categoryIds?.length) {
    return "";
  }
  return categoryIds
    .map((entry) => entry.find((id) => Number.isInteger(id) && id > 0))
    .filter((id): id is number => typeof id === "number")
    .join("، ");
}

export function resolveStoreCategoryDisplay(form: MerchantRegistrationForm): string {
  const label = form.storeCategoryLabel.trim();
  if (label) {
    return label;
  }
  return formatCategoryIdsForDisplay(form.categoryIds);
}

export function resolveStoreDescriptionDisplay(form: MerchantRegistrationForm): string {
  return form.storeDescription.trim();
}

export function resolveStoreDescriptionFromForm(form: MerchantRegistrationForm): string {
  return resolveStoreDescriptionDisplay(form);
}

export function migrateLegacyStoreDescriptionFields(
  form: MerchantRegistrationForm,
): Pick<MerchantRegistrationForm, "storeDescription" | "storeCategory" | "storeCategoryLabel"> {
  const hasCategories = (form.categoryIds?.length ?? 0) > 0;
  let storeDescription = form.storeDescription.trim();
  let storeCategory = form.storeCategory.trim();
  const storeCategoryLabel = form.storeCategoryLabel.trim();

  if (!storeDescription && storeCategory) {
    storeDescription = storeCategory;
    storeCategory = "";
  }

  if (hasCategories && storeCategory) {
    storeCategory = "";
  }

  return { storeDescription, storeCategory, storeCategoryLabel };
}
