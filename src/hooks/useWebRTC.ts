'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useSocketContext } from '@/components/Call/GlobalCallListener';
import { ICE_SERVERS } from '@/lib/constants';

export function useWebRTC(targetUserId: string | null, isIncoming: boolean) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'connected' | 'ended' | 'failed' | 'rejected'>('idle');
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const { socket } = useSocketContext();

  const initializePeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    pc.onicecandidate = (event) => {
      if (event.candidate && socket && targetUserId) {
        socket.emit('ice-candidate', { to: targetUserId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setCallStatus('connected');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setCallStatus('ended');
      }
    };

    peerConnection.current = pc;
    return pc;
  }, [socket, targetUserId]);

  const startCall = useCallback(async () => {
    try {
      if (!socket || !targetUserId) return;
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false 
      });
      setLocalStream(stream);
      
      const pc = initializePeerConnection();
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      socket.emit('call-user', { to: targetUserId, offer, from: user?.id });
      setCallStatus('calling');
    } catch (err) {
      console.error('Error starting call', err);
      setCallStatus('failed');
    }
  }, [socket, targetUserId, initializePeerConnection]);

  const acceptCall = useCallback(async (offer: RTCSessionDescriptionInit) => {
    try {
      if (!socket || !targetUserId) return;

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false 
      });
      setLocalStream(stream);

      const pc = initializePeerConnection();
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit('answer-call', { to: targetUserId, answer });
      setCallStatus('connected');
    } catch (err) {
      console.error('Error accepting call', err);
      setCallStatus('failed');
    }
  }, [socket, targetUserId, initializePeerConnection]);

  const endCall = useCallback(() => {
    if (socket && targetUserId) {
      socket.emit('end-call', { to: targetUserId });
    }
    
    localStream?.getTracks().forEach(track => track.stop());
    peerConnection.current?.close();
    setCallStatus('ended');
  }, [socket, targetUserId, localStream]);

  useEffect(() => {
    if (!socket || !targetUserId) return;

    const handleCallAccepted = async ({ answer }: { answer: RTCSessionDescriptionInit }) => {
      if (peerConnection.current) {
        await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answer));
        setCallStatus('connected');
      }
    };

    const handleCallRejected = () => {
      setCallStatus('rejected');
      endCall();
    };

    const handleCallEnded = () => {
      setCallStatus('ended');
      endCall();
    };

    const handleUserBusy = () => {
      setCallStatus('rejected');
      endCall();
    };

    const handleIceCandidate = async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
      if (peerConnection.current) {
        await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
      }
    };

    socket.on('call-accepted', handleCallAccepted);
    socket.on('call-rejected', handleCallRejected);
    socket.on('call-ended', handleCallEnded);
    socket.on('user-busy', handleUserBusy);
    socket.on('ice-candidate', handleIceCandidate);

    return () => {
      socket.off('call-accepted', handleCallAccepted);
      socket.off('call-rejected', handleCallRejected);
      socket.off('call-ended', handleCallEnded);
      socket.off('user-busy', handleUserBusy);
      socket.off('ice-candidate', handleIceCandidate);
    };
  }, [socket, targetUserId, endCall]);

  return { localStream, remoteStream, callStatus, startCall, acceptCall, endCall };
}
