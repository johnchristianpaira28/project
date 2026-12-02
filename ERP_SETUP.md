# ERP Setup — Owner and Department Access

## 1. Make your trusted account the first super administrator
Register/sign in to the app first. In Supabase SQL Editor, replace the email below with the exact email used for your app account, then run:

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

This bootstrap step is intentionally manual so an arbitrary customer cannot become the company owner. Use a trusted account only.

## 2. Assign department staff
Replace each email and organization slug as needed:

```sql
insert into public.org_members (org_id, user_id, role)
select o.id, u.id, 'manager'
from public.organizations o
cross join auth.users u
where o.slug = 'manufacturing'
  and u.email = 'DEPARTMENT_MANAGER_EMAIL'
on conflict (org_id, user_id) do update set role = excluded.role;
```

Available organization slugs: `manufacturing`, `retail`, `logistics`, `company-owner`.
Available roles: `owner`, `super_admin`, `manager`, `staff`, `viewer`.

## 3. Open the modules
- `/erp` — Company Owner dashboard
- `/manufacturing` — manufacturing operations
- `/retail` — customer storefront and retail operations
- `/logistics` — delivery and fleet operations

## Security
Supabase Row Level Security protects the operational tables. Never add a service-role key to a `NEXT_PUBLIC_*` environment variable or commit it to GitHub.
