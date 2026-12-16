// audio.js — tiny WebAudio chimes, no sound files needed.
export function createSoundBox() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, start, length, type = 'sine', volume = 0.16) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    playFind(streak = 0) {
      const base = 660 + Math.min(streak, 6) * 60;
      tone(base, 0, 0.18, 'sine', 0.18);
      tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
    },
    playWrong() { tone(160, 0, 0.22, 'triangle', 0.14); },
    playHint() { tone(880, 0, 0.16, 'sine', 0.12); tone(1174, 0.1, 0.2, 'sine', 0.1); },
    playWin() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.32, 'sine', 0.16));
    },
    playClick() { tone(440, 0, 0.07, 'sine', 0.07); },
  };
}
