# Prompts for Google AI Studio (Build mode), run in order

How to use: put this repo on GitHub, then in AI Studio Build use the "+" menu in the prompt box
and choose "Import from GitHub". Run ONE prompt at a time. Compare the preview with
`reference/index.html` opened in another tab. Fix differences before moving on.

## Prompt 0 — Understand the project (no code yet)
Read the whole repo. `reference/index.html` is a single-file website for "Wag & Wander", a dog daycare, grooming and boutique in Austin, TX. List: the views (hash routes #booking, #pricing, #photos, #visit, #shop plus the home page), the shared parts (loader, header, mobile menu, footer, cart drawer), the libraries used, the CSS variables and fonts, and every animation. Do not write code. Reply with a short plan to rebuild it as a Next.js App Router + TypeScript project that looks and behaves exactly the same.

## Prompt 1 — Scaffold and shared layout
Create a Next.js (App Router, TypeScript) project. Port the CSS from `reference/index.html` into `app/globals.css` unchanged (same variables, same class names). Load Shrikhand and Fredoka with `next/font/google`. Move media from `public/assets` and reference it with `/assets/...`. Build the shared layout exactly like the reference: page loader, fixed header (logo, nav, "Book a visit" button, cart icon with count badge, burger), full-screen mobile menu (it must close when a link is tapped and hide the logo, Book button and cart icon while open), footer, and the cart drawer that drops down from the header. Keep Lenis smooth scroll, the custom cursor/burst effects and the page-change wipe. Use client components only where needed. Cart state in a React context, persisted in localStorage.

## Prompt 2 — Home page
Port the home page (hero with the dog videos, marquee, sections, gallery strip, testimonials, CTA) exactly, including every GSAP/ScrollTrigger animation. Videos and images come from `public/assets`. Do not change copy or spacing. Make route `/`.

## Prompt 3 — Services, Gallery, About/Contact, Booking
Turn the hash views into real routes: `/services` (Services & Pricing), `/gallery`, `/contact` (About, SVG map, contact form, FAQ), `/booking`. Same markup, CSS, entrance animations and form validation as the reference. Forms stay in demo mode for now but call `POST /api/booking` and `POST /api/contact` route handlers that validate the body and return JSON (implemented in a later step). Keep the FAQ content identical and render the matching FAQPage JSON-LD.

## Prompt 4 — Shop
Port the `#shop` view as `/shop`: category pills (Food, Toys, Care, Wear) that scroll away on the first screen, a 3-card carousel (arrows, swipe, keyboard, wrap-around, circular colour reveal and letter-rise title), then the pinned scroll story with three steps (Details, Variety, Buy) where the product flips 180 degrees on each step, floating paw icons with parallax and the dark Buy step with quantity and Add to cart. Use the same SVG product art functions (`ART`) and the product data structure `SD` from the reference, but load products from a typed data file for now (`lib/products.ts`). Create and clean up ScrollTrigger inside `gsap.context`.

## Prompt 5 — Admin dashboard
Add a protected `/admin` area. Sign-in with Google (Firebase Auth) and an allow-list of admin emails kept in an environment variable. Store data in Firestore: collections `categories`, `products`, `services`. A product has: name, category, price, description, up to 4 bullet points, variants (label + hex colour), art type (pouch, bone, rope, ball, bottle, brush, jar, bandana, sweater, bow) or an uploaded image, `active`, `sortOrder`. A service has: name, price, unit, included items. The dashboard needs: list with search, create/edit/delete, toggle active, reorder, and an inline price editor. The shop and the pricing page must read from Firestore (server components, revalidate on save) with the data from Prompt 4 and Prompt 3 as the seed.

## Prompt 6 — Forms and cart backend
Implement `POST /api/booking` and `POST /api/contact`: validate with zod, store in Firestore (`bookings`, `messages`), send an email notification to the business address from an environment variable, add basic rate limiting and a honeypot field. Remove the demo mode messages. Add a read-only list of bookings and messages in `/admin`.

## Prompt 7 — SEO
Add per-route `metadata` (title, description, Open Graph, canonical from `NEXT_PUBLIC_SITE_URL`), `sitemap.ts`, `robots.ts`, JSON-LD (LocalBusiness with hours Mon–Sat 7 AM–7 PM, FAQPage, Product for shop items), proper heading order, `alt` text on every image, `next/image` where possible, and Lighthouse targets: performance 90+, SEO 100.

## Prompt 8 (later) — 3D products
Replace the flat SVG product art in the shop with real-time 3D (Three.js via react-three-fiber), keeping the same layout, the 180 degree flips and the performance on mobile.

## Tips
- After every prompt: run the app, compare with the reference at 390 px, 768 px and 1440 px, then fix before the next prompt.
- If the agent starts changing the design, say: "Do not redesign. Match `reference/index.html` exactly."
- Commit to GitHub after every working prompt so you can roll back.
