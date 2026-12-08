/**
 * Lightweight Web Audio API notification chimes (zero external audio assets).
 */
export function playBeep(type: "timer_done" | "break_done" = "timer_done") {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const pattern =
      type === "break_done"
        ? [
            { freq: 660, start: 0, dur: 0.14 },
            { freq: 880, start: 0.18, dur: 0.14 },
            { freq: 1100, start: 0.36, dur: 0.24 },
          ]
        : [
            { freq: 880, start: 0, dur: 0.16 },
            { freq: 880, start: 0.22, dur: 0.16 },
            { freq: 660, start: 0.44, dur: 0.26 },
          ];

    for (const note of pattern) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.22, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + note.start + note.dur
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore autoplay / audio context restrictions
  }
}
