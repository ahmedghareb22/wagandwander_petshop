import type { Metadata } from "next";
import { AdminGate } from "@/components/AdminGate";

export const metadata: Metadata = {
  title: "Admin | Wag & Wander",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main id="v-admin">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">Admin</span>
          <h1 className="disp">Wag &amp; Wander CMS</h1>
          <AdminGate />
        </div>
      </section>
    </main>
  );
}
