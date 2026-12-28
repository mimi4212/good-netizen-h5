/* Web Audio 合成音效：无外部音频文件，首次手势后初始化 */
(function () {
  'use strict';

  var ctx = null;
  var muted = false;

  var PATTERNS = {
    click: [[660, 0, 0.06, 'sine', 0.06]],
    pop: [[520, 0, 0.08, 'triangle', 0.07], [780, 0.06, 0.1, 'triangle', 0.06]],
    ok: [[660, 0, 0.1, 'sine', 0.08], [880, 0.09, 0.16, 'sine', 0.08]],
    bad: [[240, 0, 0.16, 'sawtooth', 0.045], [180, 0.12, 0.2, 'sawtooth', 0.045]],
    win: [[523, 0, 0.12, 'sine', 0.08], [659, 0.1, 0.12, 'sine', 0.08], [784, 0.2, 0.12, 'sine', 0.08], [1047, 0.3, 0.32, 'sine', 0.09]]
  };

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  function unlock() {
    var c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  function play(name) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    var notes = PATTERNS[name];
    if (!notes) return;
    var now = c.currentTime;
    notes.forEach(function (n) {
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = n[3];
      osc.frequency.setValueAtTime(n[0], now + n[1]);
      gain.gain.setValueAtTime(0.0001, now + n[1]);
      gain.gain.exponentialRampToValueAtTime(n[4], now + n[1] + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n[1] + n[2]);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + n[1]);
      osc.stop(now + n[1] + n[2] + 0.02);
    });
  }

  function toggle() {
    muted = !muted;
    if (!muted) play('pop');
    return muted;
  }

  window.H5Audio = {
    unlock: unlock,
    play: play,
    toggle: toggle,
    isMuted: function () { return muted; }
  };
})();
