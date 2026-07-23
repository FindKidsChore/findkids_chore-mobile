import React from 'react';
import { View, StyleSheet, Text, TouchableWithoutFeedback, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { AntDesign } from '@expo/vector-icons';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.overlay}>
      <TouchableWithoutFeedback onPress={() => router.back()}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        {Platform.OS === 'ios' && (
          <PrimaryButton title="Apple" style={[styles.btn, styles.btnApple]} onPress={() => { }}>
            <AntDesign name="apple" size={20} color="#FFF" style={styles.icon} />
            <Text style={[styles.btnText, styles.btnTextApple]}>Tiếp tục với Apple</Text>
          </PrimaryButton>
        )}

        <PrimaryButton title="Google" style={[styles.btn, styles.btnGoogle]} onPress={() => { }}>
          <AntDesign name="google" size={20} color="#000" style={styles.icon} />
          <Text style={[styles.btnText, styles.btnTextGoogle]}>Tiếp tục với Google</Text>
        </PrimaryButton>
        <PrimaryButton title="Email" style={[styles.btn, styles.btnGoogle]} onPress={() => router.push('/(auth)/sign-in')}>
          <AntDesign name="login" size={20} color="#000" style={styles.icon} />
          <Text style={[styles.btnText, styles.btnTextLogin]}>Đăng nhập</Text>
        </PrimaryButton>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>HOẶC</Text>
          <View style={styles.dividerLine} />
        </View>

        <PrimaryButton title="Tham Gia Gia Đình Bằng Mã" style={[styles.btn, styles.btnCode]} onPress={() => router.push('/(auth)/join')}>
          <Text style={[styles.btnText, styles.btnTextCode]}>Tham Gia Gia Đình Bằng Mã</Text>
        </PrimaryButton>

        <Text style={styles.footerText}>
          Bằng cách đăng ký, bạn đồng ý với{' '}
          <Text style={styles.linkText}>Điều khoản sử dụng</Text> và{' '}
          <Text style={styles.linkText}>Chính sách bảo mật</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: '#F5F5F7',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    marginBottom: 16,
  },
  icon: {
    marginRight: 12,
  },
  btnText: {
    ...Typography.bodyLarge,
    fontWeight: '600',
  },
  btnApple: {
    backgroundColor: '#000',
  },
  btnTextApple: {
    fontFamily: 'Inter_600SemiBold',
    color: '#FFF',
  },
  btnGoogle: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  btnTextGoogle: {
    fontFamily: 'Inter_600SemiBold',
    color: '#000',
  },
  btnTextLogin: {
    fontFamily: 'Inter_600SemiBold',
    color: '#000',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  btnCode: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 32,
  },
  btnTextCode: {
    fontWeight: 'bold',
    color: '#65A30D',
  },
  footerText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  linkText: {
    color: Colors.parent.primary,
  },
});
