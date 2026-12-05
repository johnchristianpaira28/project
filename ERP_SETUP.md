# P-Retail Furniture — Account and Access Setup

## Customer access
1. Open the website and choose **Create account**.
2. Enter a name, phone number, email and password.
3. Confirm the email if Supabase email confirmation is enabled.
4. Sign in. Customer accounts open the furniture store at `/retail`.
5. Customers can browse products, add items to their cart, check out and view `/orders`.

Every new registration is assigned the `customer` role automatically. The registration form does not allow a user to choose administrator access.

## First administrator setup
There are currently no accounts assigned the administrator role. Choose the email address that should own the admin account, register that account through the website, and sign in once. Then open the Supabase SQL Editor and replace `YOUR_LOGIN_EMAIL` with the exact account email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_LOGIN_EMAIL');

insert into public.org_members (org_id, user_id, role)
select o.id, u.id, 'super_admin'
from public.organizations o
cross join auth.users u
where o.slug = 'company-owner'
  and u.email = 'YOUR_LOGIN_EMAIL'
on conflict (org_id, user_id) do update set role = excluded.role;
```

After the SQL succeeds, sign out and sign in again. The account will be routed to `/admin`. The administrator can also open `/erp` for the cross-company overview.

## Admin pages
- `/admin` — dashboard with actual sales, customer and inventory summary
- `/admin/products` — add furniture, edit product details, show/hide products
- `/admin/customers` — customer directory, order count and total spend
- `/admin/sales` — orders, payment records and order status
- `/admin/inventory` — stock quantities, reorder alerts and adjustment history
- `/admin/reports` — monthly sales and inventory health
- `/admin/users` — assign Admin or Customer roles and enable/disable user accounts
- `/admin/settings` — update the admin's name, phone and address

## ERP pages
- `/erp` — Company Owner dashboard
- `/manufacturing` — suppliers, materials, purchasing, production and quality checks
- `/logistics` — delivery jobs, drivers, vehicles and dispatch status
- `/retail` — customer storefront

## Department roles
Available organization slugs: `manufacturing`, `retail`, `logistics`, `company-owner`.
Available roles: `owner`, `super_admin`, `manager`, `staff`, `viewer`.

Example: assign a department manager after that staff member registers and confirms an account:

```sql
insert into public.org_members (org_id, user_id, role)
select o.id, u.id, 'manager'
from public.organizations o
cross join auth.users u
where o.slug = 'manufacturing'
  and u.email = 'DEPARTMENT_MANAGER_EMAIL'
on conflict (org_id, user_id) do update set role = excluded.role;
```

## Security
Supabase Row Level Security protects customer orders, product administration and organization records. Do not publish a Supabase service-role key or put it in a `NEXT_PUBLIC_*` environment variable. Only a trusted person with database access should perform the first-administrator bootstrap.
