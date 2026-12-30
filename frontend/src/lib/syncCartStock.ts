import { apiClient } from "@/lib/apiClient";
import { useCartStore, type CartItem } from "@/store/useCartStore";
import { isGemstoneCategory } from "@/lib/shopCategories";

type ApiProduct = {
  id: string;
  name: string;
  price: number;
  currency: string;
  stock: number;
  category?: string | null;
  quotation_only?: boolean;
};

export async function fetchLiveProducts(): Promise<ApiProduct[]> {
  const { data } = await apiClient.get("/api/v1/ecommerce/products");
  return (data.data as ApiProduct[]).map((p) => ({
    ...p,
    stock: Number(p.stock) || 0,
  }));
}

function isQuotationOnly(p: ApiProduct): boolean {
  return Boolean(p.quotation_only) || isGemstoneCategory(p.category);
}

/** Refresh cart line stock/price from the server so checkout matches the storefront. */
export async function syncCartStockFromApi(): Promise<{ items: CartItem[]; removed: string[] }> {
  const products = await fetchLiveProducts();
  const byId = new Map(products.map((p) => [p.id, p]));
  const { items, syncItems } = useCartStore.getState();
  const removed: string[] = [];
  const next: CartItem[] = [];

  for (const item of items) {
    const live = byId.get(item.productId);
    if (!live || live.stock < 1 || isQuotationOnly(live)) {
      removed.push(item.name);
      continue;
    }
    next.push({
      productId: item.productId,
      name: live.name,
      price: live.price,
      currency: live.currency,
      stock: live.stock,
      quantity: Math.min(item.quantity, live.stock),
    });
  }

  syncItems(next);
  return { items: next, removed };
}

export function cartStockIssues(items: CartItem[], live: ApiProduct[]): string[] {
  const byId = new Map(live.map((p) => [p.id, p]));
  const issues: string[] = [];
  for (const item of items) {
    const p = byId.get(item.productId);
    if (!p) {
      issues.push(`${item.name} is no longer available.`);
    } else if (p.stock < 1) {
      issues.push(`${item.name} is out of stock.`);
    } else if (item.quantity > p.stock) {
      issues.push(`${item.name}: only ${p.stock} left (you have ${item.quantity} in cart).`);
    }
  }
  return issues;
}

export function extractApiError(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { message?: string } } })?.response?.data;
  const msg = data?.message;
  return msg?.trim() || fallback;
}

export function extractApiErrorCode(err: unknown): string | null {
  const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
  return code?.trim() || null;
}
