import { z } from 'zod';

/** The three allowed mood values, matching the DB CHECK constraint. */
export const moodEnum = z.enum(['Heureux', 'Fatigué', 'Stressé']);
export type Mood = z.infer<typeof moodEnum>;

/** Ordered list of moods for selectors / dropdowns. */
export const MOODS: Mood[] = ['Heureux', 'Fatigué', 'Stressé'];

/** Schema for validating a new entry before insert. */
export const waterEntryInsertSchema = z.object({
  amount_ml: z.number().int().positive().default(250),
  mood: moodEnum,
});

export type WaterEntryInsert = z.infer<typeof waterEntryInsertSchema>;

/** Schema for validating a row read back from the database. */
export const waterEntryRowSchema = z.object({
  id: z.string().uuid(),
  amount_ml: z.coerce.number().int(),
  mood: moodEnum,
  created_at: z.string(),
});
