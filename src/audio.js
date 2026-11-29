// Nighttail sound: short effects and a slow music loop, all made with Web Audio.
// Nothing plays until unlock() runs from the first tap or key press; without Web Audio the game stays silent.
window.NT = window.NT || {};
NT.audio = (function () {
  let ctx = null, master = null, musicGain = null, musicTimer = 0, step = 0;
  const state = { on: true, vol: 0.6 };
  try {
    const saved = JSON.parse(localStorage.getItem("nighttail.sound") || "null");
    if (saved && typeof saved.on === "boolean") state.on = saved.on;
    if (saved && typeof saved.vol === "number") state.vol = Math.max(0, Math.min(1, saved.vol));
  } catch (e) { /* bad storage: keep defaults */ }

  function persist() {
    try { localStorage.setItem("nighttail.sound", JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }
  function apply() {
    if (master) master.gain.value = state.on ? state.vol * 0.5 : 0;
  }
  function unlock() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.22;
      musicGain.connect(master);
      apply();
    } catch (e) { ctx = null; }
  }
  function tone(freq, dur, type, vol, slide, dest) {
    if (!ctx || !state.on) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, hi) {
    if (!ctx || !state.on) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = hi ? "highpass" : "lowpass"; f.frequency.value = hi ? 1800 : 900;
    g.gain.value = vol || 0.2;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  const fx = {
    jump: () => tone(320, 0.12, "square", 0.12, 1.8),
    dash: () => noise(0.12, 0.18, true),
    slash: () => { noise(0.08, 0.16, true); tone(660, 0.06, "sawtooth", 0.06, 0.5); },
    dart: () => tone(900, 0.08, "triangle", 0.12, 0.6),
    hit: () => { tone(140, 0.12, "square", 0.18, 0.5); noise(0.06, 0.12); },
    hurt: () => tone(220, 0.25, "sawtooth", 0.18, 0.4),
    steal: () => { tone(520, 0.08, "square", 0.12); setTimeout(() => tone(780, 0.12, "square", 0.12), 80); },
    bell: () => { tone(196, 1.2, "sine", 0.3); tone(392, 0.8, "sine", 0.12); },
    windup: () => tone(110, 0.4, "triangle", 0.2, 2.2),
    checkpoint: () => { tone(440, 0.1, "triangle", 0.15); setTimeout(() => tone(660, 0.2, "triangle", 0.15), 100); },
    defeat: () => tone(300, 0.9, "sawtooth", 0.18, 0.25),
    win: () => [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.15), i * 160)),
  };
  // A slow minor loop: bass on every beat, a bell-like note on some.
  const bass = [110, 110, 98, 98, 87, 87, 98, 104];
  const lead = [440, 0, 523, 0, 494, 0, 392, 0, 440, 0, 587, 523, 494, 0, 0, 0];
  function beat() {
    if (!ctx || !state.on) return;
    tone(bass[(step >> 1) % bass.length], 0.42, "triangle", 0.35, 0, musicGain);
    const n = lead[step % lead.length];
    if (n) tone(n, 0.5, "sine", 0.18, 0, musicGain);
    step++;
  }
  return {
    state,
    unlock,
    play(name) { try { if (fx[name]) fx[name](); } catch (e) { /* sound never breaks play */ } },
    startMusic() { if (!musicTimer) musicTimer = setInterval(beat, 420); },
    stopMusic() { clearInterval(musicTimer); musicTimer = 0; },
    setOn(v) { state.on = !!v; apply(); persist(); },
    setVol(v) { state.vol = Math.max(0, Math.min(1, v)); apply(); persist(); },
  };
})();
