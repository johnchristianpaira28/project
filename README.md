# P-Retail Furniture — Furniture Retail and ERP System

Built with **React + Next.js App Router**, **Supabase PostgreSQL/Auth/RLS**, and **Vercel**, with source code maintained in GitHub.

## Customer experience
- Customer sign-up and sign-in
- Furniture catalogue, search and category filtering
- Shopping cart and secure database checkout
- Customer order history and order status

## Administrator workspace
- Dashboard and sales overview
- Product creation, editing and publishing
- Customer management
- Transaction and sales monitoring
- Inventory adjustments and movement history
- Reports for sales and inventory health
- User roles and account status
- Administrator profile settings

## Integrated ERP organizations
- **Furniture Manufacturing** — suppliers, materials, purchasing, production work orders and quality checks
- **Furniture Retail & Sales** — products, customers, checkout, orders and inventory
- **Furniture Delivery & Logistics** — deliveries, drivers, vehicles, dispatch status and event history
- **Company Owner / Super Admin** — cross-organization overview

## Main routes
- `/auth/login` — shared admin/customer sign-in
- `/auth/sign-up` — customer registration
- `/retail` — customer storefront
- `/orders` — customer order history
- `/admin` — administrator dashboard
- `/admin/products`, `/admin/customers`, `/admin/sales`, `/admin/inventory`, `/admin/reports`, `/admin/users`, `/admin/settings` — admin modules
- `/erp`, `/manufacturing`, `/logistics` — ERP modules

## Setup and access
1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy anon key) in Vercel. For authorized admin registration, also set the server-only `SUPABASE_SERVICE_ROLE_KEY` and a strong private `ADMIN_REGISTRATION_CODE` in Vercel Environment Variables. Never prefix either secret with `NEXT_PUBLIC_`.
2. Customers register through `/auth/sign-up`. The same page offers an Admin option that requires the private `ADMIN_REGISTRATION_CODE`.
3. Register the trusted administrator account as a customer, then follow [ERP_SETUP.md](./ERP_SETUP.md) to promote that chosen account.
4. Run locally with `npm install` and `npm run dev`.

## Database / documentation
- [ERP project plan](./ERP_PROJECT_PLAN.md)
- [Account and access setup](./ERP_SETUP.md)
- Supabase migrations and seed data are in `supabase/migrations`.

## Security
RLS is enabled on the exposed operational tables. Customer sign-up always gives the customer role by default. Administrator access is assigned explicitly by a trusted administrator through the Supabase database. Never commit or expose a Supabase service-role key.
