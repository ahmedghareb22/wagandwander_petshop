import type { Metadata } from "next";
import Link from "next/link";
import { PageEntrance } from "@/components/PageEntrance";
import { getServices, getSiteSettings } from "@/lib/content";
import { isFreeDayOffer, splitHoursLines } from "@/lib/defaults";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Services & Pricing | Wag & Wander — Dog Daycare in Austin, TX",
};

function getServiceCta(name: string, index: number): {
  label: string;
  href: string;
  className: string;
} {
  const lower = name.toLowerCase();
  if (lower.includes("boutique") || lower.includes("shop") || index === 3) {
    return { label: "Visit the shop", href: "/shop", className: "btn ghost" };
  }
  if (lower.includes("daycare") || index === 0) {
    return { label: "Book daycare", href: "/booking", className: "btn lt" };
  }
  if (lower.includes("board") || index === 1) {
    return { label: "Book boarding", href: "/booking", className: "btn" };
  }
  if (lower.includes("groom") || index === 2) {
    return { label: "Book a groom", href: "/booking", className: "btn" };
  }
  return { label: "Book a visit", href: "/booking", className: "btn" };
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getServices(),
  ]);
  const showFreeDayItem =
    settings.offer.enabled && isFreeDayOffer(settings.offer);
  const hoursLines = splitHoursLines(settings.contact.hours);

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
              {services.map((svc, idx) => {
                const cta = getServiceCta(svc.name, idx);
                const isFrom = /^from\b/i.test(svc.unit.trim());
                const visibleItems = showFreeDayItem
                  ? svc.items
                  : svc.items.filter((item) => !/first day free/i.test(item));

                return (
                  <article className="pc" key={svc.id || svc.name}>
                    <h2>{svc.name}</h2>
                    {svc.price > 0 ? (
                      <div className="amt">
                        {isFrom ? (
                          <>
                            <small>from </small>${svc.price}
                          </>
                        ) : (
                          <>
                            ${svc.price}
                            {svc.unit ? <small> / {svc.unit}</small> : null}
                          </>
                        )}
                      </div>
                    ) : (
                      <div
                        className="amt"
                        style={{ fontSize: "clamp(24px,2.4vw,32px)" }}
                      >
                        {svc.unit}
                      </div>
                    )}
                    <ul>
                      {visibleItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <Link className={cta.className} href={cta.href}>
                      {cta.label}
                    </Link>
                  </article>
                );
              })}
            </div>
            <div className="know">
              <span>Rabies, DHPP &amp; Bordetella vaccines required</span>
              {hoursLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
