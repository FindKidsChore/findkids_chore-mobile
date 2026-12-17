import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  Image,
  Dimensions,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { MockIcons } from "../../constants/MockIcons";

interface IconPickerModalProps {
  visible: boolean;
  onClose: () => void;
  selectedIconUrl: string | null;
  onSelectIcon: (url: string) => void;
  customIcons?: { id: string; url: string }[];
}

const { width } = Dimensions.get("window");
const ICON_SIZE = 64; // Hardcode size to prevent them from becoming too huge

export function IconPickerModal({
  visible,
  onClose,
  selectedIconUrl,
  onSelectIcon,
  customIcons,
}: IconPickerModalProps) {
  const { t } = useTranslation();
  const displayIcons = customIcons || MockIcons;

  const handleCameraPress = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        t("common.cameraPermission"),
        t("common.cameraPermissionDetail"),
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      onSelectIcon(result.assets[0].uri);
      onClose();
    }
  };

  const handleLibraryPress = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        t("common.libraryPermission"),
        t("common.libraryPermissionDetail"),
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      onSelectIcon(result.assets[0].uri);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Top Section - Gray Background */}
          <View style={styles.topSection}>
            <TouchableOpacity
              haptic={false}
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>

            <View style={styles.bigIconContainer}>
              {selectedIconUrl ? (
                <Image
                  source={{ uri: selectedIconUrl }}
                  style={styles.bigIcon}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={40}
                  color={Colors.parent.primary}
                />
              )}
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                haptic={false}
                style={styles.actionBtn}
                onPress={handleCameraPress}
              >
                <Feather
                  name="camera"
                  size={24}
                  color="#6B7280"
                  style={{ marginBottom: 4 }}
                />
                <Text style={styles.actionText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                haptic={false}
                style={styles.actionBtn}
                onPress={handleLibraryPress}
              >
                <Feather
                  name="image"
                  size={24}
                  color="#6B7280"
                  style={{ marginBottom: 4 }}
                />
                <Text style={styles.actionText}>
                  {t("common.photoLibrary")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Section - White Background */}
          <View style={styles.bottomSection}>
            <FlatList
              data={displayIcons}
              keyExtractor={(item) => item.id}
              numColumns={4}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const isSelected = selectedIconUrl === item.url;
                return (
                  <TouchableOpacity
                    style={[
                      styles.iconItem,
                      isSelected && styles.iconItemSelected,
                    ]}
                    onPress={() => {
                      onSelectIcon(item.url);
                      onClose();
                    }}
                  >
                    <Image
                      source={{ uri: item.url }}
                      style={styles.itemImage}
                    />
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  container: {
    height: "90%",
    backgroundColor: "#F3F4F6",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    paddingBottom: 24,
  },
  topSection: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "#E5E7EB",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  bigIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    marginTop: 20,
    marginBottom: 24,
    overflow: "hidden",
  },
  bigIcon: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    resizeMode: "contain",
  },
  actionRow: {
    flexDirection: "row",
    gap: 16,
  },
  actionBtn: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
    width: 120,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  actionText: {
    ...Typography.bodySmall,
    color: "#374151",
    marginTop: 4,
  },
  bottomSection: {
    flex: 1,
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    borderRadius: 24,
  },
  listContent: {
    padding: 20,
    paddingBottom: 24,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  iconItem: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconItemSelected: {
    borderColor: Colors.parent.primary,
    borderWidth: 2,
  },
  itemImage: {
    width: "85%",
    height: "85%",
    borderRadius: ICON_SIZE / 2,
    resizeMode: "cover",
  },
});
