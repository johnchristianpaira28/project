# P Retail Co. Furniture ERP

An integrated furniture enterprise system built with **React + Next.js App Router**, **Supabase PostgreSQL/Auth/RLS**, **Vercel**, and **GitHub**.

## Organization modules
- **Company Owner / Super Admin** — cross-company dashboard for recorded revenue, customer orders, inventory, production, and delivery performance.
- **Furniture Manufacturing** — suppliers, raw materials, opening material stock, purchase orders, production work orders, and quality inspections.
- **Furniture Retail & Sales** — furniture catalog, customer authentication, cart, secure checkout, orders, transactions, and retail inventory.
- **Furniture Delivery & Logistics** — drivers, vehicles, delivery creation/scheduling, dispatch status, and delivery event history.

## Main routes
- `/erp` — company owner dashboard
- `/manufacturing` — manufacturing operations
- `/retail` — customer storefront and retail
- `/logistics` — delivery and fleet operations
- `/admin` — existing retail admin dashboard
- `/orders` — customer order history

## Setup
1. Configure the Vercel environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy anon key).
2. Register and sign in with your trusted owner account.
3. Follow [ERP_SETUP.md](./ERP_SETUP.md) to bootstrap the first Company Owner / Super Admin and assign department roles.
4. Run locally with `npm install` and `npm run dev`.

## Documentation
- [Full ERP project plan](./ERP_PROJECT_PLAN.md)
- [Owner and department setup](./ERP_SETUP.md)
- [Retail setup and seeded products](./README_P_RETAIL.md)

## Security
The database uses Row Level Security for organization membership and operations. Never expose or commit a Supabase service-role key. Admin bootstrap is intentionally manual and must be performed for a trusted account only.
