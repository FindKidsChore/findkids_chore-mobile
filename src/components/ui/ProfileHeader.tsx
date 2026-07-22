import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { Typography } from '../../constants/Typography';

export interface ProfileHeaderProps {
  name: string;
  points: number;
  onPressProfile?: () => void;
  theme?: {
    pillBg: string;
    textColor: string;
    iconColor: string;
  };
  style?: any;
}

export function ProfileHeader({
  name,
  points,
  onPressProfile,
  theme = { pillBg: '#F1F5F9', textColor: '#000', iconColor: '#000' },
  style
}: ProfileHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      <TouchableOpacity
        style={[styles.profileBtn, { backgroundColor: theme.pillBg }]}
        onPress={onPressProfile}
        disabled={!onPressProfile}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>👦🏻</Text>
        </View>
        <Text style={[styles.profileName, { color: theme.textColor }]}>{name}</Text>
        {onPressProfile && <AntDesign name="down" size={14} color={theme.iconColor} />}
      </TouchableOpacity>

      <View style={styles.coinPill}>
        <Text style={styles.coinText}>{points}</Text>
        <Text style={styles.coinEmoji}>⭐</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingRight: 16,
    borderRadius: 30,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 18,
  },
  profileName: {
    ...Typography.bodyMedium,
    fontFamily: 'Roboto_700Bold',
    fontWeight: 'bold',
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  coinText: {
    ...Typography.bodyMedium,
    color: '#F59E0B',
    fontWeight: 'bold',
  },
  coinEmoji: {
    fontSize: 16,
  },
});
