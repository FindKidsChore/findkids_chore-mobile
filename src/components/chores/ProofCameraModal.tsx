import { useTranslation } from "../../i18n/useTranslation";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, type CameraType } from "expo-camera";
import { useRef, useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";

export type ProofPhoto = { uri: string; width: number; height: number };

interface ProofCameraModalProps {
  onCapture: (photo: ProofPhoto) => void;
  onClose: () => void;
}

export function ProofCameraModal({
  onCapture,
  onClose,
}: ProofCameraModalProps) {
  const { t } = useTranslation();
  const camera = useRef<CameraView>(null);
  const captureInFlight = useRef(false);
  const [facing, setFacing] = useState<CameraType>("back");
  const [isReady, setIsReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    if (!captureInFlight.current) onClose();
  };

  const capture = async () => {
    if (!camera.current || !isReady || captureInFlight.current) return;
    captureInFlight.current = true;
    setIsCapturing(true);
    setError("");
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.5 });
      if (!photo?.uri) throw new Error("No photo captured");
      onCapture(photo);
    } catch {
      setError("Chưa chụp được ảnh. Bé thử lại nhé.");
    } finally {
      captureInFlight.current = false;
      setIsCapturing(false);
    }
  };

  return (
    <Modal visible animationType="none" onRequestClose={close}>
      <SafeAreaView style={styles.container}>
        <View style={styles.toolbar}>
          <TouchableOpacity
            haptic={false}
            accessibilityRole="button"
            accessibilityLabel={t("chores.closeCamera")}
            style={styles.iconButton}
            disabled={isCapturing}
            onPress={close}
          >
            <Ionicons name="close" size={26} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.title}>{t("chores.takeProof")}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t("chores.flipCamera")}
            style={styles.iconButton}
            disabled={isCapturing}
            onPress={() => {
              setIsReady(false);
              setError("");
              setFacing((current) => (current === "back" ? "front" : "back"));
            }}
          >
            <Ionicons name="camera-reverse-outline" size={26} color="#FFF" />
          </TouchableOpacity>
        </View>
        <CameraView
          key={facing}
          ref={camera}
          facing={facing}
          style={styles.preview}
          onCameraReady={() => setIsReady(true)}
          onMountError={() => {
            setIsReady(false);
            setError("Không mở được camera. Bé đóng rồi thử lại nhé.");
          }}
        />
        <View style={styles.controls}>
          {!!error && <Text style={styles.error}>{error}</Text>}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t("common.takePhoto")}
            style={[
              styles.shutter,
              (!isReady || isCapturing) && styles.disabled,
            ]}
            disabled={!isReady || isCapturing}
            onPress={capture}
          >
            <Ionicons name="camera" size={30} color="#0F172A" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F172A" },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  title: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  preview: { flex: 1 },
  controls: { alignItems: "center", padding: 16, gap: 12 },
  error: { color: "#FFF", textAlign: "center" },
  shutter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.5 },
});
