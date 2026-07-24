import { HapticTouchableOpacity as TouchableOpacity } from '../../src/components/ui/HapticTouchableOpacity';
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { AvatarBadge } from '../../src/components/profile/AvatarBadge';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';

export default function FamilyScreen() {
  const familyCode = 'A8F9K2';

  const kids = [
    { id: '1', name: 'Bé Na', points: 120 },
    { id: '2', name: 'Bé Tí', points: 85 },
  ];

  return (
    <ParentScreen title="Gia đình">
      
      {/* Thẻ Mã mời gia đình */}
      <View style={styles.inviteCard}>
        <Text style={styles.inviteLabel}>MÃ MỜI BÉ THAM GIA</Text>
        <View style={styles.codeRow}>
          <Text style={styles.codeText}>{familyCode}</Text>
          <TouchableOpacity style={styles.copyBtn} onPress={() => alert('Đã sao chép mã mời')}>
            <Ionicons name="copy-outline" size={24} color={Colors.parent.secondary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.inviteDesc}>
          Nhập mã này ở ứng dụng của bé để kết nối vào gia đình của bạn.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Các bé trong nhà</Text>
      
      <View style={styles.kidsGrid}>
        {kids.map(kid => (
          <TouchableOpacity key={kid.id} style={styles.kidCard} activeOpacity={0.7}>
            <AvatarBadge name={kid.name} points={kid.points} size="large" />
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.addKidCard} activeOpacity={0.7}>
          <View style={styles.addIconCircle}>
            <Ionicons name="add" size={32} color={Colors.parent.textMuted} />
          </View>
          <Text style={styles.addKidText}>Thêm bé</Text>
        </TouchableOpacity>
      </View>

    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  inviteCard: {
    backgroundColor: Colors.parent.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: Colors.parent.border,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inviteLabel: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  codeText: {
    ...Typography.h1,
    color: Colors.parent.primary,
    letterSpacing: 4,
    fontSize: 36,
  },
  copyBtn: {
    padding: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  inviteDesc: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    textAlign: 'center',
    paddingHorizontal: 16,
  },

  sectionTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    marginBottom: 16,
  },
  kidsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  kidCard: {
    width: '47%',
    backgroundColor: Colors.parent.card,
    paddingVertical: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.parent.border,
  },
  addKidCard: {
    width: '47%',
    backgroundColor: 'transparent',
    paddingVertical: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.parent.border,
    gap: 8,
  },
  addIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9', // Slate 100
    alignItems: 'center',
    justifyContent: 'center',
  },
  addKidText: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    fontWeight: '600',
  }
});
