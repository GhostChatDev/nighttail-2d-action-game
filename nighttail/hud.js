// Nighttail HUD: 5x7 bitmap pixel font and the HUD panels from design/reference.png.
(function () {
  'use strict';
  const G = {
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110',
    D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
    G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110',
    J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
    M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
    S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
    V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
    Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111',
    0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
    3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
    6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
    9: '01110100011000101111000010001001100', ':': '00000011000110000000011000110000000', '-': '00000000000000011111000000000000000',
    ',': '00000000000000000000011000010001000', '.': '00000000000000000000000000110001100', '/': '00001000100001000100010000100010000',
    '!': '00100001000010000100001000000000100', ' ': '00000000000000000000000000000000000'
  };
  const C = { panel: '#1a1a2a', border: '#6a6a80', text: '#f0f0f0', empty: '#3a3a4a', pink: '#f0508c', cyan: '#3fe0f0' };
  function text(ctx, s, x, y, color) {
    ctx.fillStyle = color || C.text; s = String(s).toUpperCase();
    for (let n = 0; n < s.length; n++) {
      const g = G[s[n]] || G[' '];
      for (let i = 0; i < 35; i++) if (g.charCodeAt(i) === 49) ctx.fillRect(x + n * 7 + (i % 5), y + ((i / 5) | 0), 2, 1);
    }
  }
  const width = s => String(s).length * 7 - 1;
  // Dark panel with a light 1px border and one chamfered corner ('r' = right edge, 'tr' = top-right corner).
  function panel(ctx, x, y, w, h, cut) {
    ctx.fillStyle = C.border; ctx.beginPath();
    if (cut === 'r') { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - h, y + h); ctx.lineTo(x, y + h); }
    else { ctx.moveTo(x, y); ctx.lineTo(x + w - 8, y); ctx.lineTo(x + w, y + 8); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); }
    ctx.fill(); ctx.fillStyle = C.panel; ctx.beginPath();
    if (cut === 'r') { ctx.moveTo(x, y + 1); ctx.lineTo(x + w - 2, y + 1); ctx.lineTo(x + w - h - 1, y + h - 1); ctx.lineTo(x, y + h - 1); }
    else { ctx.moveTo(x, y + 1); ctx.lineTo(x + w - 8.5, y + 1); ctx.lineTo(x + w - 1, y + 8.5); ctx.lineTo(x + w - 1, y + h); ctx.lineTo(x, y + h); }
    ctx.fill();
  }
  const comma = n => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const pad2 = n => (n < 10 ? '0' : '') + n;
  const DISTRICTS = ['DISTRICT 4 - ROOFTOPS', 'DISTRICT 5 - SIGN YARD', 'DISTRICT 6 - BELL TOWER'];
  // h = { hp, maxHp, area, ammo, weapon, credits, face (sprite or null) }
  function draw(ctx, W, H, h) {
    panel(ctx, 0, 4, 124, 20, 'r');
    if (h.face) { const s = h.face, sw = Math.min(s.sw, 18); ctx.drawImage(s.c, s.sx + Math.max(0, (s.sw - sw) / 2 + 2), s.sy, sw, 16, 6, 6, sw, 16); }
    for (let i = 0; i < h.maxHp; i++) { ctx.fillStyle = C.border; ctx.fillRect(27 + i * 15, 8, 14, 12); ctx.fillStyle = i < h.hp ? C.text : C.empty; ctx.fillRect(28 + i * 15, 9, 12, 10); }
    const title = DISTRICTS[h.area] || DISTRICTS[0]; text(ctx, title, Math.round((W - width(title)) / 2), 10);
    const ammo = h.weapon ? h.weapon : 'DART: ' + pad2(h.ammo);
    const ax = W - 52 - width(ammo); text(ctx, ammo, ax, 10);
    ctx.fillStyle = '#c8ccd8'; ctx.fillRect(ax - 15, 13, 9, 1); ctx.fillRect(ax - 7, 12, 2, 3); ctx.fillStyle = C.pink; ctx.fillRect(ax - 18, 11, 3, 2); ctx.fillRect(ax - 18, 14, 3, 2);
    ctx.fillStyle = C.text; ctx.fillRect(W - 46, 6, 42, 1); ctx.fillRect(W - 46, 21, 42, 1); ctx.fillRect(W - 47, 7, 1, 14); ctx.fillRect(W - 4, 7, 1, 14);
    text(ctx, 'PAUSE', W - 43, 10);
    const cr = 'CR: ' + comma(h.credits); panel(ctx, 0, H - 20, width(cr) + 20, 20, 'tr'); text(ctx, cr, 7, H - 13);
  }
  window.NTHUD = { draw, text, width, panel, PAUSE_BOX: { x: -46, y: 6, w: 42, h: 16 } };
})();
