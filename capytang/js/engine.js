// 퍼즐 규칙. 화면과 무관한 순수 함수만 둔다. 브라우저, 스테이지 생성기, 테스트가 함께 쓴다.
//
// 조각(piece): { id, kind, x, y, dir, len, wake?, fuse? }
//   x, y  왼쪽 위 칸. 세로 방향이면 아래로, 가로 방향이면 오른쪽으로 len칸을 차지한다.
//   dir   0 위, 1 오른쪽, 2 아래, 3 왼쪽
//   kind  runner  탭하면 머리 방향으로 미끄러진다
//         sleeper wake만큼 다른 동물이 탈출해야 깨어난다. 깨면 runner와 같다
//         pillar  길을 막는 물건. 누가 부딪히면 깨진다
//         hunter  움직이지 않는다. 앞 두 칸에 멈춘 동물을 잡는다
//   fuse  남은 이동 수. 0이 될 때까지 못 나가면 실패

export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];
export const HUNT_RANGE = 2;

export const isMover = p => p.kind === 'runner' || p.kind === 'sleeper';

export function cellsOf(p) {
  const out = [];
  const horizontal = p.dir % 2 === 1;
  for (let i = 0; i < p.len; i++) out.push(horizontal ? [p.x + i, p.y] : [p.x, p.y + i]);
  return out;
}

export function headOf(p) {
  const cells = cellsOf(p);
  return p.dir === 1 || p.dir === 2 ? cells[cells.length - 1] : cells[0];
}

export function huntZone(p) {
  const [hx, hy] = headOf(p);
  const out = [];
  for (let i = 1; i <= HUNT_RANGE; i++) out.push([hx + DX[p.dir] * i, hy + DY[p.dir] * i]);
  return out;
}

export function makeGrid(state) {
  const grid = new Array(state.w * state.h).fill(null);
  for (const p of state.pieces) for (const [x, y] of cellsOf(p)) grid[y * state.w + x] = p;
  return grid;
}

export function newState(level) {
  return {
    w: level.w, h: level.h,
    pieces: level.pieces.map(p => ({ ...p })),
    moves: 0, escaped: 0, status: 'play', reason: null,
  };
}

// 앞이 어디까지 비었는지 본다. blocker가 null이면 끝까지 나갈 수 있다.
export function lookAhead(state, p, grid = makeGrid(state)) {
  let [x, y] = headOf(p);
  let dist = 0;
  for (;;) {
    x += DX[p.dir]; y += DY[p.dir];
    if (x < 0 || y < 0 || x >= state.w || y >= state.h) return { dist, blocker: null };
    const q = grid[y * state.w + x];
    if (q) return { dist, blocker: q };
    dist++;
  }
}

export function canMove(state, p, grid) {
  if (!isMover(p) || p.wake > 0) return false;
  const { dist, blocker } = lookAhead(state, p, grid);
  return dist > 0 || !blocker || blocker.kind === 'pillar';
}

const hit = (a, b) => a.some(([x, y]) => b.some(([u, v]) => x === u && y === v));

function countEscape(s, events) {
  s.escaped++;
  for (const q of s.pieces) if (q.wake > 0 && --q.wake === 0) events.push({ type: 'woke', id: q.id });
}

function finish(s) {
  if (s.status === 'play' && !s.pieces.some(isMover)) s.status = 'won';
}

// 한 번 탭한 결과. 원래 state는 바꾸지 않는다.
export function tap(state, id) {
  const p0 = state.pieces.find(p => p.id === id);
  if (state.status !== 'play' || !p0) return { state, events: [] };
  if (!isMover(p0)) return { state, events: [{ type: 'static', id }] };
  if (p0.wake > 0) return { state, events: [{ type: 'asleep', id }] };
  const { dist, blocker } = lookAhead(state, p0);
  if (blocker && dist === 0 && blocker.kind !== 'pillar') {
    return { state, events: [{ type: 'blocked', id, by: blocker.id }] };
  }

  const s = { ...state, pieces: state.pieces.map(p => ({ ...p })), moves: state.moves + 1 };
  const p = s.pieces.find(q => q.id === id);
  const events = [];
  if (!blocker) {
    s.pieces = s.pieces.filter(q => q !== p);
    events.push({ type: 'escape', id, dist });
    countEscape(s, events);
  } else {
    p.x += DX[p.dir] * dist; p.y += DY[p.dir] * dist;
    events.push({ type: 'slide', id, dist, by: blocker.id });
    if (blocker.kind === 'pillar') {
      s.pieces = s.pieces.filter(q => q.id !== blocker.id);
      events.push({ type: 'break', id: blocker.id });
    }
    const hunter = s.pieces.find(q => q.kind === 'hunter' && hit(huntZone(q), cellsOf(p)));
    if (hunter) {
      s.status = 'lost'; s.reason = 'caught';
      events.push({ type: 'caught', id, by: hunter.id });
    }
  }
  for (const q of s.pieces) {
    if (q.fuse > 0 && --q.fuse === 0 && s.status === 'play') {
      s.status = 'lost'; s.reason = 'alarm';
      events.push({ type: 'alarm', id: q.id });
    }
  }
  finish(s);
  return { state: s, events };
}

// 아이템: 하나를 들어 올려 내보낸다.
export function lift(state, id) {
  const s = { ...state, pieces: state.pieces.filter(p => p.id !== id).map(p => ({ ...p })) };
  const events = [{ type: 'lift', id }];
  if (isMover(state.pieces.find(p => p.id === id))) countEscape(s, events);
  finish(s);
  return { state: s, events };
}

// 아이템: 하나를 제자리에서 뒤로 돌린다.
export function turn(state, id) {
  const s = { ...state, pieces: state.pieces.map(p => p.id === id ? { ...p, dir: (p.dir + 2) % 4 } : { ...p }) };
  return { state: s, events: [{ type: 'turn', id }] };
}

const keyOf = s => s.pieces.map(p => `${p.id}:${p.x},${p.y},${p.wake || 0},${p.fuse || 0}`).join('|');

// 풀이 탐색. { result: 'solved', path } | { result: 'dead' } | { result: 'unknown' }
// 'dead'는 가능한 수를 모두 확인했을 때만 돌려준다.
export function solve(start, maxNodes = 5000) {
  if (start.status === 'won') return { result: 'solved', path: [] };
  if (start.status === 'lost' || hasHeadOn(start)) return { result: 'dead' };
  const seen = new Set();
  const path = [];
  let nodes = 0, cut = false;
  const visit = s => {
    if (s.status === 'won') return true;
    if (s.status === 'lost' || hasHeadOn(s)) return false;
    const key = keyOf(s);
    if (seen.has(key)) return false;
    if (++nodes > maxNodes) { cut = true; return false; }
    seen.add(key);
    const grid = makeGrid(s);
    const moves = s.pieces.filter(p => canMove(s, p, grid))
      .map(p => ({ p, out: !lookAhead(s, p, grid).blocker }))
      // 탈출할 수 있는 동물 먼저, 그중에서도 알람이 급한 순서
      .sort((a, b) => b.out - a.out || (a.p.fuse || 999) - (b.p.fuse || 999));
    for (const { p } of moves) {
      path.push(p.id);
      if (visit(tap(s, p.id).state)) return true;
      path.pop();
      if (cut) return false;
    }
    return false;
  };
  if (visit(start)) return { result: 'solved', path };
  return { result: cut ? 'unknown' : 'dead' };
}

// 같은 줄에서 마주 보는 두 동물은 서로를 지나갈 수 없으므로 절대 풀리지 않는다.
export function hasHeadOn(s) {
  const movers = s.pieces.filter(isMover);
  for (const a of movers) {
    if (a.dir !== 1 && a.dir !== 2) continue;
    for (const b of movers) {
      if (a.dir === 1 && b.dir === 3 && a.y === b.y && a.x < b.x) return true;
      if (a.dir === 2 && b.dir === 0 && a.x === b.x && a.y < b.y) return true;
    }
  }
  return false;
}
