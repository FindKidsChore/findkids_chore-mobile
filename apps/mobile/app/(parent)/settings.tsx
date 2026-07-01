import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const logout = useAuthStore(state => state.logout);
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất không?', [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Đăng xuất', 
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(auth)/sign-in');
        }
      }
    ]);
  };

  const MenuItem = ({ icon, title, isDestructive = false, onPress }: any) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <Ionicons 
          name={icon} 
          size={24} 
          color={isDestructive ? Colors.parent.danger : Colors.parent.text} 
        />
        <Text style={[styles.menuTitle, isDestructive && styles.destructiveText]}>
          {title}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.parent.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ParentScreen title="Cài đặt">
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>TÀI KHOẢN</Text>
        <View style={styles.card}>
          <MenuItem icon="person-outline" title="Thông tin cá nhân" onPress={() => {}} />
          <View style={styles.divider} />
          <MenuItem icon="notifications-outline" title="Cài đặt thông báo" onPress={() => {}} />
          <View style={styles.divider} />
          <MenuItem 
            icon="shield-checkmark-outline" 
            title="Mã PIN bảo mật" 
            onPress={() => router.push('/(parent)/set-pin')} 
          />
          <Text style={styles.pinHint}>* Khuyên dùng để bảo vệ các tác vụ quan trọng</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>GIA ĐÌNH</Text>
        <View style={styles.card}>
          <MenuItem 
            icon="people-outline" 
            title="Tham gia gia đình khác" 
            onPress={() => router.push('/(auth)/join')} 
          />
          <View style={styles.divider} />
          <MenuItem 
            icon="exit-outline" 
            title="Rời gia đình" 
            isDestructive={true} 
            onPress={() => {
              Alert.alert('Rời gia đình', 'Bạn có chắc chắn muốn rời khỏi gia đình hiện tại không? Mọi công việc chưa duyệt của bạn sẽ được chuyển cho phụ huynh khác.', [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Rời đi', style: 'destructive', onPress: () => alert('Đã rời gia đình') }
              ]);
            }} 
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>KHÁC</Text>
        <View style={styles.card}>
          <MenuItem icon="help-circle-outline" title="Trung tâm trợ giúp" onPress={() => {}} />
          <View style={styles.divider} />
          <MenuItem icon="information-circle-outline" title="Về ứng dụng" onPress={() => {}} />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.card}>
          <MenuItem 
            icon="log-out-outline" 
            title="Đăng xuất" 
            isDestructive={true} 
            onPress={handleLogout} 
          />
        </View>
      </View>

      <Text style={styles.version}>Phiên bản 1.0.0</Text>

    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    marginBottom: 8,
    marginLeft: 16,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: Colors.parent.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.parent.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.parent.card,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuTitle: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    fontWeight: '500',
  },
  destructiveText: {
    color: Colors.parent.danger,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.parent.border,
    marginLeft: 52,
  },
  pinHint: {
    ...Typography.bodySmall,
    color: Colors.parent.primary,
    marginLeft: 52,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  version: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    textAlign: 'center',
    marginTop: 16,
  }
});
