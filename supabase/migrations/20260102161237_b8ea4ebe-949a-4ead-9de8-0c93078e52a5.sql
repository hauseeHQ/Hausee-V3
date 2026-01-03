-- Fix Function Search Path Warning: Add SET search_path = public to validate_cobuyer_invitation_status
CREATE OR REPLACE FUNCTION public.validate_cobuyer_invitation_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status NOT IN ('pending', 'accepted', 'declined', 'expired', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid status: %', NEW.status;
  END IF;
  RETURN NEW;
END;
$$;

-- Add missing DELETE policy for workspace_invitations
CREATE POLICY "Workspace owners can delete invitations"
ON public.workspace_invitations
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_members.workspace_id = workspace_invitations.workspace_id
      AND workspace_members.user_id = (auth.uid())::text
      AND workspace_members.role = 'owner'
  )
);