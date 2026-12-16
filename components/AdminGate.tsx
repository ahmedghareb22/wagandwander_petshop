"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  getSupabaseBrowserClient,
  isAllowedAdminEmail,
  isSupabaseConfigured,
  seedIfEmpty,
  type SeedResult,
} from "@/lib/supabase";

interface TableCounts {
  site_settings: number;
  services: number;
  products: number;
  gallery: number;
}

export function AdminGate() {
  const configured = isSupabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(configured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [counts, setCounts] = useState<TableCounts | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");
  const [seedError, setSeedError] = useState("");

  const refreshCounts = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const [sRes, svRes, pRes, gRes] = await Promise.all([
      supabase.from("site_settings").select("id", { count: "exact", head: true }),
      supabase.from("services").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("gallery").select("id", { count: "exact", head: true }),
    ]);

    setCounts({
      site_settings: sRes.count || 0,
      services: svRes.count || 0,
      products: pRes.count || 0,
      gallery: gRes.count || 0,
    });
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session ?? null);
        if (data.session) void refreshCounts();
      })
      .finally(() => setLoading(false));

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        if (nextSession) void refreshCounts();
        else setCounts(null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [refreshCounts]);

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
    setSeedMessage("");
    setSeedError("");
  };

  const handleSeed = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSeeding(true);
    setSeedMessage("");
    setSeedError("");
    try {
      const res: SeedResult = await seedIfEmpty(supabase);
      await refreshCounts();
      const parts: string[] = [];
      if (res.siteSettingsSeeded) parts.push("site_settings (1)");
      if (res.servicesSeeded) parts.push(`services (${res.servicesSeeded})`);
      if (res.productsSeeded) parts.push(`products (${res.productsSeeded})`);
      if (res.gallerySeeded) parts.push(`gallery (${res.gallerySeeded})`);
      setSeedMessage(
        parts.length > 0
          ? `Seeded: ${parts.join(", ")}.`
          : "All tables already contain data — nothing inserted."
      );
    } catch (err) {
      setSeedError(
        err instanceof Error ? err.message : "Failed to seed defaults."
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
            <p style={{ color: "#b82d14", marginBottom: "12px" }}>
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
        <h2>Access restricted</h2>
        <p style={{ marginBottom: "1em" }}>
          Signed in as <b>{userEmail}</b>, which is not in{" "}
          <code>NEXT_PUBLIC_ADMIN_EMAILS</code>.
        </p>
        <button className="btn ghost sm" type="button" onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="box" style={{ maxWidth: "620px" }}>
      <h2>Content layer</h2>
      <p style={{ marginBottom: "1em" }}>
        Signed in as <b>{userEmail}</b>
      </p>

      {counts ? (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "0 0 1.4em",
            display: "grid",
            gap: "6px",
          }}
        >
          <li>
            <b>site_settings:</b> {counts.site_settings} row
          </li>
          <li>
            <b>services:</b> {counts.services} rows
          </li>
          <li>
            <b>products:</b> {counts.products} rows
          </li>
          <li>
            <b>gallery:</b> {counts.gallery} rows
          </li>
        </ul>
      ) : null}

      {seedMessage ? (
        <p style={{ color: "#034d54", fontWeight: 500, marginBottom: "1em" }}>
          {seedMessage}
        </p>
      ) : null}
      {seedError ? (
        <p style={{ color: "#b82d14", marginBottom: "1em" }}>{seedError}</p>
      ) : null}

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <button
          className="btn"
          type="button"
          onClick={handleSeed}
          disabled={seeding}
        >
          {seeding ? "Seeding…" : "Seed defaults if empty"}
        </button>
        <button className="btn ghost sm" type="button" onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
