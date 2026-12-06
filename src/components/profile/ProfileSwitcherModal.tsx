import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
  Image,
  ScrollView,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { CreateKidProfileModal } from "./CreateKidProfileModal";
import { MockAvatars } from "../../constants/MockAvatars";

interface ChildProfile {
  id: string;
  name: string;
  avatarEmoji?: string;
  imageUrl?: string;
  points: number;
  tasksCount?: number;
}

export interface ProfileSwitcherModalProps {
  visible: boolean;
  onClose: () => void;
  childrenList: ChildProfile[];
  selectedChildId?: string;
  onSelectChild: (id: string) => void;
  onAddChild?: () => void;
  allowAddChild?: boolean;
}

export function ProfileSwitcherModal({
  visible,
  onClose,
  childrenList,
  selectedChildId,
  onSelectChild,
  allowAddChild = true,
}: ProfileSwitcherModalProps) {
  const { t } = useTranslation();
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableWithoutFeedback>
          <View
            style={[
              styles.modalContainer,
              { paddingBottom: Math.max(insets.bottom + 20, 40) },
            ]}
          >
            <View style={styles.header}>
              <Text style={styles.headerTitle}>
                {t("profile.childProfiles")}
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Feather name="x" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ maxHeight: 360 }}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={true}
            >
              {(childrenList || []).map((child, index) => {
                const isSelected = child.id === selectedChildId;
                const defaultAvatar =
                  MockAvatars[index % MockAvatars.length].url;
                const avatar =
                  child.imageUrl && child.imageUrl.startsWith("http")
                    ? child.imageUrl
                    : defaultAvatar;
                return (
                  <TouchableOpacity
                    key={child.id}
                    style={[
                      styles.childCard,
                      isSelected && styles.childCardSelected,
                    ]}
                    onPress={() => {
                      onSelectChild(child.id);
                      onClose();
                    }}
                  >
                    <View style={styles.childInfo}>
                      <Image source={{ uri: avatar }} style={styles.avatar} />
                      <View>
                        <Text style={styles.childName}>{child.name}</Text>
                        {child.tasksCount !== undefined && (
                          <Text style={styles.childSubtitle}>
                            {child.tasksCount} Nhiệm vụ Hạn Hôm Nay
                          </Text>
                        )}
                      </View>
                    </View>

                    <View style={styles.childRight}>
                      <Text style={[styles.pointsText, { marginRight: 4 }]}>
                        {child.points}
                      </Text>
                      <Ionicons
                        name="star"
                        size={16}
                        color={Colors.parent.warning}
                      />
                      <Feather
                        name="chevron-right"
                        size={20}
                        color="#CBD5E1"
                        style={{ marginLeft: 4 }}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {allowAddChild && (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setIsCreateModalVisible(true)}
              >
                <View style={styles.addIconContainer}>
                  <Feather name="plus" size={20} color="#F59E0B" />
                </View>
                <Text style={styles.addText}>{t("profile.addChild")}</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableWithoutFeedback>
      </TouchableOpacity>

      <CreateKidProfileModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginBottom: 24,
  },
  headerTitle: {
    ...Typography.bodyLarge,
    fontWeight: "bold",
    color: "#0F172A",
  },
  closeButton: {
    position: "absolute",
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    gap: 12,
    marginBottom: 16,
  },
  childCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  childCardSelected: {
    borderColor: "#F59E0B",
    backgroundColor: "#FFFBEB",
  },
  childInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F1F5F9",
  },
  childName: {
    ...Typography.bodyLarge,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 4,
  },
  childSubtitle: {
    ...Typography.bodySmall,
    color: "#64748B",
  },
  childRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  pointsText: {
    ...Typography.bodyLarge,
    fontWeight: "bold",
    color: "#0F172A",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
    borderWidth: 1.5,
    borderColor: "#F59E0B",
    borderStyle: "dashed",
    borderRadius: 16,
    padding: 16,
    gap: 8,
    marginTop: 16,
  },
  addIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
  },
  addText: {
    ...Typography.bodyMedium,
    fontWeight: "bold",
    color: "#F59E0B",
  },
});
