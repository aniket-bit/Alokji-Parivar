/**
 * Site-wide content and navigation.
 * Edit desktop vs mobile blocks independently — each viewport can use different labels, links, and visibility.
 */

export type NavDropdownItem = {
  label: string;
  href: string;
  description?: string;
  sectionId?: string;
  /** e.g. horoscope period: today | weekly | monthly */
  period?: string;
};

export type DesktopNavItem =
  | { type: "dropdown"; label: string; items: NavDropdownItem[] }
  | { type: "section"; label: string; sectionId: string; highlight?: boolean }
  | { type: "route"; label: string; href: string; highlight?: boolean; signedInOnly?: boolean };

export type MobileNavGroup = {
  label: string;
  items: NavDropdownItem[];
};

export type MobileNavLink =
  | { type: "section"; label: string; sectionId: string; highlight?: boolean }
  | { type: "route"; label: string; href: string; highlight?: boolean; signedInOnly?: boolean };

/** Text that can differ between mobile and desktop. Omit `mobile` to reuse desktop. */
export type ResponsiveText = {
  desktop: string;
  mobile?: string;
};

const phoneContacts = [
  { number: "8084909333", display: "+91 80849 09333", tel: "+918084909333" },
  { number: "9031675203", display: "+91 90316 75203", tel: "+919031675203" },
  { number: "9031675205", display: "+91 90316 75205", tel: "+919031675205" },
] as const;

export const siteBrand = {
  name: "Alok Ji Parivar",
  tagline: "astrology, done with care",
  /** Brand accent — demo amber */
  logoOrange: "#f59e0b",
  logoSrc: "/images/alok-g-parivar-logo.jpeg",
  logoSymbol: "ॐ",
  siteUrl: "https://alokjiparivar.com",
  siteUrlDisplay: "alokjiparivar.com",
  phoneContacts,
  phone: phoneContacts.map((contact) => contact.display).join(" · "),
  phoneTel: phoneContacts[0].tel,
  email: "support@alokjiparivar.com",
  quoteAttribution: "— Alok Ji Parivar",
} as const;

export const siteMeta = {
  title: "Alok Ji Parivar — Spiritual Guidance",
  titleTemplate: "%s — Alok Ji Parivar",
  description:
    "Vedic guidance reimagined. Kundli, matchmaking, spiritual counseling, and trusted advisors—rooted in ancient wisdom.",
  ogTitle: "Alok Ji Parivar",
  ogDescription: "Perfect solutions for your day-to-day difficulties through Vedic wisdom.",
} as const;

export const siteLanguages = [
  { code: "en", label: "Eng" },
  { code: "hi", label: "हिंदी" },
] as const;

/** Footer quick links (same on all viewports). */
export const homeFooterSections = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "kundli", label: "Kundli" },
  { id: "matchmaking", label: "Match" },
  { id: "store", label: "Store", href: "/shop" },
  { id: "advisors", label: "Advisors" },
  { id: "book", label: "Book" },
] as const;

const kundliItems: NavDropdownItem[] = [
  { label: "Free Kundli", href: "/#kundli-chart", sectionId: "kundli-chart", description: "Generate your birth chart" },
  { label: "Kundli Matching", href: "/#matchmaking", sectionId: "matchmaking", description: "Marriage compatibility" },
];

const horoscopeItems: NavDropdownItem[] = [
  { label: "Today's Horoscope", href: "/#horoscope", sectionId: "horoscope", description: "Daily rashifal by sign" },
];

/** Desktop header — full AstroTalk-style menu with dropdowns. */
export const desktopNavigation: DesktopNavItem[] = [
  { type: "dropdown", label: "Kundli", items: kundliItems },
  { type: "dropdown", label: "Horoscope", items: horoscopeItems },
  { type: "route", label: "Messages", href: "/chat", highlight: true, signedInOnly: true },
  { type: "route", label: "My Bookings", href: "/bookings", signedInOnly: true },
  { type: "section", label: "Chat with Astrologer", sectionId: "advisors", highlight: true },
  { type: "section", label: "Book advisor consultation", sectionId: "book", highlight: true },
  { type: "route", label: "Shop", href: "/shop" },
];

/**
 * Mobile drawer — grouped sections; labels can be shorter than desktop.
 * Set `groups: []` and use only `links` for a flat menu.
 */
export const mobileNavigation = {
  groups: [
    { label: "Kundli", items: kundliItems },
    {
      label: "Horoscope",
      items: horoscopeItems,
    },
  ] satisfies MobileNavGroup[],
  links: [
    { type: "route", label: "Messages", href: "/chat", highlight: true, signedInOnly: true },
  { type: "route", label: "My Bookings", href: "/bookings", signedInOnly: true },
    { type: "section", label: "Chat with Astrologer", sectionId: "advisors", highlight: true },
    { type: "section", label: "Book advisor consultation", sectionId: "book", highlight: true },
    { type: "route", label: "Shop", href: "/shop" },
    { type: "route", label: "Cart", href: "/store/cart" },
    { type: "route", label: "Astrologer Login", href: "/advisor/login" },
  ] satisfies MobileNavLink[],
};

/** Landing hero — optional shorter copy on small screens. */
export const siteKundliAudience = {
  title: "Who Should Get a Janam Kundli Made?",
  intro:
    "Anyone who is facing a dilemma in life can have your Kundli guide your next steps. It helps you understand the right timing, make better decisions, and move forward with clarity and confidence.",
  items: [
    {
      title: "Students",
      body: "Who want clarity on their strengths, academic path, and future career direction.",
    },
    {
      title: "Job seekers",
      body: "Who are struggling to find the right opportunity or succeed in competitive exams.",
    },
    {
      title: "Business owners",
      body: "Who are facing losses, uncertain decisions, or confusion about the right timing to act.",
    },
    {
      title: "Couples",
      body: "Who are dealing with relationship challenges or delays in marriage.",
    },
    {
      title: "Parents",
      body: "Who want clarity on their child's future, strengths, and right direction.",
    },
  ],
  cta: "Order Now",
} as const;

export const siteHero = {
  greeting: {
    desktop: "नमस्ते — Welcome to Alok Ji Parivar",
    mobile: "Welcome to Alok Ji Parivar",
  },
  greetingBody: {
    desktop:
      "Jai Shri Ram. It is my privilege to walk beside you on your spiritual path. Through Vedic astrology, kundli, matchmaking, and heartfelt counsel, may you find clarity in relationships, confidence in your career, and peace in every step forward.",
    mobile:
      "Jai Shri Ram. Find clarity and peace through Vedic kundli, matchmaking, and personal guidance—rooted in tradition, made for your life today.",
  },
  title: {
    desktop: "Perfect Solution for Your\nDay-to-day Difficulties",
    mobile: "Solutions for Your\nDaily Challenges",
  },
  subtitle: {
    desktop: "Aligning your essence through Vedic wisdom and spiritual mastery.",
    mobile: "Vedic wisdom and spiritual mastery for everyday life.",
  },
  cta: { desktop: "Book a session →", mobile: "Book a session →" },
  portraitAlt: "Alok Ji Parivar Vedic astrology and spiritual guidance",
  imageAlt: "Spiritual meditation with divine light",
} as const;

export const siteAbout = {
  heading: { desktop: "About Alok Ji Parivar", mobile: "About Alok Ji Parivar" },
  paragraphs: {
    desktop: [
      "At Alok Ji Parivar, we invite you to explore the ancient science of astrology, where the stars and planets weave a story of your life's potential.",
      "Rooted in Vedic traditions, our mission is to offer deeply personalized guidance through Kundli analysis, numerology, palmistry, and Vastu.",
    ],
    mobile: [
      "Explore Vedic astrology with personalized Kundli, numerology, palmistry, and Vastu guidance.",
      "Ancient wisdom for your career, relationships, and spiritual path.",
    ],
  },
  highlight: "We make ancient wisdom accessible, guiding you through your career, personal growth, and spiritual journey.",
} as const;

export const siteMission = {
  quote: {
    desktop:
      "At Alok Ji Parivar, our mission is to illuminate the path for every individual seeking clarity, peace, and prosperity through the timeless wisdom of the Vedas.",
    mobile:
      "We illuminate your path to clarity, peace, and prosperity through timeless Vedic wisdom.",
  },
} as const;

export function pickResponsiveText(text: ResponsiveText, isMobile: boolean): string {
  if (isMobile && text.mobile) return text.mobile;
  return text.desktop;
}

/** Split hero title on newlines for rendering. */
export function heroTitleLines(text: ResponsiveText, isMobile: boolean): string[] {
  return pickResponsiveText(text, isMobile).split("\n");
}
