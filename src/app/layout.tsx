import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/analytics";
import { AdSenseScript } from "@/shared/analytics/AdSenseScript";
import { GoogleAnalytics } from "@/shared/analytics/GoogleAnalytics";
import { GoogleTagManager } from "@/shared/analytics/GoogleTagManager";
import { Footer } from "@/shared/layout/Footer";
import { Header } from "@/shared/layout/Header";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        <LanguageSwitcher />
        <GoogleAnalytics />
        <GoogleTagManager />
        <AdSenseScript />
      </body>
    </html>
  );
}
