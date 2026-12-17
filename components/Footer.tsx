import { getSiteSettings } from "@/lib/content";
import {
  extractCityState,
  splitAddressLines,
  splitHoursLines,
  toTelHref,
} from "@/lib/defaults";

export async function Footer() {
  const settings = await getSiteSettings();
  const { contact } = settings;
  const [addrLine1, addrLine2] = splitAddressLines(contact.address);
  const hoursLines = splitHoursLines(contact.hours);
  const cityState = extractCityState(contact.address);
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
              Dog daycare, grooming and a boutique in {cityState}.
            </p>
          </div>
          <div>
            <h3>Visit</h3>
            <address>
              <span>{addrLine1}</span>
              {addrLine2 ? <span>{addrLine2}</span> : null}
            </address>
          </div>
          <div>
            <h3>Hours</h3>
            <address>
              {hoursLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </div>
          <div>
            <h3>Say hi</h3>
            <div className="fl2">
              <a href={toTelHref(contact.phone)}>{contact.phone}</a>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </div>
          </div>
        </div>
        <div className="cp">
          &copy;{" "}
          <span id="yr" suppressHydrationWarning>
            {year}
          </span>{" "}
          Wag &amp; Wander · Dog daycare in {cityState}
        </div>
      </div>
    </footer>
  );
}
