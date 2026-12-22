// Clean offline Web Audio API sound effects tailored for classrooms (no external files)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay errors until next gesture
    });
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.16,
  endFreq?: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playSuccessSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Bright ascending triad chime
  playTone(ctx, 523.25, now, 0.18, 'triangle', 0.18); // C5
  playTone(ctx, 659.25, now + 0.08, 0.2, 'triangle', 0.18); // E5
  playTone(ctx, 783.99, now + 0.16, 0.32, 'sine', 0.2); // G5
}

export function playErrorSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Gentle soft low boop (friendly, never scary for 4th graders)
  playTone(ctx, 290, now, 0.16, 'sine', 0.15, 220);
  playTone(ctx, 220, now + 0.12, 0.18, 'sine', 0.13, 185);
}

export function playPickupSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 420, now, 0.07, 'sine', 0.09, 520);
}

export function playVictorySound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const melody = [
    { f: 523.25, t: 0.0, d: 0.16 }, // C5
    { f: 659.25, t: 0.12, d: 0.16 }, // E5
    { f: 783.99, t: 0.24, d: 0.16 }, // G5
    { f: 1046.5, t: 0.38, d: 0.42 }, // C6
    { f: 783.99, t: 0.56, d: 0.14 }, // G5
    { f: 1046.5, t: 0.70, d: 0.58 }, // C6
  ];
  melody.forEach((n) => {
    playTone(ctx, n.f, now + n.t, n.d, 'triangle', 0.17);
  });
}

export function playLiberationSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 440, now, 0.14, 'triangle', 0.16);
  playTone(ctx, 554.37, now + 0.09, 0.16, 'triangle', 0.16);
  playTone(ctx, 659.25, now + 0.18, 0.18, 'triangle', 0.18);
  playTone(ctx, 880, now + 0.28, 0.36, 'sine', 0.2);
}
