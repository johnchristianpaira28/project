# P-Retail Furniture Furniture ERP — Project Plan

## System overview
Build an integrated furniture enterprise resource planning system using GitHub, React/Next.js (App Router), Supabase PostgreSQL/Auth/RLS, and Vercel deployment.

## Organization structure
1. **Furniture Manufacturing** — raw-materials inventory, suppliers, purchasing, production planning, work orders, material usage, quality control, finished goods.
2. **Furniture Retail / Sales** — furniture catalog and categories, customer accounts, product details, cart, checkout/payment records, orders, sales history, and retail inventory.
3. **Furniture Delivery / Logistics** — delivery scheduling, drivers, vehicles, order assignment, dispatch, delivery status and event history.

## Company Owner / Super Administrator
A single cross-organization executive dashboard monitors revenue and sales, furniture produced, inventory, pending customer orders, completed/pending deliveries, and the performance of manufacturing, retail, and logistics. The owner manages organization memberships and roles.

## Access roles
Each organization uses scoped membership roles: owner, super_admin, manager, staff, viewer. The company-owner membership provides cross-organization oversight. Access is enforced in Supabase with Row Level Security, not just hidden UI.

## Data/reporting requirements
The operational PostgreSQL database supports an ERD and DFD. Reporting/analytics deliverables include Snowflake schema and Galaxy schema (multiple fact tables sharing dimensions).

## Existing retail seed products
Oak Dining Table, Linen Sofa 3-Seater, Walnut Bookshelf, Rattan Armchair, Bamboo Coffee Table, Velvet Accent Chair.

## Delivery phases
- Phase 1: database foundation, organization membership, RLS, executive/department dashboards.
- Phase 2: manufacturing workflows (suppliers, materials, purchasing, production, quality).
- Phase 3: logistics workflows (drivers, vehicles, scheduling, dispatch, delivery history).
- Phase 4: integration, reports, analytics schemas, test coverage, and final deployment verification.

## Current status
Retail storefront and secure checkout already exist. ERP tables for manufacturing, quality, and logistics have been added to Supabase. UI workflows and owner membership setup remain in progress.
