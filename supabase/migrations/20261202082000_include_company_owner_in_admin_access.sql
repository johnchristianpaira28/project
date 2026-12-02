-- Allow the explicitly assigned Company Owner / Super Admin to access existing cross-company admin-protected retail records.
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select (exists(select 1 from public.profiles where id=(select auth.uid()) and role='admin' and is_active=true) or public.is_company_owner()) $$;
