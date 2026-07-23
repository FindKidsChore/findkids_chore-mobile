import { HapticTouchableOpacity as TouchableOpacity } from '../../../src/components/ui/HapticTouchableOpacity';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, DeviceEventEmitter, Image } from 'react-native';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { Typography, FontFamily } from '../../constants/Typography';
import { StarBalanceModal } from './StarBalanceModal';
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
  const [isStarBalanceVisible, setIsStarBalanceVisible] = useState(false);
  const { registerDestination } = useStarAnimation();
  const [optimisticPoints, setOptimisticPoints] = useState(points);
  const scale = useRef(new Animated.Value(1)).current;
  const pillRef = useRef<any>(null);
  const insets = useSafeAreaInsets();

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
    <View style={[styles.header, { paddingTop: 24 }, style]}>
      <TouchableOpacity
        style={styles.profileBtn}
        onPress={onPressProfile}
        disabled={!onPressProfile}
      >
        <Image
          source={{ uri: imageUrl || 'https://ui-avatars.com/api/?name=B%C3%A9+Bo&background=E2E8F0&color=333333' }}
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
          console.log('ProfileHeader onLayout triggered');
          const tryMeasure = (attempts = 0) => {
            pillRef.current?.measure((x: number, y: number, w: number, h: number, pageX: number, pageY: number) => {
              console.log('ProfileHeader pillRef measured:', { x, y, w, h, pageX, pageY });
              if (typeof pageX === 'number' && !isNaN(pageX) && pageX > 0) {
                // Register near the star icon which is at the right of the pill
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
          <Ionicons name="star" size={16} color={Colors.parent.warning} />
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
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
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
    color: '#F59E0B',
    fontWeight: 'bold',
  },
});
