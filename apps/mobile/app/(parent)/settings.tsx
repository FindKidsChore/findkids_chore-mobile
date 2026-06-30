import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Typography } from '../../src/constants/Typography';
import { useAuthStore } from '../../src/store/useAuthStore';
import { BouncingButton } from '../../src/components/ui/BouncingButton';

export default function SettingsScreen() {
  const logout = useAuthStore((state) => state.logout);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cài đặt Phụ huynh</Text>
      <BouncingButton title="Đăng xuất" variant="danger" onPress={logout} style={{ marginTop: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { ...Typography.h2 },
});
