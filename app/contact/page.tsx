import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageEntrance } from "@/components/PageEntrance";
import { getServices, getSiteSettings } from "@/lib/content";
import {
  formatHoursSentence,
  isFreeDayOffer,
  toTelHref,
} from "@/lib/defaults";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About, Contact & FAQ | Wag & Wander — Dog Daycare in Austin, TX",
};

interface FaqItem {
  question: string;
  answer: string;
}

export default async function ContactPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getServices(),
  ]);

  const { offer, contact } = settings;
  const daycare = services.find((s) => /daycare/i.test(s.name));
  const boarding = services.find((s) => /board/i.test(s.name));
  const grooming = services.find((s) => /groom/i.test(s.name));
  const dcPrice = daycare?.price ?? 35;
  const bdPrice = boarding?.price ?? 55;
  const grPrice = grooming?.price ?? 65;

  const hoursAnswer = formatHoursSentence(contact.hours);
  const pricingAnswer = `Daycare is $${dcPrice} per day, overnight boarding is $${bdPrice} per night and grooming starts from $${grPrice}.`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    contact.address
  )}`;

  const freeDayOffer = offer.enabled && isFreeDayOffer(offer);
  const faqItems: FaqItem[] = [
    ...(offer.enabled
      ? [
          freeDayOffer
            ? {
                question: "Is my dog’s first day really free?",
                answer:
                  "Yes. The first day of daycare is free and includes a short trial assessment so your dog feels comfortable.",
              }
            : {
                question: offer.pill
                  ? `How does the “${offer.pill}” offer work?`
                  : "Do you have a welcome offer?",
                answer:
                  offer.body ||
                  offer.heading ||
                  "Ask our team when booking your visit.",
              },
        ]
      : []),
    {
      question: "Which vaccines are required?",
      answer: "Rabies, DHPP and Bordetella must be up to date for every dog.",
    },
    {
      question: "What are your hours?",
      answer: `${hoursAnswer.replace(/\.$/, "")}.`,
    },
    {
      question: "How much do daycare, boarding and grooming cost?",
      answer: pricingAnswer,
    },
    {
      question: "How do I book?",
      answer: `Use the booking form or call ${contact.phone}.`,
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <main id="v-visit">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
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
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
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
                  <b>{contact.address}</b>
                  <br />
                  {contact.hours}
                  <br />
                  <a href={toTelHref(contact.phone)}>{contact.phone}</a> ·{" "}
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </p>
                <div>
                  <a
                    className="btn ghost sm"
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
              <ContactForm contactEmail={contact.email} />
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
              {faqItems.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
