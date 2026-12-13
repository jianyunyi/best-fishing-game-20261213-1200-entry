// A tiny procedural soundscape: resonant water, delicate birds, and tactile tackle.
let context, master, ambience, muted = false, reelTimer = 0, ambientTimer = 0;
export function startAudio() {
  try {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext(); master = context.createGain();
      master.gain.value = muted ? 0 : 0.23; master.connect(context.destination);
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const channel = buffer.getChannelData(0); let seed = 91, last = 0;
      for (let i = 0; i < channel.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
        last = (last + ((seed >>> 0) / 4294967296 - 0.5) * 0.025) * 0.985; channel[i] = last;
      }
      ambience = context.createBufferSource(); ambience.buffer = buffer; ambience.loop = true;
      const lowpass = context.createBiquadFilter(); lowpass.frequency.value = 510;
      const gain = context.createGain(); gain.gain.value = 0.7;
      ambience.connect(lowpass).connect(gain).connect(master); ambience.start();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  } catch { /* Sound is optional when a browser denies an audio context. */ }
}

export function setMuted(value) {
  muted = value;
  if (master && context) master.gain.setTargetAtTime(value ? 0 : 0.23, context.currentTime, 0.03);
}

function tone(frequency, duration, volume = 0.3, type = 'sine', delay = 0, endFrequency = frequency) {
  if (!context || muted) return;
  const time = context.currentTime + delay;
  const oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, time);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + duration);
  gain.gain.setValueAtTime(0.001, time); gain.gain.exponentialRampToValueAtTime(volume, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  oscillator.connect(gain).connect(master); oscillator.start(time); oscillator.stop(time + duration + 0.02);
}

export function playSound(event, rarity = 1) {
  const name = typeof event === 'string' ? event : event.type;
  if (name === 'cast') tone(720, 0.28, 0.2, 'triangle', 0, 100);
  else if (name === 'splash' || name === 'plip') { tone(410, 0.12, 0.3, 'sine', 0, 80); tone(940, 0.1, 0.08, 'sine', 0.04, 150); }
  else if (name === 'twitch') tone(650, 0.05, 0.1, 'triangle', 0, 430);
  else if (name === 'bite' || name === 'hook') { tone(130, 0.25, 0.5, 'triangle', 0, 430); tone(880, 0.2, 0.18, 'sine', 0.07); }
  else if (name === 'catch' || name === 'landed') [0, 4, 7, 12, 16].slice(0, 3 + Math.min(2, rarity)).forEach((note, i) => tone(330 * 2 ** (note / 12), 0.7, 0.23, 'sine', i * 0.11));
  else if (name === 'coin' || name === 'coins' || name === 'buy' || name === 'keep') { tone(1046, 0.22, 0.2, 'sine'); tone(1568, 0.28, 0.2, 'sine', 0.1); }
  else if (name === 'snap' || name === 'escape') { tone(180, 0.12, 0.3, 'sawtooth', 0, 40); }
}

export function updateAudio(s, dt, held) {
  if (!context || muted || s.paused) return;
  ambientTimer += dt; reelTimer += dt;
  if (s.phase === 'fight' && held && reelTimer > 0.14 - (s.fight?.tension || 0) * 0.07) {
    reelTimer = 0; tone(145 + (s.fight?.tension || 0) * 220, 0.035, 0.045, 'triangle');
    if (s.fight?.tension > 0.86) tone(80, 0.15, 0.06, 'sawtooth', 0, 65);
  }
  if (ambientTimer > 7) {
    ambientTimer = 0;
    if (s.time < 550) { tone(2200, 0.18, 0.04, 'sine', 0, 2800); tone(2500, 0.14, 0.04, 'sine', 0.23, 1900); }
    else if (s.time > 1050) for (let i = 0; i < 4; i++) tone(3900, 0.06, 0.025, 'sine', i * 0.1);
    else tone(160, 0.4, 0.04, 'sine', 0, 85);
  }
}
