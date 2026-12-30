import { useMemo, useState } from "react";
import type { StoreProduct } from "@/components/store/StoreProductCard";
import { isGemstoneCategory, QUALITY_GRADES } from "@/lib/shopCategories";

function uniqueStrings(values: Array<string | null | undefined>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of values) {
    const text = (raw || "").trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
  }
  return out;
}

export function useProductSelection(variants: StoreProduct[]) {
  const [quantity, setQuantity] = useState(1);
  const [selectedRatti, setSelectedRatti] = useState("");
  const [selectedQuality, setSelectedQuality] = useState("");

  const display = variants.find((v) => v.stock > 0) ?? variants[0];
  const isGemstone = isGemstoneCategory(display?.category);
  const quotationOnly = Boolean(display?.quotation_only) || isGemstone;

  const rattiOptions = useMemo(() => {
    if (isGemstone) {
      const configured = uniqueStrings(variants.flatMap((v) => v.ratti_range_options || []));
      if (configured.length) return configured;
    }
    const set = new Set<string>();
    for (const v of variants) {
      if (v.variant_size?.trim()) set.add(v.variant_size.trim());
    }
    return Array.from(set).sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
  }, [variants, isGemstone]);

  const qualityOptions = useMemo(() => {
    if (isGemstone) {
      const configured = uniqueStrings(variants.flatMap((v) => v.grade_options || []));
      if (configured.length) return configured;
    }
    const set = new Set<string>();
    for (const v of variants) {
      if (v.quality_grade?.trim()) set.add(v.quality_grade.trim());
    }
    return QUALITY_GRADES.filter((q) => set.has(q)).length
      ? QUALITY_GRADES.filter((q) => set.has(q))
      : QUALITY_GRADES;
  }, [variants, isGemstone]);

  const selectedProduct = useMemo(() => {
    if (!display) return variants[0];
    if (isGemstone && !quotationOnly) {
      const ratti = selectedRatti || rattiOptions[0] || "";
      const quality = selectedQuality || qualityOptions[0] || "";
      return (
        variants.find((v) => {
          const rattiOk = !ratti || (v.variant_size || "").trim() === ratti;
          const qualOk = !quality || (v.quality_grade || "").trim() === quality;
          return rattiOk && qualOk && v.stock > 0;
        }) ??
        variants.find((v) => {
          const rattiOk = !ratti || (v.variant_size || "").trim() === ratti;
          const qualOk = !quality || (v.quality_grade || "").trim() === quality;
          return rattiOk && qualOk;
        }) ??
        display
      );
    }
    return display;
  }, [variants, isGemstone, quotationOnly, selectedRatti, selectedQuality, display, rattiOptions, qualityOptions]);

  const inStock = quotationOnly ? true : (selectedProduct?.stock ?? 0) > 0;
  const unitPrice = selectedProduct?.price ?? 0;
  const mrp = selectedProduct?.compare_at_price ?? display?.compare_at_price;
  const lineTotal = unitPrice * quantity;

  return {
    quantity,
    setQuantity,
    selectedRatti,
    setSelectedRatti,
    selectedQuality,
    setSelectedQuality,
    display,
    isGemstone,
    quotationOnly,
    rattiOptions,
    qualityOptions,
    selectedProduct,
    inStock,
    unitPrice,
    mrp,
    lineTotal,
  };
}

export type ProductSelectionState = ReturnType<typeof useProductSelection>;
