import { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, DeviceEventEmitter, Animated } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Typography } from '../../constants/Typography';
import { useStarAnimation } from '../../providers/StarAnimationProvider';
import { Swipeable } from 'react-native-gesture-handler';

export interface CompactTaskCardProps {
  title: string;
  time?: string;
  isOverdue?: boolean;
  points: number;
  imageUrl?: string;
  selectable?: boolean;
  onSelect?: (onConfirm: () => void) => void;
  onPress?: () => void;
  onDelete?: () => void;
}

export function CompactTaskCard({
  title,
  time,
  isOverdue = false,
  points,
  imageUrl,
  selectable = false,
  onSelect,
  onPress,
  onDelete,
}: CompactTaskCardProps) {
  const [isChecked, setIsChecked] = useState(false);
  const { animateStar } = useStarAnimation();
  const checkBtnRef = useRef<any>(null);

  const [coordinates, setCoordinates] = useState({ x: 100, y: 100 });

  const handleLayout = () => {
    // Measure after a short delay to ensure layout is complete
    setTimeout(() => {
      checkBtnRef.current?.measure((x: number, y: number, w: number, h: number, pageX: number, pageY: number) => {
        if (typeof pageX === 'number' && !isNaN(pageX)) {
          setCoordinates({ x: pageX + w / 2, y: pageY + h / 2 });
        }
      });
    }, 500);
  };

  const handleSelect = () => {
    const triggerAnimation = () => {
      animateStar(coordinates.x, coordinates.y, points, () => {
        DeviceEventEmitter.emit('STAR_ARRIVED', points);
      });
    };

    if (onSelect) {
      onSelect(() => {
        setIsChecked(true);
        setTimeout(triggerAnimation, 50); 
      });
    } else {
      setIsChecked(true);
      triggerAnimation();
    }
  };

  const swipeableRef = useRef<Swipeable>(null);

  const handleDelete = () => {
    swipeableRef.current?.close();
    if (onDelete) {
      onDelete();
    }
  };

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    if (!onDelete) return null;

    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity 
        style={styles.deleteAction} 
        onPress={handleDelete}
        activeOpacity={0.8}
      >
        <Animated.View style={[styles.deleteActionContent, { transform: [{ scale }] }]}>
          <Feather name="trash-2" size={24} color="#FFF" />
          <Text style={styles.deleteActionText}>Xóa</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderCardContent = () => (
    <View style={styles.container}>
      {selectable && (
        <TouchableOpacity 
          ref={checkBtnRef} 
          style={styles.checkButton} 
          onPress={handleSelect} 
          onLayout={handleLayout}
          disabled={isChecked}
        >
          <View style={[styles.checkCircle, isChecked && styles.checkedCircle]}>
            {isChecked && <Feather name="check" size={14} color="#FFF" />}
          </View>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[
          styles.card,
          isChecked && {
            backgroundColor: 'rgba(140, 198, 63, 0.5)',
            elevation: 0,
            shadowOpacity: 0
          }
        ]}
        onPress={onPress}
        activeOpacity={onPress ? 0.7 : 1}
        disabled={!onPress}
      >
        <View style={[styles.iconContainer, isChecked && { opacity: 0.7 }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.imageIcon} />
          ) : (
            <Feather name="star" size={24} color="#8B5CF6" />
          )}
        </View>

        <View style={styles.content}>
          {time ? (
            <View style={styles.timeRow}>
              <Feather name="clock" size={12} color={isOverdue ? "#EF4444" : "#94A3B8"} />
              <Text style={[styles.timeText, { color: isOverdue ? "#EF4444" : "#94A3B8" }]}>{time}</Text>
            </View>
          ) : null}
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
        </View>

        {!isChecked && (
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>{points}</Text>
            <Ionicons name="star" size={16} color="#F59E0B" />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  if (onDelete) {
    return (
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        onSwipeableOpen={(direction) => {
          if (direction === 'right') {
            handleDelete();
          }
        }}
        rightThreshold={80}
        overshootRight={false}
      >
        {renderCardContent()}
      </Swipeable>
    );
  }

  return renderCardContent();
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkButton: {
    paddingRight: 12,
    justifyContent: 'center',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedCircle: {
    backgroundColor: '#8CC63F',
    borderColor: '#8CC63F',
    borderStyle: 'solid',
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24, // Tròn
    backgroundColor: '#FFFFFF', // Trắng
    borderWidth: 1,
    borderColor: '#E2E8F0', // Viền xám
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  imageIcon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  timeText: {
    ...Typography.bodySmall,
    color: '#EF4444', // Red
    fontWeight: '600',
  },
  title: {
    ...Typography.bodyMedium,
    color: '#0F172A',
    fontWeight: '600',
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 8,
  },
  pointsText: {
    ...Typography.bodyLarge,
    color: '#F59E0B', // Amber
    fontWeight: 'bold',
  },
  deleteAction: {
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginBottom: 12,
    borderRadius: 16,
    marginLeft: 12,
  },
  deleteActionContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionText: {
    ...Typography.bodySmall,
    color: '#FFF',
    fontWeight: 'bold',
    marginTop: 4,
  }
});
