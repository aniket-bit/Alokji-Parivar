/** Shop category tabs — match admin catalog grouping. */
export const SHOP_CATEGORIES = [
  { id: "", label: "ALL" },
  { id: "GEMSSTONE", label: "GEMSSTONE" },
  { id: "GEMS JEWELLERY", label: "GEMS JEWELLERY" },
  { id: "VASTU", label: "VASTU" },
  { id: "PUJA GENERAL", label: "PUJA GENERAL" },
] as const;

export const GEMSTONE_CATEGORY = "GEMSSTONE";

export const QUALITY_GRADES = ["A+", "A", "B+", "B", "C+", "C"] as const;

export type QualityGrade = (typeof QUALITY_GRADES)[number];

export function isGemstoneCategory(category: string | null | undefined): boolean {
  return (category || "").trim().toUpperCase() === GEMSTONE_CATEGORY;
}
