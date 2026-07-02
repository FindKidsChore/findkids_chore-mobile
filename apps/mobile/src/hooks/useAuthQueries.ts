import { useAuthControllerLogin, useAuthControllerRegister, useAuthControllerVerifyOtp } from '../api/authentication/authentication';
import { Role, useAuthStore } from '../store/useAuthStore';

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useAuthControllerLogin({
    mutation: {
      onSuccess: (data) => {
        // data: { accessToken, user: { id, role, fullName, avatarUrl } }
        if (data.accessToken && data.user) {
          setAuth(data.accessToken, data.user.role as Role, data.user.id, data.user.fullName, data.user.avatarUrl);
        }
      },
    },
  });
};

export const useRegister = () => {
  return useAuthControllerRegister();
};

export const useVerifyOtp = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useAuthControllerVerifyOtp({
    mutation: {
      onSuccess: (data) => {
        if (data.accessToken && data.user) {
          setAuth(data.accessToken, data.user.role as Role, data.user.id, data.user.fullName, data.user.avatarUrl);
        }
      },
    },
  });
};
