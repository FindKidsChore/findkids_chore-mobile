import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { HapticTouchableOpacity as TouchableOpacity } from '../ui/HapticTouchableOpacity';
import { Typography } from '../../constants/Typography';
import { Colors } from '../../constants/Colors';

export interface KidItem {
  id: string;
  name: string;
  [key: string]: any;
}

export interface KidSelectorProps {
  kids: KidItem[];
  selectedKidId: string | null;
  onSelectKid: (kidId: string) => void;
  showDivider?: boolean;
}

export function KidSelector({
  kids,
  selectedKidId,
  onSelectKid,
  showDivider = true,
}: KidSelectorProps) {
  if (!kids || kids.length === 0) return null;

  // Bring selected kid to the top/front of the list
  const sortedKids = React.useMemo(() => {
    if (!kids || kids.length === 0) return [];
    if (!selectedKidId) return kids;

    const selectedIndex = kids.findIndex(k => k.id === selectedKidId);
    if (selectedIndex <= 0) return kids;

    const selectedKid = kids[selectedIndex];
    const otherKids = kids.filter(k => k.id !== selectedKidId);
    return [selectedKid, ...otherKids];
  }, [kids, selectedKidId]);

  return (
    <>
      {showDivider && <View style={styles.divider} />}
      <View style={styles.inputRow}>
        <Text style={styles.rowLabel}>Giao cho</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {sortedKids.map(kid => {
            const isSelected = selectedKidId === kid.id;
            return (
              <TouchableOpacity
                key={kid.id}
                onPress={() => onSelectKid(kid.id)}
                style={[
                  styles.grayPill,
                  isSelected
                    ? { backgroundColor: Colors.parent.primary }
                    : { backgroundColor: '#F3F4F6' },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.grayPillText,
                    isSelected
                      ? { color: '#FFFFFF', fontWeight: '600' }
                      : { color: '#4B5563', fontWeight: '500' },
                  ]}
                >
                  {kid.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    height: 56,
  },
  rowLabel: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    marginRight: 16,
  },
  scrollContent: {
    gap: 10,
    alignItems: 'center',
  },
  grayPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  grayPillText: {
    ...Typography.bodyMedium,
    fontSize: 14,
  },
});
