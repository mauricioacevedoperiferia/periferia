import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type { LikeUpdate } from '../types';
import { usePublicationsStore } from '../store/usePublicationsStore';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const updateLikeCount = usePublicationsStore((s) => s.updateLikeCount);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    socket.on('likeUpdate', (data: LikeUpdate) => {
      updateLikeCount(data.publicationId, data.totalLikes, data.action, data.userId);
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, [updateLikeCount]);

  return socketRef;
}
