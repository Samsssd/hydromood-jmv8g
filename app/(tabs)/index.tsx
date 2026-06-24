import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddWaterButton } from '@/components/AddWaterButton';
import { DailyProgress } from '@/components/DailyProgress';
import { Text } from '@/components/Text';
import { WaterHistoryList } from '@/components/WaterHistoryList';
import { useWaterStore } from '@/store/useWaterStore';

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit';
  if (h < 18) return 'Bonjour';
  return 'Bonsoir';
}

function fullDate(): string {
  const d = new Date();
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export default function HomeScreen() {
  const fetchEntries = useWaterStore((s) => s.fetchEntries);

  // Trigger the 7-day fetch on mount; the shell (skeletons / hero) paints first.
  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  return (
    <SafeAreaView className="flex-1 bg-sky-50" edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 }}>
        {/* Header */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-xs font-sans-semibold uppercase tracking-widest text-sky-500">
              {greeting()}
            </Text>
            <Text className="mt-1.5 font-sans-black text-[32px] leading-[34px] text-neutral-800">
              Hydratation
            </Text>
            <Text className="mt-1 text-sm capitalize text-neutral-400">{fullDate()}</Text>
          </View>
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl bg-white"
            style={{
              shadowColor: '#0EA5E9',
              shadowOpacity: 0.1,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 5 },
              elevation: 2,
            }}>
            <Ionicons name="water" size={24} color="#0EA5E9" />
          </View>
        </View>

        <View className="mt-6">
          <DailyProgress />
        </View>
        <View className="mt-4">
          <AddWaterButton />
        </View>
        <View className="mt-7">
          <WaterHistoryList />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
