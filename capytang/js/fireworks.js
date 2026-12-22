// 스테이지를 깼을 때 결과 카드 뒤에서 터지는 폭죽. 버튼을 막지 않고, 카드가 닫히면 바로 멈춘다.
const COLORS = ['#ffd45c', '#ff9d3d', '#ff7f9c', '#8fe3c4', '#fff3d1'];
const LIFE = 1.25, RISE = 0.42;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const rnd = (a, b) => a + Math.random() * (b - a);
let raf = 0;

export function stopFireworks(cv) { cancelAnimationFrame(raf); raf = 0; cv.width = cv.height = 0; }

// hole: 결과 카드의 자리. 폭죽은 그 바깥에서 터진다. onPop: 하나 터질 때마다 부른다(소리).
export function fireworks(cv, count, hole, onPop) {
  stopFireworks(cv);
  if (calm.matches) return;
  const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d');
  cv.width = w * k; cv.height = h * k; g.scale(k, k);
  const size = Math.min(w, h, 620), wide = hole.left > w * 0.24;
  const shells = Array.from({ length: count }, (_, i) => {
    const left = i % 2 === 0;
    // 넓은 화면은 카드 양옆, 좁은 화면은 카드 위쪽(가끔 아래쪽)
    const x = wide ? (left ? rnd(0.3, 0.75) * hole.left : w - rnd(0.3, 0.75) * (w - hole.right)) : w * (left ? rnd(0.14, 0.4) : rnd(0.6, 0.86));
    const y = wide ? h * rnd(0.18, 0.55) : i % 3 === 2 ? hole.bottom + (h - hole.bottom) * rnd(0.3, 0.6) : hole.top * rnd(0.4, 0.8);
    const n = 46, color = COLORS[i % COLORS.length], twist = Math.random();
    return {
      x, y, from: Math.min(h, y + size * 0.4), at: 0.45 + i * 0.34 + rnd(0, 0.08), popped: false,
      bits: Array.from({ length: n }, (_, j) => {
        const a = (j + twist + rnd(-0.3, 0.3)) / n * Math.PI * 2, inner = j % 3 === 0, v = size * (inner ? rnd(0.12, 0.28) : rnd(0.36, 0.52));
        return { dx: Math.cos(a) * v, dy: Math.sin(a) * v, r: size * rnd(0.004, 0.0075), blink: rnd(0, 6.3), color: inner ? '#fff3d1' : color };
      }),
    };
  });
  // 처음 빠르게 퍼졌다가 느려지고, 조금씩 떨어진다
  const spot = (s, b, t) => { const p = (1 - Math.exp(-3.2 * t)) * 0.6; return [s.x + b.dx * p, s.y + b.dy * p + size * 0.11 * t * t]; };
  const t0 = performance.now();
  const frame = now => {
    const t = (now - t0) / 1000;
    let alive = false;
    g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const s of shells) {
      const q = t - s.at;
      if (q > LIFE) continue;
      alive = true;
      if (q < -RISE) continue;
      if (q < 0) { // 올라가는 불씨
        const e = 1 - (q / RISE) ** 2, y = s.from + (s.y - s.from) * e;
        g.globalAlpha = 0.8; g.strokeStyle = '#ffe9b0'; g.lineWidth = size * 0.007;
        g.beginPath(); g.moveTo(s.x, y); g.lineTo(s.x, y + size * 0.05 * (1 - e) + 3); g.stroke();
        continue;
      }
      if (!s.popped) { s.popped = true; onPop?.(); }
      if (q < 0.16) { g.globalAlpha = 1 - q / 0.16; g.fillStyle = '#fff6da'; g.beginPath(); g.arc(s.x, s.y, size * (0.03 + q * 0.35), 0, 7); g.fill(); }
      const fade = Math.min(1, (LIFE - q) / 0.55);
      for (const b of s.bits) {
        const [x, y] = spot(s, b, q), [px, py] = spot(s, b, Math.max(0, q - 0.17));
        // 가는 꼬리와 반짝이는 머리
        g.strokeStyle = g.fillStyle = b.color; g.lineWidth = b.r * 1.1; g.globalAlpha = fade * 0.55;
        g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
        const r = b.r * (0.6 + 0.6 * fade) * (q > 0.5 ? 1 + 0.45 * Math.sin(q * 26 + b.blink) : 1);
        g.globalAlpha = fade * 0.22; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
        g.globalAlpha = fade; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    }
    if (alive) raf = requestAnimationFrame(frame); else stopFireworks(cv);
  };
  raf = requestAnimationFrame(frame);
}
