import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Button } from '@/shared/components/Button';
import { FuriganaText } from '@/shared/components/FuriganaText';
import { speakJapanese } from '@/shared/hooks/useAudioPreload';

interface SrsCard {
  id: number;
  word: string;
  furigana: string;
  romaji: string;
  meaningVi: string;
  exampleJp: string;
  exampleVi: string;
}

const SAMPLE_CARDS: SrsCard[] = [
  {
    id: 1,
    word: '食べる',
    furigana: '食[た]べる',
    romaji: 'taberu',
    meaningVi: 'Ăn',
    exampleJp: 'すしを食べます。',
    exampleVi: 'Tôi ăn sushi.',
  },
  {
    id: 2,
    word: '飲む',
    furigana: '飲[の]む',
    romaji: 'nomu',
    meaningVi: 'Uống',
    exampleJp: 'お茶を飲みます。',
    exampleVi: 'Tôi uống trà.',
  },
];

export const SrsReviewPage: React.FC = () => {
  const { user } = useAuthStore();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const card = SAMPLE_CARDS[index];

  const handleRate = () => {
    setRevealed(false);
    setIndex((prev) => prev + 1);
  };

  if (!card) {
    return (
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-10 text-center space-y-4">
        <div className="text-4xl">✨</div>
        <h2 className="text-xl font-black text-slate-900">Đã ôn xong tất cả thẻ SRS hôm nay!</h2>
        <Button variant="secondary" onClick={() => setIndex(0)}>
          Ôn tập lại
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Ôn tập ngắt quãng (SRS)</h2>
        <p className="text-sm text-slate-500">
          Thuật toán SM-2 tự động nhắc lại từ vựng &amp; Kanji bạn hay làm sai.
        </p>
      </div>

      <div className="bg-white rounded-3xl border-2 border-slate-200 p-8 text-center space-y-6 shadow-sm">
        <div className="flex justify-center items-center gap-3">
          <FuriganaText
            markup={card.furigana}
            showFurigana={user.showFurigana}
            romaji={card.romaji}
            showRomaji={user.showRomaji}
            className="text-4xl font-black text-slate-900"
          />
          <button
            onClick={() => speakJapanese(card.word, 1.0)}
            className="p-2.5 rounded-xl bg-sky-50 text-brand-blue hover:bg-sky-100"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {revealed ? (
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <p className="text-2xl font-black text-brand-green">{card.meaningVi}</p>
            <div className="text-sm text-slate-600 bg-slate-50 rounded-2xl p-4">
              <p className="font-bold text-slate-800">{card.exampleJp}</p>
              <p className="mt-1">{card.exampleVi}</p>
            </div>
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
    </div>
  );
};
