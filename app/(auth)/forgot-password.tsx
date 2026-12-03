import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { Typography } from '../../src/constants/Typography';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { AuthLayout } from '../../src/components/layout/AuthLayout';

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState('');

  return (
    <AuthLayout 
      title={t("auth.forgot")}
      subtitle={t("auth.forgotHelp")}
      extraScrollHeight={320}
    >
      {/* Form */}
      <View style={styles.form}>

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={t("auth.emailPlaceholder")}
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            autoFocus={true}
            value={email}
            onChangeText={setEmail}
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            blurOnSubmit={true}
            accessibilityLabel={t("auth.emailField")}
          />
        </View>

        <PrimaryButton
          title={t("common.continue")}
          style={styles.loginBtn}
          textStyle={styles.loginBtnText}
          onPress={() => {
            Keyboard.dismiss();
            router.push({ pathname: '/(auth)/verify-otp', params: { email } });
          }}
          accessibilityRole="button"
          accessibilityLabel={t("common.continue")}
          accessibilityHint={t("auth.getCodeHint")}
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
