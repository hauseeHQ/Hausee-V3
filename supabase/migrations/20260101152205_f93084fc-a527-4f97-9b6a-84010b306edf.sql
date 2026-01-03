-- Fix dream_home_preferences security: Remove anonymous access, enforce workspace-scoped RLS

-- Drop all anonymous/public policies
DROP POLICY IF EXISTS "Allow anonymous delete access" ON public.dream_home_preferences;
DROP POLICY IF EXISTS "Allow anonymous insert access" ON public.dream_home_preferences;
DROP POLICY IF EXISTS "Allow anonymous read access" ON public.dream_home_preferences;
DROP POLICY IF EXISTS "Allow anonymous update access" ON public.dream_home_preferences;

-- Drop existing workspace policies (we'll recreate them consistently)
DROP POLICY IF EXISTS "Users can insert dream home in their workspaces" ON public.dream_home_preferences;
DROP POLICY IF EXISTS "Users can update dream home in their workspaces" ON public.dream_home_preferences;
DROP POLICY IF EXISTS "Users can view dream home in their workspaces" ON public.dream_home_preferences;

-- Ensure RLS is enabled
ALTER TABLE public.dream_home_preferences ENABLE ROW LEVEL SECURITY;

-- Create workspace-scoped RLS policies (members only, no public access)

-- SELECT: Only workspace members can view
CREATE POLICY "Workspace members can view dream home preferences"
ON public.dream_home_preferences
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = dream_home_preferences.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
  )
);

-- INSERT: Only workspace members can insert
CREATE POLICY "Workspace members can insert dream home preferences"
ON public.dream_home_preferences
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = dream_home_preferences.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
  )
);

-- UPDATE: Only workspace members can update
CREATE POLICY "Workspace members can update dream home preferences"
ON public.dream_home_preferences
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = dream_home_preferences.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = dream_home_preferences.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
  )
);

-- DELETE: Only workspace members can delete
CREATE POLICY "Workspace members can delete dream home preferences"
ON public.dream_home_preferences
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_members.workspace_id = dream_home_preferences.workspace_id
    AND workspace_members.user_id = (auth.uid())::text
  )
);