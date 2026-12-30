"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProductPurchasePanel } from "@/components/store/ProductPurchasePanel";
import { GemstoneQuotationModal } from "@/components/store/GemstoneQuotationModal";
import { ProductRatingBlock } from "@/components/store/ProductRatingBlock";
import type { StoreProduct } from "@/components/store/StoreProductCard";
import { useProductSelection } from "@/lib/productSelection";
import { productImageSrc } from "@/lib/productImage";

type Labels = {
  backToShop: string;
  inStock: string;
  outOfStock: string;
  addToCart: string;
  buyNow: string;
  selectRatti: string;
  selectQuality: string;
  quantity: string;
  packOf: string;
  getQuotation: string;
  quotationOnlyNote: string;
  priceOnRequest: string;
};

type Props = {
  product: StoreProduct;
  variants: StoreProduct[];
  labels: Labels;
  onAddToCart: (product: StoreProduct, quantity: number) => void;
};

export function ProductDetailView({ product, variants, labels, onAddToCart }: Props) {
  const display = variants.find((v) => v.stock > 0) ?? product;
  const imageUrl = productImageSrc(display.image_url ?? product.image_url);
  const selection = useProductSelection(variants);
  const {
    selectedProduct,
    inStock,
    lineTotal,
    quantity,
    quotationOnly,
    selectedQuality,
    selectedRatti,
    qualityOptions,
    rattiOptions,
  } = selection;
  const [quoteOpen, setQuoteOpen] = useState(false);

  const gradeValue = selectedQuality || qualityOptions[0] || "";
  const rattiValue = selectedRatti || rattiOptions[0] || "";
  const canQuote = quotationOnly && Boolean(gradeValue && rattiValue);

  return (
    <div className={`pb-24 lg:pb-12 ${quotationOnly ? "pb-28" : ""}`}>
      <div className="site-container py-8 lg:py-12">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--maroon)] hover:underline"
        >
          ← {labels.backToShop}
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="cosmos-glass overflow-hidden rounded-2xl">
            <div className="relative aspect-square bg-[var(--cream-pill)]">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={display.name}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[15px] text-[var(--text-muted)]">No image</div>
              )}
            </div>
          </div>

          <div className="cosmos-glass rounded-2xl p-6 sm:p-8">
            {(display.subcategory || display.category) && (
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-dark)]">
                {[display.category, display.subcategory].filter(Boolean).join(" · ")}
              </p>
            )}
            <h1 className="mt-2 font-display text-[28px] font-semibold leading-tight text-[var(--text-primary)] sm:text-[34px]">
              {display.name}
            </h1>

            <ProductRatingBlock
              productId={display.id}
              initialRating={display.rating ?? null}
              initialCount={display.rating_count ?? 0}
              initialUserRating={display.user_rating ?? null}
            />

            {display.description?.trim() && (
              <p className="mt-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">{display.description.trim()}</p>
            )}

            <div className="mt-8 border-t border-gray-200 pt-8">
              <ProductPurchasePanel
                variants={variants}
                selection={selection}
                labels={{
                  selectRatti: labels.selectRatti,
                  selectQuality: labels.selectQuality,
                  quantity: labels.quantity,
                  addToCart: labels.addToCart,
                  buyNow: labels.buyNow,
                  inStock: labels.inStock,
                  outOfStock: labels.outOfStock,
                  packOf: labels.packOf,
                  getQuotation: labels.getQuotation,
                  quotationOnlyNote: labels.quotationOnlyNote,
                  priceOnRequest: labels.priceOnRequest,
                }}
                onAddToCart={onAddToCart}
              />
            </div>
          </div>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-[1400px] items-center gap-3">
            {imageUrl ? (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                <Image src={imageUrl} alt="" fill unoptimized className="object-cover" sizes="48px" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[var(--maroon-dark)]">{selectedProduct.name}</p>
              <p className="text-[15px] font-bold">
                {quotationOnly ? labels.priceOnRequest : `₹${lineTotal.toLocaleString("en-IN")}`}
              </p>
            </div>
            {quotationOnly ? (
              <button
                type="button"
                disabled={!canQuote}
                onClick={() => setQuoteOpen(true)}
                className="shrink-0 rounded-lg bg-[#1a1a1a] px-3 py-2 text-[12px] font-bold text-white disabled:opacity-40"
              >
                {labels.getQuotation}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => onAddToCart(selectedProduct, quantity)}
                  className="shrink-0 rounded-lg border-2 border-[#1a1a1a] px-3 py-2 text-[12px] font-bold disabled:opacity-40"
                >
                  {labels.addToCart}
                </button>
                <Link
                  href={`/store/checkout?product=${selectedProduct.id}&qty=${quantity}`}
                  className={`shrink-0 rounded-lg bg-[#1a1a1a] px-3 py-2 text-[12px] font-bold text-white ${
                    !inStock ? "pointer-events-none opacity-40" : ""
                  }`}
                >
                  {labels.buyNow}
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {quoteOpen && selectedProduct && (
        <GemstoneQuotationModal
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          selectedGrade={gradeValue}
          selectedRattiRange={rattiValue}
          onClose={() => setQuoteOpen(false)}
        />
      )}
    </div>
  );
}
