-- Restore cross-organization access for active ERP administrators.
-- The application profile role remains "admin"; organization roles provide
-- the owner/super_admin permissions consumed by the ERP RLS policies.

INSERT INTO public.org_members (org_id, user_id, role)
SELECT o.id, p.id,
       CASE WHEN o.slug = 'company-owner' THEN 'owner' ELSE 'super_admin' END
FROM public.organizations AS o
CROSS JOIN public.profiles AS p
WHERE p.role = 'admin'
  AND p.is_active = true
ON CONFLICT (org_id, user_id)
DO UPDATE SET role = EXCLUDED.role;

-- Explicitly correlate membership to the organization being selected.
DROP POLICY IF EXISTS orgs_read ON public.organizations;
CREATE POLICY orgs_read
ON public.organizations
FOR SELECT
TO authenticated
USING (
  (SELECT public.is_company_owner())
  OR EXISTS (
    SELECT 1
    FROM public.org_members AS m
    WHERE m.org_id = organizations.id
      AND m.user_id = (SELECT auth.uid())
  )
);
