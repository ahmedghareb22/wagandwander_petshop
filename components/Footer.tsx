export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact">
      <div className="wrap">
        <div className="fg">
          <div className="fb">
            <img
              src="/assets/img/logo.png"
              alt="Wag & Wander logo"
              style={{ filter: "brightness(0) invert(1)" }}
            />
            <p style={{ maxWidth: "28ch", opacity: 0.85 }}>
              Dog daycare, grooming and a boutique in Austin, Texas.
            </p>
          </div>
          <div>
            <h3>Visit</h3>
            <address>
              <span>1234 South Congress Ave</span>
              <span>Austin, TX 78704</span>
            </address>
          </div>
          <div>
            <h3>Hours</h3>
            <address>
              <span>Mon–Sat · 7 AM–7 PM</span>
              <span>Sunday closed</span>
            </address>
          </div>
          <div>
            <h3>Say hi</h3>
            <div className="fl2">
              <a href="tel:+15125550147">(512) 555-0147</a>
              <a href="mailto:hello@wagandwander.com">hello@wagandwander.com</a>
            </div>
          </div>
        </div>
        <div className="cp">
          &copy;{" "}
          <span id="yr" suppressHydrationWarning>
            {year}
          </span>{" "}
          Wag &amp; Wander · Dog daycare in Austin, TX
        </div>
      </div>
    </footer>
  );
}
