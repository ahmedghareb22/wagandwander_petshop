"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_SETTINGS, safeHref } from "@/lib/defaults";
import type { OfferSettings, SiteSettings } from "@/lib/types";

interface OfferPreset {
  id: string;
  label: string;
  offer: OfferSettings;
}

const OFFER_PRESETS: OfferPreset[] = [
  {
    id: "first-day-free",
    label: "First day free",
    offer: { ...DEFAULT_SITE_SETTINGS.offer, enabled: true },
  },
  {
    id: "fifty-off",
    label: "50% off",
    offer: {
      enabled: true,
      badge: "50% OFF",
      pill: "50% off first visit",
      eyebrow: "Welcome offer",
      heading: "Half off your pup's first visit.",
      body: "Enjoy 50% off your first daycare day or trial visit, including a gentle temperament check and supervised group play.",
      ctaLabel: "Claim 50% off",
      ctaHref: "/booking",
    },
  },
  {
    id: "twenty-off-month",
    label: "20% off first month",
    offer: {
      enabled: true,
      badge: "20% OFF",
      pill: "20% off first month",
      eyebrow: "Monthly pack",
      heading: "Save 20% on your first month.",
      body: "Lock in 20% off your pup's first month of daycare visits and build a happy weekly routine with our care team.",
      ctaLabel: "Start first month",
      ctaHref: "/booking",
    },
  },
  {
    id: "free-grooming-addon",
    label: "Free grooming add-on",
    offer: {
      enabled: true,
      badge: "BONUS",
      pill: "Free grooming add-on",
      eyebrow: "Fresh coat perk",
      heading: "A free grooming add-on with any bath.",
      body: "Book a full bath and brush this month and pick a complimentary blueberry facial, paw balm, or coat conditioner.",
      ctaLabel: "Claim free add-on",
      ctaHref: "/booking",
    },
  },
];

type SaveState = "idle" | "saving" | "saved" | "error";

export function OfferSiteTab({
  supabase,
  reloadKey,
}: {
  supabase: SupabaseClient;
  reloadKey: number;
}) {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [hasDbRow, setHasDbRow] = useState(false);
  const [presetHint, setPresetHint] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg("");

    supabase
      .from("site_settings")
      .select("offer, contact, hero")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMsg(`Could not load site settings: ${error.message}`);
          setLoading(false);
          return;
        }
        if (data) {
          setHasDbRow(true);
          const offerRaw = (data.offer || {}) as Partial<SiteSettings["offer"]>;
          const contactRaw =
            (data.contact || {}) as Partial<SiteSettings["contact"]>;
          const heroRaw = (data.hero || {}) as Partial<SiteSettings["hero"]>;
          setForm({
            offer: { ...DEFAULT_SITE_SETTINGS.offer, ...offerRaw },
            contact: { ...DEFAULT_SITE_SETTINGS.contact, ...contactRaw },
            hero: { ...DEFAULT_SITE_SETTINGS.hero, ...heroRaw },
          });
        } else {
          setHasDbRow(false);
          setForm(DEFAULT_SITE_SETTINGS);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [supabase, reloadKey]);

  const applyPreset = (preset: OfferPreset) => {
    setForm((prev) => ({
      ...prev,
      offer: { ...preset.offer },
    }));
    setPresetHint(
      `Loaded "${preset.label}" into the form — press Save to publish.`
    );
    setSaveState("idle");
    setErrorMsg("");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveState("saving");
    setErrorMsg("");
    setPresetHint("");

    const payload = {
      id: 1,
      offer: {
        enabled: Boolean(form.offer.enabled),
        badge: form.offer.badge.trim() || DEFAULT_SITE_SETTINGS.offer.badge,
        pill: form.offer.pill.trim(),
        eyebrow: form.offer.eyebrow.trim(),
        heading:
          form.offer.heading.trim() || DEFAULT_SITE_SETTINGS.offer.heading,
        body: form.offer.body.trim(),
        ctaLabel:
          form.offer.ctaLabel.trim() || DEFAULT_SITE_SETTINGS.offer.ctaLabel,
        ctaHref: safeHref(form.offer.ctaHref, "/booking"),
      },
      contact: {
        phone: form.contact.phone.trim() || DEFAULT_SITE_SETTINGS.contact.phone,
        email: form.contact.email.trim() || DEFAULT_SITE_SETTINGS.contact.email,
        address:
          form.contact.address.trim() || DEFAULT_SITE_SETTINGS.contact.address,
        hours: form.contact.hours.trim() || DEFAULT_SITE_SETTINGS.contact.hours,
      },
      hero: {
        tagline:
          form.hero.tagline.trim() || DEFAULT_SITE_SETTINGS.hero.tagline,
      },
    };

    const { error } = await supabase.from("site_settings").upsert(payload);
    if (error) {
      setSaveState("error");
      setErrorMsg(error.message);
      return;
    }

    setHasDbRow(true);
    setForm({
      offer: payload.offer,
      contact: payload.contact,
      hero: payload.hero,
    });
    setSaveState("saved");
  };

  if (loading) {
    return (
      <div className="adm-card">
        <p>Loading site settings…</p>
      </div>
    );
  }

  return (
    <form className="adm-card" onSubmit={handleSave}>
      <div className="adm-head">
        <div>
          <h2>Offer &amp; site</h2>
          {!hasDbRow ? (
            <p className="adm-note">
              Showing default values (no row in <code>site_settings</code> yet —
              press Save or Load defaults).
            </p>
          ) : null}
        </div>
        <label className="adm-toggle">
          <input
            type="checkbox"
            checked={form.offer.enabled}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                offer: { ...prev.offer, enabled: e.target.checked },
              }));
              setSaveState("idle");
            }}
          />
          <span>Show the offer</span>
        </label>
      </div>

      <div className="adm-presets" aria-label="Quick offer presets">
        <span style={{ fontWeight: 600, fontSize: ".9rem" }}>
          Quick presets:
        </span>
        {OFFER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="adm-preset"
            onClick={() => applyPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {presetHint ? <p className="adm-status ok">{presetHint}</p> : null}

      <div className="adm-grid2">
        <label className="fld">
          <span>Badge text</span>
          <input
            type="text"
            value={form.offer.badge}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, badge: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>

        <label className="fld">
          <span>Hero &amp; marquee pill text</span>
          <input
            type="text"
            value={form.offer.pill}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, pill: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>

        <label className="fld">
          <span>Offer eyebrow</span>
          <input
            type="text"
            value={form.offer.eyebrow}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, eyebrow: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>

        <label className="fld">
          <span>Offer heading</span>
          <input
            type="text"
            value={form.offer.heading}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, heading: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>
      </div>

      <label className="fld">
        <span>Offer body</span>
        <textarea
          rows={3}
          value={form.offer.body}
          onChange={(e) => {
            setForm((p) => ({
              ...p,
              offer: { ...p.offer, body: e.target.value },
            }));
            setSaveState("idle");
          }}
        />
      </label>

      <div className="adm-grid2">
        <label className="fld">
          <span>Offer button label</span>
          <input
            type="text"
            value={form.offer.ctaLabel}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, ctaLabel: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>

        <label className="fld">
          <span>Offer button link</span>
          <input
            type="text"
            placeholder="/booking"
            value={form.offer.ctaHref}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, ctaHref: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>
      </div>

      <div className="adm-sub">
        <h3>Site details &amp; contact</h3>

        <label className="fld">
          <span>Hero tagline</span>
          <input
            type="text"
            value={form.hero.tagline}
            onChange={(e) => {
              setForm((p) => ({
                ...p,
                hero: { ...p.hero, tagline: e.target.value },
              }));
              setSaveState("idle");
            }}
          />
        </label>

        <div className="adm-grid2">
          <label className="fld">
            <span>Phone</span>
            <input
              type="text"
              value={form.contact.phone}
              onChange={(e) => {
                setForm((p) => ({
                  ...p,
                  contact: { ...p.contact, phone: e.target.value },
                }));
                setSaveState("idle");
              }}
            />
          </label>

          <label className="fld">
            <span>Email</span>
            <input
              type="email"
              value={form.contact.email}
              onChange={(e) => {
                setForm((p) => ({
                  ...p,
                  contact: { ...p.contact, email: e.target.value },
                }));
                setSaveState("idle");
              }}
            />
          </label>

          <label className="fld">
            <span>Address</span>
            <input
              type="text"
              value={form.contact.address}
              onChange={(e) => {
                setForm((p) => ({
                  ...p,
                  contact: { ...p.contact, address: e.target.value },
                }));
                setSaveState("idle");
              }}
            />
          </label>

          <label className="fld">
            <span>Hours</span>
            <input
              type="text"
              value={form.contact.hours}
              onChange={(e) => {
                setForm((p) => ({
                  ...p,
                  contact: { ...p.contact, hours: e.target.value },
                }));
                setSaveState("idle");
              }}
            />
          </label>
        </div>
      </div>

      <div className="adm-foot">
        <div>
          {saveState === "saved" ? (
            <span className="adm-status ok">
              Saved. Public pages update within about a minute.
            </span>
          ) : saveState === "error" ? (
            <span className="adm-status err">{errorMsg}</span>
          ) : errorMsg ? (
            <span className="adm-status err">{errorMsg}</span>
          ) : null}
        </div>
        <button
          className="btn"
          type="submit"
          disabled={saveState === "saving"}
        >
          {saveState === "saving" ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
