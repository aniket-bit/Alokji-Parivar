"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductDetailView } from "@/components/store/ProductDetailView";
import { showCartToast } from "@/components/store/CartToast";
import type { StoreProduct } from "@/components/store/StoreProductCard";
import { useLanguage } from "@/context/LanguageContext";
import { apiClient } from "@/lib/apiClient";
import { useCartStore } from "@/store/useCartStore";

type ProductDetailPayload = {
  product: StoreProduct;
  variants: StoreProduct[];
};

export default function ProductDetailPage() {
  const params = useParams();
  const productId = String(params.id ?? "");
  const { t } = useLanguage();
  const addItem = useCartStore((s) => s.addItem);
  const [payload, setPayload] = useState<ProductDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    apiClient
      .get(`/api/v1/ecommerce/products/${productId}`)
      .then((res) => {
        if (cancelled) return;
        const data = res.data.data as ProductDetailPayload;
        const normalize = (p: StoreProduct) => ({ ...p, stock: Number(p.stock) || 0 });
        setPayload({
          product: normalize(data.product),
          variants: (data.variants ?? [data.product]).map(normalize),
        });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  function handleAddToCart(p: StoreProduct, quantity: number) {
    for (let i = 0; i < quantity; i += 1) {
      addItem({ productId: p.id, name: p.name, price: p.price, currency: p.currency, stock: p.stock });
    }
    showCartToast(t("storeAddedToCart").replace("{name}", p.name));
  }

  const labels = {
    backToShop: t("storeBackToShop"),
    inStock: t("storeInStock"),
    outOfStock: t("storeOutOfStock"),
    addToCart: t("storeAddCart"),
    buyNow: t("storeBuyNow"),
    selectRatti: t("storeSelectRatti"),
    selectQuality: t("storeSelectQuality"),
    quantity: t("storeQuantity"),
    packOf: t("storePackOf"),
    getQuotation: t("gemQuoteCta"),
    quotationOnlyNote: t("gemQuoteOnlyNote"),
    priceOnRequest: t("gemPriceOnRequest"),
  };

  if (loading) {
    return (
      <div className="site-container py-16 text-center text-[15px] text-[var(--text-secondary)]">{t("storeLoading")}</div>
    );
  }

  if (error || !payload) {
    return (
      <div className="site-container py-16 text-center">
        <p className="text-[15px] text-[var(--text-secondary)]">{t("storeProductNotFound")}</p>
        <Link href="/shop" className="mt-4 inline-block text-[14px] font-semibold text-[var(--maroon)] hover:underline">
          {t("storeBackToShop")}
        </Link>
      </div>
    );
  }

  return (
    <ProductDetailView
      product={payload.product}
      variants={payload.variants}
      labels={labels}
      onAddToCart={handleAddToCart}
    />
  );
}
