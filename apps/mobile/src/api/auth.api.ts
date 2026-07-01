import { axiosClient } from './axiosClient';

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyOtpPayload {
  email: string;
  otpCode: string;
}

export const AuthAPI = {
  register: async (data: RegisterPayload) => {
    const res = await axiosClient.post('/auth/register', data);
    return res.data;
  },

  login: async (data: LoginPayload) => {
    const res = await axiosClient.post('/auth/login', data);
    return res.data;
  },

  verifyOtp: async (data: VerifyOtpPayload) => {
    const res = await axiosClient.post('/auth/otp/verify', data);
    return res.data;
  },
};
