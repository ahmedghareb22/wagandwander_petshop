import Link from "next/link";

export default function HomePage() {
  return (
    <main id="v-home">
      <section className="pg" id="top">
        <div className="wrap pg-in">
          <span className="eyebrow">Wag &amp; Wander · Austin, TX</span>
          <h1 className="disp">Home</h1>
          <p className="lede">
            Shared shell scaffold ready. Home page sections will be added in
            Prompt 2.
          </p>
          <div className="cta">
            <Link className="btn" href="/booking" data-cf="">
              Book a visit
            </Link>
            <Link className="btn ghost" href="/services">
              Services
            </Link>
            <Link className="btn ghost" href="/gallery">
              Gallery
            </Link>
            <Link className="btn ghost" href="/contact">
              Contact
            </Link>
            <Link className="btn ghost" href="/shop">
              Shop
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
