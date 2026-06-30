import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, TextInput, Platform, TouchableWithoutFeedback, Keyboard, ActivityIndicator, Animated } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter } from 'expo-router';
import { AntDesign } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../src/constants/Colors';
import { Typography } from '../../src/constants/Typography';
import { useAuthStore } from '../../src/store/useAuthStore';
import { BouncingButton } from '../../src/components/ui/BouncingButton';

export default function JoinScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Auto focus the hidden input when screen mounts
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  const verifyCode = async (inviteCode: string) => {
    setIsLoading(true);
    // TODO: Call API to verify invite code
    setTimeout(() => {
      setAuth('mock_kid_token', 'kid', 'kid_1');
      setIsLoading(false);
      router.replace('/(kid)/chores');
    }, 1000);
  };

  const isCodeComplete = code.length === 6;

  const handleJoin = () => {
    if (isCodeComplete) {
      Keyboard.dismiss();
      verifyCode(code);
    }
  };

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
            outputRange: ['rgba(241, 245, 249, 0)', 'rgba(241, 245, 249, 1)'] // #F1F5F9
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
          <Text style={styles.headerSmallTitle} numberOfLines={1}>Tham gia bằng mã</Text>
        </Animated.View>

        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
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
        extraScrollHeight={120}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={[styles.inner, { paddingTop: 0 }]}>
            <Text style={styles.title}>Tham gia gia đình bằng mã</Text>
            <Text style={styles.subtitle}>
              Nếu bạn không có mã hoặc mã đã hết hạn, hãy xin bố mẹ cho mã mới nhé.
            </Text>

            <Text style={styles.instructionTitle}>Tìm mã mời ở đâu:</Text>

            <View style={styles.instructionList}>
              <StepItem number="1" text="Mở hồ sơ của cha/mẹ" />
              <StepItem number="2" text={<Text>Vào Cài đặt <AntDesign name="arrow-right" size={14} color="#000" /> Gia đình</Text>} />
              <StepItem number="3" text="Chọn trẻ" />
              <StepItem number="4" text="Sao chép hoặc chia sẻ mã" />
            </View>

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

            {/* Submit Button */}
            <BouncingButton
              title={isLoading ? "ĐANG XỬ LÝ..." : "THAM GIA"}
              style={[styles.joinBtn, isCodeComplete && styles.joinBtnActive]}
              textStyle={[styles.joinBtnText, isCodeComplete && styles.joinBtnTextActive]}
              activeScale={0.98}
              onPress={handleJoin}
              disabled={!isCodeComplete || isLoading}
            />
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAwareScrollView>
    </View>
  );
}

const StepItem = ({ number, text }: { number: string, text: React.ReactNode }) => (
  <View style={styles.stepItem}>
    <View style={styles.stepCircle}>
      <Text style={styles.stepNumber}>{number}</Text>
    </View>
    <Text style={styles.stepText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#F8FAFC',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  headerSmallTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    zIndex: 2,
  },
  backText: {
    color: '#F59E0B', // Orange
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
    marginLeft: 4,
  },
  title: {
    ...Typography.h1,
    color: '#000',
    marginBottom: 12,
    lineHeight: 40,
    fontWeight: 'bold',
  },
  subtitle: {
    ...Typography.bodyMedium,
    color: '#64748B', // Gray
    marginBottom: 24,
    lineHeight: 22,
  },
  instructionTitle: {
    ...Typography.bodyLarge,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  instructionList: {
    marginBottom: 32,
    gap: 12,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DCFCE7', // Light green
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumber: {
    color: '#166534', // Dark green
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepText: {
    ...Typography.bodyMedium,
    color: '#000',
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
  joinBtn: {
    backgroundColor: '#E2E8F0', // Disabled gray
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinBtnActive: {
    backgroundColor: '#8DC63F', // Green when active
    shadowColor: '#8DC63F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  joinBtnText: {
    ...Typography.bodyLarge,
    color: '#94A3B8', // Disabled text
    fontFamily: 'Inter_700Bold',
  },
  joinBtnTextActive: {
    color: '#FFF',
  }
});
