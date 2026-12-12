import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieBanner } from "@/components/cookie-banner";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getCurrentUser, getCsrfTokenForCurrentSession } from "@/lib/auth";
import { getPublicSiteUrl } from "@/lib/env";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const siteUrl = getPublicSiteUrl();
const siteName = "DEWORLD ROBLOX MUSIC";
const description =
  "Каталог музыки для Roblox: слушайте превью, копируйте ID одним нажатием, фильтруйте по жанрам и сохраняйте треки в избранное.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — каталог музыки Roblox по жанрам`,
    template: `%s — ${siteName}`,
  },
  description,
  applicationName: siteName,
  alternates: { canonical: "/" },
  keywords: [
    "Roblox music",
    "Roblox ID",
    "музыка Roblox",
    "ID музыки Roblox",
    "каталог музыки Roblox",
    "Roblox audio",
    "DEWORLD",
  ],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "/",
    siteName,
    title: `${siteName} — каталог музыки Roblox по жанрам`,
    description:
      "Слушайте превью, копируйте Roblox ID, фильтруйте по жанрам и собирайте избранное.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} — каталог музыки Roblox по жанрам`,
    description:
      "Слушайте превью, копируйте Roblox ID, фильтруйте по жанрам и собирайте избранное.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "music",
};

export const viewport: Viewport = {
  themeColor: "#121614",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const csrfToken = await getCsrfTokenForCurrentSession();

  return (
    <html lang="ru">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <a className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#1f2523] focus:text-[#eceeea] focus:px-4 focus:py-2 focus:rounded" href="#main">
          Перейти к содержимому
        </a>
        <SiteHeader user={user} csrfToken={csrfToken} />
        <main id="main">{children}</main>
        <SiteFooter />
        <CookieBanner />
        <SmoothScroll />
      </body>
    </html>
  );
}
