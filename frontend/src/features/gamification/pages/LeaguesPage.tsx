import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';
import { apiClient } from '@/config/axios';
import type { ApiResponse, CurrentLeagueResponse } from '@/shared/types/api';

async function fetchLeaderboard(): Promise<CurrentLeagueResponse> {
  const hasToken = Boolean(localStorage.getItem('nihongo_access_token'));
  const endpoint = hasToken ? '/leagues/current' : '/leagues/leaderboard';
  const { data } = await apiClient.get<ApiResponse<CurrentLeagueResponse>>(endpoint);
  return data.data;
}

export const LeaguesPage: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['league-leaderboard'],
    queryFn: fetchLeaderboard,
  });

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-3xl p-6 flex items-center gap-4 shadow-md">
        <Trophy className="w-12 h-12 shrink-0" />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">
            Giải đấu tuần • {data?.weekStartDate ?? ''}
          </p>
          <h2 className="text-2xl font-black">Hạng {data?.tier ?? 'BRONZE'} League</h2>
          <p className="text-sm opacity-90">Top 10 lên hạng • Bottom 5 tụt hạng • Chốt 00:00 Thứ Hai</p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center font-bold text-slate-400">
          Đang tải bảng xếp hạng từ MySQL...
        </div>
      ) : isError ? (
        <div className="py-12 text-center font-bold text-brand-red">
          Không thể tải bảng xếp hạng.
        </div>
      ) : !data || data.standings.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-10 text-center space-y-2">
          <p className="text-lg font-black text-slate-800">Chưa có học viên nào ghi danh tuần này</p>
          <p className="text-sm text-slate-500">
            Đăng ký tài khoản và hoàn thành bài học đầu tiên để xuất hiện trên bảng xếp hạng thực!
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border-2 border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {data.standings.map((row) => (
            <div
              key={row.userId}
              className={`px-5 py-4 flex items-center justify-between ${
                row.currentUser ? 'bg-sky-50' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 rounded-full bg-slate-100 font-black text-sm flex items-center justify-center text-slate-700">
                  {row.rank}
                </span>
                <span className="font-extrabold text-slate-800">
                  {row.displayName}{' '}
                  {row.currentUser && <span className="text-xs text-brand-blue">(Bạn)</span>}
                </span>
              </div>
              <span className="font-black text-slate-700">{row.weeklyXp} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
