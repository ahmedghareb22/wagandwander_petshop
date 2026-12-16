import { HomePartA } from "@/components/HomePartA";
import { HomePartB } from "@/components/HomePartB";
import { getGallery, getServices, getSiteSettings } from "@/lib/content";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, services, gallery] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getGallery(),
  ]);

  return (
    <main id="v-home">
      <HomePartA settings={settings} services={services} />
      <HomePartB settings={settings} services={services} gallery={gallery} />
    </main>
  );
}
