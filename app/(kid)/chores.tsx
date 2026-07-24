import { HapticTouchableOpacity as TouchableOpacity } from '../../src/components/ui/HapticTouchableOpacity';
import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Modal, Image, Alert } from 'react-native';
import { Typography } from '../../src/constants/Typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useChoreControllerGetKidChores, useChoreControllerSubmitChore } from '../../src/api/chores-management/chores-management';
import { useAuthStore } from '../../src/store/useAuthStore';
import { TaskCard } from '../../src/components/chores/TaskCard';
import * as ImagePicker from 'expo-image-picker';
import { ChoreDto } from '../../src/api/endpoints.schemas';
import { useQueryClient } from '@tanstack/react-query';
import { getChoreControllerGetKidChoresQueryKey } from '../../src/api/chores-management/chores-management';
import { WeekCalendarStrip } from '../../src/components/chores/WeekCalendarStrip';
import { ProfileHeader } from '../../src/components/profile/ProfileHeader';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ensureUploadedUrl } from '../../src/api/upload';

export default function ChoresScreen() {
  const insets = useSafeAreaInsets();
  const { userId, name } = useAuthStore();
  const { data: chores, isLoading } = useChoreControllerGetKidChores(userId || '');
  const { mutateAsync: submitChore, isPending: isSubmitting } = useChoreControllerSubmitChore();
  const queryClient = useQueryClient();

  const [selectedChore, setSelectedChore] = React.useState<ChoreDto | null>(null);
  const [proofImage, setProofImage] = React.useState<string | null>(null);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState(new Date());

  const hour = new Date().getHours();

  let theme = {
    bgColors: ['#E0F2FE', '#F8FAFC'] as [string, string],
    mainBg: '#F8FAFC',
    textColor: '#000',
    emptyTextColor: '#94A3B8',
    iconColor: '#000',
    pillBg: 'rgba(255, 255, 255, 0.4)',
    moonEmoji: '🌙',
    sleepEmoji: '😴',
  };

  if (hour >= 6 && hour < 12) {
    // Sáng (Morning)
    theme.bgColors = ['#E0F2FE', '#F8FAFC'];
    theme.mainBg = '#F8FAFC';
    theme.moonEmoji = '☀️';
    theme.sleepEmoji = '😎';
  } else if (hour >= 12 && hour < 18) {
    // Chiều (Afternoon)
    theme.bgColors = ['#FED7AA', '#FFF7ED'];
    theme.mainBg = '#FFF7ED';
    theme.moonEmoji = '🌇';
    theme.sleepEmoji = '☁️';
  } else {
    // Tối & Đêm (Evening/Night)
    theme.bgColors = ['#312E81', '#0F172A'];
    theme.mainBg = '#0F172A';
    theme.textColor = '#F8FAFC';
    theme.emptyTextColor = '#64748B';
    theme.iconColor = '#F8FAFC';
    theme.pillBg = 'rgba(255, 255, 255, 0.15)';
    theme.moonEmoji = '🌙';
    theme.sleepEmoji = '😴';
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.mainBg }]}>
      {/* Cloud Background Simulation */}
      <LinearGradient
        colors={theme.bgColors}
        style={[styles.background, { height: insets.top + 200 }]}
      />

      {/* Header */}
      <ProfileHeader
        name={name || 'Bé'}
        points={0}
        onPressProfile={() => { }}
        theme={theme}
        style={{ paddingTop: Math.max(insets.top, 16), paddingBottom: 4 }}
      />

      {/* Calendar Header */}
      <View className="px-6 z-10 flex-row justify-center mb-2">
        <Text className="text-black font-bold text-lg">
          {format(selectedDate, "'Hôm nay, thg' M d", { locale: vi })}
        </Text>
      </View>

      {/* Week Calendar */}
      <View className="z-10 bg-white/50 mb-2">
        <WeekCalendarStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      </View>

      {/* Main Content */}
      {isLoading ? (
        <View style={[styles.emptyState, { paddingTop: 40 }]}>
          <ActivityIndicator size="large" color={theme.textColor} />
        </View>
      ) : chores && chores.length > 0 ? (
        <ScrollView style={{ flex: 1, paddingHorizontal: 24, marginTop: 24 }} contentContainerStyle={{ gap: 16 }}>
          {chores.map((chore) => (
            <TaskCard
              key={chore.id}
              title={chore.title}
              assignee={name || 'Bé'}
              points={chore.starsReward}
              status={chore.status.toLowerCase() === 'completed' || chore.status.toLowerCase() === 'approved' ? 'approved' : 'pending'}
              onPress={() => {
                if (chore.status.toLowerCase() === 'pending') {
                  setSelectedChore(chore);
                }
              }}
            />
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.moonGraphic}>
            <LottieView
              source={{ uri: 'https://assets9.lottiefiles.com/packages/lf20_QpolL2.json' }}
              autoPlay
              loop
              style={{ width: 180, height: 180 }}
            />
          </View>
          <Text style={[styles.emptyText, { color: theme.emptyTextColor }]}>Ngày không có nhiệm vụ</Text>
        </View>
      )}

      {/* Modal for Submission */}
      <Modal visible={!!selectedChore} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Hoàn thành nhiệm vụ!</Text>
            <Text style={styles.modalSubtitle}>{selectedChore?.title}</Text>

            {proofImage ? (
              <Image source={{ uri: proofImage }} style={styles.proofImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera" size={40} color="#94A3B8" />
                <Text style={styles.placeholderText}>Chụp ảnh thành quả của bé nhé!</Text>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cameraBtn} onPress={async () => {
                const result = await ImagePicker.launchCameraAsync({
                  mediaTypes: ['images'],
                  allowsEditing: true,
                  quality: 0.5,
                  base64: true,
                });
                if (!result.canceled && result.assets[0].base64) {
                  setProofImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
                }
              }}>
                <Ionicons name="camera" size={24} color="#FFF" />
                <Text style={styles.cameraBtnText}>{proofImage ? "Chụp lại" : "Chụp ảnh"}</Text>
              </TouchableOpacity>

              {proofImage && (
                <TouchableOpacity
                  style={styles.submitBtn}
                  disabled={isSubmitting}
                  onPress={async () => {
                    if (!selectedChore) return;
                    try {
                      const cdnProofUrl = await ensureUploadedUrl(proofImage, 'proofs');
                      await submitChore({
                        id: selectedChore.id,
                        data: { proofImageUrl: cdnProofUrl }
                      });
                      setSelectedChore(null);
                      setProofImage(null);
                      setShowSuccess(true);
                      queryClient.invalidateQueries({ queryKey: getChoreControllerGetKidChoresQueryKey(userId || '') });
                      setTimeout(() => setShowSuccess(false), 3000);
                    } catch (error) {
                      Alert.alert("Lỗi", "Không thể nộp bài, vui lòng thử lại!");
                    }
                  }}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="send" size={20} color="#FFF" />
                      <Text style={styles.submitBtnText}>Gửi kết quả</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setSelectedChore(null);
                setProofImage(null);
              }}
            >
              <Text style={styles.cancelBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Animation Overlay */}
      {showSuccess && (
        <View style={styles.successOverlay}>
          <LottieView
            source={{ uri: 'https://assets5.lottiefiles.com/packages/lf20_touohxv0.json' }}
            autoPlay
            loop={false}
            style={{ width: 300, height: 300 }}
          />
          <Text style={styles.successText}>Giỏi quá! Đã gửi cho ba mẹ.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 16,
    zIndex: 1,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingRight: 12,
    borderRadius: 24,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarEmoji: {
    fontSize: 26,
  },
  profileName: {
    ...Typography.h3,
    color: '#000',
    marginRight: 6,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  coinText: {
    ...Typography.h3,
    color: '#F59E0B',
    marginRight: 6,
  },
  coinEmoji: {
    fontSize: 20,
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginTop: 8,
    zIndex: 1,
  },
  largeTitle: {
    ...Typography.h1,
    color: '#000',
    fontSize: 34,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80,
  },
  moonGraphic: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  moonEmoji: {
    fontSize: 120,
    position: 'absolute',
  },
  sleepEmoji: {
    fontSize: 40,
    position: 'absolute',
    top: -20,
    left: 10,
    transform: [{ rotate: '-15deg' }],
  },
  emptyText: {
    ...Typography.bodyLarge,
    color: '#94A3B8',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  modalTitle: {
    ...Typography.h2,
    color: '#0F172A',
    marginBottom: 4,
  },
  modalSubtitle: {
    ...Typography.bodyMedium,
    color: '#64748B',
    marginBottom: 24,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  placeholderText: {
    ...Typography.bodyMedium,
    color: '#94A3B8',
    marginTop: 8,
  },
  proofImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 16,
  },
  cameraBtn: {
    flex: 1,
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  cameraBtnText: {
    ...Typography.bodyLarge,
    color: '#FFF',
    fontWeight: 'bold',
  },
  submitBtn: {
    flex: 1,
    backgroundColor: '#10B981',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  submitBtnText: {
    ...Typography.bodyLarge,
    color: '#FFF',
    fontWeight: 'bold',
  },
  cancelBtn: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyLarge,
    color: '#64748B',
    fontWeight: '600',
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  successText: {
    ...Typography.h2,
    color: '#10B981',
    marginTop: -20,
  }
});
