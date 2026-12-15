import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PageEntrance } from "@/components/PageEntrance";
import { ALT, GAL, IMG, POS } from "@/lib/media";

export const metadata: Metadata = {
  title: "Gallery | Wag & Wander — Dog Daycare in Austin, TX",
};

export default function GalleryPage() {
  return (
    <main id="v-photos">
      <PageEntrance parallaxFrames>
        <section className="pg">
          <div className="wrap pg-in">
            <span className="eyebrow">Gallery</span>
            <h1 className="disp">Life at Wag &amp; Wander.</h1>
            <p className="lede">
              A peek at the happy faces, the play area and the boutique shelves.
            </p>
            <div className="gal" id="gal2">
              {GAL.map(([key, height, caption]) => (
                <div
                  className="fr"
                  key={key}
                  style={{ "--h": `${height}px` } as CSSProperties}
                >
                  <div className="in">
                    <img
                      src={IMG[key]}
                      alt={ALT[key]}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: POS[key] }}
                    />
                  </div>
                  <span className="cap">{caption}</span>
                </div>
              ))}
            </div>
            <div>
              <Link className="btn" href="/booking">
                Book your dog’s first day free
              </Link>
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
