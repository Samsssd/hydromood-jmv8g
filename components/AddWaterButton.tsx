import { useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Text } from '@/components/Text';
import { MOOD_META } from '@/lib/mood';
import { MOODS, type Mood } from '@/lib/schemas/waterEntry';
import { useWaterStore } from '@/store/useWaterStore';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const GLASS_ML = 250;

/**
 * The primary action surface: pick a mood (Heureux / Fatigué / Stressé) then
 * log a glass of water (250 ml). A spring-scaled, vivid blue CTA makes the
 * tap feel satisfying; the selected mood is carried into the entry.
 */
export function AddWaterButton() {
  const addEntry = useWaterStore((s) => s.addEntry);
  const [mood, setMood] = useState<Mood>('Heureux');
  const [adding, setAdding] = useState(false);

  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addEntry(GLASS_ML, mood);
    } finally {
      setAdding(false);
    }
  };

  return (
    <View
      className="rounded-[28px] bg-white p-5"
      style={{
        shadowColor: '#0EA5E9',
        shadowOpacity: 0.08,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
      }}>
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-sans-semibold uppercase tracking-wide text-neutral-400">
          Mon humeur
        </Text>
        <Ionicons name="color-palette-outline" size={16} color="#CBD5E1" />
      </View>

      <View className="mt-3 flex-row gap-2">
        {MOODS.map((m) => {
          const mm = MOOD_META[m];
          const selected = m === mood;
          return (
            <Pressable
              key={m}
              onPress={() => setMood(m)}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl py-3"
              style={({ pressed }) => [
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
                selected
                  ? { backgroundColor: mm.color }
                  : { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: mm.color },
              ]}>
              <Ionicons name={mm.icon} size={16} color={selected ? '#FFFFFF' : mm.color} />
              <Text
                className="text-sm font-sans-semibold"
                style={{ color: selected ? '#FFFFFF' : mm.color }}>
                {mm.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <AnimatedPressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handleAdd}
        disabled={adding}
        style={{ transform: [{ scale }], marginTop: 16 }}>
        <View className="flex-row items-center justify-center gap-3 rounded-2xl bg-sky-500 py-4">
          {adding ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Ionicons name="water" size={22} color="#FFFFFF" />
          )}
          <Text className="text-base font-sans-bold text-white">J'ai bu un verre</Text>
          <View className="ml-1 rounded-full bg-white/20 px-2.5 py-1">
            <Text className="text-xs font-sans-semibold text-white">+{GLASS_ML} ml</Text>
          </View>
        </View>
      </AnimatedPressable>
    </View>
  );
}
