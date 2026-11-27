import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Volume2 } from 'lucide-react';
import { apiClient } from '@/config/axios';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Button } from '@/shared/components/Button';
import { FuriganaText } from '@/shared/components/FuriganaText';
import { speakJapanese } from '@/shared/hooks/useAudioPreload';
import type { ApiResponse, JlptLevelCode } from '@/shared/types/api';

interface VocabCardDto {
  id: number;
  jlptLevel: string;
  word: string;
  reading: string;
  furiganaMarkup: string | null;
  romaji: string | null;
  meaningEn: string | null;
  meaningVi: string | null;
  audioUrl: string | null;
  exampleSentenceJp: string | null;
  exampleSentenceVi: string | null;
}

async function fetchSrsDeck(level: JlptLevelCode): Promise<VocabCardDto[]> {
  const { data } = await apiClient.get<ApiResponse<VocabCardDto[]>>(
    `/jlpt-levels/${level}/vocabularies?page=0&size=25`,
  );
  return data.data;
}

export const SrsReviewPage: React.FC = () => {
  const { user, setJlptLevel } = useAuthStore();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const { data: cards = [], isLoading } = useQuery({
    queryKey: ['srs-vocab-deck', user.currentJlptLevel],
    queryFn: () => fetchSrsDeck(user.currentJlptLevel),
  });

  const card = cards[index];

  const handleRate = () => {
    setRevealed(false);
    setIndex((prev) => prev + 1);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Ôn tập ngắt quãng (SRS)</h2>
          <p className="text-sm text-slate-500">
            Dữ liệu thật từ kho JLPT {user.currentJlptLevel} ({cards.length} thẻ trong phiên này).
          </p>
        </div>
        <select
          value={user.currentJlptLevel}
          onChange={(e) => {
            setJlptLevel(e.target.value as JlptLevelCode);
            setIndex(0);
            setRevealed(false);
          }}
          className="px-3 py-2 rounded-xl border-2 border-slate-200 bg-white font-black text-sm text-slate-700"
        >
          {(['N5', 'N4', 'N3', 'N2', 'N1'] as JlptLevelCode[]).map((lv) => (
            <option key={lv} value={lv}>
              JLPT {lv}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-10 text-center font-bold text-slate-400">
          Đang tải thẻ từ vựng từ MySQL...
        </div>
      ) : !card ? (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-10 text-center space-y-4">
          <div className="text-4xl">✨</div>
          <h3 className="text-xl font-black text-slate-900">Đã ôn xong phiên SRS {user.currentJlptLevel}!</h3>
          <Button variant="secondary" onClick={() => setIndex(0)}>
            Ôn tập lại
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-8 text-center space-y-6 shadow-sm">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Thẻ {index + 1} / {cards.length} • {card.jlptLevel}
          </div>

          <div className="flex justify-center items-center gap-3">
            <FuriganaText
              markup={card.furiganaMarkup ?? card.word}
              showFurigana={user.showFurigana}
              romaji={card.romaji ?? undefined}
              showRomaji={user.showRomaji}
              className="text-4xl font-black text-slate-900"
            />
            <button
              onClick={() => speakJapanese(card.reading || card.word, 1.0)}
              className="p-2.5 rounded-xl bg-sky-50 text-brand-blue hover:bg-sky-100"
              aria-label="Nghe phát âm"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {revealed ? (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <p className="text-2xl font-black text-brand-green">
                {card.meaningVi || card.meaningEn}
              </p>
              {card.meaningVi && card.meaningEn && (
                <p className="text-sm font-semibold text-slate-500">{card.meaningEn}</p>
              )}
              {card.exampleSentenceJp && (
                <div className="text-sm text-slate-600 bg-slate-50 rounded-2xl p-4">
                  <p className="font-bold text-slate-800">{card.exampleSentenceJp}</p>
                  {card.exampleSentenceVi && <p className="mt-1">{card.exampleSentenceVi}</p>}
                </div>
              )}
              <div className="grid grid-cols-4 gap-2 pt-2">
                <Button variant="danger" onClick={handleRate}>Quên</Button>
                <Button variant="gold" onClick={handleRate}>Khó</Button>
                <Button variant="primary" onClick={handleRate}>Tốt</Button>
                <Button variant="secondary" onClick={handleRate}>Dễ</Button>
              </div>
            </div>
          ) : (
            <Button fullWidth variant="secondary" onClick={() => setRevealed(true)}>
              Hiện đáp án
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
