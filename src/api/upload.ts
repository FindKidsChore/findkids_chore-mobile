import { AXIOS_INSTANCE } from "./axios";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

export interface PresignedUrlResponseItem {
  uploadUrl: string;
  fileUrl: string;
}

export const pickImageFromLibrary = async (): Promise<string | null> => {
  const permissionResult =
    await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permissionResult.granted) {
    Alert.alert(
      "Quyền truy cập",
      "Vui lòng cấp quyền truy cập thư viện ảnh để chọn Avatar!",
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
    return result.assets[0].uri;
  }

  return null;
};

/**
 * Xin danh sách Presigned URLs từ Backend cho 1 hoặc nhiều file.
 */
export const getPresignedUrlsApi = async (
  files: { fileType: string }[],
  folder: string = "avatars",
): Promise<PresignedUrlResponseItem[]> => {
  const response = await AXIOS_INSTANCE.post<{
    data: PresignedUrlResponseItem[];
  }>("/api/v1/upload/presigned-urls", {
    folder,
    files,
  });
  return response.data.data;
};

/**
 * Upload trực tiếp file binary từ Mobile App lên AWS S3 qua Presigned URL (HTTP PUT).
 */
export const uploadFileDirectlyToS3 = async (
  uploadUrl: string,
  imageUri: string,
  fileType: string,
): Promise<void> => {
  const response = await fetch(imageUri);
  const blob = await response.blob();

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    body: blob,
    headers: {
      "Content-Type": fileType,
    },
  });

  if (!uploadResponse.ok) {
    throw new Error(`Failed to upload to S3. Status: ${uploadResponse.status}`);
  }
};

/**
 * Helper trọn gói: Xin Presigned URL -> Upload trực tiếp lên S3 -> Trả về CDN CloudFront URL.
 */
export const uploadAvatarDirectly = async (
  imageUri: string,
  folder: string = "avatars",
): Promise<string> => {
  // 0. Sinh tên file độc nhất dựa trên Timestamp + Random String để chống trùng lặp tên file gốc
  const ext = imageUri.split(".").pop()?.toLowerCase() || "jpg";
  const cleanExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
    ? ext
    : "jpg";
  const uniqueFilename = `file_${Date.now()}_${Math.random().toString(36).substring(7)}.${cleanExt}`;

  const extToMime: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
  };
  const fileType = extToMime[cleanExt] || "image/jpeg";

  // 1. Xin Presigned URL từ Backend với folder được truyền vào
  const [presignedItem] = await getPresignedUrlsApi([{ fileType }], folder);

  // 2. Upload trực tiếp từ Mobile -> AWS S3 qua HTTP PUT
  await uploadFileDirectlyToS3(presignedItem.uploadUrl, imageUri, fileType);

  // 3. Trả về CloudFront CDN URL
  return presignedItem.fileUrl;
};

/**
 * Helper kiểm tra và tự động Upload ảnh tái sử dụng toàn app:
 * - Nếu là đường dẫn ảnh cục bộ trên máy (file://, ph://, content://), tự động xin Presigned URL và tải lên AWS S3.
 * - Nếu đã là đường dẫn remote (http/https) hoặc null/undefined, giữ nguyên.
 * @param urlOrLocalUri Đường dẫn ảnh (cục bộ hoặc remote)
 * @param folder Thư mục lưu trên S3 (mặc định: 'avatars')
 */
export const ensureUploadedUrl = async (
  urlOrLocalUri?: string | null,
  folder: string = "avatars",
): Promise<string | undefined> => {
  if (!urlOrLocalUri) return undefined;

  const isLocalFile =
    urlOrLocalUri.startsWith("file:") ||
    urlOrLocalUri.startsWith("ph:") ||
    urlOrLocalUri.startsWith("content:");

  if (isLocalFile) {
    return await uploadAvatarDirectly(urlOrLocalUri, folder);
  }

  return urlOrLocalUri;
};
