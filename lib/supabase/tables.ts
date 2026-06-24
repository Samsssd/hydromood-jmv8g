/**
 * Single source of truth for every Supabase table name used in the app.
 * Table names are prefixed with the app id (EXPO_PUBLIC_APP_ID) because one
 * shared database serves many apps.
 */
export const TABLES = {
  water_entries: 'app_74853e_water_entries',
} as const;

/** A water-entry row, matching the `app_74853e_water_entries` table schema. */
export interface WaterEntry {
  id: string;
  amount_ml: number;
  mood: 'Heureux' | 'Fatigué' | 'Stressé';
  created_at: string;
}
