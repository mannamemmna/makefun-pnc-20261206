// LAMPWICK — the painter. Gradients and paths only: no images, no fonts, no network, and a
// fixed-seed generator standing in for noise, so a given state always paints the same room.
export const PAL = {
  navy: '#0d2430', stone: '#2f3b45', stoneLt: '#4b5964', bone: '#efe6d5',
  amber: '#ffb84d', amberHi: '#ffe8b0', rust: '#b4552f', cold: '#7fd3e8',
  ink: '#101a20', wood: '#3b2a1e', skin: '#d9b28c',
};

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
}

function arch(ctx, pad) {
  const x0 = 512 - pad, x1 = 1004 + pad, yT = 64 - pad, yB = 400 + pad;
  ctx.beginPath();
  ctx.moveTo(x0, yB);
  ctx.lineTo(x0, yT + 150);
  ctx.bezierCurveTo(x0, yT + 46, 632, yT - 26, 758, yT - 26);
  ctx.bezierCurveTo(884, yT - 26, x1, yT + 46, x1, yT + 150);
  ctx.lineTo(x1, yB);
  ctx.closePath();
}

function wall(ctx) {
  ctx.fillStyle = lg(ctx, 0, 0, 0, 470, [[0, '#1b2a34'], [0.62, '#34434e'], [1, '#46545f']]);
  ctx.fillRect(0, 0, 1280, 470);
  const r = rng(4501);
  let row = 0;
  for (let y = -12; y < 470; y += 44, row++) {
    const off = row % 2 ? -46 : 0;
    for (let x = off; x < 1280; x += 92) {
      const v = r();
      const w = 88, h = 40;
      ctx.fillStyle = 'rgba(' + ((84 + v * 30) | 0) + ',' + ((98 + v * 26) | 0) + ',' + ((110 + v * 22) | 0) + ',0.55)';
      rr(ctx, x + 2, y + 2, w, h, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(226,240,246,0.07)';
      ctx.fillRect(x + 5, y + 3, w - 6, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x + 4, y + h - 1, w - 4, 2);
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = 'rgba(20,30,36,' + (0.05 + r() * 0.09).toFixed(3) + ')';
        ctx.fillRect(x + 8 + r() * 68, y + 8 + r() * 24, 2 + r() * 3, 1 + r() * 2);
      }
    }
  }
}

function drawShip(ctx) {
  ctx.save();
  ctx.translate(704, 298);
  ctx.fillStyle = '#0a1a22';
  ctx.beginPath();
  ctx.moveTo(-64, 0); ctx.lineTo(66, 0); ctx.lineTo(50, 19); ctx.lineTo(-46, 19);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0a1a22';
  ctx.lineWidth = 3;
  const masts = [-32, 0, 32];
  for (const mx of masts) {
    ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, -36 - Math.abs(mx) * 0.22); ctx.stroke();
  }
  ctx.fillStyle = '#16303c';
  ctx.beginPath(); ctx.moveTo(-32, -36); ctx.lineTo(-2, -8); ctx.lineTo(-32, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(32, -36); ctx.lineTo(2, -8); ctx.lineTo(32, -8); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(4, 4, 1, 4, 4, 17);
  g.addColorStop(0, 'rgba(255,200,110,0.95)');
  g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(4, 4, 17, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawGull(ctx, x, y, s, fly) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (fly) {
    ctx.fillStyle = '#c6d6dd';
    ctx.beginPath(); ctx.moveTo(-2, 2); ctx.quadraticCurveTo(-26, -22, -46, -9); ctx.quadraticCurveTo(-26, -3, -2, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2, 2); ctx.quadraticCurveTo(26, -24, 47, -11); ctx.quadraticCurveTo(28, -5, 2, 6); ctx.fill();
  } else {
    ctx.fillStyle = '#b9c9d0';
    ctx.beginPath(); ctx.ellipse(-9, 3, 15, 7, 0.16, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#dde8ec';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, -0.14, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(11, -8, 6, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.amber;
  ctx.beginPath(); ctx.moveTo(16, -10); ctx.lineTo(26, -6); ctx.lineTo(16, -5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#15222a';
  ctx.beginPath(); ctx.arc(12, -10, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d98b46';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-1, 8); ctx.lineTo(-2, 13); ctx.moveTo(3, 8); ctx.lineTo(4, 13); ctx.stroke();
  ctx.restore();
}

function keyOnRail(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, 24);
  g.addColorStop(0, 'rgba(255,236,180,0.85)');
  g.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#e8c37a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-11, 0, 7, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(15, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(9, 8); ctx.moveTo(15, 0); ctx.lineTo(15, 6); ctx.stroke();
  ctx.restore();
}

function drawWindow(ctx, st) {
  arch(ctx, 26);
  ctx.fillStyle = lg(ctx, 0, 40, 0, 430, [[0, '#5d6c76'], [1, '#37434c']]);
  ctx.fill();
  arch(ctx, 26);
  ctx.strokeStyle = 'rgba(239,230,213,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  arch(ctx, 0);
  ctx.clip();
  ctx.fillStyle = lg(ctx, 0, 40, 0, 400, [[0, '#071924'], [0.42, '#11334a'], [0.75, '#1d5266'], [1, '#0e2a3a']]);
  ctx.fillRect(470, 30, 580, 390);
  const moon = ctx.createRadialGradient(836, 116, 6, 836, 116, 160);
  moon.addColorStop(0, 'rgba(207,232,240,0.5)');
  moon.addColorStop(1, 'rgba(207,232,240,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(660, 10, 380, 270);
  ctx.fillStyle = 'rgba(230,246,250,0.92)';
  ctx.beginPath(); ctx.arc(836, 116, 15, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,210,222,0.35)';
  ctx.beginPath(); ctx.arc(830, 111, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(842, 121, 2.4, 0, 7); ctx.fill();

  ctx.fillStyle = lg(ctx, 0, 300, 0, 400, [[0, '#1c5468'], [1, '#0c2a3a']]);
  ctx.fillRect(470, 300, 580, 130);
  const haze = ctx.createRadialGradient(700, 300, 4, 700, 300, 220);
  haze.addColorStop(0, 'rgba(196,228,238,0.22)');
  haze.addColorStop(1, 'rgba(196,228,238,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(470, 210, 580, 150);
  const r = rng(77);
  for (let i = 0; i < 30; i++) {
    const y = 305 + r() * 88, w = 20 + r() * 120, x = 486 + r() * 520;
    ctx.strokeStyle = 'rgba(127,211,232,' + (0.05 + r() * 0.11).toFixed(3) + ')';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + (r() - 0.5) * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(190,224,236,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(470, 300); ctx.lineTo(1050, 300); ctx.stroke();

  if (st.ship) drawShip(ctx);

  const fg = st.fog;
  for (let i = 0; i < 8; i++) {
    const y = 228 + i * 26;
    const a = Math.max(0, 0.22 * fg * (1 - i * 0.07));
    ctx.fillStyle = 'rgba(176,206,216,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(556 + ((i * 97) % 430), y, 150 + (i % 3) * 62, 19 + (i % 2) * 9, 0, 0, 7);
    ctx.fill();
  }

  ctx.fillStyle = '#1b2a33';
  rr(ctx, 498, 350, 520, 9, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(239,230,213,0.10)';
  ctx.fillRect(500, 351, 516, 2);
  for (const px of [546, 690, 838, 972]) {
    ctx.fillStyle = '#1b2a33';
    ctx.fillRect(px, 355, 7, 46);
  }
  if (st.gullFly === 0) drawGull(ctx, 880, 344, 1, false);
  else if (st.gullFly < 1) drawGull(ctx, 880 + st.gullFly * 140, 344 - st.gullFly * 200, 1 - st.gullFly * 0.25, true);
  if (st.gullFly > 0.3 && !st.keyTaken) keyOnRail(ctx, 880, 341);
  ctx.restore();
}

function sill(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(498, 426, 524, 12);
  ctx.fillStyle = lg(ctx, 0, 398, 0, 432, [[0, '#6d7b86'], [1, '#3d4a54']]);
  rr(ctx, 492, 396, 532, 36, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(239,230,213,0.45)';
  ctx.fillRect(496, 398, 524, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(496, 428, 524, 4);
}

function floor(ctx) {
  ctx.fillStyle = lg(ctx, 0, 470, 0, 800, [[0, '#2e2218'], [0.38, '#4a3523'], [1, '#221812']]);
  ctx.fillRect(0, 470, 1280, 330);
  const r = rng(9001);
  for (let x = -60; x < 1280; x += 152) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 44, 470); ctx.lineTo(x, 800); ctx.stroke();
  }
  for (let i = 0; i < 110; i++) {
    const y = 472 + r() * 326, x = r() * 1280, w = 40 + r() * 170;
    ctx.strokeStyle = 'rgba(' + ((112 + r() * 46) | 0) + ',' + ((80 + r() * 32) | 0) + ',48,' + (0.07 + r() * 0.14).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.3, y - 3, x + w * 0.6, y + 3, x + w, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 468, 1280, 7);
}

// The lamp's warmth falling on the boards: an ellipse of amber, brightest under the glass globe.
function lightPool(ctx, st) {
  if (st.glow <= 0.03) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(420, 500, 20, 420, 500, 420);
  g.addColorStop(0, 'rgba(255,176,80,' + (0.2 * st.glow).toFixed(3) + ')');
  g.addColorStop(0.55, 'rgba(255,150,60,' + (0.07 * st.glow).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(430, 540, 430, 120, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}

function rimLight(ctx) {
  const g = ctx.createRadialGradient(770, 260, 30, 770, 260, 640);
  g.addColorStop(0, 'rgba(127,211,232,0.15)');
  g.addColorStop(0.5, 'rgba(127,211,232,0.05)');
  g.addColorStop(1, 'rgba(127,211,232,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawChest(ctx, st) {
  const x = 1036, y = 366, w = 176, h = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 2, w * 0.56, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#66421f'], [1, '#301e0e']]);
  rr(ctx, x, y + 26, w, h - 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,8,6,0.8)';
  ctx.lineWidth = 3;
  rr(ctx, x, y + 26, w, h - 26, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 26 + i * ((h - 26) / 5));
    ctx.lineTo(x + w - 6, y + 26 + i * ((h - 26) / 5));
    ctx.stroke();
  }
  if (st.chestOpen) {
    ctx.fillStyle = '#100b06';
    rr(ctx, x + 8, y + 4, w - 16, 34, 4);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y + 26);
  if (st.chestOpen) ctx.rotate(-1.12);
  ctx.fillStyle = lg(ctx, 0, -28, 0, 0, [[0, '#6f482a'], [1, '#392312']]);
  rr(ctx, 0, st.chestOpen ? -28 : -26, w, st.chestOpen ? 28 : 30, 7);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#282d31';
  const bandTop = st.chestOpen ? y + 32 : y;
  ctx.fillRect(x + 22, bandTop, 12, y + h - bandTop);
  ctx.fillRect(x + w - 34, bandTop, 12, y + h - bandTop);
  if (!st.chestOpen) {
    ctx.fillStyle = lg(ctx, 0, y + 32, 0, y + 62, [[0, '#dcab4c'], [1, '#8a6220']]);
    rr(ctx, x + w / 2 - 17, y + 30, 34, 32, 4);
    ctx.fill();
    ctx.fillStyle = '#191310';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 45, 4.2, 0, 7); ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + 45, 4, 11);
  }
  if (st.chestOpen && !st.flaskTaken) drawBottle(ctx, x + w / 2, y + 12, 1.25);
}

function drawBottle(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3a2d1c';
  rr(ctx, -6, -20, 12, 10, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -11); ctx.lineTo(6, -11); ctx.lineTo(12, 4); ctx.lineTo(12, 16);
  ctx.lineTo(-12, 16); ctx.lineTo(-12, 4); ctx.closePath();
  ctx.fillStyle = 'rgba(255,180,70,0.9)';
  ctx.fill();
  ctx.fillStyle = 'rgba(90,54,14,0.75)';
  ctx.beginPath();
  ctx.moveTo(-11, 10); ctx.lineTo(11, 10); ctx.lineTo(11, 16); ctx.lineTo(-11, 16); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,230,213,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -11); ctx.lineTo(6, -11); ctx.lineTo(12, 4); ctx.lineTo(12, 16);
  ctx.lineTo(-12, 16); ctx.lineTo(-12, 4); ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawValve(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = lg(ctx, -r, -r, r, r, [[0, '#f4d391'], [0.5, '#ab8332'], [1, '#6a4d17']]);
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#c8a253';
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
    ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c37a';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2c12';
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.fill();
  ctx.restore();
}

function drawLamp(ctx, st) {
  const cx = 420, gy = 258;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(cx, 472, 92, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = lg(ctx, 0, 428, 0, 474, [[0, '#8f6d2f'], [1, '#382712']]);
  rr(ctx, 340, 428, 160, 46, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.16)';
  ctx.fillRect(345, 431, 150, 3);
  ctx.fillStyle = lg(ctx, 396, 0, 446, 0, [[0, '#3b2c15'], [0.42, '#cfa955'], [1, '#46340f']]);
  ctx.fillRect(398, 308, 44, 124);
  ctx.fillStyle = lg(ctx, 330, 190, 512, 330, [[0, '#8a6a2e'], [0.5, '#eac67e'], [1, '#5a4318']]);
  ctx.beginPath(); ctx.ellipse(cx, gy, 104, 84, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(18,24,28,0.6)';
  ctx.beginPath(); ctx.ellipse(cx + 6, gy, 84, 66, 0, 0, 7); ctx.fill();
  const k = st.glow;
  const gg = ctx.createRadialGradient(cx - 10, gy - 16, 4, cx, gy, 56);
  gg.addColorStop(0, 'rgba(255,242,212,' + (0.5 + 0.5 * k).toFixed(3) + ')');
  gg.addColorStop(0.5, 'rgba(255,186,80,' + (0.3 + 0.55 * k).toFixed(3) + ')');
  gg.addColorStop(1, 'rgba(120,60,20,' + (0.25 + 0.4 * k).toFixed(3) + ')');
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.arc(cx, gy, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(239,230,213,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, gy, 52, 0, 7); ctx.stroke();
  if (k > 0.3) {
    ctx.fillStyle = 'rgba(255,244,198,' + (0.35 + 0.6 * k).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(cx, gy - 2, 7, 14 + 7 * k, 0, 0, 7); ctx.fill();
  }
  drawValve(ctx, cx, 414, 44, st.valveAngle);
}

function drawKeeper(ctx) {
  const bx = 232, by = 470;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(bx + 4, by + 2, 62, 13, 0, 0, 7); ctx.fill();
  // boots and trousers
  ctx.fillStyle = '#161e25';
  rr(ctx, bx - 34, by - 18, 30, 20, 4); ctx.fill();
  rr(ctx, bx + 4, by - 18, 30, 20, 4); ctx.fill();
  ctx.fillStyle = '#333d46';
  rr(ctx, bx - 28, by - 78, 21, 62, 4); ctx.fill();
  rr(ctx, bx + 7, by - 78, 21, 62, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(10,14,18,0.75)';
  ctx.lineWidth = 2.5;
  rr(ctx, bx - 28, by - 78, 21, 62, 4); ctx.stroke();
  rr(ctx, bx + 7, by - 78, 21, 62, 4); ctx.stroke();
  // coat
  const coat = 'M' + (bx - 40) + ' ' + (by - 168) +
    ' Q' + (bx - 54) + ' ' + (by - 120) + ' ' + (bx - 50) + ' ' + (by - 60) +
    ' L' + (bx - 46) + ' ' + (by - 34) + ' L' + (bx + 46) + ' ' + (by - 34) +
    ' L' + (bx + 50) + ' ' + (by - 60) +
    ' Q' + (bx + 54) + ' ' + (by - 120) + ' ' + (bx + 40) + ' ' + (by - 168) + ' Z';
  const cp = new Path2D(coat);
  ctx.fillStyle = lg(ctx, bx - 62, 0, bx + 62, 0, [[0, '#7c3419'], [0.35, '#c05f35'], [0.72, '#a8492a'], [1, '#6d2c17']]);
  ctx.fill(cp);
  ctx.strokeStyle = 'rgba(12,10,10,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke(cp);
  // sleeve, hanging at the left
  ctx.fillStyle = lg(ctx, bx - 66, 0, bx - 34, 0, [[0, '#6d2c17'], [1, '#a8492a']]);
  rr(ctx, bx - 62, by - 158, 24, 84, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,10,10,0.8)';
  ctx.lineWidth = 2.5;
  rr(ctx, bx - 62, by - 158, 24, 84, 10);
  ctx.stroke();
  ctx.fillStyle = PAL.skin;
  ctx.beginPath(); ctx.arc(bx - 50, by - 70, 9, 0, 7); ctx.fill();
  // coat line, buttons, rim light
  ctx.strokeStyle = 'rgba(30,14,8,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx - 2, by - 168);
  ctx.lineTo(bx + 6, by - 118);
  ctx.stroke();
  ctx.fillStyle = PAL.bone;
  for (let i = 0; i < 4; i++) ctx.fillRect(bx + 4, by - 148 + i * 27, 6, 6);
  ctx.strokeStyle = 'rgba(127,211,232,0.45)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(bx + 40, by - 166);
  ctx.quadraticCurveTo(bx + 54, by - 120, bx + 50, by - 62);
  ctx.lineTo(bx + 46, by - 36);
  ctx.stroke();
  // scarf
  ctx.fillStyle = '#e0a03f';
  rr(ctx, bx - 27, by - 178, 54, 15, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,10,10,0.7)';
  ctx.lineWidth = 2;
  rr(ctx, bx - 27, by - 178, 54, 15, 6);
  ctx.stroke();
  // head
  ctx.fillStyle = PAL.skin;
  ctx.beginPath(); ctx.arc(bx, by - 198, 23, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(12,10,10,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by - 198, 23, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ded5c6';
  ctx.beginPath(); ctx.ellipse(bx, by - 183, 18, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(bx + 8, by - 202, 2.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(bx - 3, by - 202, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9c8365';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(bx - 9, by - 208); ctx.lineTo(bx + 12, by - 209); ctx.stroke();
  ctx.fillStyle = lg(ctx, bx - 30, by - 228, bx + 30, by - 200, [[0, '#2b3d51'], [1, '#131d26']]);
  ctx.beginPath(); ctx.arc(bx, by - 208, 24, Math.PI, 0); ctx.fill();
  ctx.fillRect(bx - 26, by - 212, 52, 6);
  ctx.strokeStyle = 'rgba(12,10,10,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by - 208, 24, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#0e161d';
  rr(ctx, bx + 4, by - 211, 30, 7, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,77,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(bx, by - 198, 23, Math.PI * 1.08, Math.PI * 1.8); ctx.stroke();
}

export function drawHead(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#16242e';
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.skin;
  ctx.beginPath(); ctx.arc(0, 2, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8cfc0';
  ctx.beginPath(); ctx.ellipse(0, 17, 19, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(9, -2, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-9, -2, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a7358';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(14, -12); ctx.moveTo(-14, -12); ctx.lineTo(-4, -10); ctx.stroke();
  ctx.fillStyle = '#26374a';
  ctx.beginPath(); ctx.arc(0, -8, 26, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#0e161d';
  rr(ctx, -28, -10, 56, 8, 3); ctx.fill();
  ctx.restore();
}

export function drawItem(ctx, id, x, y, s, on) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (on) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    g.addColorStop(0, 'rgba(255,184,77,0.35)');
    g.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
  }
  if (id === 'watch') {
    ctx.strokeStyle = '#e8c37a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 1, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = '#efe6d5';
    ctx.beginPath(); ctx.arc(0, 1, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a2f33';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -7); ctx.moveTo(0, 1); ctx.lineTo(6, 5); ctx.stroke();
    ctx.fillStyle = '#e8c37a';
    rr(ctx, -3, -23, 6, 7, 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 1, 1.8, 0, 7); ctx.fillStyle = '#2a2f33'; ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a2e1c';
    rr(ctx, -15, -9, 30, 19, 3); ctx.fill();
    ctx.fillStyle = '#efe6d5';
    ctx.fillRect(-15, -2, 30, 5);
    ctx.fillStyle = '#5a2114';
    ctx.fillRect(-15, -7, 30, 2);
    ctx.save();
    ctx.rotate(-0.5);
    ctx.strokeStyle = '#d8b48a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-7, 8); ctx.lineTo(10, -9); ctx.stroke();
    ctx.fillStyle = '#d94f2a';
    ctx.beginPath(); ctx.arc(11, -10, 4.2, 0, 7); ctx.fill();
    ctx.restore();
  } else if (id === 'lampwick') {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#cfc3ac';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0.35, 5.6); ctx.stroke();
    ctx.strokeStyle = '#efe6d5';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 6, 1.2, 5.1); ctx.stroke();
    ctx.strokeStyle = '#9c9184';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(16, -13); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#e8c37a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-11, 0, 7.5, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(9, 8); ctx.moveTo(15, 0); ctx.lineTo(15, 6); ctx.stroke();
  } else if (id === 'flask') {
    drawBottle(ctx, 0, -3, 0.95);
  }
  ctx.restore();
}

export function drawScene(ctx, st) {
  ctx.clearRect(0, 0, 1280, 800);
  wall(ctx);
  drawWindow(ctx, st);
  sill(ctx);
  floor(ctx);
  lightPool(ctx, st);
  rimLight(ctx);
  drawChest(ctx, st);
  drawLamp(ctx, st);
  drawKeeper(ctx);
  if (!st.watchTaken) {
    ctx.save();
    ctx.translate(600, 412);
    ctx.globalAlpha = 0.95;
    drawItem(ctx, 'watch', 0, 0, 1.15, false);
    ctx.restore();
  }
  if (st.glow > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(420, 258, 12, 420, 258, 320 + st.glow * 460);
    g.addColorStop(0, 'rgba(255,196,96,' + (0.5 * st.glow).toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(255,150,60,' + (0.2 * st.glow).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
    const r = rng(31);
    for (let i = 0; i < 26; i++) {
      const x = 300 + r() * 470, y = 120 + r() * 330;
      ctx.fillStyle = 'rgba(255,224,160,' + (0.06 + r() * 0.14) * st.glow + ')';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const vg = ctx.createRadialGradient(640, 340, 380, 640, 340, 900);
  vg.addColorStop(0, 'rgba(4,10,14,0)');
  vg.addColorStop(1, 'rgba(4,10,14,0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 1280, 800);
}
