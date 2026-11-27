import { useEffect, useState } from 'react';

const audioCache = new Map<string, HTMLAudioElement>();

/**
 * Preloads lesson audio URLs from CDN before rendering the first exercise (~0ms latency).
 */
export function useAudioPreload(urls: string[]) {
  const [ready, setReady] = useState(urls.length === 0);

  useEffect(() => {
    const validUrls = urls.filter((u) => Boolean(u));
    if (validUrls.length === 0) {
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);

    const loaders = validUrls.map(
      (url) =>
        new Promise<void>((resolve) => {
          if (audioCache.has(url)) {
            resolve();
            return;
          }
          const audio = new Audio();
          audio.preload = 'auto';
          audio.crossOrigin = 'anonymous';
          audio.src = url;
          audio.oncanplaythrough = () => {
            audioCache.set(url, audio);
            resolve();
          };
          audio.onerror = () => resolve();
          audio.load();
        }),
    );

    Promise.all(loaders).finally(() => {
      if (!cancelled) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [urls]);

  return { ready };
}

/**
 * Plays cached CDN audio at 1.0x or 0.6x (turtle slow mode), falling back to Japanese Web Speech TTS.
 */
export function playJapaneseAudio(
  audioUrl: string | null | undefined,
  fallbackText: string | undefined,
  rate: 1.0 | 0.6 = 1.0,
) {
  if (audioUrl) {
    const cached = audioCache.get(audioUrl);
    const audio = cached ? (cached.cloneNode(true) as HTMLAudioElement) : new Audio(audioUrl);
    audio.playbackRate = rate;
    audio.play().catch(() => {
      if (fallbackText) speakJapanese(fallbackText, rate);
    });
    return;
  }
  if (fallbackText) {
    speakJapanese(fallbackText, rate);
  }
}

export function speakJapanese(text: string, rate: 1.0 | 0.6 = 1.0) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}
