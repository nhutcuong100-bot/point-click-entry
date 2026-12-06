// Sound: tiny synthesized blips, no audio files, no network.
// The audio context is created on the first user gesture only, so the
// game never plays before the player touches it. M mutes everything.
var Ferry = window.Ferry || {};

Ferry.audioCtx = null;

Ferry.ensureAudio = function () {
  if (Ferry.audioCtx) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) Ferry.audioCtx = new AC();
  } catch (e) { Ferry.audioCtx = null; }
};

Ferry.playTone = function (kind) {
  if (Ferry.state && Ferry.state.muted) return;
  Ferry.ensureAudio();
  if (!Ferry.audioCtx) return;
  var ctx = Ferry.audioCtx;
  var notes = {
    pick: [660, 0.07], click: [440, 0.05], oil: [300, 0.16],
    spark: [980, 0.09], coin: [880, 0.1], chest: [520, 0.12],
    win: [523, 0.14], lose: [220, 0.3],
  };
  var spec = notes[kind] || notes.click;
  try {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = kind === 'win' ? 'triangle' : 'sine';
    osc.frequency.value = spec[0];
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + spec[1]);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + spec[1]);
    if (kind === 'win') {
      [659, 784].forEach(function (f, i) {
        var o2 = ctx.createOscillator(); var g2 = ctx.createGain();
        o2.type = 'triangle'; o2.frequency.value = f;
        g2.gain.setValueAtTime(0.1, ctx.currentTime + 0.12 * (i + 1));
        g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12 * (i + 1) + 0.16);
        o2.connect(g2); g2.connect(ctx.destination);
        o2.start(ctx.currentTime + 0.12 * (i + 1)); o2.stop(ctx.currentTime + 0.12 * (i + 1) + 0.16);
      });
    }
  } catch (e) { /* sound is garnish; a silent game still plays */ }
};

Ferry.toggleMute = function () {
  Ferry.state.muted = !Ferry.state.muted;
  var btn = document.getElementById('mute-btn');
  if (btn) btn.textContent = Ferry.state.muted ? '✕' : '♪';
};
