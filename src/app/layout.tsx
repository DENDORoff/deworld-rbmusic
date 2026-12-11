import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieBanner } from "@/components/cookie-banner";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DEWORLD ROBLOX MUSIC — каталог музыки Roblox по жанрам",
    template: "%s — DEWORLD ROBLOX MUSIC",
  },
  description:
    "DEWORLD ROBLOX MUSIC — каталог музыки для Roblox. Слушайте превью, копируйте ID одним нажатием, фильтруйте по жанрам и сохраняйте треки в избранное.",
  applicationName: "DEWORLD ROBLOX MUSIC",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "/",
    siteName: "DEWORLD ROBLOX MUSIC",
    title: "DEWORLD ROBLOX MUSIC — каталог музыки Roblox по жанрам",
    description:
      "Слушайте превью, копируйте Roblox ID, фильтруйте по жанрам и собирайте избранное.",
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    "theme-color": "#121614",
  },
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
      </body>
    </html>
  );
}
