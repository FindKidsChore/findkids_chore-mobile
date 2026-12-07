import Constants from "expo-constants";
import { Platform } from "react-native";

export const googleWebClientId =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();

export const getApiUrl = (): string => {
  // Đọc cấu hình từ file .env. Hàm ?.trim() giúp loại bỏ các khoảng trắng thừa nếu lỡ gõ sai
  const env = process.env.EXPO_PUBLIC_ENV?.trim();
  const proUrl = process.env.EXPO_PUBLIC_API_URL_PRO?.trim();
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const lanUrl = process.env.EXPO_PUBLIC_LAN_API_URL?.trim();

  // 0. Trường hợp 0: Môi trường Production (Ưu tiên Cao nhất)
  // Bất chấp là thiết bị gì, nếu bật PRO thì luôn trả về link API thật và tự động gắn thêm https:// nếu thiếu
  if (env === "PRO" && proUrl) {
    let url = proUrl;
    if (!url.startsWith("http")) url = `https://${url}`;
    return url;
  }

  // Set EXPO_PUBLIC_DEVICE_PROFILE explicitly when both LAN and emulator URLs exist.
  const profile = process.env.EXPO_PUBLIC_DEVICE_PROFILE?.trim().toLowerCase();
  const http = (value: string) =>
    /^https?:\/\//i.test(value) ? value : `http://${value}`;
  if (profile === "emulator" && Platform.OS === "android")
    return http(apiUrl || "10.0.2.2:3000");
  if (lanUrl) return http(lanUrl);
  if (apiUrl && (profile !== "device" || !apiUrl.includes("10.0.2.2")))
    return http(apiUrl);
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (__DEV__ && host) return `http://${host}:3000`;
  return "http://localhost:3000";
};
