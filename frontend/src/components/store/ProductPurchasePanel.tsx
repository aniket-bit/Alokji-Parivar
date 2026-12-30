"use client";

import { useState } from "react";
import Link from "next/link";
import type { StoreProduct } from "@/components/store/StoreProductCard";
import { GemstoneQuotationModal } from "@/components/store/GemstoneQuotationModal";
import { useProductSelection, type ProductSelectionState } from "@/lib/productSelection";

type Labels = {
  selectRatti: string;
  selectQuality: string;
  quantity: string;
  addToCart: string;
  buyNow: string;
  inStock: string;
  outOfStock: string;
  packOf: string;
  getQuotation: string;
  quotationOnlyNote: string;
  priceOnRequest: string;
};

type Props = {
  variants: StoreProduct[];
  labels: Labels;
  onAddToCart: (product: StoreProduct, quantity: number) => void;
  compact?: boolean;
  selection?: ProductSelectionState;
};

const PACK_QUANTITIES = [1, 2, 3] as const;

export function ProductPurchasePanel({ variants, labels, onAddToCart, compact = false, selection }: Props) {
  const internal = useProductSelection(variants);
  const {
    quantity,
    setQuantity,
    selectedRatti,
    setSelectedRatti,
    selectedQuality,
    setSelectedQuality,
    isGemstone,
    quotationOnly,
    rattiOptions,
    qualityOptions,
    selectedProduct,
    inStock,
    unitPrice,
    mrp,
    lineTotal,
  } = selection ?? internal;
  const [quoteOpen, setQuoteOpen] = useState(false);

  if (!selectedProduct) return null;

  const discountPct =
    mrp && mrp > unitPrice ? Math.round(((mrp - unitPrice) / mrp) * 100) : null;

  const gradeValue = selectedQuality || qualityOptions[0] || "";
  const rattiValue = selectedRatti || rattiOptions[0] || "";
  const canQuote = quotationOnly && Boolean(gradeValue && rattiValue && qualityOptions.length && rattiOptions.length);

  if (quotationOnly || isGemstone) {
    return (
      <div className={compact ? "space-y-3" : "space-y-5"}>
        <div>
          <p className={`font-bold text-[var(--maroon-dark)] ${compact ? "text-[16px]" : "text-[22px]"}`}>
            {labels.priceOnRequest}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-gray-600">{labels.quotationOnlyNote}</p>
        </div>

        <div className="space-y-3">
          <label className="block text-[12px] font-semibold text-gray-700">
            {labels.selectQuality}
            <select
              value={gradeValue}
              onChange={(e) => setSelectedQuality(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-[14px]"
            >
              {qualityOptions.length === 0 ? (
                <option value="">—</option>
              ) : (
                qualityOptions.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))
              )}
            </select>
          </label>
          <label className="block text-[12px] font-semibold text-gray-700">
            {labels.selectRatti}
            <select
              value={rattiValue}
              onChange={(e) => setSelectedRatti(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-[14px]"
            >
              {rattiOptions.length === 0 ? (
                <option value="">—</option>
              ) : (
                rattiOptions.map((r) => (
                  <option key={r} value={r}>
                    {r} ratti
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <button
          type="button"
          disabled={!canQuote}
          onClick={() => setQuoteOpen(true)}
          className={`w-full rounded-lg bg-[#1a1a1a] font-bold text-white disabled:opacity-40 ${
            compact ? "py-2.5 text-[13px]" : "py-3.5 text-[15px]"
          }`}
        >
          {labels.getQuotation}
        </button>

        {quoteOpen && (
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

  return (
    <div className={compact ? "space-y-3" : "space-y-5"}>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`font-bold text-[var(--maroon-dark)] ${compact ? "text-[18px]" : "text-[28px]"}`}>
          ₹{lineTotal.toLocaleString("en-IN")}
        </span>
        {mrp && mrp > unitPrice && (
          <>
            <span className="text-[15px] text-gray-500 line-through">₹{(mrp * quantity).toLocaleString("en-IN")}</span>
            {discountPct ? (
              <span className="rounded bg-green-100 px-2 py-0.5 text-[12px] font-semibold text-green-700">
                {discountPct}% OFF
              </span>
            ) : null}
          </>
        )}
      </div>

      <p className={`${inStock ? "text-green-700" : "text-red-600"} text-[13px] font-medium`}>
        {inStock ? labels.inStock : labels.outOfStock}
        {inStock && selectedProduct.stock <= 30 ? ` · ${selectedProduct.stock} left` : ""}
      </p>

      <div>
        <p className="text-[12px] font-semibold uppercase tracking-wide text-gray-600">{labels.quantity}</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {PACK_QUANTITIES.map((n) => {
            const total = unitPrice * n;
            const active = quantity === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setQuantity(n)}
                className={`rounded-xl border-2 px-2 py-3 text-center transition ${
                  active
                    ? "border-[var(--maroon-dark)] bg-[var(--maroon-dark)]/5"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <span className="block text-[11px] font-semibold text-gray-600">
                  {labels.packOf.replace("{n}", String(n))}
                </span>
                <span className="mt-1 block text-[15px] font-bold text-[var(--maroon-dark)]">
                  ₹{total.toLocaleString("en-IN")}
                </span>
                {n === 2 ? (
                  <span className="mt-1 block text-[10px] font-semibold text-[var(--maroon)]">Popular</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`flex flex-col gap-2 ${compact ? "" : "sm:flex-row"}`}>
        <button
          type="button"
          disabled={!inStock}
          onClick={() => onAddToCart(selectedProduct, quantity)}
          className={`rounded-lg border-2 border-[#1a1a1a] font-bold disabled:opacity-40 ${
            compact ? "py-2.5 text-[13px]" : "flex-1 py-3.5 text-[15px]"
          }`}
        >
          {labels.addToCart}
        </button>
        <Link
          href={`/store/checkout?product=${selectedProduct.id}&qty=${quantity}`}
          className={`inline-flex items-center justify-center rounded-lg bg-[#1a1a1a] font-bold text-white ${
            compact ? "py-2.5 text-[13px]" : "flex-1 py-3.5 text-[15px]"
          } ${!inStock ? "pointer-events-none opacity-40" : ""}`}
        >
          {labels.buyNow}
        </Link>
      </div>
    </div>
  );
}
