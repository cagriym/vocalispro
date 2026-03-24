import type { Metadata } from 'next';
import './globals.css';
import GlobalCallListener from '@/components/Call/GlobalCallListener';

export const metadata: Metadata = {
  title: 'Vocalis Pro',
  description: 'Gecikmesiz sesli görüşme uygulaması',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="dark">
      <body className="bg-[#081425] text-[#d8e3fb] font-['Inter'] selection:bg-[#4ae176]/30 overflow-x-hidden min-h-screen">
        <GlobalCallListener>
          {children}
        </GlobalCallListener>
      </body>
    </html>
  );
}
