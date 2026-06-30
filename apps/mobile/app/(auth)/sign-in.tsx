import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter, Link } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Typography } from '../../src/constants/Typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BouncingButton } from '../../src/components/ui/BouncingButton';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const passwordRef = useRef<TextInput>(null);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={[
          StyleSheet.absoluteFill,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: 12,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
            pointerEvents: 'none',
          }
        ]}>
          <Text style={styles.headerTitle} accessibilityRole="header" numberOfLines={1}>Đăng nhập</Text>
        </View>

        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          accessibilityHint="Trở về màn hình trước đó"
        >
          <AntDesign name="left" size={20} color="#F59E0B" />
          <Text style={styles.backText}>Quay lại</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
        alwaysBounceVertical={true}
        bounces={true}
      >
        <View style={[styles.inner, { paddingTop: 0 }]}>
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
                  value={email}
                  onChangeText={setEmail}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  blurOnSubmit={false}
                  accessibilityLabel="Ô nhập địa chỉ email"
                />
              </View>

              <Text style={styles.label}>Mật khẩu</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                  accessibilityLabel="Ô nhập mật khẩu"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  <Feather name={showPassword ? "eye" : "eye-off"} size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.forgotBtn}
                accessibilityRole="button"
                accessibilityLabel="Quên mật khẩu"
              >
                <Text style={styles.forgotText}>Quên mật khẩu?</Text>
              </TouchableOpacity>

              <BouncingButton
                title="Đăng nhập"
                style={styles.loginBtn}
                textStyle={styles.loginBtnText}
                activeScale={0.98}
                onPress={() => Keyboard.dismiss()}
                accessibilityRole="button"
                accessibilityLabel="Đăng nhập"
                accessibilityHint="Nhấn để đăng nhập vào tài khoản"
              />
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Chưa có tài khoản? </Text>
              <Link href="/(auth)/sign-up" asChild>
                <TouchableOpacity
                  accessibilityRole="link"
                  accessibilityLabel="Chuyển đến màn hình Đăng ký"
                >
                  <Text style={styles.registerText}>Đăng ký ngay</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 12,
    marginBottom: 28,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: -8,
    zIndex: 2,
  },
  backText: {
    color: '#F59E0B', // Orange
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
    marginLeft: 4,
  },
  headerTitle: {
    ...Typography.h2,
    color: '#000',
    fontWeight: 'bold',
  },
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
  eyeBtn: {
    padding: 12,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 32,
  },
  forgotText: {
    ...Typography.bodyMedium,
    color: '#8DC63F', // Using app's primary green color
    fontWeight: '600',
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  footerText: {
    ...Typography.bodyMedium,
    color: '#64748B',
  },
  registerText: {
    ...Typography.bodyMedium,
    color: '#8DC63F',
    fontWeight: 'bold',
  },
});
