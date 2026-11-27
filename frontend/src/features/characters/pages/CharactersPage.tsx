import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Volume2 } from 'lucide-react';
import { apiClient } from '@/config/axios';
import { speakJapanese } from '@/shared/hooks/useAudioPreload';
import type { ApiResponse } from '@/shared/types/api';

type ScriptTab = 'HIRAGANA' | 'KATAKANA' | 'KANJI';

interface CharacterDto {
  id: number;
  scriptType: ScriptTab;
  charGroup: 'SEION' | 'DAKUTEN' | 'HANDAKUTEN' | 'YOON' | 'KANJI_N5' | 'KANJI_N4';
  rowName: string;
  colIndex: number;
  symbol: string;
  romaji: string;
  onyomi: string | null;
  kunyomi: string | null;
  meaningVi: string | null;
  strokes: number | null;
  displayOrder: number;
}

const KANA_GROUPS: Array<{
  key: CharacterDto['charGroup'];
  title: string;
  subtitle: string;
  cols: number;
  headers: string[];
}> = [
  {
    key: 'SEION',
    title: 'Bảng Cơ Bản (Seion — 46 âm)',
    subtitle: 'Đầy đủ 10 hàng: a, ka, sa, ta, na, ha, ma, ya, ra, wa/wo/n',
    cols: 5,
    headers: ['a', 'i', 'u', 'e', 'o'],
  },
  {
    key: 'DAKUTEN',
    title: 'Bảng Biến Âm — Dakuten (が・ざ・だ・ば — 20 âm)',
    subtitle: 'Thêm dấu ten-ten (゛): hàng ga, za (ji), da (ji/zu), ba',
    cols: 5,
    headers: ['a', 'i', 'u', 'e', 'o'],
  },
  {
    key: 'HANDAKUTEN',
    title: 'Bảng Bán Biến Âm — Handakuten (ぱ — 5 âm)',
    subtitle: 'Thêm dấu maru (゜): hàng pa, pi, pu, pe, po',
    cols: 5,
    headers: ['a', 'i', 'u', 'e', 'o'],
  },
  {
    key: 'YOON',
    title: 'Bảng Âm Ghép — Yōon (きゃ・しゃ・じゃ・ぴゃ — 33 âm)',
    subtitle: 'Kết hợp với ゃ・ゅ・ょ (kya, sha, cha, nya, hya, mya, rya, gya, ja, bya, pya)',
    cols: 3,
    headers: ['ya', 'yu', 'yo'],
  },
];

async function fetchCharacters(script: ScriptTab): Promise<CharacterDto[]> {
  const { data } = await apiClient.get<ApiResponse<CharacterDto[]>>(
    `/characters?script=${script}`,
  );
  return data.data;
}

export const CharactersPage: React.FC = () => {
  const [tab, setTab] = useState<ScriptTab>('HIRAGANA');

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['characters', tab],
    queryFn: () => fetchCharacters(tab),
  });

  const groupedRows = useMemo(() => {
    const byGroup = new Map<string, Map<string, CharacterDto[]>>();
    for (const item of items) {
      if (!byGroup.has(item.charGroup)) {
        byGroup.set(item.charGroup, new Map());
      }
      const rowMap = byGroup.get(item.charGroup)!;
      if (!rowMap.has(item.rowName)) {
        rowMap.set(item.rowName, []);
      }
      rowMap.get(item.rowName)!.push(item);
    }
    return byGroup;
  }, [items]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Bảng Chữ Cái Tiếng Nhật Đầy Đủ</h2>
        <p className="text-sm text-slate-500 mt-1">
          Dữ liệu thật từ MySQL: trọn bộ 104 Hiragana, 104 Katakana (Seion, Dakuten が・ざ・だ・ば, Handakuten ぱ, Yōon) và Kanji JLPT. Nhấn vào từng ô để nghe phát âm.
        </p>
      </div>

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
        {(['HIRAGANA', 'KATAKANA', 'KANJI'] as ScriptTab[]).map((t) => (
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

      {isLoading ? (
        <div className="py-12 text-center font-bold text-slate-400">
          Đang tải bảng chữ cái từ MySQL...
        </div>
      ) : isError ? (
        <div className="py-12 text-center font-bold text-brand-red">
          Không thể tải dữ liệu bảng chữ cái từ máy chủ.
        </div>
      ) : tab !== 'KANJI' ? (
        <div className="space-y-8">
          {KANA_GROUPS.map((group) => {
            const rowMap = groupedRows.get(group.key);
            if (!rowMap || rowMap.size === 0) return null;

            return (
              <section key={group.key} className="space-y-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900">{group.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">{group.subtitle}</p>
                </div>

                {/* Column vowel headers */}
                <div
                  className={`grid gap-2.5 text-center text-xs font-black uppercase text-slate-400 ${
                    group.cols === 5 ? 'grid-cols-5' : 'grid-cols-3'
                  }`}
                >
                  {group.headers.map((h) => (
                    <div key={h}>{h}</div>
                  ))}
                </div>

                {/* Aligned rows */}
                <div className="space-y-2.5">
                  {Array.from(rowMap.entries()).map(([rowName, chars]) => {
                    const slots: Array<CharacterDto | null> = Array(group.cols).fill(null);
                    for (const ch of chars) {
                      if (ch.colIndex >= 0 && ch.colIndex < group.cols) {
                        slots[ch.colIndex] = ch;
                      }
                    }

                    return (
                      <div
                        key={rowName}
                        className={`grid gap-2.5 ${
                          group.cols === 5 ? 'grid-cols-5' : 'grid-cols-3'
                        }`}
                      >
                        {slots.map((slot, idx) =>
                          slot ? (
                            <button
                              key={slot.id}
                              onClick={() => speakJapanese(slot.symbol, 1.0)}
                              className="group bg-white hover:bg-sky-50 border-2 border-slate-200 border-b-4 hover:border-brand-blue rounded-2xl py-3 px-1 flex flex-col items-center transition-all active:translate-y-0.5"
                            >
                              <span className="text-2xl sm:text-3xl font-bold text-slate-800">
                                {slot.symbol}
                              </span>
                              <span className="text-xs font-extrabold text-slate-400 group-hover:text-brand-blue mt-1">
                                {slot.romaji}
                              </span>
                            </button>
                          ) : (
                            <div
                              key={`${rowName}-empty-${idx}`}
                              className="rounded-2xl bg-slate-100/60 border border-dashed border-slate-200"
                            />
                          ),
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((k) => (
            <div
              key={k.id}
              className="bg-white border-2 border-slate-200 rounded-2xl p-4 flex items-center gap-4"
            >
              <button
                onClick={() => speakJapanese(k.symbol, 1.0)}
                className="w-16 h-16 shrink-0 rounded-2xl bg-emerald-50 text-brand-green font-black text-4xl flex items-center justify-center hover:bg-emerald-100"
              >
                {k.symbol}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-slate-800 truncate">{k.meaningVi}</span>
                  <span className="shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    {k.rowName} • {k.strokes ?? '?'} nét
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong>On:</strong> {k.onyomi || '—'}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>Kun:</strong> {k.kunyomi || '—'}
                </p>
              </div>
              <button
                onClick={() => speakJapanese(k.symbol, 1.0)}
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
