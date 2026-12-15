import type { Metadata } from "next";
import { BookingWizard } from "@/components/BookingWizard";

export const metadata: Metadata = {
  title: "Book a Visit | Wag & Wander — Dog Daycare in Austin, TX",
};

export default function BookingPage() {
  return (
    <main id="v-book">
      <BookingWizard />
    </main>
  );
}
