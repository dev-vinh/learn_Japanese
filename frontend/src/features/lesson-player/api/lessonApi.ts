import { apiClient } from '@/config/axios';
import type {
  ApiResponse,
  CompleteSessionResponse,
  StartSessionResponse,
} from '@/shared/types/api';

export async function startLessonSession(lessonId: number): Promise<StartSessionResponse> {
  const hasToken = Boolean(localStorage.getItem('nihongo_access_token'));
  if (hasToken) {
    try {
      const { data } = await apiClient.post<ApiResponse<StartSessionResponse>>(
        `/lessons/${lessonId}/sessions`,
        { legendary: false },
      );
      return data.data;
    } catch {
      // Fall through to public lesson exercises endpoint when token is missing/expired
    }
  }
  const { data } = await apiClient.get<ApiResponse<StartSessionResponse>>(
    `/lessons/${lessonId}/exercises`,
  );
  return data.data;
}

export async function completeLessonSession(
  sessionId: string,
  payload: { wrongAttempts: number; maxCombo: number; mistakenVocabularyIds: number[] },
): Promise<CompleteSessionResponse> {
  if (!sessionId.startsWith('guest-')) {
    const { data } = await apiClient.post<ApiResponse<CompleteSessionResponse>>(
      `/lesson-sessions/${sessionId}/complete`,
      payload,
    );
    return data.data;
  }

  const perfectBonus = payload.wrongAttempts === 0;
  const comboBonus = payload.maxCombo >= 5 ? 5 : 0;
  return {
    xpEarned: 15 + comboBonus + (perfectBonus ? 5 : 0),
    comboBonus,
    perfectBonus,
    newStreak: 1,
    heartsRemaining: Math.max(0, 5 - payload.wrongAttempts),
    gemsEarned: perfectBonus ? 10 : 5,
    totalXp: 15 + comboBonus + (perfectBonus ? 5 : 0),
  };
}
