// LAMPWICK — state, input, dialogue and the three deterministic shot states.
// One room, one loop, no network: everything below runs from this file and ./art.js.
import { drawScene, drawItem, drawHead, PAL, rr } from './art.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1280, H = 800;
const NAMES = { matches: 'MATCHES', lampwick: 'WICK', watch: 'WATCH', key: 'KEY', flask: 'OIL FLASK' };
const SLOT = { x: 366, y: 736, w: 100, h: 56, gap: 12 };
const END_BTN = { x: 540, y: 606, w: 200, h: 52 };
const SERIF = 'Georgia, "Times New Roman", serif';

const HOT = [
  { id: 'valve', kind: 'circle', x: 420, y: 414, r: 50 },
  { id: 'watch', kind: 'rect', x: 574, y: 392, w: 54, h: 40 },
  { id: 'gull', kind: 'rect', x: 846, y: 308, w: 80, h: 54 },
  { id: 'key', kind: 'rect', x: 858, y: 326, w: 60, h: 34 },
  { id: 'flask', kind: 'rect', x: 1076, y: 350, w: 96, h: 76 },
  { id: 'chest', kind: 'rect', x: 1026, y: 354, w: 196, h: 122 },
];

function fresh() {
  return {
    phase: 'title', t: 0, hint: false, hover: null, sel: null, mouse: null,
    inv: ['matches', 'lampwick'],
    glow: 0.12, fog: 1, gullFly: 0, valveAngle: 0, ship: false, lit: false,
    watchTaken: false, keyTaken: false, chestOpen: false, flaskTaken: false,
    talk: null,
  };
}
let st = fresh();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const staticMode = shot === 'cover' || shot === 'action' || shot === 'end';

function say(text) {
  st.talk = { text, shown: 0 };
}

// ---- the loop's verbs -------------------------------------------------------

function visible(h) {
  if (h.id === 'watch') return !st.watchTaken;
  if (h.id === 'gull') return st.gullFly === 0;
  if (h.id === 'key') return st.gullFly > 0.3 && !st.keyTaken;
  if (h.id === 'flask') return st.chestOpen && !st.flaskTaken;
  return true;
}

function verb(h) {
  if (h.id === 'valve') return st.sel === 'flask' ? 'USE OIL FLASK ON VALVE' : (st.lit ? 'VALVE' : 'TURN VALVE');
  if (h.id === 'watch') return 'TAKE WATCH';
  if (h.id === 'gull') return st.sel === 'watch' ? 'USE WATCH ON GULL' : 'GULL';
  if (h.id === 'key') return 'TAKE KEY';
  if (h.id === 'chest') return st.chestOpen ? 'CHEST' : (st.keyTaken ? 'UNLOCK CHEST' : 'OPEN CHEST');
  if (h.id === 'flask') return 'TAKE OIL FLASK';
  return '';
}

function hit(x, y) {
  for (const h of HOT) {
    if (!visible(h)) continue;
    if (h.kind === 'circle') {
      if ((x - h.x) ** 2 + (y - h.y) ** 2 <= (h.r + 12) ** 2) return h;
    } else if (x >= h.x - 8 && x <= h.x + h.w + 8 && y >= h.y - 8 && y <= h.y + h.h + 8) {
      return h;
    }
  }
  return null;
}

function act(id) {
  const it = st.sel;
  if (id === 'valve') {
    if (it === 'flask') return relight();
    if (st.lit) return say('She is breathing now. Leave her be.');
    if (it) return say('The valve has no use for the ' + NAMES[it].toLowerCase() + '.');
    return say('Dry as a bone. The wick is drinking nothing.');
  }
  if (id === 'watch') {
    st.watchTaken = true;
    st.inv.push('watch');
    st.sel = null;
    return say('Stopped at 3:40. The minute the light went out.');
  }
  if (id === 'gull') {
    if (it === 'watch') {
      st.sel = null;
      st.gullFly = 0.02;
      return say('Anything that shines. Off it goes — and look what it was sitting on.');
    }
    if (it === 'matches') return say('Matches on a gull. I have had worse ideas.');
    return say('It has watched me all evening. Waiting for me to do something clever.');
  }
  if (id === 'key') {
    st.keyTaken = true;
    st.inv.push('key');
    st.sel = null;
    return say('Brass, cold as the rail. The chest, then.');
  }
  if (id === 'chest') {
    if (st.chestOpen) return say(st.flaskTaken ? 'Nothing left but the smell of tar.' : 'Half a flask of oil. It will have to do.');
    const unlocked = it === 'key' || st.keyTaken;
    if (unlocked) {
      st.chestOpen = true;
      st.sel = null;
      return say('The lock gives. Oil — half a flask, but it will do.');
    }
    return say('Locked. Brass and stubborn.');
  }
  if (id === 'flask') {
    st.flaskTaken = true;
    st.inv.push('flask');
    st.sel = null;
    return say('Heavy. Enough to bring her back.');
  }
}

function relight() {
  st.lit = true;
  st.sel = null;
  st.valveAngle = 0;
  say('There. Steady now — let her breathe.');
}

function advance() {
  if (!st.talk) return;
  if (st.talk.shown < st.talk.text.length) {
    st.talk.shown = st.talk.text.length;
    return;
  }
  st.talk = null;
  if (st.lit && st.phase === 'play') st.phase = 'end';
}

function restart(fromEnd) {
  st = fresh();
  cv.style.cursor = 'default';
  if (fromEnd) begin();
}

function begin() {
  st.phase = 'play';
  say('The lamp drinks oil faster than the fog drinks ships.');
}

function selectSlot(i) {
  const id = st.inv[i];
  st.sel = id && st.sel !== id ? id : null;
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function onClick(p) {
  if (st.phase === 'title') return begin();
  if (st.phase === 'end') {
    if (inRect(p, END_BTN)) restart(true);
    return;
  }
  if (st.talk) return advance();
  const slotW = SLOT.w + SLOT.gap;
  for (let i = 0; i < 5; i++) {
    const x = SLOT.x + i * slotW;
    if (p.x >= x && p.x <= x + SLOT.w && p.y >= SLOT.y && p.y <= SLOT.y + SLOT.h) {
      if (st.inv[i]) return selectSlot(i);
      return;
    }
  }
  const h = hit(p.x, p.y);
  if (h) return act(h.id);
  st.sel = null;
}

// ---- painting ---------------------------------------------------------------

function label(text, x, y) {
  ctx.font = '600 18px ' + SERIF;
  const w = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(10,22,29,0.88)';
  rr(ctx, x - 9, y - 19, w + 18, 28, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127,211,232,0.7)';
  ctx.lineWidth = 1.5;
  rr(ctx, x - 9, y - 19, w + 18, 28, 6);
  ctx.stroke();
  ctx.fillStyle = PAL.bone;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y + 1);
}

function drawHover() {
  if (st.phase !== 'play' || !st.hover) return;
  const h = HOT.find((x) => x.id === st.hover);
  if (!h || !visible(h)) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(127,211,232,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  if (h.kind === 'circle') ctx.arc(h.x, h.y, h.r + 14, 0, 7);
  else rr(ctx, h.x - 10, h.y - 10, h.w + 20, h.h + 20, 10);
  ctx.stroke();
  ctx.restore();
  const top = h.kind === 'circle' ? h.y - h.r - 34 : h.y - 30;
  ctx.textAlign = 'left';
  label(verb(h), h.x - 40, top);
}

function drawStatus() {
  ctx.fillStyle = 'rgba(8,18,24,0.95)';
  ctx.fillRect(0, 592, W, 32);
  ctx.fillStyle = 'rgba(127,211,232,0.16)';
  ctx.fillRect(0, 592, W, 2);
  const h = st.phase === 'play' && st.hover ? HOT.find((x) => x.id === st.hover) : null;
  const v = h && visible(h) ? verb(h) : '';
  ctx.font = '600 17px ' + SERIF;
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.amber;
  if (v) ctx.fillText(v, 28, 615);
  else if (st.sel) {
    ctx.fillStyle = 'rgba(239,230,213,0.7)';
    ctx.fillText('USING ' + NAMES[st.sel], 28, 615);
  }
  ctx.textAlign = 'right';
  ctx.font = '13px ' + SERIF;
  ctx.fillStyle = 'rgba(239,230,213,0.45)';
  ctx.fillText('1-5 items   ·   SPACE talk   ·   R restart   ·   H hint', W - 28, 614);
}

function wrap(text, maxW, limit) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? line + ' ' + w : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

function drawDialogue() {
  if (!st.talk) return;
  const y = 624, h = 102;
  ctx.fillStyle = 'rgba(11,24,32,0.94)';
  ctx.fillRect(0, y, W, h);
  ctx.fillStyle = 'rgba(255,184,77,0.22)';
  ctx.fillRect(0, y, W, 2);
  ctx.fillStyle = '#16242e';
  rr(ctx, 34, y + 8, 86, 86, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,77,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, 34, y + 8, 86, 86, 6);
  ctx.stroke();
  drawHead(ctx, 77, y + 46, 1.05);
  ctx.textAlign = 'left';
  ctx.font = 'italic 23px ' + SERIF;
  const shown = st.talk.text.slice(0, Math.floor(st.talk.shown));
  const lines = wrap(shown, 1040).split('\n');
  const textTop = y + 30;
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? PAL.bone : 'rgba(239,230,213,0.86)';
    ctx.fillText(line, 142, textTop + 26 + i * 32);
  });
  if (st.talk.shown >= st.talk.text.length) {
    ctx.font = '12px ' + SERIF;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(239,230,213,0.4)';
    ctx.fillText('SPACE or click to go on', W - 30, y + 92);
  }
}

function drawInventory() {
  ctx.fillStyle = 'rgba(26,18,12,0.97)';
  ctx.fillRect(0, 728, W, 72);
  ctx.fillStyle = 'rgba(255,214,140,0.12)';
  ctx.fillRect(0, 728, W, 2);
  for (let i = 0; i < 5; i++) {
    const x = SLOT.x + i * (SLOT.w + SLOT.gap), y = SLOT.y;
    ctx.fillStyle = '#150f0a';
    rr(ctx, x, y, SLOT.w, SLOT.h, 7);
    ctx.fill();
    ctx.strokeStyle = st.sel && st.sel === st.inv[i] ? 'rgba(255,184,77,0.95)' : 'rgba(255,214,140,0.2)';
    ctx.lineWidth = st.sel && st.sel === st.inv[i] ? 2.5 : 1.5;
    rr(ctx, x, y, SLOT.w, SLOT.h, 7);
    ctx.stroke();
    const id = st.inv[i];
    if (id) {
      drawItem(ctx, id, x + SLOT.w / 2, y + 24, 0.95, st.sel === id);
      ctx.textAlign = 'center';
      ctx.font = '10px ' + SERIF;
      ctx.fillStyle = 'rgba(239,230,213,0.6)';
      ctx.fillText(NAMES[id], x + SLOT.w / 2, y + SLOT.h - 5);
    } else {
      ctx.textAlign = 'center';
      ctx.font = '13px ' + SERIF;
      ctx.fillStyle = 'rgba(239,230,213,0.16)';
      ctx.fillText(String(i + 1), x + SLOT.w / 2, y + SLOT.h / 2 + 5);
    }
  }
}

function spaced(text, cx, y, px) {
  const chars = Array.from(text);
  let total = 0;
  for (const ch of chars) total += ctx.measureText(ch).width + px;
  total -= px;
  ctx.save();
  ctx.textAlign = 'left';
  let x = cx - total / 2;
  for (const ch of chars) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + px;
  }
  ctx.restore();
}

function drawTitle() {
  const veil = ctx.createLinearGradient(0, 0, 0, 728);
  veil.addColorStop(0, 'rgba(6,16,22,0.34)');
  veil.addColorStop(0.55, 'rgba(6,16,22,0.5)');
  veil.addColorStop(1, 'rgba(6,16,22,0.62)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, 728);
  ctx.fillStyle = 'rgba(9,22,29,0.42)';
  rr(ctx, 320, 196, 640, 292, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,184,77,0.85)';
  ctx.fillRect(452, 214, 376, 2);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = PAL.bone;
  ctx.font = '700 96px ' + SERIF;
  spaced('LAMPWICK', 640, 302, 6);
  ctx.restore();
  ctx.fillStyle = PAL.amber;
  ctx.font = 'italic 26px ' + SERIF;
  ctx.fillText('a small point-and-click in one room', 640, 352);
  ctx.fillStyle = 'rgba(239,230,213,0.75)';
  ctx.font = '15px ' + SERIF;
  ctx.fillText('the lamp is out   ·   the fog is coming in   ·   three minutes', 640, 388);
  ctx.fillStyle = 'rgba(255,184,77,0.9)';
  rr(ctx, 512, 428, 256, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#1a1208';
  ctx.font = '600 20px ' + SERIF;
  ctx.fillText('click to begin', 640, 455);
}

function drawHint() {
  const line = hintText();
  ctx.font = '15px ' + SERIF;
  const w = ctx.measureText(line).width;
  ctx.fillStyle = 'rgba(8,18,24,0.9)';
  rr(ctx, 28, 30, w + 30, 34, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,77,0.4)';
  ctx.lineWidth = 1.5;
  rr(ctx, 28, 30, w + 30, 34, 6);
  ctx.stroke();
  ctx.fillStyle = PAL.amber;
  ctx.textAlign = 'left';
  ctx.fillText(line, 43, 52);
}

function hintText() {
  if (!st.watchTaken) return 'Next: take the watch from the windowsill';
  if (st.gullFly === 0) return 'Next: use the watch on the gull';
  if (!st.keyTaken) return 'Next: take the key off the rail';
  if (!st.chestOpen) return 'Next: open the sea chest with the key';
  if (!st.flaskTaken) return 'Next: take the oil flask';
  if (!st.lit) return 'Next: select the flask, then turn the valve';
  return 'The bay is lit.';
}

function drawEnd() {
  ctx.fillStyle = 'rgba(6,16,22,0.45)';
  ctx.fillRect(0, 0, W, 728);
  ctx.fillStyle = 'rgba(13,36,48,0.95)';
  rr(ctx, 356, 418, 568, 286, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,184,77,0.55)';
  ctx.lineWidth = 2;
  rr(ctx, 356, 418, 568, 286, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.amber;
  ctx.font = '600 15px ' + SERIF;
  ctx.fillText('THE BAY IS LIT', 640, 460);
  ctx.fillStyle = PAL.bone;
  ctx.font = 'italic 30px ' + SERIF;
  ctx.fillText('"Three miles out she wakes,', 640, 512);
  ctx.fillText('and somebody on that ship sees me."', 640, 550);
  ctx.fillStyle = 'rgba(239,230,213,0.6)';
  ctx.font = '14px ' + SERIF;
  ctx.fillText('one room   ·   five objects   ·   the lamp is alight', 640, 586);
  ctx.fillStyle = PAL.amber;
  rr(ctx, END_BTN.x, END_BTN.y, END_BTN.w, END_BTN.h, 8);
  ctx.fill();
  ctx.fillStyle = '#1a1208';
  ctx.font = '600 20px ' + SERIF;
  ctx.fillText('Play again', END_BTN.x + END_BTN.w / 2, END_BTN.y + 33);
}

function paint() {
  drawScene(ctx, st);
  drawHover();
  drawStatus();
  drawDialogue();
  drawInventory();
  if (st.phase === 'title') drawTitle();
  if (st.phase === 'end') drawEnd();
  if (st.hint) drawHint();
}

// ---- input ------------------------------------------------------------------

function pt(e) {
  const r = cv.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
}

cv.addEventListener('mousemove', (e) => {
  if (staticMode) return;
  const p = pt(e);
  st.mouse = p;
  const h = st.phase === 'play' ? hit(p.x, p.y) : null;
  st.hover = h ? h.id : null;
  cv.style.cursor = h ? 'pointer' : 'default';
});

cv.addEventListener('click', (e) => {
  if (staticMode) return;
  onClick(pt(e));
});

window.addEventListener('keydown', (e) => {
  if (staticMode) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (st.phase === 'title') begin();
    else if (st.phase === 'play') advance();
    return;
  }
  if (e.key === 'r' || e.key === 'R') return restart();
  if (e.key === 'h' || e.key === 'H') {
    st.hint = !st.hint;
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 5 && st.inv[n - 1]) selectSlot(n - 1);
});

// ---- deterministic screenshots ---------------------------------------------

function applyShot(name) {
  if (name === 'cover') {
    st.phase = 'title';
    st.inv = ['matches', 'lampwick'];
    st.glow = 0.3;
    st.fog = 1;
    st.hint = false;
  } else if (name === 'action') {
    st.phase = 'play';
    st.watchTaken = true;
    st.keyTaken = true;
    st.gullFly = 0.55;
    st.inv = ['watch', 'matches', 'key'];
    st.sel = 'watch';
    st.hover = 'valve';
    st.glow = 0.55;
    st.fog = 0.6;
    st.valveAngle = 0.7;
    say('The lamp drinks oil faster than the fog drinks ships.');
  } else if (name === 'end') {
    st.phase = 'end';
    st.watchTaken = true;
    st.keyTaken = true;
    st.chestOpen = true;
    st.flaskTaken = true;
    st.lit = true;
    st.gullFly = 1;
    st.ship = true;
    st.inv = ['watch', 'matches', 'key', 'flask'];
    st.sel = null;
    st.hover = null;
    st.glow = 1;
    st.fog = 0;
    st.talk = null;
  }
  if (st.talk) st.talk.shown = st.talk.text.length;
}

let last = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  st.t += dt;
  if (st.talk && st.talk.shown < st.talk.text.length) st.talk.shown = Math.min(st.talk.text.length, st.talk.shown + dt * 42);
  if (st.gullFly > 0 && st.gullFly < 1) st.gullFly = Math.min(1, st.gullFly + dt * 0.85);
  if (st.lit) {
    st.glow = Math.min(1, st.glow + dt * 0.6);
    st.fog = Math.max(0, st.fog - dt * 0.55);
    st.valveAngle = Math.min(2.4, st.valveAngle + dt * 1.6);
    if (st.fog < 0.25) st.ship = true;
  }
  paint();
  requestAnimationFrame(frame);
}

if (staticMode) {
  applyShot(shot);
  paint();
} else {
  paint();
  requestAnimationFrame(frame);
}

// A tiny handle for tests and for the curious: read-only view of the state machine.
window.LAMPWICK = { state: () => JSON.parse(JSON.stringify({ ...st, talk: st.talk ? st.talk.text : null })) };
