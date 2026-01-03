-- Create cobuyer_invitations table
CREATE TABLE public.cobuyer_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  inviter_user_id TEXT NOT NULL,
  inviter_name TEXT,
  inviter_email TEXT,
  invitee_email TEXT NOT NULL,
  message TEXT,
  invitation_token TEXT NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '48 hours'),
  accepted_by TEXT,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create trigger to validate status values
CREATE OR REPLACE FUNCTION public.validate_cobuyer_invitation_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status NOT IN ('pending', 'accepted', 'declined', 'expired', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid status: %', NEW.status;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_cobuyer_invitation_status_trigger
BEFORE INSERT OR UPDATE ON public.cobuyer_invitations
FOR EACH ROW EXECUTE FUNCTION public.validate_cobuyer_invitation_status();

-- Enable RLS
ALTER TABLE public.cobuyer_invitations ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check workspace ownership
CREATE OR REPLACE FUNCTION public.is_workspace_owner(p_workspace_id UUID, p_user_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = p_workspace_id
      AND user_id = p_user_id
      AND role = 'owner'
  )
$$;

-- Create security definer function to get user email
CREATE OR REPLACE FUNCTION public.get_user_email(p_user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email FROM auth.users WHERE id = p_user_id
$$;

-- RLS Policies

-- Users can view invitations they sent
CREATE POLICY "Users can view their sent invitations"
  ON public.cobuyer_invitations FOR SELECT
  USING (inviter_user_id = auth.uid()::text);

-- Users can view invitations sent to their email
CREATE POLICY "Users can view invitations to their email"
  ON public.cobuyer_invitations FOR SELECT
  USING (invitee_email = public.get_user_email(auth.uid()));

-- Workspace owners can create invitations
CREATE POLICY "Workspace owners can create invitations"
  ON public.cobuyer_invitations FOR INSERT
  WITH CHECK (
    inviter_user_id = auth.uid()::text 
    AND public.is_workspace_owner(workspace_id, auth.uid()::text)
  );

-- Inviters can cancel their pending invitations
CREATE POLICY "Inviters can cancel pending invitations"
  ON public.cobuyer_invitations FOR UPDATE
  USING (
    inviter_user_id = auth.uid()::text 
    AND status = 'pending'
  )
  WITH CHECK (
    inviter_user_id = auth.uid()::text
  );

-- Invitees can accept/decline invitations
CREATE POLICY "Invitees can accept or decline invitations"
  ON public.cobuyer_invitations FOR UPDATE
  USING (
    invitee_email = public.get_user_email(auth.uid()) 
    AND status = 'pending'
  )
  WITH CHECK (
    invitee_email = public.get_user_email(auth.uid())
  );

-- Workspace owners can delete invitations
CREATE POLICY "Workspace owners can delete invitations"
  ON public.cobuyer_invitations FOR DELETE
  USING (
    inviter_user_id = auth.uid()::text
    AND public.is_workspace_owner(workspace_id, auth.uid()::text)
  );

-- Create indexes for performance
CREATE INDEX idx_cobuyer_invitations_token ON public.cobuyer_invitations(invitation_token);
CREATE INDEX idx_cobuyer_invitations_email ON public.cobuyer_invitations(invitee_email);
CREATE INDEX idx_cobuyer_invitations_workspace ON public.cobuyer_invitations(workspace_id);
CREATE INDEX idx_cobuyer_invitations_status ON public.cobuyer_invitations(status);
CREATE INDEX idx_cobuyer_invitations_inviter ON public.cobuyer_invitations(inviter_user_id);