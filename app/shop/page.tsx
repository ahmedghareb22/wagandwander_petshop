import Link from "next/link";

export default function ShopPage() {
  return (
    <main id="v-shop">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">Boutique</span>
          <h1 className="disp">Wag &amp; Wander Shop.</h1>
          <p className="lede">
            Placeholder route for Shop. Full content will be added in Prompt 4.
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
