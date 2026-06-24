import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { FONT_MEDIUM } from '@/constants/fonts';

// Single destination: Home (water tracking). The droplet tab icon and sky tint
// carry the product's hydration theme. The tab bar's default safe-area handling
// keeps it clear of the home indicator.
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#0EA5E9',
        tabBarLabelStyle: { fontFamily: FONT_MEDIUM, fontSize: 12 },
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F1F5F9',
          borderTopWidth: 1,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Ionicons name="water" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
