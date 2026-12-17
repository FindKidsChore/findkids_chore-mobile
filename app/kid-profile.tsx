import { useTranslation } from "../src/i18n/useTranslation";
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { parseISO } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Colors } from "../src/constants/Colors";
import { InviteCodeModal } from "../src/components/profile/InviteCodeModal";
import { profileScreenStyles as styles } from "../src/components/profile/profileScreenStyles";
import { AvatarImage } from "../src/components/ui/AvatarImage";
import { DatePickerModal } from "../src/components/ui/DatePickerModal";
import { ConfirmBottomSheet } from "../src/components/ui/ConfirmBottomSheet";
import { useAuthStore } from "../src/store/useAuthStore";
import { getChoreControllerGetFamilyChoresQueryKey } from "../src/api/chores-management/chores-management";
import { IconPickerModal } from "../src/components/chores/IconPickerModal";
import { MockAvatars } from "../src/constants/MockAvatars";
import { ensureUploadedUrl } from "../src/api/upload";
import type {
  FamilyDetailsResponseDto,
  UpdateKidProfileDto,
} from "../src/api/profile-settings/schemas";
import {
  getFamilyControllerGetFamilyDetailsQueryKey,
  useFamilyControllerGetFamilyDetails,
  useFamilyControllerUpdateKidProfile,
} from "../src/api/profile-settings/profile-settings";
import { useFamilyControllerRemoveKid } from "../src/api/family-management/family-management";

export default function KidProfileScreen() {
  const { t, language } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const kidId = (params.kidId as string) || (params.id as string) || "";
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.userId);
  const {
    data: familyData,
    refetch,
    isPending,
  } = useFamilyControllerGetFamilyDetails();
  const updateKidMutation = useFamilyControllerUpdateKidProfile();
  const removeKid = useFamilyControllerRemoveKid();
  const currentKid = familyData?.members.find(
    (member) => member.id === kidId && member.role === "KID",
  );
  const [draft, setDraft] = useState<UpdateKidProfileDto>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [proofSettingFailed, setProofSettingFailed] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const saveInFlight = useRef(false);
  const nameInput = useRef<TextInput>(null);
  const kidName = currentKid?.name ?? (params.name as string | undefined) ?? "";
  const avatarUrl =
    draft.avatarUrl ??
    currentKid?.avatarUrl ??
    (currentKid ? undefined : (params.avatarUrl as string | undefined));
  const birthday = draft.birthday ?? currentKid?.birthday;
  const status = currentKid?.status ?? params.status;
  const isVoiceOverEnabled = currentKid?.isVoiceOver ?? false;
  const allowProofPhotoUpload = currentKid?.allowProofPhotoUpload ?? false;
  const busy = isSaving || updateKidMutation.isPending || removeKid.isPending;
  const canEdit = !!currentKid && !busy;
  const hasDraft = Object.keys(draft).length > 0;

  const saveProfile = async () => {
    if (
      !canEdit ||
      saveInFlight.current ||
      !hasDraft ||
      !(draft.fullName ?? kidName).trim()
    )
      return;
    saveInFlight.current = true;
    setIsSaving(true);
    setSaveFailed(false);
    try {
      const avatar = await ensureUploadedUrl(draft.avatarUrl, "avatars", {
        category: "avatar",
        targetUserId: kidId,
      });
      if (avatar) setDraft((value) => ({ ...value, avatarUrl: avatar }));
      const fullName = draft.fullName?.trim();
      await updateKidMutation.mutateAsync({
        childId: kidId,
        data: { ...draft, fullName, avatarUrl: avatar },
      });
      const queryKey = getFamilyControllerGetFamilyDetailsQueryKey();
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<FamilyDetailsResponseDto>(queryKey, (family) => {
        if (!family) return family;
        const members = family.members.map((member) =>
          member.id === kidId
            ? {
                ...member,
                name: fullName ?? member.name,
                displayName: fullName ?? member.displayName,
                avatarUrl: avatar ?? member.avatarUrl,
                birthday: draft.birthday ?? member.birthday,
              }
            : member,
        );
        return { ...family, members, users: members };
      });
      void queryClient.invalidateQueries({ queryKey });
      setDraft({});
    } catch {
      setSaveFailed(true);
    } finally {
      saveInFlight.current = false;
      setIsSaving(false);
    }
  };

  const handleToggleVoiceOver = (val: boolean) => {
    if (!canEdit || saveInFlight.current) return;
    updateKidMutation.mutate(
      {
        childId: kidId,
        data: { isVoiceOver: val },
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const handleToggleProofPhotoUpload = async (value: boolean) => {
    if (!canEdit || saveInFlight.current) return;
    saveInFlight.current = true;
    setProofSettingFailed(false);
    try {
      await updateKidMutation.mutateAsync({
        childId: kidId,
        data: { allowProofPhotoUpload: value },
      });
      const queryKey = getFamilyControllerGetFamilyDetailsQueryKey();
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<FamilyDetailsResponseDto>(queryKey, (family) => {
        if (!family) return family;
        const members = family.members.map((member) =>
          member.id === kidId
            ? { ...member, allowProofPhotoUpload: value }
            : member,
        );
        return { ...family, members, users: members };
      });
      void queryClient.invalidateQueries({ queryKey });
    } catch {
      setProofSettingFailed(true);
    } finally {
      saveInFlight.current = false;
    }
  };

  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const deleteInFlight = useRef(false);
  const canDelete =
    !!currentKid &&
    !!familyData?.members.some(
      (member) =>
        member.id === userId &&
        member.role === "PARENT" &&
        member.isOwner === true,
    );

  const handleDelete = async () => {
    if (!canDelete || busy || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setDeleteError(false);
    try {
      await removeKid.mutateAsync({ childId: kidId });
      void queryClient.invalidateQueries({
        queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
      });
      void queryClient.invalidateQueries({
        queryKey: getChoreControllerGetFamilyChoresQueryKey(),
      });
      router.back();
    } catch {
      setDeleteError(true);
    } finally {
      deleteInFlight.current = false;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 12 }]}
      >
        <TouchableOpacity
          haptic={false}
          style={styles.headerLeft}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors.parent.secondary}
          />
          <Text
            style={[styles.headerBtnText, { color: Colors.parent.secondary }]}
          >
            {t("common.back")}
          </Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t("family.kidProfile")}</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatarImage, editStyles.avatar]}>
              <AvatarImage
                uri={avatarUrl}
                fallback={<Ionicons name="person" size={48} color="#d1d1d6" />}
              />
            </View>
            <TouchableOpacity
              haptic={false}
              style={styles.editAvatarBtn}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t("profile.chooseAvatar")}
              hitSlop={8}
              disabled={!canEdit}
              onPress={() => setAvatarPickerOpen(true)}
            >
              <Ionicons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          {status === "PENDING" && (
            <View style={styles.pendingBadgeLarge}>
              <Text style={styles.pendingBadgeTextLarge}>
                {t("family.pendingInvite")}
              </Text>
            </View>
          )}
        </View>

        {/* Info Card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t("family.childName")}</Text>
            <TextInput
              ref={nameInput}
              style={[styles.rowValue, editStyles.nameInput]}
              accessibilityLabel={t("family.childName")}
              value={draft.fullName ?? kidName}
              maxLength={100}
              editable={canEdit}
              onChangeText={(fullName) =>
                setDraft((value) => ({ ...value, fullName }))
              }
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t("family.childName")}
              hitSlop={8}
              disabled={!canEdit}
              onPress={() => nameInput.current?.focus()}
            >
              <Feather name="edit-2" size={16} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            haptic={false}
            style={styles.row}
            activeOpacity={0.7}
            accessibilityRole="button"
            disabled={!canEdit}
            onPress={() => setDatePickerOpen(true)}
          >
            <Text style={styles.rowLabel}>{t("common.birthday")}</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>
                {birthday
                  ? new Intl.DateTimeFormat(language, {
                      dateStyle: "short",
                      timeZone: "UTC",
                    }).format(new Date(birthday))
                  : t("profile.chooseBirthday")}
              </Text>
              <Feather name="edit-2" size={16} color="#C7C7CC" />
            </View>
          </TouchableOpacity>
        </View>
        {isPending && <ActivityIndicator color={Colors.parent.primary} />}
        {!isPending && !currentKid && (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => void refetch()}
            style={editStyles.message}
          >
            <Text>
              {t("profile.profileLoadError")} {t("common.retry")}
            </Text>
          </TouchableOpacity>
        )}
        {hasDraft && (
          <TouchableOpacity
            accessibilityRole="button"
            style={editStyles.save}
            disabled={!canEdit || !(draft.fullName ?? kidName).trim()}
            onPress={() => void saveProfile()}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={editStyles.saveText}>{t("common.save")}</Text>
            )}
          </TouchableOpacity>
        )}
        {saveFailed && (
          <Text style={editStyles.message} accessibilityLiveRegion="polite">
            {t("profile.saveError")}
          </Text>
        )}

        {/* Settings Card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t("family.voiceOver")}</Text>
            <View style={{ height: 32, justifyContent: "center" }}>
              <Switch
                value={isVoiceOverEnabled}
                accessibilityLabel={t("family.voiceOver")}
                onValueChange={handleToggleVoiceOver}
                disabled={!canEdit}
                trackColor={{ false: "#E5E5EA", true: Colors.parent.primary }}
                thumbColor="#FFF"
                style={{ alignSelf: "center" }}
              />
            </View>
          </View>
          <View style={styles.divider} />
          <View style={[styles.row, editStyles.proofSettingRow]}>
            <View style={editStyles.settingCopy}>
              <Text style={styles.rowLabel}>
                {t("family.allowProofPhotoUpload")}
              </Text>
              <Text style={editStyles.settingHint}>
                {t("family.allowProofPhotoUploadHint")}
              </Text>
            </View>
            <Switch
              accessibilityLabel={t("family.allowProofPhotoUpload")}
              accessibilityHint={t("family.allowProofPhotoUploadHint")}
              value={allowProofPhotoUpload}
              onValueChange={(value) =>
                void handleToggleProofPhotoUpload(value)
              }
              disabled={!canEdit}
              trackColor={{ false: "#E5E5EA", true: Colors.parent.primary }}
              thumbColor="#FFF"
            />
          </View>
          {proofSettingFailed && (
            <Text style={editStyles.message} accessibilityLiveRegion="polite">
              {t("profile.saveError")}
            </Text>
          )}
          <View style={styles.divider} />
          <TouchableOpacity
            haptic={false}
            style={styles.row}
            activeOpacity={0.7}
            disabled={!kidId}
            onPress={() =>
              router.push({ pathname: "/kid-statistics", params: { kidId } })
            }
          >
            <Text style={styles.rowLabel}>{t("family.viewStats")}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
          <TouchableOpacity
            haptic={false}
            style={styles.row}
            activeOpacity={0.7}
            onPress={() => setIsInviteModalVisible(true)}
          >
            <Text style={styles.rowLabel}>{t("family.inviteCode")}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {canDelete && (
          <>
            <View style={{ height: 40 }} />
            <TouchableOpacity
              haptic={false}
              style={styles.deleteBtn}
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                setDeleteError(false);
                setDeleteOpen(true);
              }}
            >
              <Text style={styles.deleteBtnText}>
                {t("family.deleteChild")}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
      <ConfirmBottomSheet
        visible={deleteOpen}
        title={t("family.deleteChild")}
        message={t(
          deleteError ? "profile.deleteError" : "family.deleteConfirm",
          { name: kidName },
        )}
        confirmLabel={t("common.delete")}
        busy={removeKid.isPending}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleteInFlight.current) setDeleteOpen(false);
        }}
      />

      <IconPickerModal
        visible={avatarPickerOpen}
        onClose={() => setAvatarPickerOpen(false)}
        selectedIconUrl={avatarUrl ?? null}
        customIcons={MockAvatars}
        onSelectIcon={(uri) =>
          setDraft((value) => ({ ...value, avatarUrl: uri }))
        }
      />
      <DatePickerModal
        visible={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        selectedDate={birthday ? parseISO(birthday) : null}
        onSelectDate={(date) =>
          setDraft((value) => ({
            ...value,
            birthday: date.toISOString().slice(0, 10),
          }))
        }
      />
      <InviteCodeModal
        visible={isInviteModalVisible}
        onClose={() => setIsInviteModalVisible(false)}
        kidName={kidName}
        kidId={kidId}
      />
    </KeyboardAvoidingView>
  );
}

const editStyles = StyleSheet.create({
  proofSettingRow: { paddingVertical: 12, gap: 12 },
  settingCopy: { flex: 1 },
  settingHint: { fontSize: 13, lineHeight: 18, color: "#6B7280", marginTop: 4 },
  avatar: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F2F7",
  },
  nameInput: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    textAlign: "right",
  },
  save: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: Colors.parent.primary,
    marginBottom: 24,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  message: { textAlign: "center", color: "#B91C1C", marginBottom: 16 },
});
