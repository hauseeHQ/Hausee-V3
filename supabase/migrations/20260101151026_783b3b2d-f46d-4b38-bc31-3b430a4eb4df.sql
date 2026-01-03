-- Fix Function Search Path Mutable warnings for remaining functions

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = NOW();
  IF TG_OP = 'UPDATE' THEN
    NEW.last_modified_by = auth.uid()::text;
  ELSIF TG_OP = 'INSERT' THEN
    NEW.created_by = COALESCE(NEW.created_by, auth.uid()::text);
    NEW.last_modified_by = auth.uid()::text;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.calculate_evaluation_completion(ratings_json jsonb)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $function$
DECLARE
  total_items integer := 0;
  rated_items integer := 0;
  category_key text;
  item_key text;
  category_obj jsonb;
  item_value jsonb;
BEGIN
  -- Iterate through all categories in the ratings JSON
  FOR category_key, category_obj IN SELECT * FROM jsonb_each(ratings_json)
  LOOP
    -- Iterate through all items in each category
    FOR item_key, item_value IN SELECT * FROM jsonb_each(category_obj)
    LOOP
      total_items := total_items + 1;
      -- Check if item has a rating (not null and not empty string)
      IF item_value IS NOT NULL AND item_value::text != '""' AND item_value::text != 'null' THEN
        rated_items := rated_items + 1;
      END IF;
    END LOOP;
  END LOOP;

  -- Return percentage (avoid division by zero)
  IF total_items = 0 THEN
    RETURN 0;
  ELSE
    RETURN ROUND((rated_items::numeric / total_items::numeric) * 100);
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.calculate_overall_rating(ratings_json jsonb)
RETURNS numeric
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $function$
DECLARE
  total_rating numeric := 0;
  rating_count integer := 0;
  category_obj jsonb;
  item_value text;
  numeric_rating numeric;
BEGIN
  -- Iterate through all categories and items
  FOR category_obj IN SELECT jsonb_array_elements(jsonb_path_query_array(ratings_json, '$.*'))
  LOOP
    FOR item_value IN SELECT jsonb_array_elements_text(jsonb_path_query_array(category_obj, '$.*'))
    LOOP
      -- Try to convert rating to numeric (handles 1-5 ratings)
      BEGIN
        numeric_rating := item_value::numeric;
        IF numeric_rating >= 1 AND numeric_rating <= 5 THEN
          total_rating := total_rating + numeric_rating;
          rating_count := rating_count + 1;
        END IF;
      EXCEPTION
        WHEN OTHERS THEN
          -- Skip non-numeric ratings (good/fair/poor, yes/no, etc.)
          CONTINUE;
      END;
    END LOOP;
  END LOOP;

  -- Return average rating (avoid division by zero)
  IF rating_count = 0 THEN
    RETURN 0;
  ELSE
    RETURN ROUND((total_rating / rating_count), 1);
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.calculate_evaluation_progress()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
DECLARE
  total_items INTEGER;
  rated_items INTEGER;
  avg_rating NUMERIC;
BEGIN
  -- Count total possible items (this is a simplified version - adjust based on your evaluation criteria)
  -- In practice, you'd count items from your evaluation categories data structure

  -- Count rated items from the ratings JSONB
  SELECT 
    jsonb_object_keys(NEW.ratings)::text
  INTO rated_items;

  -- Calculate completion percentage
  -- Note: This is a simplified calculation. You may need to adjust based on your specific requirements
  IF NEW.ratings IS NOT NULL AND jsonb_typeof(NEW.ratings) = 'object' THEN
    rated_items := (SELECT COUNT(*) FROM jsonb_object_keys(NEW.ratings));

    -- Update completion percentage (assuming 50 total items - adjust as needed)
    total_items := 50;
    NEW.completion_percentage := LEAST(100, (rated_items * 100 / total_items));

    -- Update status based on completion
    IF NEW.completion_percentage = 0 THEN
      NEW.evaluation_status := 'not_started';
    ELSIF NEW.completion_percentage = 100 THEN
      NEW.evaluation_status := 'completed';
      IF NEW.completed_at IS NULL THEN
        NEW.completed_at := NOW();
      END IF;
    ELSE
      NEW.evaluation_status := 'in_progress';
      IF NEW.started_at IS NULL THEN
        NEW.started_at := NOW();
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.sync_home_evaluation_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Update the homes table with evaluation data
  -- Prefer user_overall_rating if provided, otherwise use calculated overall_rating
  UPDATE homes
  SET
    evaluation_status = NEW.evaluation_status,
    overall_rating = COALESCE(NEW.user_overall_rating, NEW.overall_rating),
    updated_at = NOW()
  WHERE id = NEW.home_id;

  RETURN NEW;
END;
$function$;