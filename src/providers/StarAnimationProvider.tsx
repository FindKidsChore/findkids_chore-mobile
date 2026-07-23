import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { View, StyleSheet, Animated, Easing, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '../constants/Typography';

interface StarAnimationContextType {
  registerDestination: (x: number, y: number) => void;
  animateStar: (startX: number, startY: number, amount: number, onComplete?: () => void) => void;
}

const StarAnimationContext = createContext<StarAnimationContextType | null>(null);

export const useStarAnimation = () => {
  const context = useContext(StarAnimationContext);
  if (!context) {
    throw new Error('useStarAnimation must be used within a StarAnimationProvider');
  }
  return context;
};

interface AnimationItem {
  id: string;
  startX: number;
  startY: number;
  amount: number;
  onComplete?: () => void;
}

export function StarAnimationProvider({ children }: { children: React.ReactNode }) {
  const [destination, setDestination] = useState<{ x: number; y: number } | null>(null);
  const [animations, setAnimations] = useState<AnimationItem[]>([]);

  const registerDestination = useCallback((x: number, y: number) => {
    console.log('registerDestination called with:', x, y);
    setDestination({ x, y });
  }, []);

  const animateStar = useCallback((startX: number, startY: number, amount: number, onComplete?: () => void) => {
    if (onComplete) onComplete();
  }, []);

  const removeAnimation = useCallback((id: string) => {
    setAnimations(prev => prev.filter(a => a.id !== id));
  }, []);

  return (
    <StarAnimationContext.Provider value={{ registerDestination, animateStar }}>
      {children}
      {destination && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 9999, elevation: 9999 }]} pointerEvents="none">
          {animations.map(anim => (
            <AnimatedStarItem
              key={anim.id}
              item={anim}
              destX={destination.x}
              destY={destination.y}
              onRemove={removeAnimation}
            />
          ))}
        </View>
      )}
    </StarAnimationContext.Provider>
  );
}

function AnimatedStarItem({
  item,
  destX,
  destY,
  onRemove,
}: {
  item: AnimationItem;
  destX: number;
  destY: number;
  onRemove: (id: string) => void;
}) {
  const translateX = useRef(new Animated.Value(item.startX)).current;
  const translateY = useRef(new Animated.Value(item.startY)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: destX,
          duration: 600,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: destY,
          duration: 600,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start(() => {
      if (item.onComplete) item.onComplete();
      onRemove(item.id);
    });
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: [
          { translateX },
          { translateY },
          { scale },
        ],
        opacity,
        marginLeft: -12,
        marginTop: -12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 10,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#F59E0B' }}>
        {item.amount}
      </Text>
      <Ionicons name="star" size={16} color="#F59E0B" />
    </Animated.View>
  );
}
