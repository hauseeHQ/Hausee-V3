-- Fix 1: Change SECURITY DEFINER functions to SECURITY INVOKER
-- This ensures the functions respect the caller's RLS policies

CREATE OR REPLACE FUNCTION public.get_evaluation_summary(p_home_id uuid)
RETURNS TABLE(
  evaluation_id uuid, 
  completion_percentage integer, 
  overall_rating numeric, 
  status text, 
  photo_count bigint, 
  voice_note_count bigint, 
  last_updated timestamp with time zone
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    he.id,
    he.completion_percentage,
    he.overall_rating,
    he.evaluation_status,
    COUNT(DISTINCT ep.id) as photo_count,
    COUNT(DISTINCT evn.id) as voice_note_count,
    he.updated_at
  FROM home_evaluations he
  LEFT JOIN evaluation_photos ep ON ep.evaluation_id = he.id
  LEFT JOIN evaluation_voice_notes evn ON evn.evaluation_id = he.id
  WHERE he.home_id = p_home_id
  GROUP BY he.id, he.completion_percentage, he.overall_rating, 
           he.evaluation_status, he.updated_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_inspection_summary(p_home_id uuid)
RETURNS TABLE(
  inspection_id uuid, 
  total_items integer, 
  good_count integer, 
  fix_count integer, 
  replace_count integer, 
  overall_progress integer, 
  last_updated timestamp with time zone
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hi.id,
    (hi.overall_progress->>'total')::INTEGER,
    (hi.overall_progress->>'goodCount')::INTEGER,
    (hi.overall_progress->>'fixCount')::INTEGER,
    (hi.overall_progress->>'replaceCount')::INTEGER,
    (hi.overall_progress->>'percentage')::INTEGER,
    hi.updated_at
  FROM home_inspections hi
  WHERE hi.home_id = p_home_id;
END;
$$;

-- Fix 2: Make storage buckets private and update policies

-- Make buckets private
UPDATE storage.buckets SET public = false WHERE id = 'evaluation-photos';
UPDATE storage.buckets SET public = false WHERE id = 'evaluation-voice-notes';

-- Drop existing public read policies
DROP POLICY IF EXISTS "Public read access for evaluation photos" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for evaluation voice notes" ON storage.objects;

-- Create authenticated user read policies for evaluation-photos
CREATE POLICY "Users can read own evaluation photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'evaluation-photos' AND
    (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Create workspace-based read policy for evaluation-photos
CREATE POLICY "Workspace members can read evaluation photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'evaluation-photos' AND
    EXISTS (
      SELECT 1 FROM home_evaluations he
      JOIN workspace_members wm ON wm.workspace_id = he.workspace_id
      WHERE (storage.foldername(name))[2]::uuid = he.id
      AND wm.user_id = (auth.uid())::text
    )
  );

-- Create authenticated user read policies for evaluation-voice-notes
CREATE POLICY "Users can read own evaluation voice notes"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'evaluation-voice-notes' AND
    (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Create workspace-based read policy for evaluation-voice-notes
CREATE POLICY "Workspace members can read evaluation voice notes"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'evaluation-voice-notes' AND
    EXISTS (
      SELECT 1 FROM home_evaluations he
      JOIN workspace_members wm ON wm.workspace_id = he.workspace_id
      WHERE (storage.foldername(name))[2]::uuid = he.id
      AND wm.user_id = (auth.uid())::text
    )
  );

-- Fix 3: Replace permissive guide_progress DELETE policy
DROP POLICY IF EXISTS "Allow all users to delete guide progress" ON guide_progress;

CREATE POLICY "Users can delete guide progress in their workspaces"
  ON guide_progress
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = guide_progress.workspace_id
      AND workspace_members.user_id = (auth.jwt()->>'sub')
    )
  );