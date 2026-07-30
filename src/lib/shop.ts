export type ProductCategory = "tea" | "snack";

export const PRODUCT_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "tea", label: "Tea & Coffee" },
  { value: "snack", label: "Snacks" },
];

export type ProductRecord = {
  id: string;
  name: string;
  category: string;
  price: number;
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type OrderItemRecord = {
  id: string;
  productId: string | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderRecord = {
  id: string;
  billNumber: number;
  total: number;
  createdAt: string;
  items: OrderItemRecord[];
};

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function categoryLabel(category: string): string {
  return PRODUCT_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
