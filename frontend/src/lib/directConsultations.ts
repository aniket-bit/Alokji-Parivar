export type DirectConsultation = {
  id: string;
  title: string;
  description: string;
  price: number;
  topic: string;
};

export const DIRECT_CONSULTATIONS: DirectConsultation[] = [
  {
    id: "match_lagan",
    title: "Direct Match Matching",
    description: "Direct match matching and know about your upcoming lagan.",
    price: 150,
    topic: "Direct match matching and upcoming lagan",
  },
  {
    id: "business_stuck",
    title: "Business Stuck Consultation",
    description: "Know why your business is stuck, directly.",
    price: 250,
    topic: "Why business is stuck",
  },
  {
    id: "career_field",
    title: "Career Field Check",
    description: "Know your career field and whether your current field is perfect for you.",
    price: 200,
    topic: "Career field suitability",
  },
];

export function directConsultationById(id: string | null | undefined): DirectConsultation | null {
  if (!id) return null;
  return DIRECT_CONSULTATIONS.find((item) => item.id === id) ?? null;
}
