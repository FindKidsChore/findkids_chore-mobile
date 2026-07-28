import { HapticTouchableOpacity as TouchableOpacity } from '../ui/HapticTouchableOpacity';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, DeviceEventEmitter, Image } from 'react-native';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { Typography } from '../../constants/Typography';
import { StarBalanceModal } from '../rewards/StarBalanceModal';
import { Colors } from '../../constants/Colors';
import { useStarAnimation } from '../../providers/StarAnimationProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface ProfileHeaderProps {
  name: string;
  points: number;
  imageUrl?: string;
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
  imageUrl,
  onPressProfile,
  theme = { pillBg: '#F1F5F9', textColor: '#000', iconColor: '#000' },
  style
}: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();
  const [isStarBalanceVisible, setIsStarBalanceVisible] = useState(false);
  const { registerDestination } = useStarAnimation();
  const [optimisticPoints, setOptimisticPoints] = useState(points);
  const scale = useRef(new Animated.Value(1)).current;
  const pillRef = useRef<any>(null);

  const paddingTop = Math.max((insets.top || 0) + 12, 38);

  useEffect(() => {
    setOptimisticPoints(points);
  }, [points]);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('STAR_ARRIVED', (amount: number) => {
      setOptimisticPoints(prev => prev + amount);
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    });
    return () => sub.remove();
  }, [scale]);

  return (
    <View style={[{ paddingTop, paddingBottom: 12 }, styles.header, style]}>
      <TouchableOpacity
        style={styles.profileBtn}
        onPress={onPressProfile}
        disabled={!onPressProfile}
      >
        <Image
          source={{ uri: imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Bé')}&background=FEF3C7&color=F59E0B` }}
          style={styles.avatarImage}
        />
        <Text style={[styles.profileName, { color: theme.textColor }]}>{name}</Text>
        {onPressProfile && <AntDesign name="down" size={14} color={theme.iconColor} />}
      </TouchableOpacity>

      <TouchableOpacity
        ref={pillRef}
        style={styles.coinPill}
        onPress={() => setIsStarBalanceVisible(true)}
        onLayout={() => {
          const tryMeasure = (attempts = 0) => {
            pillRef.current?.measure((x: number, y: number, w: number, h: number, pageX: number, pageY: number) => {
              if (typeof pageX === 'number' && !isNaN(pageX) && pageX > 0) {
                registerDestination(pageX + w - 16, pageY + h / 2);
              } else if (attempts < 5) {
                setTimeout(() => tryMeasure(attempts + 1), 500);
              }
            });
          };
          setTimeout(() => tryMeasure(0), 500);
        }}
      >
        <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, transform: [{ scale }] }}>
          <Text style={styles.coinText}>{optimisticPoints}</Text>
          <Ionicons name="star" size={16} color={Colors.parent.secondary} />
        </Animated.View>
      </TouchableOpacity>

      <StarBalanceModal
        visible={isStarBalanceVisible}
        onClose={() => setIsStarBalanceVisible(false)}
        kidName={name}
        points={optimisticPoints}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFF',
  },
  profileName: {
    ...Typography.bodyMedium,
    fontWeight: 'bold',
    fontSize: 20,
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
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
    fontWeight: 'bold',
  },
});
