'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useWebRTC } from '@/hooks/useWebRTC';
import { Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import { USERS } from '@/lib/constants';

function CallPageComponent() {
  const searchParams = useSearchParams();
  const targetId = searchParams.get('to');
  const isIncoming = searchParams.get('incoming') === 'true';
  const router = useRouter();
  
  const [targetUser, setTargetUser] = useState<{ id: string, displayName: string } | null>(null);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);

  const { localStream, remoteStream, callStatus, startCall, acceptCall, endCall } = useWebRTC(targetId, isIncoming);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (remoteStream && remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    const user = USERS.find(u => u.id === targetId);
    if (user) setTargetUser(user);

    if (isIncoming) {
      const offerStr = sessionStorage.getItem('incomingOffer');
      if (offerStr) {
        const offer = JSON.parse(offerStr);
        acceptCall(offer);
        sessionStorage.removeItem('incomingOffer');
      }
    } else {
      startCall();
    }
  }, [targetId, isIncoming, acceptCall, startCall]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStatus === 'connected') {
      interval = setInterval(() => setDuration(d => d + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  useEffect(() => {
    if (callStatus === 'ended' || callStatus === 'rejected' || callStatus === 'failed') {
      setTimeout(() => router.push('/contacts'), 2000);
    }
  }, [callStatus, router]);

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setMuted(!localStream.getAudioTracks()[0]?.enabled);
    }
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getStatusText = () => {
    if (callStatus === 'idle') return 'Hazırlanıyor...';
    if (callStatus === 'calling') return 'Aranıyor...';
    if (callStatus === 'ringing') return 'Çalıyor...';
    if (callStatus === 'connected') return 'Bağlandı';
    if (callStatus === 'ended') return 'Çağrı Sonlandı';
    if (callStatus === 'rejected') return 'Meşgul veya Reddedildi';
    if (callStatus === 'failed') return 'Bağlantı Hatası';
    return '';
  };

  return (
    <div className="bg-[#081425] text-[#d8e3fb] font-['Inter'] min-h-screen overflow-hidden relative">
      <audio ref={remoteAudioRef} autoPlay />
      
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-end items-center px-6 h-16 bg-gradient-to-b from-[#1e293b] to-transparent">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2a3548]/40 backdrop-blur-md">
          <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span className="text-[10px] font-medium uppercase tracking-[0.05rem] text-[#bcc7de]">12ms - HD</span>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="relative flex flex-col items-center justify-between min-h-screen pt-24 pb-32">
        <div className="absolute inset-0 z-[-1] overflow-hidden">
          <div className="absolute inset-0 bg-sonic-gradient opacity-90" />
        </div>

        {/* Caller Identity Section */}
        <div className="flex flex-col items-center space-y-8 px-6 text-center">
          <div className="relative group">
            {callStatus === 'connected' && <div className="voice-wave absolute inset-0 rounded-full" />}
            <div className="relative w-40 h-40 md:w-56 md:h-56 rounded-full border-2 border-emerald-500/20 p-1 bg-[#111c2d] flex items-center justify-center text-6xl text-emerald-500 z-10 transition-transform duration-500">
              {targetUser?.displayName.charAt(0) || '?'}
            </div>
            {callStatus === 'connected' && (
              <div className="absolute bottom-4 right-4 w-5 h-5 bg-emerald-500 rounded-full border-4 border-[#081425] shadow-[0_0_12px_rgba(16,185,129,0.6)] z-20" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white mb-2">{targetUser?.displayName || 'Bilinmeyen'}</h1>
            <div className="flex flex-col items-center">
              <span className={`text-[12px] font-medium uppercase tracking-[0.1rem] ${callStatus === 'ended' || callStatus === 'rejected' ? 'text-red-400' : 'text-emerald-500'}`}>
                {getStatusText()}
              </span>
              {callStatus === 'connected' && (
                <span className="text-5xl font-['Inter'] font-medium tracking-tighter text-white/90 tabular-nums mt-2">
                  {formatDuration(duration)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Visualizer Skeleton */}
        <div className="w-full max-w-md px-12 opacity-60 mt-12 mb-12">
          {callStatus === 'connected' ? (
             <div className="h-[2px] w-full bg-emerald-500/20 relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500 w-1/3 left-1/4 blur-[1px] animate-pulse" />
             </div>
          ) : (
             <div className="h-[2px] w-full bg-white/5 relative" />
          )}
        </div>

        {/* Controls Section */}
        <div className="w-full max-w-2xl px-8 flex justify-center gap-6 items-center pb-safe mt-6">
          <div className="flex flex-col items-center gap-3">
            <button 
              onClick={toggleMute}
              className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full active:scale-95 transition-all duration-200 ${muted ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-[#2a3548] text-[#bcc7de] hover:bg-[#2f3a4c]'}`}
            >
              {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            <span className="text-[10px] font-medium uppercase tracking-[0.05rem] text-[#c5c6cd]">Sustur</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button 
              onClick={endCall}
              className="w-20 h-20 md:w-24 md:h-24 flex items-center justify-center rounded-full bg-red-600 text-white shadow-[0_8px_30px_rgba(220,38,38,0.3)] hover:brightness-110 active:scale-90 transition-all duration-200 mx-4"
            >
              <PhoneOff className="w-10 h-10" />
            </button>
            <span className="text-[10px] font-bold uppercase tracking-[0.05rem] text-red-400">Bitir</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full bg-[#2a3548] text-[#bcc7de] hover:bg-[#2f3a4c] active:scale-95 transition-all duration-200">
              <Volume2 className="w-6 h-6" />
            </button>
            <span className="text-[10px] font-medium uppercase tracking-[0.05rem] text-[#c5c6cd]">Hoparlör</span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CallPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#081425] flex items-center justify-center text-white font-['Inter']">Yükleniyor...</div>}>
      <CallPageComponent />
    </Suspense>
  );
}
