import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Typography } from '../../src/constants/Typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AntDesign } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useChoreControllerGetKidChores } from '../../src/api/chores-management/chores-management';
import { useAuthStore } from '../../src/store/useAuthStore';
import { TaskCard } from '../../src/components/ui/TaskCard';

export default function ChoresScreen() {
  const insets = useSafeAreaInsets();
  const { userId, name } = useAuthStore();
  const { data: chores, isLoading } = useChoreControllerGetKidChores(userId || '');
  
  const hour = new Date().getHours();
  
  let theme = {
    bgColors: ['#E0F2FE', '#F8FAFC'] as [string, string],
    mainBg: '#F8FAFC',
    textColor: '#000',
    emptyTextColor: '#94A3B8',
    iconColor: '#000',
    pillBg: 'rgba(255, 255, 255, 0.4)',
    moonEmoji: '🌙',
    sleepEmoji: '😴',
  };

  if (hour >= 6 && hour < 12) {
    // Sáng (Morning)
    theme.bgColors = ['#E0F2FE', '#F8FAFC'];
    theme.mainBg = '#F8FAFC';
    theme.moonEmoji = '☀️';
    theme.sleepEmoji = '😎';
  } else if (hour >= 12 && hour < 18) {
    // Chiều (Afternoon)
    theme.bgColors = ['#FED7AA', '#FFF7ED'];
    theme.mainBg = '#FFF7ED';
    theme.moonEmoji = '🌇';
    theme.sleepEmoji = '☁️';
  } else {
    // Tối & Đêm (Evening/Night)
    theme.bgColors = ['#312E81', '#0F172A'];
    theme.mainBg = '#0F172A';
    theme.textColor = '#F8FAFC';
    theme.emptyTextColor = '#64748B';
    theme.iconColor = '#F8FAFC';
    theme.pillBg = 'rgba(255, 255, 255, 0.15)';
    theme.moonEmoji = '🌙';
    theme.sleepEmoji = '😴';
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.mainBg }]}>
      {/* Cloud Background Simulation */}
      <LinearGradient
        colors={theme.bgColors}
        style={[styles.background, { height: insets.top + 200 }]}
      />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <TouchableOpacity style={[styles.profileBtn, { backgroundColor: theme.pillBg }]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👦🏻</Text>
          </View>
          <Text style={[styles.profileName, { color: theme.textColor }]}>{name || 'Bé'}</Text>
          <AntDesign name="down" size={16} color={theme.iconColor} />
        </TouchableOpacity>

        <View style={styles.coinPill}>
          <Text style={styles.coinText}>0</Text>
          <Text style={styles.coinEmoji}>⭐</Text>
        </View>
      </View>

      {/* Title */}
      <View style={styles.titleContainer}>
        <Text style={[styles.largeTitle, { color: theme.textColor }]}>Nhiệm Vụ Hôm Nay</Text>
      </View>

      {/* Main Content */}
      {isLoading ? (
        <View style={[styles.emptyState, { paddingTop: 40 }]}>
          <ActivityIndicator size="large" color={theme.textColor} />
        </View>
      ) : chores && chores.length > 0 ? (
        <ScrollView style={{ flex: 1, paddingHorizontal: 24, marginTop: 24 }} contentContainerStyle={{ gap: 16 }}>
          {chores.map((chore) => (
            <TaskCard
              key={chore.id}
              title={chore.title}
              assignee={name || 'Bé'}
              points={chore.starsReward}
              status={chore.status.toLowerCase() === 'completed' || chore.status.toLowerCase() === 'approved' ? 'approved' : 'pending'}
            />
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.moonGraphic}>
            <LottieView
              source={{ uri: 'https://assets9.lottiefiles.com/packages/lf20_QpolL2.json' }}
              autoPlay
              loop
              style={{ width: 180, height: 180 }}
            />
          </View>
          <Text style={[styles.emptyText, { color: theme.emptyTextColor }]}>Ngày không có nhiệm vụ</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFC' 
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 16,
    zIndex: 1,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingRight: 12,
    borderRadius: 24,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarEmoji: {
    fontSize: 26,
  },
  profileName: {
    ...Typography.h3,
    color: '#000',
    marginRight: 6,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  coinText: {
    ...Typography.h3,
    color: '#F59E0B',
    marginRight: 6,
  },
  coinEmoji: {
    fontSize: 20,
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginTop: 8,
    zIndex: 1,
  },
  largeTitle: {
    ...Typography.h1,
    color: '#000',
    fontSize: 34, 
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80, 
  },
  moonGraphic: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  moonEmoji: {
    fontSize: 120,
    position: 'absolute',
  },
  sleepEmoji: {
    fontSize: 40,
    position: 'absolute',
    top: -20,
    left: 10,
    transform: [{ rotate: '-15deg' }],
  },
  emptyText: {
    ...Typography.bodyLarge,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
