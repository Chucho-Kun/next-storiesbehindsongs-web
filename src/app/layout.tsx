import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/analytics";
import { jsonLdString } from "@/lib/json-ld";
import { buildOrganizationJsonLd } from "@/lib/organization";
import { AdSenseScript } from "@/shared/analytics/AdSenseScript";
import { AiReferralTracker } from "@/shared/analytics/AiReferralTracker";
import { GoogleAnalytics } from "@/shared/analytics/GoogleAnalytics";
import { GoogleTagManager } from "@/shared/analytics/GoogleTagManager";
import { Footer } from "@/shared/layout/Footer";
import { Header } from "@/shared/layout/Header";
import { OfflineBanner } from "@/shared/pwa/OfflineBanner";
import { PwaLaunchTracker } from "@/shared/pwa/PwaLaunchTracker";
import { PwaUpdatePrompt } from "@/shared/pwa/PwaUpdatePrompt";
import { PushOpenTracker } from "@/shared/pwa/PushOpenTracker";
import { FloatingActions } from "@/shared/ui/FloatingActions";
import "./globals.css";

// Las fuentes se sirven desde el repo (SIL OFL 1.1, subset latin). Así el build
// no descarga de Google Fonts: `next/font/google` fallaba de forma aleatoria en
// CI cuando Google devolvía URLs sin extensión (/l/font?kit=...), un bug de
// Turbopack (vercel/next.js#99114). Ver src/app/fonts/README.md.
const montserrat = localFont({
  src: [
    { path: "./fonts/montserrat-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/montserrat-700-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

const openSans = localFont({
  src: [{ path: "./fonts/open-sans-variable.woff2", weight: "300 800", style: "normal" }],
  variable: "--font-open-sans",
  display: "swap",
});

const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Stories Behind Songs",
  title: {
    default: "Stories Behind Songs",
    template: "%s | Stories Behind Songs",
  },
  description:
    "Discover the true stories behind popular songs: who wrote them, why, and what inspired the lyrics.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black",
    title: "Stories",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

const PWA_INSTALL_CAPTURE = `
if (typeof window !== "undefined") {
  window.__pwaInstallPrompt = window.__pwaInstallPrompt || null;
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    window.__pwaInstallPrompt = event;
    window.dispatchEvent(new Event("pwa-install-prompt-ready"));
  });
}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${openSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV !== "production"}
          reloadOnOnline={false}
        >
          <script dangerouslySetInnerHTML={{ __html: PWA_INSTALL_CAPTURE }} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(buildOrganizationJsonLd()) }}
          />
          <Header />
          <OfflineBanner />
          <div className="flex-1">{children}</div>
          <Footer />
          <PwaUpdatePrompt />
          <PwaLaunchTracker />
          <PushOpenTracker />
          <FloatingActions />
          <GoogleAnalytics />
          <AiReferralTracker />
          <GoogleTagManager />
          <AdSenseScript />
        </SerwistProvider>
      </body>
    </html>
  );
}
