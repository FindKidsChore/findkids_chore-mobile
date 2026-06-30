import React, { useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../src/constants/Colors';
import { Typography } from '../src/constants/Typography';
import { BouncingButton } from '../src/components/ui/BouncingButton';
import { CustomNumpad } from '../src/components/ui/CustomNumpad';

export default function PinLockScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  const handlePressDigit = (digit: string) => {
    if (pin.length < 4) {
      setError(false);
      const newPin = pin + digit;
      setPin(newPin);
      
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handlePressDelete = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const verifyPin = async (code: string) => {
    setIsLoading(true);
    // TODO: Connect to Real API
    setTimeout(() => {
      if (code === '1234') {
        // Success
        setIsLoading(false);
        router.back();
      } else {
        // Error
        setIsLoading(false);
        setError(true);
        setPin('');
      }
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Khóa Bảo Mật</Text>
      <Text style={styles.subtitle}>Nhập mã PIN của Phụ huynh</Text>
      
      <View style={styles.pinContainer}>
        {[...Array(4)].map((_, i) => (
          <View key={i} style={[styles.pinDot, pin.length > i && styles.pinDotFilled, error && styles.pinDotError]} />
        ))}
      </View>

      {error && <Text style={styles.errorText}>Mã PIN không đúng, thử lại!</Text>}

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.light.primary} style={{ flex: 1 }} />
      ) : (
        <CustomNumpad onPressDigit={handlePressDigit} onPressDelete={handlePressDelete} />
      )}

      <BouncingButton
        title="Đóng"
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
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  title: {
    ...Typography.h2,
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.text,
    opacity: 0.7,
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
    borderColor: Colors.light.border,
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  pinDotError: {
    borderColor: Colors.light.danger,
    backgroundColor: Colors.light.danger,
  },
  errorText: {
    ...Typography.bodyMedium,
    color: Colors.light.danger,
    marginBottom: 20,
  },
  closeButton: {
    marginTop: 20,
    width: '100%',
  },
});
