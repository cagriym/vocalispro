'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/lib/constants';

export function useSocket(userId: string | undefined) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) return;

    const newSocket = io(SOCKET_URL, {
      query: { userId }
    });

    newSocket.on('connect', () => {
      console.log('Connected to signaling server');
    });

    newSocket.on('users-update', (users: string[]) => {
      setOnlineUsers(users);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [userId]);

  return { socket, onlineUsers };
}
