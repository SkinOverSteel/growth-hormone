import type { Product } from "../types/data";

export const productFilters = {
  status: "Status",
  ingredient: "Ingredient",
  labeler: "Labeler",
  class: "Class",
  approval: "Approval date",
};

type Filter = keyof typeof productFilters;
export const filterKeys = Object.keys(productFilters) as Filter[];

export function productValues(product: Product) {
  return {
    status: product.status,
    ingredient: product.nonproprietary_name,
    labeler: product.labeler,
    class: product.class,
    approval: product.approval_date ?? "missing",
  };
}

export function matchesProduct(product: Product, filters: Partial<Record<Filter, string>>) {
  const values = productValues(product);
  return filterKeys.every(key => !filters[key] || filters[key] === values[key]);
}
