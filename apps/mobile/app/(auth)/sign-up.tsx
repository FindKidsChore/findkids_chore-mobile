import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter, Link } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Typography } from '../../src/constants/Typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BouncingButton } from '../../src/components/ui/BouncingButton';

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Refs for auto-focusing next input
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 24), paddingHorizontal: 24 }]}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          accessibilityHint="Trở về màn hình trước đó"
        >
          <AntDesign name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">Đăng ký</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAwareScrollView 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
      >
        <View style={[styles.inner, { paddingTop: 0 }]}>
          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>Họ và tên</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Nhập họ và tên của bạn"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                blurOnSubmit={false}
                accessibilityLabel="Ô nhập họ và tên"
                accessibilityHint="Nhập tên đầy đủ của bạn để đăng ký"
              />
            </View>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <TextInput
                ref={emailRef}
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
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                blurOnSubmit={false}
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

            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <View style={styles.inputContainer}>
              <TextInput
                ref={confirmPasswordRef}
                style={styles.input}
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
                accessibilityLabel="Ô xác nhận mật khẩu"
              />
              <TouchableOpacity 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)} 
                style={styles.eyeBtn}
                accessibilityRole="button"
                accessibilityLabel={showConfirmPassword ? "Ẩn xác nhận mật khẩu" : "Hiện xác nhận mật khẩu"}
              >
                <Feather name={showConfirmPassword ? "eye" : "eye-off"} size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <BouncingButton 
              title="Đăng ký ngay"
              style={styles.registerBtn} 
              textStyle={styles.registerBtnText}
              onPress={() => Keyboard.dismiss()}
              accessibilityRole="button"
              accessibilityLabel="Đăng ký ngay"
              accessibilityHint="Nhấn để hoàn tất đăng ký tài khoản mới"
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Đã có tài khoản? </Text>
            <TouchableOpacity 
              onPress={() => router.back()}
              accessibilityRole="link"
              accessibilityLabel="Chuyển đến màn hình Đăng nhập"
            >
              <Text style={styles.loginText}>Đăng nhập</Text>
            </TouchableOpacity>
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
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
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
  registerBtn: {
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
    marginTop: 12,
    marginBottom: 32,
  },
  registerBtnText: {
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
  loginText: {
    ...Typography.bodyMedium,
    color: '#8DC63F',
    fontWeight: 'bold',
  },
});
