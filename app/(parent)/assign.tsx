import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Modal, 
  TextInput, Switch, ScrollView, Platform 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import { ParentScreen } from '../../src/components/layout/ParentScreen';
import { TaskCard } from '../../src/components/ui/TaskCard';
import { Typography } from '../../src/constants/Typography';
import { Colors } from '../../src/constants/Colors';
import { BouncingButton } from '../../src/components/ui/BouncingButton';
import { useChoreControllerGetFamilyChores } from '../../src/api/chores-management/chores-management';
import { CreateTaskModal } from '../../src/components/chores/CreateTaskModal';

export default function AssignScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const { data: chores, refetch, isLoading } = useChoreControllerGetFamilyChores();

  // Lọc nhiệm vụ đang chờ (chưa hoàn thành)
  const activeTasks = chores?.filter(c => c.status !== 'COMPLETED' && c.status !== 'APPROVED') || [];

  return (
    <ParentScreen title="Giao việc">
      <BouncingButton
        title="+ Giao việc mới"
        style={styles.createBtn}
        textStyle={styles.createBtnText}
        onPress={() => setModalVisible(true)}
      />

      <Text style={styles.sectionTitle}>Nhiệm vụ đang thực hiện</Text>
      <View style={styles.list}>
        {activeTasks.map((task) => (
          <TaskCard
            key={task.id}
            title={task.title}
            assignee={(task.kid as any)?.name || 'Bé'}
            points={task.starsReward}
            status={'doing'} // giả lập UI doing
          />
        ))}
        {activeTasks.length === 0 && (
           <Text style={{ textAlign: 'center', color: '#64748b' }}>Chưa có nhiệm vụ nào</Text>
        )}
      </View>

      {/* Modal Thêm Nhiệm Vụ Mới */}
      <CreateTaskModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)}
        onSuccess={() => refetch()}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  createBtn: {
    backgroundColor: Colors.parent.primary,
    height: 56,
    borderRadius: 16,
    marginBottom: 32,
  },
  createBtnText: {
    ...Typography.bodyLarge,
    color: '#FFF',
    fontWeight: 'bold',
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.parent.text,
    marginBottom: 16,
  },
  list: {
    gap: 16,
  }
});
