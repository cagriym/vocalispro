'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import IncomingCallModal from './IncomingCallModal';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/lib/constants';

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: string[];
}

export const SocketContext = createContext<SocketContextType>({ socket: null, onlineUsers: [] });

export function useSocketContext() {
  return useContext(SocketContext);
}

export default function GlobalCallListener({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [caller, setCaller] = useState<{ id: string; displayName: string; offer: any } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;

    const user = JSON.parse(userData);

    const s = io(SOCKET_URL, {
      query: { userId: user.id }
    });
    setSocket(s);

    s.on('users-update', (users: string[]) => {
      setOnlineUsers(users);
    });

    const handleIncomingCall = ({ from, offer }: { from: string, offer: any }) => {
      setCaller({ id: from, displayName: `User ${from}`, offer });
      setShowModal(true);
    };

    const handleCallEnded = () => {
      setShowModal(false);
      setCaller(null);
    };

    s.on('incoming-call', handleIncomingCall);
    s.on('call-ended', handleCallEnded);

    return () => {
      s.disconnect();
    };
  }, []);

  const handleAccept = () => {
    if (caller) {
      setShowModal(false);
      sessionStorage.setItem('incomingOffer', JSON.stringify(caller.offer));
      router.push(`/call?to=${caller.id}&incoming=true`);
      setCaller(null);
    }
  };

  const handleReject = () => {
    if (caller && socket) {
      socket.emit('call-rejected', { to: caller.id });
      setShowModal(false);
      setCaller(null);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
      <IncomingCallModal 
        show={showModal} 
        from={caller ? { id: caller.id, displayName: caller.displayName } : null} 
        onAccept={handleAccept} 
        onReject={handleReject} 
      />
    </SocketContext.Provider>
  );
}
