'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, User, Lock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/contacts');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Bir bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#081425] flex flex-col items-center justify-center p-6 font-['Inter']">
      {/* Logo Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center mb-12"
      >
        <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
          <Mic className="text-white w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-widest text-white uppercase">VOCALIS PRO</h1>
      </motion.div>

      {/* Main Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">Sonic Precision</h2>
          <p className="text-[#bcc7de]/60 text-sm uppercase tracking-wider">DÜŞÜK GECİKMELİ SESLİ GÖRÜŞME</p>
        </div>

        <form onSubmit={handleLogin} className="bg-[#111c2d]/50 backdrop-blur-xl p-8 rounded-2xl border border-white/5 shadow-2xl">
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-[#bcc7de]/60 uppercase mb-2 ml-1">KULLANICI ADI</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#bcc7de]/40" />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#081425]/50 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                  placeholder="Adınızı girin"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#bcc7de]/60 uppercase mb-2 ml-1">ŞİFRE</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#bcc7de]/40" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#081425]/50 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-red-400 text-xs flex items-center gap-2 bg-red-400/10 p-3 rounded-lg border border-red-400/20"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {error}
              </motion.div>
            )}

            <button 
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white font-bold py-4 rounded-full shadow-[0_10px_20px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Giriş Yap'}
              {!loading && <div className="w-4 h-4 rounded-full border-2 border-white/20" />}
            </button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[#bcc7de]/40 text-xs">
            Henüz hesabınız yok mu?<br />
            <span className="text-[#bcc7de]/60">Lütfen yönetici ile iletişime geçin.</span>
          </p>
        </div>

        {/* Footer Info */}
        <div className="mt-16 text-center space-y-4">
           <div className="inline-flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5 text-[10px] text-[#bcc7de]/60">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             SİM KART ARAMASI KADAR HIZLI
           </div>
           
           <div className="pt-8 opacity-20">
             <svg className="w-32 h-8 mx-auto" viewBox="0 0 120 30">
               <path d="M0 15 Q30 5 60 15 T120 15" fill="none" stroke="#10b981" strokeWidth="2" />
             </svg>
           </div>

           <p className="text-[10px] text-[#bcc7de]/20 uppercase tracking-widest pt-4">
             V1.0.0 MVP • SONIC PRECISION FRAMEWORK
           </p>
        </div>
      </motion.div>
    </div>
  );
}
