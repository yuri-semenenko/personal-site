# Architecture

Snapshot of how this site is actually built. Pragmatic, descriptive, current. If the code disagrees with this doc — the code wins; fix the doc.

## Overview

Single-page personal CV / portfolio. Static landing with anchored sections, dark-first design, multi-locale ready (Phase 1 ships EN only). No backend, no CMS, no contact form — content is committed code.

Hosted on Vercel. Custom domain: `yuri-semenenko.dev`.

## Tech stack

| Layer      | Choice                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, RSC, `src/` dir)                                                    |
| UI runtime | React 19                                                                                    |
| Language   | TypeScript (strict)                                                                         |
| Styling    | Tailwind CSS v4 — CSS-first config (`@theme`, no `tailwind.config.js`)                      |
| Primitives | shadcn/ui + `@base-ui/react` (Radix successor) — restyled, not "shadcn-default" look        |
| Theme      | `next-themes` (system / light / dark, no FOUC)                                              |
| Animation  | CSS keyframes for reveal and hero; Motion (`motion/react`) for nav indicator and scroll bar |
| Icons      | `lucide-react` + hand-rolled SVGs in `src/components/icons/`                                |
| Analytics  | `@vercel/analytics`, `@vercel/speed-insights`                                               |
| Hosting    | Vercel                                                                                      |

Browserslist drops legacy: `chrome ≥ 110`, `edge ≥ 110`, `firefox ≥ 115`, `safari ≥ 16`, `ios_saf ≥ 16`. No IE/legacy polyfills.

## Project structure

```
src/
  app/                     # App Router — pages, layouts, route handlers
    [locale]/              # Locale segment — root layout lives here (no app/layout.tsx)
      layout.tsx           # Root layout: fonts, theme provider, JSON-LD, analytics, per-locale metadata
      page.tsx             # Single landing page — composes all sections
      opengraph-image.tsx  # OG/Twitter card image (1200x630), per-locale
    globals.css            # Tailwind v4 @theme + CSS variables (light/dark)
    print.css              # @media print rules + beforeprint motion kill-switch
    icon.tsx               # Favicon (dynamic OG-style)
    apple-icon.tsx         # Apple touch icon
    manifest.ts            # PWA manifest (single, EN — manifests aren't per-locale)
    sitemap.ts             # sitemap.xml
    robots.ts              # robots.txt
  components/
    ui/                    # shadcn primitives (button, sheet) — locally owned, restyled
    icons/                 # Inline SVG icon components
    sections/              # One file per section on the landing page
    case-study.tsx         # <CaseStudy> — one engineering case as an <article> (shared by Cases and Projects)
    header.tsx             # Sticky nav (primary items; every section in horizontal mode), active-section highlight, mobile menu trigger
    footer.tsx
    hero.tsx               # Hero: location, name, role, specialization, availability line, CV and Contact CTAs
    hero-code-card.tsx     # Decorative "code card" in hero
    section.tsx            # <Section> primitive — title + eyebrow + Reveal wrapper (+ optional alias anchor)
    reveal.tsx             # <Reveal>, <StaggeredList>, <StaggeredItem> — plain markup + useReveal
    scroll-progress.tsx    # Top reading-progress bar
    theme-provider.tsx     # next-themes wrapper
    theme-toggle.tsx       # Light/dark switcher
    locale-switcher.tsx    # Header locale links (hidden while only one locale is active)
    mobile-menu.tsx        # Drawer nav (Sheet primitive)
    print-handler.tsx      # beforeprint/afterprint → sets data-printing on <html>
    smooth-scroll.tsx      # Sets data-smooth-scroll on <html> once the page has settled
  content/
    types.ts               # All locale-content TypeScript models
    index.ts               # getContent(locale) loader
    en/                    # English content — one module per domain concept
      profile.ts, contacts.ts, navigation.ts, experience.ts, cases.ts,
      principles.ts, teaching.ts, mentoring.ts, testimonials.ts, skills.ts,
      certifications.ts, education.ts, projects.ts, ui.ts (chrome copy),
      index.ts (aggregator)
  hooks/
    use-active-section.ts  # IntersectionObserver — highlights nav for current section
    use-reveal.ts          # Progressive scroll reveal (data-reveal state + one shared IntersectionObserver)
  lib/
    utils.ts               # cn() and small helpers
    site.ts                # SITE_URL / SITE_HOST / sitemap lastModified
    locales.ts             # ACTIVE_LOCALES, localePath/localeUrl, hreflang + og:locale maps
    expiry.ts              # isExpired(expires, now) — credential expiry check for build-time filtering
tests/
  unit/                    # Vitest — content validators, use-active-section, print-handler
  e2e/                     # Playwright smoke + a11y (Chromium, headless)
public/
  files/                   # Downloadable CV PDF
docs/
  ARCHITECTURE.md          # This file
next.config.ts             # Security headers, locale rewrite/redirect, bundle analyzer toggle
playwright.config.ts       # Playwright config — webServer + projects + reporters
vitest.config.ts           # Vitest config — happy-dom + @/* alias
lighthouserc.json          # @lhci/cli config — assertions + collect settings
```

### Routing & rendering

- One landing page per locale, all under `src/app/[locale]/` — the root layout (with `<html lang>`) lives inside the segment; there is no `app/layout.tsx`. Sections are anchors (`#about`, `#experience`, …), not separate pages.
- **English is canonical and unprefixed.** `next.config.ts` rewrites `/` → `/en` (`beforeFiles`) and 308-redirects `/en` → `/`. Translated locales serve at their prefix (`/ru`, …). No middleware, no locale detection — plain SSG.
- `generateStaticParams` returns `ACTIVE_LOCALES` (`src/lib/locales.ts`) and `dynamicParams = false` 404s everything else. Adding a locale = content modules + one entry in `ACTIVE_LOCALES`; static params, hreflang alternates, sitemap entries, and the header switcher all derive from that list.
- Locale codes are BCP-47 (`en | ru | pl | be` — `be`, not the country code `by`).
- Fully static. `getContent(locale)` runs at build time inside RSCs — page renders to HTML at build, hydrates only for client islands (header, reveal, theme toggle, print handler).
- No route handlers, no Server Actions.
- No `images` config. The English CV is served at `/files/yuri-semenenko-cv.pdf` and the Russian CV is served at `/files/yuri-semenenko-cv-ru.pdf`. The previous CV URLs return a permanent redirect to the corresponding locale's file. The `download` attribute supplies the filename used when saving from the site.

## Content model

All copy lives in `src/content/{locale}/*.ts` as typed modules. Components receive content as props from `page.tsx` — they never import strings directly.

```ts
// src/content/index.ts
export function getContent(locale: Locale = "en"): LocaleContent;
```

Until a locale's translation lands, it aliases to `enContent` in `contentByLocale` and stays out of `ACTIVE_LOCALES` (so it isn't routed or advertised). Shipping a locale = add `src/content/{locale}/` modules, point `contentByLocale` at them, append to `ACTIVE_LOCALES`. No i18n library — typed TS modules only; `next-intl` can be added later if date/number formatting is ever needed.

Models live in `src/content/types.ts`. Notable ones:
`ProfileModel`, `ExperienceItemModel`, `EngineeringCaseModel`, `TestimonialModel`, `SkillGroupModel`, `CertificationModel`, `MentoringModel`, `PrincipleModel`, `ContactsModel`, `NavigationModel`, `UiModel` (section headings, micro-labels, a11y strings — the "chrome copy" that isn't domain content).

### Hero lines and availability

The hero copy is plain strings on `profile`: `location` (with the work format, for example "Kraków, Poland · Remote"), `headline` (the role), `specialization` and one `availability` line. There is no status catalog. `availability` merges only claims the owner has confirmed (remote, interesting projects, mentoring); the open question about roles, format, geography and start date is a `// TODO(owner)` above it in each locale's `profile.ts`. The Open Graph image reuses `specialization` and `availability`, so a new line there needs a look at `opengraph-image.tsx`.

### Navigation

`navigation.items` is the primary navigation, used by the desktop vertical nav and the mobile menu: About, Experience, Engineering Cases, Principles, Teaching, Contact. `navigation.horizontalItems` is the complete ordered list of every section in page order and replaces `items` in desktop horizontal view mode, where each section is a panel (`Header` uses `horizontalItems ?? items`). Sections that are not primary items keep their anchors. The 11-item horizontal row is tightest in English at 1024px: below `xl` it uses `gap-2` and normal letter spacing, and at `2xl` it keeps the `xl` gap so it stays inside the page column.

The scroll-spy observes every section in both modes (`horizontalItems ?? items`), and a link is active only when the section in view is itself a primary item. While Projects, Testimonials, Skills, Certifications or Education is in view no link has `aria-current` and the indicator is hidden; a neighbouring item is never highlighted. (At the very top, the hero is not tracked in vertical mode, so About keeps its initial highlight there.) Switching to horizontal mode opens the section that is in view: the active link's section, otherwise the section that contains the viewport's 35% line (the last one whose top edge is at or above it), and only on a fresh load with nothing pending does the URL hash decide, so a stale `#about` does not win after scrolling.

### Engineering cases, projects and experience

`cases` (the employer cases: StoneX, Synder, Monterosa) and `projects` (currently the AI Engineering Workspace) are both `EngineeringCaseModel[]`, so one component, `CaseStudy`, renders both. A case has a header (`organization`, `periodLabel`, `title`, one-sentence `summary`), an optional before/after `diagram`, four prose slots (`context`, `options`, `decision`, `outcome`, each a list of short statements) and `evidence` (artifacts, linked where an `href` exists). An empty slot array renders nothing, so the content file carries a `// TODO(owner): <question>` instead of filler. There is no status field: `periodLabel` already says whether a case is ongoing, and a badge would claim more than the evidence supports.

- **Ids are URL contract.** Each case has a stable `id` of the form `case-<slug>` that becomes the `<article id>`. Direct links like `/#case-stonex` must keep working; unit tests pin the format and uniqueness per locale and the same id list and order across locales.
- **Experience is a chronology.** `ExperienceItemModel` carries `company`, `role`, `period`, a 2 to 3 sentence `summary` and `technologies`. Responsibilities and achievements are gone; those facts live in the cases. An optional `caseId` points at a case in `cases` and renders a "read the case" link (`ui.labels.readCase`, accessible name `ui.a11y.readCase` with the case title) to `#<caseId>`; a unit test checks every `caseId` resolves.
- **Diagram.** `CaseDiagramModel` is text, not an image: an HTML `<figure>` with two `<ul>` columns labelled by `ui.labels.before` / `ui.labels.after`, a decorative `aria-hidden` SVG arrow (right on `lg`, down below it) and the `caption` as `<figcaption>`.
- **Evidence** items with an `href` render as links: `https://` URLs with `external: true` open in a new tab, `#anchor` values are in-page links. The recommendation evidence items currently point at the whole `#testimonials` section until testimonials get individual ids.
- **Legacy anchor.** The Leadership section was replaced by Engineering Cases (`#cases`). `<Section aliasId="leadership">` keeps an empty `id="leadership"` element at the top of the cases `<section>`, directly in front of the `[data-print-section]` block, so old `/#leadership` links land on it. It is not in navigation and not inside the print block: `PrintHandler` pairs that block's first two children (heading block, first content), and an alias in front of the heading would take the heading's place in the pair.

`PeriodModel.end` is optional: omit it for ongoing roles (the human-readable span lives in `label`). Only past periods carry an `end`.

Expired certifications are hidden at build time, not deleted from content. `certifications` entries keep their `expires` (`YYYY-MM`), and `page.tsx` filters them through `isExpired` (`src/lib/expiry.ts`) before passing them to the section. A credential stays valid through the end of its expiry month (UTC); an entry without `expires` never lapses; a malformed `expires` throws and fails the build. The page is static, so an expiry only takes effect on the next build — redeploy after the month rolls over.

## Color scheme

CSS variables defined in `src/app/globals.css`, declared in **OKLCH** for perceptually uniform tone control across light/dark. Tailwind v4 `@theme inline` maps them to utility classes (`bg-background`, `text-foreground`, `text-primary`, …).

| Token                | Light (`:root`)                        | Dark (`.dark`)                     | Used for                     |
| -------------------- | -------------------------------------- | ---------------------------------- | ---------------------------- |
| `--background`       | `0.985 0 0` (near-white)               | `0.13 0.005 240` (deep navy-black) | Page background              |
| `--foreground`       | `0.14 0.005 240`                       | `0.96 0 0`                         | Body text                    |
| `--card`             | `1 0 0`                                | `0.17 0.005 240`                   | Cards, callouts              |
| `--muted`            | `0.96 0.005 240`                       | `0.22 0.005 240`                   | Subtle panels                |
| `--muted-foreground` | `0.4 0.005 240`                        | `0.72 0.005 240`                   | Secondary text               |
| `--border`           | `0.9 0.005 240`                        | `1 0 0 / 10%`                      | Hairlines                    |
| `--primary`          | `0.5 0.18 245` (blue)                  | `0.68 0.16 245` (lifted blue)      | CTAs, accents, ring          |
| `--highlight`        | `0.5 0.22 340` (magenta)               | `0.65 0.21 340`                    | Secondary accent (chart-2)   |
| `--destructive`      | `0.577 0.245 27.325`                   | `0.704 0.191 22.216`               | Errors (rare)                |
| `--chart-{1..5}`     | blue / magenta / teal / amber / violet | lifted versions                    | Reserved for future data viz |

**Dark mode is the default** (`next-themes` with `defaultTheme="system"`, but design tuned for dark first).

Light-theme accents (`--primary`, `--highlight`, `--muted-foreground`) sit at lower lightness than the original shadcn palette so `text-primary` / `bg-primary` clear the WCAG 2.1 AA 4.5:1 threshold on `--background`. Re-tune in OKLCH if these tokens move — keep the axe a11y suite green.

Dark `--muted-foreground` is L 0.72, not the shadcn 0.65, because the hero's blurred primary/highlight blobs sit behind secondary text on mobile: 0.65 measured 3.8 to 4.2:1 on the blob pixels, 0.72 measures 4.99:1 at worst (8.1:1 on `--background`). axe cannot judge text over gradients (it reports "incomplete"), so `tests/e2e/hero-contrast.spec.ts` samples the rendered pixels instead. Secondary text must use the solid tokens: no `text-*/NN` alpha and no `opacity-*` on text, since alpha text is blended with whatever sits behind it.

Section striping: every even `<section>` inside `<main>` gets `color-mix(in oklch, var(--foreground) 4%, var(--background))` — a 4% tint, theme-aware via OKLCH mixing. See `globals.css` `@layer components`.

## Typography

Two Google fonts, loaded via `next/font/google` in `src/app/layout.tsx`:

| Role             | Family                     | CSS variable                     | Tailwind utility                  |
| ---------------- | -------------------------- | -------------------------------- | --------------------------------- |
| Body / sans      | **Inter**                  | `--font-sans`                    | `font-sans` (default on `<html>`) |
| Code / mono      | **JetBrains Mono**         | `--font-mono`                    | `font-mono`                       |
| Headings (h1–h6) | **JetBrains Mono** (alias) | `--font-heading` → `--font-mono` | applied in `@layer base`          |

Both use `display: swap`, latin subset. No FOUT mitigation beyond Next.js defaults.

Base size: `html { font-size: 18px }` — slightly larger than 16px default, eases dense CV copy.

Heading character variants: `font-feature-settings: "ss01", "cv01"` — pulls JetBrains Mono's tweaked alternates for a more editorial feel than the default mono.

Section-level scale is set inline at each section (`text-3xl sm:text-4xl` for `h2` in `Section`, eyebrow uses `font-mono text-xs uppercase tracking-widest`).

## Component layers

Four-tier hierarchy, simplest to most specific:

1. **Primitives (`components/ui/`)** — `button`, `sheet`. Sourced from shadcn; restyled via CSS variables. Owned locally, not imported from a library.
2. **Atoms (`components/icons/`, `reveal.tsx`)** — pure presentational. `<Reveal>` and `<StaggeredList>`/`<StaggeredItem>` are the only standardized animation surfaces.
3. **Section primitive (`components/section.tsx`)** — `<Section id title eyebrow>` wraps every landing section. Provides consistent vertical rhythm, `aria-labelledby`, eyebrow + heading, and a `Reveal` for the heading block.
4. **Sections (`components/sections/`)** — one file per anchored section. Pure render functions that take typed content props.

Page chrome (`Header`, `Footer`, `Hero`, `ScrollProgress`, `MobileMenu`, `ThemeToggle`, `PrintHandler`) lives directly under `components/`.

## Animations

- **Scroll reveal is CSS, not Motion.** `<Reveal>` / `<StaggeredItem>` render plain, fully visible markup on the server. `useReveal` (`src/hooks/use-reveal.ts`) runs after hydration and, once the page has loaded and settled (`load` plus two frames), marks only elements that sit **entirely below the viewport** with `data-reveal="hidden"` (opacity 0, 24px translate, see `globals.css`). One shared `IntersectionObserver` flips them to `data-reveal="shown"` once, which plays the `reveal-in` keyframes (650ms, `cubic-bezier(0.22, 1, 0.36, 1)`).
- **Never hide content.** The contract that follows from that: the server HTML has no hidden state; no-JS and `prefers-reduced-motion: reduce` visitors never get one; anything at or above the viewport at mount is left alone; and a pending `#hash` jump counts, so `/#skills` or `/ru#experience` never hides the target or the viewport after it (the browser applies the jump after `load`; it is instant, see Smooth scroll below, and the pending distance is only a safety net for a jump that lands late). The observer has no negative `rootMargin`: content at the very end of the page can never scroll higher than the viewport bottom, so an inset band there would strand it hidden.
- **Smooth scroll is opt-in after settle.** `globals.css` sets `scroll-behavior: smooth` only on `html[data-smooth-scroll]`, which `<SmoothScroll>` (`src/components/smooth-scroll.tsx`, mounted in the locale layout) sets after `load`, `document.fonts.ready` and two animation frames. Until then the initial anchor jump (`/#contact`) is instant. Web fonts use `display: swap` and finish after load, which reflows the page above the target; Chromium does not retarget a smooth scroll already in flight, so a smooth initial jump could end at the bottom of the page. Without JS, jumps stay instant. `view-mode.tsx` overrides `scrollBehavior` inline where it needs an instant scroll, which still wins over the attribute rule.
- **Stagger** is applied at reveal time: items that reveal in the same observer batch get `animation-delay` offsets in DOM order (`<StaggeredList stagger>` seconds, default 0.09); items revealed separately get none. `<Reveal delay>` is a plain extra delay.
- **Horizontal view mode** needs no special casing for reveals: the observer clips to each panel's `overflow-y-auto` box, and mode switches remount the reveals.
- **Anchors in horizontal view mode** move two scrollers: `main` horizontally to the panel and the panel itself vertically, because every panel is its own `overflow-y-auto` box. `scrollHorizontalSectionIntoView` (`view-mode.tsx`) sets both. A section, its legacy alias and the hero start the panel (`scrollTop` 0, padding included), so `#cases` after `#case-stonex` returns to the panel start; anything after the section heading, such as a case article, is lined up like the browser's own anchor jump, its top edge at the panel top minus its `scroll-margin-top`. The initial jump and reduced motion are instant, nav clicks and Back/Forward (`popstate`/`hashchange`) are smooth otherwise. The "Read the case" links are native hash links: the browser scrolls first and the `hashchange` handler repeats the same computation, so the two agree.
- **Hero code card** lines animate with the `code-line-in` keyframes and a per-line `--code-line` index (`animation-fill-mode: both`), so the card is complete before hydration and without JS.
- **Motion (`motion/react`)** remains only for the header nav indicator (`layoutId`), the scroll-progress spring and the hero's `useReducedMotion`. No Motion import is left in the reveal path or the hero card.
- **`prefers-reduced-motion: reduce`** — `globals.css` collapses animation/transition durations, disables smooth scroll, and forces `[data-reveal]` and `.code-line` to their final state with `!important`. Animations must be gated by it, no exceptions.
- **Print** — `print-handler.tsx` registers `beforeprint`/`afterprint`, sets `data-printing` on `<html>` and finishes any running animation or transition (a running CSS transition would otherwise beat `!important`). `print.css` then forces `opacity: 1; transform: none; animation: none` on everything, which also covers `[data-reveal="hidden"]`. This is the only reason for a separate `print.css`. Page-break wrapping (heading + first content kept together) targets the `[data-print-section]` marker set by `<Section>`, not a structural selector, so hand-rolled sections like the hero are left alone. The wrapper is `break-inside: avoid`, which only works while it fits on a page. The cases and projects lists do not (a case is longer than a page), and Chromium then moves the wrapper to a fresh page and prints the heading alone on the one before. Those two sections pass `<Section printSplit>` (`data-print-split`): their wrapper gets `break-inside: auto` and the heading block inside it keeps `break-inside: avoid; break-after: avoid` (`print.css`), so the heading prints together with the start of the first case. The opt-in is per section, see the `TRADEOFF` in `print-handler.tsx`; the wrapper is removed on `afterprint`, and nothing on the grouped nodes is changed.

## SEO & metadata

Centralized in `src/app/layout.tsx`:

- **`metadata` export** — title template, description (`profile.seo.description`, 140 to 160 characters, unit-tested), keywords, canonical, OpenGraph (`type: "profile"`), Twitter card, robots config, format detection (no auto-link for email/address/phone).
- **JSON-LD** — `Person` schema injected via inline `<script type="application/ld+json">` in `<body>`. Pulls from `profile.seo` + `contacts` (auto-derived `sameAs`); `knowsAbout` is `profile.seo.knowsAbout` (topics only, never the person's name or place), not `seo.keywords`.
- **`opengraph-image.tsx`** — dynamic 1200×630 OG image generated at build. Colors must be sRGB (hex/rgb): Satori, the `next/og` engine, has no `oklch()` support and silently drops oklch stops, so OKLCH tokens render invisible here even though they're the source of truth in `globals.css`.

The production origin is a single source: `SITE_URL` / `SITE_HOST` in `src/lib/site.ts`, imported by `layout.tsx` (`metadataBase`, JSON-LD), `sitemap.ts`, `robots.ts`, and `opengraph-image.tsx`. Don't re-hardcode the domain — a Phase 2 domain change is then a one-line edit.

- **`icon.tsx` / `apple-icon.tsx` / `manifest.ts`** — PWA icons + manifest.
- **`sitemap.ts` / `robots.ts`** — App Router conventions.

Security headers configured in `next.config.ts`: `Content-Security-Policy` (incl. `object-src 'none'`, `frame-ancestors 'none'`), `Strict-Transport-Security` (HSTS, preload), `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy`, `X-DNS-Prefetch-Control: on`. The CSP keeps `'unsafe-inline'` in `script-src` (JSON-LD block + next-themes anti-flash script) and `style-src` (next/font + React inline styles) — see the rationale comment in `next.config.ts`.

## Accessibility

- Semantic landmarks: `<header>`, `<main>`, `<footer>`, each section uses `<section aria-labelledby>`. One `h1` (hero), one `h2` per section, `h3` inside (experience company, case title); no skipped levels. Case slots are `h4` under the case `h3`, and each case `<article>` is named by its title through `aria-labelledby`.
- Skip-to-content not implemented (single page, header is sticky).
- **Focus:** one global `:focus-visible` rule in `@layer base` draws a 2px solid `--ring` outline with a 2px offset on every interactive element. Utilities beat the base layer, so a per-element `focus-visible:outline-none` silently removes it: only add one next to an equivalent offset ring (`ring-2 ring-ring ring-offset-2 ring-offset-background`). A ring without an offset disappears on a `bg-primary` control (same colour), which is why the view mode toggles use the global rule. `tests/e2e/keyboard-focus.spec.ts` tabs through the page in both locales and themes and asserts every stop has an indicator.
- **Touch targets:** below `lg`, the header logo, the header CV link (shown from `sm`), locale links, theme toggle, mobile menu trigger and links, menu close button and footer icons are at least 44x44 CSS px (`touch-target` utility in `globals.css`, applied with `max-lg:`), with the compact sizes kept on desktop. At 390px this needs a 4.5px header gap (`gap-1`) and tight logo tracking; at 360px the logo wraps onto two lines. The mobile menu body scrolls inside the sheet (title and close button stay put), so its links and CV button stay reachable in landscape phones (896x414). Covered by `tests/e2e/touch-targets.spec.ts` (360, 390, 640 and 768px, both locales) and the landscape menu test in `tests/e2e/smoke.spec.ts`.
- **Names:** icon-only controls have an accessible name from content (`aria-label` or a `sr-only` span). The theme toggle's name is CSS-driven (two `sr-only` spans toggled with `dark:`), not derived from `resolvedTheme`, which is undefined on the server and would freeze the wrong label into the static HTML. A link's accessible name must contain its visible text (WCAG 2.5.3): contact and teaching links take their name from their visible text, and `ariaLabel` strings in content must start with the visible label.
- Underlined inline links (testimonials, contact) — explicit affordance, not color-only (WCAG 1.4.1).
- Contrast is checked by axe (EN and RU, both themes, desktop and mobile, collapsed `<details>` opened, plus the open mobile menu in both themes) and by the hero pixel check described under Color scheme. Re-check with a tool, not memory.

## Performance

Lighthouse is a **gate**, not an aspiration (Phase 1):

| Metric         | Target |
| -------------- | ------ |
| Performance    | ≥ 95   |
| Accessibility  | ≥ 95   |
| Best Practices | ≥ 95   |
| SEO            | ≥ 90   |

Levers in place:

- Static rendering — page is HTML at build.
- Modern browserslist — fewer polyfills.
- Font `display: swap` + variable fonts (Inter, JetBrains Mono).
- Motion runs only on visible elements; reduced-motion respected.
- `@next/bundle-analyzer` available via `ANALYZE=true npm run build`.

A new dependency or animation that risks the gate gets rejected, period.

The gate is **enforced**, not aspirational — Lighthouse CI runs against the production server on every push to `main` (see Testing § Lighthouse CI). A score drop turns the build red on `main`; resolve via revert PR, then a follow-up that doesn't regress.

We deliberately don't run LHCI on every PR: ~60–70% of PRs touch docs / tests / CI meta and physically can't move the score, so the post-merge model is signal-rich and cost-light. To check a specific PR locally before merging, run `npm run lhci`.

## Build & deploy

```bash
npm run dev          # Next dev server on :3000
npm run build        # Production build
npm run start        # Serve production build locally
npm run lint         # ESLint (eslint-config-next + prettier compat)
npm run typecheck    # tsc --noEmit
npm run format       # Prettier write
npm run format:check # Prettier check (CI-friendly)
npm run test:e2e     # Playwright smoke tests
ANALYZE=true npm run build   # Bundle analyzer report
```

Vercel:

- Auto-deploy on push to `main`.
- Preview deploys for any branch / PR.
- Analytics + Speed Insights wired through `@vercel/analytics` and `@vercel/speed-insights`.

## Testing

Pragmatic, narrow surface. Tests target real risk areas, not coverage %.

- **Vitest unit (`tests/unit/`)** — happy-dom env, `@/*` alias. Main suites:
  - `content.test.ts` — invariants on typed content: nav `href` ↔ `sectionId` consistency, the primary nav ids, primary items as a subsequence of `horizontalItems`, contact URL schemes, hero lines are non-empty, SEO description length and `knowsAbout` topics, ui strings are non-empty, profile CV file exists on disk, testimonials use HTTPS, engineering cases (unique `case-<slug>` ids, `caseId` resolution, required slots, evidence hrefs) and id parity between locales. Catches molecular bugs that strict TS can't (e.g. valid-but-wrong values).
  - `page-sections.test.tsx` — renders the page and checks that every `horizontalItems` id exists on it, in page order, for each locale.
  - `case-study.test.tsx` — renders `CaseStudy` with synthetic data: article/heading structure, empty slots skipped, diagram as a labelled figure with a decorative arrow, evidence links with and without `href`.
  - `use-active-section.test.tsx` — covers the `IntersectionObserver` hook with a fake observer: initial state, multi-entry resolution (highest ratio wins), missing DOM nodes, cleanup on unmount, observer init params (rootMargin / threshold).
  - `print-handler.test.tsx` — covers the beforeprint/afterprint state machine: `data-printing` toggling, `<details>` open/restore, atomic break wrap and unwrap, WAAPI `finish()` invocation, listener cleanup, and the real `<Section>` (legacy alias stays out of the pair, exact markup restored over repeated print cycles, `printSplit` wrappers may break). `document.getAnimations` stubbed since happy-dom doesn't ship it.
- **Playwright smoke (`tests/e2e/smoke.spec.ts`)** — Chromium-only, headless. Covers page landmarks, anchor destinations, navigation at the desktop breakpoint in both modes, the vertical scroll-spy (down and up, EN and RU) and opening the section in view when switching to horizontal mode, theme switching, locale-specific CV downloads from the header, hero, and mobile menu, and permanent redirects for previous CV URLs.
- **Playwright A11y (`tests/e2e/a11y.spec.ts`)** — `@axe-core/playwright` scans against WCAG 2.0/2.1 A & AA tags for EN and RU, both themes, at desktop (1440x900) and mobile (390x844) with collapsed `<details>` opened, plus the mobile menu open in both themes. Theme is forced via `localStorage` `addInitScript` before navigation; scans run under reduced motion so nothing is mid-animation, and the mobile-menu test waits for the Sheet's opacity transition to settle (Base UI animates `opacity 0→1`, scanning mid-transition reads partially-transparent pixels and trips contrast).
- **Playwright behaviour specs** — `cases.spec.ts` (case articles and their structure, evidence and read-case links resolve, a scoped axe scan of cases and projects in both themes and viewports, and the print grouping of every section with restore on `afterprint`), `reveal.spec.ts` (no hidden state in server HTML or without JS or under reduced motion; every section id, every `case-*` id and the legacy `#leadership` anchor reachable by direct link on desktop and mobile, EN and RU, including `#contact` with web fonts delayed; a malformed `#100%` fragment; smooth scroll switching on after settle and staying off under reduced motion; mid-page reload; horizontal view mode, including every case and project id by direct link, a deep case with web fonts delayed, and Read the case, navigation, Back and Forward through history in both view modes and under reduced motion; print), `hero.spec.ts` (hero lines and both calls to action in each locale, Contact lands on `#contact`, both calls to action on the first mobile screen and in view in horizontal mode at 1280x800), `keyboard-focus.spec.ts`, `touch-targets.spec.ts`, and `hero-contrast.spec.ts` (pixel-sampled contrast of hero text). The theme toggle name and its flip on click live in `smoke.spec.ts`. `tests/unit/reveal.test.tsx` covers the hook with a fake observer.
- **CI** — separate jobs: `unit` (Vitest, ~30s), `e2e` (Playwright + browser caching, ~1min), `lighthouse` (post-merge only). Reports archived as GitHub artifacts.
- **Not tested** — pure presentation components (display from typed props), Tailwind classes, snapshot of RSC output. RTL tests for `(props) => <jsx>` would be noise, not signal.

- **Lighthouse CI (`lighthouserc.json`)** — `@lhci/cli` runs Lighthouse 3 times against the production server, asserts category scores against the perf/a11y/best-practices/seo gate, and uploads reports to LHCI's temporary public storage (URLs printed in the job log; expire after ~7 days). Desktop preset; `--headless=new` Chrome. Reports also archived as a GitHub artifact for 7 days. **Runs only on push to `main`** — see Performance section for the rationale. Run `npm run lhci` to validate a specific PR locally before merge.

Run locally with `npm test` (Vitest), `npm run test:e2e` (Playwright + axe), `npm run lhci` (Lighthouse).

## Dependencies

**Policy: manual, batched, deliberate.** No Dependabot version updates, no Dependabot security updates, no Renovate.

Why this and not auto-PRs:

- **Lockfile is the source of truth.** `package-lock.json` pins exact versions for the full dep tree (incl. transitive). `npm ci` in CI is strict against the lockfile — the `^` ranges in `package.json` have no practical effect on installed code.
- **PR-noise budget is small** on a solo repo. Daily/weekly automated PRs would dominate the PR tab without proportional benefit.
- **CVE response is covered separately** (see below).

What is enabled:

- **Dependabot alerts** (Settings → Code security) — notifications only, no PRs. Surfaces CVEs in dependencies as they're published.
- **Dependabot malware alerts** — same channel, specifically for malware-flagged packages.

What is explicitly **not** enabled (and was a considered choice, not an oversight):

- Dependabot version updates
- Dependabot security updates
- Grouped security updates

### Manual upgrade workflow

```bash
npx npm-check-updates             # see what's outdated
npx npm-check-updates -u          # apply to package.json
npm install                       # refresh lockfile
npm run lint && npm run typecheck && npm test && npm run test:e2e
npm run build                     # final smoke
```

Cadence: monthly or quarterly, plus immediate response to any CVE alert that affects this codebase. Each upgrade batch lands as a single PR (`chore/deps-YYYY-MM`) with the changelog of the batch in the PR body.

### Trade-off accepted

The clear cost of this policy is **slower CVE response than auto-PR security updates would give**. The user accepts that risk because:

1. This is a static, no-backend, no-auth, no-user-input site — the attack surface for a typical npm CVE is minimal.
2. Dependabot alerts arrive immediately and are reviewable in seconds.
3. Discipline is enforced by the alert channel, not by automation.

If you find yourself ignoring alerts or postponing batches for >3 months, that's the signal to revisit and turn Dependabot security updates on.

### npm `overrides`

`package.json` carries an `overrides` block to pin **transitive** versions when a CVE patch exists for a sub-dependency but the direct parent has not yet released an upgrade (or is already on its latest).

Current overrides:

| Package   | Pinned to | Reason                                                                                                                                              |
| --------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postcss` | `^8.5.10` | XSS in CSS Stringify (GHSA-qx2v-qp2m-jg93). Next.js 16.2.6 still ships postcss 8.4.31 internally and there is no newer stable Next yet.             |
| `tmp`     | `^0.2.6`  | Path Traversal (GHSA-ph9p-34f9-6g65) + symlink write (GHSA-52f5-9888-hmc6). Pulled in via `@lhci/cli@0.15.1` (current latest), no upstream fix yet. |
| `uuid`    | `^11.1.1` | Buffer bounds check (GHSA-w5hq-g745-h8pq). Same path: `@lhci/cli` ships `uuid@8.3.2`.                                                               |

When the direct parent (`next`, `@lhci/cli`) releases a version that already includes the patched sub-dep, **remove the override** — leaving stale overrides masks future regressions in those packages. Verify with `npm ls <pkg>` after the parent upgrade that the resolved version is still ≥ the patched line.

## Roadmap

- **Phase 1 (active)** — EN landing, dark/light, animations, print, SEO baseline, Vercel deploy.
- **Phase 2 (active)** — RU/PL/BE locales via native `[locale]` routing (skeleton shipped; translations land per-locale), custom domain hardening, expanded structured data, possibly Blog / extended Projects.

## Conventions

- **No hardcoded copy in components.** All strings come from `src/content/` — including section headings, micro-labels, and aria labels (`ui` module). The CV PDF filename is the only allowed inline fallback.
- **shadcn primitives are seeds, not styles.** Override aggressively via CSS variables — the site must not look like a default shadcn template.
- **Components never know the locale.** They receive content as props from `page.tsx`; only the `[locale]` routes, `src/lib/locales.ts`, and `getContent(locale)` deal with locale plumbing.
- **Section anchors are part of the URL contract.** Don't rename `#about`, `#experience`, etc. without updating `navigation.ts`. When a section is renamed, keep the old id alive with `<Section aliasId>` (see `#leadership` under Content model) and case ids (`case-<slug>`) stay stable.
- **Animations gated by reduced-motion preference.** No exceptions.
- **Run `npm run format` before committing.** Hooks don't enforce it yet.
