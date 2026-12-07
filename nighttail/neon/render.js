// Renders the uploaded reference sheets (2.jpg, 4.png, 8.png, 13.png) with corner/checkerboard keying and code-drawn combat fallback.
(function () {
  'use strict';
  const R = window.NeonRules;
  const C = { bg:'#10102b', purple:'#30204d', cyan:'#22dde8', pink:'#f02b96', orange:'#ff8a30', cream:'#f5f4ec', muted:'#665486' };
  const ANIM_PACK = {
    idle:     { sheet:'hero', frames:[0, 1], rate:18, loop:true,  lean:0,   bob:[0, -1], saber:[-4, 14, -0.4] },
    turn:     { sheet:'hero', frames:[1],    rate:4,  loop:false, lean:-2,  bob:[0],     saber:[-2, 13, -0.2] },
    runStart: { sheet:'hero', frames:[1],    rate:4,  loop:false, lean:2,   bob:[0],     saber:[-5, 14, -0.5] },
    runLoop:  { sheet:'hero', frames:[0,1,2,3], rate:5, loop:true, lean:3,  bob:[0,-2,0,-1], saber:[-6, 15, -0.6] },
    runStop:  { sheet:'hero', frames:[2],    rate:4,  loop:false, lean:-2,  bob:[1],     saber:[2, 13, 0.2] },
    jump:     { sheet:'hero', frames:[1, 3], rate:8,  loop:false, lean:1,   bob:[-2,-3], saber:[-4, 10, -0.8] },
    fall:     { sheet:'hero', frames:[3, 2], rate:8,  loop:true,  lean:-1,  bob:[0, 1],  saber:[-3, 8, -1.1] },
    land:     { sheet:'hero', frames:[2],    rate:4,  loop:false, lean:2,   bob:[3],     saber:[0, 16, 0.1] },
    dash:     { sheet:'hero', frames:[2, 3], rate:4,  loop:true,  lean:6,   bob:[4, 4],  saber:[-8, 15, -0.3] },
    airDash:  { sheet:'hero', frames:[3, 2], rate:4,  loop:true,  lean:6,   bob:[2, 2],  saber:[-8, 14, -0.3] },
    combo1:   { sheet:'atk',  frames:[0, 1, 2], rate:4, loop:false, lean:4, bob:[0, 1, 0], arc:{ r:22, a0:-1.1, a1:0.8, y:14, w:4 } },
    combo2:   { sheet:'atk',  frames:[1, 2, 3], rate:4, loop:false, lean:5, bob:[0,-1, 0], arc:{ r:25, a0:0.9,  a1:-1.2, y:12, w:5 } },
    combo3:   { sheet:'atk',  frames:[0, 2, 3], rate:5, loop:false, lean:7, bob:[-1,2, 1], arc:{ r:30, a0:-1.4, a1:1.1, y:14, w:6 } },
    air:      { sheet:'atk',  frames:[1, 3, 2], rate:4, loop:false, lean:3, bob:[-2,0, 1], arc:{ r:24, a0:-1.6, a1:1.3, y:13, w:5 } },
    heavy:    { sheet:'atk',  frames:[0, 1, 3], rate:7, loop:false, lean:8, bob:[2,-2, 2], arc:{ r:34, a0:-1.5, a1:1.2, y:13, w:7 } },
    laser:    { sheet:'atk',  frames:[2, 3, 1], rate:6, loop:false, lean:3, bob:[0, 0, 0], beam:true },
    hurt:     { sheet:'hero', frames:[3],    rate:6,  loop:false, lean:-5,  bob:[-2],    saber:[-6, 18, -1.2] },
    defeat:   { sheet:'hero', frames:[3],    rate:10, loop:false, lean:-8,  bob:[6],     saber:[-8, 22, -1.5] }
  };
  const sheets = {};
  function loadSheet(key, src, mode) {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (!w || !h) return;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
      const px = c.getImageData(0, 0, w, h), d = px.data, [kr, kg, kb] = d;
      const far = i => Math.abs(d[i] - kr) + Math.abs(d[i + 1] - kg) + Math.abs(d[i + 2] - kb);
      const isBg = i => {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        return far(i) < 90 || (sat < 26 && r >= 120 && r <= 255);
      };
      if (mode === 'bg') {
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
          if (sat > 35 || d[i + 2] < 120) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
        sheets.bg = { cv, sx: minX + 4, sy: minY + 4, sw: Math.max(64, maxX - minX - 8), sh: Math.max(64, maxY - minY - 8) };
        return;
      }
      const seen = new Uint8Array(w * h), q = new Int32Array(w * h);
      let qh = 0, qt = 0;
      const push = (x, y) => {
        const p = y * w + x;
        if (!seen[p] && isBg(p * 4)) { seen[p] = 1; q[qt++] = p; }
      };
      const mw = Math.floor(w / 2), mh = Math.floor(h / 2);
      for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); push(x, mh); if (mh > 0) push(x, mh - 1); }
      for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); push(mw, y); if (mw > 0) push(mw - 1, y); }
      while (qh < qt) {
        const p = q[qh++], x = p % w, y = (p - x) / w;
        d[p * 4 + 3] = 0;
        if (x > 0) push(x - 1, y);
        if (x + 1 < w) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y + 1 < h) push(x, y + 1);
      }
      // Remove isolated low-saturation checkerboard islands outside the character silhouette
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (!d[i + 3]) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (sat < 14 && r >= 150 && r <= 242) {
          const x0 = Math.max(0, x - 3), x1 = Math.min(w - 1, x + 3);
          const y0 = Math.max(0, y - 3), y1 = Math.min(h - 1, y + 3);
          if (!d[(y * w + x0) * 4 + 3] || !d[(y * w + x1) * 4 + 3] || !d[(y0 * w + x) * 4 + 3] || !d[(y1 * w + x) * 4 + 3]) {
            d[i + 3] = 0;
          }
        }
      }
      const frames = [];
      for (let idx = 0; idx < 4; idx++) {
        const qw = Math.floor(w / 2), qh2 = Math.floor(h / 2);
        const x0 = (idx % 2) * qw + Math.floor(qw * 0.14), y0 = Math.floor(idx / 2) * qh2 + Math.floor(qh2 * 0.10);
        const x1 = (idx % 2 + 1) * qw - Math.floor(qw * 0.14), y1 = (Math.floor(idx / 2) + 1) * qh2 - Math.floor(qh2 * 0.08);
        let fx0 = x1, fy0 = y1, fx1 = x0, fy1 = y0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 4;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (d[i + 3] > 0 && (sat >= 24 || r < 110)) {
            if (x < fx0) fx0 = x;
            if (x > fx1) fx1 = x;
            if (y < fy0) fy0 = y;
            if (y > fy1) fy1 = y;
          }
        }
        // Clear any remaining low-saturation checkerboard pixels outside the tight character bounds
        const pad = 4;
        for (let y = Math.floor(idx / 2) * qh2; y < (Math.floor(idx / 2) + 1) * qh2; y++) {
          for (let x = (idx % 2) * qw; x < (idx % 2 + 1) * qw; x++) {
            const i = (y * w + x) * 4;
            if (!d[i + 3]) continue;
            const r = d[i], g = d[i + 1], b = d[i + 2];
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            if (x < fx0 - pad || x > fx1 + pad || y < fy0 - pad || y > fy1 + pad) {
              d[i + 3] = 0;
            } else if (sat < 22 && r >= 135) {
              // Inside the character bounds, strip neutral grey checkerboard unless surrounded by dark/colored armor outline
              const n1 = y > 0 ? (y - 1) * w + x : y * w + x;
              const n2 = y + 1 < h ? (y + 1) * w + x : y * w + x;
              const s1 = Math.max(d[n1 * 4], d[n1 * 4 + 1], d[n1 * 4 + 2]) - Math.min(d[n1 * 4], d[n1 * 4 + 1], d[n1 * 4 + 2]);
              const s2 = Math.max(d[n2 * 4], d[n2 * 4 + 1], d[n2 * 4 + 2]) - Math.min(d[n2 * 4], d[n2 * 4 + 1], d[n2 * 4 + 2]);
              if ((s1 < 22 && d[n1 * 4] < 225) || (s2 < 22 && d[n2 * 4] < 225)) {
                d[i + 3] = 0;
              }
            }
          }
        }
        if (fx1 > fx0 && fy1 > fy0) {
          const fw = fx1 - fx0 + 1, fh = fy1 - fy0 + 1;
          frames.push({ sx: fx0, sy: fy0, sw: Math.min(fw, Math.round(fh * 0.85)), sh: fh });
        }
      }
      c.putImageData(px, 0, 0);
      sheets[key] = { cv, frames };
    };
    img.src = src;
  }
  loadSheet('bg', '../docs/references/2.jpg', 'bg');
  loadSheet('hero', '../docs/references/4.png', 'sprite');
  loadSheet('guard', '../docs/references/8.png', 'sprite');
  loadSheet('drone', '../docs/references/13.png', 'sprite');

  function drawQuad(ctx, sheet, idx, dx, dy, dw, dh) {
    if (!sheet || !sheet.frames || !sheet.frames.length) return false;
    const f = sheet.frames[idx % sheet.frames.length];
    ctx.drawImage(sheet.cv, f.sx, f.sy, f.sw, f.sh, Math.round(dx), Math.round(dy), dw, dh);
    return true;
  }

  function drawRagdoll(ctx, rag, r) {
    if (!rag || !rag.active) return;
    for (let k = 0; k < rag.parts.length; k++) {
      const pt = rag.parts[k];
      ctx.save();
      ctx.translate(Math.round(pt.x + pt.w / 2), Math.round(pt.y + pt.h / 2));
      ctx.rotate(pt.rot);
      r(-pt.w / 2, -pt.h / 2, pt.w, pt.h, pt.c);
      r(-pt.w / 2 + 1, -pt.h / 2 + 1, Math.max(2, pt.w - 2), 2, pt.t);
      ctx.restore();
    }
  }

  function drawSlashArc(ctx, spec, phase, frameIdx) {
    if (!spec || !spec.arc) return;
    const a = spec.arc;
    ctx.save();
    ctx.translate(12, a.y);
    if (phase === 'startup') {
      ctx.strokeStyle = C.pink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-12, -6); ctx.stroke();
      ctx.fillStyle = C.cyan; ctx.fillRect(-5, 0, 3, 3);
    } else if (phase === 'active') {
      for (let pass = 0; pass < 3; pass++) {
        ctx.beginPath();
        ctx.strokeStyle = pass === 0 ? C.pink : pass === 1 ? C.cyan : C.cream;
        ctx.lineWidth = Math.max(1, a.w - pass * 2);
        ctx.lineCap = 'round';
        ctx.arc(2, 0, a.r - pass * 2, Math.min(a.a0, a.a1), Math.max(a.a0, a.a1));
        ctx.stroke();
      }
      const tipA = frameIdx % 2 === 0 ? a.a1 : (a.a0 + a.a1) * 0.5;
      ctx.strokeStyle = C.cream; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(2 + Math.cos(tipA) * (a.r + 3), Math.sin(tipA) * (a.r + 3));
      ctx.stroke();
    } else if (phase === 'recovery') {
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, 0, a.r, Math.min(a.a0, a.a1) + 0.3, Math.max(a.a0, a.a1));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function draw(ctx, game, alpha, options, dust, trails) {
    const r = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); };
    ctx.save(); ctx.imageSmoothingEnabled=false;
    if (game && !options.motion) {
      const shake=game.trauma*game.trauma*2;
      ctx.translate(Math.round(Math.sin(game.tick*2.3)*shake), Math.round(Math.cos(game.tick*1.7)*shake));
    }
    r(-4,-4,488,278,C.bg);
    if (sheets.bg) {
      ctx.globalAlpha = 0.65;
      ctx.drawImage(sheets.bg.cv, sheets.bg.sx, sheets.bg.sy, sheets.bg.sw, sheets.bg.sh, 0, 0, 480, 224);
      ctx.globalAlpha = 1;
    } else {
      for(let n=0;n<10;n++) {
        const x=n*52, top=56+(n*37)%65;
        r(x,top,40,164,C.purple); r(x+4,top-5,30,5,C.muted);
        for(let yy=top+12;yy<205;yy+=17) {
          r(x+8,yy,3,5,n%3===0?C.pink:C.muted); r(x+25,yy,3,5,C.muted);
        }
      }
    }
    r(0,201,480,19,C.bg);
    for(let x=0;x<480;x+=16) {r(x,189,2,31,C.muted);r(x,197,16,1,C.muted);}
    r(13,178,34,42,C.purple); r(12,175,36,4,C.muted);
    for(let y=184;y<213;y+=6) r(18,y,22,2,C.bg);
    r(427,192,38,28,C.purple); r(430,190,32,3,C.muted);
    r(0,R.FLOOR,480,50,C.purple); r(0,R.FLOOR,480,3,C.cyan);
    for(let x=0;x<480;x+=32) {r(x,236,28,2,C.muted);r(x+14,241,3,16,C.bg);}
    for(const pl of R.PLATFORMS) { r(pl.x,pl.y,pl.w,pl.h,C.purple);r(pl.x,pl.y,pl.w,2,C.cyan);r(pl.x+4,pl.y+4,pl.w-8,2,C.muted); }
    if(!game) { ctx.restore();return; }
    const p=game.player, f=game.foe;
    for(const t of trails) if(t.active && !options.motion) {
      ctx.globalAlpha=t.life/24;r(t.x,t.y,18,30,t.color);
    }
    ctx.globalAlpha=1;
    const fx=f.px+(f.x-f.px)*alpha, fy=f.py+(f.y-f.py)*alpha;
    if(f.hp>0) {
      if(f.kind==='guard') {
        if (sheets.guard) {
          const gIdx = f.state==='strike' ? 3 : f.state==='windup' ? 2 : (Math.floor(game.tick/12)%2);
          ctx.save(); ctx.translate(Math.round(fx+(f.face<0?f.w:0)),Math.round(fy)); ctx.scale(f.face,1);
          drawQuad(ctx, sheets.guard, gIdx, -8, -6, 36, 38);
          ctx.restore();
        } else {
          r(fx+3,fy,14,9,C.muted);r(fx+1,fy+10,18,13,C.purple);
          r(fx+3,fy+4,14,3,C.cyan);r(fx-2,fy+11,6,11,C.pink);r(fx+16,fy+11,6,11,C.pink);
          r(fx+2,fy+23,6,9,C.muted);r(fx+12,fy+23,6,9,C.muted);
        }
        if(f.state==='windup'||f.state==='strike') {
          ctx.save();
          ctx.translate(Math.round(fx + (f.face < 0 ? 0 : f.w)), Math.round(fy + 14));
          ctx.scale(f.face, 1);
          if (f.state === 'windup') {
            r(-4, -8, 3, 12, C.orange);
          } else {
            ctx.strokeStyle = C.orange; ctx.lineWidth = 4; ctx.beginPath();
            ctx.arc(4, 0, 20, -1.1, 1.0); ctx.stroke();
            ctx.strokeStyle = C.cream; ctx.lineWidth = 2; ctx.beginPath();
            ctx.arc(4, 0, 18, -0.9, 0.8); ctx.stroke();
          }
          ctx.restore();
          ctx.fillStyle=C.cream;ctx.font='bold 12px monospace';ctx.fillText('!',fx+7,fy-6);
        }
      } else {
        if (sheets.drone) {
          const dIdx = f.state==='fire' ? 2 : f.state==='charge' ? 1 : 0;
          drawQuad(ctx, sheets.drone, dIdx, fx-5, fy-4, 36, 28);
        } else {
          r(fx-4,fy+4,34,9,C.muted);r(fx+2,fy,22,18,C.purple);
          r(fx+7,fy+6,12,6,f.state==='charge'?C.orange:C.cyan);
          r(fx+3,fy+18,5,3,C.pink);r(fx+18,fy+18,5,3,C.pink);
        }
        if(f.state==='charge') for(let yy=0;yy<R.FLOOR;yy+=10) r(f.beamX-2,yy,4,6,C.orange);
        if(f.state==='fire') {r(f.beamX-7,0,14,R.FLOOR,C.orange);r(f.beamX-2,0,4,R.FLOOR,C.cream);}
      }
      if(f.flash && !options.flash) {ctx.globalAlpha=.5;r(fx,fy,f.w,f.h,C.cream);ctx.globalAlpha=1;}
      r(fx-4,fy-13,32,3,C.muted);r(fx-4,fy-13,32*f.hp/f.maxHp,3,C.pink);
    } else if (f.ragdoll) {
      drawRagdoll(ctx, f.ragdoll, r);
    }
    const x=p.px+(p.x-p.px)*alpha, y=p.py+(p.y-p.py)*alpha;
    if (p.hp <= 0 && p.ragdoll) {
      drawRagdoll(ctx, p.ragdoll, r);
    } else if(!p.inv || options.flash || Math.floor(p.inv/4)%2===0) {
      if (p.tail) for(let k=1;k<p.tail.length;k++) {const node=p.tail[k];r(node.x,node.y,4,3,C.orange);}
      if (p.headband) for(let k=1;k<p.headband.length;k++) {const node=p.headband[k];r(node.x,node.y,6,3,C.pink);}
      const spec = ANIM_PACK[p.anim] || ANIM_PACK.idle;
      const stepIdx = spec.loop ? Math.floor(p.animTick / spec.rate) % spec.frames.length : Math.min(spec.frames.length - 1, Math.floor(p.animTick / spec.rate));
      const frameIdx = spec.frames[stepIdx];
      const bob = spec.bob[stepIdx % spec.bob.length] || 0;
      const phase = R.phase(p), active = phase === 'active', attack = p.attack && p.attack.name;
      const lunge = attack ? (phase === 'active' ? spec.lean : phase === 'startup' ? -2 : 2) : spec.lean;
      ctx.save();
      ctx.translate(Math.round(x + (p.face < 0 ? p.w : 0)), Math.round(y + bob));
      ctx.scale(p.face, 1);
      const run = p.anim === 'runLoop', stride = run ? (stepIdx % 2 ? 5 : -5) : (attack && active ? 4 : 0);
      const crouch = ['dash','airDash','land'].includes(p.anim) ? 4 : 0;
      const useSheet = (spec.sheet === 'atk' && sheets.atk) ? sheets.atk : sheets.hero;
      if (useSheet) {
        drawQuad(ctx, useSheet, frameIdx, -8 + Math.round(lunge * 0.6), -4 + crouch, 34, 34 - crouch);
      } else {
        const lx = Math.round(lunge * 0.5);
        r(4+lx,1+crouch,11,9,C.cream);r(5+lx,4+crouch,11,3,C.bg);r(11+lx,4+crouch,4,2,C.cyan);
        r(3+lx,crouch,13,3,C.pink);r(3+lx,11+crouch,12,10-crouch,C.cream);
        r(4+lx,20,12,3,C.pink);r(4-stride,23,5,7,C.cream);r(11+stride,23,5,7,C.cream);
        r(2-stride,28,7,2,C.cyan);r(11+stride,28,7,2,C.cyan);
      }
      if (attack === 'laser') {
        r(13, 10, 9, 5, C.pink);
        if (phase === 'startup') {
          r(21, 9, 5, 7, C.cyan);
        } else if (active) {
          r(20, 10, 400, 6, C.cyan);
          r(20, 12, 400, 2, C.cream);
        }
      } else if (attack) {
        drawSlashArc(ctx, ANIM_PACK[attack] || spec, phase, stepIdx);
      } else if (spec.saber) {
        ctx.save();
        ctx.translate(spec.saber[0], spec.saber[1]);
        ctx.rotate(spec.saber[2]);
        r(0, -1, 12, 2, C.cyan);
        r(0, -1, 3, 2, C.pink);
        ctx.restore();
      }
      ctx.restore();
    }
    for(const d of dust) if(d.active && !options.motion) {
      ctx.globalAlpha=d.life/d.max;r(d.x,d.y,d.size,d.size,d.color);
    }
    ctx.globalAlpha=1;
    if(options.debug) {
      ctx.lineWidth=1;ctx.strokeStyle=C.cyan;ctx.strokeRect(p.x,p.y,p.w,p.h);
      ctx.strokeStyle=C.pink;ctx.strokeRect(f.x,f.y,f.w,f.h);
      const hit=R.attackBox(p), threat=R.enemyAttackBox(f);
      ctx.strokeStyle=C.orange;
      if(hit) ctx.strokeRect(hit.x,hit.y,hit.w,hit.h);
      if(threat) ctx.strokeRect(threat.x,threat.y,threat.w,threat.h);
      for(const pl of R.PLATFORMS) ctx.strokeRect(pl.x,pl.y,pl.w,pl.h);
      r(0,0,480,28,C.bg);ctx.fillStyle=C.cream;ctx.font='10px monospace';
      ctx.fillText(p.anim+' / '+R.phase(p)+' | foe: '+f.state,8,11);
      ctx.fillText('cyan collision / pink hurt / orange attacks',8,23);
    } else {ctx.fillStyle=C.cream;ctx.font='10px monospace';ctx.fillText('LEVEL 1 / ROOFTOP TRAINING',8,14);}
    ctx.restore();
  }
  window.NeonRender={draw, sheets, ANIM_PACK};
})();
