import type { Metadata } from "next";
import { AuthHydrator } from "@/components/AuthHydrator";
import { AuthUiProvider } from "@/context/AuthUiContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteChrome } from "@/components/SiteChrome";
import { GlobalAuthQuery } from "@/components/GlobalAuthQuery";
import { CartToast } from "@/components/store/CartToast";
import { HomeHashScroll } from "@/components/HomeHashScroll";
import { ScrollRestorationFix } from "@/components/ScrollRestorationFix";
import { CosmosBackground } from "@/components/CosmosBackground";
import { GoogleTagManagerNoscript, GoogleTags } from "@/components/GoogleTags";
import { siteBrand, siteMeta } from "@/config/site";
import { brandLogo } from "@/lib/brandAssets";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteBrand.siteUrl),
  title: {
    default: siteMeta.title,
    template: siteMeta.titleTemplate,
  },
  description: siteMeta.description,
  verification: {
    google: "-4ZDRTqVEesAxaBnDGsbNbK846EXIfVccuCVbXltBqE",
  },
  icons: {
    icon: brandLogo.favicon,
    apple: brandLogo.src192,
  },
  openGraph: {
    title: siteMeta.ogTitle,
    description: siteMeta.ogDescription,
    images: [{ url: brandLogo.src512, width: 512, height: 512, alt: brandLogo.alt }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" suppressHydrationWarning className="h-full scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Poppins:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("astroalok-lang");if(l==="en"||l==="hi")document.documentElement.lang=l;}catch(e){}})();`,
          }}
        />
        <GoogleTags />
      </head>
      <body className="relative min-h-full font-sans text-[var(--text-primary)] antialiased">
        <GoogleTagManagerNoscript />
        <CosmosBackground />
        <LanguageProvider>
        <AuthUiProvider>
          <AuthHydrator>
            <div className="relative z-[1] flex min-h-full flex-col">
              <GlobalAuthQuery />
              <ScrollRestorationFix />
              <HomeHashScroll />
              <SiteChrome />
              <CartToast />
              <main className="w-full flex-1">{children}</main>
            </div>
          </AuthHydrator>
        </AuthUiProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
