// app/(tabs)/_layout.tsx
import Ionicons from '@expo/vector-icons/Ionicons'; // Или другой набор иконок
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
// Убрали импорт IconSymbol

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0A0E17' }}>
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: '#48C9FF',
            tabBarInactiveTintColor: '#A0A0C0',
            tabBarStyle: {
              backgroundColor: '#0A0E17',
              borderTopColor: 'rgba(72, 201, 255, 0.1)',
              borderTopWidth: 1,
              height: 60 + (Platform.OS === 'ios' ? insets.bottom : 0),
              paddingBottom: Platform.OS === 'ios' ? insets.bottom : 8,
              paddingTop: 2,
              paddingHorizontal: 16,
            },
            headerShown: false,
            tabBarButton: HapticTab,
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '500',
              marginTop: 4,
            },
            tabBarItemStyle: {
              paddingHorizontal: 4,
            },
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Миссия',
              tabBarIcon: ({ color }) => <Ionicons name="rocket" size={24} color={color} />,
            }}
          />
          <Tabs.Screen
            name="discoveries"
            options={{
              title: 'Открытия',
              tabBarIcon: ({ color }) => <Ionicons name="globe" size={24} color={color} />,
            }}
          />
          <Tabs.Screen
            name="technology"
            options={{
              title: 'Технологии',
              tabBarIcon: ({ color }) => <Ionicons name="hardware-chip" size={24} color={color} />,
            }}
          />
          <Tabs.Screen
            name="golden_record"
            options={{
              title: 'Золотой диск',
              tabBarIcon: ({ color }) => <Ionicons name="disc" size={24} color={color} />,
            }}
          />
          <Tabs.Screen
            name="interstellar_border"
            options={{
              title: 'За гранью',
              tabBarIcon: ({ color }) => <Ionicons name="star" size={24} color={color} />,
            }}
          />
          <Tabs.Screen
            name="experiment"
            options={{
              title: 'Эксперимент',
              tabBarIcon: ({ color }) => <Ionicons name="flask" size={24} color={color} />,
            }}
          />
        </Tabs>
      </View>
    </SafeAreaView>
  );
}