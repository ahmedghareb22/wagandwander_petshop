import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageEntrance } from "@/components/PageEntrance";

export const metadata: Metadata = {
  title: "About, Contact & FAQ | Wag & Wander — Dog Daycare in Austin, TX",
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is my dog’s first day really free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The first day of daycare is free and includes a short trial assessment so your dog feels comfortable.",
      },
    },
    {
      "@type": "Question",
      name: "Which vaccines are required?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Rabies, DHPP and Bordetella must be up to date for every dog.",
      },
    },
    {
      "@type": "Question",
      name: "What are your hours?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Monday to Saturday, 7 AM to 7 PM. We are closed on Sundays.",
      },
    },
    {
      "@type": "Question",
      name: "How much does daycare, boarding and grooming cost?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Daycare is $35 per day, overnight boarding is $55 per night and grooming starts from $65.",
      },
    },
    {
      "@type": "Question",
      name: "How do I book?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use the booking form on our website or call (512) 555-0147.",
      },
    },
  ],
};

export default function ContactPage() {
  return (
    <main id="v-visit">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <PageEntrance>
        <section className="pg">
          <div className="wrap pg-in">
            <span className="eyebrow">About &amp; contact</span>
            <h1 className="disp">Come say hi.</h1>
            <p className="lede">
              Wag &amp; Wander is a dog daycare, grooming and boutique in
              Austin, Texas. We believe every dog deserves a happy, safe place
              to play while their humans are away.
            </p>
            <div className="vg">
              <div style={{ display: "grid", gap: "18px" }}>
                <a
                  className="map"
                  href="https://www.google.com/maps/search/?api=1&query=1234+South+Congress+Ave+Austin+TX+78704"
                  target="_blank"
                  rel="noopener"
                  aria-label="Open Wag & Wander in Google Maps"
                >
                  <svg
                    viewBox="0 0 600 360"
                    role="img"
                    aria-label="Map: Wag & Wander on South Congress Ave, Austin"
                  >
                    <rect width="600" height="360" fill="#f3dcc4" />
                    <path
                      d="M0 250h600M0 110h600M120 0v360M470 0v360"
                      stroke="#fcf0e4"
                      strokeWidth="20"
                    />
                    <path
                      d="M310 0L260 360"
                      stroke="#fff8f0"
                      strokeWidth="36"
                    />
                    <text
                      x="326"
                      y="300"
                      fontFamily="var(--font-fredoka), Fredoka, sans-serif"
                      fontSize="18"
                      fontWeight="600"
                      fill="#034d54"
                    >
                      S Congress Ave
                    </text>
                    <g transform="translate(286 170)">
                      <path
                        d="M0 0C-26-34-40-46-40-70a40 40 0 1 1 80 0c0 24-14 36-40 70z"
                        fill="#f0821f"
                      />
                      <circle cy="-70" r="15" fill="#fcf0e4" />
                    </g>
                  </svg>
                </a>
                <p>
                  <b>1234 South Congress Ave, Austin, TX 78704</b>
                  <br />
                  Mon–Sat · 7 AM–7 PM · Sunday closed
                  <br />
                  <a href="tel:+15125550147">(512) 555-0147</a> ·{" "}
                  <a href="mailto:hello@wagandwander.com">
                    hello@wagandwander.com
                  </a>
                </p>
                <div>
                  <a
                    className="btn ghost sm"
                    href="https://www.google.com/maps/search/?api=1&query=1234+South+Congress+Ave+Austin+TX+78704"
                    target="_blank"
                    rel="noopener"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
              <ContactForm />
            </div>
            <div className="faq">
              <h2
                className="disp"
                style={{
                  fontSize: "clamp(32px,4.4vw,60px)",
                  marginBottom: ".4em",
                }}
              >
                Good to know
              </h2>
              <details>
                <summary>Is my dog’s first day really free?</summary>
                <p>
                  Yes. The first day of daycare is free and includes a short
                  trial assessment so your dog feels comfortable.
                </p>
              </details>
              <details>
                <summary>Which vaccines are required?</summary>
                <p>
                  Rabies, DHPP and Bordetella must be up to date for every dog.
                </p>
              </details>
              <details>
                <summary>What are your hours?</summary>
                <p>
                  Monday to Saturday, 7 AM to 7 PM. We are closed on Sundays.
                </p>
              </details>
              <details>
                <summary>How much do daycare, boarding and grooming cost?</summary>
                <p>
                  Daycare is $35 per day, overnight boarding is $55 per night and
                  grooming starts from $65.
                </p>
              </details>
              <details>
                <summary>How do I book?</summary>
                <p>Use the booking form or call (512) 555-0147.</p>
              </details>
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
