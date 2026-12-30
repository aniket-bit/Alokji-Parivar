import type { PlanetRow } from "@/lib/astrologyTypes";

/** Vedic rashis in order (1 = Aries … 12 = Pisces). */
export const RASHI_NAMES = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
] as const;

const SIGN_ALIASES: Record<string, number> = {
  aries: 1,
  mesha: 1,
  mesh: 1,
  taurus: 2,
  vrishabha: 2,
  vrishabh: 2,
  gemini: 3,
  mithuna: 3,
  mithun: 3,
  cancer: 4,
  karka: 4,
  kark: 4,
  leo: 5,
  simha: 5,
  simh: 5,
  virgo: 6,
  kanya: 6,
  libra: 7,
  tula: 7,
  scorpio: 8,
  vrishchika: 8,
  vrischika: 8,
  sagittarius: 9,
  dhanu: 9,
  dhanus: 9,
  capricorn: 10,
  makara: 10,
  makar: 10,
  aquarius: 11,
  kumbha: 11,
  kumbh: 11,
  pisces: 12,
  meena: 12,
  mina: 12,
};

export function signToNumber(sign: string | null | undefined): number | null {
  if (!sign) return null;
  const key = sign.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (SIGN_ALIASES[key]) return SIGN_ALIASES[key];
  const idx = RASHI_NAMES.findIndex((r) => r.toLowerCase() === key);
  return idx >= 0 ? idx + 1 : null;
}

/** Planet abbreviations used in traditional North Indian charts. */
export const PLANET_ABBR: Record<string, string> = {
  Ascendant: "As",
  Sun: "Su",
  Moon: "Mo",
  Mars: "Ma",
  Mercury: "Me",
  Jupiter: "Ju",
  Venus: "Ve",
  Saturn: "Sa",
  Rahu: "Ra",
  Ketu: "Ke",
  Uranus: "Ur",
  Neptune: "Ne",
  Pluto: "Pl",
};

/** Text anchor positions (% of viewBox) for each house in North Indian layout. */
export const NORTH_INDIAN_HOUSE_ANCHORS: Record<number, { x: number; y: number }> = {
  1: { x: 50, y: 11 },
  2: { x: 24, y: 22 },
  3: { x: 11, y: 50 },
  4: { x: 24, y: 78 },
  5: { x: 50, y: 89 },
  6: { x: 76, y: 89 },
  7: { x: 89, y: 78 },
  8: { x: 76, y: 50 },
  9: { x: 89, y: 22 },
  10: { x: 76, y: 11 },
  11: { x: 50, y: 22 },
  12: { x: 24, y: 11 },
};

export type HouseContent = {
  house: number;
  signNumber: number;
  planets: { label: string; retrograde: boolean }[];
};

/** Map planets into houses using Whole Sign (Lagna = house 1). */
export function buildNorthIndianHouses(planets: PlanetRow[], lagnaSign: string | null): HouseContent[] {
  const lagnaNum = signToNumber(lagnaSign);
  if (!lagnaNum) return [];

  const houses: HouseContent[] = [];
  for (let house = 1; house <= 12; house += 1) {
    const signNumber = ((lagnaNum - 1 + (house - 1)) % 12) + 1;
    const signName = RASHI_NAMES[signNumber - 1];
    const inHouse = planets.filter((p) => {
      if (p.name === "Ascendant") return house === 1;
      return signToNumber(p.sign) === signNumber;
    });

    houses.push({
      house,
      signNumber,
      planets: inHouse.map((p) => ({
        label: `${PLANET_ABBR[p.name] ?? p.name.slice(0, 2)} ${p.degree.toFixed(p.degree % 1 === 0 ? 0 : 1)}°`,
        retrograde: p.retrograde,
      })),
    });
  }

  return houses;
}
