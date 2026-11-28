/* Turkey Run — tiny WebAudio synth. No audio files: every sound is a few
   oscillators shaped in code, so the game stays fully offline. */
var TurkeySounds = (function () {
  var ctx = null;
  var enabled = true;
  var master = null;

  function ensure() {
    if (!ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.22;
        master.connect(ctx.destination);
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, slideTo, delay) {
    if (!enabled || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.9, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, delay) {
    if (!enabled || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock: ensure,
    setEnabled: function (v) { enabled = !!v; },
    gobble: function () { // the turkey's war cry at the start
      tone(320, 0.09, 'square', 180); tone(280, 0.09, 'square', 150, 0.1);
      tone(360, 0.12, 'square', 200, 0.2); tone(300, 0.14, 'square', 140, 0.32);
    },
    jump: function () { tone(280, 0.16, 'sine', 620); },
    corn: function () { tone(880, 0.09, 'sine', 1320); tone(1320, 0.08, 'sine', 1760, 0.06); },
    hit: function () { noiseBurst(0.22); tone(140, 0.3, 'sawtooth', 55); },
    alarm: function () { tone(620, 0.12, 'square', 620); tone(620, 0.12, 'square', 620, 0.18); },
    escaped: function () {
      var notes = [523, 659, 784, 1046];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.22, 'triangle', null, i * 0.13);
    },
    caught: function () {
      var notes = [392, 330, 262, 196];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.3, 'sawtooth', null, i * 0.16);
    }
  };
})();
