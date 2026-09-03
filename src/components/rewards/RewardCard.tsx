import React from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator } from "react-native";
import { CandyCard } from "../ui/CandyCard";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Ionicons } from "@expo/vector-icons";

interface RewardCardProps {
  id: string;
  name: string;
  iconUrl?: string | null;
  price: number;
  onRedeem?: () => void;
  isRedeeming?: boolean;
  showRedeemButton?: boolean;
}

export function RewardCard({
  id,
  name,
  iconUrl,
  price,
  onRedeem,
  isRedeeming = false,
  showRedeemButton = false,
}: RewardCardProps) {
  return (
    <CandyCard style={styles.card}>
      {/* Left: Icon Container */}
      <View style={styles.iconContainer}>
        {iconUrl ? (
          <Image
            source={{ uri: iconUrl }}
            style={styles.icon}
            resizeMode="contain"
          />
        ) : (
          <Ionicons
            name="gift-outline"
            size={32}
            color={Colors.light.primary}
          />
        )}
      </View>

      {/* Middle: Details */}
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>
        {showRedeemButton && (
          <TouchableOpacity
            style={[styles.redeemBtn, isRedeeming && styles.redeemBtnDisabled]}
            onPress={onRedeem}
            disabled={isRedeeming}
            activeOpacity={0.7}
          >
            {isRedeeming ? (
              <ActivityIndicator size="small" color="#F97316" />
            ) : (
              <Text style={styles.redeemBtnText}>Đổi thưởng</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Right: Price */}
      <View style={styles.priceContainer}>
        <Text style={styles.priceText}>{price}</Text>
        <Image
          source={{
            uri: "https://img.icons8.com/color/96/000000/star--v1.png",
          }}
          style={styles.starIcon}
          resizeMode="contain"
        />
      </View>
    </CandyCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingVertical: 16, // Override CandyCard padding if needed
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: "#F3F4F6", // Light gray like Image 1
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  icon: {
    width: 40,
    height: 40,
  },
  details: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    ...Typography.bodyLarge,
    fontWeight: "500",
    color: "#1F2937",
    marginBottom: 8,
  },
  redeemBtn: {
    backgroundColor: "#FFEDD5", // Light orange matching Image 1
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: "flex-start", // Fit to text
  },
  redeemBtnDisabled: {
    opacity: 0.6,
  },
  redeemBtnText: {
    ...Typography.bodySmall,
    color: "#F97316", // Orange text
    fontWeight: "bold",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
  },
  priceText: {
    ...Typography.h3,
    color: "#F97316", // Orange price
    fontWeight: "bold",
    marginRight: 4,
  },
  starIcon: {
    width: 24,
    height: 24,
  },
});
