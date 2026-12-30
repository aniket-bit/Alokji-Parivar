"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/apiClient";
import { useCartStore } from "@/store/useCartStore";
import { StoreNotifyModal } from "@/components/store/StoreNotifyModal";
import { groupStoreProducts, StoreProductCard, type StoreProduct } from "@/components/store/StoreProductCard";
import { SHOP_CATEGORIES } from "@/lib/shopCategories";
import { useLanguage } from "@/context/LanguageContext";

type Props = {
  /** When true, wraps content for a standalone page (not embedded in landing). */
  standalone?: boolean;
};

export function StoreCatalog({ standalone = false }: Props) {
  const { t } = useLanguage();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [category, setCategory] = useState("");
  const [notifyProduct, setNotifyProduct] = useState<StoreProduct | null>(null);
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  useEffect(() => {
    apiClient
      .get("/api/v1/ecommerce/products/filters")
      .then((res) => {
        const data = res.data.data as { products: StoreProduct[] };
        setProducts(
          (data.products ?? []).map((r) => ({
            ...r,
            stock: Number(r.stock) || 0,
          })),
        );
      })
      .catch(() => setProducts([]));
  }, []);

  const filtered = products.filter((p) => {
    if (!category) return true;
    return (p.category || "").trim().toUpperCase() === category.toUpperCase();
  });

  const grouped = groupStoreProducts(filtered);

  const cardLabels = {
    viewProduct: t("storeViewProduct"),
    inStock: t("storeInStock"),
    outOfStock: t("storeOutOfStock"),
    notify: t("storeNotify"),
  };

  return (
    <div className={standalone ? "site-container py-10 sm:py-14" : ""}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--gold-dark)]">
            {t("storeBrowse")}
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-semibold text-[var(--maroon)]">
            {t("storeTitle")}
          </h1>
          <p className="mt-2 max-w-xl font-serif text-[17px] leading-relaxed text-[var(--text-secondary)]">
            {t("storeSubtitle")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {cartCount > 0 && (
            <>
              <Link href="/store/cart" className="btn-ghost-gold rounded-full px-5 py-2.5 text-[14px] font-medium">
                {t("storeViewCart")} ({cartCount})
              </Link>
              <Link href="/store/checkout?from=cart" className="btn-gold rounded-full px-5 py-2.5 text-[14px] font-bold">
                {t("storeCheckout")}
              </Link>
            </>
          )}
          {!standalone && (
            <Link href="/shop" className="btn-gold rounded-full px-5 py-2.5 text-[14px] font-bold">
              {t("storeOpenShop")}
            </Link>
          )}
        </div>
      </div>

      <div className="cosmos-glass mt-10 rounded-2xl p-5 sm:p-6">
        <p className="font-display text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-dark)]">
          {t("storeBrowse")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SHOP_CATEGORIES.map((c) => (
            <button
              key={c.id || "all"}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
                category === c.id ? "shop-pill-active" : "shop-pill"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {grouped.length === 0 && (
          <p className="cosmos-body col-span-full text-center text-[15px]">{t("storeNoMatch")}</p>
        )}
        {grouped.map((variants) => (
          <StoreProductCard
            key={variants[0]?.product_group || variants[0]?.id}
            variants={variants}
            labels={cardLabels}
            onNotify={(p) => setNotifyProduct(p)}
          />
        ))}
      </div>

      {notifyProduct && (
        <StoreNotifyModal
          productId={notifyProduct.id}
          productName={notifyProduct.name}
          onClose={() => setNotifyProduct(null)}
        />
      )}
    </div>
  );
}
