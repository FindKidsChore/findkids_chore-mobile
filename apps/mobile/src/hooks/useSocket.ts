import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';

// Determine base URL, ensure it has http/https
let BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
if (!BASE_URL.startsWith('http')) {
  BASE_URL = `http://${BASE_URL}`;
}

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
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
      // Some environments need the auth object instead or as query params
      auth: {
        token: token,
      },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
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
      socketRef.current.emit('update_location', {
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
