import { AXIOS_INSTANCE } from "./axios";
import axios from "axios";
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

export interface UploadContextOptions {
  category?:
    | "avatar"
    | "chore_icon"
    | "chore_proof"
    | "reward_icon"
    | "chat_image"
    | "chat_video"
    | "chat_media"
    | string;
  targetUserId?: string;
  choreId?: string;
  threadId?: string;
}

/**
 * Xin danh sách Presigned URLs từ Backend cho 1 hoặc nhiều file.
 */
export const getPresignedUrlsApi = async (
  files: { fileType: string }[],
  folder: string = "avatars",
  options?: UploadContextOptions,
): Promise<PresignedUrlResponseItem[]> => {
  const isProof = options?.category === "chore_proof";
  const started = Date.now();
  if (__DEV__ && isProof) console.info("[proof] presign:start");
  try {
    const response = await AXIOS_INSTANCE.post<{
      data: PresignedUrlResponseItem[];
    }>("/api/v1/upload/presigned-urls", {
      folder,
      files,
      category: options?.category,
      targetUserId: options?.targetUserId,
      choreId: options?.choreId,
      threadId: options?.threadId,
    });
    if (__DEV__ && isProof) {
      console.info("[proof] presign:ok", {
        status: response.status,
        count: response.data.data?.length ?? 0,
        elapsedMs: Date.now() - started,
      });
    }
    return response.data.data;
  } catch (error) {
    if (__DEV__ && isProof) {
      console.error("[proof] presign:failed", {
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
        code: axios.isAxiosError(error) ? error.code : undefined,
        elapsedMs: Date.now() - started,
      });
    }
    throw error;
  }
};

/**
 * Upload trực tiếp file binary từ Mobile App lên AWS S3 qua Presigned URL (HTTP PUT).
 */
export const uploadFileDirectlyToS3 = async (
  uploadUrl: string,
  imageUri: string,
  fileType: string,
  logProof = false,
): Promise<void> => {
  const started = Date.now();
  let stage = "read_file";
  try {
    if (__DEV__ && logProof) console.info("[proof] file:read_start");
    const response = await fetch(imageUri);
    const blob = await response.blob();
    if (__DEV__ && logProof) {
      console.info("[proof] file:read_ok", { bytes: blob.size });
    }

    stage = "s3_put";
    if (__DEV__ && logProof) console.info("[proof] s3_put:start");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000);
    let uploadResponse: Response;
    try {
      uploadResponse = await fetch(uploadUrl, {
        signal: controller.signal,
        method: "PUT",
        body: blob,
        headers: {
          "Content-Type": fileType,
        },
      });
    } finally {
      clearTimeout(timeout);
    }
    if (__DEV__ && logProof) {
      console.info("[proof] s3_put:response", {
        status: uploadResponse.status,
        elapsedMs: Date.now() - started,
      });
    }
    if (!uploadResponse.ok) {
      throw new Error(
        `Failed to upload to S3. Status: ${uploadResponse.status}`,
      );
    }
  } catch (error) {
    if (__DEV__ && logProof) {
      console.error("[proof] upload:failed", {
        stage,
        errorName: error instanceof Error ? error.name : "UnknownError",
        elapsedMs: Date.now() - started,
      });
    }
    throw error;
  }
};

/**
 * Helper trọn gói: Xin Presigned URL -> Upload trực tiếp lên S3 -> Trả về CDN CloudFront URL.
 */
export const uploadAvatarDirectly = async (
  imageUri: string,
  folder: string = "avatars",
  options?: UploadContextOptions,
): Promise<string> => {
  const ext = imageUri.split(".").pop()?.toLowerCase() || "jpg";
  const cleanExt = ["jpg", "jpeg", "png", "webp", "gif", "mp4", "mov"].includes(
    ext,
  )
    ? ext
    : "jpg";

  const extToMime: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    mp4: "video/mp4",
    mov: "video/quicktime",
  };
  const fileType = extToMime[cleanExt] || "image/jpeg";

  // 1. Xin Presigned URL từ Backend với folder và options ngữ cảnh
  const [presignedItem] = await getPresignedUrlsApi(
    [{ fileType }],
    folder,
    options,
  );
  if (!presignedItem?.uploadUrl || !presignedItem.fileUrl) {
    if (__DEV__ && options?.category === "chore_proof") {
      console.error("[proof] presign:invalid_response");
    }
    throw new Error("Invalid presigned upload response");
  }

  // 2. Upload trực tiếp từ Mobile -> AWS S3 qua HTTP PUT
  await uploadFileDirectlyToS3(
    presignedItem.uploadUrl,
    imageUri,
    fileType,
    options?.category === "chore_proof",
  );

  // 3. Trả về CloudFront CDN URL
  return presignedItem.fileUrl;
};

/**
 * Helper kiểm tra và tự động Upload media tái sử dụng toàn app:
 * - Nếu là đường dẫn ảnh/video cục bộ trên máy (file://, ph://, content://), tự động xin Presigned URL và tải lên AWS S3.
 * - Nếu đã là đường dẫn remote (http/https) hoặc null/undefined, giữ nguyên.
 * @param urlOrLocalUri Đường dẫn ảnh/video (cục bộ hoặc remote)
 * @param folder Thư mục lưu trên S3 (mặc định: 'avatars')
 * @param options Tham số ngữ cảnh (category, targetUserId, choreId, threadId)
 */
export const ensureUploadedUrl = async (
  urlOrLocalUri?: string | null,
  folder: string = "avatars",
  options?: UploadContextOptions,
): Promise<string | undefined> => {
  if (!urlOrLocalUri) return undefined;

  const isLocalFile =
    urlOrLocalUri.startsWith("file:") ||
    urlOrLocalUri.startsWith("ph:") ||
    urlOrLocalUri.startsWith("content:");

  if (isLocalFile) {
    return await uploadAvatarDirectly(urlOrLocalUri, folder, options);
  }

  return urlOrLocalUri;
};
