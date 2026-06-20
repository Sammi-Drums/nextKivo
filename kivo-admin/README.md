# Kivo Rides — Admin Dashboard

Next.js 14 (App Router) admin panel for the Kivo Rides ride-hailing platform.

## Quick start

```bash
npm install
cp .env.example .env.local       # fill in Supabase keys
npm run dev                       # http://localhost:3000
```

## Tech stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 App Router | File-based routing, server components, middleware |
| Language | JavaScript with JSDoc | Speed of development, light type hints |
| Styling | Tailwind CSS | Component-scoped, your design tokens ported as theme |
| Charts | Recharts | Data-driven, no manual Canvas |
| Icons | `@tabler/icons-react` | Same icon set as the original HTML |
| Backend | Supabase (PostgreSQL) | Per the database spec |

## Folder structure

```
src/
├── app/
│   ├── login/                ← Public auth page
│   ├── (dashboard)/          ← Protected route group
│   │   ├── layout.js         ← Sidebar + Topbar wrapper
│   │   ├── page.js           ← Dashboard
│   │   ├── trips/
│   │   ├── users/
│   │   ├── drivers/
│   │   ├── revenue/
│   │   ├── transactions/
│   │   ├── payouts/
│   │   ├── zones/
│   │   ├── promos/
│   │   └── settings/
│   ├── globals.css
│   └── layout.js             ← Root layout
├── components/
│   ├── layout/               ← Sidebar, Topbar, PageHeader
│   ├── ui/                   ← Button, Modal, Badge, StatCard, DataTable, etc.
│   ├── charts/               ← RevenueChart, DriverMap
│   └── modals/               ← AddDriverModal, TripDetailModal
├── lib/
│   ├── supabase/             ← Browser + server clients
│   ├── api/                  ← Typed query functions (trips, drivers, etc.)
│   └── utils/                ← formatFCFA, formatDate
├── hooks/                    ← useSidebar
└── data/                     ← MOCK data (delete when Supabase is wired)
```

## How to wire the backend

Every page currently imports mock data from `@/data/mock.js`. Each API
function in `src/lib/api/` returns those mocks today. To go live:

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
2. Run the SQL from `kivo_rides_schema.sql` in your Supabase project.
3. Open each file in `src/lib/api/` and replace mock imports with Supabase queries:

```js
// Before
import { MOCK_TRIPS } from '@/data/mock';
export async function getTrips() { return MOCK_TRIPS; }

// After
import { createClient } from '@/lib/supabase/server';
export async function getTrips({ status } = {}) {
  const supabase = createClient();
  let q = supabase.from('trips').select('*, passenger:passengers(*), driver:drivers(*)');
  if (status && status !== 'all') q = q.eq('trip_status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}
```

4. Page files don't change at all — they just call `await getTrips()`.

## Design tokens

All colors live in `tailwind.config.js` under `theme.extend.colors`. The
original CSS variables (`--bg`, `--pr`, `--s1`, etc.) are mapped to
Tailwind utilities:

| Original | Tailwind |
|---|---|
| `var(--bg)` | `bg-bg` |
| `var(--s1)` | `bg-s1`, `border-s1` |
| `var(--pr)` | `bg-primary`, `text-primary` |
| `var(--prf)` | `bg-primary-faint` |
| `var(--tx)` | `text-tx` |
| `var(--t2)` | `text-t2` |
| `var(--br)` | `border-br` |

## Fonts

- **Plus Jakarta Sans** — headings, brand, page titles
- **Inter** — body, nav, buttons, forms

Loaded from Google Fonts in `app/layout.js`.

## Sidebar behavior

Fully fixed from the original HTML:

- Desktop: visible by default, hamburger toggles full slide in/out.
- Mobile (< 1024px): hidden by default, hamburger opens it as an overlay.
- Resize between breakpoints automatically resets state.
- Body scroll locked when mobile sidebar is open.
- Backdrop click closes sidebar.
- Escape key closes sidebar (and any open modal).
- Active route is highlighted via `usePathname()`.

## Pages

All 10 admin pages are scaffolded. Each follows the same pattern:
`PageHeader`, optional `FilterChips`, then a `card` containing a
`DataTable` or other content.

## Modals

Modal logic is centralized in `components/ui/Modal.js`. All modal
state (open/close) is local to the page that uses it via `useState`.
No global modal manager — keeps things simple.
