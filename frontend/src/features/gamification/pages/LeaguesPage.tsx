import React from 'react';
import { Trophy } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';

export const LeaguesPage: React.FC = () => {
  const { user } = useAuthStore();

  const standings = [
    { rank: 1, name: 'Minh Anh', xp: 540, zone: 'PROMOTION', isMe: false },
    { rank: 2, name: 'Kenji_VN', xp: 410, zone: 'PROMOTION', isMe: false },
    { rank: 3, name: user.displayName, xp: user.weeklyXp, zone: 'PROMOTION', isMe: true },
    { rank: 4, name: 'Sakura2026', xp: 110, zone: 'SAFE', isMe: false },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-3xl p-6 flex items-center gap-4 shadow-md">
        <Trophy className="w-12 h-12 shrink-0" />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">Giải đấu tuần</p>
          <h2 className="text-2xl font-black">Hạng Đồng (BRONZE League)</h2>
          <p className="text-sm opacity-90">Top 10 lên hạng • Bottom 5 tụt hạng • Chốt 00:00 Thứ Hai</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {standings.map((row) => (
          <div
            key={row.rank}
            className={`px-5 py-4 flex items-center justify-between ${
              row.isMe ? 'bg-sky-50' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="w-8 h-8 rounded-full bg-slate-100 font-black text-sm flex items-center justify-center text-slate-700">
                {row.rank}
              </span>
              <span className="font-extrabold text-slate-800">
                {row.name} {row.isMe && <span className="text-xs text-brand-blue">(Bạn)</span>}
              </span>
            </div>
            <span className="font-black text-slate-700">{row.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  );
};
