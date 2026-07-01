import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { TaskCard } from '../../src/components/ui/TaskCard';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { useChoreControllerGetFamilyChores, useChoreControllerReviewChore } from '../../src/api/chores-management/chores-management';
import * as Haptics from 'expo-haptics';

export default function ApprovalScreen() {
  const { data: chores, isLoading, refetch } = useChoreControllerGetFamilyChores();
  const reviewMutation = useChoreControllerReviewChore();

  // Lọc các nhiệm vụ đang chờ duyệt (status: SUBMITTED)
  const pendingTasks = chores?.filter((chore) => chore.status === 'SUBMITTED') || [];

  const handleReview = (id: string, isApproved: boolean) => {
    // Rung phản hồi
    if (isApproved) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    reviewMutation.mutate(
      { id, data: { status: isApproved ? 'APPROVED' : 'REJECTED' } },
      {
        onSuccess: () => {
          refetch();
        },
      }
    );
  };

  return (
    <ParentScreen title="Duyệt việc">
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Bạn có <Text style={styles.statsHighlight}>{pendingTasks.length} nhiệm vụ</Text> đang chờ duyệt
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.parent.primary} />
      ) : (
        <View style={styles.list}>
          {pendingTasks.map((task) => (
            <TaskCard
              key={task.id}
              title={task.title}
              assignee={task.assignee || 'Bé'} // API có thể chưa trả về tên bé, dùng mặc định
              points={task.rewardStars}
              status={'pending'} // UI TaskCard yêu cầu status là pending/completed
              onApprove={() => handleReview(task.id, true)}
              onReject={() => handleReview(task.id, false)}
            />
          ))}
          {pendingTasks.length === 0 && (
            <Text style={{ textAlign: 'center', color: '#64748b', marginTop: 20 }}>
              Không có nhiệm vụ nào cần duyệt.
            </Text>
          )}
        </View>
      )}
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  statsContainer: {
    backgroundColor: '#EFF6FF', // Blue 50
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#BFDBFE', // Blue 200
  },
  statsText: {
    ...Typography.bodyMedium,
    color: Colors.parent.primary,
    textAlign: 'center',
  },
  statsHighlight: {
    fontWeight: 'bold',
    color: Colors.parent.secondary,
  },
  list: {
    gap: 16,
  }
});
