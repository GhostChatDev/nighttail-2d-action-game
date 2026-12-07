// Renders the uploaded reference sheets (2.jpg, 4.png, 8.png, 13.png) with corner/checkerboard keying and code-drawn combat fallback.
(function () {
  'use strict';
  const R = window.NeonRules;
  const C = { bg:'#10102b', purple:'#30204d', cyan:'#22dde8', pink:'#f02b96', orange:'#ff8a30', cream:'#f5f4ec', muted:'#665486' };
  const sheets = {};
  function loadSheet(key, src, keyBg) {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (!w || !h) return;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
      if (keyBg) {
        const px = c.getImageData(0, 0, w, h), d = px.data, [kr, kg, kb] = d;
        const far = i => Math.abs(d[i] - kr) + Math.abs(d[i + 1] - kg) + Math.abs(d[i + 2] - kb);
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const neutral = Math.max(r, g, b) - Math.min(r, g, b) < 18 && r > 175;
          if (far(i) < 90 || neutral) d[i + 3] = 0;
        }
        c.putImageData(px, 0, 0);
      }
      sheets[key] = cv;
    };
    img.src = src;
  }
  loadSheet('bg', '../docs/references/2.jpg', false);
  loadSheet('hero', '../docs/references/4.png', true);
  loadSheet('guard', '../docs/references/8.png', true);
  loadSheet('drone', '../docs/references/13.png', true);

  function drawQuad(ctx, sheet, idx, dx, dy, dw, dh) {
    const sw = Math.floor(sheet.width / 2), sh = Math.floor(sheet.height / 2);
    const sx = (idx % 2) * sw, sy = Math.floor(idx / 2) * sh;
    ctx.drawImage(sheet, sx + 8, sy + 8, sw - 16, sh - 16, Math.round(dx), Math.round(dy), dw, dh);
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
      ctx.globalAlpha = 0.55;
      ctx.drawImage(sheets.bg, 0, 0, 480, 224);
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
          const bx=f.face<0?fx-28:fx+f.w;
          r(bx,fy+4,28,f.state==='strike'?22:2,C.orange);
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
    }
    const x=p.px+(p.x-p.px)*alpha, y=p.py+(p.y-p.py)*alpha;
    if(!p.inv || options.flash || Math.floor(p.inv/4)%2===0) {
      ctx.save();ctx.translate(Math.round(x+(p.face<0?p.w:0)),Math.round(y));ctx.scale(p.face,1);
      const run=p.anim==='runLoop', stride=run?(Math.floor(p.animTick/5)%2?4:-4):0;
      const crouch=['dash','airDash','land'].includes(p.anim)?5:0;
      if (sheets.hero) {
        const hIdx = run ? (Math.floor(p.animTick/5)%4) : (crouch ? 2 : 0);
        drawQuad(ctx, sheets.hero, hIdx, -8, -4+crouch, 34, 34-crouch);
      } else {
        r(4,1+crouch,11,9,C.cream);r(5,4+crouch,11,3,C.bg);r(11,4+crouch,4,2,C.cyan);
        r(3,crouch,13,3,C.pink);r(3,11+crouch,12,10-crouch,C.cream);
        r(4,20,12,3,C.pink);r(4-stride,23,5,7,C.cream);r(11+stride,23,5,7,C.cream);
        r(2-stride,28,7,2,C.cyan);r(11+stride,28,7,2,C.cyan);
      }
      const phase=R.phase(p), active=phase==='active', attack=p.attack && p.attack.name;
      if (!sheets.hero) { r(0,12+crouch,5,8,C.cream);r(-1,17+crouch,6,5,C.pink); }
      if(active && attack!=='laser') {
        const m=R.MOVES[attack];
        r(18,(30-m.height)/2,m.reach,m.height,C.cyan);
        r(18,(30-m.height)/2+2,m.reach-2,Math.max(2,m.height-4),C.cream);
        if(attack==='combo2') r(19,-2,6,12,C.pink);
        else if(attack==='combo3') r(18,19,16,7,C.pink);
        else r(16,12,m.reach/2,6,C.pink);
      } else if(attack==='laser') {
        r(14,10,10,7,C.pink);
        if(active) {r(18,11,400,8,C.cyan);r(18,13,400,3,C.cream);}
      } else if(phase==='startup') {r(10,8,6,7,C.pink);r(13,14,6,5,C.cream);}
      else if (!sheets.hero) {r(13,12+crouch,5,7,C.cream);r(14,16+crouch,6,5,C.pink);}
      ctx.restore();
      for(let k=1;k<p.headband.length;k++) {const node=p.headband[k];r(node.x,node.y,6,3,C.pink);}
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
  window.NeonRender={draw, sheets};
})();
