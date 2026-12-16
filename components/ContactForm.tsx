"use client";

import { useState, type FormEvent } from "react";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactForm({
  contactEmail = "hello@wagandwander.com",
}: {
  contactEmail?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    const msg = message.trim();

    const nextErrors: FieldErrors = {};
    if (n.length <= 1) {
      nextErrors.name = "Please tell us your name.";
    }
    if (!/^\S+@\S+\.\S+$/.test(em)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (msg.length <= 9) {
      nextErrors.message = "Write us a short message.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name: n,
          email: em,
          message: msg,
        }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          errors?: FieldErrors;
        } | null;
        if (payload?.errors && Object.keys(payload.errors).length > 0) {
          setErrors(payload.errors);
          return;
        }
      }
    } catch {
      // Keep demo-mode confirmation resilient
    } finally {
      setSubmitting(false);
    }

    setSubmitted(true);
  };

  const mailHref =
    `mailto:${contactEmail}?subject=` +
    encodeURIComponent(`Message from ${name.trim()}`) +
    "&body=" +
    encodeURIComponent(
      `${message.trim()}\n\n${name.trim()} <${email.trim()}>`
    );

  return (
    <div className="box">
      <h2>Send us a message</h2>
      <form id="cf" noValidate hidden={submitted} onSubmit={handleSubmit}>
        <label className={`fld${errors.name ? " bad" : ""}`}>
          <span>Your name</span>
          <input
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
          />
          <em className="err">{errors.name || ""}</em>
        </label>
        <label className={`fld${errors.email ? " bad" : ""}`}>
          <span>Email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
          />
          <em className="err">{errors.email || ""}</em>
        </label>
        <label className={`fld${errors.message ? " bad" : ""}`}>
          <span>Message</span>
          <textarea
            name="message"
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) {
                setErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
          />
          <em className="err">{errors.message || ""}</em>
        </label>
        <button className="btn" type="submit" disabled={submitting}>
          Send message
        </button>
      </form>
      <div id="cf-ok" hidden={!submitted}>
        <h2>Thanks!</h2>
        <p>
          Demo mode: nothing has been sent yet. Use the button to email this
          message to Wag &amp; Wander.
        </p>
        <p style={{ marginTop: "1em" }}>
          <a className="btn" id="cf-mail" href={mailHref}>
            Email this message
          </a>
        </p>
      </div>
    </div>
  );
}
