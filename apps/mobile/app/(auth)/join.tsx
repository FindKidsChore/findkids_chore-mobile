import React, { useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/constants/Colors';
import { Typography } from '../../src/constants/Typography';
import { BouncingButton } from '../../src/components/ui/BouncingButton';
import { CustomNumpad } from '../../src/components/ui/CustomNumpad';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function JoinScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePressDigit = (digit: string) => {
    if (code.length < 6) {
      const newCode = code + digit;
      setCode(newCode);
      
      if (newCode.length === 6) {
        verifyCode(newCode);
      }
    }
  };

  const handlePressDelete = () => {
    setCode(code.slice(0, -1));
  };

  const verifyCode = async (inviteCode: string) => {
    setIsLoading(true);
    // TODO: Call API to verify invite code
    setTimeout(() => {
      setAuth('mock_kid_token', 'kid', 'kid_1');
      setIsLoading(false);
      router.replace('/(kid)/chores');
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nhập Mã Gia Đình</Text>
      <Text style={styles.subtitle}>Hỏi bố mẹ mã gồm 6 chữ số nhé!</Text>
      
      <View style={styles.codeContainer}>
        {[...Array(6)].map((_, i) => (
          <View key={i} style={[styles.codeDot, code.length > i && styles.codeDotFilled]}>
            <Text style={styles.codeText}>{code[i] || ''}</Text>
          </View>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.light.success} style={{ flex: 1 }} />
      ) : (
        <CustomNumpad onPressDigit={handlePressDigit} onPressDelete={handlePressDelete} />
      )}
      
      <BouncingButton
        title="Quay lại"
        variant="secondary"
        onPress={() => router.back()}
        style={styles.backButton}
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
    backgroundColor: Colors.light.background,
  },
  title: {
    ...Typography.h1,
    color: Colors.light.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.text,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 40,
  },
  codeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  codeDot: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
  },
  codeDotFilled: {
    borderColor: Colors.light.success,
    backgroundColor: '#E6FFFA', // Light mint
  },
  codeText: {
    ...Typography.h2,
    color: Colors.light.text,
  },
  backButton: {
    marginTop: 20,
    width: '100%',
  },
});
