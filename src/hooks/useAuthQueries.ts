import {
  useAuthControllerLogin,
  useAuthControllerRegister,
  useAuthControllerVerifyOtp,
} from "../api/authentication/authentication";
import { Role, useAuthStore } from "../store/useAuthStore";
import { useMutation } from "@tanstack/react-query";
import { AXIOS_INSTANCE } from "../api/axios";

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useAuthControllerLogin({
    mutation: {
      onSuccess: (data) => {
        // Navigation is handled by the root layout middleware after family data loads.
        if (data.accessToken && data.user) {
          const userName =
            (data.user as any).fullName || (data.user as any).name;
          setAuth(
            data.accessToken,
            data.user.role as Role,
            data.user.id,
            userName,
            data.user.avatarUrl,
          );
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
          const userName =
            (data.user as any).fullName || (data.user as any).name;
          setAuth(
            data.accessToken,
            data.user.role as Role,
            data.user.id,
            userName,
            data.user.avatarUrl,
          );
        }
      },
    },
  });
};

export const useLogout = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await AXIOS_INSTANCE.post("/api/v1/auth/logout");
      return response.data;
    },
  });
};
