import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getPublicSiteUrl();
  const now = new Date();
  const routes = [
    "",
    "/catalog",
    "/pricing",
    "/legal/privacy",
    "/legal/terms",
    "/legal/cookies",
    "/legal/consent",
    "/legal/refund",
    "/legal/data-request",
  ];
  return routes.map((route) => ({
    url: `${site}${route || "/"}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/catalog" ? "daily" : "monthly",
    priority: route === "" ? 1 : route === "/catalog" ? 0.9 : 0.5,
  }));
}
