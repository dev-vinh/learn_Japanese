import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakJapanese } from '@/shared/hooks/useAudioPreload';

interface KanaChar {
  char: string;
  romaji: string;
}

interface KanjiItem {
  char: string;
  on: string;
  kun: string;
  meaningVi: string;
  strokes: number;
  jlpt: string;
}

const HIRAGANA: KanaChar[] = [
  { char: 'あ', romaji: 'a' }, { char: 'い', romaji: 'i' }, { char: 'う', romaji: 'u' }, { char: 'え', romaji: 'e' }, { char: 'お', romaji: 'o' },
  { char: 'か', romaji: 'ka' }, { char: 'き', romaji: 'ki' }, { char: 'く', romaji: 'ku' }, { char: 'け', romaji: 'ke' }, { char: 'こ', romaji: 'ko' },
  { char: 'さ', romaji: 'sa' }, { char: 'し', romaji: 'shi' }, { char: 'す', romaji: 'su' }, { char: 'せ', romaji: 'se' }, { char: 'そ', romaji: 'so' },
  { char: 'た', romaji: 'ta' }, { char: 'ち', romaji: 'chi' }, { char: 'つ', romaji: 'tsu' }, { char: 'て', romaji: 'te' }, { char: 'と', romaji: 'to' },
  { char: 'な', romaji: 'na' }, { char: 'に', romaji: 'ni' }, { char: 'ぬ', romaji: 'nu' }, { char: 'ね', romaji: 'ne' }, { char: 'の', romaji: 'no' },
];

const KATAKANA: KanaChar[] = [
  { char: 'ア', romaji: 'a' }, { char: 'イ', romaji: 'i' }, { char: 'ウ', romaji: 'u' }, { char: 'エ', romaji: 'e' }, { char: 'オ', romaji: 'o' },
  { char: 'カ', romaji: 'ka' }, { char: 'キ', romaji: 'ki' }, { char: 'ク', romaji: 'ku' }, { char: 'ケ', romaji: 'ke' }, { char: 'コ', romaji: 'ko' },
  { char: 'サ', romaji: 'sa' }, { char: 'シ', romaji: 'shi' }, { char: 'ス', romaji: 'su' }, { char: 'セ', romaji: 'se' }, { char: 'ソ', romaji: 'so' },
  { char: 'タ', romaji: 'ta' }, { char: 'チ', romaji: 'chi' }, { char: 'ツ', romaji: 'tsu' }, { char: 'テ', romaji: 'te' }, { char: 'ト', romaji: 'to' },
  { char: 'ナ', romaji: 'na' }, { char: 'ニ', romaji: 'ni' }, { char: 'ヌ', romaji: 'nu' }, { char: 'ネ', romaji: 'ne' }, { char: 'ノ', romaji: 'no' },
];

const KANJI_N5: KanjiItem[] = [
  { char: '日', on: 'ニチ・ジツ', kun: 'ひ・か', meaningVi: 'Ngày, mặt trời', strokes: 4, jlpt: 'N5' },
  { char: '水', on: 'スイ', kun: 'みず', meaningVi: 'Nước', strokes: 4, jlpt: 'N5' },
  { char: '食', on: 'ショク', kun: 'た(べる)', meaningVi: 'Ăn, thực phẩm', strokes: 9, jlpt: 'N5' },
  { char: '飲', on: 'イン', kun: 'の(む)', meaningVi: 'Uống', strokes: 12, jlpt: 'N5' },
  { char: '人', on: 'ジン・ニン', kun: 'ひと', meaningVi: 'Người', strokes: 2, jlpt: 'N5' },
  { char: '山', on: 'サン', kun: 'やま', meaningVi: 'Núi', strokes: 3, jlpt: 'N5' },
];

type Tab = 'hiragana' | 'katakana' | 'kanji';

export const CharactersPage: React.FC = () => {
  const [tab, setTab] = useState<Tab>('hiragana');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Học Chữ Cái Tiếng Nhật</h2>
        <p className="text-sm text-slate-500 mt-1">
          Nhấn vào từng ký tự để nghe phát âm chuẩn tiếng Nhật (ja-JP).
        </p>
      </div>

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
        {(['hiragana', 'katakana', 'kanji'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 rounded-xl font-extrabold text-sm uppercase transition-colors ${
              tab === t ? 'bg-brand-blue text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab !== 'kanji' ? (
        <div className="grid grid-cols-5 gap-3">
          {(tab === 'hiragana' ? HIRAGANA : KATAKANA).map((item) => (
            <button
              key={item.char}
              onClick={() => speakJapanese(item.char, 1.0)}
              className="group bg-white hover:bg-sky-50 border-2 border-slate-200 border-b-4 hover:border-brand-blue rounded-2xl py-4 flex flex-col items-center transition-all active:translate-y-0.5"
            >
              <span className="text-3xl font-bold text-slate-800">{item.char}</span>
              <span className="text-xs font-extrabold text-slate-400 group-hover:text-brand-blue mt-1">
                {item.romaji}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {KANJI_N5.map((k) => (
            <div
              key={k.char}
              className="bg-white border-2 border-slate-200 rounded-2xl p-4 flex items-center gap-4"
            >
              <button
                onClick={() => speakJapanese(k.char, 1.0)}
                className="w-16 h-16 shrink-0 rounded-2xl bg-emerald-50 text-brand-green font-black text-4xl flex items-center justify-center hover:bg-emerald-100"
              >
                {k.char}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-800">{k.meaningVi}</span>
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    {k.jlpt} • {k.strokes} nét
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong>On:</strong> {k.on}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>Kun:</strong> {k.kun}
                </p>
              </div>
              <button
                onClick={() => speakJapanese(k.char, 1.0)}
                className="p-2 text-slate-400 hover:text-brand-blue"
                aria-label="Phát âm"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
