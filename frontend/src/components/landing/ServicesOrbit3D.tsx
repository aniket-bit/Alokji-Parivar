"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToBookConsultation } from "@/components/HomeSectionLink";
import type { TranslationKey } from "@/i18n/translations";

type OrbitService = {
  key: TranslationKey;
  topic: string;
  angle: number;
};

const SERVICES: OrbitService[] = [
  { key: "svcAstrological", topic: "Astrological Services", angle: 0 },
  { key: "svcCareer", topic: "Career Counselling", angle: 45 },
  { key: "svcRelationship", topic: "Relationship & Family", angle: 90 },
  { key: "svcMarriage", topic: "Marriage Counselling", angle: 135 },
  { key: "svcFinancial", topic: "Financial Counselling", angle: 180 },
  { key: "svcBusiness", topic: "Business Growth", angle: 225 },
  { key: "svcHealth", topic: "Health Counselling", angle: 270 },
  { key: "svcCognitive", topic: "Cognitive Consultation", angle: 315 },
];

const ELEMENTS = [
  { label: "Fire", icon: "/design/orbit/component-155.svg", angle: 25, tone: "fire" },
  { label: "Water", icon: "/design/orbit/component-156.svg", angle: 115, tone: "water" },
  { label: "Wind", icon: "/design/orbit/component-157.svg", angle: 205, tone: "wind" },
  { label: "Earth", icon: "/design/orbit/component-158.svg", angle: 295, tone: "earth" },
] as const;

const STARS = Array.from({ length: 36 }, (_, i) => {
  const x = ((i * 47) % 97) + 1.5;
  const y = ((i * 31) % 93) + 2;
  const s = 1.2 + ((i * 13) % 20) / 10;
  return { x, y, s, delay: (i % 12) * 0.35 };
});

const ZODIAC_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

/** Shared spin period — must match CSS animation duration */
const SPIN_S = 45;

/** Embeddable 3D services orbit (for Kundli audience / any column). */
export function ServicesOrbitVisual({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();

  return (
    <div className={`orbit-stage ${compact ? "orbit-stage--compact" : ""}`}>
      <div className="orbit-stars" aria-hidden>
        {STARS.map((star, i) => (
          <span
            key={i}
            className="orbit-star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.s,
              height: star.s,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      <Image
        src="/design/orbit/group0.svg"
        alt=""
        width={120}
        height={70}
        className="orbit-constellation orbit-constellation--tl"
        aria-hidden
      />
      <Image
        src="/design/orbit/group1.svg"
        alt=""
        width={100}
        height={70}
        className="orbit-constellation orbit-constellation--tr"
        aria-hidden
      />
      <Image
        src="/design/orbit/group4.svg"
        alt=""
        width={90}
        height={50}
        className="orbit-constellation orbit-constellation--bm"
        aria-hidden
      />

      <div className="orbit-scene">
        <div className="orbit-world">
          <div className="orbit-rig">
            <div className="orbit-spinner" style={{ animationDuration: `${SPIN_S}s` }}>
              <span className="orbit-ring orbit-ring--a" />
              <span className="orbit-ring orbit-ring--b" />
              <span className="orbit-ring orbit-ring--c" />
              <span className="orbit-ring orbit-ring--d" />

              <span
                className="orbit-node"
                style={{ ["--a" as string]: "50deg", ["--r" as string]: "110px" }}
                aria-hidden
              >
                <span className="orbit-face orbit-face--deco" style={{ animationDuration: `${SPIN_S}s` }}>
                  <Image src="/design/orbit/group6.svg" alt="" width={56} height={40} />
                </span>
              </span>
              <span
                className="orbit-node"
                style={{ ["--a" as string]: "230deg", ["--r" as string]: "150px" }}
                aria-hidden
              >
                <span className="orbit-face orbit-face--deco" style={{ animationDuration: `${SPIN_S}s` }}>
                  <Image src="/design/orbit/group7.svg" alt="" width={48} height={28} />
                </span>
              </span>

              {ELEMENTS.map((el) => (
                <span
                  key={el.label}
                  className={`orbit-node orbit-element--${el.tone}`}
                  style={{ ["--a" as string]: `${el.angle}deg`, ["--r" as string]: "128px" }}
                  aria-hidden
                >
                  <span className="orbit-face" style={{ animationDuration: `${SPIN_S}s` }}>
                    <span className="orbit-element__face">
                      <Image src={el.icon} alt="" width={18} height={18} />
                    </span>
                  </span>
                </span>
              ))}

              {SERVICES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className="orbit-node orbit-node--service"
                  style={{ ["--a" as string]: `${s.angle}deg`, ["--r" as string]: "178px" }}
                  onClick={() => scrollToBookConsultation(s.topic)}
                  aria-label={t(s.key)}
                >
                  <span className="orbit-face orbit-face--service" style={{ animationDuration: `${SPIN_S}s` }}>
                    <span className="orbit-pill">
                      <span className="orbit-pill__label">{t(s.key)}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="orbit-ticks" aria-hidden>
            {ZODIAC_TICKS.map((deg) => (
              <span key={deg} className="orbit-tick" style={{ transform: `rotate(${deg}deg)` }} />
            ))}
          </div>

          <button
            type="button"
            className="orbit-core"
            onClick={() => scrollToBookConsultation("General consultation")}
          >
            <span className="orbit-core__glow" aria-hidden />
            <span className="orbit-core__sphere">
              <span className="orbit-core__label">{t("orbitCenter")}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
