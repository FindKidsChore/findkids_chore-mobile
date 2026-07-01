import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard, Animated } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Typography } from '../../src/constants/Typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BouncingButton } from '../../src/components/ui/BouncingButton';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { email } = useLocalSearchParams();
  const [code, setCode] = useState('');

  const inputRef = useRef<TextInput>(null);

  const scrollRef = useRef<any>(null);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setTimeout(() => {
          scrollRef.current?.scrollToEnd(true);
        }, 100);
      }
    );
    return () => {
      showSubscription.remove();
    };
  }, []);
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
          <Text style={styles.headerSmallTitle} numberOfLines={1}>Nhập mã xác nhận</Text>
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
          <Text style={styles.largeTitle}>Nhập mã xác nhận</Text>
          <Text style={styles.subtitle}>Mã xác nhận 6 số đã được gửi đến email {email || 'của bạn'}.</Text>

          {/* Form */}
          <View style={styles.form}>

            {/* OTP Input */}
            <View style={styles.otpSection}>
              <TouchableOpacity
                activeOpacity={1}
                style={styles.otpContainer}
                onPress={() => inputRef.current?.focus()}
              >
                {[...Array(6)].map((_, i) => {
                  const isActive = code.length === i;
                  const isFilled = code.length > i;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.otpBox,
                        isActive && styles.otpBoxActive
                      ]}
                    >
                      {isFilled ? (
                        <Text style={styles.otpText}>{code[i]}</Text>
                      ) : isActive ? (
                        <View style={styles.cursor} />
                      ) : null}
                    </View>
                  );
                })}
              </TouchableOpacity>
              <TextInput
                ref={inputRef}
                value={code}
                onChangeText={(text) => setCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
                keyboardType="number-pad"
                style={styles.hiddenInput}
                autoFocus
              />
            </View>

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
    color: '#334155',
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyMedium,
    color: '#94A3B8',
    marginBottom: 32,
    lineHeight: 24,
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
  otpSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    aspectRatio: 3 / 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  otpBoxActive: {
    borderColor: '#F59E0B',
    backgroundColor: '#FFF',
  },
  otpText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  cursor: {
    width: 2,
    height: 32,
    backgroundColor: '#000',
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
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
