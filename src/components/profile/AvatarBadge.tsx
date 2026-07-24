import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';

interface AvatarBadgeProps {
  name: string;
  points?: number;
  imageUrl?: string;
  size?: 'small' | 'medium' | 'large';
  style?: StyleProp<ViewStyle>;
}

export function AvatarBadge({ name, points, imageUrl, size = 'medium', style }: AvatarBadgeProps) {
  const getDimensions = () => {
    switch (size) {
      case 'small': return { width: 40, height: 40, fontSize: 16 };
      case 'large': return { width: 80, height: 80, fontSize: 32 };
      default: return { width: 60, height: 60, fontSize: 24 };
    }
  };

  const dims = getDimensions();
  const initials = name.substring(0, 2).toUpperCase();

  return (
    <View style={[styles.container, style]}>
      <View style={[
        styles.avatar,
        { width: dims.width, height: dims.height, borderRadius: dims.width / 2 }
      ]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <Text style={[styles.initials, { fontSize: dims.fontSize }]}>{initials}</Text>
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>{name}</Text>
      {points !== undefined && (
        <View style={styles.pointsBadge}>
          <Text style={styles.points}>{points}</Text>
          <Ionicons name="star" size={14} color={Colors.parent.warning} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  avatar: {
    backgroundColor: Colors.parent.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.parent.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    color: Colors.parent.card,
    fontWeight: 'bold',
  },
  name: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontWeight: '600',
    marginTop: 4,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  points: {
    ...Typography.bodySmall,
    color: '#F59E0B',
    fontWeight: 'bold',
  },
});
