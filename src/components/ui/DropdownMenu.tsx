import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React from "react";
import { View, Text, StyleSheet, Modal, Dimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "../../i18n/useTranslation";

export type DropdownOption =
  string | { label: string; value: string; disabled?: boolean };

interface DropdownMenuProps {
  visible: boolean;
  onClose: () => void;
  options: DropdownOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  title?: string;
}

const { width } = Dimensions.get("window");

export function DropdownMenu({
  visible,
  onClose,
  options,
  selectedValue,
  onSelect,
  title,
}: DropdownMenuProps) {
  const { t } = useTranslation();
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          haptic={false}
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
        />
        <View style={styles.menuContainer}>
          {title && (
            <View style={styles.titleContainer}>
              <Text style={styles.titleText}>{title}</Text>
            </View>
          )}
          {options.map((opt, index) => {
            const isString = typeof opt === "string";
            const label = isString ? opt : opt.label;
            const value = isString ? opt : opt.value;
            const isSelected = value === selectedValue;
            const isDisabled = !isString && !!opt.disabled;

            return (
              <TouchableOpacity
                key={value}
                style={[
                  styles.menuItem,
                  index < options.length - 1 && styles.borderBottom,
                  isDisabled && styles.disabledItem,
                ]}
                disabled={isDisabled}
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{
                  disabled: isDisabled,
                  selected: isSelected,
                }}
                onPress={() => {
                  onSelect(value);
                  onClose();
                }}
              >
                <View style={styles.iconContainer}>
                  {isSelected && !isDisabled && (
                    <Feather name="check" size={18} color="#000" />
                  )}
                </View>
                <Text
                  style={[
                    styles.optionText,
                    isSelected && styles.selectedOptionText,
                    isDisabled && styles.disabledOptionText,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.15)", // Light overlay
    justifyContent: "center",
    alignItems: "center",
  },
  menuContainer: {
    backgroundColor: "#FFF",
    width: width * 0.7,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    overflow: "hidden",
  },
  titleContainer: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
    alignItems: "center",
  },
  titleText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: "#FFF",
  },
  borderBottom: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },
  iconContainer: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  optionText: {
    fontSize: 16,
    color: "#1F2937",
  },
  selectedOptionText: {
    fontWeight: "500",
  },
  disabledItem: { backgroundColor: "#F8FAFC" },
  disabledOptionText: { color: "#94A3B8" },
});
