import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { Typography } from '../../src/constants/Typography';
import { BouncingButton } from '../../src/components/ui/BouncingButton';
import { AuthLayout } from '../../src/components/layout/AuthLayout';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  return (
    <AuthLayout 
      title="Quên mật khẩu" 
      subtitle="Vui lòng nhập địa chỉ email của bạn để nhận mã xác nhận."
      extraScrollHeight={320}
    >
      {/* Form */}
      <View style={styles.form}>

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nhập địa chỉ email"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            autoFocus={true}
            value={email}
            onChangeText={setEmail}
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            blurOnSubmit={true}
            accessibilityLabel="Ô nhập địa chỉ email"
          />
        </View>

        <BouncingButton
          title="Tiếp tục"
          style={styles.loginBtn}
          textStyle={styles.loginBtnText}
          activeScale={0.98}
          onPress={() => {
            Keyboard.dismiss();
            router.push({ pathname: '/(auth)/verify-otp', params: { email } });
          }}
          accessibilityRole="button"
          accessibilityLabel="Tiếp tục"
          accessibilityHint="Nhấn để nhận mã xác nhận"
          disabled={!email}
        />

      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    flex: 1,
  },
  label: {
    ...Typography.bodyMedium,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: '#F8FAFC',
  },
  input: {
    flex: 1,
    height: 52,
    paddingHorizontal: 16,
    color: '#0F172A',
    ...Typography.bodyMedium,
  },
  loginBtn: {
    backgroundColor: '#8DC63F',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8DC63F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    ...Typography.bodyLarge,
    color: '#FFF',
    fontWeight: 'bold',
  },
});
