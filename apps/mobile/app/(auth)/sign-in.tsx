import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard, Animated } from 'react-native';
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
  const scrollY = useRef(new Animated.Value(0)).current;

  const headerTitleOpacity = scrollY.interpolate({
    inputRange: [20, 60],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const headerShadowOpacity = scrollY.interpolate({
    inputRange: [0, 20],
    outputRange: [0, 0.05],
    extrapolate: 'clamp',
  });

  const headerBorderOpacity = scrollY.interpolate({
    inputRange: [0, 20],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 16),
          shadowOpacity: headerShadowOpacity,
          borderBottomWidth: 1,
          borderBottomColor: headerBorderOpacity.interpolate({
            inputRange: [0, 1],
            outputRange: ['rgba(241, 245, 249, 0)', 'rgba(241, 245, 249, 1)']
          })
        }
      ]}>
        <Animated.View style={[
          StyleSheet.absoluteFill,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: 12,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
            pointerEvents: 'none',
            opacity: headerTitleOpacity
          }
        ]}>
          <Text style={styles.headerSmallTitle} numberOfLines={1}>Đăng nhập</Text>
        </Animated.View>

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
      </Animated.View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={320}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        alwaysBounceVertical={true}
        bounces={true}
      >
        <View style={[styles.inner, { paddingTop: 16 }]}>
          <Text style={styles.largeTitle}>Đăng nhập</Text>

          {/* Trust Badge */}
          <View style={styles.trustBadge}>
            <View style={styles.trustIconBox}>
              <Feather name="shield" size={18} color="#8DC63F" />
            </View>
            <Text style={styles.trustTitle}>Bảo mật & An toàn</Text>
            <Text style={styles.trustDesc}>Đồng bộ dữ liệu tức thời giữa phụ huynh và các bé</Text>
          </View>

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
              onPress={() => router.push('/(auth)/forgot-password')}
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
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginLeft: -8,
    zIndex: 2,
  },
  backText: {
    color: '#F59E0B', // Orange
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
    marginLeft: 4,
  },
  headerSmallTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  largeTitle: {
    ...Typography.h1,
    color: '#000',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 40,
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
    paddingVertical: 12,
    marginBottom: 12,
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
  trustBadge: {
    marginTop: 0,
    marginBottom: 24,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  trustIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  trustTitle: {
    ...Typography.bodyMedium,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 4,
  },
  trustDesc: {
    ...Typography.bodySmall,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 40,
    marginTop: 24,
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
