import { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { format, parseISO } from "date-fns";
import { useTranslation } from "../src/i18n/useTranslation";
import { useAuthStore } from "../src/store/useAuthStore";
import { clearProfileDeviceData } from "../src/utils/clear-profile-device-data";
import { Colors } from "../src/constants/Colors";
import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import { AvatarImage } from "../src/components/ui/AvatarImage";
import { DatePickerModal } from "../src/components/ui/DatePickerModal";
import { ConfirmBottomSheet } from "../src/components/ui/ConfirmBottomSheet";
import { InviteCodeModal } from "../src/components/profile/InviteCodeModal";
import { profileScreenStyles as shared } from "../src/components/profile/profileScreenStyles";
import { IconPickerModal } from "../src/components/chores/IconPickerModal";
import { MockAvatars } from "../src/constants/MockAvatars";
import { ensureUploadedUrl } from "../src/api/upload";
import { getFamilyControllerGetFamilyDetailsQueryKey } from "../src/api/family-management/family-management";
import { getAuthControllerGetMeQueryKey } from "../src/api/authentication/authentication";
import {
  getFamilyControllerGetParentProfileQueryKey,
  useFamilyControllerCreateParentProfile,
  useFamilyControllerDeleteParentProfile,
  useFamilyControllerGetParentProfile,
  useFamilyControllerUpdateParentProfile,
} from "../src/api/parent-profiles/parent-profiles";
import type { FamilyParentProfileResponseDto } from "../src/api/parent-profiles/schemas";

export default function ParentProfileScreen() {
  const { parentId, showInvite } = useLocalSearchParams<{
    parentId?: string;
    showInvite?: string;
  }>();
  const role = useAuthStore((state) => state.role);
  if (role === "KID") return <Redirect href="/(kid)/chores" />;
  if (role !== "PARENT") return <Redirect href="/" />;
  return (
    <ParentProfile
      key={parentId ?? "new"}
      parentId={parentId}
      showInvite={showInvite === "1"}
    />
  );
}

function ParentProfile({
  parentId,
  showInvite,
}: {
  parentId?: string;
  showInvite: boolean;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useFamilyControllerGetParentProfile(parentId ?? "", {
    query: { enabled: !!parentId },
  });

  return (
    <KeyboardAvoidingView
      style={shared.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[shared.header, { paddingTop: Math.max(insets.top, 16) + 12 }]}
      >
        <TouchableOpacity
          haptic={false}
          style={shared.headerLeft}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          onPress={() => router.back()}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors.parent.secondary}
          />
          <Text style={[shared.headerBtnText, styles.backText]}>
            {t("common.back")}
          </Text>
        </TouchableOpacity>
        <Text style={shared.headerTitle} accessibilityRole="header">
          {t("profile.parentProfile")}
        </Text>
        <View style={shared.headerRight} />
      </View>
      {parentId && profile.isPending ? (
        <ActivityIndicator
          color={Colors.parent.primary}
          accessibilityLabel={t("common.loading")}
        />
      ) : parentId && !profile.data ? (
        <View style={styles.center}>
          <Text style={styles.error}>{t("profile.profileLoadError")}</Text>
          <TouchableOpacity
            style={styles.button}
            accessibilityRole="button"
            onPress={() => void profile.refetch()}
          >
            <Text style={styles.buttonText}>{t("common.retry")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ProfileFields profile={profile.data} showInvite={showInvite} />
      )}
    </KeyboardAvoidingView>
  );
}

function ProfileFields({
  profile,
  showInvite,
}: {
  profile?: FamilyParentProfileResponseDto;
  showInvite: boolean;
}) {
  const { t, language } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.userId);
  const logout = useAuthStore((state) => state.logout);
  const [draft, setDraft] = useState<{
    name: string;
    birthday: string | null;
    parentAlias: string | null;
  } | null>(null);
  const value = draft ?? {
    name: profile?.name ?? "",
    birthday: profile?.birthday ?? null,
    parentAlias: profile?.parentAlias ?? null,
  };
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [draftAvatar, setDraftAvatar] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const saveInFlight = useRef(false);
  const nameInput = useRef<TextInput>(null);
  const aliasInput = useRef<TextInput>(null);
  const [inviteOpen, setInviteOpen] = useState(
    showInvite && !!profile?.canInvite,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteInFlight = useRef(false);
  const [deleteError, setDeleteError] = useState<
    "profile.deleteNeedsParent" | "profile.deleteError"
  >();
  const create = useFamilyControllerCreateParentProfile();
  const update = useFamilyControllerUpdateParentProfile();
  const remove = useFamilyControllerDeleteParentProfile();
  const editing = !profile || profile.canEdit;
  const self = !!profile && profile.id === userId;
  const saving = uploading || create.isPending || update.isPending;
  const busy = saving || remove.isPending;
  const birthdayLabel = value.birthday
    ? new Intl.DateTimeFormat(language, {
        dateStyle: "short",
        timeZone: "UTC",
      }).format(new Date(value.birthday))
    : t("profile.chooseBirthday");

  const refreshFamily = () =>
    queryClient.invalidateQueries({
      queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
    });
  const save = async () => {
    if (!value.name.trim() || busy || saveInFlight.current) return;
    saveInFlight.current = true;
    setSaveError(false);
    try {
      setUploading(!!draftAvatar);
      const avatarUrl = await ensureUploadedUrl(draftAvatar, "avatars", {
        category: "avatar",
      });
      if (avatarUrl) setDraftAvatar(avatarUrl);
      setUploading(false);
      const data = {
        ...value,
        name: value.name.trim(),
        parentAlias: value.parentAlias?.trim() || null,
        ...(avatarUrl && { avatarUrl }),
      };
      const saved = profile
        ? await update.mutateAsync({ parentId: profile.id, data })
        : await create.mutateAsync({ data });
      queryClient.setQueryData(
        getFamilyControllerGetParentProfileQueryKey(saved.id),
        saved,
      );
      void refreshFamily();
      if (self) {
        void queryClient.invalidateQueries({
          queryKey: getAuthControllerGetMeQueryKey(),
        });
      }
      setDraft(null);
      setDraftAvatar(undefined);
      if (!profile)
        router.replace({
          pathname: "/parent-profile",
          params: { parentId: saved.id, showInvite: "1" },
        });
    } catch {
      setSaveError(true);
    } finally {
      setUploading(false);
      saveInFlight.current = false;
    }
  };

  const deleteProfile = async () => {
    if (!profile?.canDelete || busy || deleteInFlight.current) return;
    deleteInFlight.current = true;
    const actorId = useAuthStore.getState().userId;
    setDeleteError(undefined);
    try {
      await remove.mutateAsync({ parentId: profile.id });
      if (useAuthStore.getState().userId !== actorId) return;
      if (self) {
        void clearProfileDeviceData(profile.id);
        await queryClient.cancelQueries();
        logout();
        queryClient.clear();
        router.replace("/(auth)/sign-in");
      } else {
        queryClient.removeQueries({
          queryKey: getFamilyControllerGetParentProfileQueryKey(profile.id),
        });
        void refreshFamily();
        router.back();
      }
    } catch (error) {
      setDeleteError(
        isAxiosError(error) && error.response?.status === 409
          ? "profile.deleteNeedsParent"
          : "profile.deleteError",
      );
    } finally {
      deleteInFlight.current = false;
    }
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          shared.scrollContent,
          { paddingBottom: Math.max(60, insets.bottom + 24) },
        ]}
      >
        <View style={shared.avatarSection}>
          <View style={shared.avatarWrapper}>
            <View style={[shared.avatarImage, styles.avatar]}>
              <AvatarImage
                uri={draftAvatar ?? profile?.avatarUrl ?? undefined}
                fallback={<Ionicons name="person" size={48} color="#d1d1d6" />}
              />
            </View>
            {editing && (
              <TouchableOpacity
                haptic={false}
                style={shared.editAvatarBtn}
                accessibilityRole="button"
                accessibilityLabel={t("profile.chooseAvatar")}
                hitSlop={8}
                disabled={busy}
                onPress={() => setAvatarPickerOpen(true)}
              >
                <Ionicons name="pencil" size={14} color="#FFF" />
              </TouchableOpacity>
            )}
          </View>
        </View>
        <View style={shared.card}>
          <View style={shared.row}>
            <Text style={shared.rowLabel}>{t("profile.fullName")}</Text>
            {editing ? (
              <>
                <TextInput
                  ref={nameInput}
                  style={styles.input}
                  accessibilityLabel={t("profile.fullName")}
                  value={value.name}
                  maxLength={100}
                  editable={!busy}
                  onChangeText={(name) => setDraft({ ...value, name })}
                />
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={t("profile.fullName")}
                  disabled={busy}
                  hitSlop={8}
                  onPress={() => nameInput.current?.focus()}
                >
                  <Feather name="edit-2" size={16} color="#C7C7CC" />
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.input}>{value.name}</Text>
            )}
          </View>
          <View style={shared.divider} />
          <TouchableOpacity
            haptic={false}
            style={shared.row}
            accessibilityRole={editing ? "button" : undefined}
            disabled={!editing || busy}
            onPress={() => setDatePickerOpen(true)}
          >
            <Text style={shared.rowLabel}>{t("common.birthday")}</Text>
            <Text style={styles.input}>
              {editing || value.birthday ? birthdayLabel : "—"}
            </Text>
            {editing && <Feather name="edit-2" size={16} color="#C7C7CC" />}
          </TouchableOpacity>
          <View style={shared.divider} />
          <View style={shared.row}>
            <Text style={shared.rowLabel}>{t("onboarding.alias")}</Text>
            {editing ? (
              <>
                <TextInput
                  ref={aliasInput}
                  style={styles.input}
                  accessibilityLabel={t("onboarding.alias")}
                  value={value.parentAlias ?? ""}
                  placeholder={t("onboarding.aliasExample")}
                  maxLength={40}
                  editable={!busy}
                  onChangeText={(alias) =>
                    setDraft({ ...value, parentAlias: alias })
                  }
                />
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={t("onboarding.alias")}
                  disabled={busy}
                  hitSlop={8}
                  onPress={() => aliasInput.current?.focus()}
                >
                  <Feather name="edit-2" size={16} color="#C7C7CC" />
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.input}>{value.parentAlias || "—"}</Text>
            )}
          </View>
        </View>
        {editing && (!profile || draft || draftAvatar || saving) && (
          <TouchableOpacity
            style={styles.button}
            disabled={!value.name.trim() || busy}
            accessibilityRole="button"
            onPress={() => void save()}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t("common.save")}</Text>
            )}
          </TouchableOpacity>
        )}
        {saveError && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {t("profile.saveError")}
          </Text>
        )}
        {profile && (
          <View style={shared.card}>
            <TouchableOpacity
              haptic={false}
              style={shared.row}
              accessibilityRole="button"
              disabled={busy}
              onPress={() => setInviteOpen(true)}
            >
              <Text style={shared.rowLabel}>{t("family.inviteCode")}</Text>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
        )}
        {profile?.canDelete && (
          <>
            <View style={{ height: 40 }} />
            <TouchableOpacity
              haptic={false}
              style={shared.deleteBtn}
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                setDeleteError(undefined);
                setDeleteOpen(true);
              }}
            >
              <Text style={shared.deleteBtnText}>
                {t("family.deleteProfile")}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
      <IconPickerModal
        visible={avatarPickerOpen}
        onClose={() => setAvatarPickerOpen(false)}
        selectedIconUrl={draftAvatar ?? profile?.avatarUrl ?? null}
        onSelectIcon={(uri) => {
          setDraftAvatar(uri);
          setAvatarPickerOpen(false);
        }}
        customIcons={MockAvatars}
      />
      <DatePickerModal
        visible={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        minYear={1900}
        selectedDate={value.birthday ? parseISO(value.birthday) : null}
        onSelectDate={(date) => {
          setDraft({ ...value, birthday: format(date, "yyyy-MM-dd") });
          setDatePickerOpen(false);
        }}
      />
      {profile && inviteOpen && (
        <InviteCodeModal
          visible
          onClose={() => {
            setInviteOpen(false);
            if (showInvite) router.setParams({ showInvite: "0" });
          }}
          kidId={profile.id}
          kidName={profile.name}
          targetRole="PARENT"
          canGenerateCode={profile.canInvite}
        />
      )}
      <ConfirmBottomSheet
        visible={deleteOpen}
        title={t("family.deleteProfile")}
        message={t(
          deleteError ??
            (self
              ? "profile.deleteSelfConfirm"
              : "profile.deleteParentConfirm"),
          { name: profile?.name ?? "" },
        )}
        busy={remove.isPending}
        confirmLabel={t("common.delete")}
        onConfirm={() => void deleteProfile()}
        onCancel={() => {
          if (!deleteInFlight.current) setDeleteOpen(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  backText: { color: Colors.parent.secondary, flexShrink: 1 },
  avatar: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F2F7",
  },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 8,
    textAlign: "right",
    textAlignVertical: "center",
    fontSize: 16,
    color: "#8E8E93",
  },
  button: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.parent.primary,
    marginBottom: 24,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  error: { textAlign: "center", color: "#B91C1C" },
  center: { padding: 16, gap: 12 },
});
