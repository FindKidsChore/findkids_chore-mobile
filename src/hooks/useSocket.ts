import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../store/useAuthStore";
import { getApiUrl } from "../configs/envConfig";

const BASE_URL = getApiUrl();

export const useSocket = () => {
  const { token, role, userId } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Only connect if there's a token
    if (!token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      return;
    }

    const socket = io(BASE_URL, {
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

    socket.on("connect", () => {
      setIsConnected(true);
      console.log("Socket connected:", socket.id);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      console.log("Socket disconnected");
    });

    socket.on("connect_error", (error) => {
      console.log("Socket reconnecting...", error.message);
      setIsConnected(false);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      setIsConnected(false);
    };
  }, [token]);

  // Expose emit utility
  const emitLocation = (latitude: number, longitude: number) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("update_location", {
        latitude,
        longitude,
        role: role,
        userId: userId,
        timestamp: new Date().toISOString(),
      });
    }
  };

  return {
    socket: socketRef.current,
    isConnected,
    emitLocation,
  };
};
