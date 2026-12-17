import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PageEntrance } from "@/components/PageEntrance";
import { getGallery, getSiteSettings } from "@/lib/content";
import { isFreeDayOffer } from "@/lib/defaults";
import { IMG, POS, type ImgKey } from "@/lib/media";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Gallery | Wag & Wander — Dog Daycare in Austin, TX",
};

const GALLERY_HEIGHTS = [300, 380, 340, 260, 360, 300, 340, 280];

const URL_TO_POS: Record<string, string> = Object.fromEntries(
  (Object.keys(IMG) as ImgKey[]).map((k) => [IMG[k], POS[k]])
);

export default async function GalleryPage() {
  const [gallery, settings] = await Promise.all([
    getGallery(),
    getSiteSettings(),
  ]);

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
              {gallery.map((photo, idx) => {
                const height =
                  GALLERY_HEIGHTS[idx % GALLERY_HEIGHTS.length] || 320;
                return (
                  <div
                    className="fr"
                    key={photo.id || `${photo.imageUrl}-${idx}`}
                    style={{ "--h": `${height}px` } as CSSProperties}
                  >
                    <div className="in">
                      <img
                        src={photo.imageUrl}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        style={{
                          objectPosition:
                            URL_TO_POS[photo.imageUrl] || "50% 45%",
                        }}
                      />
                    </div>
                    {photo.caption ? (
                      <span className="cap">{photo.caption}</span>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <div>
              <Link className="btn" href="/booking">
                {settings.offer.enabled
                  ? isFreeDayOffer(settings.offer)
                    ? "Book your dog\u2019s first day free"
                    : settings.offer.ctaLabel || "Book a visit"
                  : "Book a visit"}
              </Link>
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
