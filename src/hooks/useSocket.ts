import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../store/useAuthStore";
import { getApiUrl } from "../configs/envConfig";

const BASE_URL = getApiUrl();
let globalSocket: Socket | null = null;
let currentToken: string | null = null;

export const useSocket = () => {
  const { token, role, userId } = useAuthStore();
  const [isConnected, setIsConnected] = useState(
    globalSocket?.connected || false,
  );

  useEffect(() => {
    // Khởi tạo Singleton Socket nếu có token nhưng chưa có kết nối, hoặc token bị thay đổi
    if (token && (!globalSocket || currentToken !== token)) {
      if (globalSocket) {
        globalSocket.disconnect();
      }

      currentToken = token;
      globalSocket = io(BASE_URL, {
        auth: {
          token: token,
        },
        extraHeaders: {
          Authorization: `Bearer ${token}`,
        },
        transports: ["polling", "websocket"],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }

    // Nếu mất token (đăng xuất) thì ngắt kết nối và dọn dẹp
    if (!token && globalSocket) {
      globalSocket.disconnect();
      globalSocket = null;
      currentToken = null;
    }

    const socket = globalSocket;
    if (!socket) return;

    const onConnect = () => {
      setIsConnected(true);
      console.log("Socket connected:", socket.id);
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.log("Socket disconnected");
    };

    const onConnectError = (error: any) => {
      console.log("Socket reconnecting...", error.message);
      setIsConnected(false);
    };

    // Đồng bộ state ngay lập tức nếu socket đã connect từ trước
    setIsConnected(socket.connected);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);

    // Cleanup: Chỉ gỡ bỏ listener của component hiện tại, KHÔNG ngắt kết nối global socket
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
    };
  }, [token]);

  // Expose emit utility
  const emitLocation = (latitude: number, longitude: number) => {
    if (globalSocket?.connected) {
      globalSocket.emit("update_location", {
        latitude,
        longitude,
        role: role,
        userId: userId,
        timestamp: new Date().toISOString(),
      });
    }
  };

  return {
    socket: globalSocket,
    isConnected,
    emitLocation,
  };
};
