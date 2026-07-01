import React, { useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/Colors';
import { Typography } from '../../src/constants/Typography';
import { BouncingButton } from '../../src/components/ui/BouncingButton';
import { CustomNumpad } from '../../src/components/ui/CustomNumpad';

export default function SetPinScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePressDigit = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      
      if (newPin.length === 4) {
        savePin(newPin);
      }
    }
  };

  const handlePressDelete = () => {
    setPin(pin.slice(0, -1));
  };

  const savePin = async (code: string) => {
    setIsLoading(true);
    // TODO: Connect to Real API to save PIN
    setTimeout(() => {
      setIsLoading(false);
      alert('Đã lưu mã PIN thành công!');
      router.back();
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cài Đặt Mã PIN</Text>
      <Text style={styles.subtitle}>Tạo mã PIN 4 số để bảo vệ ứng dụng</Text>
      
      <View style={styles.pinContainer}>
        {[...Array(4)].map((_, i) => (
          <View key={i} style={[styles.pinDot, pin.length > i && styles.pinDotFilled]} />
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.parent.primary} style={{ flex: 1 }} />
      ) : (
        <CustomNumpad onPressDigit={handlePressDigit} onPressDelete={handlePressDelete} />
      )}

      <BouncingButton
        title="Quay lại"
        variant="secondary"
        onPress={() => router.back()}
        style={styles.closeButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  title: {
    ...Typography.h2,
    color: Colors.parent.text,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.parent.textMuted,
    marginBottom: 40,
  },
  pinContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.parent.border,
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    backgroundColor: Colors.parent.primary,
    borderColor: Colors.parent.primary,
  },
  closeButton: {
    marginTop: 20,
    width: '100%',
  },
});
