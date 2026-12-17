import type { Metadata, Viewport } from "next";
import { Fredoka, Shrikhand } from "next/font/google";
import "./globals.css";
import { Loader } from "@/components/Loader";
import { SvgSprites } from "@/components/SvgSprites";
import { NavProvider } from "@/components/NavProvider";
import { CartProvider } from "@/components/CartProvider";
import { MotionShell } from "@/components/MotionShell";
import { Header } from "@/components/Header";
import { MobileMenu } from "@/components/MobileMenu";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { getServices, getSiteSettings } from "@/lib/content";
import { extractCityState } from "@/lib/defaults";

export const revalidate = 60;

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fredoka",
  display: "swap",
});

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-shrikhand",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getServices(),
  ]);
  const cityState = extractCityState(settings.contact.address);
  const daycare = services.find((s) => /daycare/i.test(s.name));
  const boarding = services.find((s) => /board/i.test(s.name));
  const grooming = services.find((s) => /groom/i.test(s.name));
  const dcPrice = daycare?.price ?? 35;
  const bdPrice = boarding?.price ?? 55;
  const grPrice = grooming?.price ?? 65;

  const freeDayOffer =
    settings.offer.enabled &&
    /\bfirst\s+day\b.*\bfree\b|\bfirst\s+day\s+is\s+on\s+us\b/i.test(
      `${settings.offer.pill} ${settings.offer.heading} ${settings.offer.badge}`
    );
  const customOfferSuffix =
    settings.offer.enabled && !freeDayOffer && settings.offer.pill
      ? ` ${settings.offer.pill}.`
      : "";

  const freeDesc = freeDayOffer
    ? " Your dog's first day is free."
    : customOfferSuffix;
  const freeOg = freeDayOffer
    ? " Book your dog's first day free."
    : customOfferSuffix;

  return {
    title: `Dog Daycare in ${cityState} | Wag & Wander — Daycare, Grooming & Boutique`,
    description: `Wag & Wander is a dog daycare, grooming and boutique on South Congress in ${cityState}. Daycare $${dcPrice}/day, boarding $${bdPrice}/night, grooming from $${grPrice}.${freeDesc}`,
    openGraph: {
      type: "website",
      siteName: "Wag & Wander",
      title: `Dog Daycare in ${cityState} | Wag & Wander`,
      description: `Dog daycare, overnight boarding, grooming and a boutique in ${cityState}.${freeOg}`,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#034d54",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${shrikhand.variable} ld`}
      suppressHydrationWarning
    >
      <body>
        <Loader />
        <noscript>
          <style>{`#loader{display:none}html.ld{overflow:auto}`}</style>
        </noscript>
        <SvgSprites />
        <NavProvider>
          <CartProvider>
            <MotionShell>
              <Header />
              <MobileMenu />
              <CartDrawer />
              {children}
              <Footer />
            </MotionShell>
          </CartProvider>
        </NavProvider>
      </body>
    </html>
  );
}
