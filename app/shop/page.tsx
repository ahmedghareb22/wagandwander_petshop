import type { Metadata } from "next";
import { ShopView } from "@/components/ShopView";
import { getCatalog } from "@/lib/products";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop | Wag & Wander — Dog Daycare in Austin, TX",
};

export default async function ShopPage() {
  const catalog = await getCatalog();

  return (
    <main id="v-shop">
      <ShopView catalog={catalog} />
    </main>
  );
}
