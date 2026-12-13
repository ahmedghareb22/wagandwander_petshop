# Wag & Wander — migration kit

Dog daycare, grooming and boutique website (Austin, TX). Today it is ONE static HTML file
(`reference/index.html`, GSAP + ScrollTrigger + Lenis from CDN, hash-based views).
Goal: rebuild it as a Next.js (App Router) site that looks and behaves exactly the same,
then add an admin dashboard that edits product and service prices.

## What is in this repo
- `reference/index.html` is the source of truth for look, copy, CSS, animations and behaviour.
  All base64 media was moved out; paths point to `../public/assets/...`, so it still opens by double click.
- `public/assets/img/*.webp|png` and `public/assets/video/*.mp4` are the real media files (AI-generated placeholders, to be replaced by real photos later).
- `PROMPTS.md` holds the prompts to run, in order, one at a time.

## Rules for any AI agent working on this repo
1. Do NOT redesign. Copy CSS values, spacing, easing, durations and copy text from `reference/index.html`.
2. Keep `reference/` untouched so the original can always be compared side by side.
3. Fonts: Shrikhand (display) and Fredoka (body). Colors: read the `:root` variables in the reference file.
4. Animations stay GSAP + ScrollTrigger + Lenis, in client components, with proper cleanup (`gsap.context` / `revert`).
5. Respect `prefers-reduced-motion` exactly like the reference.
6. English UI copy for now (Arabic/RTL may come later).
