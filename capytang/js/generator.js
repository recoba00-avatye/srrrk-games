// 스테이지를 거꾸로 만든다. 빈 판에서 시작해 "마지막에 나갈 동물"부터 놓으므로
// 놓은 순서를 뒤집으면 그대로 정답이 된다. 만든 뒤에는 실제 규칙으로 다시 풀어 확인한다.
import { DX, DY, cellsOf, makeGrid, lookAhead, huntZone, newState, tap, isMover, canMove } from './engine.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pickWeighted = (rand, list) => {
  let r = rand() * list.reduce((n, c) => n + c.weight, 0);
  for (const c of list) if ((r -= c.weight) <= 0) return c;
  return list[list.length - 1];
};

// 지금 놓인 동물들의 탈출로가 지나는 칸별 개수
function laneMap(board) {
  const map = new Array(board.w * board.h).fill(0);
  for (const p of board.pieces) {
    if (!isMover(p)) continue;
    const horizontal = p.dir % 2;
    const lead = p.dir === 1 || p.dir === 2 ? p.len : 1;
    let x = p.x + (horizontal ? DX[p.dir] * lead : 0);
    let y = p.y + (horizontal ? 0 : DY[p.dir] * lead);
    while (x >= 0 && y >= 0 && x < board.w && y < board.h) {
      map[y * board.w + x]++;
      x += DX[p.dir]; y += DY[p.dir];
    }
  }
  return map;
}

const zoneSet = board => new Set(board.pieces.filter(p => p.kind === 'hunter')
  .flatMap(p => huntZone(p).map(([x, y]) => y * board.w + x)));

// len칸짜리를 놓을 수 있는 자리: 비어 있고, 앞이 끝까지 트여 있어야 한다(깨지는 물건은 깨고 지나감).
function placements(board, len) {
  const grid = makeGrid(board), lanes = laneMap(board), zone = zoneSet(board), out = [];
  for (let y = 0; y < board.h; y++) for (let x = 0; x < board.w; x++) for (let dir = 0; dir < 4; dir++) {
    if (dir % 2 ? x + len > board.w : y + len > board.h) continue;
    const p = { x, y, dir, len };
    const at = cellsOf(p).map(([u, v]) => v * board.w + u);
    if (at.some(i => grid[i] || zone.has(i))) continue;
    let clear = true, reach = 0;
    let [u, v] = dir === 1 || dir === 2 ? cellsOf(p)[len - 1] : [x, y];
    for (u += DX[dir], v += DY[dir]; u >= 0 && v >= 0 && u < board.w && v < board.h; u += DX[dir], v += DY[dir]) {
      const q = grid[v * board.w + u];
      if (q && q.kind !== 'pillar') { clear = false; break; }
      reach++;
    }
    if (!clear) continue;
    const blocks = at.reduce((n, i) => n + lanes[i], 0);
    const cx = x + (dir % 2 ? len : 1) / 2 - board.w / 2, cy = y + (dir % 2 ? 1 : len) / 2 - board.h / 2;
    out.push({ p, blocks, reach, edge: Math.max(Math.abs(cx) / board.w, Math.abs(cy) / board.h) * 2 });
  }
  return out;
}

// 이미 놓인 동물을 뒤로 끌어 놓는다. 다시 탭하면 원래 자리에 와서 멈추므로 풀이가 유지된다.
function pullBack(board, rand) {
  const grid = makeGrid(board), lanes = laneMap(board), zone = zoneSet(board), out = [];
  for (const p of board.pieces) {
    if (!isMover(p)) continue;
    const { dist, blocker } = lookAhead(board, p, grid);
    if (!blocker || dist !== 0 || blocker.kind === 'pillar') continue;
    for (let d = 1; ; d++) {
      const moved = { ...p, x: p.x - DX[p.dir] * d, y: p.y - DY[p.dir] * d };
      const at = cellsOf(moved);
      if (at.some(([x, y]) => x < 0 || y < 0 || x >= board.w || y >= board.h)) break;
      const idx = at.map(([x, y]) => y * board.w + x);
      if (idx.some(i => (grid[i] && grid[i] !== p) || zone.has(i))) break;
      const blocks = idx.filter(i => grid[i] !== p).reduce((n, i) => n + lanes[i], 0);
      if (blocks) out.push({ p, moved, weight: blocks * blocks });
    }
  }
  if (!out.length) return false;
  const c = pickWeighted(rand, out);
  c.p.x = c.moved.x; c.p.y = c.moved.y;
  return c.p.id;
}

export function generate(spec, seed) {
  const rand = rng(seed);
  const board = { w: spec.w, h: spec.h, pieces: [] };
  let nextId = 1;
  const steps = []; // 거꾸로 쌓인 풀이: { id }
  const free = () => {
    const grid = makeGrid(board), zone = zoneSet(board), out = [];
    grid.forEach((q, i) => { if (!q && !zone.has(i)) out.push([i % board.w, Math.floor(i / board.w)]); });
    return out;
  };

  for (let n = 0; n < (spec.hunters || 0); n++) {
    for (let t = 0; t < 60; t++) {
      const dir = Math.floor(rand() * 4), len = 2;
      const x = Math.floor(rand() * (board.w - (dir % 2 ? len - 1 : 0)));
      const y = Math.floor(rand() * (board.h - (dir % 2 ? 0 : len - 1)));
      const p = { id: nextId, kind: 'hunter', x, y, dir, len };
      const grid = makeGrid(board), zone = zoneSet(board);
      const inside = ([u, v]) => u >= 0 && v >= 0 && u < board.w && v < board.h && !grid[v * board.w + u];
      if (!huntZone(p).every(inside) || !cellsOf(p).every(c => inside(c) && !zone.has(c[1] * board.w + c[0]))) continue;
      board.pieces.push(p); nextId++;
      break;
    }
  }

  const lens = [];
  for (let i = 0; i < (spec.sleepers || 0); i++) lens.push('seal');
  const rest = spec.count - lens.length;
  for (let i = 0; i < rest; i++) lens.push(rand() < (spec.chicks || 0) ? 1 : 2);
  // 자는 동물은 늦게 나가도록 앞쪽에 섞는다
  const order = lens.slice(spec.sleepers || 0);
  for (let i = 0; i < (spec.sleepers || 0); i++) order.splice(Math.floor(rand() * order.length * 0.45), 0, 'seal');

  for (const what of order) {
    const seal = what === 'seal', len = seal ? 3 : what;
    const progress = board.pieces.length / spec.count;
    const list = placements(board, len).map(c => ({
      // 남의 길을 막는 자리일수록, 또 판을 길게 가로지르는 방향일수록 자주 고른다.
      // 길이 서로 엇갈려야 순서를 틀렸을 때 막히는 퍼즐이 된다.
      ...c, weight: Math.pow(1 + c.blocks, spec.tangle) * Math.pow(1 + c.reach, spec.cross)
        * Math.exp(-1.2 * Math.abs(c.edge - progress)),
    }));
    if (!list.length) continue;
    const { p } = pickWeighted(rand, list);
    board.pieces.push({ id: nextId, kind: seal ? 'sleeper' : 'runner', ...p });
    steps.push(nextId++);
    if (rand() < (spec.pulls || 0)) {
      const id = pullBack(board, rand);
      if (id) steps.push(id);
    }
  }
  for (let i = 0; i < (spec.finalPulls || 0); i++) {
    const id = pullBack(board, rand);
    if (id) steps.push(id);
  }
  for (let i = 0; i < (spec.pillars || 0); i++) {
    const lanes = laneMap(board);
    const list = free().map(([x, y]) => ({ x, y, weight: 0.05 + lanes[y * board.w + x] }));
    if (!list.length) break;
    const c = pickWeighted(rand, list);
    board.pieces.push({ id: nextId++, kind: 'pillar', x: c.x, y: c.y, dir: 0, len: 1 });
  }

  const plan = replay(board, steps.reverse());
  if (!plan) return null;

  // 자는 동물이 깨는 시점과 알람 수는 정답 순서에 맞춰 여유 있게 정한다
  for (const p of board.pieces) {
    if (p.kind !== 'sleeper') continue;
    const before = plan.log.find(e => e.id === p.id).escaped;
    if (before < 2) return null;
    p.wake = Math.max(2, Math.round(before * (0.4 + 0.5 * rand())));
  }
  if (spec.alarms) {
    const exits = plan.log.filter(e => e.exit && board.pieces.find(p => p.id === e.id).len === 2
      && e.move >= plan.log.length * 0.3 && e.move <= plan.log.length * 0.8);
    for (let i = 0; i < spec.alarms && exits.length; i++) {
      const [e] = exits.splice(Math.floor(rand() * exits.length), 1);
      const p = board.pieces.find(q => q.id === e.id);
      if (p.kind === 'runner') p.fuse = e.move + Math.max(1, Math.round(e.move * (spec.slack ?? 0.4)));
    }
  }
  const level = { w: board.w, h: board.h, pieces: board.pieces, solution: plan.log.map(e => e.id) };
  return check(level) ? level : null;
}

// steps를 실제 규칙으로 따라가며, 기둥 때문에 한 번 더 탭해야 하는 곳을 채운다.
function replay(board, steps) {
  let s = newState(board);
  const log = [];
  const left = {};
  for (const id of steps) left[id] = (left[id] || 0) + 1;
  for (const id of steps) {
    left[id]--;
    for (let guard = 0; ; guard++) {
      if (guard > 12) return null;
      const escaped = s.escaped;
      const r = tap(s, id);
      if (r.state === s) return null;
      s = r.state;
      if (s.status === 'lost') return null;
      const exit = r.events[0].type === 'escape';
      log.push({ id, escaped, exit, move: s.moves });
      const broke = r.events.some(e => e.type === 'break');
      if (exit || (!broke && left[id] > 0)) break;
      if (!broke) return null;
    }
  }
  return s.status === 'won' ? { log } : null;
}

export function check(level) {
  let s = newState(level);
  for (const id of level.solution) {
    const r = tap(s, id);
    if (r.state === s) return false;
    s = r.state;
  }
  return s.status === 'won';
}

// 아이템 '섞기': 남은 동물을 새 자리에 다시 놓는다. 항상 풀 수 있는 배치만 돌려준다.
export function rearrange(state, seed) {
  const rand = rng(seed);
  const movers = state.pieces.filter(isMover);
  const fixed = state.pieces.filter(p => !isMover(p));
  for (let t = 0; t < 300; t++) {
    const board = { w: state.w, h: state.h, pieces: fixed.map(p => ({ ...p })) };
    // 알람은 마지막에 놓아(먼저 나감) 시간을 벌고, 늦게 깨는 동물일수록 먼저 놓는다
    const order = movers.map(p => ({ p, k: (p.wake ? -100 - p.wake : 0) + (p.fuse ? 100 - p.fuse / 10 : 0) - p.len + rand() * 1.5 }))
      .sort((a, b) => a.k - b.k).map(o => o.p);
    const steps = [];
    for (const p of order) {
      const list = placements(board, p.len).map(c => ({ ...c, weight: Math.pow(1 + c.blocks, 1.2) * Math.exp(-3 * Math.abs(c.edge - steps.length / order.length)) }));
      if (!list.length) break;
      board.pieces.push({ ...p, ...pickWeighted(rand, list).p });
      steps.unshift(p.id);
    }
    if (steps.length < order.length) continue;
    if (replay({ ...board }, steps)) return { ...state, pieces: board.pieces };
  }
  return null;
}

// 아무 데나 누르는 사람이 이길 확률. 난이도 지표로 쓴다.
export function carelessWinRate(level, tries, seed) {
  const rand = rng(seed);
  let wins = 0;
  for (let t = 0; t < tries; t++) {
    let s = newState(level);
    while (s.status === 'play') {
      const grid = makeGrid(s);
      const can = s.pieces.filter(p => canMove(s, p, grid));
      if (!can.length) break;
      s = tap(s, can[Math.floor(rand() * can.length)].id).state;
    }
    if (s.status === 'won') wins++;
  }
  return wins / tries;
}

// 앞이 트인 동물만 골라 내보내는 방법으로는 풀리지 않는가?
export function needsSlide(level) {
  let s = newState(level);
  for (;;) {
    if (s.status === 'won') return false;
    if (s.status === 'lost') return true;
    const grid = makeGrid(s);
    const p = s.pieces.filter(q => isMover(q) && !(q.wake > 0) && !lookAhead(s, q, grid).blocker)
      .sort((a, b) => (a.fuse || 999) - (b.fuse || 999))[0];
    if (!p) return true;
    s = tap(s, p.id).state;
  }
}
