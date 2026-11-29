import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Keyboard,
  Alert,
} from "react-native";
import { useRouter, Link } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Typography } from "../../src/constants/Typography";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AuthLayout } from "../../src/components/layout/AuthLayout";
import { useRegister } from "../../src/hooks/useAuthQueries";

export default function SignUpScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutate: register, isPending } = useRegister();

  // Refs for auto-focusing next input
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const handleRegister = () => {
    Keyboard.dismiss();
    if (!fullName || !email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts.length > 1 ? nameParts[0] : fullName;
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    register(
      { data: { email, password, firstName, lastName } },
      {
        onSuccess: () => {
          // Go to OTP verify screen with email
          router.push(`/(auth)/verify-otp?email=${encodeURIComponent(email)}`);
        },
        onError: (error: any) => {
          Alert.alert(
            "Lỗi đăng ký",
            error?.response?.data?.message || "Có lỗi xảy ra",
          );
        },
      },
    );
  };

  return (
    <AuthLayout title="Đăng ký" extraScrollHeight={20}>
      {/* Form */}
      <View style={styles.form}>
        <Text style={styles.label}>Họ và tên</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nhập họ và tên của bạn"
            placeholderTextColor="#94A3B8"
            autoFocus={true}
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
            placeholder="Tạo mật khẩu (ít nhất 6 ký tự)"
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
            style={styles.eyeBtn}
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            <Feather
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#94A3B8"
            />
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
            onSubmitEditing={handleRegister}
            accessibilityLabel="Ô nhập xác nhận mật khẩu"
          />
          <TouchableOpacity
            style={styles.eyeBtn}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            accessibilityRole="button"
            accessibilityLabel={
              showConfirmPassword
                ? "Ẩn mật khẩu xác nhận"
                : "Hiện mật khẩu xác nhận"
            }
          >
            <Feather
              name={showConfirmPassword ? "eye-off" : "eye"}
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        <PrimaryButton
          title={isPending ? "Đang xử lý..." : "Đăng ký ngay"}
          style={styles.registerBtn}
          textStyle={styles.registerBtnText}
          onPress={handleRegister}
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
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    flex: 1,
  },
  label: {
    ...Typography.bodyMedium,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: "#F8FAFC",
  },
  input: {
    flex: 1,
    height: 52,
    paddingHorizontal: 16,
    color: "#0F172A",
    ...Typography.bodyMedium,
  },
  eyeBtn: {
    padding: 12,
  },
  registerBtn: {
    backgroundColor: "#8DC63F",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#8DC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 12,
    marginBottom: 32,
  },
  registerBtnText: {
    ...Typography.bodyLarge,
    color: "#FFF",
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    paddingBottom: 40,
  },
  footerText: {
    ...Typography.bodyMedium,
    color: "#64748B",
  },
  loginText: {
    ...Typography.bodyMedium,
    color: "#8DC63F",
    fontWeight: "bold",
  },
});
