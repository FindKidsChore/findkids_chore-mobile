import { useMutation } from '@tanstack/react-query';
import { AuthAPI, LoginPayload, RegisterPayload, VerifyOtpPayload } from '../api/auth.api';
import { useAuthStore } from '../store/useAuthStore';

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: (data: LoginPayload) => AuthAPI.login(data),
    onSuccess: (data) => {
      // data: { accessToken, user: { id, role, fullName, avatarUrl } }
      if (data.accessToken && data.user) {
        setAuth(data.accessToken, data.user.role.toLowerCase(), data.user.id, data.user.fullName, data.user.avatarUrl);
      }
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterPayload) => AuthAPI.register(data),
  });
};

export const useVerifyOtp = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: (data: VerifyOtpPayload) => AuthAPI.verifyOtp(data),
    onSuccess: (data) => {
      if (data.accessToken && data.user) {
        setAuth(data.accessToken, data.user.role.toLowerCase(), data.user.id, data.user.fullName, data.user.avatarUrl);
      }
    },
  });
};
