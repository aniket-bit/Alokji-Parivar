export type BirthDetailsInput = {
  name?: string;
  date: string;
  time: string;
  place: string;
};

export type PlanetRow = {
  name: string;
  sign: string;
  degree: number;
  retrograde: boolean;
};

export type KundliChartResult = {
  planets: PlanetRow[];
  highlights: { moon_sign: string | null; ascendant: string | null };
  location: string;
  provider?: string;
  sandbox?: boolean;
};

export type HoroscopeDaily = {
  sign: string;
  summary: string;
  mood?: string;
  color?: string;
  lucky_number?: string;
  lucky_time?: string;
  compatibility?: string;
  date?: string;
};

export type KootaRow = { name: string; score: number; out_of: number };

export type MatchmakingResult = {
  total_score: number;
  out_of: number;
  percentage: number;
  interpretation: string;
  kootas: KootaRow[];
  provider?: string;
  sandbox?: boolean;
};

/** Human-readable astrology API provider label for UI badges. */
export function formatAstrologyProvider(provider?: string | null): string {
  const key = (provider || "").toLowerCase().trim();
  if (key === "kundliapi") return "KundliAPI";
  if (key === "vedika") return "Vedika";
  if (key === "astrologyapi") return "AstrologyAPI";
  if (!key || key === "sandbox" || key === "demo") return "";
  return provider!.trim();
}
