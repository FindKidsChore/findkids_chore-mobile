import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Keyboard } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Typography } from '../../src/constants/Typography';
import { BouncingButton } from '../../src/components/ui/BouncingButton';
import { AuthLayout } from '../../src/components/layout/AuthLayout';
import { OtpInput } from '../../src/components/ui/OtpInput';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const [code, setCode] = useState('');

  const scrollRef = useRef<any>(null);

  // Listen to keyboard to push scroll up specifically for form
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      // Small delay to let keyboard appear
      setTimeout(() => {
        scrollRef.current?.scrollToEnd(true);
      }, 100);
    });
    return () => {
      showSub.remove();
    };
  }, []);

  return (
    <AuthLayout 
      title="Nhập mã xác nhận" 
      subtitle={`Mã xác nhận 6 số đã được gửi đến email ${email || 'của bạn'}.`}
      extraScrollHeight={320}
      scrollRef={scrollRef}
    >
      {/* Form */}
      <View style={styles.form}>

        {/* OTP Input */}
        <OtpInput code={code} setCode={setCode} length={6} autoFocus={true} />

        <BouncingButton
          title="Xác nhận"
          style={[styles.loginBtn, code.length === 6 && { backgroundColor: '#F59E0B' }]}
          textStyle={styles.loginBtnText}
          activeScale={0.98}
          onPress={() => {
            Keyboard.dismiss();
            // Tạm thời điều hướng về đăng nhập, sau này sẽ thay bằng trang đặt lại mật khẩu mới
            alert('Xác nhận thành công! (Tạm thời quay về Đăng nhập)');
            router.push('/(auth)/sign-in');
          }}
          accessibilityRole="button"
          accessibilityLabel="Xác nhận OTP"
          disabled={code.length < 6}
        />

      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    flex: 1,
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
