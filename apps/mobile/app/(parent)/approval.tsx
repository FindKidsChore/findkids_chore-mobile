import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { TaskCard } from '../../src/components/ui/TaskCard';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';

export default function ApprovalScreen() {
  // Dữ liệu giả lập (Mock data)
  const pendingTasks = [
    {
      id: '1',
      title: 'Gấp chăn màn',
      assignee: 'Bé Na',
      points: 5,
      status: 'pending' as const,
    },
    {
      id: '2',
      title: 'Quét nhà',
      assignee: 'Bé Tí',
      points: 10,
      status: 'pending' as const,
    }
  ];

  return (
    <ParentScreen title="Duyệt việc">
      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Bạn có <Text style={styles.statsHighlight}>{pendingTasks.length} nhiệm vụ</Text> đang chờ duyệt
        </Text>
      </View>

      <View style={styles.list}>
        {pendingTasks.map((task) => (
          <TaskCard
            key={task.id}
            title={task.title}
            assignee={task.assignee}
            points={task.points}
            status={task.status}
            onApprove={() => alert(`Đã duyệt: ${task.title}`)}
            onReject={() => alert(`Yêu cầu làm lại: ${task.title}`)}
          />
        ))}
      </View>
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
