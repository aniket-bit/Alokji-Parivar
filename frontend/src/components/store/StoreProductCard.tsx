"use client";

import Image from "next/image";
import Link from "next/link";
import { isGemstoneCategory } from "@/lib/shopCategories";
import { ProductRatingBlock } from "@/components/store/ProductRatingBlock";
import { productImageSrc } from "@/lib/productImage";

export type StoreProduct = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  compare_at_price?: number | null;
  currency: string;
  stock: number;
  image_url?: string | null;
  category?: string | null;
  subcategory?: string | null;
  variant_size?: string | null;
  variant_unit?: string | null;
  quality_grade?: string | null;
  product_group?: string | null;
  grade_options?: string[] | null;
  ratti_range_options?: string[] | null;
  quotation_only?: boolean;
  rating?: number | null;
  rating_count?: number;
  user_rating?: number | null;
};

type Props = {
  variants: StoreProduct[];
  labels: {
    viewProduct: string;
    notify: string;
    inStock: string;
    outOfStock: string;
  };
  onNotify?: (product: StoreProduct) => void;
  /** When set, all product links go here instead of the PDP. */
  hrefOverride?: string;
  /** Compact card for horizontal preview strips. */
  compact?: boolean;
};

function groupKey(p: StoreProduct): string {
  return (p.product_group || `${p.name}::${p.subcategory || ""}`).trim();
}

export function groupStoreProducts(products: StoreProduct[]): StoreProduct[][] {
  const map = new Map<string, StoreProduct[]>();
  for (const p of products) {
    const key = groupKey(p);
    const list = map.get(key) ?? [];
    list.push(p);
    map.set(key, list);
  }
  return Array.from(map.values());
}

export function StoreProductCard({ variants, labels, onNotify, hrefOverride, compact = false }: Props) {
  const display = variants.find((v) => v.stock > 0) ?? variants[0];
  const inStock = variants.some((v) => v.stock > 0);
  const isGemstone = isGemstoneCategory(display?.category) || Boolean(display?.quotation_only);
  const mrp = display.compare_at_price;
  const detailHref = hrefOverride || `/store/product/${display.id}`;
  const imageUrl = productImageSrc(display.image_url);
  const previewOnly = Boolean(hrefOverride);

  return (
    <article
      className={`cosmos-glass overflow-hidden rounded-2xl text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--gold)] ${
        compact ? "flex h-full w-[260px] shrink-0 flex-col sm:w-[280px]" : ""
      }`}
    >
      <Link href={detailHref} className="group block">
        <div className={`relative overflow-hidden bg-[var(--cream-pill)] ${compact ? "aspect-[5/4]" : "aspect-[4/3]"}`}>
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={display.name}
              fill
              unoptimized
              className="object-cover transition duration-300 group-hover:scale-[1.03]"
              sizes={compact ? "280px" : "(max-width: 768px) 100vw, 33vw"}
            />
          ) : null}
        </div>
      </Link>
      <div className={`flex flex-1 flex-col ${compact ? "p-4" : "p-5"}`}>
        {(display.subcategory || display.category) && (
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-dark)]">
            {[display.category, display.subcategory].filter(Boolean).join(" · ")}
          </p>
        )}
        <Link href={detailHref} className="group">
          <h3
            className={`mt-1 font-display font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--maroon)] ${
              compact ? "line-clamp-2 text-[15px]" : "text-[17px]"
            }`}
          >
            {display.name}
          </h3>
        </Link>
        {!compact && display.description?.trim() && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">{display.description.trim()}</p>
        )}
        {!compact && !previewOnly && (
          <ProductRatingBlock
            productId={display.id}
            initialRating={display.rating ?? null}
            initialCount={display.rating_count ?? 0}
            initialUserRating={display.user_rating ?? null}
          />
        )}
        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          {isGemstone ? (
            <span className={`font-bold text-[var(--maroon)] ${compact ? "text-[16px]" : "text-[18px]"}`}>
              Price on request
            </span>
          ) : (
            <>
              <span className={`font-bold text-[var(--maroon)] ${compact ? "text-[18px]" : "text-[20px]"}`}>
                ₹{display.price.toLocaleString("en-IN")}
              </span>
              {mrp && mrp > display.price && (
                <span className="text-[14px] text-[var(--text-muted)] line-through">₹{mrp.toLocaleString("en-IN")}</span>
              )}
            </>
          )}
          {!compact && !isGemstone && variants.length > 1 && (
            <span className="text-[11px] font-medium text-[var(--text-muted)]">{variants.length} options</span>
          )}
        </div>
        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
          {isGemstone ? "Quotation only" : inStock ? labels.inStock : labels.outOfStock}
        </p>

        <div className="mt-auto pt-4">
          {previewOnly || inStock || !onNotify ? (
            <Link
              href={detailHref}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-bold"
            >
              {labels.viewProduct}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onNotify(display)}
              className="btn-ghost-gold flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-bold"
            >
              {labels.notify}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
