import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Typography } from '../../src/constants/Typography';

export default function FamilyScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gia đình (Trò chuyện)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { ...Typography.h2 },
});
