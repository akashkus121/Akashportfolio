let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a crisp, subtle Web Audio chime when switching between Dark and Light themes.
 */
export function playThemeSwitchSound(targetTheme: "light" | "dark"): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.11, now + 0.015);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  master.connect(ctx.destination);

  // Ascending bright triad for Light mode; warm descending harmonic for Dark mode
  const freqs = targetTheme === "light" ? [523.25, 659.25, 783.99] : [440, 329.63, 261.63];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const startAt = now + idx * 0.055;
    const endAt = startAt + 0.28;

    osc.type = targetTheme === "light" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, startAt);

    noteGain.gain.setValueAtTime(0.0001, startAt);
    noteGain.gain.linearRampToValueAtTime(targetTheme === "light" ? 0.5 : 0.42, startAt + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, endAt);

    osc.connect(noteGain);
    noteGain.connect(master);

    osc.start(startAt);
    osc.stop(endAt + 0.02);
  });
}
