import Link from "next/link";

export default function BookingPage() {
  return (
    <main id="v-book">
      <section className="pg">
        <div className="wrap pg-in">
          <span className="eyebrow">Book a visit</span>
          <h1 className="disp">Let&rsquo;s get your pup booked in.</h1>
          <p className="lede">
            Placeholder route for Booking. Full content will be added in Prompt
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
