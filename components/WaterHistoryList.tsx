import { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Text } from '@/components/Text';
import { MOOD_META } from '@/lib/mood';
import type { WaterEntry } from '@/lib/supabase/tables';
import { useWaterStore } from '@/store/useWaterStore';

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** French day label: "Aujourd'hui" / "Hier" / "lundi 15 janvier". */
function dayHeader(d: Date): string {
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (sameDay(d, today)) return "Aujourd'hui";
  if (sameDay(d, yest)) return 'Hier';
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function timeStr(d: Date): string {
  return `${d.getHours().toString().padStart(2, '0')}:${d
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
}

interface DaySection {
  key: string;
  title: string;
  total: number;
  data: WaterEntry[];
}

/** Group flat entries (already sorted desc) into per-day sections. */
function buildSections(entries: WaterEntry[]): DaySection[] {
  const map = new Map<string, WaterEntry[]>();
  for (const e of entries) {
    const d = new Date(e.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const arr = map.get(key);
    if (arr) arr.push(e);
    else map.set(key, [e]);
  }
  const sections: DaySection[] = [];
  for (const [key, items] of map) {
    const d = new Date(items[0].created_at);
    sections.push({
      key,
      title: dayHeader(d),
      total: items.reduce((s, e) => s + e.amount_ml, 0),
      data: items,
    });
  }
  return sections;
}

/** Pulsing placeholder block for the loading state. */
function Skeleton({ className = '' }: { className?: string }) {
  const op = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.5, duration: 750, useNativeDriver: true }),
      ]),
    ).start();
  }, [op]);
  return (
    <Animated.View
      className={`rounded-lg bg-slate-200 ${className}`}
      style={{ opacity: op }}
    />
  );
}

function EntryRow({
  entry,
  isLast,
  onDelete,
}: {
  entry: WaterEntry;
  isLast: boolean;
  onDelete: (id: string) => void;
}) {
  const mm = MOOD_META[entry.mood];
  const d = new Date(entry.created_at);
  return (
    <View>
      <View className="flex-row items-center px-4 py-3.5">
        <View
          className="h-9 w-9 items-center justify-center rounded-full"
          style={{ backgroundColor: mm.tint }}>
          <Ionicons name={mm.icon} size={18} color={mm.color} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-sm font-sans-semibold text-neutral-800">{mm.label}</Text>
          <Text className="text-xs text-neutral-400">{timeStr(d)}</Text>
        </View>
        <View className="flex-row items-center gap-2.5">
          <View className="rounded-full bg-sky-50 px-2.5 py-1">
            <Text className="text-xs font-sans-bold text-sky-600">+{entry.amount_ml} ml</Text>
          </View>
          <Pressable
            hitSlop={10}
            onPress={() => onDelete(entry.id)}
            style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
            <Ionicons name="close-circle" size={18} color="#CBD5E1" />
          </Pressable>
        </View>
      </View>
      {!isLast && <View className="ml-[60px] h-px bg-neutral-100" />}
    </View>
  );
}

/**
 * Seven-day water + mood history, grouped by day with French dates.
 * Reads the zustand store directly and renders non-virtualised content so it
 * composes cleanly inside the home screen's ScrollView. Handles loading
 * (pulsing skeletons), error (with retry), empty and populated states.
 */
export function WaterHistoryList() {
  const entries = useWaterStore((s) => s.entries);
  const loading = useWaterStore((s) => s.loading);
  const error = useWaterStore((s) => s.error);
  const fetchEntries = useWaterStore((s) => s.fetchEntries);
  const deleteEntry = useWaterStore((s) => s.deleteEntry);

  const sections = buildSections(entries);

  const renderBody = () => {
    // Show data as soon as it exists (keeps it visible during background refetch).
    if (entries.length > 0) {
      return (
        <View className="gap-3">
          {sections.map((sec) => (
            <View key={sec.key}>
              <View className="mb-2 flex-row items-center justify-between px-1">
                <Text className="text-sm font-sans-bold text-neutral-700">{sec.title}</Text>
                <Text className="text-xs font-sans-semibold text-neutral-400">{sec.total} ml</Text>
              </View>
              <View
                className="overflow-hidden rounded-[22px] bg-white"
                style={{
                  shadowColor: '#0EA5E9',
                  shadowOpacity: 0.06,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 2,
                }}>
                {sec.data.map((e, i) => (
                  <EntryRow
                    key={e.id}
                    entry={e}
                    isLast={i === sec.data.length - 1}
                    onDelete={deleteEntry}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (loading) {
      return (
        <View className="gap-3">
          {[0, 1].map((s) => (
            <View key={s}>
              <View className="mb-2 flex-row items-center justify-between px-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-12" />
              </View>
              <View className="overflow-hidden rounded-[22px] bg-white">
                {[0, 1].map((r) => (
                  <View key={r} className="flex-row items-center px-4 py-3.5">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <View className="ml-3 flex-1 gap-1.5">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-3 w-14" />
                    </View>
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (error) {
      return (
        <View className="items-center rounded-[22px] bg-white px-6 py-10">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-rose-50">
            <Ionicons name="cloud-offline-outline" size={26} color="#FB7185" />
          </View>
          <Text className="mt-4 font-sans-bold text-neutral-700">Impossible de charger</Text>
          <Text className="mt-1 text-center text-sm text-neutral-400">{error}</Text>
          <Pressable
            onPress={() => fetchEntries()}
            className="mt-4 rounded-full bg-sky-500 px-5 py-2.5"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <Text className="font-sans-semibold text-white">Réessayer</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View className="items-center rounded-[22px] bg-white px-6 py-10">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-sky-50">
          <Ionicons name="water-outline" size={26} color="#7DD3FC" />
        </View>
        <Text className="mt-4 font-sans-bold text-neutral-700">Aucun historique</Text>
        <Text className="mt-1 text-center text-sm text-neutral-400">
          Vos entrées des 7 derniers jours apparaîtront ici.
        </Text>
      </View>
    );
  };

  return (
    <View>
      <View className="mb-3 flex-row items-end justify-between">
        <Text className="text-lg font-sans-bold text-neutral-800">Historique</Text>
        <Text className="text-xs font-sans-medium text-neutral-400">7 derniers jours</Text>
      </View>
      {renderBody()}
    </View>
  );
}
