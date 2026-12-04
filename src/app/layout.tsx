import type { Metadata } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/analytics";
import { jsonLdString } from "@/lib/json-ld";
import { buildOrganizationJsonLd } from "@/lib/organization";
import { AdSenseScript } from "@/shared/analytics/AdSenseScript";
import { AiReferralTracker } from "@/shared/analytics/AiReferralTracker";
import { GoogleAnalytics } from "@/shared/analytics/GoogleAnalytics";
import { GoogleTagManager } from "@/shared/analytics/GoogleTagManager";
import { FavoritesFab } from "@/shared/favorites/FavoritesFab";
import { Footer } from "@/shared/layout/Footer";
import { Header } from "@/shared/layout/Header";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ScrollToTopButton } from "@/shared/ui/ScrollToTopButton";
import "./globals.css";

const montserrat = Montserrat({
  weight: "700",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-montserrat",
});

const openSans = Open_Sans({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
});

const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Stories Behind Songs",
    template: "%s | Stories Behind Songs",
  },
  description:
    "Discover the true stories behind popular songs: who wrote them, why, and what inspired the lyrics.",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${openSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(buildOrganizationJsonLd()) }}
        />
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        <LanguageSwitcher />
        <ScrollToTopButton />
        <FavoritesFab />
        <GoogleAnalytics />
        <AiReferralTracker />
        <GoogleTagManager />
        <AdSenseScript />
      </body>
    </html>
  );
}
