// Tiny synthesized sounds (WebAudio, no audio files): a click for each letter, a rising
// two-note chime for a good word, a low buzz for a rejected one, and a short fanfare at the end.
export function createAudio() {
  let context = null;
  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }
  function tone(freq, when, length, type, gain) {
    const ac = ensure();
    if (ac === null) return;
    if (ac.state === 'suspended') ac.resume();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + length);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + length + 0.02);
  }
  return {
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0, 0.06, 'square', 0.05);
    },
    good() {
      tone(523, 0, 0.12, 'sine', 0.12);
      tone(784, 0.09, 0.18, 'sine', 0.12);
    },
    chain() {
      // A longer chain rings higher: three notes climbing with the multiplier.
      tone(523, 0, 0.1, 'sine', 0.12);
      tone(659, 0.08, 0.1, 'sine', 0.12);
      tone(880, 0.16, 0.2, 'sine', 0.12);
    },
    bad() {
      tone(160, 0, 0.22, 'sawtooth', 0.08);
    },
    hint() {
      tone(880, 0, 0.1, 'sine', 0.08);
      tone(1175, 0.08, 0.14, 'sine', 0.08);
    },
    over() {
      tone(392, 0, 0.16, 'sine', 0.12);
      tone(523, 0.14, 0.16, 'sine', 0.12);
      tone(659, 0.28, 0.28, 'sine', 0.12);
    },
  };
}
