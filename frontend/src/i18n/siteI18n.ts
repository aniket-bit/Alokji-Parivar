import {
  desktopNavigation,
  homeFooterSections,
  mobileNavigation,
  type DesktopNavItem,
  type MobileNavGroup,
  type MobileNavLink,
  type NavDropdownItem,
} from "@/config/site";
import { translations, type Lang, type TranslationKey } from "@/i18n/translations";

const NAV_LABEL_KEYS: Record<string, TranslationKey> = {
  Kundli: "navKundli",
  Horoscope: "navHoroscope",
  Messages: "navMessages",
  "My Bookings": "navMyBookings",
  "Chat with Astrologer": "navChatAdvisor",
  "Book advisor consultation": "navTalkAdvisor",
  Shop: "navShop",
  Cart: "navCart",
  "Astrologer Login": "navAdvisorLogin",
  "Free Kundli": "navFreeKundli",
  "Kundli Matching": "navKundliMatching",
  "Today's Horoscope": "navTodayHoroscope",
};

const NAV_DESC_KEYS: Record<string, TranslationKey> = {
  "Generate your birth chart": "navDescFreeKundli",
  "Marriage compatibility": "navDescKundliMatching",
  "Daily rashifal by sign": "navDescTodayHoroscope",
};

const FOOTER_KEYS: Record<string, TranslationKey> = {
  About: "footerAbout",
  Services: "footerServices",
  Kundli: "footerKundli",
  Match: "footerMatch",
  Store: "footerStore",
  Advisors: "footerAdvisors",
  Book: "footerBook",
};

function tr(lang: Lang, key: TranslationKey): string {
  return translations[lang][key] ?? translations.en[key];
}

function localizeDropdownItem(lang: Lang, item: NavDropdownItem): NavDropdownItem {
  const labelKey = NAV_LABEL_KEYS[item.label];
  const descKey = item.description ? NAV_DESC_KEYS[item.description] : undefined;
  return {
    ...item,
    label: labelKey ? tr(lang, labelKey) : item.label,
    description: descKey ? tr(lang, descKey) : item.description,
  };
}

function localizeDesktopItem(lang: Lang, item: DesktopNavItem): DesktopNavItem {
  const labelKey = NAV_LABEL_KEYS[item.label];
  if (item.type === "dropdown") {
    return {
      ...item,
      label: labelKey ? tr(lang, labelKey) : item.label,
      items: item.items.map((i) => localizeDropdownItem(lang, i)),
    };
  }
  return {
    ...item,
    label: labelKey ? tr(lang, labelKey) : item.label,
  };
}

function localizeMobileLink(lang: Lang, link: MobileNavLink): MobileNavLink {
  const labelKey = NAV_LABEL_KEYS[link.label];
  return {
    ...link,
    label: labelKey ? tr(lang, labelKey) : link.label,
  };
}

export function localizeDesktopNavigation(lang: Lang): DesktopNavItem[] {
  return desktopNavigation.map((item) => localizeDesktopItem(lang, item));
}

export function localizeMobileNavigation(lang: Lang): {
  groups: MobileNavGroup[];
  links: MobileNavLink[];
} {
  return {
    groups: mobileNavigation.groups.map((group) => ({
      ...group,
      label: NAV_LABEL_KEYS[group.label] ? tr(lang, NAV_LABEL_KEYS[group.label]) : group.label,
      items: group.items.map((item) => localizeDropdownItem(lang, item)),
    })),
    links: mobileNavigation.links.map((link) => localizeMobileLink(lang, link)),
  };
}

export function localizeFooterSections(lang: Lang) {
  return homeFooterSections.map((s) => ({
    ...s,
    label: FOOTER_KEYS[s.label] ? tr(lang, FOOTER_KEYS[s.label]) : s.label,
  }));
}
