import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';

interface CustomNumpadProps {
  onPressDigit: (digit: string) => void;
  onPressDelete: () => void;
}

export const CustomNumpad: React.FC<CustomNumpadProps> = ({ onPressDigit, onPressDelete }) => {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'X'];

  return (
    <View style={styles.container}>
      {digits.map((item, index) => {
        if (item === '') {
          return <View key={index} style={styles.padButton} />;
        }
        
        const isDelete = item === 'X';
        
        return (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.padButton,
              pressed && styles.padButtonPressed,
            ]}
            onPress={() => (isDelete ? onPressDelete() : onPressDigit(item))}
          >
            <Text style={[styles.padText, isDelete && styles.deleteText]}>
              {item}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 320,
    gap: 16,
    padding: 20,
  },
  padButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.light.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  padButtonPressed: {
    backgroundColor: Colors.light.border,
    transform: [{ scale: 0.95 }],
  },
  padText: {
    ...Typography.h2,
    color: Colors.light.text,
  },
  deleteText: {
    color: Colors.light.danger,
  },
});
