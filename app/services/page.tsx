import type { Metadata } from "next";
import Link from "next/link";
import { PageEntrance } from "@/components/PageEntrance";

export const metadata: Metadata = {
  title: "Services & Pricing | Wag & Wander — Dog Daycare in Austin, TX",
};

export default function ServicesPage() {
  return (
    <main id="v-pricing">
      <PageEntrance>
        <section className="pg">
          <div className="wrap pg-in">
            <span className="eyebrow">Services &amp; pricing</span>
            <h1 className="disp">Simple prices, happy dogs.</h1>
            <p className="lede">
              Daycare, overnight boarding, grooming and a boutique, all under
              one roof on South Congress.
            </p>
            <div className="pcs">
              <article className="pc">
                <h2>Daycare</h2>
                <div className="amt">
                  $35<small> / day</small>
                </div>
                <ul>
                  <li>First day free, with a trial assessment</li>
                  <li>Supervised group play</li>
                  <li>Rest time &amp; cuddles</li>
                </ul>
                <Link className="btn lt" href="/booking">
                  Book daycare
                </Link>
              </article>
              <article className="pc">
                <h2>Overnight Boarding</h2>
                <div className="amt">
                  $55<small> / night</small>
                </div>
                <ul>
                  <li>Cozy, safe sleepover</li>
                  <li>Evening play</li>
                  <li>Morning walk</li>
                </ul>
                <Link className="btn" href="/booking">
                  Book boarding
                </Link>
              </article>
              <article className="pc">
                <h2>Grooming</h2>
                <div className="amt">
                  <small>from </small>$65
                </div>
                <ul>
                  <li>Bath &amp; haircut</li>
                  <li>Nail trim</li>
                  <li>Ear cleaning</li>
                </ul>
                <Link className="btn" href="/booking">
                  Book a groom
                </Link>
              </article>
              <article className="pc">
                <h2>Boutique</h2>
                <div
                  className="amt"
                  style={{ fontSize: "clamp(24px,2.4vw,32px)" }}
                >
                  Treats · Toys · Essentials
                </div>
                <ul>
                  <li>Healthy treats</li>
                  <li>Toys</li>
                  <li>Everyday essentials</li>
                </ul>
                <Link className="btn ghost" href="/shop">
                  Visit the shop
                </Link>
              </article>
            </div>
            <div className="know">
              <span>Rabies, DHPP &amp; Bordetella vaccines required</span>
              <span>Mon–Sat · 7 AM–7 PM</span>
              <span>Sunday closed</span>
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
