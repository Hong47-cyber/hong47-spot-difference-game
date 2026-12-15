// Synthesized WebAudio feedback: no audio files, no network.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, startIn, dur, type, gain, slideTo) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (startIn || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function playFind(streak) {
    var base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.16, 'triangle', 0.16);
    tone(base * 1.5, 0.07, 0.2, 'triangle', 0.14);
    tone(base * 2, 0.14, 0.26, 'sine', 0.1);
  }
  function playWrong() {
    tone(160, 0, 0.22, 'sawtooth', 0.07, 96);
    tone(82, 0.02, 0.24, 'square', 0.05, 61);
  }
  function playHint() {
    tone(880, 0, 0.3, 'sine', 0.08, 1318);
    tone(1318, 0.12, 0.34, 'sine', 0.06, 1760);
  }
  function playClick() { tone(660, 0, 0.07, 'triangle', 0.07); }
  function playTick() { tone(1046, 0, 0.06, 'square', 0.045); }
  function playComplete(stars) {
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < 3 + stars; i++) tone(notes[i], i * 0.11, 0.34, 'triangle', 0.14);
    tone(261.63, 0, 0.7, 'sine', 0.07);
  }
  function playTimeUp() {
    tone(392, 0, 0.3, 'triangle', 0.12);
    tone(311, 0.22, 0.34, 'triangle', 0.12);
    tone(233, 0.46, 0.55, 'triangle', 0.12);
  }

  Twin.audio = {
    unlock: ensureContext,
    setMuted: function (v) { muted = !!v; },
    isMuted: function () { return muted; },
    playFind: playFind,
    playWrong: playWrong,
    playHint: playHint,
    playClick: playClick,
    playTick: playTick,
    playComplete: playComplete,
    playTimeUp: playTimeUp
  };
})();
