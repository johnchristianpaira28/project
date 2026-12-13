-- Correct organization visibility to correlate membership to the organization row.
-- The Super Admin's org_members records must be assigned to the actual
-- designated classmate account, not automatically to every profile admin.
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
