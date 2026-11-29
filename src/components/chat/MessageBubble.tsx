import { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  DeviceEventEmitter,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useVideoPlayer, VideoView } from "expo-video";
import { Image as ExpoImage } from "expo-image";
import { Pressable } from "react-native";
import { AvatarImage } from "../ui/AvatarImage";

const AudioMessage = ({ url, isMe }: { url: string; isMe: boolean }) => {
  // Bọc url vào trong object { uri: ... } để React Native hiểu đây có thể là Remote URL (CloudFront) hoặc Local URI (file://)
  const player = useAudioPlayer(url ? { uri: url } : null);
  const status = useAudioPlayerStatus(player);

  const duration = Math.max(0, status?.duration || 0);
  const currentTime = Math.max(0, status?.currentTime || 0);
  const progress = duration > 0 ? currentTime / duration : 0;
  const bars = [3, 5, 4, 2, 6, 4, 3, 2, 5, 3];

  const togglePlay = async () => {
    if (!player) return;
    if (player.playing) {
      player.pause();
    } else {
      // Nếu đã chạy hết (hoặc gần hết), tua lại từ đầu
      if (duration > 0 && currentTime >= duration - 0.1) {
        await player.seekTo(0);
      }
      player.play();
    }
  };

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem.toString().padStart(2, "0")}`;
  };

  return (
    <View className="flex-row items-center justify-between min-w-[140px]">
      <Pressable onPress={togglePlay}>
        <Ionicons
          name={player?.playing ? "pause" : "play"}
          size={20}
          color={isMe ? "white" : Colors.parent.primary}
          className={`mr-2 bg-${isMe ? "white/20" : "slate-100"} rounded-full p-2`}
        />
      </Pressable>
      <View className="flex-row items-center mx-2 gap-[2px] flex-1 h-6">
        {bars.map((h, i) => {
          const isPassed = i / bars.length <= progress;
          let bgColor = isPassed
            ? isMe
              ? "bg-white"
              : "bg-lime-500"
            : isMe
              ? "bg-white/40"
              : "bg-slate-300";

          return (
            <View
              key={i}
              className={`w-[3px] rounded-full ${bgColor}`}
              style={{ height: h * 3 }}
            />
          );
        })}
      </View>
      <Text
        className={`font-bold text-xs ml-2 ${isMe ? "text-white" : "text-slate-800"}`}
      >
        {formatTime(currentTime > 0 ? currentTime : duration)}
      </Text>
    </View>
  );
};

export interface MediaAsset {
  id: string;
  type: "image" | "video";
  url: string;
  width?: number;
  height?: number;
  isUploading?: boolean;
}

export interface Message {
  id: string;
  sender: string;
  content: string;
  isMe: boolean;
  avatar?: string;
  timestamp: string;
  type?: "text" | "audio" | "image" | "video" | "media_group" | "call";
  duration?: string;
  isNew?: boolean;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  createdAt?: string;
  timeDivider?: string;
  isRead?: boolean;
  readByAvatars?: string[];
  mediaWidth?: number;
  mediaHeight?: number;
  isUploading?: boolean;
  mediaAssets?: MediaAsset[]; // Cho trường hợp media_group
}

// Loại bỏ hàm calculateMediaStyle tĩnh ở cấp global vì ta cần dùng trong Hook

const ImageMessage = ({
  msg,
  isLast,
  onPressMedia,
}: {
  msg: Message;
  isLast: boolean;
  onPressMedia?: (id: string) => void;
}) => {
  const [aspectRatio, setAspectRatio] = useState(
    msg.mediaWidth && msg.mediaHeight
      ? msg.mediaWidth / msg.mediaHeight
      : undefined,
  );

  const style = useMemo(() => {
    if (aspectRatio) {
      const maxWidth = 250;
      let finalWidth = maxWidth;
      let finalHeight = maxWidth / aspectRatio;
      if (finalHeight > 400) {
        finalHeight = 400;
        finalWidth = 400 * aspectRatio;
      }
      return { width: finalWidth, height: finalHeight };
    }
    return { width: 250, height: 250 }; // Fallback trước khi load
  }, [aspectRatio]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressMedia?.(msg.id)}
      style={style}
      className={`overflow-hidden bg-slate-100 items-center justify-center rounded-2xl ${
        msg.isMe && isLast ? "rounded-br-sm" : ""
      } ${!msg.isMe && isLast ? "rounded-bl-sm" : ""}`}
    >
      <ExpoImage
        source={msg.content}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        blurRadius={msg.isUploading ? 15 : 0}
        transition={300}
        onLoad={(e) => {
          if (!aspectRatio) {
            setAspectRatio(e.source.width / e.source.height);
          }
        }}
      />
      {msg.isUploading && (
        <View className="absolute inset-0 z-30 items-center justify-center pointer-events-none">
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const VideoMessage = ({
  msg,
  isLast,
  onPressMedia,
}: {
  msg: Message;
  isLast: boolean;
  onPressMedia?: (id: string) => void;
}) => {
  // Lấy tỉ lệ từ server truyền về, nếu không có thì null (để tự dò)
  const serverRatio =
    msg.mediaWidth && msg.mediaHeight ? msg.mediaWidth / msg.mediaHeight : null;
  const [aspectRatio, setAspectRatio] = useState<number | null>(serverRatio);

  const player = useVideoPlayer(msg.content, (p) => {
    p.loop = false;
  });

  const [isPlaying, setIsPlaying] = useState(player.playing);

  useEffect(() => {
    const sub = player.addListener("playingChange", (e) => {
      setIsPlaying(e.isPlaying);
    });
    return () => sub.remove();
  }, [player]);

  // Ngăn phát nhiều video cùng lúc: lắng nghe sự kiện từ các video khác
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      "PAUSE_OTHER_VIDEOS",
      (id: string) => {
        if (id !== msg.id && player.playing) {
          player.pause();
        }
      },
    );
    return () => sub.remove();
  }, [player, msg.id]);

  const style = useMemo(() => {
    const ratio = aspectRatio || 9 / 16; // Mặc định video dọc nếu chưa load kịp
    const maxWidth = 250;
    let finalWidth = maxWidth;
    let finalHeight = maxWidth / ratio;

    if (finalHeight > 400) {
      finalHeight = 400;
      finalWidth = 400 * ratio;
    }

    return { width: finalWidth, height: finalHeight };
  }, [aspectRatio]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPressMedia?.(msg.id)}
      style={style}
      className={`overflow-hidden bg-slate-900 items-center justify-center relative rounded-2xl ${
        msg.isMe && isLast ? "rounded-br-sm" : ""
      } ${!msg.isMe && isLast ? "rounded-bl-sm" : ""}`}
    >
      <VideoView
        style={{
          width: "100%",
          height: "100%",
          opacity: msg.isUploading ? 0.5 : 1,
        }}
        player={player}
        contentFit="contain"
        nativeControls={false}
      />

      {/* Hiển thị vòng xoay loading khi đang upload */}
      {msg.isUploading && (
        <View className="absolute inset-0 z-30 items-center justify-center pointer-events-none">
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      )}

      {/* Dùng ExpoImage tàng hình để lợi dụng tính năng tự động xoay (rotation) lấy tỉ lệ gốc */}
      {!serverRatio && !aspectRatio && (
        <ExpoImage
          source={msg.content}
          style={{ width: 0, height: 0, opacity: 0, position: "absolute" }}
          onLoad={(e) => {
            if (e.source.width && e.source.height) {
              setAspectRatio(e.source.width / e.source.height);
            }
          }}
        />
      )}

      {/* Lớp màng để bấm vào nền sẽ mở Gallery */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => onPressMedia?.(msg.id)}
        className="absolute inset-0 z-10"
      />

      {/* Nút Play/Pause nằm đè lên trên */}
      {!msg.isUploading && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (isPlaying) {
              player.pause();
            } else {
              // Báo cho các video khác biết để chúng tự dừng lại
              DeviceEventEmitter.emit("PAUSE_OTHER_VIDEOS", msg.id);

              if (
                player.duration > 0 &&
                player.currentTime >= player.duration - 0.1
              ) {
                player.replay();
                player.play();
              } else {
                player.play();
              }
            }
          }}
          className="absolute z-20 bg-black/50 w-12 h-12 rounded-full items-center justify-center"
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={24}
            color="white"
            style={{ marginLeft: isPlaying ? 0 : 2 }}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const GridVideoItem = ({
  url,
  isUploading,
}: {
  url: string;
  isUploading?: boolean;
}) => {
  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
    p.pause();
  });

  return (
    <View
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "black",
        opacity: isUploading ? 0.5 : 1,
      }}
      className="items-center justify-center"
    >
      <VideoView
        style={{ width: "100%", height: "100%" }}
        player={player}
        contentFit="cover"
        nativeControls={false}
      />
      <View className="absolute bg-black/50 p-2 rounded-full">
        <Ionicons name="play" size={20} color="white" />
      </View>
    </View>
  );
};

const MediaGroupMessage = ({
  msg,
  isLast,
  onPressMedia,
}: {
  msg: Message;
  isLast: boolean;
  onPressMedia?: (id: string) => void;
}) => {
  const assets = msg.mediaAssets || [];
  if (assets.length === 0) return null;

  const [ratios, setRatios] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    assets.forEach((a) => {
      if (a.width && a.height) init[a.id] = a.width / a.height;
    });
    return init;
  });

  const handleLoad = (id: string, width: number, height: number) => {
    setRatios((prev) => {
      if (prev[id]) return prev;
      return { ...prev, [id]: width / height };
    });
  };

  const getRatio = (asset: MediaAsset) => {
    if (ratios[asset.id]) return ratios[asset.id];
    return asset.type === "video" ? 16 / 9 : 1; // Mặc định cho tới khi load
  };

  const renderAsset = (
    asset: MediaAsset,
    flexRatio: number = 1,
    overlayCount?: number,
  ) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onPressMedia?.(asset.id)}
        style={{
          flex: flexRatio,
          height: "100%",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {asset.type === "video" ? (
          <>
            <GridVideoItem url={asset.url} isUploading={asset.isUploading} />
            {/* Dùng ExpoImage tàng hình để lợi dụng tính năng tự động xoay (rotation) lấy tỉ lệ gốc */}
            <ExpoImage
              source={asset.url}
              style={{ width: 0, height: 0, opacity: 0, position: "absolute" }}
              onLoad={(e) =>
                handleLoad(asset.id, e.source.width, e.source.height)
              }
            />
          </>
        ) : (
          <ExpoImage
            source={asset.url}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            blurRadius={asset.isUploading ? 15 : 0}
            transition={300}
            onLoad={(e) =>
              handleLoad(asset.id, e.source.width, e.source.height)
            }
          />
        )}
        {overlayCount !== undefined && overlayCount > 0 && (
          <View className="absolute inset-0 bg-black/50 items-center justify-center">
            <Text className="text-white text-2xl font-bold">
              +{overlayCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const len = assets.length;
  const containerWidth = 260;

  // Tính toán chiều cao các hàng dựa trên tỷ lệ
  let content = null;

  if (len === 2) {
    const r0 = getRatio(assets[0]);
    const r1 = getRatio(assets[1]);
    const avgRatio = (r0 + r1) / 2;
    const rowHeight = Math.max(
      140,
      Math.min(Math.round(containerWidth / 2 / avgRatio), 220),
    );

    content = (
      <View
        style={{
          flexDirection: "row",
          gap: 2,
          height: rowHeight,
          width: "100%",
        }}
      >
        {renderAsset(assets[0], 1)}
        {renderAsset(assets[1], 1)}
      </View>
    );
  } else if (len === 3) {
    const r0 = getRatio(assets[0]);
    const r1 = getRatio(assets[1]);
    const r2 = getRatio(assets[2]);
    const row1Height = Math.max(
      140,
      Math.min(Math.round(containerWidth / r0), 200),
    );
    const avgBottomRatio = (r1 + r2) / 2;
    const row2Height = Math.max(
      100,
      Math.min(Math.round(containerWidth / 2 / avgBottomRatio), 150),
    );

    content = (
      <View style={{ gap: 2, width: "100%" }}>
        <View style={{ height: row1Height, width: "100%" }}>
          {renderAsset(assets[0], 1)}
        </View>
        <View
          style={{
            flexDirection: "row",
            gap: 2,
            height: row2Height,
            width: "100%",
          }}
        >
          {renderAsset(assets[1], 1)}
          {renderAsset(assets[2], 1)}
        </View>
      </View>
    );
  } else if (len >= 4) {
    const r0 = getRatio(assets[0]);
    const r1 = getRatio(assets[1]);
    const r2 = getRatio(assets[2]);
    const r3 = getRatio(assets[3]);
    const avgRatio = (r0 + r1 + r2 + r3) / 4;
    const rowHeight = Math.max(
      125,
      Math.min(Math.round(containerWidth / 2 / avgRatio), 180),
    );

    content = (
      <View style={{ gap: 2, width: "100%" }}>
        <View
          style={{
            flexDirection: "row",
            gap: 2,
            height: rowHeight,
            width: "100%",
          }}
        >
          {renderAsset(assets[0], 1)}
          {renderAsset(assets[1], 1)}
        </View>
        <View
          style={{
            flexDirection: "row",
            gap: 2,
            height: rowHeight,
            width: "100%",
          }}
        >
          {renderAsset(assets[2], 1)}
          {renderAsset(assets[3], 1, len - 4)}
        </View>
      </View>
    );
  }

  return (
    <View
      style={{ width: containerWidth }}
      className={`overflow-hidden bg-slate-100 rounded-2xl ${
        msg.isMe && isLast ? "rounded-br-sm" : ""
      } ${!msg.isMe && isLast ? "rounded-bl-sm" : ""}`}
    >
      {content}
    </View>
  );
};

export const MessageBubble = ({
  msg,
  isGroup,
  onPressMedia,
}: {
  msg: Message;
  isGroup: boolean;
  onPressMedia?: (id: string) => void;
}) => {
  const scale = useSharedValue(msg.isNew ? 0 : 1);

  useEffect(() => {
    if (msg.isNew) {
      scale.value = withTiming(1, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    }
  }, [msg.isNew]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const isFirst = msg.isFirstInGroup !== false;
  const isLast = msg.isLastInGroup !== false;

  return (
    <View className={isLast ? "mb-4" : "mb-1"}>
      {msg.timeDivider && (
        <View className="items-center mt-6 mb-4">
          <Text className="text-[13px] font-medium text-slate-400">
            {msg.timeDivider}
          </Text>
        </View>
      )}
      <Animated.View
        style={[
          animatedStyle,
          { transformOrigin: msg.isMe ? "bottom right" : "bottom left" },
        ]}
        className={`flex-row ${msg.isMe ? "justify-end" : "justify-start"} items-end px-2`}
      >
        {!msg.isMe &&
          (isLast ? (
            <View className="mr-2 mb-1 h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200">
              <AvatarImage
                uri={msg.avatar}
                fallback={<Ionicons name="person" size={16} color="#64748B" />}
              />
            </View>
          ) : (
            <View className="w-8 mr-2" /> // placeholder để căn chỉnh
          ))}
        <View
          className={`max-w-[75%] ${
            msg.type === "image" ||
            msg.type === "video" ||
            msg.type === "media_group"
              ? ""
              : `px-4 py-3 rounded-2xl ${
                  msg.isMe
                    ? `bg-lime-500/50 ${isLast ? "rounded-br-sm" : ""}`
                    : `bg-white border border-slate-100 ${
                        isLast ? "rounded-bl-sm" : ""
                      }`
                }`
          }`}
          style={
            !msg.isMe &&
            msg.type !== "image" &&
            msg.type !== "video" &&
            msg.type !== "media_group"
              ? {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }
              : {}
          }
        >
          {!msg.isMe && isGroup && isFirst && (
            <Text className="text-[12px] font-bold text-slate-400 mb-1">
              {msg.sender}
            </Text>
          )}
          {msg.type === "call" ? (
            <View>
              <Text className="text-[15px] text-slate-800 font-medium">
                {msg.content}
              </Text>
              {msg.duration && (
                <View className="flex-row items-center gap-2 mt-1">
                  <Ionicons
                    name="call-outline"
                    size={16}
                    color={Colors.parent.primary}
                  />
                  <Text className="text-[13px] text-slate-500">
                    {msg.duration}
                  </Text>
                </View>
              )}
            </View>
          ) : msg.type === "audio" ? (
            <AudioMessage url={msg.content} isMe={msg.isMe} />
          ) : msg.type === "image" ? (
            <ImageMessage
              msg={msg}
              isLast={isLast}
              onPressMedia={onPressMedia}
            />
          ) : msg.type === "video" ? (
            <VideoMessage
              msg={msg}
              isLast={isLast}
              onPressMedia={onPressMedia}
            />
          ) : msg.type === "media_group" ? (
            <MediaGroupMessage
              msg={msg}
              isLast={isLast}
              onPressMedia={onPressMedia}
            />
          ) : (
            <Text className="text-[15px] text-slate-800 font-medium">
              {msg.content}
            </Text>
          )}
          <View className="flex-row items-center justify-end mt-1 gap-1">
            <Text className="text-[10px] text-slate-600">{msg.timestamp}</Text>
            {msg.isMe && msg.type !== "call" && (
              <Ionicons
                name={msg.isRead ? "checkmark-done" : "checkmark"}
                size={14}
                color={Colors.parent.primary}
              />
            )}
          </View>
        </View>
      </Animated.View>

      {/* Hiển thị Avatar Seen (Read Receipts) - thả xuống dòng tin nhắn */}
      {msg.isMe && msg.readByAvatars && msg.readByAvatars.length > 0 && (
        <View className="flex-row justify-end px-2 mt-0.5 gap-[2px]">
          {msg.readByAvatars.map((url, i) => (
            <Image
              key={i}
              source={{ uri: url }}
              className="w-[18px] h-[18px] rounded-full bg-slate-200 border border-white"
            />
          ))}
        </View>
      )}
    </View>
  );
};
