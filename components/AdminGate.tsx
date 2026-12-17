"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  getSupabaseBrowserClient,
  isAllowedAdminEmail,
  isSupabaseConfigured,
  seedIfEmpty,
  type SeedResult,
} from "@/lib/supabase";
import { OfferSiteTab } from "./admin/OfferSiteTab";
import { ServicesTab } from "./admin/ServicesTab";
import { ProductsTab } from "./admin/ProductsTab";
import { GalleryTab } from "./admin/GalleryTab";

type AdminTab = "offer" | "services" | "products" | "gallery";

const TABS: Array<{ key: AdminTab; label: string }> = [
  { key: "offer", label: "Offer & site" },
  { key: "services", label: "Services & prices" },
  { key: "products", label: "Products" },
  { key: "gallery", label: "Gallery" },
];

export function AdminGate() {
  const configured = isSupabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(configured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("offer");
  const [reloadKey, setReloadKey] = useState(0);

  const [confirmSeed, setConfirmSeed] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");
  const [seedError, setSeedError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session ?? null);
      })
      .finally(() => setLoading(false));

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setAuthError("");
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
      } else {
        setPassword("");
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setConfirmSeed(false);
    setSeedMessage("");
    setSeedError("");
  };

  const handleSeedDefaults = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSeeding(true);
    setSeedMessage("");
    setSeedError("");
    try {
      const res: SeedResult = await seedIfEmpty(supabase);
      const parts: string[] = [];
      if (res.siteSettingsSeeded) parts.push("site settings (1)");
      if (res.servicesSeeded) parts.push(`services (${res.servicesSeeded})`);
      if (res.productsSeeded) parts.push(`products (${res.productsSeeded})`);
      if (res.gallerySeeded) parts.push(`gallery (${res.gallerySeeded})`);
      setSeedMessage(
        parts.length > 0
          ? `Loaded defaults: ${parts.join(", ")}.`
          : "All tables already have rows — nothing inserted."
      );
      setConfirmSeed(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setSeedError(
        err instanceof Error ? err.message : "Failed to load defaults."
      );
    } finally {
      setSeeding(false);
    }
  };

  if (!configured) {
    return (
      <div className="box" style={{ maxWidth: "560px" }}>
        <h2>Supabase setup needed</h2>
        <p style={{ marginBottom: "1em" }}>
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>NEXT_PUBLIC_ADMIN_EMAILS</code> to your environment, then
          refresh.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="box" style={{ maxWidth: "560px" }}>
        <p>Checking session…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="box" style={{ maxWidth: "480px" }}>
        <h2>Admin sign in</h2>
        <form onSubmit={handleSignIn}>
          <label className="fld">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="fld">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {authError ? (
            <p className="adm-status err" style={{ marginBottom: "12px" }}>
              {authError}
            </p>
          ) : null}
          <button className="btn" type="submit" disabled={signingIn}>
            {signingIn ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  const userEmail = session.user.email || "";
  const allowed = isAllowedAdminEmail(userEmail);

  if (!allowed) {
    return (
      <div className="box" style={{ maxWidth: "520px" }}>
        <h2>Not allowed</h2>
        <p style={{ marginBottom: "1em" }}>
          Signed in as <b>{userEmail}</b>, which is not listed in{" "}
          <code>NEXT_PUBLIC_ADMIN_EMAILS</code>.
        </p>
        <button className="btn ghost sm" type="button" onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    );
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  return (
    <div className="adm">
      <div className="adm-bar">
        <div className="adm-meta">
          <span>
            Signed in as <b>{userEmail}</b>
          </span>
          <span className="adm-note">
            Public pages update within about a minute after saving.
          </span>
        </div>

        <div className="adm-actions">
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              setConfirmSeed(true);
              setSeedMessage("");
              setSeedError("");
            }}
            disabled={seeding}
          >
            Load defaults
          </button>
          <Link href="/" className="btn sm">
            View site
          </Link>
          <button
            type="button"
            className="adm-mini"
            onClick={() => void handleSignOut()}
          >
            Sign out
          </button>
        </div>
      </div>

      {confirmSeed ? (
        <div className="adm-confirm" role="alert">
          <span>
            Insert default settings, services, products, and gallery rows into
            any empty tables? Existing rows will not be overwritten.
          </span>
          <div className="adm-confirm-btns">
            <button
              type="button"
              className="adm-mini"
              disabled={seeding}
              onClick={() => setConfirmSeed(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="adm-mini primary"
              disabled={seeding}
              onClick={() => void handleSeedDefaults()}
            >
              {seeding ? "Loading defaults…" : "Confirm load defaults"}
            </button>
          </div>
        </div>
      ) : null}

      {seedMessage ? <p className="adm-status ok">{seedMessage}</p> : null}
      {seedError ? <p className="adm-status err">{seedError}</p> : null}

      <div className="adm-tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={`adm-tab${tab === item.key ? " on" : ""}`}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "offer" ? (
        <OfferSiteTab supabase={supabase} reloadKey={reloadKey} />
      ) : null}
      {tab === "services" ? (
        <ServicesTab supabase={supabase} reloadKey={reloadKey} />
      ) : null}
      {tab === "products" ? (
        <ProductsTab supabase={supabase} reloadKey={reloadKey} />
      ) : null}
      {tab === "gallery" ? (
        <GalleryTab supabase={supabase} reloadKey={reloadKey} />
      ) : null}
    </div>
  );
}
