import { create } from 'zustand';
import type { CompleteSessionResponse, LessonExercise } from '@/shared/types/api';

type FeedbackState = 'IDLE' | 'CORRECT' | 'WRONG';

interface LessonPlayerState {
  sessionId: string | null;
  lessonTitle: string;
  queue: LessonExercise[];
  totalInitial: number;
  completedCount: number;
  hearts: number;
  combo: number;
  maxCombo: number;
  wrongAttempts: number;
  mistakenVocabularyIds: number[];
  feedback: FeedbackState;
  correctAnswerDisplay: string;
  speakingMutedUntil: number | null;
  completionResult: CompleteSessionResponse | null;

  initSession: (sessionId: string, title: string, hearts: number, exercises: LessonExercise[]) => void;
  submitCorrect: () => void;
  submitWrong: (correctDisplay: string) => void;
  nextQuestion: () => void;
  muteSpeakingFor15Min: () => void;
  setCompletionResult: (result: CompleteSessionResponse) => void;
  reset: () => void;
}

export const useLessonPlayerStore = create<LessonPlayerState>((set, get) => ({
  sessionId: null,
  lessonTitle: '',
  queue: [],
  totalInitial: 0,
  completedCount: 0,
  hearts: 5,
  combo: 0,
  maxCombo: 0,
  wrongAttempts: 0,
  mistakenVocabularyIds: [],
  feedback: 'IDLE',
  correctAnswerDisplay: '',
  speakingMutedUntil: null,
  completionResult: null,

  initSession: (sessionId, lessonTitle, hearts, exercises) => {
    const now = Date.now();
    const mutedUntil = get().speakingMutedUntil;
    const filtered =
      mutedUntil && mutedUntil > now
        ? exercises.filter((e) => e.exerciseType !== 'SPEAKING')
        : exercises;

    set({
      sessionId,
      lessonTitle,
      queue: [...filtered],
      totalInitial: filtered.length,
      completedCount: 0,
      hearts,
      combo: 0,
      maxCombo: 0,
      wrongAttempts: 0,
      mistakenVocabularyIds: [],
      feedback: 'IDLE',
      correctAnswerDisplay: '',
      completionResult: null,
    });
  },

  submitCorrect: () =>
    set((state) => {
      const nextCombo = state.combo + 1;
      return {
        feedback: 'CORRECT',
        combo: nextCombo,
        maxCombo: Math.max(state.maxCombo, nextCombo),
        completedCount: state.completedCount + 1,
        correctAnswerDisplay: '',
      };
    }),

  submitWrong: (correctAnswerDisplay) =>
    set((state) => {
      const current = state.queue[0];
      const nextMistakes =
        current?.vocabularyId && !state.mistakenVocabularyIds.includes(current.vocabularyId)
          ? [...state.mistakenVocabularyIds, current.vocabularyId]
          : state.mistakenVocabularyIds;

      return {
        feedback: 'WRONG',
        combo: 0,
        wrongAttempts: state.wrongAttempts + 1,
        hearts: Math.max(0, state.hearts - 1),
        mistakenVocabularyIds: nextMistakes,
        correctAnswerDisplay,
      };
    }),

  /**
   * Mistake Queue rule:
   * - If CORRECT: remove current question from queue.
   * - If WRONG: push current question to the back of the queue so the learner must master 100%.
   */
  nextQuestion: () =>
    set((state) => {
      if (state.queue.length === 0) return state;
      const [current, ...rest] = state.queue;
      const nextQueue = state.feedback === 'WRONG' ? [...rest, current] : rest;
      return {
        queue: nextQueue,
        feedback: 'IDLE',
        correctAnswerDisplay: '',
      };
    }),

  muteSpeakingFor15Min: () =>
    set((state) => {
      const until = Date.now() + 15 * 60 * 1000;
      const nextQueue = state.queue.filter((e) => e.exerciseType !== 'SPEAKING');
      return {
        speakingMutedUntil: until,
        queue: nextQueue,
        totalInitial: Math.max(state.completedCount, nextQueue.length + state.completedCount),
        feedback: 'IDLE',
      };
    }),

  setCompletionResult: (completionResult) => set({ completionResult }),

  reset: () =>
    set({
      sessionId: null,
      queue: [],
      completedCount: 0,
      feedback: 'IDLE',
      completionResult: null,
    }),
}));
