drop policy if exists org_members_owner_manage on public.org_members;
create policy org_members_owner_manage on public.org_members for all to authenticated using (public.is_admin()) with check (public.is_admin());
