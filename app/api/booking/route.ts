import { NextRequest, NextResponse } from "next/server";

const ALLOWED_SIZES = new Set(["Small", "Medium", "Large", "Extra large"]);
const ALLOWED_SERVICES = new Set(["daycare", "board", "groom"]);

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
  const owner = typeof body.owner === "string" ? body.owner.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const dog = typeof body.dog === "string" ? body.dog.trim() : "";
  const breed = typeof body.breed === "string" ? body.breed.trim() : "";
  const size = typeof body.size === "string" ? body.size.trim() : "";
  const service = typeof body.service === "string" ? body.service.trim() : "";
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";
  const vacc = body.vacc === undefined ? true : body.vacc === true;

  const errors: Record<string, string> = {};

  if (owner.length <= 1) {
    errors.owner = "Please tell us your name.";
  }
  const digits = contact.replace(/\D/g, "");
  if (!(/^\S+@\S+\.\S+$/.test(contact) || digits.length >= 7)) {
    errors.contact = "Enter an email or phone number so we can reach you.";
  }
  if (!dog) {
    errors.dog = "What's your dog's name?";
  }
  if (!breed) {
    errors.breed = 'Tell us the breed, or write "mixed" if you are not sure.';
  }
  if (!ALLOWED_SIZES.has(size)) {
    errors.size = "Pick your dog's size.";
  }
  if (!ALLOWED_SERVICES.has(service)) {
    errors.service = "Choose a service.";
  }

  if (!date) {
    errors.date = "Pick a date.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = "Pick a valid date.";
  } else {
    const [y, m, d] = date.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const validParts =
      dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
    if (!validParts) {
      errors.date = "Pick a valid date.";
    } else {
      // Allow 1-day timezone buffer behind server clock for browser local dates
      const minAllowed = new Date();
      minAllowed.setDate(minAllowed.getDate() - 1);
      minAllowed.setHours(0, 0, 0, 0);
      if (dt < minAllowed) {
        errors.date = "Please pick today or a future date.";
      } else if (dt.getDay() === 0) {
        errors.date =
          "We're closed on Sundays. Please pick Monday to Saturday.";
      }
    }
  }

  if (!vacc) {
    errors.vacc =
      "Vaccines are required for every dog. Please confirm to continue.";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    demo: true,
    booking: { owner, contact, dog, breed, size, service, date, notes },
  });
}
