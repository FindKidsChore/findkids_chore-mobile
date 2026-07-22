import Axios, { AxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';

// Assuming the API URL is defined in an environment variable or hardcoded for now
// Expo uses process.env.EXPO_PUBLIC_API_URL
export const AXIOS_INSTANCE = Axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
});

// Interceptor to add the bearer token
AXIOS_INSTANCE.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config.headers) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle Sliding Session (x-token header)
AXIOS_INSTANCE.interceptors.response.use(
  (response) => {
    const newToken = response.headers['x-token'];
    if (newToken) {
      useAuthStore.getState().updateToken(newToken);
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Custom mutator for Orval
export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
  const source = Axios.CancelToken.source();
  const promise = AXIOS_INSTANCE({
    ...config,
    cancelToken: source.token,
  }).then(({ data }) => data);

  // Allow react-query to cancel the request
  // @ts-ignore
  promise.cancel = () => {
    source.cancel('Query was cancelled');
  };

  return promise;
};
