/**
 * Synthesizes lightweight Duolingo-like feedback SFX via Web Audio API so zero binary assets are required in dev.
 */
function playTone(frequencies: number[], durationSec: number, type: OscillatorType = 'sine') {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + durationSec);
    });
  } catch {
    // Ignore autoplay blocks
  }
}

export const sfx = {
  correct: () => playTone([523.25, 659.25, 783.99], 0.16, 'triangle'),
  wrong: () => playTone([220, 175], 0.22, 'sawtooth'),
  complete: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.2, 'triangle'),
};
