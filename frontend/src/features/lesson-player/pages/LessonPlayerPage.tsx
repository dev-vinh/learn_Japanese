import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Flame, Heart, Mic, Turtle, Volume2, X, XCircle } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { completeLessonSession, startLessonSession } from '@/features/lesson-player/api/lessonApi';
import { useLessonPlayerStore } from '@/features/lesson-player/store/lessonPlayerStore';
import { Button } from '@/shared/components/Button';
import { FuriganaText } from '@/shared/components/FuriganaText';
import { playJapaneseAudio, speakJapanese, useAudioPreload } from '@/shared/hooks/useAudioPreload';
import { sfx } from '@/shared/utils/sfx';
import type { LessonExercise } from '@/shared/types/api';

export const LessonPlayerPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const { user, toggleFurigana, toggleRomaji, applyGamificationUpdate } = useAuthStore();

  const {
    sessionId,
    queue,
    totalInitial,
    completedCount,
    hearts,
    combo,
    maxCombo,
    wrongAttempts,
    mistakenVocabularyIds,
    feedback,
    correctAnswerDisplay,
    completionResult,
    initSession,
    submitCorrect,
    submitWrong,
    nextQuestion,
    muteSpeakingFor15Min,
    setCompletionResult,
    reset,
  } = useLessonPlayerStore();

  const [audioUrls, setAudioUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [wordBankSelected, setWordBankSelected] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [mismatchShake, setMismatchShake] = useState(false);

  const { ready: audioReady } = useAudioPreload(audioUrls);
  const currentExercise: LessonExercise | undefined = queue[0];

  useEffect(() => {
    let active = true;
    setLoading(true);
    startLessonSession(Number(lessonId || 1)).then((res) => {
      if (!active) return;
      setAudioUrls(res.preloadAudioUrls);
      initSession(res.sessionId, res.lessonTitle, res.heartsRemaining, res.exercises);
      setLoading(false);
    });
    return () => {
      active = false;
      reset();
    };
  }, [lessonId, initSession, reset]);

  // Reset per-question local selections whenever the active exercise changes
  useEffect(() => {
    setSelectedOption(null);
    setWordBankSelected([]);
    setMatchedIds([]);
    setSelectedLeft(null);
  }, [currentExercise?.id, completedCount, wrongAttempts]);

  // Trigger backend completion once queue empties
  useEffect(() => {
    if (!loading && sessionId && queue.length === 0 && !completionResult && totalInitial > 0) {
      sfx.complete();
      completeLessonSession(sessionId, {
        wrongAttempts,
        maxCombo,
        mistakenVocabularyIds,
      }).then((res) => {
        setCompletionResult(res);
        applyGamificationUpdate({
          heartsCount: res.heartsRemaining,
          currentStreak: res.newStreak,
          totalXp: res.totalXp,
          gems: user.gems + res.gemsEarned,
        });
      });
    }
  }, [
    loading,
    sessionId,
    queue.length,
    completionResult,
    totalInitial,
    wrongAttempts,
    maxCombo,
    mistakenVocabularyIds,
    setCompletionResult,
    applyGamificationUpdate,
    user.gems,
  ]);

  const shuffledRightPairs = useMemo(() => {
    const pairs = currentExercise?.payload.pairs ?? [];
    return [...pairs].sort((a, b) => a.vi.localeCompare(b.vi));
  }, [currentExercise]);

  const handleCheck = useCallback(() => {
    if (!currentExercise || feedback !== 'IDLE') return;
    const { exerciseType, payload } = currentExercise;

    if (exerciseType === 'MULTIPLE_CHOICE' || exerciseType === 'LISTENING' || exerciseType === 'FILL_BLANK') {
      if (!selectedOption) return;
      if (selectedOption === payload.correctAnswer) {
        sfx.correct();
        submitCorrect();
      } else {
        sfx.wrong();
        submitWrong(payload.correctAnswer ?? '');
      }
      return;
    }

    if (exerciseType === 'WORD_BANK') {
      const expected = (payload.correctTokens ?? []).join('');
      const actual = wordBankSelected.join('');
      if (!actual) return;
      if (actual === expected) {
        sfx.correct();
        submitCorrect();
      } else {
        sfx.wrong();
        submitWrong(expected);
      }
    }
  }, [currentExercise, feedback, selectedOption, wordBankSelected, submitCorrect, submitWrong]);

  // Keyboard shortcuts: 1-4 select option, Enter checks or continues
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentExercise) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (feedback === 'IDLE') {
          handleCheck();
        } else {
          nextQuestion();
        }
        return;
      }
      const num = Number(e.key);
      if (feedback === 'IDLE' && num >= 1 && num <= 4 && currentExercise.payload.options) {
        const opt = currentExercise.payload.options[num - 1];
        if (opt) setSelectedOption(opt);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentExercise, feedback, handleCheck, nextQuestion]);

  const handlePairRightClick = (rightId: string) => {
    if (!selectedLeft || !currentExercise?.payload.pairs) return;
    if (selectedLeft === rightId) {
      const nextMatched = [...matchedIds, rightId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      sfx.correct();
      if (nextMatched.length === currentExercise.payload.pairs.length) {
        submitCorrect();
      }
    } else {
      sfx.wrong();
      setMismatchShake(true);
      setTimeout(() => setMismatchShake(false), 380);
      setSelectedLeft(null);
    }
  };

  if (loading || !audioReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="w-12 h-12 rounded-full border-4 border-brand-green border-t-transparent animate-spin" />
        <p className="font-extrabold text-slate-500">Đang tải trước âm thanh &amp; câu hỏi...</p>
      </div>
    );
  }

  if (hearts <= 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border-2 border-slate-200 p-8 text-center space-y-5">
          <Heart className="w-16 h-16 mx-auto text-slate-300" />
          <h2 className="text-2xl font-black text-slate-900">Bạn đã hết Tim!</h2>
          <p className="text-sm text-slate-600">
            Tim sẽ tự hồi 1 tim mỗi 4 giờ, hoặc bạn có thể vào Cửa hàng dùng Gems để hồi đầy ngay.
          </p>
          <div className="flex flex-col gap-3">
            <Button variant="secondary" fullWidth onClick={() => navigate('/shop')}>
              Vào Cửa hàng hồi tim
            </Button>
            <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
              Quay về Lộ trình
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (completionResult) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white rounded-3xl border-2 border-slate-200 p-8 text-center space-y-6 shadow-lg"
        >
          <div className="text-5xl">🎉</div>
          <div>
            <h2 className="text-2xl font-black text-brand-green">Hoàn thành bài học!</h2>
            {completionResult.perfectBonus && (
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 font-black text-xs uppercase">
                Huy hiệu Perfect 100%
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-50 p-3">
              <p className="text-xs font-extrabold text-emerald-600 uppercase">XP</p>
              <p className="text-xl font-black text-emerald-700">+{completionResult.xpEarned}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3">
              <p className="text-xs font-extrabold text-amber-600 uppercase">Streak</p>
              <p className="text-xl font-black text-amber-700">{completionResult.newStreak} ngày</p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-3">
              <p className="text-xs font-extrabold text-sky-600 uppercase">Gems</p>
              <p className="text-xl font-black text-sky-700">+{completionResult.gemsEarned}</p>
            </div>
          </div>
          <Button fullWidth onClick={() => navigate('/')}>
            Tiếp tục lộ trình
          </Button>
        </motion.div>
      </div>
    );
  }

  const progressPct = totalInitial > 0 ? Math.min(100, (completedCount / totalInitial) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Progress & Hearts Bar */}
      <header className="max-w-3xl w-full mx-auto px-4 py-5 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 text-slate-400 hover:text-slate-700"
          aria-label="Thoát bài học"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-brand-green rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>

        {combo >= 3 && (
          <div className="flex items-center gap-1 text-amber-500 font-black text-sm">
            <Flame className="w-4 h-4 fill-amber-500" />
            {combo}x
          </div>
        )}

        <div className="flex items-center gap-1.5 text-brand-red font-black">
          <Heart className="w-5 h-5 fill-brand-red" />
          <span>{hearts}</span>
        </div>
      </header>

      {/* Reading Aids Mini Bar */}
      <div className="max-w-3xl w-full mx-auto px-4 flex justify-end gap-3 text-xs font-extrabold text-slate-500">
        <button
          onClick={toggleFurigana}
          className={`px-2.5 py-1 rounded-lg border ${user.showFurigana ? 'border-brand-green text-brand-green bg-emerald-50' : 'border-slate-200'}`}
        >
          Furigana: {user.showFurigana ? 'BẬT' : 'TẮT'}
        </button>
        <button
          onClick={toggleRomaji}
          className={`px-2.5 py-1 rounded-lg border ${user.showRomaji ? 'border-brand-blue text-brand-blue bg-sky-50' : 'border-slate-200'}`}
        >
          Romaji: {user.showRomaji ? 'BẬT' : 'TẮT'}
        </button>
      </div>

      {/* Exercise Stage */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 flex flex-col justify-center">
        {currentExercise && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentExercise.id}-${completedCount}-${wrongAttempts}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: mismatchShake ? [-8, 8, -6, 6, 0] : 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-black text-slate-900">{currentExercise.prompt}</h2>

              {/* MULTIPLE_CHOICE & LISTENING */}
              {(currentExercise.exerciseType === 'MULTIPLE_CHOICE' ||
                currentExercise.exerciseType === 'LISTENING') && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 p-5 rounded-3xl bg-slate-50 border-2 border-slate-200">
                    <button
                      onClick={() =>
                        playJapaneseAudio(
                          currentExercise.audioUrl,
                          currentExercise.payload.ttsText ?? currentExercise.payload.displayText,
                          1.0,
                        )
                      }
                      className="w-14 h-14 rounded-2xl bg-brand-blue border-b-4 border-brand-blueDark text-white flex items-center justify-center shrink-0 active:translate-y-0.5"
                      title="Nghe tốc độ bình thường (1.0x)"
                    >
                      <Volume2 className="w-7 h-7" />
                    </button>

                    {currentExercise.exerciseType === 'LISTENING' && (
                      <button
                        onClick={() =>
                          playJapaneseAudio(
                            currentExercise.audioUrl,
                            currentExercise.payload.ttsText ?? currentExercise.payload.displayText,
                            0.6,
                          )
                        }
                        className="w-12 h-12 rounded-2xl bg-sky-100 border-b-4 border-sky-300 text-brand-blue flex items-center justify-center shrink-0 active:translate-y-0.5"
                        title="Nghe chậm (0.6x)"
                      >
                        <Turtle className="w-6 h-6" />
                      </button>
                    )}

                    {currentExercise.exerciseType === 'MULTIPLE_CHOICE' &&
                      currentExercise.payload.displayText && (
                        <FuriganaText
                          markup={currentExercise.payload.furigana ?? currentExercise.payload.displayText}
                          showFurigana={user.showFurigana}
                          romaji={currentExercise.payload.romaji}
                          showRomaji={user.showRomaji}
                          className="text-2xl font-black text-slate-800 ml-2"
                        />
                      )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {(currentExercise.payload.options ?? []).map((opt, idx) => {
                      const active = selectedOption === opt;
                      return (
                        <button
                          key={opt}
                          disabled={feedback !== 'IDLE'}
                          onClick={() => setSelectedOption(opt)}
                          className={`p-4 rounded-2xl border-2 border-b-4 text-left font-extrabold flex items-center gap-3 transition-all ${
                            active
                              ? 'border-brand-blue bg-sky-50 text-brand-blue'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <span className="w-7 h-7 rounded-lg border border-slate-300 text-xs font-black flex items-center justify-center text-slate-400">
                            {idx + 1}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* WORD_BANK */}
              {currentExercise.exerciseType === 'WORD_BANK' && (
                <div className="space-y-6">
                  <p className="text-lg font-bold text-slate-600 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    “{currentExercise.payload.sourceSentence}”
                  </p>

                  <div className="min-h-[72px] p-4 rounded-2xl border-2 border-dashed border-slate-300 flex flex-wrap gap-2 items-center">
                    {wordBankSelected.map((token, idx) => (
                      <button
                        key={`${token}-${idx}`}
                        disabled={feedback !== 'IDLE'}
                        onClick={() =>
                          setWordBankSelected((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="px-4 py-2 rounded-xl bg-sky-50 border-2 border-brand-blue text-brand-blue font-extrabold"
                      >
                        {token}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {(currentExercise.payload.tokens ?? []).map((token) => {
                      const used = wordBankSelected.includes(token);
                      return (
                        <button
                          key={token}
                          disabled={used || feedback !== 'IDLE'}
                          onClick={() => {
                            speakJapanese(token, 1.0);
                            setWordBankSelected((prev) => [...prev, token]);
                          }}
                          className={`px-4 py-2.5 rounded-2xl border-2 border-b-4 font-extrabold transition-all ${
                            used
                              ? 'bg-slate-100 border-slate-200 text-transparent'
                              : 'bg-white border-slate-200 hover:border-brand-blue text-slate-800'
                          }`}
                        >
                          {token}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* FILL_BLANK */}
              {currentExercise.exerciseType === 'FILL_BLANK' && (
                <div className="space-y-6">
                  <div className="p-6 rounded-3xl bg-slate-50 border-2 border-slate-200 text-center space-y-2">
                    <div className="text-2xl font-black text-slate-800 flex items-center justify-center flex-wrap gap-2">
                      <FuriganaText
                        markup={currentExercise.payload.furiganaBefore ?? currentExercise.payload.sentenceBefore ?? ''}
                        showFurigana={user.showFurigana}
                      />
                      <span className="inline-block min-w-[56px] px-3 py-1 rounded-xl border-b-4 border-brand-blue bg-white text-brand-blue">
                        {selectedOption ?? '___'}
                      </span>
                      <FuriganaText
                        markup={currentExercise.payload.furiganaAfter ?? currentExercise.payload.sentenceAfter ?? ''}
                        showFurigana={user.showFurigana}
                      />
                    </div>
                    {currentExercise.payload.translation && (
                      <p className="text-sm font-bold text-slate-500">{currentExercise.payload.translation}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    {(currentExercise.payload.options ?? []).map((opt, idx) => (
                      <button
                        key={opt}
                        disabled={feedback !== 'IDLE'}
                        onClick={() => {
                          speakJapanese(opt, 1.0);
                          setSelectedOption(opt);
                        }}
                        className={`py-4 rounded-2xl border-2 border-b-4 font-black text-xl ${
                          selectedOption === opt
                            ? 'border-brand-blue bg-sky-50 text-brand-blue'
                            : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <span className="block text-[10px] text-slate-400">{idx + 1}</span>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* MATCH_PAIRS */}
              {currentExercise.exerciseType === 'MATCH_PAIRS' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    {(currentExercise.payload.pairs ?? []).map((p) => {
                      const matched = matchedIds.includes(p.id);
                      const selected = selectedLeft === p.id;
                      return (
                        <button
                          key={p.id}
                          disabled={matched}
                          onClick={() => {
                            speakJapanese(p.jp, 1.0);
                            setSelectedLeft(p.id);
                          }}
                          className={`w-full p-3.5 rounded-2xl border-2 border-b-4 font-extrabold transition-all ${
                            matched
                              ? 'opacity-30 border-slate-200 bg-slate-100'
                              : selected
                                ? 'border-brand-blue bg-sky-50 text-brand-blue'
                                : 'border-slate-200 bg-white text-slate-800'
                          }`}
                        >
                          <div>{p.jp}</div>
                          {user.showRomaji && (
                            <div className="text-[11px] font-bold text-slate-400">{p.reading}</div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-3">
                    {shuffledRightPairs.map((p) => {
                      const matched = matchedIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          disabled={matched || !selectedLeft}
                          onClick={() => handlePairRightClick(p.id)}
                          className={`w-full p-4 rounded-2xl border-2 border-b-4 font-extrabold transition-all ${
                            matched
                              ? 'opacity-30 border-slate-200 bg-slate-100'
                              : 'border-slate-200 bg-white hover:border-brand-blue text-slate-800'
                          }`}
                        >
                          {p.vi}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SPEAKING */}
              {currentExercise.exerciseType === 'SPEAKING' && (
                <div className="text-center space-y-5 p-6 rounded-3xl bg-slate-50 border-2 border-slate-200">
                  <FuriganaText
                    markup={currentExercise.payload.furigana ?? currentExercise.payload.displayText ?? ''}
                    showFurigana={user.showFurigana}
                    romaji={currentExercise.payload.romaji}
                    showRomaji={user.showRomaji}
                    className="text-3xl font-black text-slate-800"
                  />
                  <Button variant="secondary" onClick={submitCorrect}>
                    <span className="inline-flex items-center gap-2">
                      <Mic className="w-5 h-5" /> Nhấn để nói (ja-JP)
                    </span>
                  </Button>
                  <div>
                    <button
                      onClick={muteSpeakingFor15Min}
                      className="text-xs font-extrabold uppercase text-slate-400 hover:text-slate-600"
                    >
                      Hiện không thể nói (Ẩn 15 phút)
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Instant Feedback Footer */}
      <footer
        className={`border-t-2 px-4 py-5 transition-colors ${
          feedback === 'CORRECT'
            ? 'bg-emerald-50 border-emerald-200'
            : feedback === 'WRONG'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          {feedback === 'IDLE' ? (
            <>
              <span className="text-xs font-bold text-slate-400 hidden sm:inline">
                Phím tắt: 1–4 chọn đáp án • Enter kiểm tra
              </span>
              {currentExercise?.exerciseType !== 'MATCH_PAIRS' && (
                <Button
                  className="ml-auto"
                  disabled={!selectedOption && wordBankSelected.length === 0}
                  onClick={handleCheck}
                >
                  Kiểm tra
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                {feedback === 'CORRECT' ? (
                  <CheckCircle2 className="w-9 h-9 text-brand-green shrink-0" />
                ) : (
                  <XCircle className="w-9 h-9 text-brand-red shrink-0" />
                )}
                <div>
                  <p
                    className={`font-black text-lg ${
                      feedback === 'CORRECT' ? 'text-brand-greenDark' : 'text-brand-redDark'
                    }`}
                  >
                    {feedback === 'CORRECT' ? 'Chính xác!' : 'Chưa đúng rồi!'}
                  </p>
                  {feedback === 'WRONG' && correctAnswerDisplay && (
                    <p className="text-sm font-bold text-rose-700">
                      Đáp án đúng: {correctAnswerDisplay} (Câu này sẽ quay lại ở cuối bài)
                    </p>
                  )}
                </div>
              </div>
              <Button variant={feedback === 'CORRECT' ? 'primary' : 'danger'} onClick={nextQuestion}>
                Tiếp tục
              </Button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
