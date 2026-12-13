import Link from "next/link";

export default function ContactPage() {
  return (
    <main id="v-visit">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">About &amp; contact</span>
          <h1 className="disp">Come say hi.</h1>
          <p className="lede">
            Placeholder route for About, Contact &amp; FAQ. Full content will be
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
