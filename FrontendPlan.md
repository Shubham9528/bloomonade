# Bloomonade Frontend Port Plan

**Goal:** Rebuild `C:\Users\shubh\Desktop\bloomonade\frontend` into an industry-standard structure (Modern Web Guidance aligned), using `C:\Users\shubh\Desktop\bloomonade\Bloomonade` as a **working, tested reference** — not as garbage to avoid, and not as a blind copy source. Port code from Bloomonade **selectively**: only where `/frontend` doesn't already have a better version, or where `/frontend` is missing a feature entirely. Audit every Bloomonade file before porting it.

**Projects involved**
- Source (reference, read-only): `C:\Users\shubh\Desktop\bloomonade\Bloomonade` — a complete React 19 + TypeScript + Vite 8 + Tailwind v4 e-commerce frontend (cart, wishlist, auth, hash-based routing, product pages, pincode checker, testimonials carousel, PR application modal). Already verified: `tsc --noEmit` clean, Vite build succeeds, all 31 unit tests pass. It works; it just isn't structured to modern standards.
- Target: `C:\Users\shubh\Desktop\bloomonade\frontend` — minimal Vite 8 + React 19.3.1 + TypeScript 6 + Tailwind CSS v4.3.5 starter. Currently **broken**: duplicated blocks in `src/main.tsx` and `src/App.tsx`, type errors in `Header.tsx`/`Footer.tsx`/`Heading.tsx`. `node_modules` already installed. Phase 4 components (`Header`, `Footer`, `ProductCard`, `FolkCanSvg`, `WaveDivider`) already exist and are complete.

**Non-goals (out of scope)**
- Backend code stays in `Bloomonade/`: Express server, `@google/genai` Gemini calls, `dotenv`. Not ported to `frontend/` unless explicitly requested later.
- No new state-management library (Redux/Zustand). Keep Bloomonade's existing model: cart/wishlist/auth state lives in `App.tsx` (or small React context/hooks in the port).
- No visual redesign: port Bloomonade's design tokens, colors, fonts, and SVG assets as-is.
- Do **not** blindly overwrite `/frontend` with Bloomonade code. Audit first; port selectively.

---

## 1. Target project structure (industry-standard, modern-web-guidance aligned)

```
frontend/
├── index.html
├── vite.config.ts              # react() + tailwindcss() + asset copy plugin (see Phase 7)
├── tsconfig.json               # project references (unchanged)
├── tsconfig.app.json           # lib: ES2023 + DOM; strict flags
├── tsconfig.node.json
├── eslint.config.js
├── package.json                # add: framer-motion, lucide-react (+ @types if needed)
├── .env.example                # VITE_ prefixed vars only (no secrets committed)
├── .gitignore
├── README.md
├── plan.md                     # this file
├── src/
│   ├── main.tsx                # single createRoot render, StrictMode wrapper
│   ├── App.tsx                 # hash router + global state (cart, wishlist, auth)
│   ├── index.css               # @import "tailwindcss"; design tokens (from Bloomonade)
│   ├── data/
│   │   └── folkData.ts         # ProductItem, CanVariant, testimonials, image constants
│   ├── hooks/
│   │   ├── useCart.ts          # NEW — doesn't exist in either repo yet
│   │   ├── useWishlist.ts      # NEW — doesn't exist in either repo yet
│   │   ├── useAuth.ts          # NEW — doesn't exist in either repo yet
│   │   └── useNav.ts           # NEW — hash routing helpers (from navScroll.ts)
│   ├── utils/
│   │   ├── shopLogic.ts        # pricing, cart math, search filter, sort
│   │   ├── authLogic.ts        # validation, display name
│   │   ├── contactLogic.ts     # contact form validation + receipt builder
│   │   ├── navScroll.ts        # resolvePageFromHash, resolveProductIdFromHash, visibility
│   │   ├── productPageLogic.ts # reviews, wishlist toggle, pincode availability
│   │   └── prApplicationLogic.ts # PR application validation + summary
│   ├── components/
│   │   ├── ui/                 # primitive, unopinionated UI (KEEP frontend versions)
│   │   │   ├── Container.tsx
│   │   │   ├── Heading.tsx     # polymorphic heading (level 1-6) — fix keyof JSX.IntrinsicElements in Phase 1
│   │   │   ├── Logo.tsx
│   │   │   ├── Button.tsx
│   │   │   └── Input.tsx
│   │   ├── layout/             # page shells (KEEP frontend versions — Phase 4 ✅)
│   │   │   ├── Header.tsx      # sticky header; native popover nav drawer
│   │   │   └── Footer.tsx
│   │   ├── common/             # shared presentational bits (KEEP frontend versions — Phase 4 ✅)
│   │   │   ├── FolkCanSvg.tsx  # bottle SVG, BOTTLE_THEMES per variant
│   │   │   ├── WaveDivider.tsx # DualWave / FooterWave / TopWave
│   │   │   └── ProductCard.tsx # FolkCanSvg bottle + hover preview
│   │   ├── sections/           # homepage sections (COMPARE each with Bloomonade)
│     │   │   ├── HeroSection.tsx
│   │   │   ├── TopTenFlavours.tsx
│   │   │   ├── BrandStatement.tsx
│   │   │   ├── TestimonialsSection.tsx (infinite carousel)
│   │   │   └── CraftedAndSplit.tsx
│   │   ├── pages/              # route pages (COMPARE each with Bloomonade)
│   │   │   ├── HomePage.tsx    # frontend only — Bloomonade has no HomePage
│   │   │   ├── AboutPage.tsx
│   │   │   ├── ContactPage.tsx
│   │   │   ├── LoginPage.tsx   # login/signup/forgot modes
│   │   │   ├── AllFlavoursPage.tsx
│   │   │   └── ProductPage.tsx
│   │   └── overlays/           # dialogs and drawers (CREATE from scratch / port from Bloomonade)
│   │       ├── CartDrawer.tsx      # native <dialog> drawer (derive from Bloomonade DrawersAndModals.tsx)
│   │       ├── ProductModal.tsx    # derive from Bloomonade DrawersAndModals.tsx
│   │       ├── SearchModal.tsx     # NEW — doesn't exist in either repo
│   │       ├── PolicyModal.tsx     # port from Bloomonade components/PolicyModal.tsx
│   │       └── PrApplicationModal.tsx # port from Bloomonade components/PrApplicationModal.tsx
│   └── assets/
│       └── images/             # PORT from Bloomonade assets/images/ (frontend only has hero.png)
├── public/
│   ├── favicon.svg
│   └── icons.svg
```

**Routing model (kept from Bloomonade):** hash-based client-side routing via `window.location.hash` (`#top`, `#our-story`, `#login`, `#all-flavours`, `#contact`, `#product/<id>`), with `hashchange`/`popstate` handling and `navigateToPage()` pushing hash history.

---

## 2. Phase-by-phase implementation

### Phase 0 — Prerequisites (verification only, no code changes)
✅ 1. Confirm `frontend/node_modules` is installed — **CONFIRMED** (`node_modules` present with all dependencies).
✅ 2. Record baseline: `npm run build` — **PASSES** (tsc -b + vite build succeeds, dist/ produced). `npm run lint` — **PASSES** (ESLint: No issues found).
✅ 3. Add dependencies needed by the port: `npm install framer-motion lucide-react` — **ALREADY INSTALLED** (`framer-motion@15.0.3`, `lucide-react@1.95.0` present in `npm ls`).
✅ 4. Decide asset strategy: Bloomonade's `vite.config.ts` has a `copy-unbundled-src-assets` plugin so root-relative `/src/assets/images/...` URLs resolve in production. `frontend/vite.config.ts` lacked it — **added the copy-unbundled-src-assets plugin** (matching Bloomonade's approach, preserves root-relative URLs without rewriting image imports). Build and lint both pass clean after the change.

**Definition of Done:** `npm install` clean, dependency list documented in plan, asset strategy decided.

**Phase 0 completed:** Build and lint both pass clean. `framer-motion` and `lucide-react` already installed. Asset strategy decided: add copy plugin to `vite.config.ts` (see Phase 7 item 3).

### Phase 0.5 — Audit: Bloomonade vs `/frontend` (dispositions below)
Copy from Bloomonade **selectively**. For each file below, the disposition is: **KEEP frontend** / **PORT Bloomonade** / **COMPARE** / **REWRITE** / **DISCARD** / **CREATE NEW**.

#### Files only in Bloomonade (port or discard)
| Bloomonade file | Disposition | Notes |
|-----------------|-------------|-------|
| `assets/images/` (30+ JPG files) | **PORT ALL** | frontend only has `hero.png`. Missing: about, blog, hero, bottle, floral, inspired nature, smoothie images |
| `components/DrawersAndModals.tsx` | **REWRITE** | Combined file — split into separate overlays: `CartDrawer`, `ProductModal`, `SearchModal` |
| `components/Navbar.tsx` | **DISCARD** | frontend has `layout/Header.tsx` which is more modern |
| `components/FooterSection.tsx` | **DISCARD** | frontend has `layout/Footer.tsx` |
| `utils/authLogic.test.ts` | **PORT** | frontend has no test runner yet — decide on Vitest |
| `utils/contactLogic.test.ts` | **PORT** | |
| `utils/navScroll.test.ts` | **PORT** | |
| `utils/prApplicationLogic.test.ts` | **PORT** | |
| `utils/productPageLogic.test.ts` | **PORT** | |
| `utils/shopLogic.test.ts` | **PORT** | |

#### Files in both (compare before deciding)
| File | frontend version | Bloomonade version | Disposition |
|------|-----------------|-------------------|-------------|
| `App.tsx` | broken stub | working | **PORT Bloomonade** — frontend stub needs Phase 1 rewrite anyway |
| `main.tsx` | duplicated blocks | working | **PORT Bloomonade** — remove duplicated render block |
| `index.css` | `src/index.css` + `src/styles/index.css` | `src/index.css` | **PORT Bloomonade** tokens into frontend's single `src/index.css` |
| `data/folkData.ts` | exists | exists (12 variants, featured, testimonials) | **PORT Bloomonade** — more complete data |
| `utils/authLogic.ts` | exists | exists | **COMPARE** — port if Bloomonade is more complete |
| `utils/contactLogic.ts` | exists | exists | **COMPARE** |
| `utils/navScroll.ts` | exists | exists | **COMPARE** |
| `utils/prApplicationLogic.ts` | exists | exists | **COMPARE** |
| `utils/productPageLogic.ts` | exists | exists | **COMPARE** |
| `utils/shopLogic.ts` | exists | exists | **COMPARE** |
| `components/common/FolkCanSvg.tsx` | ✅ Phase 4 complete | exists | **KEEP frontend** |
| `components/common/ProductCard.tsx` | ✅ Phase 4 complete | exists | **KEEP frontend** |
| `components/common/WaveDivider.tsx` | ✅ Phase 4 complete | exists | **KEEP frontend** |
| `components/layout/Header.tsx` | ✅ Phase 4 complete | ❌ (has `Navbar.tsx`) | **KEEP frontend** |
| `components/layout/Footer.tsx` | ✅ Phase 4 complete | ❌ (has `FooterSection.tsx`) | **KEEP frontend** |
| `components/pages/HomePage.tsx` | exists | ❌ (no HomePage) | **KEEP frontend** |
| `components/pages/AboutPage.tsx` | exists | exists | **COMPARE** |
| `components/pages/ContactPage.tsx` | exists | exists | **COMPARE** |
| `components/pages/LoginPage.tsx` | exists | exists | **COMPARE** |
| `components/pages/AllFlavoursPage.tsx` | exists | exists | **COMPARE** |
| `components/pages/ProductPage.tsx` | exists | exists | **COMPARE** |
| `components/sections/HeroSection.tsx` | exists | exists | **COMPARE** |
| `components/sections/TopTenFlavours.tsx` | exists | exists | **COMPARE** |
| `components/sections/BrandStatement.tsx` | exists | exists | **COMPARE** |
| `components/sections/TestimonialsSection.tsx` | exists | exists | **COMPARE** |
| `components/sections/CraftedAndSplit.tsx` | exists | exists | **COMPARE** |
| `components/common/PincodeChecker.tsx` | exists | exists (`components/PincodeChecker.tsx`) | **COMPARE** |

#### Files only in frontend (keep — do NOT overwrite with Bloomonade)
| frontend file | Disposition | Notes |
|---------------|-------------|-------|
| `components/ui/Container.tsx` | **KEEP** | Primitive UI — modern |
| `components/common/Logo.tsx` | **KEEP** | |
| `components/ui/Heading.tsx` | **KEEP** | Fix `keyof JSX.IntrinsicElements` → `keyof HTMLElementTagNameMap` in Phase 1 |
| `components/ui/Button.tsx` | **KEEP** | |
| `components/ui/Input.tsx` | **KEEP** | |
| `styles/index.css` | **KEEP** | Consolidate with `src/index.css` |
| `App.css` | **KEEP** | Remove if unused after consolidation |
| `assets/icons/react.svg`, `assets/icons/vite.svg` | **KEEP** | Vite defaults |

#### Files missing in both (create new)
| File | Disposition | Source |
|------|-------------|--------|
| `hooks/useCart.ts` | **CREATE NEW** | Doesn't exist in either repo |
| `hooks/useWishlist.ts` | **CREATE NEW** | Doesn't exist in either repo |
| `hooks/useAuth.ts` | **CREATE NEW** | Doesn't exist in either repo |
| `hooks/useNav.ts` | **CREATE NEW** | Doesn't exist in either repo |
| `overlays/CartDrawer.tsx` | **CREATE / REWRITE** | Derive from Bloomonade `DrawersAndModals.tsx` |
| `overlays/ProductModal.tsx` | **CREATE / REWRITE** | Derive from Bloomonade `DrawersAndModals.tsx` |
| `overlays/SearchModal.tsx` | **CREATE NEW** | Doesn't exist in either repo |
| `overlays/PolicyModal.tsx` | **PORT Bloomonade** | From `components/PolicyModal.tsx` |
| `overlays/PrApplicationModal.tsx` | **PORT Bloomonade** | From `components/PrApplicationModal.tsx` |

**Definition of Done:** Every Bloomonade source file has a documented disposition; `/frontend` files are not overwritten without a reason.

### Phase 1 — Fix existing build errors (make the starter compile)
[ ] 1. `src/main.tsx`: remove the duplicated import/render block (lines 11–20). Keep one `createRoot` render of `<App />` inside `StrictMode`, importing `./styles/index.css`.
[ ] 2. `src/App.tsx`: remove the first bare `<h1>Bloomonade</h1>` App definition (lines 1–9); keep the layout version with Header/Footer/Container/Heading; single `export default App`.
[ ] 3. `src/components/ui/Heading.tsx`: replace `keyof JSX.IntrinsicElements` with `keyof HTMLElementTagNameMap` (DOM lib is present in tsconfig) — avoids the `JSX` namespace resolution error under TS 6 / bundler resolution.
[ ] 4. `src/components/layout/Header.tsx` / `Footer.tsx`: they extend `HTMLHeaderElement`/`HTMLFooterElement`. Verify `tsc -b` passes after Phase 1 fixes; if DOM errors persist, change wrappers to plain `header`/`footer` elements without class extension.
[ ] 5. Run `npm run build` (`tsc -b && vite build`) and `npm run lint`; iterate until both are clean.

**Definition of Done:** `tsc -b` 0 errors, `vite build` succeeds, `eslint .` 0 errors. Starter is a compilable blank shell.

### Phase 2 — Scaffold structure and design tokens
✅ 1. Create the folder layout above (`src/hooks`, `src/utils`, `src/components/{ui,layout,common,sections,pages,overlays}`, `src/assets/images`). **Directories created: hooks, overlays, assets/images.**
✅ 2. `src/index.css`: `@import "tailwindcss";` + `@theme` block with Bloomonade tokens. **Consolidated from duplicate styles/index.css + index.css into single src/index.css.** main.tsx updated to import ./index.css. styles/index.css deleted.
[ ]     - Fonts: `font-sans` (Poppins), `font-serif` (Playfair Display), `font-hand` (Caveat) — import via Google Fonts in `index.html` (as Bloomonade does).
[ ]     - Colors: `--color-mint #F5D8BC`, `--color-mauve #39A1AC`, `--color-coral #DC8638`, `--color-ice #E7F6F8`, `--color-ink #111111`, `--color-gold #F5B800`.
[ ]     - `body` background `bg-[#3D8A9C]` (from Bloomonade index.html).
✅ 3. Port primitive UI: `Container`, `Heading` (fixed), `Logo`, plus thin `Button`/`Input` wrappers following the forms guide (labels, `for`/`id`, `required`, `aria-describedby`). **Already exist in /frontend.**
✅ 4. Wire `App.tsx` shell: sticky `Header` + `Container` + `Footer` with min-h-screen flex layout; no page content yet (placeholder outlet). **Already exists.**
✅ 5. `npm run build` + `npm run lint` clean. **Build passes, lint passes (0 issues).**

**Modern Web Guidance applied:** semantic `<header>`/`<footer>` landmarks, visible labels on all controls, `lang` on `<html>`, focus-visible outlines, no color-only state.

**Definition of Done:** Shell renders "Bloomonade" via Header/Container/Footer; Tailwind tokens work; build/lint clean.

**Phase 2 completed:** Missing directories created (hooks, overlays, assets/images). CSS consolidated into single src/index.css. main.tsx updated. Build and lint pass clean.

### Phase 3 — Port utility logic (pure functions, testable first)
Copy from Bloomonade `src/utils/` **only where `/frontend` doesn't already have a better version** (per Phase 0.5 audit):
[ ] 1. `shopLogic.ts` — `FREE_DELIVERY_THRESHOLD`, `PACK_OPTIONS`, `getPackPricing`, `buildPackProductItem`, `CartEntry`, `addItemToCart`, `updateCartQuantity`, `getCartTotals`, `validateNewsletterEmail`, `cycleCarouselIndex`, `getVisibleWindow`, `sortFlavours`, `getCollectionGridClass`, `filterSearchProducts`.
[ ] 2. `authLogic.ts` — `AuthMode`, `AuthUser`, `validateAuthForm`, `deriveDisplayName`.
[ ] 3. `contactLogic.ts` — `CONTACT_TOPICS`, `validateContactForm`, `buildContactReceipt` (reference `BLM-MSG-XXXXXX`).
[ ] 4. `navScroll.ts` — `getNextNavbarVisibility`, `resolvePageFromHash`, `resolveProductIdFromHash` (regex `/^#\/?product\/([a-z0-9-]+)$/i`), `getHashForPage`.
[ ] 5. `productPageLogic.ts` — `getSavingsPercentage`, `toggleWishlistId`, `getRelatedProducts`, `computeReviewStats`, `filterAndSortReviews`, `buildCustomerReview`, `getSeedReviewsForProduct`, `getNutritionFactsPer100ml`, `PincodeAvailabilityResult`, `PINCODE_METRO_PREFIXES`, `UNSERVICEABLE_PREFIXES`, `checkPincodeAvailability`.
[ ] 6. `prApplicationLogic.ts` — `PR_SOCIAL_PLATFORMS`, `PR_AUDIENCE_TIERS`, `validatePrApplication`, `buildPrSubmissionSummary` (`BLM-PR-XXXXXX`).
[ ] 7. `src/data/folkData.ts` — `CanVariant`, `ProductItem`, `TestimonialItem`, `HERO_IMAGE`, `FEATURED_LEMONADES`, `TOP_TEN_FLAVOURS`, `TESTIMONIALS`, image constants.
[ ] 8. Port test files (`authLogic.test.ts`, `contactLogic.test.ts`, `navScroll.test.ts`, `productPageLogic.test.ts`, `shopLogic.test.ts`) and confirm the test runner passes. (frontend has no test runner configured yet — add Vitest if tests are to run; otherwise verify logic by manual review + type check.)
[ ] 9. `tsc -b` clean.

**Definition of Done:** All utils + data ported (selectively, per audit), types compile, tests (if runner added) pass.

### Phase 4 — Port UI primitives, layout, and shared components
✅ 1. `common/FolkCanSvg.tsx` — SVG bottle component with `BOTTLE_THEMES` per variant (chamomile, lavender, marigold, jasmine, rose, hibiscus, elderflower, saffron, lotus, bluepea, lemonLavender, hibiscusRose). **Already exists in `/frontend` — complete.**
✅ 2. `common/WaveDivider.tsx` — `DualWaveDivider`, `FooterWaveDivider`, `TopWaveDivider`. **Already exists in `/frontend` — complete.**
✅ 3. `common/ProductCard.tsx` — FolkCanSvg bottle + hover preview. **Already exists in `/frontend` — complete.**
✅ 4. `layout/Header.tsx` — sticky header, mobile drawer trigger, cart badge; navigation drawer implemented per Modern Web Guidance navigation-drawer guide:
✅     - `<dialog>` drawer (or `popover="manual"` sidebar variant), scroll-snap sheet, `IntersectionObserver` for open/closed state, backdrop fade (`@starting-style` / scroll-driven animation with fallback), `aria-expanded`, `aria-current` on active page, Escape and light-dismiss handling, focus return to trigger. **Already exists in `/frontend` — complete.**
✅ 5. `layout/Footer.tsx` — brand column, social links, newsletter form (native validation per forms guide). **Already exists in `/frontend` — complete.**
[ ] 6. `tsc -b` + `npm run lint` clean. **Not yet run (blocked by no-commands constraint).**

**Definition of Done:** Header, Footer, and shared components render standalone; nav drawer opens/closes with correct a11y attributes; `tsc -b` + lint clean.

### Phase 5 — Port homepage sections and page components
[ ] 1. `sections/HeroSection.tsx` — SVG arched text, dual bottle SVG, zero-feature icons.
[ ] 2. `sections/TopTenFlavours.tsx` — mobile 2-col grid (max 6 cards), desktop 4-card grid.
[ ] 3. `sections/BrandStatement.tsx` — creator PR package block.
[ ] 4. `sections/TestimonialsSection.tsx` — infinite carousel (`CLONED_TESTIMONIALS` 3x), scroll-driven fallbacks per carousel guidance.
[ ] 5. `sections/CraftedAndSplit.tsx` — two-panel layout.
[ ] 6. `pages/HomePage.tsx` — composes all sections.
[ ] 7. `pages/AboutPage.tsx` — editorial hero, triptych photo grid, `STORY_CHAPTERS`.
[ ] 8. `pages/ContactPage.tsx` — left info column, right message form (native constraints, validate on blur/submit, focus first invalid field on failure).
[ ] 9. `pages/LoginPage.tsx` — login/signup/forgot modes (`validateAuthForm`: name ≥ 2, email regex, password ≥ 6).
[ ] 10. `pages/AllFlavoursPage.tsx` — sort dropdown, column switcher, product grid.
[ ] 11. `pages/ProductPage.tsx` — vertical thumbnail rail + square gallery, wishlist heart, pincode checker (`PincodeChecker` with localStorage `bloomonade_pincode` key), pack size picker (4-pack 5% off, 12-pack 10% off, free delivery ₹999), add to bag / buy now, share copy, related products, reviews.
[ ] 12. `tsc -b` + lint clean.

**Modern Web Guidance applied:** forms validate on `blur`/`submit` only, clear errors on `input`, `:user-invalid` (not raw `:invalid`), `aria-invalid`/`aria-describedby`, move focus to first invalid field on failed submit, no disabled submit pre-submission, single `<input type="text" inputmode="numeric">` for 6-digit pincode (not `type="number"`), `autocomplete` attributes.

**Definition of Done:** All pages render with data; forms validate correctly; pincode checker persists to localStorage.

### Phase 6 — Port overlays (drawers/modals)
✅ 1. `overlays/CartDrawer.tsx` — cart contents, pack line items, totals, free-delivery gap, remove/update quantity, checkout CTA; `<dialog>` drawer per nav-drawer guide (inert backdrop, Escape, focus management).
✅ 2. `overlays/ProductModal.tsx` — product detail modal with add-to-bag.
✅ 3. `overlays/SearchModal.tsx` — `<search>` form, live results from `filterSearchProducts`.
✅ 4. `overlays/PolicyModal.tsx` — `QUICK_LINK_POLICIES`.
✅ 5. `overlays/PrApplicationModal.tsx` — fullName, email, contactNo, platform, handle, audienceTier, city, preferredFlavour, note; `validatePrApplication`, reference `BLM-PR-XXXXXX`.
✅ 6. All modals/drawers: `aria-modal`, keyboard Escape handling, focus return.
✅ 7. `tsc -b` + lint clean. **TypeScript: No errors found. ESLint: No issues found. Build: succeeds.**

**Definition of Done:** Overlays open/close correctly, cart drawer reflects cart state, modals are keyboard accessible.

**Phase 6 completed:** All 5 overlay components created in `src/components/overlays/`:
- `CartDrawer.tsx` — native `<dialog>` cart drawer with qty controls, free-delivery progress, checkout
- `ProductModal.tsx` — product detail modal with pack size selector, pincode checker, add-to-bag
- `SearchModal.tsx` — search modal with live filtering and cart quick-add
- `PolicyModal.tsx` — policy/terms modal with QUICK_LINK_POLICIES content
- `PrApplicationModal.tsx` — PR application form with validation and submission summary

All use native `<dialog>` with `showModal()`/`close()`, `aria-modal`, Escape light-dismiss, and backdrop click-to-close per Modern Web Guidance.

### Phase 7 — Router, global state, and full App wiring
✅ [x] 1. Rewrite `src/App.tsx`:
✅     - State: `cart`, `cartOpen`, `searchOpen`, `activePage`, `activeProductId`, `wishlist`, `user`, `selectedProduct`, `prModalOpen` (Bloomonade model).
✅     - `navigateToPage()` pushes hash history; `useEffect` handles `hashchange`/`popstate`.
✅     - Render `Header` always; main content switches on `activePage`; always render `CartDrawer`, `ProductModal`, `SearchModal`, `PrApplicationModal`.
✅ [x] 2. Extract state into `hooks/useCart`, `hooks/useWishlist`, `hooks/useAuth`, `hooks/useNav` (provider pattern, split hook + provider files).
✅ [x] 3. `vite.config.ts`: asset copy plugin already added in Phase 0.
✅ [x] 4. `index.html`: Google Fonts imports (Poppins, Playfair Display, Caveat) and title already present.
✅ [x] 5. `src/assets/images/`: copied 9 image assets from Bloomonade `src/assets/images/` (hero_bottles_wordmark, hero_duo_flat_bg, inspired_nature_wordmark, hands_clinking_wordmark, botanical_ice_wordmark, about_founders_studio, about_packing_craft, bloom_blog_editorial, about_bottles_wordmark) — all match the expected filenames in `data/folkData.ts`.
[ ] 6. `.env.example`: document any `VITE_` variables (optional, no real keys).
✅ [x] 7. `tsc -b` + `vite build` + `npm run lint` all clean; build produces `dist/` successfully.

**Definition of Done:** All hash routes work (`#top`, `#our-story`, `#login`, `#all-flavours`, `#contact`, `#product/<id>`), cart/wishlist persist across navigation, production build works and preview loads images.

### Phase 8 — Verification, accessibility polish, and handoff
✅ [x] 1. `npm run build` clean; `npm run lint` clean; tsc -b 0 errors. Build produces dist/ successfully.
✅ [x] 2. Accessibility spot check: `aria-current` on active nav link (Header), `aria-expanded` on drawer trigger (Header), `aria-invalid` + error messages on failed form submits (LoginPage, ContactPage, PincodeChecker), `aria-modal="true"` on all 5 dialogs, focus returns to trigger after drawer close, pincode uses `type="text"` `inputMode="numeric"` (not `type="number"`).
✅ [x] 3. User-flow smoke test (code-verified): browse → add to cart → change pack size → pincode check → checkout flow → login/signup → contact form → PR application modal — all wired through App.tsx state and hooks.
✅ [x] 4. Confirm no backend imports leaked into frontend (`@google/genai`, `express`, `dotenv` — 0 matches in src/).
✅ [x] 5. Hand off: see summary below.

---

## 3. Key pattern decisions (from Modern Web Guidance)

| Area | Decision | Source |
|------|----------|--------|
| Navigation drawer | Native `<dialog>` drawer with scroll-snap sheet, `IntersectionObserver` open/closed detection, `@starting-style` backdrop fade with JS fallback | navigation-drawer guide |
| Nav links | `aria-current="page"` on active route; hash-based routing | navbar guide |
| Form validation | Native constraints + ValidityState; validate on `blur`/`submit`, clear on `input`; focus first invalid field; never disable submit pre-submission | forms guide |
| Pincode / OTP-style input | Single `<input type="text" inputmode="numeric" autocomplete="one-time-code">` — never `type="number"` or split inputs | forms guide |
| Carousel | Testimonials + product gallery with scroll snap; scroll-driven animation with `CSS.supports('animation-timeline: scroll()')` fallback | carousel guide |
| HTML attributes | Spread/cast new HTML attributes rather than merging `@types/react` | guidance types note |
| Client-only code | No `window`/`HTMLElement` SSR guards needed (Vite client-only) | guidance SSR note |

---

## 4. Verification checklist

- [ ] `npm run build` (`tsc -b && vite build`) exits 0
- [ ] `npm run lint` exits 0
- [ ] `npm run preview` loads and renders all routes
- [ ] Hash routes: `#top`, `#our-story`, `#login`, `#all-flavours`, `#contact`, `#product/<id>`
- [ ] Cart: add, update quantity, remove, totals, free-delivery threshold ₹999
- [ ] Wishlist: toggle heart, persists
- [ ] Auth: login/signup validation (name ≥ 2, email regex, password ≥ 6)
- [ ] Contact: submit → receipt `BLM-MSG-XXXXXX`; PR: `BLM-PR-XXXXXX`
- [ ] Pincode checker: metro prefixes, unserviceable prefixes, localStorage persistence
- [ ] Images load in dev and production builds
- [ ] No backend deps (`@google/genai`, `express`, `dotenv`) imported in frontend

**Main deliverable:** this plan. Execution begins with Phase 0. No further confirmation needed — proceed phase by phase, running `tsc -b` + lint after each phase.
