import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BookOpen, Flame, Gem, Heart, Languages, RotateCcw, ShoppingBag, Trophy } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';

const NAV_ITEMS = [
  { to: '/', label: 'Lộ trình', icon: BookOpen },
  { to: '/characters', label: 'Chữ cái', icon: Languages },
  { to: '/srs', label: 'Ôn tập SRS', icon: RotateCcw },
  { to: '/leagues', label: 'Bảng xếp hạng', icon: Trophy },
  { to: '/shop', label: 'Cửa hàng', icon: ShoppingBag },
];

export const AppShell: React.FC = () => {
  const { user, toggleFurigana, toggleRomaji } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-slate-200 bg-white px-4 py-6 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-3 mb-8">
          <span className="text-3xl">🇯🇵</span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-brand-green">Nihongo</h1>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              JLPT N5 – N1
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-3 rounded-2xl font-extrabold text-sm uppercase tracking-wide transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-brand-blue border-2 border-sky-200'
                    : 'text-slate-600 hover:bg-slate-100 border-2 border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Reading Aids Controls */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Hỗ trợ đọc (Reading Aids)
          </p>
          <label className="flex items-center justify-between text-sm font-bold text-slate-700 cursor-pointer">
            <span>Furigana (ふりがな)</span>
            <input
              type="checkbox"
              checked={user.showFurigana}
              onChange={toggleFurigana}
              className="h-4 w-4 accent-brand-green rounded"
            />
          </label>
          <label className="flex items-center justify-between text-sm font-bold text-slate-700 cursor-pointer">
            <span>Romaji</span>
            <input
              type="checkbox"
              checked={user.showRomaji}
              onChange={toggleRomaji}
              className="h-4 w-4 accent-brand-green rounded"
            />
          </label>
        </div>

        <footer className="mt-5 px-2 text-[11px] text-slate-400 leading-relaxed">
          Từ vựng tham chiếu JMdict, Tatoeba &amp; open-anki-jlpt-decks (CC-BY-SA).
        </footer>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Top Gamification Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 md:hidden">
            <span className="text-2xl">🇯🇵</span>
            <span className="font-black text-brand-green text-lg">Nihongo</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-sm font-bold text-slate-500">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-brand-green font-black">
              {user.currentJlptLevel}
            </span>
            <span>Xin chào, {user.displayName}</span>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="flex items-center gap-1.5 font-extrabold text-amber-500" title="Chuỗi ngày học (Streak)">
              <Flame className="w-5 h-5 fill-amber-500" />
              <span>{user.currentStreak}</span>
            </div>
            <div className="flex items-center gap-1.5 font-extrabold text-brand-blue" title="Gems">
              <Gem className="w-5 h-5 fill-sky-200" />
              <span>{user.gems}</span>
            </div>
            <div className="flex items-center gap-1.5 font-extrabold text-brand-red" title="Tim (Hearts)">
              <Heart className="w-5 h-5 fill-brand-red" />
              <span>{user.heartsCount}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 py-6">
          <Outlet />
        </main>
      </div>

      {/* Bottom Tab Bar (Mobile) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-extrabold ${
                isActive ? 'text-brand-blue' : 'text-slate-400'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
