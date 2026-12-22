import { theme, SKINS } from './theme-capybara.js';
import { LEVELS } from './levels.js';
import { newState, tap, lift, turn, solve, isMover } from './engine.js';
import { rearrange } from './generator.js';
import { BoardView, travelTime } from './view.js';
import { play, music, loadSounds } from './audio.js';
import { fireworks, stopFireworks } from './fireworks.js';
import { save, persist, restore, resetSave, unlocked, totalStars } from './store.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const UNDO = 3;

// 가격과 보상은 여기서만 조정한다
const PRICE = { lift: 60, storm: 80, turn: 50 };
const reward = (stars, before) => before ? Math.max(0, stars - before) * 10 + 3 : 20 + stars * 10;

const img = name => `<img src="img/${name}.webp" alt="">`;
const starRow = n => [0, 1, 2].map(i => `<img src="img/${i < n ? 'star' : 'star-off'}.webp" alt="" class="${i < n ? 'on' : ''}" style="--i:${i}">`).join('');
const icon = {
  undo: img('undo'), storm: img('tornado'), turn: img('turn'),
  lift: img('balloon'),
};
const TOOLS = {
  lift: { name: '풍선', what: '동물 하나를 골라 하늘로 띄워 보내요.', pick: '띄워 보낼 동물을 고르세요. 풍선을 다시 누르면 취소돼요.' },
  storm: { name: theme.text.storm, what: '남은 동물을 다시 섞어요. 섞은 판은 꼭 풀 수 있어요.' },
  turn: { name: '뒤돌기', what: '동물 하나를 골라 반대쪽을 보게 해요.', pick: '뒤로 돌릴 동물을 고르세요. 뒤돌기를 다시 누르면 취소돼요.' },
};

const view = new BoardView($('#board'), theme);
let run = null;      // { n, state, history, undo, ms }
let picking = null;  // 'lift' | 'turn'
let screen = 'home';
let checkTimer = 0, noteTimer = 0;

/* ---------- 공통 화면 ---------- */
function show(name) {
  screen = name;
  $$('.screen').forEach(s => {
    // 스테이지와 상점은 처음 화면 위에 뜨는 팝업이다
    const under = s.id === 'home' && (name === 'stages' || name === 'shop');
    s.hidden = s.id !== name && !under; s.inert = under;
  });
  $$('[data-gold]').forEach(e => { e.textContent = save.gold.toLocaleString('ko-KR'); });
  $$('[data-stars]').forEach(e => { e.textContent = `${totalStars()} / ${LEVELS.length * 3}`; });
  music(name === 'game' ? 'game' : 'home');
  if (name !== 'game') view.stop();
  if (name !== 'game') drawHome();
  if (name === 'stages') drawStages();
  if (name === 'shop') drawShop();
}

// actions: [글자, 할 일, 버튼 색]. 첫 버튼은 초록(주요 동작), 나머지는 나무색이 기본이다. onClose가 없으면 닫기 버튼도 없다.
function card(title, html, actions, onClose) {
  $('#card-title').textContent = title;
  $('#card-body').innerHTML = html;
  const box = $('#card-acts');
  box.className = `acts${actions.length === 2 && actions.every(a => a[0].length < 8) ? ' row' : ''}`;
  box.replaceChildren(...actions.map(([label, fn, color], i) => {
    const b = document.createElement('button');
    b.className = `btn ${color ?? (i ? '' : 'green')}`; b.textContent = label;
    b.onclick = () => { play('tick'); closeCard(); fn?.(); };
    return b;
  }));
  if (box.classList.contains('row')) box.append(box.firstChild); // 키트처럼 주요 버튼을 오른쪽에
  $('#card-x').hidden = !onClose;
  $('#card-x').onclick = () => { play('tick'); closeCard(); onClose(); };
  $('#veil').hidden = false;
  $('#veil').onclick = e => { if (e.target.id === 'veil' && onClose) { closeCard(); onClose(); } };
  (box.querySelector('.green') || box.firstChild)?.focus({ preventScroll: true });
}
const closeCard = () => { $('#veil').hidden = true; stopFireworks($('#sky')); };
const cardOpen = () => !$('#veil').hidden;

function drawHome() {
  const next = unlocked(LEVELS.length), done = save.stars[LEVELS.length];
  $('#play').textContent = save.run ? `스테이지 ${save.run.n} 이어하기` : done ? '마지막 스테이지 다시 하기' : `스테이지 ${next} 시작`;
}

function drawStages() {
  const top = unlocked(LEVELS.length);
  $('#stage-list').innerHTML = LEVELS.map((_, i) => {
    const n = i + 1, s = save.stars[n] || 0;
    return `<button class="btn stage${n === top && !s ? ' green now' : ''}" data-n="${n}" ${n > top ? 'disabled' : ''} aria-label="스테이지 ${n}${n > top ? ', 잠김' : `, 별 ${s}개`}">${n > top ? img('lock') : ''}${n}${n > top ? '' : `<span>${starRow(s)}</span>`}</button>`;
  }).join('');
  $('#stage-list .now')?.scrollIntoView({ block: 'center' });
}

function drawShop() {
  $('#shop-items').innerHTML = Object.entries(TOOLS).map(([id, t]) => `<div class="ware"><div><span class="pic">${icon[id]}</span><span><b>${t.name}</b><p>${t.what}</p></span><span class="chip">${save.items[id]}개</span></div><button class="btn small price" data-item="${id}" aria-label="${t.name} ${PRICE[id]}골드에 사기" ${save.gold < PRICE[id] ? 'disabled' : ''}>${img('coin')}${PRICE[id]}</button></div>`).join('');
  $('#shop-skins').innerHTML = SKINS.map(s => {
    const own = save.skins.includes(s.id), on = save.skin === s.id;
    return `<div class="skin${on ? ' on' : ''}">${theme.bust(s.id)}<b>${s.name}</b><button class="btn small price" data-skin="${s.id}" ${on || (!own && save.gold < s.price) ? 'disabled' : ''}>${on ? '착용 중' : own ? '입히기' : `${img('coin')}${s.price}`}</button></div>`;
  }).join('');
}

/* ---------- 게임 ---------- */
const level = () => LEVELS[run.n - 1];
const starsFor = ms => ms / 1000 <= level().time[0] ? 3 : ms / 1000 <= level().time[1] ? 2 : 1;

function begin(n, saved) {
  run = saved || { n, state: newState(LEVELS[n - 1]), history: [], undo: UNDO, ms: 0 };
  picking = null; view.picking = false; view.point = null;
  clearTimeout(checkTimer);
  closeCard(); note(null);
  show('game');
  view.clear(); view.setState(run.state, { drop: true });
  $('#stage-name').textContent = `스테이지 ${n}`;
  hud(); keepRun();
  if (n === 1 && !run.state.moves) { note(theme.text.start, 0); view.point = LEVELS[0].solution[0]; }
  intro();
}

function intro() {
  const has = {
    chick: p => p.kind === 'runner' && p.len === 1, pillar: p => p.kind === 'pillar', sleeper: p => p.kind === 'sleeper',
    alarm: p => p.fuse > 0, hunter: p => p.kind === 'hunter',
  };
  const key = Object.keys(has).find(k => !save.seen[k] && run.state.pieces.some(has[k]));
  if (!key) return;
  const p = run.state.pieces.find(has[key]), [name, text] = theme.intros[key];
  const ok = () => { save.seen[key] = 1; persist(); intro(); };
  card(['hunter', 'pillar'].includes(key) ? '조심하세요' : '새 친구 등장', `<div class="cell"><div class="art${p.len > 2 ? ' lay' : ''}">${theme.sprites(save.skin)[theme.spriteOf(p)]}</div><h3>${name}</h3><p>${text}</p></div>`, [['알겠어요', ok]], ok);
}

function keepRun() {
  save.run = run && run.state.status !== 'won' ? { n: run.n, state: run.state, history: run.history, undo: run.undo, ms: run.ms } : null;
  persist();
}

function drawHud() {
  if (!run) return;
  const s = Math.floor(run.ms / 1000), st = starsFor(run.ms);
  $('#time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if ($('#live-stars').dataset.n !== String(st)) { $('#live-stars').dataset.n = st; $('#live-stars').innerHTML = starRow(st); }
  $('#left').textContent = run.state.pieces.filter(isMover).length;
}
function drawTools() {
  const item = id => `<button class="btn tool${picking === id ? ' on' : ''}" data-tool="${id}" aria-pressed="${picking === id}">${icon[id]}${TOOLS[id].name}<em class="${save.items[id] ? '' : 'buy'}">${save.items[id] || '+'}</em></button>`;
  $('#tools').innerHTML = `<button class="btn tool" data-tool="undo" ${run.history.length && run.undo ? '' : 'disabled'}>${icon.undo}되돌리기<em>${run.undo}</em></button>` + ['lift', 'storm', 'turn'].map(item).join('');
}
function hud() { drawHud(); if (run) drawTools(); }

function note(text, ms = 2600) {
  clearTimeout(noteTimer);
  $('#note').hidden = !text; $('#note').textContent = text || '';
  if (text && ms) noteTimer = setTimeout(() => { $('#note').hidden = true; }, ms);
}

function commit(result) {
  if (result.state === run.state) return 0;
  run.history.push(run.state); run.history = run.history.slice(-UNDO);
  run.state = result.state;
  const wait = view.apply(result.state, result.events), happened = type => result.events.some(e => e.type === type);
  if (happened('alarm')) play('alarm');
  else if (!happened('lift') && !happened('turn') && result.state.pieces.some(p => p.fuse > 0 && p.fuse <= 3)) play('count', 0.12);
  if (happened('caught')) play('bite', Math.max(0, wait - 260) / 1000);
  hud(); keepRun();
  const mine = run, state = run.state;
  clearTimeout(checkTimer);
  checkTimer = setTimeout(() => {
    if (run !== mine || run.state !== state || screen !== 'game') return;
    if (state.status === 'won') won();
    else if (state.status === 'lost') lost();
    else if (solve(state, 800).result === 'dead') {
      note('이대로는 모두 나갈 수 없어요. 되돌리거나 아이템을 써 보세요.', 0);
    }
  }, wait + 80);
  return wait;
}

function onBoard(e) {
  if (!run || run.state.status !== 'play' || cardOpen()) return;
  const p = view.pieceAt(e.clientX, e.clientY);
  if (!p) return;
  if (picking) {
    if (picking === 'turn' && !isMover(p)) return note('이건 돌릴 수 없어요.');
    const tool = picking; setPicking(null);
    save.items[tool]--; play(tool === 'lift' ? 'balloon' : 'turn');
    commit((tool === 'lift' ? lift : turn)(run.state, p.id));
    return;
  }
  const r = tap(run.state, p.id), first = r.events[0];
  if (r.state === run.state) {
    view.apply(run.state, r.events); play(first?.type === 'asleep' ? 'snore' : 'blocked');
    if (first?.type === 'asleep') note(`자고 있어요. ${p.wake}마리가 더 나가면 깨요.`);
    if (first?.type === 'static') note(p.kind === 'pillar' ? '동물이 부딪히면 깨져요.' : '빨간 칸에 멈추면 잡혀요. 지나가는 건 괜찮아요.');
    return;
  }
  view.point = null; note(null);
  const t = travelTime(first.dist || 0) / 1000;
  play('slide');
  if (first.type === 'escape') play('splash', t + 0.1);
  else play('bump', t);
  if (r.events.some(x => x.type === 'break')) play('crack', t);
  if (r.events.some(x => x.type === 'woke')) play('wake');
  commit(r);
}

function setPicking(id) {
  picking = id; view.picking = !!id;
  note(id ? TOOLS[id].pick : null, 0); drawTools();
}

function useTool(id) {
  if (!run || cardOpen() || run.state.status !== 'play') return;
  if (id === 'undo') return undo();
  play('tick');
  if (picking === id) return setPicking(null);
  if (!save.items[id]) return offer(id);
  if (id === 'storm') {
    setPicking(null);
    const s = rearrange(run.state, (Date.now() ^ (run.state.moves * 7919)) >>> 0);
    if (!s) return note('지금은 섞을 자리가 없어요.');
    save.items.storm--; play('shuffle');
    run.history.push(run.state); run.history = run.history.slice(-UNDO);
    run.state = s; view.setState(s); hud(); keepRun();
    clearTimeout(checkTimer);
    return;
  }
  setPicking(id);
}

function offer(id) {
  const t = TOOLS[id], ok = save.gold >= PRICE[id];
  card(t.name, `<div class="cell"><div class="art">${icon[id]}</div><h3>${t.name} 1개</h3><p>${t.what}</p><span class="counter">${img('coin')}${save.gold}</span>${ok ? '' : `<p>골드가 ${PRICE[id] - save.gold} 모자라요. 스테이지를 깨면 골드를 받아요.</p>`}</div>`,
    ok ? [[`${PRICE[id]}골드에 사기`, () => { save.gold -= PRICE[id]; save.items[id]++; play('buy'); persist(); hud(); }], ['그만두기']] : [['돌아가기', null, '']], () => {});
}

function undo() {
  if (!run.history.length || !run.undo) return;
  clearTimeout(checkTimer); play('undo');
  run.undo--; run.state = run.history.pop();
  setPicking(null); view.setState(run.state); hud(); keepRun();
}

function won() {
  const stars = starsFor(run.ms), before = save.stars[run.n] || 0, gold = reward(stars, before);
  save.stars[run.n] = Math.max(stars, before); save.gold += gold; save.run = null; persist();
  play('win'); for (let i = 0; i < stars; i++) play('star', 0.3 + i * 0.18, [1, 1.12, 1.26][i]);
  play('gold', 0.95);
  const last = run.n === LEVELS.length, n = run.n;
  const secs = Math.floor(run.ms / 1000);
  card(last ? '모두 클리어!' : '스테이지 클리어', `<div class="result"><div class="stars" role="img" aria-label="별 ${stars}개">${starRow(stars)}</div><p class="big">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</p>
    ${stars < 3 ? `<p>${LEVELS[n - 1].time[0]}초 안에 깨면 별 3개예요.</p>` : '<p>모두 온천에 들어갔어요.</p>'}<div class="chips"><span class="chip" style="background:#08805a">+${gold} 골드</span></div></div>`,
    [last ? ['처음으로', () => show('home')] : ['다음 단계', () => begin(n + 1)], ['다시 하기', () => begin(n)]], () => show('home'));
  fireworks($('#sky'), 4 + stars, $('#card').getBoundingClientRect(), () => play('boom'));
}

function lost() {
  play('lose');
  const n = run.n, caught = run.state.reason === 'caught', can = run.undo && run.history.length;
  const art = theme.sprites(save.skin)[caught ? 'hunter' : 'hero'];
  const leave = () => { save.run = null; persist(); show('home'); };
  card(caught ? '잡혔어요!' : '알람이 울렸어요!', `<div class="cell"><div class="art">${art}</div><p>${caught ? theme.text.caught : '숫자가 0이 되기 전에 내보내야 해요.'}</p></div>`,
    can ? [[`한 수 되돌리기 (${run.undo}번 남음)`, undo], ['처음부터', () => begin(n)]] : [['처음부터', () => begin(n)], ['홈으로', leave]], leave);
}

const soundRow = `<div class="cell switches">${[['music', '배경음악'], ['sound', '효과음']].map(([k, name]) => `<button data-switch="${k}" class="line" role="switch">${name}<span class="toggle"></span></button>`).join('')}</div>`;
function bindSound() {
  $$('[data-switch]').forEach(b => {
    const k = b.dataset.switch, draw = () => b.setAttribute('aria-checked', save[k]);
    b.onclick = () => { save[k] = !save[k]; persist(); draw(); music(); play('tick'); };
    draw();
  });
}

function paused() {
  const n = run.n;
  card('잠시 멈춤', soundRow, [['계속하기'], ['처음부터', () => begin(n)], ['홈으로', () => { keepRun(); show('home'); }]], () => {});
  bindSound();
}

function settings() {
  card('설정', soundRow, [['기록 지우기', () => card('기록 지우기', '<div class="cell"><h3>모두 지울까요?</h3><p>별, 골드, 아이템, 머리 장식이 처음으로 돌아가요.</p></div>',
    [['그대로 두기', null, ''], ['모두 지우기', async () => { resetSave(); await view.loadSkin(save.skin); show('home'); }, 'red']], () => {}), '']], () => {});
  $('#card-body').insertAdjacentHTML('beforeend', '<p style="margin-top:12px">진행 상황은 이 브라우저에만 저장돼요.</p>');
  bindSound();
}

/* ---------- 연결 ---------- */
$('#board').addEventListener('pointerdown', onBoard);
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) useTool(b.dataset.tool); });
$('#pause').onclick = () => { if (!cardOpen() && run.state.status === 'play') { play('tick'); paused(); } };
$('#open-settings').onclick = () => { play('tick'); settings(); };
$('#open-stages').onclick = () => { play('tick'); show('stages'); };
$('#open-shop').onclick = $('#gold').onclick = () => { play('tick'); show('shop'); };
$$('[data-go]').forEach(b => { b.onclick = () => { play('tick'); show(b.dataset.go); }; });
$('#play').onclick = () => { play('tick'); const r = save.run; if (r) resume(); else begin(unlocked(LEVELS.length)); };
$('#stage-list').addEventListener('click', e => {
  const b = e.target.closest('[data-n]'); if (!b) return;
  play('tick'); if (save.run?.n === +b.dataset.n) resume(); else begin(+b.dataset.n);
});
$('#shop').addEventListener('click', async e => {
  const b = e.target.closest('[data-item],[data-skin]'); if (!b || b.disabled) return;
  const { item, skin } = b.dataset, bought = item || !save.skins.includes(skin);
  if (item) { save.gold -= PRICE[item]; save.items[item]++; }
  if (skin) {
    if (!save.skins.includes(skin)) { save.gold -= SKINS.find(s => s.id === skin).price; save.skins.push(skin); }
    save.skin = skin; await view.loadSkin(skin);
  }
  play(bought ? 'buy' : 'wear'); persist(); show('shop');
});

function resume() {
  begin(save.run.n, save.run);
  if (run.state.status === 'lost') lost();
}

// 시간은 첫 탭부터, 카드가 열려 있거나 화면을 떠난 동안은 멈춘다
let last = performance.now();
setInterval(() => {
  const now = performance.now(), d = now - last; last = now;
  if (screen !== 'game' || !run || cardOpen() || document.hidden || run.state.status !== 'play' || !run.state.moves) return;
  run.ms += Math.min(d, 500); drawHud();
}, 200);
addEventListener('pagehide', () => { if (run && screen === 'game') keepRun(); });

async function boot(d = {}) {
  if (d.save) restore(d.save);
  await view.loadSkin(save.skin);
  if (d.playing && save.run) resume(); else show('home');
  loadSounds();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => { if (run && screen === 'game') keepRun(); return { save, playing: screen === 'game' }; });
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
