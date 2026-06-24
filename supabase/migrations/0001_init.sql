-- Water & mood tracking — initial schema.
-- Table name is prefixed with the app id (EXPO_PUBLIC_APP_ID) because a single
-- shared Supabase database is used by many apps.

CREATE TABLE IF NOT EXISTS public.app_74853e_water_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount_ml integer NOT NULL DEFAULT 250,
  mood text NOT NULL CHECK (mood IN ('Heureux', 'Fatigué', 'Stressé')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Allow the anon + authenticated roles to use the table from the device.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_74853e_water_entries TO anon, authenticated;

-- Row Level Security: permissive policy (single-user tracking app).
ALTER TABLE public.app_74853e_water_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "app_74853e_water_entries_all" ON public.app_74853e_water_entries;
CREATE POLICY "app_74853e_water_entries_all" ON public.app_74853e_water_entries
  FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);
