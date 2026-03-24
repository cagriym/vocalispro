'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Mic, 
  LogOut, 
  Search, 
  Phone, 
  PhoneOff, 
  User as UserIcon,
  Users,
  History,
  Settings
} from 'lucide-react';
import { motion } from 'framer-motion';
import { USERS } from '@/lib/constants';
import { useSocketContext } from '@/components/Call/GlobalCallListener';

interface User {
  id: string;
  username: string;
  displayName: string;
}

export default function ContactsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const { onlineUsers } = useSocketContext();

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setCurrentUser(JSON.parse(user));
    } else {
      router.push('/');
    }
  }, [router]);

  const handleLogout = () => {
    document.cookie = "vocalis_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleCall = (targetId: string) => {
    router.push(`/call?to=${targetId}`);
  };

  const filteredUsers = USERS.filter(u => {
    if (u.id === currentUser?.id) return false;
    if (!u.displayName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (filter === 'online' && !onlineUsers.includes(u.id)) return false;
    return true;
  });

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#081425] text-white flex flex-col font-['Inter']">
      {/* Top App Bar */}
      <header className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-[#081425]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold tracking-widest text-sm uppercase opacity-80">SONIC PRECISION</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-orange-400 border-2 border-white/10 flex items-center justify-center overflow-hidden">
            <UserIcon className="w-6 h-6 text-white/50" />
          </div>
          <button onClick={handleLogout} className="text-[#bcc7de]/60 hover:text-red-400 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 pb-24 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Kişiler</h1>
          <p className="text-[#bcc7de]/60 text-sm">Sesli iletişim ağına bağlı kullanıcılar</p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#bcc7de]/40" />
          <input 
            type="text"
            placeholder="İsim ile filtrele..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111c2d] border border-white/5 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-emerald-500/30 transition-all text-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8">
          <button 
            onClick={() => setFilter('online')}
            className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${filter === 'online' ? 'bg-emerald-500 text-white' : 'bg-[#111c2d] text-[#bcc7de]/60 hover:bg-[#1a283d]'}`}
          >
            Çevrimiçi
          </button>
          <button 
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${filter === 'all' ? 'bg-[#111c2d] text-white' : 'bg-[#111c2d] text-[#bcc7de]/60 hover:bg-[#1a283d]'}`}
          >
            Tümü
          </button>
        </div>

        {/* Contacts List */}
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <motion.div 
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#111c2d] p-4 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-[#1a283d] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-[#081425] rounded-full flex items-center justify-center text-lg font-bold text-emerald-500 border border-white/5">
                    {user.displayName.charAt(0)}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#111c2d]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#bcc7de]">{user.displayName}</h3>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${onlineUsers.includes(user.id) ? 'text-emerald-500' : 'text-[#bcc7de]/40'}`}>
                    {onlineUsers.includes(user.id) ? 'ÇEVRİMİÇİ' : 'ÇEVRİMDIŞI'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="w-10 h-10 rounded-full bg-[#081425] flex items-center justify-center text-[#bcc7de]/60 hover:text-white transition-all">
                  <Mic className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleCall(user.id)}
                  disabled={!onlineUsers.includes(user.id)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${onlineUsers.includes(user.id) ? 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-[0_4px_12px_rgba(16,185,129,0.3)] active:scale-90' : 'bg-[#081425] text-[#bcc7de]/40 opacity-50 cursor-not-allowed'}`}
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 w-full h-20 bg-[#081425] border-t border-white/5 flex justify-around items-center px-6 z-50">
        <button className="flex flex-col items-center gap-1 text-emerald-500">
          <Users className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">KİŞİLER</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-[#bcc7de]/40">
          <History className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">GEÇMİŞ</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-[#bcc7de]/40">
          <UserIcon className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">PROFİL</span>
        </button>
      </nav>
    </div>
  );
}
