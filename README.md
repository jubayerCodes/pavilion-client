# Pavilion — Sports Turf & Arena Booking Platform (Client)

Pavilion is a full-stack multi-sport turf and arena booking platform built for Bangladesh. Players discover verified football, cricket, futsal, badminton, and tennis venues, pick **1 to 3 consecutive hours** from a live schedule, and pay securely online via **SSLCommerz**. Turf owners manage listings, approve bookings, and track earnings; admins oversee users, venues, bookings, and platform-wide payments.

- **Live Frontend (Vercel):** https://pavilion-client.vercel.app
- **Live Backend API (Render):** https://pavilion-server-94tr.onrender.com
- **Backend Repository:** https://github.com/jubayerCodes/pavilion-server

> **Note on Render free tier:** The backend may take ~30–50 seconds to wake up on the very first request after idle periods.

---

## The Problem

Booking a sports turf in Bangladesh usually relies on phone calls, manual spreadsheets, and unverified bKash screenshots—leading to double-booked pitches, unclear availability, and messy manual refunds when a slot is declined. Pavilion solves this with live hourly slot schedules, database-enforced overlap prevention, server-verified online payments, and automated refunds.

---

## Demo Accounts

All seeded demo accounts use the password **`Pavilion123!`**:

| Role | Email | Password | Notes |
|---|---|---|---|
| **Admin** | `admin@pavilion.com` | `Pavilion123!` | Full platform access, user role/block management, all payments & refund retries |
| **Turf Owner** | `rafiq@pavilion.com` | `Pavilion123!` | Owns seeded turfs, approves/declines paid requests, views 14-day revenue |
| **Turf Owner** | `nasrin@pavilion.com` | `Pavilion123!` | Secondary owner (useful for verifying cross-owner ownership protection) |
| **Player** | `tanvir@pavilion.com` | `Pavilion123!` | Has sample upcoming, paid, and completed bookings |
| **Blocked Player** | `sabbir@pavilion.com` | `Pavilion123!` | Demonstrates immediate `403` lockout for blocked accounts |

---

## Roles & Dashboards

| Role | Dashboard Route | Capabilities |
|---|---|---|
| **Player** | `/dashboard/player` | Browse & filter turfs, book 1–3 consecutive hours, pay via SSLCommerz, view booking & payment history, print/save PDF receipts, cancel eligible bookings, edit profile |
| **Owner** | `/dashboard/owner` | Create/edit/delete own turfs (multi-image gallery), approve/decline/complete bookings for own turfs, view 14-day revenue chart & earnings ledger, edit profile |
| **Admin** | `/dashboard/admin` | Platform-wide KPIs + charts (bookings by status & 14-day revenue), search/filter users, change user roles, block/unblock users (self-action protected), oversee all turfs, bookings, and payments + retry failed refunds |

---

## Key Features

- **Server-Side Listing Controls:** Search, city/sport/price filters, sorting, and pagination synced with URL query parameters on `/turfs`.
- **Live Multi-Hour Slot Booking:** Pick 1–3 consecutive open hours (with a 30-minute minimum lead time and 10-minute checkout hold countdown).
- **Online Checkout & Verification:** Redirects to SSLCommerz sandbox; `/payment/result` polls server-verified payment status (never trusting client query params).
- **Reload-Safe Private Routes:** `RoleGuard` waits for `/api/auth/me` with a skeleton loader (never flashing "logged out") and preserves `?redirect=` back to the intended page after login.
- **Printable / Downloadable Receipts:** Zero-dependency print-styled receipt page (`/bookings/[id]/receipt`) ready for "Save as PDF".
- **Verifiable Arena Entry Pass (Bonus):** Once payment is cleared, players unlock a colorful, sport-themed boarding pass (`/bookings/[id]/pass`) downloadable as a high-resolution PNG (`html-to-image`), complete with a gate code (`PAV-XXXX-XXXX`) and HMAC-SHA256 signed QR code. Gate staff scan it to open `/verify-pass/[bookingId]` and confirm live authenticity (rejecting tampered, unpaid, or cancelled passes).
- **Responsive Light-Mode UI:** Built mobile-first (`360px → 1440px`) with loading skeletons, empty states, and error states with retry on every data view.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Hybrid SSR + CSR)
- **Language:** TypeScript
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons, Recharts, Sonner toasts
- **Data Fetching & Forms:** TanStack Query v5, React Hook Form, Zod
- **Authentication:** Dual `httpOnly` JWT cookies + Firebase Web SDK (Google Sign-In verified server-side via `firebase-admin`)

---

## Where JWT Tokens Are Stored & Why

Pavilion stores **both** JWT tokens exclusively in **`httpOnly`, `SameSite=Lax`, `Secure` (in production) cookies** set by the Express backend—never in `localStorage`, `sessionStorage`, or JS-accessible memory:

1. **`pavilion_access` (15 min, `Path=/`)** — Short-lived access token sent automatically on API requests.
2. **`pavilion_refresh` (30 days, `Path=/api/auth`)** — Scoped strictly to `/api/auth` so it is only transmitted during silent refresh (`POST /api/auth/refresh`) and logout.
3. **First-Party Proxy (`next.config.ts`):** All frontend calls go to `/api/*` on the Next.js origin, which Next.js rewrites to the Express server (`API_URL`). Because the browser sees `/api/*` as first-party, `SameSite=Lax` cookies work seamlessly in production across Vercel and Render without third-party cookie blocking.
4. **Why not `localStorage` or `Authorization: Bearer`?** Any XSS script can read `localStorage` and exfiltrate tokens. By keeping tokens in `httpOnly` cookies and removing `Authorization: Bearer` header fallback on the backend, JavaScript can never touch or forge token headers.
5. **Single-Flight Silent Refresh:** `src/lib/api.ts` intercepts `401` responses, triggers one shared `/api/auth/refresh` call (preventing race conditions when multiple queries fire together), and retries the original request transparently.

---

## Key Design Decisions

1. **Hybrid Rendering (Next.js App Router + TanStack Query):** Static/public shell and layouts leverage Next.js App Router, while live slot availability, search/filter listings, checkout hold timers, and all role dashboards use TanStack Query for instant caching, background refetch, and mutation cache invalidation.
2. **Modular Feature Architecture:** Frontend domain logic is organized under `src/features/{auth,turfs,bookings,payments,users,stats}/` so API clients and feature components stay cohesive and easy to navigate.
3. **Database-Enforced Overlap Prevention:** Instead of relying only on JavaScript `if` checks (which fail under concurrent requests), PostgreSQL's `btree_gist` exclusion constraint rejects overlapping `tstzrange(startsAt, endsAt)` bookings atomically with `23P01` → `409 Conflict`.
4. **Two-Phase Automated Refunds:** Cancelling or declining a paid booking commits `CANCELLED` + `REFUND_PENDING` atomically first (immediately freeing the pitch), then triggers the SSLCommerz Refund API outside the DB transaction so gateway latency never blocks cancellation.

---

## Project Structure

```text
src/
├── app/
│   ├── (public)/            # Landing, /turfs, /turfs/[id]
│   ├── (auth)/              # /login, /register
│   ├── checkout/[bookingId] # 10-min hold countdown & SSLCommerz launch
│   ├── payment/result/      # Server-verified payment outcome
│   ├── bookings/[id]/pass/  # Colorful PNG Arena Entry Pass + QR code
│   ├── bookings/[id]/receipt/
│   ├── verify-pass/[bookingId]/ # Public gate-door QR verifier
│   └── dashboard/           # /player/*, /owner/*, /admin/*
├── features/                # Modular domain APIs & components
│   ├── auth/
│   ├── turfs/
│   ├── bookings/
│   ├── payments/
│   ├── users/
│   └── stats/
├── components/
│   ├── layout/              # Floating glossy PublicNavbar, DashboardShell, Footer
│   ├── shared/              # DataTable, ChartCard, StatCard, StatusBadge, ConfirmDialog
│   └── ui/                  # shadcn/ui primitives
└── lib/                     # api.ts (single-flight refresh), firebase.ts, format.ts, types.ts
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in API_URL (e.g. http://localhost:5000) and NEXT_PUBLIC_FIREBASE_* keys

# 3. Start the dev server (make sure pavilion-server is running on port 5000)
npm run dev
```

### Environment Variables (`.env.example`)

| Variable | Description |
|---|---|
| `API_URL` | Backend Express URL used by Next.js `/api/*` rewrites (e.g. `http://localhost:5000` or your Render URL) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web SDK API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase Web app ID |

---

## Deploying to Vercel

1. Import `jubayerCodes/pavilion-client` in Vercel.
2. Add the 5 environment variables above (`API_URL` pointing to your live Render backend URL, no trailing slash).
3. Deploy — Next.js automatically builds all routes and proxies `/api/*` to Render.
4. **Important:** Add your live Vercel domain (e.g. `pavilion-client.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works in production.
