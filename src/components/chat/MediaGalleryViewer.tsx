import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { Image as ExpoImage } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ionicons } from "@expo/vector-icons";
import { MediaAsset } from "./MessageBubble";
import { Colors } from "../../constants/Colors";

const { width, height } = Dimensions.get("window");

export interface GalleryMediaItem extends MediaAsset {
  timestamp?: string;
  isMe?: boolean;
}

interface MediaGalleryViewerProps {
  media: GalleryMediaItem[];
  initialIndex: number;
  onClose: () => void;
}

const GalleryVideoItem = ({
  url,
  isVisible,
}: {
  url: string;
  isVisible: boolean;
}) => {
  const player = useVideoPlayer(url, (p) => {
    p.loop = true;
  });

  useEffect(() => {
    if (isVisible) {
      player.play();
    } else {
      player.pause();
    }
  }, [isVisible, player]);

  return (
    <VideoView
      style={{ width, height: "100%" }}
      player={player}
      contentFit="contain"
      nativeControls={true}
    />
  );
};

export const MediaGalleryViewer = ({
  media,
  initialIndex,
  onClose,
}: MediaGalleryViewerProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const currentItem = media[currentIndex];

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    if (
      roundIndex !== currentIndex &&
      roundIndex >= 0 &&
      roundIndex < media.length
    ) {
      setCurrentIndex(roundIndex);
    }
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: GalleryMediaItem;
    index: number;
  }) => {
    return (
      <View
        style={{
          width,
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {item.type === "video" ? (
          <GalleryVideoItem url={item.url} isVisible={currentIndex === index} />
        ) : (
          <ExpoImage
            source={item.url}
            style={{ width, height: "100%" }}
            contentFit="contain"
            transition={200}
          />
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)" }}>
        <SafeAreaView style={{ flex: 1 }}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-2 absolute top-0 w-full z-10 pt-12 bg-black/40">
            <View className="flex-row items-center flex-1">
              <TouchableOpacity onPress={onClose} className="mr-4 p-2">
                <Ionicons name="chevron-back" size={28} color="white" />
              </TouchableOpacity>
              {currentItem?.timestamp ? (
                <Text className="text-white/80 text-sm font-medium">
                  {currentItem.timestamp}
                </Text>
              ) : null}
            </View>

            <View className="flex-row items-center">
              <TouchableOpacity className="p-2 mr-2">
                <Ionicons name="download-outline" size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity className="p-2">
                <Ionicons name="ellipsis-vertical" size={24} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Body: ScrollView for Swipe */}
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: width * initialIndex, y: 0 }}
            onMomentumScrollEnd={handleScroll}
          >
            {media.map((item, index) => {
              // Chỉ load video hiện tại và 2 video kề cạnh để tránh tràn RAM / giật lag khi mở
              const isNear = Math.abs(currentIndex - index) <= 1;
              return (
                <View
                  key={item.id + "_" + index}
                  style={{
                    width,
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {item.type === "video" ? (
                    isNear ? (
                      <GalleryVideoItem
                        url={item.url}
                        isVisible={currentIndex === index}
                      />
                    ) : (
                      <View
                        style={{ flex: 1, width, backgroundColor: "black" }}
                      />
                    )
                  ) : (
                    <ExpoImage
                      source={item.url}
                      style={{ width, height: "100%" }}
                      contentFit="contain"
                      transition={200}
                    />
                  )}
                </View>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
};
