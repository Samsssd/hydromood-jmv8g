import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Text } from '@/components/Text';
import { DAILY_GOAL_ML, selectTotalWaterToday, useWaterStore } from '@/store/useWaterStore';

const VESSEL_HEIGHT = 168;
const VESSEL_WIDTH = 92;

/**
 * Hero card: today's hydration against the daily goal, with an animated
 * "filling glass" vessel that rises as the user logs water. Reactive to the
 * zustand store, so it updates the instant a new entry is added.
 */
export function DailyProgress() {
  const entries = useWaterStore((s) => s.entries);
  const total = selectTotalWaterToday(entries);
  const goal = DAILY_GOAL_ML;

  const pct = Math.min(100, Math.round((total / goal) * 100));
  const remaining = Math.max(0, goal - total);
  const glasses = Math.round(total / 250);
  const done = remaining === 0;

  const fillAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const target = Math.min(1, total / goal);
    Animated.timing(fillAnim, {
      toValue: target,
      duration: 750,
      useNativeDriver: false,
    }).start();
  }, [total, goal, fillAnim]);

  const fillHeight = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, VESSEL_HEIGHT],
  });

  return (
    <View
      className="rounded-[28px] bg-white p-5"
      style={{
        shadowColor: '#0EA5E9',
        shadowOpacity: 0.1,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      }}>
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="h-2 w-2 rounded-full bg-sky-500" />
          <Text className="text-sm font-sans-semibold uppercase tracking-wide text-sky-500">
            Aujourd'hui
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="water" size={15} color="#0EA5E9" />
          <Text className="text-sm font-sans-semibold text-neutral-400">
            {glasses} {glasses > 1 ? 'verres' : 'verre'}
          </Text>
        </View>
      </View>

      <View className="mt-5 flex-row items-stretch justify-between">
        <View className="flex-1 justify-center pr-4">
          <View className="flex-row items-end">
            <Text
              className="font-sans-black text-sky-600"
              style={{ fontSize: 46, lineHeight: 48 }}>
              {total}
            </Text>
            <Text className="mb-1.5 ml-1.5 font-sans-semibold text-neutral-400">ml</Text>
          </View>
          <Text className="mt-1.5 text-sm text-neutral-500">
            sur {goal} ml · {pct}%
          </Text>
          <View
            className="mt-3.5 flex-row items-center gap-1.5 self-start rounded-full px-2.5 py-1.5"
            style={{ backgroundColor: done ? '#ECFDF5' : '#F1F5F9' }}>
            <Ionicons
              name={done ? 'checkmark-circle' : 'time-outline'}
              size={14}
              color={done ? '#10B981' : '#94A3B8'}
            />
            <Text
              className="text-xs font-sans-semibold"
              style={{ color: done ? '#10B981' : '#94A3B8' }}>
              {done ? 'Objectif atteint !' : `Plus que ${remaining} ml`}
            </Text>
          </View>
        </View>

        {/* Fillable glass vessel */}
        <View className="items-center">
          <View
            style={{
              height: VESSEL_HEIGHT,
              width: VESSEL_WIDTH,
              borderRadius: 26,
              borderWidth: 3,
              borderColor: '#E0F2FE',
              backgroundColor: '#F8FAFC',
              overflow: 'hidden',
            }}>
            <Animated.View
              style={{ height: fillHeight }}
              className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-sky-500">
              <View className="absolute left-0 right-0 top-0 h-1.5 rounded-full bg-sky-300/70" />
            </Animated.View>
            {/* glass shine */}
            <View className="absolute left-2.5 top-4 bottom-4 w-2 rounded-full bg-white/35" />
          </View>
          <Text className="mt-2 text-[11px] font-sans-medium text-neutral-400">2 L</Text>
        </View>
      </View>
    </View>
  );
}
