// Nighttail: screens, input, checkpoints, the fixed-step loop and the test hook.
(function () {
  const NT = window.NT;
  const $ = (id) => document.getElementById(id);
  const canvas = $("game"), ctx = canvas.getContext("2d");
  const SAVE_KEY = "nighttail.save";
  const TEST = /[?&#]test\b/.test(location.search + location.hash);
  const screens = ["title", "pause", "settings", "defeat", "ending"];

  let seed = 12345;
  const g = {
    mode: "title", t: 0, cam: 0, shake: 0, flash: 0, areaIndex: 0, area: NT.areas[0], solids: [], enemies: [], shots: [], parts: [],
    player: null, lastSafe: { x: 40, y: 190 }, jumps: 0, dashes: 0, swings: 0, stolen: 0, testGod: false, endT: 0, settingsFrom: "title",
    input: { left: false, right: false, jump: false, tap: {} },
    rand: () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  };

  // ---- Saving: one checkpoint, the start of the last area reached.
  function readSave() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); return s && Number.isInteger(s.area) && s.area >= 0 && s.area < NT.areas.length ? s : null; }
    catch (e) { return null; }
  }
  function writeSave(area) { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ area })); } catch (e) { /* storage blocked */ } }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ } }

  // ---- Screens.
  function show(name) {
    for (const s of screens) $(s).hidden = s !== name;
    const inGame = ["play", "pause"].includes(g.mode) || (g.mode === "settings" && g.settingsFrom === "pause");
    $("hud").hidden = !inGame && g.mode !== "defeat";
  }
  function setMode(m, screen) { g.mode = m; show(screen || (m === "play" ? null : m)); updateHud(true); }
  function refreshTitle() {
    const s = readSave();
    $("continueBtn").hidden = !s;
    $("saveNote").textContent = s ? `Checkpoint saved: Area ${s.area + 1}, ${NT.areas[s.area].name}` : "";
  }
  let toastTimer = 0;
  g.toast = (msg) => { const t = $("toast"); t.textContent = msg; t.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.style.opacity = 0), 2600); };

  // ---- Areas.
  function loadArea(i) {
    g.areaIndex = i; g.area = NT.areas[i];
    g.solids = g.area.solids; g.shots = []; g.parts = [];
    g.enemies = g.area.enemies.map(NT.makeEnemy);
    for (const e of g.enemies) if (e.kind === "regent") e.t = 45;
    const keepHp = g.player && g.player.hp > 0 ? g.player.hp : null;
    g.player = NT.makePlayer(g.area.start.x, g.area.start.y);
    if (keepHp) g.player.hp = Math.min(g.player.maxHp, keepHp + 2);
    g.lastSafe = { x: g.area.start.x, y: g.area.start.y }; g.cam = 0;
    writeSave(i);
    NT.audio.play("checkpoint");
    g.toast(`Area ${i + 1}: ${g.area.name}. ${g.area.hint}`);
    $("bossbar").hidden = !g.area.boss;
    updateHud(true);
  }
  function startFrom(i) { g.player = null; loadArea(i); setMode("play"); }
  g.onDefeat = () => { NT.audio.play("defeat"); g.shake = 0; setMode("defeat"); };
  g.onBossDown = () => { g.endT = 70; g.shake = 12; NT.audio.play("bell"); g.toast("The Bell Regent falls"); };

  // ---- HUD (written only when something changed, a few times a second).
  let last = "";
  function updateHud(force) {
    const p = g.player;
    if (!p) return;
    const boss = g.enemies.find((e) => e.kind === "regent");
    const key = [p.hp, g.areaIndex, p.dashCd > 0, p.weapon, boss && boss.hp, boss && boss.phase, boss && boss.state, g.jumps, g.dashes, g.swings, g.stolen].join("|");
    if (!force && key === last) return;
    last = key;
    $("hp").innerHTML = Array.from({ length: p.maxHp }, (_, i) => `<i class="${i < p.hp ? "" : "off"}"></i>`).join("");
    $("hp").setAttribute("aria-label", `Health ${p.hp} of ${p.maxHp}`);
    $("area").textContent = `Area ${g.areaIndex + 1} · ${g.area.name}`;
    $("dashState").textContent = p.dashCd > 0 ? "Dash cooling" : "Dash ready";
    $("weapon").textContent = p.weapon ? "Halberd" : "Short blade";
    if (boss) {
      $("bossFill").style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + "%";
      $("bossName").textContent = boss.phase === 2 ? "Bell Regent · Phase 2" : "Bell Regent";
      $("bossCue").textContent = boss.state === "windup" ? `Winding up: ${boss.attack}` : "";
    }
    if (TEST) $("testlog").textContent = `jumps:${g.jumps} dashes:${g.dashes} swings:${g.swings} stolen:${g.stolen} windups:${boss ? boss.windups : 0} hp:${p.hp}`;
  }

  // ---- One fixed step (1/60 s).
  function step() {
    g.t++;
    if (g.shake > 0) g.shake = Math.max(0, g.shake - 0.5);
    if (g.flash > 0) g.flash--;
    if (g.mode !== "play") { g.input.tap = {}; return; }
    NT.updatePlayer(g);
    NT.updateWorld(g);
    g.input.tap = {};
    const p = g.player;
    g.cam += (Math.max(0, Math.min(g.area.width - 480, p.x - 200)) - g.cam) * 0.12;
    if (p.x + p.w >= g.area.exit && g.mode === "play") {
      if (g.areaIndex + 1 < NT.areas.length) loadArea(g.areaIndex + 1);
    }
    if (g.endT > 0 && --g.endT === 0) { NT.audio.play("win"); clearSave(); setMode("ending"); }
    updateHud(false);
  }

  // ---- Input: keyboard and touch both write into g.input.
  const keyMap = { a: "left", arrowleft: "left", d: "right", arrowright: "right", " ": "jump", w: "jump", arrowup: "jump",
    j: "attack", k: "dart", l: "steal", shift: "dash" };
  function press(name, down) {
    if (name === "pause") { if (down) togglePause(); return; }
    if (down && !(name in g.input && g.input[name])) g.input.tap[name] = true;
    g.input[name] = down;
  }
  function unlockSound() { NT.audio.unlock(); NT.audio.startMusic(); }
  addEventListener("keydown", (e) => {
    unlockSound();
    const k = e.key.toLowerCase();
    if (k === "escape") { e.preventDefault(); if (g.mode === "settings") closeSettings(); else togglePause(); return; }
    if ((k === "enter" || k === " ") && g.mode === "title" && document.activeElement === document.body) { e.preventDefault(); startNew(); return; }
    const name = keyMap[k];
    if (name && g.mode === "play") { e.preventDefault(); if (!e.repeat) press(name, true); }
  });
  addEventListener("keyup", (e) => { const name = keyMap[e.key.toLowerCase()]; if (name) press(name, false); });
  addEventListener("pointerdown", unlockSound, { capture: true });
  addEventListener("blur", () => { for (const n of ["left", "right", "jump"]) g.input[n] = false; });
  for (const b of document.querySelectorAll("#touch button")) {
    const name = b.dataset.k;
    const up = (e) => { e.preventDefault(); b.classList.remove("on"); press(name, false); };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); b.classList.add("on"); press(name, true); });
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", () => { b.classList.remove("on"); g.input[name] = false; });
    b.addEventListener("click", (e) => e.preventDefault());
  }

  // ---- Buttons.
  function startNew() { unlockSound(); clearSave(); startFrom(0); }
  function togglePause() {
    if (g.mode === "play") setMode("pause");
    else if (g.mode === "pause") setMode("play");
  }
  function openSettings(from) { g.settingsFrom = from; syncSettings(); setMode("settings"); }
  function closeSettings() { setMode(g.settingsFrom === "pause" ? "pause" : "title"); if (g.mode === "title") refreshTitle(); }
  function syncSettings() {
    $("soundBtn").textContent = NT.audio.state.on ? "Sound: On" : "Sound: Off";
    $("soundBtn").setAttribute("aria-pressed", String(NT.audio.state.on));
    $("vol").value = Math.round(NT.audio.state.vol * 100);
  }
  const on = (id, fn) => $(id).addEventListener("click", fn);
  on("startBtn", startNew);
  on("continueBtn", () => { unlockSound(); const s = readSave(); startFrom(s ? s.area : 0); });
  on("titleSettings", () => openSettings("title"));
  on("pauseSettings", () => openSettings("pause"));
  on("backBtn", closeSettings);
  on("resumeBtn", () => setMode("play"));
  on("pauseBtn", togglePause);
  on("quitBtn", () => { setMode("title"); refreshTitle(); });
  on("defeatQuit", () => { setMode("title"); refreshTitle(); });
  on("retryBtn", () => { const s = readSave(); startFrom(s ? s.area : g.areaIndex); });
  on("againBtn", () => { setMode("title"); refreshTitle(); });
  on("soundBtn", () => { NT.audio.setOn(!NT.audio.state.on); syncSettings(); });
  $("vol").addEventListener("input", (e) => NT.audio.setVol(Number(e.target.value) / 100));

  // ---- Fit the 480x270 canvas to the screen with whole-pixel-ish scaling.
  function fit() {
    const wrap = $("wrap"), r = wrap.getBoundingClientRect();
    const s = Math.max(0.5, Math.min(r.width / 480, r.height / 270));
    canvas.style.width = Math.floor(480 * s) + "px"; canvas.style.height = Math.floor(270 * s) + "px";
  }
  addEventListener("resize", fit); addEventListener("orientationchange", fit);

  // ---- Loop: fixed 60 Hz steps, drawn on requestAnimationFrame.
  let acc = 0, prev = performance.now();
  function frame(now) {
    acc += Math.min(100, now - prev); prev = now;
    while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
    if (g.player) NT.draw(ctx, g); else drawTitleBackdrop();
    requestAnimationFrame(frame);
  }
  function drawTitleBackdrop() {
    g.area = NT.areas[0]; g.solids = g.area.solids; g.enemies = []; g.shots = []; g.parts = [];
    g.player = NT.makePlayer(80, 204); g.cam = 0;
  }

  // ---- Test hook for browser checks only: jump to an area, set health, skip to the boss.
  window.nighttailTest = {
    state: () => ({ mode: g.mode, area: g.areaIndex, hp: g.player && g.player.hp, jumps: g.jumps, dashes: g.dashes, swings: g.swings, stolen: g.stolen,
      boss: (() => { const b = g.enemies.find((e) => e.kind === "regent"); return b ? { hp: b.hp, phase: b.phase, state: b.state, windups: b.windups } : null; })() }),
    goArea: (i) => startFrom(Math.max(0, Math.min(NT.areas.length - 1, i | 0))),
    toBoss: () => startFrom(NT.areas.length - 1),
    setHealth: (n) => { if (g.player) { g.player.hp = Math.max(0, n | 0); updateHud(true); if (g.player.hp === 0 && g.mode === "play") g.onDefeat(); } },
    hurtBoss: (n) => { const b = g.enemies.find((e) => e.kind === "regent"); if (b) { b.flash = 0; NT.hitEnemy(g, b, n | 0); updateHud(true); } },
    toExit: () => { if (g.player && g.area.exit !== Infinity) g.player.x = g.area.exit - g.player.w; },
    god: (v) => { g.testGod = !!v; },
  };

  // Test-only buttons (shown only with ?test) so browser checks can drive the hook by clicking.
  if (TEST) {
    $("testlog").hidden = false;
    const T = window.nighttailTest;
    const acts = {
      "Test guard": () => { if (!g.player) return; T.god(true); const p = g.player; const e = NT.makeEnemy({ type: "guard", x: p.x + p.w + 6 }); e.state = "idle"; e.t = 9999; p.face = 1; g.enemies.push(e); },
      "Test exit": () => T.toExit(),
      "Test boss": () => { T.toBoss(); T.god(true); },
      "Test boss half": () => T.hurtBoss(12),
      "Test boss kill": () => T.hurtBoss(99),
      "Test zero health": () => { T.god(false); T.setHealth(0); },
    };
    const box = document.createElement("div");
    box.style.cssText = "position:absolute;right:8px;top:56px;display:flex;flex-direction:column;gap:4px;z-index:6";
    for (const [label, fn] of Object.entries(acts)) {
      const b = document.createElement("button");
      b.className = "ghost"; b.textContent = label; b.style.cssText = "min-height:28px;padding:2px 8px;font-size:12px";
      b.addEventListener("click", (ev) => { ev.preventDefault(); fn(); updateHud(true); b.blur(); });
      box.appendChild(b);
    }
    document.body.appendChild(box);
  }
  fit(); refreshTitle(); show("title");
  requestAnimationFrame(frame);
})();
