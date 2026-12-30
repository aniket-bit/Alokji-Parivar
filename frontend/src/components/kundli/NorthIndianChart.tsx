"use client";

import type { PlanetRow } from "@/lib/astrologyTypes";
import { buildNorthIndianHouses, NORTH_INDIAN_HOUSE_ANCHORS } from "@/lib/kundliChartLayout";

type Props = {
  planets: PlanetRow[];
  lagnaSign: string | null;
  location?: string;
  className?: string;
};

/** North Indian (diamond) Lagna chart — sign numbers + planet positions by house. */
export function NorthIndianChart({ planets, lagnaSign, location, className = "" }: Props) {
  const houses = buildNorthIndianHouses(planets, lagnaSign);
  if (!houses.length) return null;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`North Indian birth chart, Lagna ${lagnaSign ?? "unknown"}`}
        className="h-auto w-full max-w-[360px] drop-shadow-lg"
      >
        <defs>
          <linearGradient id="chartBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffef8" />
            <stop offset="100%" stopColor="#f5f0e6" />
          </linearGradient>
        </defs>

        {/* Background */}
        <rect x="4" y="4" width="392" height="392" rx="4" fill="url(#chartBg)" stroke="#8b4513" strokeWidth="2.5" />

        {/* North Indian grid — diagonals + midlines to center */}
        <g stroke="#8b4513" strokeWidth="1.5" fill="none">
          <line x1="4" y1="4" x2="396" y2="396" />
          <line x1="396" y1="4" x2="4" y2="396" />
          <line x1="200" y1="4" x2="200" y2="200" />
          <line x1="200" y1="200" x2="396" y2="200" />
          <line x1="200" y1="200" x2="200" y2="396" />
          <line x1="4" y1="200" x2="200" y2="200" />
        </g>

        {/* House numbers (small, corners of each section) */}
        {houses.map(({ house }) => {
          const anchor = NORTH_INDIAN_HOUSE_ANCHORS[house];
          const x = (anchor.x / 100) * 400;
          const y = (anchor.y / 100) * 400;
          return (
            <text
              key={`h-${house}`}
              x={x}
              y={y - 18}
              textAnchor="middle"
              className="select-none"
              fill="#9ca3af"
              fontSize="9"
              fontFamily="system-ui, sans-serif"
            >
              {house}
            </text>
          );
        })}

        {/* Sign numbers (red) + planets (blue) per house */}
        {houses.map(({ house, signNumber, planets: housePlanets }) => {
          const anchor = NORTH_INDIAN_HOUSE_ANCHORS[house];
          const x = (anchor.x / 100) * 400;
          const y = (anchor.y / 100) * 400;
          return (
            <g key={`content-${house}`}>
              <text
                x={x}
                y={y - 2}
                textAnchor="middle"
                fill="#dc2626"
                fontSize="15"
                fontWeight="700"
                fontFamily="Georgia, serif"
              >
                {signNumber}
              </text>
              {housePlanets.map((p, i) => (
                <text
                  key={`${house}-${p.label}-${i}`}
                  x={x}
                  y={y + 14 + i * 13}
                  textAnchor="middle"
                  fill="#1e3a8a"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="system-ui, sans-serif"
                >
                  {p.label}
                  {p.retrograde ? " ℞" : ""}
                </text>
              ))}
            </g>
          );
        })}
      </svg>

      {location && (
        <p className="cosmos-body mt-3 text-center text-[12px] text-white/70">{location}</p>
      )}
    </div>
  );
}
