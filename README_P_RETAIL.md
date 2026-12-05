# P-Retail Furniture Furniture Retail Management System

Online stack: Next.js + Supabase + Vercel + GitHub.

## Features
- Customer furniture storefront, search, category filter, cart and checkout
- Supabase Auth integration (existing starter auth routes)
- Admin dashboard, product creation, inventory adjustment, recent orders
- PostgreSQL schema with RLS: profiles, categories, products, orders, order items, transactions, inventory movements
- Stock-validating checkout RPC with transactional inventory deduction
- Seeded six furniture products

## Supabase
Supabase project: `supabase-indigo-feather`
Migrations applied: `create_p_retail_core_schema`, `secure_customer_checkout`.

Set Vercel/local environment variables:
```env
NEXT_PUBLIC_SUPABASE_URL=https://vnugoqybjsenidqoejee.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```
Never commit a service-role key.

## Make your account Admin
Register and sign in first, then run in Supabase SQL Editor (replace the email):
```sql
update public.profiles set role='admin'
where id=(select id from auth.users where email='YOUR_LOGIN_EMAIL');
```
New accounts default to customer; only trusted accounts should be promoted.

## Local development
```bash
npm install
npm run dev
```
Open `http://localhost:3000/retail`.

## Seeded products
Oak Dining Table ₱18,500 (14); Linen Sofa 3-Seater ₱32,000 (3); Walnut Bookshelf ₱9,800 (0); Rattan Armchair ₱6,200 (26); Bamboo Coffee Table ₱12,400 (8); Velvet Accent Chair ₱8,900 (11).

Product image URLs are blank until added in Admin. The system was added to the existing Next.js/Supabase starter repository; Vercel deployments require the environment variables above.
