import { create } from 'zustand';
import { z } from 'zod';

import { supabase } from '@/lib/supabase/client';
import { TABLES, type WaterEntry } from '@/lib/supabase/tables';
import {
  waterEntryInsertSchema,
  waterEntryRowSchema,
  type Mood,
} from '@/lib/schemas/waterEntry';

/** Daily hydration goal in millilitres. */
export const DAILY_GOAL_ML = 2000;

interface WaterState {
  entries: WaterEntry[];
  loading: boolean;
  error: string | null;
  fetchEntries: () => Promise<void>;
  addEntry: (amount_ml: number, mood: Mood) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
}

export const useWaterStore = create<WaterState>((set, get) => ({
  entries: [],
  // Start in loading so the first paint shows skeletons (fetch runs on mount).
  loading: true,
  error: null,

  fetchEntries: async () => {
    set({ loading: true, error: null });
    try {
      const since = new Date();
      since.setDate(since.getDate() - 7);

      const { data, error } = await supabase
        .from(TABLES.water_entries)
        .select('*')
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const result = z.array(waterEntryRowSchema).safeParse(data ?? []);
      if (!result.success) {
        throw new Error('Données invalides reçues du serveur.');
      }

      set({ entries: result.data as WaterEntry[], loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Erreur de chargement.',
        loading: false,
      });
    }
  },

  addEntry: async (amount_ml, mood) => {
    set({ error: null });
    try {
      const parsed = waterEntryInsertSchema.parse({ amount_ml, mood });
      const { error } = await supabase
        .from(TABLES.water_entries)
        .insert(parsed);
      if (error) throw error;
      await get().fetchEntries();
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Erreur lors de l'ajout.",
      });
    }
  },

  deleteEntry: async (id) => {
    set({ error: null });
    try {
      const { error } = await supabase
        .from(TABLES.water_entries)
        .delete()
        .eq('id', id);
      if (error) throw error;
      await get().fetchEntries();
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Erreur de suppression.',
      });
    }
  },
}));

/**
 * Derived selector: total millilitres consumed since the start of today.
 * Pure function over `entries` so components stay reactive.
 */
export const selectTotalWaterToday = (entries: WaterEntry[]): number => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return entries
    .filter((e) => new Date(e.created_at) >= startOfToday)
    .reduce((sum, e) => sum + e.amount_ml, 0);
};
