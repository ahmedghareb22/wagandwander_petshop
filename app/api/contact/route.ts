import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, errors: { _form: "Invalid JSON body." } },
      { status: 400 }
    );
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return NextResponse.json(
      { ok: false, errors: { _form: "Expected a JSON object." } },
      { status: 400 }
    );
  }

  const body = raw as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 5000) : "";

  const errors: Record<string, string> = {};

  if (name.length <= 1) {
    errors.name = "Please tell us your name.";
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (message.length <= 9) {
    errors.message = "Write us a short message.";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    demo: true,
    message: { type: "contact", name, email, message },
  });
}
