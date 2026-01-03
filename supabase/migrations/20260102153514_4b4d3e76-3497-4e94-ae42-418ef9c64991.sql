-- Drop existing RLS policies on cobuyer_invitations
DROP POLICY IF EXISTS "Users can view invitations to their email" ON public.cobuyer_invitations;
DROP POLICY IF EXISTS "Users can view their sent invitations" ON public.cobuyer_invitations;
DROP POLICY IF EXISTS "Invitees can accept or decline invitations" ON public.cobuyer_invitations;
DROP POLICY IF EXISTS "Inviters can cancel pending invitations" ON public.cobuyer_invitations;
DROP POLICY IF EXISTS "Workspace owners can create invitations" ON public.cobuyer_invitations;
DROP POLICY IF EXISTS "Workspace owners can delete invitations" ON public.cobuyer_invitations;

-- Recreate policies with explicit TO authenticated clause

-- SELECT: Invitees can view invitations sent to their email
CREATE POLICY "Users can view invitations to their email"
ON public.cobuyer_invitations
FOR SELECT
TO authenticated
USING (invitee_email = get_user_email(auth.uid()));

-- SELECT: Inviters can view invitations they sent
CREATE POLICY "Users can view their sent invitations"
ON public.cobuyer_invitations
FOR SELECT
TO authenticated
USING (inviter_user_id = (auth.uid())::text);

-- INSERT: Workspace owners can create invitations
CREATE POLICY "Workspace owners can create invitations"
ON public.cobuyer_invitations
FOR INSERT
TO authenticated
WITH CHECK (
  inviter_user_id = (auth.uid())::text 
  AND is_workspace_owner(workspace_id, (auth.uid())::text)
);

-- UPDATE: Invitees can accept or decline pending invitations
CREATE POLICY "Invitees can accept or decline invitations"
ON public.cobuyer_invitations
FOR UPDATE
TO authenticated
USING (invitee_email = get_user_email(auth.uid()) AND status = 'pending')
WITH CHECK (invitee_email = get_user_email(auth.uid()));

-- UPDATE: Inviters can cancel their pending invitations
CREATE POLICY "Inviters can cancel pending invitations"
ON public.cobuyer_invitations
FOR UPDATE
TO authenticated
USING (inviter_user_id = (auth.uid())::text AND status = 'pending')
WITH CHECK (inviter_user_id = (auth.uid())::text);

-- DELETE: Workspace owners can delete invitations
CREATE POLICY "Workspace owners can delete invitations"
ON public.cobuyer_invitations
FOR DELETE
TO authenticated
USING (
  inviter_user_id = (auth.uid())::text 
  AND is_workspace_owner(workspace_id, (auth.uid())::text)
);