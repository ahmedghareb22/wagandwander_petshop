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

export const metadata: Metadata = {
  title: "Dog Daycare in Austin, TX | Wag & Wander — Daycare, Grooming & Boutique",
  description:
    "Wag & Wander is a dog daycare, grooming and boutique on South Congress in Austin, TX. Daycare $35/day, boarding $55/night, grooming from $65. Your dog's first day is free.",
  openGraph: {
    type: "website",
    siteName: "Wag & Wander",
    title: "Dog Daycare in Austin, TX | Wag & Wander",
    description:
      "Dog daycare, overnight boarding, grooming and a boutique in Austin, TX. Book your dog's first day free.",
  },
};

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
