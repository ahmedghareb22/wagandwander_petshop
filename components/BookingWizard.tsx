"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import gsap from "gsap";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  formatHoursSentence,
  isFreeDayOffer,
  splitHoursLines,
} from "@/lib/defaults";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { useMotion } from "./MotionShell";

type ServiceKey = "daycare" | "board" | "groom" | "";

interface BookingErrors {
  owner?: string;
  contact?: string;
  dog?: string;
  breed?: string;
  size?: string;
  service?: string;
  date?: string;
  vacc?: string;
}

const dateObj = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const dateTxt = (s: string) =>
  s
    ? dateObj(s).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

export function BookingWizard({
  settings = DEFAULT_SITE_SETTINGS,
  services = DEFAULT_SERVICES,
}: {
  settings?: SiteSettings;
  services?: ServiceItem[];
}) {
  const { burst, scrollTo } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const fsetRefs = useRef<Array<HTMLFieldSetElement | null>>([null, null, null]);

  const { offer, contact: siteContact } = settings;
  const daycareSvc = services.find((s) => /daycare/i.test(s.name)) || DEFAULT_SERVICES[0];
  const boardSvc = services.find((s) => /board/i.test(s.name)) || DEFAULT_SERVICES[1];
  const groomSvc = services.find((s) => /groom/i.test(s.name)) || DEFAULT_SERVICES[2];

  const svMap: Record<Exclude<ServiceKey, "">, [string, string]> = {
    daycare: [daycareSvc.name, `$${daycareSvc.price} / ${daycareSvc.unit || "day"}`],
    board: [boardSvc.name, `$${boardSvc.price} / ${boardSvc.unit || "night"}`],
    groom: [groomSvc.name, `from $${groomSvc.price}`],
  };

  const openHoursMain = formatHoursSentence(
    splitHoursLines(siteContact.hours)[0] || siteContact.hours
  ).replace(/\s*·\s*/g, ", ");

  const [step, setStep] = useState(0);
  const [minDate, setMinDate] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [owner, setOwner] = useState("");
  const [contact, setContact] = useState("");
  const [dog, setDog] = useState("");
  const [breed, setBreed] = useState("");
  const [size, setSize] = useState("");
  const [service, setService] = useState<ServiceKey>("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [vacc, setVacc] = useState(false);
  const [errors, setErrors] = useState<BookingErrors>({});

  useEffect(() => {
    const p2 = (n: number) => String(n).padStart(2, "0");
    const now = new Date();
    setMinDate(`${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".bk-side > *", {
        y: 30,
        opacity: 0,
        stagger: 0.09,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.1,
      });
      gsap.from(".bk-card", {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.15,
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const showStep = useCallback((n: number) => {
    setStep(n);
    window.requestAnimationFrame(() => {
      const fset = fsetRefs.current[n];
      if (!fset) return;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.from(fset, {
          y: 26,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
        });
      }
      const firstInput = fset.querySelector<HTMLElement>("input, textarea");
      if (firstInput && window.matchMedia("(hover: hover)").matches) {
        firstInput.focus({ preventScroll: true });
      }
    });
  }, []);

  const validateStep = (n: number): boolean => {
    const nextErrors: BookingErrors = {};
    if (n === 0) {
      if (owner.trim().length <= 1) {
        nextErrors.owner = "Please tell us your name.";
      }
      const c = contact.trim();
      if (!(/^\S+@\S+\.\S+$/.test(c) || c.replace(/\D/g, "").length >= 7)) {
        nextErrors.contact =
          "Enter an email or phone number so we can reach you.";
      }
      if (!dog.trim()) {
        nextErrors.dog = "What's your dog's name?";
      }
      if (!breed.trim()) {
        nextErrors.breed =
          'Tell us the breed, or write "mixed" if you are not sure.';
      }
      if (!size) {
        nextErrors.size = "Pick your dog's size.";
      }
    } else if (n === 1) {
      if (!service) {
        nextErrors.service = "Choose a service.";
      }
      const d = date.trim();
      if (!d) {
        nextErrors.date = "Pick a date.";
      } else if (minDate && d < minDate) {
        nextErrors.date = "Please pick today or a future date.";
      } else if (dateObj(d).getDay() === 0) {
        nextErrors.date =
          "We're closed on Sundays. Please pick Monday to Saturday.";
      }
    } else if (n === 2) {
      if (!vacc) {
        nextErrors.vacc =
          "Vaccines are required for every dog. Please confirm to continue.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateStep(step)) return;
    if (step < 2) {
      showStep(step + 1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner: owner.trim(),
          contact: contact.trim(),
          dog: dog.trim(),
          breed: breed.trim(),
          size,
          service,
          date: date.trim(),
          notes: notes.trim(),
          vacc,
        }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          errors?: BookingErrors;
        } | null;
        if (payload?.errors && Object.keys(payload.errors).length > 0) {
          setErrors(payload.errors);
          if (
            payload.errors.owner ||
            payload.errors.contact ||
            payload.errors.dog ||
            payload.errors.breed ||
            payload.errors.size
          ) {
            showStep(0);
          } else if (payload.errors.service || payload.errors.date) {
            showStep(1);
          }
          return;
        }
      }
    } catch {
      // Keep demo-mode confirmation resilient
    } finally {
      setSubmitting(false);
    }

    setSubmitted(true);
    scrollTo(0);
    window.scrollTo({ top: 0, behavior: "auto" });
    burst(window.innerWidth / 2, window.innerHeight / 2.2);
  };

  const handleReset = () => {
    setOwner("");
    setContact("");
    setDog("");
    setBreed("");
    setSize("");
    setService("");
    setDate("");
    setNotes("");
    setVacc(false);
    setErrors({});
    setSubmitted(false);
    showStep(0);
  };

  const svcInfo = service ? svMap[service] : null;
  const formattedDate = dateTxt(date.trim());
  const firstName = owner.trim().split(" ")[0] || "";

  const summaryRows: Array<[string, string]> = svcInfo && date
    ? [
        ["Owner", owner.trim()],
        ["Contact", contact.trim()],
        ["Dog", `${dog.trim()} (${breed.trim()}, ${size})`],
        ["Service", `${svcInfo[0]} · ${svcInfo[1]}`],
        ["Date", formattedDate],
        ...(notes.trim() ? ([["Notes", notes.trim()]] as Array<[string, string]>) : []),
      ]
    : [];

  const mailBody = svcInfo && date
    ? `Booking request from ${owner.trim()}\nContact: ${contact.trim()}\nDog: ${dog.trim()} (${breed.trim()}, ${size})\nService: ${svcInfo[0]} (${svcInfo[1]})\nDate: ${formattedDate}\nNotes: ${notes.trim() || "-"}\nVaccines (Rabies, DHPP, Bordetella) confirmed: yes`
    : "";

  const mailHref =
    `mailto:${settings.contact.email}?subject=` +
    encodeURIComponent(`Booking request: ${dog.trim()}`) +
    "&body=" +
    encodeURIComponent(mailBody);

  return (
    <div ref={rootRef}>
      <section className="bk" aria-labelledby="bk-t">
        <div className="decor" aria-hidden="true">
          <svg
            style={
              {
                "--s": "60px",
                "--c": "var(--orange)",
                left: "4%",
                top: "26%",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#paw" />
          </svg>
          <svg
            style={
              {
                "--s": "40px",
                "--c": "var(--teal)",
                right: "6%",
                top: "18%",
                animationDelay: "-2s",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
          <svg
            style={
              {
                "--s": "56px",
                "--c": "var(--orange)",
                right: "3%",
                bottom: "14%",
                animationDelay: "-4s",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#paw" />
          </svg>
        </div>

        <div className="wrap bk-grid">
          <div className="bk-side">
            <Link className="back" href="/">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              Back to home
            </Link>
            <span className="eyebrow" style={{ margin: 0 }}>
              Book a visit
            </span>
            <h1 className="disp" id="bk-t">
              Let&apos;s get your pup booked in.
            </h1>
            <p>
              {offer.enabled
                ? isFreeDayOffer(offer)
                  ? "Tell us about your dog and pick a date. Your dog\u2019s first day of daycare is free, with a short trial assessment."
                  : `Tell us about your dog and pick a date. ${
                      offer.pill ? `Current offer: ${offer.pill}.` : ""
                    }`
                : "Tell us about your dog and pick a date for daycare, boarding, or grooming."}
            </p>
            <ul className="perks">
              {offer.enabled ? (
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 12l5 5L20 6" />
                  </svg>
                  {isFreeDayOffer(offer)
                    ? "First day of daycare is free"
                    : offer.pill || offer.heading}
                </li>
              ) : null}
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12l5 5L20 6" />
                </svg>
                Short trial assessment so your pup feels comfortable
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12l5 5L20 6" />
                </svg>
                Rabies, DHPP and Bordetella vaccines required
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12l5 5L20 6" />
                </svg>
                Open {openHoursMain}
              </li>
            </ul>
            <img
              className="bk-dog"
              id="bk-dog"
              alt="A poodle in a teal bandana waving hello"
              src="/assets/img/peek.webp"
            />
          </div>

          <div className="bk-card">
            <div className="prog" aria-hidden="true" hidden={submitted}>
              <div className={step === 0 ? "on" : "done"}>
                <i />
                You &amp; your dog
              </div>
              <div className={step === 1 ? "on" : step > 1 ? "done" : undefined}>
                <i />
                Service &amp; date
              </div>
              <div className={step === 2 ? "on" : undefined}>
                <i />
                Confirm
              </div>
            </div>

            <form id="bf" noValidate hidden={submitted} onSubmit={handleSubmit}>
              <fieldset
                ref={(el) => {
                  fsetRefs.current[0] = el;
                }}
                hidden={step !== 0}
              >
                <h2>About you &amp; your dog</h2>
                <div className="row">
                  <label className={`fld${errors.owner ? " bad" : ""}`}>
                    <span>Your name</span>
                    <input
                      name="owner"
                      autoComplete="name"
                      value={owner}
                      onChange={(e) => {
                        setOwner(e.target.value);
                        if (errors.owner) {
                          setErrors((prev) => ({ ...prev, owner: undefined }));
                        }
                      }}
                    />
                    <em className="err">{errors.owner || ""}</em>
                  </label>
                  <label className={`fld${errors.contact ? " bad" : ""}`}>
                    <span>Email or phone</span>
                    <input
                      name="contact"
                      autoComplete="email"
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (errors.contact) {
                          setErrors((prev) => ({ ...prev, contact: undefined }));
                        }
                      }}
                    />
                    <em className="err">{errors.contact || ""}</em>
                  </label>
                </div>
                <div className="row">
                  <label className={`fld${errors.dog ? " bad" : ""}`}>
                    <span>Dog&apos;s name</span>
                    <input
                      name="dog"
                      value={dog}
                      onChange={(e) => {
                        setDog(e.target.value);
                        if (errors.dog) {
                          setErrors((prev) => ({ ...prev, dog: undefined }));
                        }
                      }}
                    />
                    <em className="err">{errors.dog || ""}</em>
                  </label>
                  <label className={`fld${errors.breed ? " bad" : ""}`}>
                    <span>Breed</span>
                    <input
                      name="breed"
                      placeholder="e.g. Golden Retriever, mixed"
                      value={breed}
                      onChange={(e) => {
                        setBreed(e.target.value);
                        if (errors.breed) {
                          setErrors((prev) => ({ ...prev, breed: undefined }));
                        }
                      }}
                    />
                    <em className="err">{errors.breed || ""}</em>
                  </label>
                </div>
                <div
                  className={`grp${errors.size ? " bad" : ""}`}
                  id="g-size"
                >
                  <span className="lbl">Size</span>
                  <div
                    className="pills"
                    role="radiogroup"
                    aria-label="Dog size"
                  >
                    {["Small", "Medium", "Large", "Extra large"].map((sz) => (
                      <label key={sz}>
                        <input
                          type="radio"
                          name="size"
                          value={sz}
                          checked={size === sz}
                          onChange={() => {
                            setSize(sz);
                            if (errors.size) {
                              setErrors((prev) => ({ ...prev, size: undefined }));
                            }
                          }}
                        />
                        <span>{sz}</span>
                      </label>
                    ))}
                  </div>
                  <em className="err">{errors.size || ""}</em>
                </div>
              </fieldset>

              <fieldset
                ref={(el) => {
                  fsetRefs.current[1] = el;
                }}
                hidden={step !== 1}
              >
                <h2>Service &amp; date</h2>
                <div
                  className={`grp${errors.service ? " bad" : ""}`}
                  id="g-svc"
                >
                  <div className="opts">
                    <label className="opt">
                      <input
                        type="radio"
                        name="service"
                        value="daycare"
                        checked={service === "daycare"}
                        onChange={() => {
                          setService("daycare");
                          if (errors.service) {
                            setErrors((prev) => ({
                              ...prev,
                              service: undefined,
                            }));
                          }
                        }}
                      />
                      <svg className="i" viewBox="0 0 24 24">
                        <use href="#paw" />
                      </svg>
                      <span>
                        <b>{daycareSvc.name}</b>
                        <small>
                          {offer.enabled && isFreeDayOffer(offer)
                            ? "First day free · supervised play, rest & cuddles"
                            : "Supervised play, rest & cuddles"}
                        </small>
                      </span>
                      <span className="pr">
                        ${daycareSvc.price}
                        <small> /{daycareSvc.unit || "day"}</small>
                      </span>
                    </label>

                    <label className="opt">
                      <input
                        type="radio"
                        name="service"
                        value="board"
                        checked={service === "board"}
                        onChange={() => {
                          setService("board");
                          if (errors.service) {
                            setErrors((prev) => ({
                              ...prev,
                              service: undefined,
                            }));
                          }
                        }}
                      />
                      <svg
                        className="i"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
                      </svg>
                      <span>
                        <b>{boardSvc.name}</b>
                        <small>
                          Cozy sleepover, evening play &amp; a morning walk
                        </small>
                      </span>
                      <span className="pr">
                        ${boardSvc.price}
                        <small> /{boardSvc.unit || "night"}</small>
                      </span>
                    </label>

                    <label className="opt">
                      <input
                        type="radio"
                        name="service"
                        value="groom"
                        checked={service === "groom"}
                        onChange={() => {
                          setService("groom");
                          if (errors.service) {
                            setErrors((prev) => ({
                              ...prev,
                              service: undefined,
                            }));
                          }
                        }}
                      />
                      <svg
                        className="i"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <circle cx="8" cy="15" r="5" />
                        <circle cx="16.5" cy="9" r="3.4" />
                        <circle cx="17" cy="18" r="2" />
                      </svg>
                      <span>
                        <b>{groomSvc.name}</b>
                        <small>
                          Bath, haircut, nail trim &amp; ear cleaning
                        </small>
                      </span>
                      <span className="pr">
                        <small>from </small>${groomSvc.price}
                      </span>
                    </label>
                  </div>
                  <em className="err">{errors.service || ""}</em>
                </div>

                <label className={`fld${errors.date ? " bad" : ""}`}>
                  <span>Preferred date</span>
                  <input
                    type="date"
                    name="date"
                    id="bd"
                    min={minDate || undefined}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (errors.date) {
                        setErrors((prev) => ({ ...prev, date: undefined }));
                      }
                    }}
                  />
                  <em className="err">{errors.date || ""}</em>
                </label>
                <p className="hint">We&apos;re open {openHoursMain}.</p>
                <label className="fld">
                  <span>
                    Anything we should know? <small>(optional)</small>
                  </span>
                  <textarea
                    name="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              </fieldset>

              <fieldset
                ref={(el) => {
                  fsetRefs.current[2] = el;
                }}
                hidden={step !== 2}
              >
                <h2>Review &amp; confirm</h2>
                <dl className="sum" id="sum">
                  {summaryRows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <div
                  className={`grp${errors.vacc ? " bad" : ""}`}
                  id="g-vac"
                >
                  <label className="chk">
                    <input
                      type="checkbox"
                      name="vacc"
                      checked={vacc}
                      onChange={(e) => {
                        setVacc(e.target.checked);
                        if (errors.vacc) {
                          setErrors((prev) => ({ ...prev, vacc: undefined }));
                        }
                      }}
                    />
                    <span>
                      My dog is up to date on Rabies, DHPP and Bordetella
                      vaccines.
                    </span>
                  </label>
                  <em className="err">{errors.vacc || ""}</em>
                </div>
              </fieldset>

              <div className="nav2">
                <button
                  className="btn ghost"
                  type="button"
                  id="bb"
                  hidden={step === 0}
                  onClick={() => {
                    setErrors({});
                    showStep(step - 1);
                  }}
                >
                  Back
                </button>
                <button
                  className="btn"
                  type="submit"
                  id="bn"
                  disabled={submitting}
                >
                  <span id="bnt">
                    {step === 2 ? "Confirm booking" : "Continue"}
                  </span>{" "}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </form>

            <div
              className={`done${submitted ? " go" : ""}`}
              id="done"
              hidden={!submitted}
            >
              <svg className="ok" viewBox="0 0 96 96" aria-hidden="true">
                <circle cx="48" cy="48" r="44" />
                <path pathLength={1} d="M28 49l14 14 27-30" />
              </svg>
              <h2 className="disp" id="d-h">
                You&apos;re all set, {firstName}!
              </h2>
              <p id="d-p">
                {svcInfo && date
                  ? `We have ${dog.trim()} down for ${svcInfo[0].toLowerCase()} on ${formattedDate}.${
                      service === "daycare" &&
                      offer.enabled &&
                      isFreeDayOffer(offer)
                        ? " Your dog's first day is free, with a short trial assessment."
                        : ""
                    }`
                  : ""}
              </p>
              <dl className="sum" id="d-sum" style={{ width: "100%" }}>
                {summaryRows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="demo">
                Demo mode: nothing has been sent yet. Use the button below to
                email this request to Wag &amp; Wander.
              </p>
              <div className="cta" style={{ justifyContent: "center" }}>
                <a className="btn" id="mail" href={mailHref}>
                  Email this request
                </a>
                <Link className="btn ghost" href="/">
                  Back to home
                </Link>
              </div>
              <button
                className="btn ghost sm"
                type="button"
                id="again"
                onClick={handleReset}
              >
                Book another visit
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
