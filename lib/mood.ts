import type { Ionicons } from '@expo/vector-icons';
import type { Mood } from '@/lib/schemas/waterEntry';

/**
 * Presentation metadata for each mood: a primary color, a soft tint for
 * backgrounds, and an @expo/vector-icons (Ionicons) glyph. Shared by the
 * mood selector, the history rows and any mood badge so the palette stays
 * consistent across the app.
 */
export interface MoodMeta {
  label: string;
  color: string;
  tint: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

export const MOOD_META: Record<Mood, MoodMeta> = {
  Heureux: { label: 'Heureux', color: '#F59E0B', tint: '#FEF3C7', icon: 'happy-outline' },
  Fatigué: { label: 'Fatigué', color: '#6366F1', tint: '#E0E7FF', icon: 'moon-outline' },
  Stressé: { label: 'Stressé', color: '#F43F5E', tint: '#FFE4E6', icon: 'flash-outline' },
};
