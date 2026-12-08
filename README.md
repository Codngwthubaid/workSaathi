# WorkSaathi

**Trusted Local Services, Just a Click Away.**

WorkSaathi is a complete, production-quality, frontend-only hyperlocal marketplace for **Rampur, Uttar Pradesh, India (244901)**. It combines two local needs in one platform:

1. **Home services** — residents can discover, compare and book verified professionals for plumbing, electrical work, cleaning, appliance repair, carpentry, painting, pest control, maintenance and installation.
2. **Shop staff hiring** — local shop owners can browse verified workers and post temporary or long-term staffing requests.

The application is inspired by the product depth and polish of Urban Company, but is designed specifically around Rampur's localities, service categories, pricing, languages and shop-staffing needs.

> **Demo project notice:** WorkSaathi is an academic / portfolio project. It has no backend, no real authentication, no payment gateway, no SMS/email service and no external database. Every record is stored in the browser's LocalStorage. Do not enter real personal information, passwords or payment details.

---

## Table of Contents

- [Project Introduction](#project-introduction)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Project Objectives](#project-objectives)
- [Feature Highlights](#feature-highlights)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Module Descriptions](#module-descriptions)
- [Route Map](#route-map)
- [Seed Data](#seed-data)
- [Installation Instructions](#installation-instructions)
- [Demo Credentials](#demo-credentials)
- [LocalStorage Data Architecture](#localstorage-data-architecture)
- [Folder Structure](#folder-structure)
- [Quality Checks](#quality-checks)
- [Application Limitations](#application-limitations)
- [Security and Privacy Disclaimer](#security-and-privacy-disclaimer)
- [Deployment Instructions](#deployment-instructions)
- [Future Enhancement Opportunities](#future-enhancement-opportunities)
- [Credits](#credits)

---

## Project Introduction

Local service discovery in small Indian cities is still largely fragmented. Residents depend on phone numbers, WhatsApp groups and word-of-mouth recommendations, while skilled professionals and shop workers have no structured digital storefront.

WorkSaathi solves this with a single responsive web application that supports three roles:

- **Customers** — find services, compare prices and ratings, save favourites, manage addresses, book a slot, track booking status, reschedule or cancel, write reviews and print a demo receipt.
- **Shop owners** — browse verified shop workers, send hiring requests, track request status and manage their business profile.
- **Administrators** — manage the entire catalogue, users, professionals, workers, bookings, hiring requests, reviews, banners and demo data from a dedicated console.

The application is built as a single-page React application with TypeScript, Vite, Tailwind CSS, shadcn/ui-style Radix components, Zustand and LocalStorage. It requires no server and can be deployed as a static site.

---

## Problem Statement

Rampur residents and business owners face several practical problems:

- Service providers are difficult to discover and compare in one place.
- Pricing, availability and service scope are often unclear until a worker arrives.
- Customers have no reliable way to see ratings, verify professionals or track a booking.
- Shop owners hire staff through informal networks with no structured request or status workflow.
- Local workers lack a professional profile that showcases their skills, experience and availability.
- Existing national platforms are not designed around Rampur's localities, price expectations or shop-staffing needs.
- Small businesses cannot justify expensive software or maintain a backend for a simple local marketplace.

A lightweight, mobile-first, locally focused marketplace is needed — one that works without a complex backend and still feels like a real commercial product.

---

## Proposed Solution

WorkSaathi provides a polished, end-to-end marketplace experience:

- A curated catalogue of **9 home-service categories** and **133 services** with transparent demo pricing, durations, ratings and descriptions.
- A **staff-hiring module** with **34 verified shop workers** across 16 worker roles.
- Structured booking with a **10-step checkout**, address selection, date and time-slot picking, access instructions and a confirmation screen.
- A complete account area for bookings, rescheduling, cancellation, reviews, favourites, addresses and profile settings.
- A business area for hiring requests and shop profiles.
- A full administrator console with charts, filters, search, pagination, CSV export and create/read/update/delete workflows.
- **Cash After Service** as the only payment method, accurately reflecting a realistic local-first model.
- LocalStorage persistence with seed versioning, corruption recovery, JSON export and one-click demo reset.
- Responsive layouts for mobile, tablet and desktop, including a mobile bottom navigation bar and accessible dialogs.

---

## Project Objectives

1. Build a realistic, responsive, Urban Company-inspired marketplace for Rampur.
2. Cover the complete customer journey from discovery to booking confirmation and review.
3. Provide a separate, practical workflow for shop owners to hire local staff.
4. Give administrators complete control over marketplace data without a backend.
5. Persist all user-created data across page refreshes using LocalStorage.
6. Enforce role-based access and domain rules in the frontend.
7. Maintain production-quality UI, TypeScript safety and a clean production build.
8. Avoid dead buttons, broken images, horizontal overflow and unfinished placeholder screens.
9. Document the architecture, data model, demo credentials and deployment process clearly.
10. Create a strong final-year college project that can also serve as a portfolio piece.

---

## Feature Highlights

### Storefront

- Hero search with live suggestions and popular searches.
- Rotating promotional banner carousel driven by admin-managed banners.
- All nine categories, most-booked services, recommended services, recently viewed services and verified professionals.
- Service listing with category, price, rating, availability and sort filters.
- Category pages and a dedicated search results page.
- Service detail pages with image gallery, pricing, duration, warranty, inclusions, exclusions, FAQs, reviews and related services.
- Favourites, add-to-cart and direct booking actions.
- Trust, "how it works", testimonials, service-area and hiring sections.
- About, Contact, FAQ, Privacy Policy, Terms & Conditions and Cancellation & Rescheduling Policy pages.
- Custom 404 page.

### Customer Account

- Email/mobile + password demo login.
- Registration for customer or shop-owner accounts.
- Simulated password recovery flow.
- Cart with quantity controls and unavailable-service safeguards.
- Ten-step checkout:
  1. Select services
  2. Review cart
  3. Sign-in confirmation
  4. Choose address
  5. Choose date
  6. Choose time slot
  7. Add instructions
  8. Review pricing
  9. Review booking details
  10. Confirm booking
- Booking confirmation screen labelled **Step 11 of 11 · Confirmation**.
- Booking list with search and status filters.
- Booking detail with status timeline, professional details, reschedule, cancel, review, book again and printable demo receipt.
- Address book with add, edit, delete and default-address rules.
- Favourite services page.
- Profile editing, password change, notification preferences and language preference.
- In-app notifications with mark-as-read and delete actions.

### Shop Owner

- Browse and filter verified shop workers by role, locality, availability and sort order.
- Worker detail pages with skills, experience, languages, availability, expected salary and verified-demo badges.
- Hiring checkout with shop details, role, hiring type, headcount, start date, working hours, working days, responsibilities and optional notes.
- My Hiring Requests with status filters, request detail and cancellation.
- Business profile editing with Rampur locality and pincode validation.

### Administrator Console

- Responsive white sidebar with sticky top bar and mobile drawer.
- Dashboard KPIs and Recharts visualisations for bookings, hiring pipeline and category demand.
- User management for customers, shop owners and administrators.
- Category, service, professional, worker, booking, hiring request, review and banner management.
- Booking management: status transitions, professional assignment, rescheduling, cancellation and cash-payment recording.
- Hiring management: status transitions, worker assignment, cancellation and creation on behalf of a shop owner.
- Review management with approval visibility and deletion.
- Banner management with active/inactive toggles and homepage preview.
- Settings: storage usage, relationship validation, JSON export, CSV storage summary, clipboard copy and full demo reset.
- Shared admin primitives: search, filters, pagination, empty states, confirmation dialogs, CSV export and accessible forms.

### Platform / UX

- English/Hindi toggle for key storefront and footer strings.
- Global toast notifications via Sonner.
- Skeleton/loading states and lazy-loaded route chunks.
- Safe image component with fallbacks.
- Back-to-top control and scroll restoration on route change.
- Mobile bottom navigation and responsive drawers.
- Keyboard-accessible Radix dialogs, selects, tabs, switches and accordions.
- Reduced motion support and focus-visible styling.
- No horizontal scrolling at 375 px or 1440 px.

---

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI framework | React 18 | Component-based SPA UI |
| Language | TypeScript 5.6 | Type safety across the application |
| Build tool | Vite 5 | Dev server, production build and route chunking |
| Styling | Tailwind CSS 3.4 | Design tokens, responsive utilities and custom theme |
| Component primitives | shadcn/ui-style components + Radix UI | Accessible dialogs, selects, tabs, menus, switches, accordions and more |
| State management | Zustand 5 | Domain data, auth session, cart, favourites, settings and recently viewed |
| Routing | React Router 6 | Public, customer, business and admin routes with role guards |
| Forms | React Hook Form 7 | Performant form state and validation integration |
| Validation | Zod 3 | Typed schemas for login, registration, addresses, checkout, hiring and admin forms |
| Icons | Lucide React | Consistent icon set |
| Animation | Framer Motion | Section reveals and subtle motion |
| Toasts | Sonner | Success, error and informational feedback |
| Dates | date-fns 4 | Date formatting, date arithmetic and booking-date limits |
| Charts | Recharts 2 | Admin dashboard visualisations |
| Persistence | Browser LocalStorage | Seed data, user data, auth session, cart, favourites and settings |
| Fonts | Manrope (Google Fonts) | Primary brand typeface with system fallback |

No backend, database, payment SDK, authentication provider or external data API is used.

---

## Application Architecture

### High-level flow

```text
Browser
  │
  ├── React Router
  │     ├── Public storefront routes
  │     ├── Auth routes
  │     ├── Protected customer / shop-owner routes
  │     ├── Protected admin routes
  │     └── 404 fallback
  │
  ├── Pages
  │     └── Compose reusable components from common/, layout/, services/,
  │         booking/, workers/, account/ and admin/
  │
  ├── Zustand stores
  │     ├── dataStore      → users, services, categories, professionals,
  │     │                    workers, bookings, hiring requests, reviews,
  │     │                    addresses, banners, FAQs, notifications
  │     ├── authStore      → persisted session (user ID only)
  │     ├── cartStore      → persisted cart items
  │     ├── favouriteStore → persisted favourite service IDs
  │     ├── settingsStore  → language and UI preferences
  │     └── recentStore    → recently viewed service IDs
  │
  └── lib/storage.ts
        ├── versioned seed and migration
        ├── collection read/write helpers
        ├── corruption backup and recovery
        ├── relationship validation
        ├── JSON export
        └── full demo reset
              │
              ▼
        window.localStorage
```

### Initialization and persistence

1. `main.tsx` mounts the React application.
2. `App.tsx` calls `dataStore.initialize()` exactly once.
3. `initializeStorage()` checks `worksaathi_seed_version`.
   - First visit: seeds every collection.
   - Older seed version: runs a non-destructive migration.
   - Current version: repairs missing keys without overwriting existing records.
4. The data store hydrates from LocalStorage and exposes typed CRUD actions.
5. Every domain mutation writes the updated collection through `lib/storage.ts`.
6. Zustand `persist` handles session, cart, favourites, settings and recently viewed data.
7. Storage events notify the UI so the persisted data remains the single source of truth.

### Routing and access control

- `SiteLayout` provides the public header, footer, mobile navigation and `<Outlet />`.
- `ProtectedRoute` checks the persisted session, waits for hydration and either renders the route or redirects to `/login?next=...`.
- Shared account routes allow `customer`, `shop_owner` and `admin`.
- Hiring checkout, hiring requests and business profile require `shop_owner`.
- `/admin/*` requires `admin`.
- Unknown routes render the custom 404 page.

### Performance and code splitting

- Public/customer/business pages are lazy-loaded inside the shared layout.
- Admin pages are lazy-loaded behind the admin layout.
- Vite `manualChunks` splits large dependencies into separate cached chunks:
  - `charts`
  - `motion`
  - `radix`
  - `forms`
  - `icons`
  - `date-fns`
  - `vendor`
- The production build is checked for chunk-size warnings.

### Design system

- Brand purple `#6D28D9` with a warm white/ink palette.
- Manrope font with system fallback.
- Shared tokens for surfaces, borders, shadows, radii and focus rings.
- Reusable `Button`, `Input`, `Textarea`, `Select`, `Dialog`, `AlertDialog`, `Sheet`, `Tabs`, `Badge`, `Card`, `Checkbox`, `Switch`, `Accordion`, `Tooltip`, `Avatar`, `Separator` and form primitives.
- Consistent page headers, section headings, empty states, ratings, status badges and admin tables.

### Validation and domain rules

- Zod schemas validate all important forms before data is stored.
- Rampur service area: `244901`, `244921` and `244922`.
- Address localities are restricted to the configured Rampur locality list.
- A booking date can be selected up to 45 days in advance.
- Past time slots are disabled for same-day bookings.
- Cash After Service is the only payment method.
- Payment can only be marked `Paid` after a booking is `Completed`.
- Categories with services cannot be deleted.
- Worker-assigned hiring statuses require an assigned worker.
- Cancelling a booking releases its slot and creates a notification.
- Reviews are only allowed for completed bookings.

---

## Module Descriptions

### 1. Public Storefront

The storefront is the discovery layer. It includes the homepage, category and service listings, search, service detail, hiring landing page, about, contact, FAQ and legal pages. Content is derived from the same seeded LocalStorage collections used by the admin console, so admin edits are reflected on the storefront after refresh.

### 2. Authentication

Authentication is a simulated LocalStorage flow:

- Login accepts an email address or 10-digit Indian mobile number.
- Passwords are stored as simple non-cryptographic hashes for demo purposes.
- Registration supports customer and shop-owner account types.
- Forgot Password verifies a saved identity and updates the demo password locally.
- A persisted session stores only the user ID and login timestamp.
- Demo login buttons on the login page allow quick access to all three roles.

### 3. Customer Booking

The customer module covers the complete lifecycle:

- Browse services and add items to the cart.
- Review quantities and unavailable services.
- Complete the ten-step checkout.
- Create an address or select an existing one.
- Pick a date and available time slot.
- Add access instructions and review pricing.
- Confirm the booking and receive a `WS#####` booking ID.
- Track status history, reschedule, cancel, review completed services and print a demo receipt.
- Book a completed service again.

### 4. Favourites, Notifications and Profile

- Service detail pages can save or remove favourites.
- The favourites page lists saved services and allows removal.
- Notifications are generated for booking, payment, hiring and review events.
- Users can mark all as read or delete individual notifications.
- Profile management includes name, email, phone, avatar and password updates.
- Notification preferences and language settings persist in LocalStorage.

### 5. Shop Owner / Staff Hiring

- The hiring landing page presents 16 worker categories and verified worker profiles.
- Filters cover category, locality, availability and sort order.
- A worker profile shows skills, languages, experience, expected salary and availability.
- Hiring checkout collects shop and role details and creates an `HIR#####` request.
- My Hiring Requests supports status filters, detail viewing and cancellation.
- Business profile data is reused to prefill hiring requests.

### 6. Administrator Console

- Dashboard with counts for customers, shop owners, services, professionals, workers, bookings, pending bookings, completed bookings, revenue and hiring requests.
- Charts for booking status, hiring pipeline and category demand.
- Full management pages for users, categories, services, professionals, workers, bookings, hiring requests, reviews and banners.
- Admin settings for storage inspection, relationship validation, export, clipboard copy and reset.
- Every destructive action uses a confirmation dialog and produces a toast.

### 7. Shared Infrastructure

- `components/ui` contains accessible, styled Radix primitives.
- `components/common` contains page headers, section headings, empty states, ratings, badges, safe images and legal page scaffolding.
- `components/layout` contains the header, footer, mobile navigation, search bar, notification bell, auth shell, site layout and protected route.
- `components/admin` contains the admin shell and reusable table/search/pagination/CSV/confirm primitives.
- `lib` contains storage, validation, booking, receipt and formatting utilities.
- `types` contains the complete domain model.
- `constants` contains site details, localities, pincodes, time slots, worker categories, statuses, demo accounts and translations.

---

## Route Map

### Public Routes

| Route | Description |
| --- | --- |
| `/` | Homepage with hero, categories, services, banners, testimonials and hiring CTA |
| `/services` | Full service catalogue with filters and sorting |
| `/services/category/:slug` | Category-specific service listing |
| `/services/:slug` | Service detail page |
| `/search?q=...` | Search results |
| `/hire-staff` | Staff-hiring landing page |
| `/hire-staff/:category` | Worker category listing |
| `/workers/:id` | Worker detail page |
| `/about` | About WorkSaathi |
| `/contact` | Contact and demo support form |
| `/faq` | Frequently asked questions |
| `/privacy-policy` | Privacy Policy |
| `/terms-and-conditions` | Terms & Conditions |
| `/cancellation-policy` | Cancellation & Rescheduling Policy |
| `/login` | Login with demo account shortcuts |
| `/register` | Customer / shop-owner registration |
| `/forgot-password` | Simulated password recovery |
| `*` | Custom 404 page |

### Customer / Shared Account Routes

These routes require a signed-in `customer`, `shop_owner` or `admin` session.

| Route | Description |
| --- | --- |
| `/profile` | Profile, password and preferences |
| `/profile/addresses` | Saved address management |
| `/my-bookings` | Booking list with search and filters |
| `/my-bookings/:id` | Booking detail, status timeline and actions |
| `/favourites` | Saved services |
| `/booking/success/:id` | Booking confirmation |
| `/cart` | Cart (viewable while signed out) |
| `/checkout` | Checkout (sign-in required to complete) |

### Shop Owner Routes

| Route | Description |
| --- | --- |
| `/hire-staff/checkout` | Post a hiring request |
| `/my-hiring-requests` | Hiring request list and detail |
| `/business/profile` | Shop/business profile |

### Administrator Routes

| Route | Description |
| --- | --- |
| `/admin` | Dashboard with KPIs and charts |
| `/admin/users` | User accounts |
| `/admin/categories` | Service categories |
| `/admin/services` | Service catalogue |
| `/admin/professionals` | Service professionals |
| `/admin/workers` | Shop workers |
| `/admin/bookings` | Booking management |
| `/admin/hiring-requests` | Hiring request management |
| `/admin/reviews` | Review management |
| `/admin/banners` | Promotional banners |
| `/admin/settings` | Storage, export, validation and reset |

---

## Seed Data

The first load seeds a complete, relationship-valid dataset. Current seed version: **2**.

| Collection | Count | Notes |
| --- | ---: | --- |
| Categories | 9 | Plumbing, electrical, cleaning, appliance, carpentry, painting, pest control, maintenance, installation |
| Services | 133 | Exceeds the 120-service requirement |
| Customers | 20 | Demo residents of Rampur |
| Shop owners | 10 | Local businesses |
| Administrators | 1 | Demo platform administrator |
| Professionals | 40 | Service professionals with ratings and experience |
| Shop workers | 34 | 16 worker categories |
| Bookings | 86 | Completed, active, pending and cancelled examples |
| Hiring requests | 20 | Requested, under review, accepted, assigned, active, completed and cancelled |
| Reviews | 150 | Linked to completed bookings and services |
| Addresses | 30 | Home, shop and work addresses across Rampur localities |
| Banners | 5 | Admin-manageable homepage carousel |
| FAQs | 20 | Storefront FAQ page |
| Notifications | Seeded | Read/unread demo notifications |

Seed IDs are stable and readable, for example:

- Bookings: `WS10001`
- Hiring requests: `HIR10001`
- Services: `srv_plumb_001`
- Professionals: `pro_001`
- Workers: `wrk_001`

All names, phone numbers, shops, reviews and addresses are fictional demo data.

---

## Installation Instructions

### Prerequisites

- **Node.js 18 or newer**
- **npm 9 or newer**
- A modern browser (Chrome, Edge, Firefox or Safari)
- No database, API key or environment variable is required

### Local development

```bash
# 1. Open the project folder
cd affan-project

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

### Production build and preview

```bash
# Type-check and build
npm run build

# Preview the production build locally
npm run preview
```

The production files are written to `dist/`.

### Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Run TypeScript project checks and create a production build |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check the application without emitting files |

### Resetting demo data

Use **Admin → Settings → Reset demo data** to clear all `worksaathi_*` LocalStorage keys and reseed the original dataset. You will be signed out.

If the app ever shows unexpected data, open DevTools → Application → Local Storage and remove the `worksaathi_*` keys, then refresh.

### Important SPA hosting note

WorkSaathi uses client-side routing. A static host must rewrite unknown paths to `index.html`; otherwise refreshing a deep link such as `/services/tap-repair` returns a server 404. Configuration files for Vercel and Netlify are included.

---

## Demo Credentials

Demo login buttons are available on the login page.

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@worksaathi.example` | `Demo@123` |
| Shop Owner | `business@worksaathi.example` | `Demo@123` |
| Administrator | `admin@worksaathi.example` | `Admin@123` |

> A complete printable reference with all demo logins and the full 133-service catalogue is available in [`WorkSaathi_Login_and_Services_Details.txt`](./WorkSaathi_Login_and_Services_Details.txt).

**Administrator console:** sign in as the administrator and open `/admin`.

**Suggested demonstration path:**

1. Sign in as the customer.
2. Open a service, save it to favourites and add it to the cart.
3. Complete the checkout and view the confirmation.
4. Open My Bookings and explore reschedule, cancel and review actions.
5. Sign in as the shop owner and post a hiring request.
6. Sign in as the administrator and manage bookings, hiring requests, reviews and banners.
7. Open Admin → Settings to validate relationships, export data or reset the demo.

> These credentials are intentionally public and must never be reused for a real account.

---

## LocalStorage Data Architecture

### Storage keys

| Key | Contents | Managed by |
| --- | --- | --- |
| `worksaathi_users` | Customers, shop owners and admin users | Data store |
| `worksaathi_services` | Service catalogue | Data store |
| `worksaathi_categories` | Service categories | Data store |
| `worksaathi_professionals` | Service professionals | Data store |
| `worksaathi_workers` | Shop workers | Data store |
| `worksaathi_bookings` | Service bookings and status history | Data store |
| `worksaathi_hiring_requests` | Shop staffing requests | Data store |
| `worksaathi_reviews` | Service reviews | Data store |
| `worksaathi_addresses` | Customer addresses | Data store |
| `worksaathi_banners` | Homepage promotional banners | Data store |
| `worksaathi_faqs` | FAQ content | Data store |
| `worksaathi_notifications` | In-app notifications | Data store |
| `worksaathi_settings` | Language and UI preferences | Settings store |
| `worksaathi_auth` | Persisted session (user ID and timestamp) | Auth store |
| `worksaathi_cart` | Cart items and quantities | Cart store |
| `worksaathi_favourites` | Saved service IDs | Favourite store |
| `worksaathi_recently_viewed` | Recently viewed service IDs | Recently viewed store |
| `worksaathi_seed_version` | Seed version, seed date and migration notes | Storage layer |

### Persistence rules

- The data store writes each collection as a JSON array.
- Zustand stores persist their own state using the `persist` middleware.
- All writes are centralised through `lib/storage.ts` and store actions; components do not write domain data directly.
- `initializeStorage()` seeds only when required and repairs missing keys.
- Seed upgrades preserve existing records and add new collections.
- Corrupt JSON is copied to `<key>__corrupt_backup`, removed from the active key and replaced with a safe fallback. A console warning is emitted.
- If LocalStorage is unavailable, the storage layer falls back to an in-memory map for the current session.
- The admin settings page can export the complete dataset as JSON, export a storage summary as CSV and validate cross-collection relationships.

### Relationship validation

The admin health check verifies relationships such as:

- Booking customers, services, addresses and professionals exist.
- Hiring requests reference valid shop owners and workers.
- Reviews reference valid bookings, customers and services.
- Addresses belong to existing users.
- Professionals and workers reference valid categories.
- Service categories exist.

### Export and reset

- **Export JSON** downloads every collection plus an export timestamp and seed version.
- **Export CSV** downloads a summary of storage keys, sizes and record counts.
- **Reset demo data** removes every key beginning with `worksaathi_`, reseeds the dataset and signs the user out.

---

## Folder Structure

```text
affan-project/
├── public/
│   ├── images/
│   │   ├── banners/
│   │   ├── categories/
│   │   ├── hero/
│   │   ├── people/
│   │   └── services/
│   └── logo.svg
├── src/
│   ├── components/
│   │   ├── account/        # Address form and account widgets
│   │   ├── admin/          # Admin shell, tables, dialogs and shared UI
│   │   ├── booking/        # Reschedule, cancel and review dialogs
│   │   ├── common/         # PageHeader, SectionHeading, EmptyState, SafeImage, etc.
│   │   ├── layout/         # Header, footer, search, notifications, site/auth/admin layouts
│   │   ├── services/       # Service cards, filters and category components
│   │   ├── ui/             # shadcn/ui-style Radix primitives
│   │   └── workers/        # Worker cards and hiring widgets
│   ├── constants/
│   │   ├── index.ts        # Site, locality, category, status and demo constants
│   │   └── translations.ts # English/Hindi storefront strings
│   ├── data/
│   │   ├── services.ts     # Categories and 133 generated services
│   │   ├── users.ts        # Customers, shop owners and admin
│   │   ├── professionals.ts
│   │   ├── workers.ts
│   │   └── seed.ts         # Bookings, hiring, reviews, addresses, banners, FAQs
│   ├── hooks/
│   │   ├── useApp.ts
│   │   └── useMediaQuery.ts
│   ├── lib/
│   │   ├── booking.ts      # Date and time-slot helpers
│   │   ├── receipt.ts      # Printable demo receipt
│   │   ├── storage.ts      # Seed, persistence, validation, export and reset
│   │   ├── utils.ts        # cn, INR formatting, dates, slugify, IDs, CSV
│   │   └── validation.ts   # Zod schemas
│   ├── pages/
│   │   ├── admin/          # Dashboard, users, catalogue, bookings, hiring, reviews, banners, settings
│   │   ├── auth/           # Login, register and forgot password
│   │   ├── business/       # Hire staff, worker detail, hiring checkout, requests, business profile
│   │   ├── customer/       # Cart, checkout, success, bookings, favourites, addresses, profile
│   │   └── public/         # Home, services, category, search, service detail, legal, 404
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── cartStore.ts
│   │   ├── dataStore.ts
│   │   ├── favouriteStore.ts
│   │   ├── recentStore.ts
│   │   └── settingsStore.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vercel.json
├── netlify.toml
└── README.md
```

---

## Quality Checks

Run the following before considering the project complete:

```bash
npm run typecheck
npm run build
npm run preview
```

The current implementation has been verified for:

- Clean TypeScript checks.
- Clean production build with no chunk-size warnings.
- All required routes rendering without uncaught runtime errors.
- No broken bundled images.
- No horizontal overflow at 375 px mobile width and 1440 px desktop width.
- Customer login, registration and logout.
- Favourites, address add/edit/delete and contact form submission.
- Add-to-cart and the complete ten-step checkout.
- Admin category and banner create/delete workflows.
- Shop-owner hiring request creation.
- Role guards for customer, shop owner and admin areas.

The application intentionally avoids a test framework dependency. Browser verification was performed against the production build with a DevTools Protocol route sweep and targeted interaction flows.

---

## Application Limitations

This project is intentionally frontend-only. The main limitations are:

1. **No backend or database.** All data lives in the browser and is not shared between users, devices or browsers.
2. **Demo authentication only.** Passwords use a simple hash and the session is a LocalStorage user ID. This is not secure and must not be used in production.
3. **No real payments.** Cash After Service is the only method; administrators manually mark completed bookings as paid. No UPI, card, refund or invoice integration exists.
4. **No real notifications.** Notifications are in-app only. No email, SMS, WhatsApp or push messages are sent.
5. **Simulated operational statuses.** Booking and hiring progress is updated by the administrator; there is no live worker tracking, GPS, ETA or dispatch system.
6. **LocalStorage capacity.** Browser storage is limited (typically around 5 MB) and is cleared by private browsing, browser cleanup or manual site-data deletion.
7. **No multi-user concurrency.** Two tabs or two users cannot collaborate on the same data. There is no conflict resolution.
8. **Partial Hindi localisation.** The language toggle covers key storefront, header and footer strings; long-form content and admin screens remain in English.
9. **Fictional data.** Names, phone numbers, businesses, addresses, ratings and reviews are generated for demonstration.
10. **No file uploads.** Profile images and banners use bundled demo assets; users cannot upload their own images.
11. **No maps or geolocation.** Address validation uses a fixed Rampur pincode and locality list.
12. **No real-time availability.** Time slots and worker availability are demo rules, not live calendars.
13. **Google Fonts dependency.** Manrope is loaded from Google Fonts; the UI falls back to system fonts if the CDN is unavailable.
14. **Not audited for WCAG conformance.** The UI includes accessible primitives, focus states and reduced-motion handling, but a formal accessibility audit has not been performed.
15. **No automated test suite or CI.** Verification is performed through TypeScript, production build and browser-based checks.

---

## Security and Privacy Disclaimer

- WorkSaathi is a **demonstration project**, not a production marketplace.
- Do **not** use real personal information, real phone numbers, real addresses, real passwords or real payment data.
- The demo admin credentials are public by design.
- Password hashing is intentionally simple and non-cryptographic. It exists only to avoid storing plaintext demo passwords.
- LocalStorage data is readable by any script running on the same origin and is visible in browser developer tools.
- Clearing browser storage removes all user-created data. Export a JSON backup first if you need a copy.
- No data is transmitted to a server by the application itself.

---

## Deployment Instructions

WorkSaathi is a static Vite application. Deploy the generated `dist/` folder to any static host that supports SPA fallback.

### Vercel

1. Push the project to a Git repository.
2. Import the repository in Vercel.
3. Use the detected **Vite** framework preset.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

The included `vercel.json` rewrites unknown paths to `index.html` so deep links and refreshes work.

### Netlify

1. Connect the repository in Netlify.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Deploy.

The included `netlify.toml` sets the build command, publish directory and SPA redirect.

### Generic static hosting

```bash
npm ci
npm run build
```

Upload the contents of `dist/` to your host and configure a catch-all rewrite:

```text
/* → /index.html   (HTTP 200)
```

Make sure hashed files under `/assets/` are served normally and can be cached long-term.

### GitHub Pages

GitHub Pages does not support SPA rewrites natively. Options:

- Use a `404.html` fallback that redirects to `index.html`.
- Deploy through a service with rewrite support.
- Use hash-based routing (not currently configured).

### Local production preview

```bash
npm run build
npm run preview
```

---

## Future Enhancement Opportunities

- **Real backend:** Supabase, Firebase, Node/Express + PostgreSQL, or a similar API.
- **Production authentication:** email/OTP verification, secure password hashing, refresh tokens, server-side role checks.
- **Payments:** UPI, cards, wallets, refunds, GST invoices and payment webhooks.
- **Communication:** WhatsApp/SMS/email notifications, OTP delivery, transactional messages and support chat.
- **Live operations:** worker dispatch, GPS tracking, ETA, route optimisation and real-time status updates.
- **Scheduling:** real worker calendars, recurring bookings, blackout dates and capacity management.
- **Maps:** geocoding, address autocomplete, service-area polygons and distance-based pricing.
- **Trust and safety:** KYC, background verification, document uploads, insurance and dispute resolution.
- **Reviews:** photo reviews, moderation queues, helpful votes and verified-booking badges.
- **Personalisation:** saved services, rebooking reminders, recommendations and loyalty tiers.
- **Admin:** audit logs, granular permissions, bulk actions, advanced analytics and scheduled reports.
- **Accessibility:** formal WCAG 2.2 AA audit, screen-reader testing and keyboard-flow testing.
- **Internationalisation:** complete Hindi/Urdu translations, locale-aware currency and date formats.
- **PWA:** installable app shell, offline caching and background sync.
- **Quality:** Vitest unit tests, React Testing Library, Playwright end-to-end tests, CI/CD and visual regression testing.
- **Scale:** multi-city expansion, localised catalogues, vendor onboarding and commission models.

---

## Credits

- Product inspiration: Urban Company and the broader hyperlocal services market.
- UI primitives: Radix UI and the shadcn/ui pattern.
- Icons: Lucide.
- Illustrations and photography: bundled demo assets for academic use.
- Fonts: Manrope via Google Fonts.
- Built with React, TypeScript, Vite, Tailwind CSS, Zustand, React Router, React Hook Form, Zod, Framer Motion, Sonner, date-fns and Recharts.

---

**WorkSaathi — Rampur · Apne Log.**
# workSaathi
