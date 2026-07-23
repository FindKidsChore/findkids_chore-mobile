import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const getApiUrl = (): string => {
  // Đọc cấu hình từ file .env. Hàm ?.trim() giúp loại bỏ các khoảng trắng thừa nếu lỡ gõ sai
  const env = process.env.EXPO_PUBLIC_ENV?.trim();
  const proUrl = process.env.EXPO_PUBLIC_API_URL_PRO?.trim();
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const lanUrl = process.env.EXPO_PUBLIC_LAN_API_URL?.trim();

  // 0. Trường hợp 0: Môi trường Production (Ưu tiên Cao nhất)
  // Bất chấp là thiết bị gì, nếu bật PRO thì luôn trả về link API thật và tự động gắn thêm https:// nếu thiếu
  if (env === 'PRO' && proUrl) {
    let url = proUrl;
    if (!url.startsWith('http')) url = `https://${url}`;
    return url;
  }

  // 1. Trường hợp 1: Chạy trên máy ảo Android (Emulator)
  // Ưu tiên dùng EXPO_PUBLIC_API_URL (thường là 10.0.2.2 để gọi localhost của máy tính)
  if (Platform.OS === 'android' && apiUrl) {
    let url = apiUrl;
    if (!url.startsWith('http')) url = `http://${url}`;
    return url;
  }

  // 2. Trường hợp 2: Chạy trên iOS (iPhone) hoặc thiết bị vật lý qua Wi-Fi
  // Điện thoại thật không gọi được 10.0.2.2 nên sẽ đọc IP LAN (192.168.x.x) từ EXPO_PUBLIC_LAN_API_URL
  if (Platform.OS !== 'android' && lanUrl) {
    let url = lanUrl;
    if (!url.startsWith('http')) url = `http://${url}`;
    return url;
  }

  // 3. Trường hợp 3: Dự phòng cho API URL chung
  // Nếu cấu hình apiUrl là một IP thật (ví dụ 192.168.x.x) thì iPhone vẫn dùng được.
  // Điều kiện này chặn iPhone không được dùng IP 10.0.2.2 để tránh lỗi Network Error.
  if (apiUrl && (!apiUrl.includes('10.0.2.2') || Platform.OS === 'android')) {
    let url = apiUrl;
    if (!url.startsWith('http')) url = `http://${url}`;
    return url;
  }

  // 4. Trường hợp 4: Tự động dò tìm IP thông minh của Expo
  // Nếu bạn comment hết các biến trong .env, đoạn này sẽ lấy chính IP mà Expo đang chạy (vd: 192.168.1.8)
  if (__DEV__) {
    // Lấy hostUri từ cấu hình nội bộ của Expo (bỏ qua cảnh báo ts-ignore)
    // @ts-ignore
    const hostUri = Constants?.expoConfig?.hostUri || Constants?.manifest?.hostUri;
    if (hostUri) {
      // Cắt bỏ port :8081 của Expo và thay bằng port :3000 của Backend
      const ip = hostUri.split(':')[0];
      return `http://${ip}:3000`;
    }
  }

  // 5. Trường hợp cuối cùng: Fallback Hardcode
  // Đảm bảo hàm không bao giờ trả về rỗng (null/undefined) gây sập app
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }
  return 'http://localhost:3000';
};
