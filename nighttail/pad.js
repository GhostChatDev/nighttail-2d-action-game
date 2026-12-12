// Controller polling, kept apart from drawing so it can be tested headless.
// poll(gp, st, act): gp is a Gamepad or null; st keeps what was held last poll;
// act = { down(k), up(k), dir(d), start() }. With no pad, everything held is released.
(function (root) {
  const PAD = { 0: 'jump', 2: 'slash', 1: 'dart', 5: 'dash', 7: 'dash', 3: 'steal' };
  const STICK_DEAD_ZONE = 0.4; // fraction of full tilt
  function makeState() { return { was: {}, stick: 0, start: false }; }
  function release(st, act) {
    for (const i in PAD) if (st.was[i]) { act.up(PAD[i]); st.was[i] = false; }
    if (st.stick !== 0) { act.dir(0); st.stick = 0; }
    st.start = false;
  }
  function poll(gp, st, act) {
    if (!gp) { release(st, act); return; }
    const pressed = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    for (const i in PAD) { const now = pressed(i); if (now && !st.was[i]) act.down(PAD[i]); if (!now && st.was[i]) act.up(PAD[i]); st.was[i] = now; }
    const s = pressed(9); if (s && !st.start) act.start(); st.start = s;
    const ax = gp.axes[0] || 0;
    const d = ax < -STICK_DEAD_ZONE || pressed(14) ? -1 : ax > STICK_DEAD_ZONE || pressed(15) ? 1 : 0;
    if (d !== st.stick) { act.dir(d); st.stick = d; }
  }
  // Start or A on a menu screen presses that screen's main button (by element id).
  const MENU = { title: 'startBtn', pause: 'resumeBtn', clear: 'nextBtn', dead: 'retryBtn', ending: 'againBtn' };
  function menuButton(shown, running) { return running ? null : MENU[shown] || null; }
  const api = { PAD, MENU, makeState, poll, release, menuButton };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NTPad = api;
})(typeof window !== 'undefined' ? window : globalThis);
