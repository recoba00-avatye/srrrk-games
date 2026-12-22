// 판을 캔버스에 그린다. 규칙은 engine.js가 정하고, 여기서는 그 결과를 움직임으로 보여 주기만 한다.
import { DX, DY, cellsOf, huntZone, isMover } from './engine.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SPEED = 19;  // 초당 칸 수
const WINDUP = 90;  // 튀어 나가기 전에 몸을 움츠리는 시간(ms)
export const travelTime = dist => WINDUP + Math.max(90, dist / SPEED * 1000);
const DIZZY = 520;  // 부딪힌 표정을 짓는 시간(ms)
const FONT = '"Jua", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

// 움츠렸다가 튀어 나가는 움직임. 진행 비율을 돌려주고 몸의 늘어남을 o에 적는다.
function launch(m, now, o, soft) {
  const wait = (now - m.t0) / WINDUP;
  if (wait < 1) { const k = Math.sin(Math.max(0, wait) * Math.PI / 2) * 0.16 * soft; o.sy -= k; o.sx += k * 0.7; o.pose = 'ready'; return 0; }
  const t = Math.min(1, (now - m.t0 - WINDUP) / (m.dur - WINDUP)), k = Math.sin(t * Math.PI) * 0.13 * soft;
  o.pose = 'slide';
  o.sy += k; o.sx -= k * 0.7;
  return t * (0.55 + 0.45 * t);
}

export class BoardView {
  constructor(canvas, theme) {
    this.canvas = canvas; this.g = canvas.getContext('2d'); this.theme = theme;
    this.actors = new Map(); this.ghosts = []; this.bits = []; this.rings = []; this.floats = [];
    this.sprites = {}; this.sheets = {}; this.art = {}; this.state = null; this.shakeUntil = 0; this.point = null; this.picking = false;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
    this.running = false; this.stamp = {};
  }

  async loadSkin(skin) {
    const { photos } = this.theme;
    this.skin = skin;
    const load = url => new Promise(ok => { const img = new Image(); img.onload = () => ok(img); img.onerror = () => ok(null); img.src = url; });
    await Promise.all([
      ...Object.entries(photos).map(async ([name, p]) => { this.sheets[name] ||= await load(p.src); }),
      ...Object.entries(this.theme.art).map(async ([name, src]) => { this.art[name] ||= await load(src); }),
    ]);
    // 포즈별 그림은 머리 장식이 바뀌면 다시 만든다
    for (const name in photos) if (this.sheets[name]) this.sprites[name] = { photo: photos[name], poses: {} };
  }

  // 화면 크기에 맞춘 비트맵을 한 번만 만들어 두고 쓴다. w, h는 칸 단위 크기
  bitmap(name, pose = 'idle') {
    const s = this.sprites[name]; if (!s) return null;
    const px = Math.ceil(this.cell * this.dpr);
    if (s.px !== px) { s.px = px; s.poses = {}; }
    const key = pose !== 'idle' && s.photo.poses.includes(pose) ? pose : s.photo.rest || 'idle';
    return s.poses[key] ||= this.photoBitmap(name, s.photo, key, px);
  }
  photoBitmap(name, photo, pose, px) {
    const { w, h, poses } = photo, fw = w / poses.length, k = px / photo.unit;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.ceil(fw * k); c.height = Math.ceil(h * k);
    g.imageSmoothingQuality = 'high';
    g.drawImage(this.sheets[name], fw * poses.indexOf(pose), 0, fw, h, 0, 0, c.width, c.height);
    if (photo.crown) this.drawTop(g, c.width / 2, photo.crown[pose] * k, px * this.theme.tops.scale[this.skin]);
    return { bmp: c, w: c.width / px, h: c.height / px };
  }

  // 머리 장식을 (x, y)를 중심으로 그린다
  drawTop(g, x, y, size) {
    const { size: n, indexOf } = this.theme.tops; if (!this.art.tops) return;
    g.drawImage(this.art.tops, indexOf(this.skin) * n, 0, n, n, x - size / 2, y - size / 2, size, size);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.dpr = Math.min(devicePixelRatio || 1, 2.5);
    this.W = r.width; this.H = r.height;
    this.canvas.width = Math.round(r.width * this.dpr); this.canvas.height = Math.round(r.height * this.dpr);
    this.layout();
  }

  layout() {
    if (!this.state || !this.W) return;
    const { w, h } = this.state;
    this.cell = Math.min((this.W - 8) / (w + 0.9), (this.H - 8) / (h + 1.3), 84);
    this.ox = (this.W - w * this.cell) / 2;
    this.oy = (this.H - h * this.cell) / 2 - this.cell * 0.1;
    this.drawFloor();
  }

  // 바뀌지 않는 바닥은 따로 그려 둔다
  drawFloor() {
    const { w, h } = this.state, c = this.cell;
    const el = this.floor = document.createElement('canvas');
    el.width = this.canvas.width; el.height = this.canvas.height;
    const g = el.getContext('2d'); g.scale(this.dpr, this.dpr); g.translate(this.ox, this.oy);
    this.theme.drawFloor(g, { w, h, cell: c, art: this.art });
  }

  // 판을 새로 보여 준다(시작, 되돌리기, 섞기)
  setState(state, { drop = false } = {}) {
    const resized = !this.state || this.state.w !== state.w || this.state.h !== state.h;
    this.state = state;
    const old = this.actors; this.actors = new Map(); this.ghosts = [];
    const now = performance.now();
    state.pieces.forEach((p, i) => {
      const a = { p, ...this.center(p), rot: p.dir * 90, scale: 1, anims: [] };
      const was = old.get(p.id);
      if (drop && !calm.matches) a.anims.push({ kind: 'drop', t0: now + i * 14, dur: 300 });
      else if (was && (was.x !== a.x || was.y !== a.y || was.rot !== a.rot)) a.anims.push({ kind: 'move', t0: now, dur: 260, x: was.x, y: was.y, rot: was.rot });
      this.actors.set(p.id, a);
    });
    if (resized) this.resize();
    this.start();
  }

  center(p) { const h = p.dir % 2; return { x: p.x + (h ? p.len : 1) / 2, y: p.y + (h ? 1 : p.len) / 2 }; }

  // 엔진 결과를 받아 움직인다. 가장 늦게 끝나는 움직임까지 걸리는 시간(ms)을 돌려준다.
  apply(state, events) {
    const now = performance.now();
    let end = 0;
    this.state = state;
    const keep = new Map(state.pieces.map(p => [p.id, p]));
    for (const e of events) {
      const a = this.actors.get(e.id); if (!a) continue;
      const p = a.p, dx = DX[p.dir], dy = DY[p.dir];
      const go = travelTime(e.dist || 0);
      if (e.type === 'escape') {
        const far = e.dist + p.len / 2 + 0.4, dur = travelTime(far);
        this.actors.delete(e.id); this.ghosts.push(a);
        a.anims = [{ kind: 'out', t0: now, dur, x: a.x, y: a.y, dx: dx * far, dy: dy * far }];
        this.trail(a, dx, dy, far - 0.6, dur);
        this.later(dur, () => this.splash(a.x, a.y, p)); end = Math.max(end, dur + 260);
      } else if (e.type === 'slide') {
        const to = this.center(keep.get(e.id));
        a.anims = [{ kind: 'move', t0: now, dur: go, x: a.x, y: a.y, rot: a.rot, ice: true }, { kind: 'squash', t0: now + go, dur: 220 }, { kind: 'dizzy', t0: now + go, dur: DIZZY }];
        this.trail(a, dx, dy, e.dist, go);
        a.x = to.x; a.y = to.y; end = Math.max(end, go + 120);
        const b = this.actors.get(e.by); if (b) b.anims.push({ kind: 'nudge', t0: now + go, dur: 220, dx, dy });
        this.later(go, () => this.puff(a.x + dx * p.len / 2, a.y + dy * p.len / 2, 7));
      } else if (e.type === 'break') {
        const t = travelTime(events[0].dist || 0);
        this.later(t, () => { this.actors.delete(e.id); this.puff(a.x, a.y, 16, this.theme.shards); });
      } else if (e.type === 'blocked') {
        a.anims.push({ kind: 'nudge', t0: now, dur: 200, dx, dy }, { kind: 'dizzy', t0: now, dur: DIZZY });
        const b = this.actors.get(e.by); if (b) b.anims.push({ kind: 'wiggle', t0: now + 60, dur: 300 });
      } else if (e.type === 'asleep' || e.type === 'static' || e.type === 'alarm') {
        a.anims.push({ kind: 'wiggle', t0: now, dur: 380 });
      } else if (e.type === 'woke') {
        a.anims.push({ kind: 'squash', t0: now + 300, dur: 400 });
      } else if (e.type === 'caught') {
        const b = this.actors.get(e.by); if (b) b.anims.push({ kind: 'lunge', t0: now + end, dur: 420, dx: DX[b.p.dir], dy: DY[b.p.dir] });
        end += 420;
      } else if (e.type === 'lift') {
        this.actors.delete(e.id); this.ghosts.push(a);
        a.anims = [{ kind: 'lift', t0: now, dur: calm.matches ? 200 : 900, x: a.x, y: a.y }]; end = Math.max(end, 600);
      } else if (e.type === 'turn') {
        a.anims = [{ kind: 'move', t0: now, dur: 300, x: a.x, y: a.y, rot: a.rot }]; a.rot += 180;
      }
    }
    for (const [id, a] of this.actors) if (keep.has(id)) a.p = keep.get(id);
    this.start();
    return end;
  }

  later(ms, fn) { const s = this.stamp; setTimeout(() => { if (s === this.stamp) fn(); }, ms); }
  clear() { this.stamp = {}; this.actors = new Map(); this.ghosts = []; this.bits = []; this.rings = []; this.floats = []; }

  puff(x, y, n, colors = this.theme.bubbles, power = 1) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (1 + Math.random() * 2.4) * power; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.05 + Math.random() * 0.08, t0: performance.now(), dur: 420, color: colors[i % colors.length] }); }
  }
  // 미끄러진 자리에 비누 거품을 남긴다
  trail(a, dx, dy, dist, dur) {
    const x = a.x - dx * a.p.len * 0.3, y = a.y - dy * a.p.len * 0.3;
    for (let d = 0; d < dist; d += 0.7) this.later(WINDUP + (dur - WINDUP) * Math.sqrt(d / Math.max(dist, 1)), () => this.puff(x + dx * d, y + dy * d, 2));
  }
  splash(x, y, p) {
    const t0 = performance.now();
    this.rings.push({ x, y, t0, dur: 700 }, { x, y, t0: t0 + 160, dur: 700 });
    this.puff(x, y, 16, this.theme.water, 1.5);
    if (p.kind === 'runner' && p.len === 2) this.floats.push({ x, y, t0: t0 + 180, dur: 1300 });
  }

  pieceAt(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const x = (clientX - r.left - this.ox) / this.cell, y = (clientY - r.top - this.oy) / this.cell;
    const cx = Math.floor(x), cy = Math.floor(y);
    return this.state.pieces.find(p => cellsOf(p).some(([u, v]) => u === cx && v === cy)) || null;
  }

  start() { if (!this.running) { this.running = true; requestAnimationFrame(t => this.frame(t)); } }
  stop() { this.running = false; }
  frame(now) {
    if (!this.running) return;
    this.draw(now);
    requestAnimationFrame(t => this.frame(t));
  }

  draw(now) {
    if (!this.floor || !this.cell) return;
    const { g, cell: c } = this;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.drawImage(this.floor, 0, 0);
    g.setTransform(this.dpr * c, 0, 0, this.dpr * c, this.ox * this.dpr, this.oy * this.dpr);

    for (const p of this.state.pieces) if (p.kind === 'hunter') {
      const pulse = calm.matches ? 0.5 : 0.5 + 0.5 * Math.sin(now / 420);
      for (const [x, y] of huntZone(p)) {
        g.fillStyle = `rgba(240,60,70,${0.22 + pulse * 0.14})`; g.beginPath(); g.roundRect(x + 0.05, y + 0.05, 0.9, 0.9, 0.2); g.fill();
        g.strokeStyle = 'rgba(214,38,56,.85)'; g.lineWidth = 0.06; g.setLineDash([0.16, 0.12]); g.stroke(); g.setLineDash([]);
      }
    }
    this.rings = this.rings.filter(r => now - r.t0 < r.dur);
    for (const r of this.rings) {
      const t = Math.max(0, (now - r.t0) / r.dur); if (!t) continue; g.globalAlpha = 1 - t; g.strokeStyle = this.theme.water[0]; g.lineWidth = 0.09 * (1 - t) + 0.02;
      for (const k of [1, 0.55]) { g.beginPath(); g.ellipse(r.x, r.y, (0.25 + t * 0.7) * k, (0.2 + t * 0.55) * k, 0, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    }
    this.floats = this.floats.filter(f => now - f.t0 < f.dur);
    for (const f of this.floats) {
      const t = (now - f.t0) / f.dur; if (t < 0) continue;
      const s = 0.62 * Math.min(1, t * 6), y = f.y - Math.sin(Math.min(1, t * 4) * Math.PI) * 0.35 + Math.sin(now / 160) * 0.03;
      g.globalAlpha = Math.min(1, (1 - t) * 4); this.drawTop(g, f.x, y, s); g.globalAlpha = 1;
    }
    this.ghosts = this.ghosts.filter(a => now < a.anims[0].t0 + a.anims[0].dur + 160);
    for (const a of this.ghosts) this.drawActor(a, now);
    for (const a of this.actors.values()) this.drawActor(a, now);
    for (const a of this.actors.values()) this.drawBadge(a, now);
    this.bits = this.bits.filter(b => now - b.t0 < b.dur);
    for (const b of this.bits) {
      const t = (now - b.t0) / b.dur, s = (now - b.t0) / 1000;
      g.globalAlpha = 1 - t; g.fillStyle = b.color; g.beginPath(); g.arc(b.x + b.vx * s, b.y + b.vy * s, b.r * (1 - t * 0.5), 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (this.point) this.drawPointer(now);
  }

  pose(a, now) {
    const o = { x: a.x, y: a.y, rot: a.rot, sx: 1, sy: 1, alpha: 1, up: 0, pose: 'idle' };
    const soft = this.theme.photos[this.theme.spriteOf(a.p)]?.soft ?? 1;
    a.anims = a.anims.filter(m => this.ghosts.includes(a) || now < m.t0 + m.dur);
    for (const m of a.anims) {
      const t = Math.min(1, Math.max(0, (now - m.t0) / m.dur));
      if (m.kind === 'move') { const k = m.ice ? launch(m, now, o, soft) : 1 - (1 - t) ** 3; o.x = m.x + (a.x - m.x) * k; o.y = m.y + (a.y - m.y) * k; o.rot = m.rot + (a.rot - m.rot) * k; }
      else if (now < m.t0 && m.kind !== 'drop') continue;
      else if (m.kind === 'out') {
        const k = launch(m, now, o, soft); o.x = a.x = m.x + m.dx * k; o.y = a.y = m.y + m.dy * k;
        // 마루 끝에서 폴짝 뛰어 물에 쏙 들어간다
        const hop = Math.min(1, Math.max(0, (t - 0.55) / 0.45)), sink = Math.min(1, Math.max(0, (now - m.t0 - m.dur) / 150));
        const size = 1 + Math.sin(hop * Math.PI) * 0.18 - sink * 0.6; o.up = Math.sin(hop * Math.PI) * 0.28; o.sx *= size; o.sy *= size; o.alpha = 1 - sink;
      } else if (m.kind === 'lift') { o.up = t * t * 5; o.alpha = 1 - Math.max(0, t - 0.6) / 0.4; o.balloon = true; o.pose = 'slide'; }
      else if (m.kind === 'dizzy') o.pose = 'bump';
      else if (m.kind === 'squash') { const k = Math.sin(t * Math.PI) * 0.12; o.sy -= k; o.sx += k; }
      else if (m.kind === 'nudge') { const k = Math.sin(t * Math.PI) * 0.1; o.x += m.dx * k; o.y += m.dy * k; }
      else if (m.kind === 'lunge') { const k = Math.sin(t * Math.PI) * 0.6; o.x += m.dx * k; o.y += m.dy * k; o.pose = 'bite'; }
      else if (m.kind === 'wiggle') o.rot += Math.sin(t * Math.PI * 4) * 6 * (1 - t);
      else if (m.kind === 'drop') { const k = now < m.t0 ? 0 : 1 - (1 - t) ** 3; o.up = (1 - k) * 0.8; o.alpha = k; }
    }
    return o;
  }

  drawActor(a, now) {
    const { g } = this, p = a.p, o = this.pose(a, now);
    a.now = o;
    const name = this.theme.spriteOf(p), art = this.bitmap(name, o.pose); if (!art || o.alpha <= 0) return;
    const len = p.len, asleep = p.wake > 0;
    const breathe = calm.matches ? 0 : Math.sin(now / (asleep ? 900 : 520) + p.id * 1.7) * (p.kind === 'pillar' ? 0 : 0.014);
    g.save(); g.globalAlpha = o.alpha;
    g.translate(o.x, o.y);
    if (p.kind !== 'pillar') { // 그림자는 항상 화면 아래쪽으로
      g.save(); g.translate(0.03, 0.09 + o.up * 0.2); g.rotate(o.rot * Math.PI / 180); g.fillStyle = this.theme.shadow;
      g.beginPath(); const [rx, ry] = this.theme.photos[name]?.shadow || [0.37, len / 2 - 0.06]; g.ellipse(0, 0, rx * o.sx, ry * o.sy, 0, 0, 7); g.fill(); g.restore();
    }
    g.translate(0, -o.up); g.rotate(o.rot * Math.PI / 180);
    const k = 0.95; g.scale(o.sx * k * (1 + breathe), o.sy * k * (1 - breathe));
    if (this.picking) { g.strokeStyle = '#ff8a1f'; g.lineWidth = 0.06; g.beginPath(); g.roundRect(-0.5, -len / 2, 1, len, 0.36); g.stroke(); }
    g.drawImage(art.bmp, -art.w / 2, -art.h / 2, art.w, art.h);
    g.restore();
    if (o.balloon) {
      if (this.art.balloon) { g.globalAlpha = o.alpha; const top = p.dir % 2 ? 0.2 : len / 2 - 0.2; g.drawImage(this.art.balloon, o.x - 0.72, o.y - o.up - top - 1.44, 1.44, 1.44); g.globalAlpha = 1; } // 얼굴을 가리지 않게 몸 위쪽 끝에 묶는다
    }
  }

  // 숫자는 동물이 어느 쪽을 보든 똑바로 읽혀야 한다
  drawBadge(a, now) {
    const p = a.p, n = p.wake > 0 ? p.wake : p.fuse > 0 ? p.fuse : 0; if (!n || !a.now) return;
    const { g } = this, o = a.now, back = p.wake ? 0.15 : 0.35, urgent = p.fuse > 0 && p.fuse <= 3;
    const rad = o.rot * Math.PI / 180, x = o.x - Math.sin(rad) * back, y = o.y + Math.cos(rad) * back - o.up;
    const r = 0.27 * (urgent && !calm.matches ? 1 + 0.1 * Math.sin(now / 90) : 1);
    g.save(); g.globalAlpha = o.alpha; g.translate(x, y);
    if (p.fuse) { g.fillStyle = '#a81f2d'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.72, -r * 0.78, r * 0.36, 0, 7); g.fill(); } }
    g.fillStyle = p.fuse ? '#d92f3f' : '#4a3b63'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 0.05; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.scale(0.01, 0.01); g.font = `${n > 9 ? 30 : 36}px ${FONT}`; g.fillText(n, 0, 2);
    g.restore();
    if (p.wake) { // 머리 옆에서 떠오르는 z. 털색과 마루 위 어디서나 보이게 흰 글자에 짙은 테두리를 두른다
      const hx = o.x + Math.sin(rad) * 0.95, hy = o.y - Math.cos(rad) * 0.95 - o.up;
      for (const lag of calm.matches ? [0.4] : [0, 0.5]) {
        const f = calm.matches ? lag : (now / 2200 + p.id * 0.3 + lag) % 1;
        g.save(); g.globalAlpha = o.alpha * Math.min(1, f * 5, (1 - f) * 2.5); g.translate(hx + 0.24 + f * 0.16, hy - 0.12 - f * 0.42); g.scale(0.01, 0.01);
        g.font = `${26 + f * 16}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.strokeStyle = '#4a3b63'; g.lineWidth = 9; g.strokeText('z', 0, 0); g.fillStyle = '#fff'; g.fillText('z', 0, 0); g.restore();
      }
    }
  }

  drawPointer(now) {
    const a = this.actors.get(this.point); if (!a) return;
    const { g } = this, t = calm.matches ? 0 : (now / 900) % 1;
    g.save(); g.translate(a.x, a.y);
    g.strokeStyle = '#ff8a1f'; g.lineWidth = 0.08; g.globalAlpha = 1 - t; g.beginPath(); g.arc(0, 0, 0.35 + t * 0.6, 0, 7); g.stroke();
    g.globalAlpha = 1; g.translate(0.08, 0.12 + (calm.matches ? 0 : Math.abs(Math.sin(now / 280)) * 0.1)); g.scale(0.011, 0.011);
    const hand = new Path2D('M0 0c5-2 10 1 11 6l5 19 14 3c9 2 13 8 12 17l-3 20c-1 6-5 9-11 9H12c-5 0-8-2-11-6L-14 48c-3-5 2-10 7-8l9 5L-6 10C-7 5-5 1 0 0z');
    g.fillStyle = '#fff'; g.fill(hand); g.strokeStyle = '#3a2318'; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(hand);
    g.restore();
  }
}
