'use client';

import React from 'react';
import { Phone, PhoneOff, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface IncomingCallModalProps {
  show: boolean;
  from: { id: string; displayName: string } | null;
  onAccept: () => void;
  onReject: () => void;
}

export default function IncomingCallModal({ show, from, onAccept, onReject }: IncomingCallModalProps) {
  return (
    <AnimatePresence>
      {show && from && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#081425]/90 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-sm bg-[#111c2d] border border-white/10 rounded-[32px] p-8 text-center shadow-2xl"
          >
            {/* Caller Avatar */}
            <div className="relative mx-auto w-24 h-24 mb-6">
               <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
               <div className="relative w-full h-full bg-[#081425] rounded-full flex items-center justify-center border-2 border-emerald-500/50">
                 <User className="w-12 h-12 text-emerald-500" />
               </div>
               <div className="absolute -top-1 -right-1 bg-emerald-500 text-[10px] font-bold px-2 py-1 rounded-full text-white border-2 border-[#111c2d]">
                 HD SES
               </div>
            </div>

            <h3 className="text-2xl font-bold text-white mb-1">{from.displayName || from.id}</h3>
            <p className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-8 flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SESLİ GÖRÜŞME TALEBİ
            </p>

            {/* Action Buttons */}
            <div className="flex justify-center gap-6">
              <button 
                onClick={onReject}
                className="group flex flex-col items-center gap-2"
              >
                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(239,68,68,0.3)] hover:scale-110 active:scale-95 transition-all">
                  <PhoneOff className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-[#bcc7de]/40 uppercase tracking-widest group-hover:text-red-400">REDDET</span>
              </button>

              <button 
                onClick={onAccept}
                className="group flex flex-col items-center gap-2"
              >
                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(16,185,129,0.3)] hover:scale-110 active:scale-95 transition-all">
                  <Phone className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-[#bcc7de]/40 uppercase tracking-widest group-hover:text-emerald-400">KABUL ET</span>
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[10px] text-[#bcc7de]/20 font-bold uppercase tracking-widest">
              <span>KONUM: TÜRKİYE</span>
              <span>GECİKME: ~12MS</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
