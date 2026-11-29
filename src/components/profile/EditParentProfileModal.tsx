import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getAuthControllerGetMeQueryKey,
  useAuthControllerUpdateParentProfile,
} from "../../api/authentication/authentication";
import { getFamilyControllerGetFamilyDetailsQueryKey } from "../../api/family-management/family-management";
import { Colors } from "../../constants/Colors";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";

interface EditParentProfileModalProps {
  name: string;
  parentAlias: string;
  onClose: () => void;
}

export function EditParentProfileModal({
  name,
  parentAlias,
  onClose,
}: EditParentProfileModalProps) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [draftName, setDraftName] = useState(name);
  const [draftAlias, setDraftAlias] = useState(parentAlias);
  const { mutate, isPending, isError } = useAuthControllerUpdateParentProfile();
  const fullName = draftName.trim();
  const alias = draftAlias.trim();

  const cancel = () => {
    if (!isPending) onClose();
  };
  const save = () => {
    if (!fullName || isPending) return;
    mutate(
      { data: { fullName, parentAlias: alias || null } },
      {
        onSuccess: (updated) => {
          const profileKey = getAuthControllerGetMeQueryKey();
          queryClient.setQueryData<typeof updated>(profileKey, (profile) =>
            profile ? { ...profile, ...updated } : undefined,
          );
          void queryClient.invalidateQueries({ queryKey: profileKey });
          void queryClient.invalidateQueries({
            queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
          });
          onClose();
        },
      },
    );
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={cancel}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
          accessibilityViewIsModal
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>
            <Text style={styles.label}>Tên phụ huynh</Text>
            <TextInput
              style={styles.input}
              accessibilityLabel="Tên phụ huynh"
              value={draftName}
              onChangeText={setDraftName}
              editable={!isPending}
              maxLength={100}
            />
            <Text style={styles.label}>Bé gọi bạn là</Text>
            <TextInput
              style={styles.input}
              accessibilityLabel="Bé gọi bạn là"
              placeholder="Ví dụ: Mẹ, Ba, Bố Bi"
              placeholderTextColor={Colors.parent.textMuted}
              value={draftAlias}
              onChangeText={setDraftAlias}
              editable={!isPending}
              maxLength={40}
            />
            {isError && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                Chưa lưu được hồ sơ. Vui lòng thử lại.
              </Text>
            )}
            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                style={[styles.button, styles.cancel]}
                onPress={cancel}
                disabled={isPending}
              >
                <Text style={styles.label}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Lưu hồ sơ"
                style={[
                  styles.button,
                  styles.save,
                  (!fullName || isPending) && styles.disabled,
                ]}
                onPress={save}
                disabled={!fullName || isPending}
              >
                {isPending ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveText}>Lưu</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  sheet: {
    maxHeight: "95%",
    padding: 24,
    backgroundColor: Colors.parent.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 18,
    color: Colors.parent.text,
  },
  label: { fontSize: 15, fontWeight: "600", color: Colors.parent.text },
  input: {
    minHeight: 48,
    marginTop: 6,
    marginBottom: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: Colors.parent.card,
    color: Colors.parent.text,
  },
  error: { color: "#B91C1C", marginBottom: 12 },
  actions: { flexDirection: "row", gap: 12 },
  button: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  cancel: { backgroundColor: "#E5E7EB" },
  save: { backgroundColor: Colors.parent.secondary },
  saveText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
  disabled: { opacity: 0.6 },
});
