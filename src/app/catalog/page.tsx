import { CatalogView } from "@/components/catalog-view";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Каталог",
  description: "Каталог музыки Roblox: поиск по жанрам, названиям и ID, прослушивание превью и копирование ID.",
  alternates: { canonical: "/catalog" },
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <CatalogView
      searchParams={sp}
      basePath="/catalog"
      title="Каталог музыки для Roblox"
      description="Ищите треки по названию, автору или Roblox ID. Фильтр по жанру и сортировка помогают быстро собрать нужный набор."
    />
  );
}
