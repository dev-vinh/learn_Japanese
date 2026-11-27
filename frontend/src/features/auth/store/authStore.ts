import { create } from 'zustand';
import type { JlptLevelCode, UserProfile } from '@/shared/types/api';

interface AuthState {
  user: UserProfile;
  isAuthenticated: boolean;
  setAuth: (accessToken: string, refreshToken: string, user: UserProfile) => void;
  logout: () => void;
  toggleFurigana: () => void;
  toggleRomaji: () => void;
  setJlptLevel: (level: JlptLevelCode) => void;
  applyGamificationUpdate: (patch: Partial<UserProfile>) => void;
}

const DEMO_USER: UserProfile = {
  id: 0,
  email: 'learner@nihongo.dev',
  username: 'nihongo_learner',
  displayName: 'Học viên N5',
  avatarUrl: null,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh',
  currentJlptLevel: 'N5',
  showFurigana: true,
  showRomaji: true,
  heartsCount: 5,
  nextHeartAt: null,
  currentStreak: 3,
  longestStreak: 7,
  streakFreezeCount: 1,
  gems: 450,
  totalXp: 320,
  weeklyXp: 145,
};

export const useAuthStore = create<AuthState>((set) => ({
  user: DEMO_USER,
  isAuthenticated: Boolean(localStorage.getItem('nihongo_access_token')),

  setAuth: (accessToken, refreshToken, user) => {
    localStorage.setItem('nihongo_access_token', accessToken);
    localStorage.setItem('nihongo_refresh_token', refreshToken);
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('nihongo_access_token');
    localStorage.removeItem('nihongo_refresh_token');
    set({ user: DEMO_USER, isAuthenticated: false });
  },

  toggleFurigana: () =>
    set((state) => ({
      user: { ...state.user, showFurigana: !state.user.showFurigana },
    })),

  toggleRomaji: () =>
    set((state) => ({
      user: { ...state.user, showRomaji: !state.user.showRomaji },
    })),

  setJlptLevel: (level) =>
    set((state) => ({
      user: {
        ...state.user,
        currentJlptLevel: level,
        showFurigana: level === 'N5' || level === 'N4',
        showRomaji: level === 'N5',
      },
    })),

  applyGamificationUpdate: (patch) =>
    set((state) => ({
      user: { ...state.user, ...patch },
    })),
}));
