import Link from "next/link";

export default function GalleryPage() {
  return (
    <main id="v-photos">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">Gallery</span>
          <h1 className="disp">Life at Wag &amp; Wander.</h1>
          <p className="lede">
            Placeholder route for Gallery. Full content will be added in Prompt
            3.
          </p>
          <div>
            <Link className="btn" href="/">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
