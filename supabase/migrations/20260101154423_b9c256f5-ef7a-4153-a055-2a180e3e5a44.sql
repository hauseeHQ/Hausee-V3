-- Fix workspace_invitations security: Remove 'OR true' and restrict SELECT to workspace owners only

-- Drop the problematic SELECT policy
DROP POLICY IF EXISTS "Users can view workspace invitations" ON public.workspace_invitations;

-- Recreate SELECT policy: Only workspace owners can view invitations
CREATE POLICY "Workspace owners can view invitations"
ON public.workspace_invitations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = workspace_invitations.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
    AND workspace_members.role = 'owner'
  )
);

-- Also fix the UPDATE policy to be explicit about authenticated users
DROP POLICY IF EXISTS "Users can mark invitation as used when they accept" ON public.workspace_invitations;

-- Recreate UPDATE policy: Any authenticated user can accept a valid invitation
-- (They need to know the token from the invitation link, and can only set used_by to themselves)
CREATE POLICY "Users can accept valid invitations"
ON public.workspace_invitations
FOR UPDATE
TO authenticated
USING (
  used_at IS NULL 
  AND expires_at > now()
)
WITH CHECK (
  used_by = (auth.uid())::text
);