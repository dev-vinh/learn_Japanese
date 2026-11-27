import { apiClient } from '@/config/axios';
import type {
  ApiResponse,
  CompleteSessionResponse,
  LessonExercise,
  StartSessionResponse,
} from '@/shared/types/api';

const DEMO_EXERCISES: LessonExercise[] = [
  {
    id: 1,
    vocabularyId: 1,
    exerciseOrder: 1,
    exerciseType: 'MULTIPLE_CHOICE',
    prompt: 'Chọn nghĩa đúng của từ sau',
    audioUrl: null,
    imageUrl: null,
    payload: {
      displayText: 'こんにちは',
      furigana: 'こんにちは',
      romaji: 'konnichiwa',
      ttsText: 'こんにちは',
      options: ['Xin chào', 'Tạm biệt', 'Cảm ơn', 'Xin lỗi'],
      correctAnswer: 'Xin chào',
    },
  },
  {
    id: 2,
    vocabularyId: 3,
    exerciseOrder: 2,
    exerciseType: 'LISTENING',
    prompt: 'Nghe audio và chọn nghĩa đúng',
    audioUrl: null,
    imageUrl: null,
    payload: {
      displayText: 'おはようございます',
      furigana: 'おはようございます',
      romaji: 'ohayou gozaimasu',
      ttsText: 'おはようございます',
      options: ['Chào buổi sáng', 'Chúc ngủ ngon', 'Cảm ơn nhiều', 'Hẹn gặp lại'],
      correctAnswer: 'Chào buổi sáng',
    },
  },
  {
    id: 3,
    vocabularyId: 4,
    exerciseOrder: 3,
    exerciseType: 'WORD_BANK',
    prompt: 'Ghép các thẻ từ thành câu: "Tôi ăn sushi"',
    audioUrl: null,
    imageUrl: null,
    payload: {
      sourceSentence: 'Tôi ăn sushi',
      tokens: ['すし', 'を', '食べます', '飲みます', '水'],
      correctTokens: ['すし', 'を', '食べます'],
      furigana: 'すしを食[た]べます',
      romaji: 'sushi o tabemasu',
    },
  },
  {
    id: 4,
    vocabularyId: 6,
    exerciseOrder: 4,
    exerciseType: 'FILL_BLANK',
    prompt: 'Điền trợ từ thích hợp vào chỗ trống',
    audioUrl: null,
    imageUrl: null,
    payload: {
      sentenceBefore: '水',
      sentenceAfter: '飲みます。',
      furiganaBefore: '水[みず]',
      furiganaAfter: '飲[の]みます。',
      translation: 'Tôi uống nước.',
      options: ['を', 'は', 'に', 'で'],
      correctAnswer: 'を',
    },
  },
  {
    id: 5,
    vocabularyId: 2,
    exerciseOrder: 5,
    exerciseType: 'MATCH_PAIRS',
    prompt: 'Nối 5 cặp tiếng Nhật với nghĩa tiếng Việt',
    audioUrl: null,
    imageUrl: null,
    payload: {
      pairs: [
        { id: 'p1', jp: 'こんにちは', reading: 'konnichiwa', vi: 'Xin chào' },
        { id: 'p2', jp: 'ありがとう', reading: 'arigatou', vi: 'Cảm ơn' },
        { id: 'p3', jp: 'おはよう', reading: 'ohayou', vi: 'Chào buổi sáng' },
        { id: 'p4', jp: '水', reading: 'mizu', vi: 'Nước' },
        { id: 'p5', jp: '食べる', reading: 'taberu', vi: 'Ăn' },
      ],
    },
  },
];

export async function startLessonSession(lessonId: number): Promise<StartSessionResponse> {
  try {
    const { data } = await apiClient.post<ApiResponse<StartSessionResponse>>(
      `/lessons/${lessonId}/sessions`,
      { legendary: false },
    );
    return data.data;
  } catch {
    return {
      sessionId: `demo-${lessonId}-${Date.now()}`,
      lessonId,
      lessonTitle: 'Xin chào & Tạm biệt (N5)',
      heartsRemaining: 5,
      preloadAudioUrls: [],
      exercises: DEMO_EXERCISES,
    };
  }
}

export async function completeLessonSession(
  sessionId: string,
  payload: { wrongAttempts: number; maxCombo: number; mistakenVocabularyIds: number[] },
): Promise<CompleteSessionResponse> {
  try {
    const { data } = await apiClient.post<ApiResponse<CompleteSessionResponse>>(
      `/lesson-sessions/${sessionId}/complete`,
      payload,
    );
    return data.data;
  } catch {
    const perfectBonus = payload.wrongAttempts === 0;
    const comboBonus = payload.maxCombo >= 5 ? 5 : 0;
    return {
      xpEarned: 15 + comboBonus + (perfectBonus ? 5 : 0),
      comboBonus,
      perfectBonus,
      newStreak: 4,
      heartsRemaining: Math.max(0, 5 - payload.wrongAttempts),
      gemsEarned: perfectBonus ? 10 : 5,
      totalXp: 340,
    };
  }
}
