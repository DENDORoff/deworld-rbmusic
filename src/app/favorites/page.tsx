import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CatalogView } from "@/components/catalog-view";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Избранное",
  description: "Ваши сохранённые треки Roblox в DEWORLD ROBLOX MUSIC.",
  robots: { index: false, follow: true },
};

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/favorites");
  const sp = await searchParams;
  return (
    <CatalogView
      searchParams={sp}
      basePath="/favorites"
      favoritesOnly
      title="Ваше избранное"
      description="Треки, которые вы сохранили. Убирайте лишнее кнопкой «Сохранено» или добавляйте новые из каталога."
    />
  );
}
