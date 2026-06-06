// Retro UI sounds — synthesized live with Web Audio API (no audio files needed)
// Tiny blips, clicks, and chimes that evoke an old-school portable player.

let _ctx = null;
let _enabled = true;

function getCtx() {
  if (!_ctx) {
    try {
      _ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch { return null; }
  }
  // resume if suspended (browsers gate audio behind a gesture)
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

function setSfxEnabled(v) { _enabled = v; }
function sfxEnabled() { return _enabled; }

// Core tone helper
function tone({ freq = 800, type = 'square', dur = 0.05, vol = 0.12, attack = 0.002, decay = null, slideTo = null }) {
  if (!_enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  }
  const d = decay == null ? dur : decay;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(vol, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + d);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + d + 0.02);
}

// Noise burst (for the soft "tick" of the wheel)
function noiseTick({ dur = 0.018, vol = 0.06 } = {}) {
  if (!_enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2500;
  src.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

// ─── Named sound effects ────────────────────────
const SFX = {
  // soft scroll tick as wheel moves over an item
  scroll() {
    noiseTick({ dur: 0.015, vol: 0.05 });
    tone({ freq: 2200, type: 'square', dur: 0.012, vol: 0.04 });
  },
  // button press (menu, skip)
  click() {
    tone({ freq: 1100, type: 'square', dur: 0.03, vol: 0.1, slideTo: 700 });
  },
  // center select — a satisfying "blip"
  select() {
    tone({ freq: 880, type: 'square', dur: 0.04, vol: 0.12 });
    setTimeout(() => tone({ freq: 1320, type: 'square', dur: 0.05, vol: 0.1 }), 40);
  },
  // back / menu
  back() {
    tone({ freq: 700, type: 'square', dur: 0.04, vol: 0.1, slideTo: 480 });
  },
  // play
  play() {
    tone({ freq: 660, type: 'triangle', dur: 0.07, vol: 0.13, slideTo: 990 });
  },
  // pause
  pause() {
    tone({ freq: 880, type: 'triangle', dur: 0.06, vol: 0.11, slideTo: 560 });
  },
  // boot chime — little ascending arpeggio
  boot() {
    const notes = [523, 659, 784, 1047]; // C E G C
    notes.forEach((f, i) => {
      setTimeout(() => tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.1 }), i * 90);
    });
  },
  // sticker placed — playful pop
  sticker() {
    tone({ freq: 1200, type: 'sine', dur: 0.05, vol: 0.12, slideTo: 1800 });
    setTimeout(() => tone({ freq: 2000, type: 'sine', dur: 0.04, vol: 0.08 }), 30);
  },
  // sent / success — cheerful chime
  success() {
    const notes = [784, 988, 1318]; // G B E
    notes.forEach((f, i) => {
      setTimeout(() => tone({ freq: f, type: 'triangle', dur: 0.18, vol: 0.11 }), i * 110);
    });
  },
  // received mixtape — sparkle
  receive() {
    const notes = [1047, 1318, 1568, 2093];
    notes.forEach((f, i) => {
      setTimeout(() => tone({ freq: f, type: 'sine', dur: 0.14, vol: 0.09 }), i * 80);
    });
  },
  // error / nope
  nope() {
    tone({ freq: 300, type: 'sawtooth', dur: 0.12, vol: 0.1, slideTo: 180 });
  },
  // color / swatch swap
  pop() {
    tone({ freq: 1400, type: 'sine', dur: 0.04, vol: 0.1, slideTo: 2200 });
  },
};

Object.assign(window, { SFX, setSfxEnabled, sfxEnabled });
