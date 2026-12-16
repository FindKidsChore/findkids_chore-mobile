import Axios, { AxiosRequestConfig } from "axios";
import { Platform } from "react-native";
import { useAuthStore } from "../store/useAuthStore";
import { getApiUrl } from "../configs/envConfig";
import { getLanguage } from "../i18n/locale";
import { sessionEvents } from "../utils/session-events";

// Dynamically determine the API URL based on environment (emulator vs physical device)
export const AXIOS_INSTANCE = Axios.create({
  baseURL: getApiUrl(),
  timeout: 15000,
});

const getDeviceName = () => {
  if (Platform.OS === "ios") return "iPhone App";
  if (Platform.OS === "android") return "Android App";
  if (Platform.OS === "web") {
    const userAgent =
      typeof navigator !== "undefined" ? navigator.userAgent : "";
    let osName = "Windows";
    if (userAgent.includes("Mac")) osName = "macOS";
    if (userAgent.includes("Linux")) osName = "Linux";
    return `Browser on ${osName}`;
  }
  return "Mobile App";
};

// Interceptor to add the bearer token & device headers
AXIOS_INSTANCE.interceptors.request.use((config) => {
  if (config.url?.endsWith("/submit") && config.timeout === 15000)
    config.timeout = 45000;
  const token = useAuthStore.getState().token;
  if (config.headers) {
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    config.headers["x-device-name"] = getDeviceName();
    config.headers["Accept-Language"] = getLanguage();
    config.headers["x-device-type"] = Platform.OS === "web" ? "WEB" : "MOBILE";
  }
  return config;
});

// Interceptor to handle Sliding Session (x-token header)
AXIOS_INSTANCE.interceptors.response.use(
  (response) => {
    const newToken = response.headers["x-token"];
    const token = useAuthStore.getState().token;
    if (
      newToken &&
      token &&
      response.config.headers.Authorization === `Bearer ${token}`
    ) {
      useAuthStore.getState().updateToken(newToken);
    }
    return response;
  },
  (error) => {
    const token = useAuthStore.getState().token;
    if (
      token &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === `Bearer ${token}`
    ) {
      sessionEvents.invalidate(token);
    }
    return Promise.reject(error);
  },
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
    source.cancel("Query was cancelled");
  };

  return promise;
};
