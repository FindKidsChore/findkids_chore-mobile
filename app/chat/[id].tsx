import { mergeChatMessage } from "../../src/utils/chat-pages";
import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  LayoutAnimation,
  Alert,
} from "react-native";
import {
  MessageBubble,
  Message,
  MediaAsset,
} from "../../src/components/chat/MessageBubble";
import { ChatHeader } from "../../src/components/chat/ChatHeader";
import { ChatInputFooter } from "../../src/components/chat/ChatInputFooter";
import { QuickReplies } from "../../src/components/chat/QuickReplies";
import {
  MediaGalleryViewer,
  GalleryMediaItem,
} from "../../src/components/chat/MediaGalleryViewer";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";
import {
  useQueryClient,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { getCallHistory } from "../../src/services/callHistoryService";
import { callToChatMessage } from "../../src/utils/call-chat-messages";
import { useAuthStore, APP_ROLES } from "../../src/store/useAuthStore";

const formatTimeDivider = (dateString: string) => {
  const date = new Date(dateString);
  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return `${time} HÔM NAY`;
  }

  const isCurrentYear = date.getFullYear() === now.getFullYear();

  const dayOfWeek = date.getDay();
  const dayStr = dayOfWeek === 0 ? "CN" : `THỨ ${dayOfWeek + 1}`;

  const currentDay = now.getDay() || 7;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - currentDay + 1);

  const nextMonday = new Date(monday);
  nextMonday.setDate(monday.getDate() + 7);

  const isThisWeek = date >= monday && date < nextMonday;

  if (isThisWeek) {
    return `${time}, ${dayStr}`;
  }

  if (isCurrentYear) {
    return `${time} ${date.getDate()} THG ${date.getMonth() + 1}`;
  }

  return `${time} ${date.getDate()} THG ${date.getMonth() + 1}, ${date.getFullYear()}`;
};
import { useSocket } from "../../src/hooks/useSocket";
import {
  chatControllerGetMessages,
  useChatControllerSendMessage,
  useChatControllerMarkAsRead,
  getChatControllerGetMessagesQueryKey,
  getChatControllerGetThreadsQueryKey,
} from "../../src/api/chat/chat";
import { useUploadControllerGetPresignedUrls } from "../../src/api/upload/upload";
import { ensureUploadedUrl } from "../../src/api/upload";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { ActivityIndicator } from "react-native";
import { TypingIndicator } from "../../src/components/chat/TypingIndicator";
import { callControllerGetToken } from "../../src/api/chat-call-webrtc/chat-call-webrtc";
import { useCallStore } from "../../src/store/useCallStore";
import {
  createCallId,
  requestCallPermissions,
  type LiveKitTokenResponse,
} from "../../src/services/callService";

export default function ChatRoomScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const chatId = params.id as string;
  const chatName = (params.name as string) || "Chat";
  const chatAvatar = params.avatar as string;
  const isGroup = params.isGroup === "true";

  const [message, setMessage] = useState("");
  const [isMenuExpanded, setIsMenuExpanded] = useState(true);
  const { role, userId, name } = useAuthStore();
  const [isAudioMode, setIsAudioMode] = useState(role === APP_ROLES.KID);
  const [isRecording, setIsRecording] = useState(false);

  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleMenu = (expanded: boolean) => {
    LayoutAnimation.configureNext({
      duration: 350,
      create: { type: "easeInEaseOut", property: "opacity" },
      update: { type: "spring", springDamping: 0.8 },
      delete: { type: "easeInEaseOut", property: "opacity" },
    });
    setIsMenuExpanded(expanded);
  };

  const callStatus = useCallStore((state) => state.status);
  const setPreparingCall = useCallStore((state) => state.setPreparingCall);
  const setOutgoingCall = useCallStore((state) => state.setOutgoingCall);
  const setCallCredentials = useCallStore((state) => state.setCredentials);
  const setTerminalStatus = useCallStore((state) => state.setTerminalStatus);
  const resetCallState = useCallStore((state) => state.resetCallState);

  const handleCall = async (type: "AUDIO" | "VIDEO") => {
    if (useCallStore.getState().status !== "IDLE") return;
    const callId = createCallId(userId || "anonymous");
    const session = {
      callId,
      threadId: chatId,
      roomName: chatId,
      callerId: userId || "",
      callerName: name || "Người thân",
      displayName: chatName,
      displayAvatarUrl: chatAvatar,
      callType: type,
      callMode: isGroup ? ("GROUP" as const) : ("DIRECT" as const),
    };
    setPreparingCall(session);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (!socket?.connected || !userId) {
        Alert.alert(
          "Chưa thể gọi",
          "Kết nối thời gian thực đang gián đoạn. Vui lòng thử lại sau.",
        );
        resetCallState();
        return;
      }

      const hasPermissions = await requestCallPermissions(type);
      if (!hasPermissions) {
        Alert.alert(
          "Cần quyền thiết bị",
          type === "VIDEO"
            ? "Hãy cho phép sử dụng micrô và camera để bắt đầu cuộc gọi."
            : "Hãy cho phép sử dụng micrô để bắt đầu cuộc gọi.",
        );
        resetCallState();
        return;
      }

      // Lấy token trước khi phát chuông để tránh tạo cuộc gọi ma khi API lỗi.
      const response = (await callControllerGetToken({
        roomName: chatId,
      })) as unknown as LiveKitTokenResponse;
      setOutgoingCall(session);
      setCallCredentials({ token: response.token, wsUrl: response.wsUrl });
      socket.emit("call_initiate", session);

      router.push({
        pathname: "/call",
        params: { callId },
      });
    } catch (error) {
      console.error("Lỗi khi lấy token LiveKit:", error);
      setTerminalStatus(
        "FAILED",
        "Không thể bắt đầu cuộc gọi. Vui lòng thử lại.",
      );
      Alert.alert(
        "Không thể gọi",
        "Kết nối cuộc gọi thất bại. Vui lòng thử lại.",
      );
      setTimeout(resetCallState, 1_200);
    }
  };

  const queryClient = useQueryClient();
  const callHistoryKey = ["callHistory"];
  const { data: callHistory } = useQuery({
    queryKey: callHistoryKey,
    queryFn: getCallHistory,
    enabled: !!chatId,
  });
  useFocusEffect(
    useCallback(() => {
      void queryClient.invalidateQueries({ queryKey: callHistoryKey });
    }, [queryClient]),
  );
  const {
    data: messagesResponse,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["chatControllerGetMessages", chatId],
    queryFn: ({ pageParam, signal }) =>
      chatControllerGetMessages(
        chatId,
        { limit: 20, lastKey: (pageParam as string) || undefined },
        signal,
      ),
    getNextPageParam: (lastPage: any) => lastPage?.lastKey || null,
    initialPageParam: "",
    enabled: !!chatId,
  });

  const { socket } = useSocket();

  // Local map cache cho thông tin user
  const { data: familyData } = useFamilyControllerGetFamilyDetails();
  const memberMap = useMemo(() => {
    const map: Record<string, { name: string; avatarUrl?: string }> = {};
    if (familyData?.members) {
      familyData.members.forEach((m) => {
        map[m.id] = { name: m.name, avatarUrl: m.avatarUrl };
      });
    }
    return map;
  }, [familyData]);

  const isInitialLoad = useRef(true);
  const seenMessageIds = useRef<Set<string>>(new Set());

  // Lắng nghe sự kiện tin nhắn mới từ WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = async (newMessage: any) => {
      if (newMessage?.threadId !== chatId || !newMessage.messageId) return;
      if (newMessage.senderId) {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(newMessage.senderId);
          return next;
        });
      }

      const key = ["chatControllerGetMessages", chatId];
      if (queryClient.isFetching({ queryKey: key, exact: true })) {
        // Join the existing fetch; applying the event first could let an older response overwrite it.
        await queryClient.refetchQueries(
          { queryKey: key, exact: true, type: "active" },
          { cancelRefetch: false },
        );
      }
      if (!queryClient.getQueryData(key)) {
        void queryClient.invalidateQueries({ queryKey: key });
      } else {
        queryClient.setQueryData(key, (old: any) =>
          mergeChatMessage(old, newMessage),
        );
      }
      void queryClient.invalidateQueries({
        queryKey: getChatControllerGetThreadsQueryKey(),
      });
    };

    const handleUserTyping = ({
      threadId,
      userId: typingUserId,
      isTyping,
    }: {
      threadId: string;
      userId: string;
      isTyping: boolean;
    }) => {
      if (threadId !== chatId) return;
      setTypingUsers((prev) => {
        const next = new Set(prev);
        if (isTyping) next.add(typingUserId);
        else next.delete(typingUserId);
        return next;
      });
    };

    const handleMessageStatusUpdate = (data: any) => {
      if (data?.threadId !== chatId) return;
      queryClient.setQueryData(
        ["chatControllerGetMessages", chatId],
        (oldData: any) => {
          if (!oldData || !oldData.pages || oldData.pages.length === 0)
            return oldData;

          const newPages = [...oldData.pages];
          const firstPage = newPages[0];

          if (!Array.isArray(firstPage)) {
            const previous = firstPage.readReceipts?.[data.userId];
            if (previous === data.messageId) return oldData;
            if (previous) {
              const rows = oldData.pages.flatMap((p: any) =>
                Array.isArray(p) ? p : p.messages,
              );
              const prevIndex = rows.findIndex(
                (m: any) => m.messageId === previous,
              );
              const nextIndex = rows.findIndex(
                (m: any) => m.messageId === data.messageId,
              );
              if (prevIndex >= 0 && nextIndex > prevIndex) return oldData;
            }
            newPages[0] = {
              ...firstPage,
              readReceipts: {
                ...(firstPage.readReceipts || {}),
                [data.userId]: data.messageId,
              },
            };
          }

          return {
            ...oldData,
            pages: newPages,
          };
        },
      );
    };

    const reconcile = () => {
      void queryClient.invalidateQueries({
        queryKey: ["chatControllerGetMessages", chatId],
      });
    };
    socket.on("connect", reconcile);
    socket.on("receive_message", handleNewMessage);
    socket.on("user_typing", handleUserTyping);
    socket.on("message_status_update", handleMessageStatusUpdate);

    return () => {
      socket.off("connect", reconcile);
      socket.off("receive_message", handleNewMessage);
      socket.off("user_typing", handleUserTyping);
      socket.off("message_status_update", handleMessageStatusUpdate);
    };
  }, [socket, chatId, queryClient, userId]);

  const { mutateAsync: sendMediaMessage } = useChatControllerSendMessage();
  // Per-call promises settle even if another send starts before this one completes.
  const sendMessageAPI = (
    args: Parameters<typeof sendMediaMessage>[0],
    handlers: {
      onSuccess: (saved: Awaited<ReturnType<typeof sendMediaMessage>>) => void;
      onError: () => void;
    },
  ) => {
    void sendMediaMessage(args).then(handlers.onSuccess, handlers.onError);
  };
  const { mutate: markAsRead } = useChatControllerMarkAsRead();
  const { mutateAsync: getPresignedUrls } =
    useUploadControllerGetPresignedUrls();

  const messages: Message[] = useMemo(() => {
    if (!messagesResponse?.pages) return [];

    // Safely extract and flatten messages from all pages
    const rawMessages = messagesResponse.pages.flatMap((page: any) => {
      return Array.isArray(page) ? page : page.messages || [];
    });

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) return [];

    const firstPage = messagesResponse.pages[0] as any;
    const readReceipts =
      !Array.isArray(firstPage) && firstPage?.readReceipts
        ? firstPage.readReceipts
        : {};

    const readIndices = new Map<string, number>();
    Object.entries(readReceipts).forEach(([uid, lastReadMsgId]) => {
      if (uid !== userId) {
        const idx = rawMessages.findIndex(
          (m: any) => m.messageId === lastReadMsgId,
        );
        if (idx !== -1) readIndices.set(uid, idx);
      }
    });

    const parsedMessages: Message[] = rawMessages.map((msg: any, i: number) => {
      const isMe = msg.senderId === userId;
      const senderInfo = memberMap[msg.senderId];

      let senderName = chatName;
      let avatar = isMe ? undefined : chatAvatar;

      if (senderInfo) {
        senderName = isMe ? "Mình" : senderInfo.name;
        avatar = isMe ? undefined : senderInfo.avatarUrl || avatar;
      } else if (isMe) {
        senderName = "Mình";
      }

      let isRead = false;
      const readByAvatars: string[] = [];

      if (isMe) {
        for (const [uid, readIdx] of readIndices.entries()) {
          if (i >= readIdx) isRead = true;
          if (i === readIdx) {
            const userAvatar = memberMap[uid]?.avatarUrl;
            if (userAvatar) readByAvatars.push(userAvatar);
          }
        }
      }

      return {
        id: msg.messageId,
        sender: senderName,
        avatar: avatar,
        content: msg.content,
        isMe,
        timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        type: (msg.type?.toLowerCase() as any) || "text",
        createdAt: msg.createdAt, // Tạm giữ lại để so sánh nếu cần
        isRead,
        readByAvatars,
        mediaWidth: msg.mediaWidth,
        mediaHeight: msg.mediaHeight,
        isUploading: msg.isUploading,
      };
    });

    const groupedMessages: Message[] = [];
    let i = 0;
    while (i < parsedMessages.length) {
      const currentMsg = parsedMessages[i];

      if (currentMsg.type === "image" || currentMsg.type === "video") {
        const mediaAssets: MediaAsset[] = [
          {
            id: currentMsg.id,
            type: currentMsg.type as "image" | "video",
            url: currentMsg.content,
            width: currentMsg.mediaWidth,
            height: currentMsg.mediaHeight,
            isUploading: currentMsg.isUploading,
          },
        ];

        let j = i + 1;
        while (j < parsedMessages.length) {
          const nextMsg = parsedMessages[j];
          if (
            (nextMsg.type === "image" || nextMsg.type === "video") &&
            nextMsg.isMe === currentMsg.isMe &&
            nextMsg.sender === currentMsg.sender
          ) {
            const timeDiff =
              new Date(parsedMessages[j - 1].createdAt as string).getTime() -
              new Date(nextMsg.createdAt as string).getTime();
            if (timeDiff < 2000) {
              // Threshold 2s cho multi upload
              mediaAssets.push({
                id: nextMsg.id,
                type: nextMsg.type as "image" | "video",
                url: nextMsg.content,
                width: nextMsg.mediaWidth,
                height: nextMsg.mediaHeight,
                isUploading: nextMsg.isUploading,
              });
              j++;
            } else {
              break;
            }
          } else {
            break;
          }
        }

        if (mediaAssets.length > 1) {
          const groupMsg: Message = {
            ...currentMsg,
            type: "media_group",
            mediaAssets: mediaAssets.reverse(), // Đảo ngược để ảnh cũ nhất render trước trên lưới
          };
          groupedMessages.push(groupMsg);
          i = j;
          continue;
        }
      }

      groupedMessages.push(currentMsg);
      i++;
    }

    for (let i = 0; i < groupedMessages.length; i++) {
      const currentMsg = groupedMessages[i];
      const nextMsg = groupedMessages[i + 1]; // older message (visually ABOVE)
      const prevMsg = groupedMessages[i - 1]; // newer message (visually BELOW)

      const isSameSenderAsOlder =
        nextMsg &&
        nextMsg.isMe === currentMsg.isMe &&
        nextMsg.sender === currentMsg.sender;
      const isCloseToOlder =
        nextMsg &&
        new Date(currentMsg.createdAt as string).getTime() -
          new Date(nextMsg.createdAt as string).getTime() <
          60000;

      const isSameSenderAsNewer =
        prevMsg &&
        prevMsg.isMe === currentMsg.isMe &&
        prevMsg.sender === currentMsg.sender;
      const isCloseToNewer =
        prevMsg &&
        new Date(prevMsg.createdAt as string).getTime() -
          new Date(currentMsg.createdAt as string).getTime() <
          60000;

      currentMsg.isFirstInGroup = !(isSameSenderAsOlder && isCloseToOlder);
      currentMsg.isLastInGroup = !(isSameSenderAsNewer && isCloseToNewer);

      const timeDiff = nextMsg
        ? new Date(currentMsg.createdAt as string).getTime() -
          new Date(nextMsg.createdAt as string).getTime()
        : Infinity;

      const msgDate = new Date(currentMsg.createdAt as string);
      const now = new Date();
      const isToday =
        msgDate.getDate() === now.getDate() &&
        msgDate.getMonth() === now.getMonth() &&
        msgDate.getFullYear() === now.getFullYear();

      const threshold = isToday ? 5 * 60 * 1000 : 60 * 60 * 1000;

      if (timeDiff > threshold) {
        currentMsg.timeDivider = formatTimeDivider(
          currentMsg.createdAt as string,
        );
      }
    }

    if (isInitialLoad.current) {
      groupedMessages.forEach((p: any) => seenMessageIds.current.add(p.id));
      isInitialLoad.current = false;
      return groupedMessages.map((p: any) => ({ ...p, isNew: false }));
    }

    // Các lần load sau: nếu id chưa từng thấy VÀ tin nhắn nằm ở trên cùng (mới nhất), thì đánh dấu isNew = true
    // Để tránh tin nhắn cũ load thêm lúc cuộn trang cũng bị animate
    return groupedMessages.map((p: any, index: number) => {
      const isUnseen = !seenMessageIds.current.has(p.id);

      // Ngăn chặn hiệu ứng nảy 2 lần: Bản thân tin nhắn giả (temp-) đã nhảy rồi,
      // nên khi nhận lại tin nhắn thật từ API (của chính mình gửi) thì tắt hiệu ứng đi để qua mắt người dùng.
      const preventDoubleBounce = p.isMe && !p.id.startsWith("temp-");

      // Chỉ animate tối đa 5 tin nhắn mới nhất trong mảng để tránh giật lag nếu fetch nhiều
      const isNew = isUnseen && index < 5 && !preventDoubleBounce;

      if (isUnseen) {
        seenMessageIds.current.add(p.id);
      }
      return { ...p, isNew };
    });
  }, [messagesResponse, userId, chatName]);

  const timelineMessages = useMemo(() => {
    const calls = (callHistory || [])
      .filter((call) => call.threadId === chatId)
      .map((call) =>
        callToChatMessage(
          call,
          userId || "",
          memberMap[call.callerId]?.name || chatName,
          memberMap[call.callerId]?.avatarUrl || chatAvatar,
        ),
      )
      .filter((call): call is Message => call !== null);
    return [...messages, ...calls].sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime(),
    );
  }, [messages, callHistory, chatId, userId, memberMap, chatName, chatAvatar]);

  useEffect(() => {
    if (messages.length > 0) {
      const latestMessage = messages[0];
      if (!latestMessage.isMe && !latestMessage.id.startsWith("temp-")) {
        markAsRead(
          {
            threadId: chatId,
            data: { messageId: latestMessage.id },
          },
          {
            onError: (err) => console.log("Failed to mark as read", err),
          },
        );

        // Optimistically update threads cache
        queryClient.setQueryData(
          getChatControllerGetThreadsQueryKey(),
          (old: any) => {
            if (!old) return old;
            return old.map((thread: any) => {
              if (thread.threadId === chatId) {
                return { ...thread, unreadCount: 0 };
              }
              return thread;
            });
          },
        );
      }
    }
  }, [messagesResponse, userId, chatName, chatAvatar, memberMap]);

  const allMedia = useMemo(() => {
    const flatMedia: GalleryMediaItem[] = [];
    // Mảng messages bị đảo ngược (mới nhất ở đầu),
    // duyệt ngược mảng để Gallery sắp xếp theo thứ tự thời gian từ cũ tới mới
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.type === "image" || msg.type === "video") {
        flatMedia.push({
          id: msg.id,
          type: msg.type as "image" | "video",
          url: msg.content,
          width: msg.mediaWidth,
          height: msg.mediaHeight,
          isUploading: msg.isUploading,
          timestamp: msg.timestamp,
          isMe: msg.isMe,
        });
      } else if (msg.type === "media_group" && msg.mediaAssets) {
        msg.mediaAssets.forEach((asset) => {
          flatMedia.push({
            ...asset,
            timestamp: msg.timestamp,
            isMe: msg.isMe,
          });
        });
      }
    }
    return flatMedia;
  }, [messages]);

  const [viewerInitialIndex, setViewerInitialIndex] = useState<number | null>(
    null,
  );

  const handlePressMedia = (assetId: string) => {
    const index = allMedia.findIndex((m) => m.id === assetId);
    if (index !== -1) {
      setViewerInitialIndex(index);
    }
  };

  const handleSend = (overrideText?: string | any) => {
    const actualOverride =
      typeof overrideText === "string" ? overrideText : undefined;
    const textToSend = (actualOverride || message).trim();
    if (!textToSend) return;

    // Clear input ngay lập tức
    setMessage("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Ngay lập tức hủy trạng thái typing khi gửi tin
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    socket?.emit("typing", { threadId: chatId, isTyping: false });

    // --- OPTIMISTIC UPDATE ---
    const queryKey = ["chatControllerGetMessages", chatId];

    const optimisticMessage = {
      messageId: `temp-${Date.now()}`,
      senderId: userId,
      content: textToSend,
      type: "TEXT",
      status: "SENDING",
      createdAt: new Date().toISOString(),
    };

    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData || !oldData.pages)
        return { pages: [[optimisticMessage]], pageParams: [undefined] };

      const newPages = [...oldData.pages];
      if (newPages.length > 0) {
        const firstPage = newPages[0];
        if (Array.isArray(firstPage)) {
          newPages[0] = [optimisticMessage, ...firstPage];
        } else {
          newPages[0] = {
            ...firstPage,
            messages: [optimisticMessage, ...(firstPage.messages || [])],
          };
        }
      } else {
        newPages.push([optimisticMessage]);
      }
      return { ...oldData, pages: newPages };
    });
    // -------------------------

    // --- OPTIMISTIC UPDATE THREADS LIST ---
    const threadsQueryKey = getChatControllerGetThreadsQueryKey();
    queryClient.setQueryData(threadsQueryKey, (oldThreads: any) => {
      if (!oldThreads) return oldThreads;
      return oldThreads.map((thread: any) => {
        if (thread.threadId === chatId) {
          return {
            ...thread,
            lastMessage: textToSend,
            lastMessageSenderId: userId,
            lastMessageAt: optimisticMessage.createdAt,
          };
        }
        return thread;
      });
    });

    sendMessageAPI(
      {
        threadId: chatId,
        data: {
          type: "TEXT",
          content: textToSend,
        },
      },
      {
        onSuccess: (saved) => {
          queryClient.setQueryData(queryKey, (old: any) =>
            mergeChatMessage(old, saved, optimisticMessage.messageId),
          );
          queryClient.invalidateQueries({
            queryKey: getChatControllerGetThreadsQueryKey(),
          });
        },
        onError: () => {
          // Rollback nếu lỗi
          queryClient.setQueryData(queryKey, (old: any) =>
            mergeChatMessage(old, undefined, optimisticMessage.messageId),
          );
        },
      },
    );
  };

  const handleSendHeart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // --- OPTIMISTIC UPDATE ---
    const queryKey = ["chatControllerGetMessages", chatId];

    const optimisticMessage = {
      messageId: `temp-${Date.now()}`,
      senderId: userId,
      content: "❤️",
      type: "TEXT",
      status: "SENDING",
      createdAt: new Date().toISOString(),
    };

    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData || !oldData.pages)
        return { pages: [[optimisticMessage]], pageParams: [undefined] };

      const newPages = [...oldData.pages];
      if (newPages.length > 0) {
        const firstPage = newPages[0];
        if (Array.isArray(firstPage)) {
          newPages[0] = [optimisticMessage, ...firstPage];
        } else {
          newPages[0] = {
            ...firstPage,
            messages: [optimisticMessage, ...(firstPage.messages || [])],
          };
        }
      } else {
        newPages.push([optimisticMessage]);
      }
      return { ...oldData, pages: newPages };
    });
    // -------------------------

    // --- OPTIMISTIC UPDATE THREADS LIST ---
    const threadsQueryKey = getChatControllerGetThreadsQueryKey();
    queryClient.setQueryData(threadsQueryKey, (oldThreads: any) => {
      if (!oldThreads) return oldThreads;
      return oldThreads.map((thread: any) => {
        if (thread.threadId === chatId) {
          return {
            ...thread,
            lastMessage: "❤️",
            lastMessageSenderId: userId,
            lastMessageAt: optimisticMessage.createdAt,
          };
        }
        return thread;
      });
    });

    sendMessageAPI(
      {
        threadId: chatId,
        data: {
          type: "TEXT",
          content: "❤️",
        },
      },
      {
        onSuccess: (saved) => {
          queryClient.setQueryData(queryKey, (old: any) =>
            mergeChatMessage(old, saved, optimisticMessage.messageId),
          );
          queryClient.invalidateQueries({
            queryKey: getChatControllerGetThreadsQueryKey(),
          });
        },
        onError: () => {
          queryClient.setQueryData(queryKey, (old: any) =>
            mergeChatMessage(old, undefined, optimisticMessage.messageId),
          );
        },
      },
    );
  };

  const handleSendAudio = async (uri?: string) => {
    if (!uri) return; // Không có âm thanh
    console.log("SENDING AUDIO URI:", uri);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRecording(false);
    setIsMenuExpanded(false);

    const queryKey = ["chatControllerGetMessages", chatId];

    const optimisticMessage = {
      messageId: `temp-${Date.now()}`,
      senderId: userId,
      content: uri,
      type: "AUDIO",
      status: "SENDING",
      createdAt: new Date().toISOString(),
    };

    queryClient.setQueryData(queryKey, (oldData: any) => {
      if (!oldData || !oldData.pages)
        return { pages: [[optimisticMessage]], pageParams: [undefined] };

      const newPages = [...oldData.pages];
      if (newPages.length > 0) {
        const firstPage = newPages[0];
        if (Array.isArray(firstPage)) {
          newPages[0] = [optimisticMessage, ...firstPage];
        } else {
          newPages[0] = {
            ...firstPage,
            messages: [optimisticMessage, ...(firstPage.messages || [])],
          };
        }
      }
      return { ...oldData, pages: newPages };
    });

    // --- OPTIMISTIC UPDATE THREADS LIST ---
    const threadsQueryKey = getChatControllerGetThreadsQueryKey();
    queryClient.setQueryData(threadsQueryKey, (oldThreads: any) => {
      if (!oldThreads) return oldThreads;
      return oldThreads.map((thread: any) => {
        if (thread.threadId === chatId) {
          return {
            ...thread,
            lastMessage: "[Tin nhắn thoại]",
            lastMessageSenderId: userId,
            lastMessageAt: optimisticMessage.createdAt,
          };
        }
        return thread;
      });
    });

    try {
      // 1. Get Presigned URL
      const presignedRes = await getPresignedUrls({
        data: {
          category: "chat_audio",
          threadId: chatId,
          files: [{ fileType: "audio/m4a" }],
        },
      });

      const { uploadUrl, fileUrl } = presignedRes.data[0];

      // 2. Upload file to S3
      const response = await fetch(uri);
      const blob = await response.blob();

      await fetch(uploadUrl, {
        method: "PUT",
        body: blob,
        headers: {
          "Content-Type": "audio/m4a",
        },
      });

      // 3. Send message via API
      sendMessageAPI(
        {
          threadId: chatId,
          data: {
            type: "AUDIO",
            content: fileUrl,
          },
        },
        {
          onSuccess: (saved) => {
            queryClient.setQueryData(queryKey, (old: any) =>
              mergeChatMessage(old, saved, optimisticMessage.messageId),
            );
            queryClient.invalidateQueries({
              queryKey: getChatControllerGetThreadsQueryKey(),
            });
          },
          onError: () => {
            // Revert on error
            queryClient.invalidateQueries({ queryKey });
          },
        },
      );
    } catch (error) {
      console.error("Audio upload error:", error);
      queryClient.invalidateQueries({ queryKey });
    }
  };

  const handleSendMedia = async (
    mediaAssets: {
      uri: string;
      type: "image" | "video";
      width: number;
      height: number;
    }[],
  ) => {
    if (!mediaAssets || mediaAssets.length === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const queryKey = ["chatControllerGetMessages", chatId];
    const now = Date.now();

    // 1. Khởi tạo mảng tin nhắn ảo theo đúng thứ tự mảng mediaAssets
    const optimisticMessages = mediaAssets.map((asset, index) => ({
      messageId: `temp-${now}-${index}`,
      senderId: userId,
      content: asset.uri,
      type: asset.type === "video" ? "VIDEO" : "IMAGE",
      status: "SENDING",
      createdAt: new Date(now + index * 10).toISOString(),
      mediaWidth: asset.width,
      mediaHeight: asset.height,
      isUploading: true, // Sẽ kích hoạt blur UI
    }));

    // 2. Chèn tất cả tin nhắn ảo vào đầu danh sách (danh sách trên UI bị đảo ngược nên chèn vào đầu)
    queryClient.setQueryData(queryKey, (oldData: any) => {
      // Vì FlatList inverted=true, các tin nhắn hiển thị MỚI NHẤT sẽ ở ĐẦU mảng.
      // Khi chèn 1 lúc nhiều tin nhắn: [Msg3, Msg2, Msg1, ...oldMessages]
      // Nên ta cần reverse mảng optimisticMessages trước khi chèn vào.
      const reversedOptimistic = [...optimisticMessages].reverse();

      if (!oldData || !oldData.pages)
        return { pages: [reversedOptimistic], pageParams: [undefined] };

      const newPages = [...oldData.pages];
      if (newPages.length > 0) {
        const firstPage = newPages[0];
        if (Array.isArray(firstPage)) {
          newPages[0] = [...reversedOptimistic, ...firstPage];
        } else {
          newPages[0] = {
            ...firstPage,
            messages: [...reversedOptimistic, ...(firstPage.messages || [])],
          };
        }
      } else {
        newPages.push(reversedOptimistic);
      }
      return { ...oldData, pages: newPages };
    });

    // Cập nhật Optimistic cho màn hình danh sách Chat
    const threadsQueryKey = getChatControllerGetThreadsQueryKey();
    queryClient.setQueryData(threadsQueryKey, (oldThreads: any) => {
      if (!oldThreads) return oldThreads;
      return oldThreads.map((thread: any) => {
        if (thread.threadId === chatId) {
          return {
            ...thread,
            lastMessage: `[${
              mediaAssets[mediaAssets.length - 1].type === "video"
                ? "Video"
                : "Hình ảnh"
            }]`,
            lastMessageSenderId: userId,
            lastMessageAt:
              optimisticMessages[optimisticMessages.length - 1].createdAt,
          };
        }
        return thread;
      });
    });

    // 3. Upload từng file đồng thời
    const uploadPromises = mediaAssets.map(async (asset, index) => {
      try {
        const cdnUrl = await ensureUploadedUrl(asset.uri, "chat_media", {
          category: asset.type === "video" ? "chat_video" : "chat_image",
          threadId: chatId,
        });

        if (cdnUrl) {
          // Gửi message chính thức qua socket (via API)
          const saved = await sendMediaMessage({
            threadId: chatId,
            data: {
              type: asset.type === "video" ? "VIDEO" : "IMAGE",
              content: cdnUrl,
            },
          });
          queryClient.setQueryData(queryKey, (old: any) =>
            mergeChatMessage(old, saved, optimisticMessages[index].messageId),
          );
        }
      } catch (e) {
        queryClient.setQueryData(queryKey, (old: any) =>
          mergeChatMessage(old, undefined, optimisticMessages[index].messageId),
        );
        console.warn("Không gửi được media");
      }
    });

    await Promise.allSettled(uploadPromises);

    queryClient.invalidateQueries({ queryKey: threadsQueryKey });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : "padding"}
      keyboardVerticalOffset={0}
    >
      <ChatHeader
        chatName={chatName}
        chatAvatar={chatAvatar}
        isGroup={isGroup}
        insets={insets}
        onCall={handleCall}
        isCallDisabled={callStatus !== "IDLE"}
        onOpenCallHistory={() =>
          router.push({
            pathname: "/call-history",
            params: { threadId: chatId, name: chatName },
          })
        }
      />

      <FlatList
        data={timelineMessages}
        inverted
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: 16,
          flexGrow: 1,
          justifyContent: "flex-start",
        }}
        ListHeaderComponent={
          typingUsers.size > 0 ? (
            <TypingIndicator
              isGroup={isGroup}
              typingUsers={Array.from(typingUsers).map((id) => ({
                id,
                name: memberMap[id]?.name || "Ai đó",
                avatarUrl: memberMap[id]?.avatarUrl,
              }))}
            />
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <View className="flex-1 items-center justify-center pt-20">
              <LottieView
                source={require("../../assets/lottie/hand-wave.json")}
                autoPlay
                loop
                style={{
                  width: 200,
                  height: 200,
                  transform: [{ rotate: "-45deg" }],
                }}
              />
              <Text className="text-gray-500 mt-4 font-medium text-center">
                Chưa có tin nhắn nào
              </Text>
              <Text className="text-gray-400 mt-1 text-sm text-center">
                Hãy vẫy tay chào nhé!
              </Text>
            </View>
          ) : (
            <View
              className="flex-1 items-center justify-center pt-20"
              style={{ transform: [{ scaleY: -1 }] }}
            >
              <ActivityIndicator size="large" color="#84cc16" />
            </View>
          )
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View
              className="py-4 items-center justify-center"
              style={{ transform: [{ scaleY: -1 }] }}
            >
              <ActivityIndicator size="small" color="#84cc16" />
            </View>
          ) : null
        }
        renderItem={({ item: msg }) => (
          <MessageBubble
            msg={msg}
            isGroup={isGroup}
            onPressMedia={handlePressMedia}
          />
        )}
      />

      <QuickReplies onSelect={(text) => handleSend(text)} />

      <ChatInputFooter
        message={message}
        setMessage={setMessage}
        isAudioMode={isAudioMode}
        setIsAudioMode={setIsAudioMode}
        isRecording={isRecording}
        setIsRecording={setIsRecording}
        isMenuExpanded={isMenuExpanded}
        toggleMenu={toggleMenu}
        handleSend={handleSend}
        handleSendHeart={handleSendHeart}
        handleSendAudio={handleSendAudio}
        handleSendMedia={handleSendMedia}
        insets={insets}
        onTyping={() => {
          socket?.emit("typing", { threadId: chatId, isTyping: true });

          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }

          typingTimeoutRef.current = setTimeout(() => {
            socket?.emit("typing", { threadId: chatId, isTyping: false });
          }, 2000);
        }}
      />
      {viewerInitialIndex !== null && (
        <MediaGalleryViewer
          media={allMedia}
          initialIndex={viewerInitialIndex}
          onClose={() => setViewerInitialIndex(null)}
        />
      )}
    </KeyboardAvoidingView>
  );
}
