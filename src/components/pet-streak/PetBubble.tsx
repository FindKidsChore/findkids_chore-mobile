import { useTranslation } from "../../i18n/useTranslation";
import LottieView from "lottie-react-native";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { PetStreakStatusDto } from "../../api/pet-streak/schemas";
import type { PetPosition } from "./pet-preferences";

const PET_SIZE = 240;
const SOURCE_SIZE = 512;
const ARTWORK = {
  1: {
    source: require("../../../assets/lottie/be-bong/be-bong-phrase1.json"),
    bounds: [176, 168, 338, 327],
  },
  2: {
    source: require("../../../assets/lottie/be-bong/be-bong-phrase2.json"),
    bounds: [166, 143, 344, 351],
  },
  3: {
    source: require("../../../assets/lottie/be-bong/be-bong-phrase3.json"),
    bounds: [145, 116, 369, 377],
  },
  frozen: {
    source: require("../../../assets/lottie/be-bong/be-bong-freezed.json"),
    bounds: [147, 134, 366, 360],
  },
};

export function getPetArtwork(pet: PetStreakStatusDto, size = PET_SIZE) {
  if (pet.phase === 0 || pet.state === "LOCKED" || pet.state === "LOST") {
    return undefined;
  }
  const key = pet.state === "FROZEN" ? "frozen" : pet.phase;
  // Bounds are the visible pixels across every animation frame, plus 2 px.
  const {
    source,
    bounds: [left, top, right, bottom],
  } = ARTWORK[key];
  const scale = size / SOURCE_SIZE;
  return {
    key,
    source,
    width: (right - left) * scale,
    height: (bottom - top) * scale,
    canvasX: -left * scale,
    canvasY: -top * scale,
  };
}

interface PetBubbleProps {
  pet: PetStreakStatusDto;
  name: string;
  artwork: NonNullable<ReturnType<typeof getPetArtwork>>;
  position: PetPosition;
  bounds: { left: number; top: number; right: number; bottom: number };
  onMove: (position: PetPosition) => void;
  onOpen: () => void;
}

export function PetBubble({
  pet,
  name,
  artwork,
  position,
  bounds,
  onMove,
  onOpen,
}: PetBubbleProps) {
  const { t } = useTranslation();
  const { left, top, right, bottom } = bounds;
  const x = useSharedValue(left);
  const y = useSharedValue(top);
  const startX = useSharedValue(left);
  const startY = useSharedValue(top);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    x.value = left + (right - left) * position.x;
    y.value = top + (bottom - top) * position.y;
  }, [bottom, left, position, right, top, x, y]);

  const pan = Gesture.Pan()
    .minDistance(8)
    .onStart(() => {
      startX.value = x.value;
      startY.value = y.value;
    })
    .onUpdate(({ translationX, translationY }) => {
      x.value = Math.min(right, Math.max(left, startX.value + translationX));
      y.value = Math.min(bottom, Math.max(top, startY.value + translationY));
    })
    .onEnd(() => {
      scheduleOnRN(onMove, {
        x: right > left ? (x.value - left) / (right - left) : position.x,
        y: bottom > top ? (y.value - top) / (bottom - top) : position.y,
      });
    });
  const tap = Gesture.Tap().onEnd((_event, success) => {
    if (success) scheduleOnRN(onOpen);
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));
  const frozen = pet.state === "FROZEN";
  const petName = name || t("pet.title");

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Animated.View
        style={[
          styles.bubble,
          { width: artwork.width, height: artwork.height },
          style,
        ]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          frozen ? t("pet.bubbleFrozen", { name: petName }) : petName
        }
        accessibilityHint={t("pet.open")}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          if (nativeEvent.actionName === "activate") onOpen();
        }}
      >
        <LottieView
          key={artwork.key}
          source={artwork.source}
          resizeMode="contain"
          style={[
            styles.animation,
            { left: artwork.canvasX, top: artwork.canvasY },
          ]}
          autoPlay={!reduceMotion}
          loop={!reduceMotion}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
  animation: { position: "absolute", width: PET_SIZE, height: PET_SIZE },
});
