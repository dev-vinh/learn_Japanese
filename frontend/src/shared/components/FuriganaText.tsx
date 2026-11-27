import React from 'react';

interface FuriganaTextProps {
  markup: string;
  showFurigana: boolean;
  romaji?: string;
  showRomaji?: boolean;
  className?: string;
}

interface Segment {
  base: string;
  ruby?: string;
}

const RUBY_PATTERN = /([\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+)\[([^\]]+)\]/g;

function parseFurigana(markup: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;

  for (const match of markup.matchAll(RUBY_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ base: markup.slice(lastIndex, index) });
    }
    segments.push({ base: match[1], ruby: match[2] });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < markup.length) {
    segments.push({ base: markup.slice(lastIndex) });
  }

  return segments;
}

/**
 * Renders standardized Anki furigana markup (e.g. "食[た]べる") using HTML5 <ruby> tags,
 * with independent toggles for Furigana and Romaji reading aids.
 */
export const FuriganaText: React.FC<FuriganaTextProps> = ({
  markup,
  showFurigana,
  romaji,
  showRomaji = false,
  className = '',
}) => {
  const segments = parseFurigana(markup);

  return (
    <span className={`inline-flex flex-col items-center leading-snug ${className}`}>
      <span>
        {segments.map((seg, idx) =>
          seg.ruby && showFurigana ? (
            <ruby key={idx} className="mx-0.5">
              {seg.base}
              <rt>{seg.ruby}</rt>
            </ruby>
          ) : (
            <React.Fragment key={idx}>{seg.base}</React.Fragment>
          ),
        )}
      </span>
      {showRomaji && romaji && (
        <span className="mt-0.5 text-xs font-semibold tracking-wide text-slate-500">{romaji}</span>
      )}
    </span>
  );
};
