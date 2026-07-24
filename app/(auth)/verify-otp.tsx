import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Keyboard } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { AuthLayout } from '../../src/components/layout/AuthLayout';
import { OtpInput } from '../../src/components/ui/OtpInput';
import { useVerifyOtp } from '../../src/hooks/useAuthQueries';
import { APP_ROLES, useAuthStore } from '../../src/store/useAuthStore';
import { Alert } from 'react-native';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const [code, setCode] = useState('');

  const { mutate: verifyOtp, isPending } = useVerifyOtp();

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

  const handleVerify = () => {
    Keyboard.dismiss();
    const emailStr = Array.isArray(email) ? email[0] : email;
    if (!emailStr) {
      Alert.alert('Lỗi', 'Không tìm thấy email cần xác thực');
      return;
    }
    
    verifyOtp(
      { data: { email: emailStr, otpCode: code } },
      {
        onSuccess: (data) => {
          Alert.alert('Thành công', 'Xác thực thành công!');
          
          useAuthStore.getState().setAuth(
            data.accessToken,
            data.user.role as typeof APP_ROLES.PARENT | typeof APP_ROLES.KID,
            data.user.id,
            data.user.fullName,
            data.user.avatarUrl
          );
          // Route based on role
          if (data.user.role === APP_ROLES.PARENT) {
            router.replace('/(parent)/approval');
          } else {
            router.replace('/(kid)/tasks');
          }
        },
        onError: (error: any) => {
          Alert.alert('Lỗi', error?.response?.data?.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn');
        },
      }
    );
  };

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

        <PrimaryButton
          title={isPending ? "Đang xử lý..." : "Xác nhận"}
          style={[styles.loginBtn, code.length === 6 && { backgroundColor: '#F59E0B' }]}
          textStyle={styles.loginBtnText}
          onPress={handleVerify}
          accessibilityRole="button"
          accessibilityLabel="Xác nhận OTP"
          disabled={code.length < 6 || isPending}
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
