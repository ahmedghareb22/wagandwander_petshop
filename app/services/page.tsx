import Link from "next/link";

export default function ServicesPage() {
  return (
    <main id="v-pricing">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">Services &amp; pricing</span>
          <h1 className="disp">Simple prices, happy dogs.</h1>
          <p className="lede">
            Placeholder route for Services &amp; Pricing. Full content will be
            added in Prompt 3.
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
