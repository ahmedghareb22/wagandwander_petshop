import type { Metadata } from "next";
import { BookingWizard } from "@/components/BookingWizard";
import { getServices, getSiteSettings } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book a Visit | Wag & Wander — Dog Daycare in Austin, TX",
};

export default async function BookingPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getServices(),
  ]);

  return (
    <main id="v-book">
      <BookingWizard settings={settings} services={services} />
    </main>
  );
}
