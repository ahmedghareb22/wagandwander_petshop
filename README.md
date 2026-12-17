# Wag & Wander

![Wag & Wander Hero](./public/assets/hero.png)

> **Language / اللغة:** [English](#english) · [العربية](#arabic)

---

<a id="english"></a>

## English

**Wag & Wander** is a full-stack web application for a dog daycare, overnight boarding, grooming studio, and boutique — built from the ground up with **Next.js App Router**, **TypeScript**, **GSAP + ScrollTrigger**, **Lenis**, **React Three Fiber / Three.js**, and **Supabase**.

### Highlights & Routes

- **`/` (Home)**: Interactive hero with multi-state video poodle, dual marquee strips, toggleable promotional offer section, 3D-tilt pricing cards, sticky daycare timeline, before/after grooming comparison slider, scroll-driven word-reveal section, staggered parallax gallery, fanned testimonial cards, and a peeking poodle footer transition.
- **`/services`**: Live service cards (Daycare, Overnight Boarding, Grooming, Boutique) powered by Supabase with fallback defaults.
- **`/gallery`**: Responsive multi-column gallery with parallax image frames and dynamic captions.
- **`/shop`**: Interactive boutique featuring category switching (`Food`, `Toys`, `Care`, `Wear`), a 3D/2D swipeable product carousel powered by React Three Fiber, pinned 3-step product story scroll, color/flavor variant chips, and a slide-over cart drawer.
- **`/booking`**: 3-step validated booking wizard (`Mon–Sat` scheduling, dog profile, service selection, vaccine confirmation) with summary view.
- **`/contact`**: Interactive Austin South Congress vector map card, contact form, dynamic FAQs, and `FAQPage` JSON-LD structured data.
- **`/admin`**: Client-guarded CMS dashboard (`noindex` + disallowed in `robots.txt` + excluded from `sitemap.xml`) secured by Supabase Auth + Row Level Security:
  - **Offer & site**: Toggle promotional offer visibility across the entire site, apply quick offer presets (`First day free`, `50% off`, `20% off first month`, `Free grooming add-on`), and update contact details & hero tagline.
  - **Services & prices**: Inline editing for price, unit, included bullets, and active visibility.
  - **Products**: Search, category filtering, inline price editing, active toggle, ordering (`sort_order`), variant color pickers, and art selector or browser-resized WebP upload (`1600px` max width).
  - **Gallery**: Multi-photo browser WebP upload to Supabase Storage (`gallery` bucket) with image URL fallback, caption/alt editing, ordering, and confirmation before delete.
  - **Load defaults**: One-click `seedIfEmpty()` action to populate empty tables from `lib/defaults.ts`.

### Tech Stack

- **Framework**: Next.js 16 (App Router, ISR `revalidate = 60`) + React 19 + TypeScript
- **Animations & Smooth Scroll**: GSAP + ScrollTrigger + Lenis (`prefers-reduced-motion` aware)
- **3D Graphics**: Three.js + `@react-three/fiber`
- **Backend & Storage**: Supabase (`@supabase/supabase-js`) — Postgres tables (`site_settings`, `services`, `products`, `gallery`), Email/Password Auth, RLS policies, and Storage bucket (`gallery`)
- **Styling**: Custom CSS (`app/globals.css`) using `Shrikhand` (display) and `Fredoka` (body) fonts

### Project Structure

```text
├── app/
│   ├── admin/            # Client-guarded CMS route (noindex)
│   ├── api/              # Form validation API endpoints (/api/booking, /api/contact)
│   ├── booking/          # 3-step booking wizard page
│   ├── contact/          # Location, contact form, FAQ & JSON-LD
│   ├── gallery/          # Full photo gallery page
│   ├── services/         # Services & pricing page
│   ├── shop/             # Boutique page
│   ├── globals.css       # Global design system & responsive styles
│   ├── layout.tsx        # Root layout, fonts, metadata, header/footer shell
│   ├── page.tsx          # Home page
│   ├── robots.ts         # Robots rules disallowing /admin & /api/
│   └── sitemap.ts        # Public XML sitemap excluding /admin
├── components/
│   ├── admin/            # OfferSiteTab, ServicesTab, ProductsTab, GalleryTab
│   └── ...               # Header, Footer, MotionShell, HomePartA/B, ShopView, ShopCanvas3D, BookingWizard
├── lib/
│   ├── content.ts        # Server-side Supabase readers with defaults fallback
│   ├── defaults.ts       # Default seed data, sanitizers & formatting helpers
│   ├── imageUpload.ts    # Client-side 1600px WebP resizer & Supabase Storage uploader
│   ├── media.ts          # Curated media catalog & focal positions
│   ├── products.ts       # Inline vector product artwork definitions
│   ├── shop3d.ts         # 3D product texture URL builder & WebGL probe
│   ├── supabase.ts       # Supabase clients, allowlist guard & seedIfEmpty()
│   └── types.ts          # Shared TypeScript interfaces
├── public/assets/        # Hero screenshot, photos, 3D product textures & hero videos
└── supabase/
    └── schema.sql        # Tables, RLS policies & public "gallery" Storage bucket
```

### Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables** (copy `.env.example` to `.env.local`):
   ```env
   PORT=3000
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com
   ```
   Optional for SEO canonical URLs:
   ```env
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```

3. **Provision Supabase:**
   - Open your Supabase Dashboard **SQL Editor**.
   - Replace every `'YOUR_ADMIN_EMAIL@example.com'` inside `supabase/schema.sql` with your admin email, then run the script.
   - Under **Authentication -> Providers -> Email**, disable public sign-ups (**Confirm email** on or manual invite only) and create your single admin user under **Authentication -> Users**.
   - Under **Authentication -> URL Configuration**, add your local (`http://localhost:3000`) and production URLs to **Site URL** and **Redirect URLs**.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` to sign in and click **Load defaults**.

5. **Available scripts:**
   ```bash
   npm run dev     # Start Next.js dev server on port 3000
   npm run build   # Build for production
   npm run start   # Start production server on port 3000
   npm run lint    # Run Next.js typegen & TypeScript typecheck
   ```

---

<a id="arabic"></a>

## العربية

تطبيق ويب متكامل لمركز رعاية واستضافة وتجميل الكلاب ومتجر مستلزماتها، مبني بالكامل باستخدام **Next.js App Router** و**TypeScript** مع حركات تفاعلية متقدمة وإدارة محتوى متصلة بقاعدة البيانات.

### الصفحات والمزايا الرئيسية

- **الصفحة الرئيسية**
  تضم شاشة ترحيب تفاعلية بفيديو الكلب متعدد الحالات، أشرطة نصية متحركة، قسم عرض ترويجي قابل للتفعيل والإخفاء، بطاقات أسعار مائلة بتأثير ثلاثي الأبعاد، خطوات الرعاية اليومية، مقارنة تفاعلية قبل وبعد التجميل، قسم تعريفي متدرج مع التمرير، معرض صور متداخل، آراء العملاء، وتذييل بتحريك تفاعلي.
  Route: `/`

- **صفحة الخدمات والأسعار**
  تعرض باقات الرعاية اليومية، المبيت الليلي، التجميل، والمتجر مع تحديث تلقائي للأسعار والمزايا من قاعدة البيانات.
  Route: `/services`

- **معرض الصور**
  شبكة صور متجاوبة مع حركة عمق وعناوين توضيحية وتفاصيل متغيرة عبر لوحة التحكم.
  Route: `/gallery`

- **المتجر التفاعلي**
  متجر مقسم لأربع فئات رئيسية مع شريط تمرير ثلاثي الأبعاد بالاعتماد على WebGL ورسوم بديلة، وخطوات عرض تفصيلية مع التمرير، واختيار الألوان والنكهات، وسلة مشتريات جانبية.
  Route: `/shop`

- **صفحة الحجز**
  نموذج حجز من ثلاث خطوات مع التحقق من البيانات ومنع اختيار يوم الإغلاق، ومزامنة تفاصيل العرض النشط وملخص الحجز النهائي.
  Route: `/booking`

- **صفحة التواصل والأسئلة الشائعة**
  تحتوي على خريطة الموقع، نموذج إرسال الرسائل، والأسئلة الشائعة المتجددة تلقائياً مع بيانات البحث المهيكلة.
  Route: `/contact`

- **لوحة تحكم الإدارة**
  محمية بتسجيل الدخول والتحقق من البريد الإلكتروني وسياسات الأمان على مستوى الصفوف في قاعدة البيانات، ومستبعدة من الفهرسة وخريطة الموقع:
  Route: `/admin`
  - **العرض والموقع:** تفعيل أو إخفاء العرض الترويجي في الموقع بالكامل، مع قوالب جاهزة وتعديل بيانات التواصل والعنوان والشعار الترحيبي.
  - **الخدمات والأسعار:** تعديل السعر والوحدة والنقاط والظهور لكل خدمة مباشرة.
  - **المنتجات:** بحث وتصفية حسب الفئة، تعديل السعر مباشرة، التفعيل، إعادة الترتيب، إضافة أو تعديل أو حذف مع التأكيد، ورفع صور مصغرة بصيغة WebP أو اختيار رسمة.
  - **المعرض:** رفع عدة صور دفعة واحدة مع تصغير تلقائي في المتصفح إلى عرض أقصى 1600 بكسل بصيغة WebP، أو الإضافة عبر رابط صورة مباشر، مع تعديل الوصف والترتيب والحذف.
  - **استرجاع الافتراضيات:** زر لتحميل البيانات الافتراضية تلقائياً إذا كانت الجداول فارغة.

### التقنيات المستخدمة

- الإطار الأساسي:
  `Next.js 16 (App Router)` · `React 19` · `TypeScript`
- الحركات والتمرير السلس:
  `GSAP` · `ScrollTrigger` · `Lenis`
- الرسوم ثلاثية الأبعاد:
  `Three.js` · `@react-three/fiber`
- قاعدة البيانات والتخزين والمصادقة:
  `Supabase (@supabase/supabase-js)`

### خطوات التشغيل والإعداد

1. **تثبيت الحزم:**
   ```bash
   npm install
   ```

2. **إعداد متغيرات البيئة:**
   انسخ ملف `.env.example` إلى `.env.local` وضع القيم الخاصة بمشروعك:
   ```env
   PORT=3000
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   NEXT_PUBLIC_ADMIN_EMAILS=
   ```

3. **تجهيز قاعدة البيانات والمصادقة في Supabase:**
   - افتح محرر الاستعلامات في لوحة تحكم Supabase واستبدل البريد الافتراضي ببريدك في ملف `supabase/schema.sql` ثم نفذ الملف بالكامل.
   - من إعدادات المصادقة عطل التسجيل المفتوح للزوار، وأنشئ حساب المدير الوحيد يدوياً من قائمة المستخدمين.
   - أضف رابط التشغيل المحلي ورابط النشر النهائي في إعدادات روابط المصادقة.

4. **تشغيل التطبيق:**
   ```bash
   npm run dev
   ```
   افتح الموقع عبر المتصفح، ثم توجه إلى مسار `/admin` لتسجيل الدخول والضغط على زر تحميل البيانات الافتراضية عند الحاجة.
