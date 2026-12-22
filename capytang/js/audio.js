// 배경음악과 효과음. 파일은 audio/ 폴더에 있고 출처와 라이선스는 audio/SOURCES.md에 적었다.
// 게임을 바로 할 수 있도록 화면이 뜬 뒤에 받아 온다. 휴대폰은 첫 탭 이후에만 소리를 낼 수 있다.
import { save } from './store.js';

// vol: 크기. wobble: 매번 조금씩 다르게 들리도록 빠르기를 흔드는 폭. duck: 배경음악을 낮춰 둘 시간(초)
const SOUNDS = {
  tick: { vol: 0.5 }, blocked: { vol: 0.6 }, slide: { vol: 0.5, wobble: 0.07 }, bump: { vol: 0.75, wobble: 0.06 }, splash: { vol: 0.8, wobble: 0.08 },
  crack: { vol: 0.8, wobble: 0.04 }, snore: { vol: 0.6 }, wake: { vol: 0.6 }, count: { vol: 0.45 }, alarm: { vol: 0.6 }, bite: { vol: 0.85 },
  balloon: { vol: 0.7 }, shuffle: { vol: 0.75 }, turn: { vol: 0.65 }, undo: { vol: 0.6 },
  buy: { vol: 0.7 }, wear: { vol: 0.6 }, star: { vol: 0.5 }, gold: { vol: 0.55 }, boom: { vol: 0.45, wobble: 0.14 },
  win: { vol: 0.75, duck: 3.6 }, lose: { vol: 0.7, duck: 3.4 },
};
// 음악 파일은 앞뒤에 0.2초씩 이어지는 부분을 덧붙여 두었다. 그 안쪽의 loop초만 반복하므로 이음매가 없다.
const MUSIC = { home: { loop: 160, vol: 0.55 }, game: { loop: 128, vol: 0.45 } };
const EDGE = 0.1, FADE = 0.7;

let ctx, fx, band, scene = 'home', now = null, turn = 0;
const files = {}, buffers = {};

const get = name => files[name] ||= fetch(`audio/${name}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { delete files[name]; return null; });
// 탭을 기다리지 않고 미리 풀어 둔다
const decode = data => new Promise((ok, no) => { new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100).decodeAudioData(data, ok, no)?.catch?.(no); });
// mp3 앞에 붙는 짧은 무음을 건너뛰어 탭과 소리가 어긋나지 않게 한다
function onset(b) { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.004) i++; return i < d.length ? Math.max(0, i / b.sampleRate - 0.002) : 0; }

export async function loadSounds() {
  await Promise.all(Object.keys(SOUNDS).map(async name => {
    try { const b = await decode(await get(name)); buffers[name] = { b, from: onset(b) }; } catch { /* 이 소리만 빠진다 */ }
    delete files[name];
  }));
  if (save.music) get(`bgm-${scene}`);
}

// at: 몇 초 뒤에 낼지. rate: 빠르기(높낮이도 함께 바뀐다)
export function play(name, at = 0, rate = 1) {
  const s = SOUNDS[name], got = buffers[name];
  if (!save.sound || !got || !ctx || document.hidden) return;
  const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + at;
  src.buffer = got.b; src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * (s.wobble || 0)); g.gain.value = s.vol;
  src.connect(g).connect(fx); src.start(t, got.from);
  if (s.duck) { // 클리어, 실패 음악이 들리도록 배경음악을 잠시 낮춘다
    band.gain.cancelScheduledValues(t); band.gain.setTargetAtTime(0.1, t, 0.08); band.gain.setTargetAtTime(1, t + s.duck, 0.6);
  }
}

function stopMusic(fade = FADE) {
  if (!now) return;
  const { src, g } = now, t = ctx.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, fade / 4); src.stop(t + fade * 1.5);
  now = null;
}

// 화면과 스위치에 맞는 음악을 튼다. 여러 번 불러도 된다. name: 'home' | 'game'
export async function music(name = scene) {
  scene = name;
  if (!ctx) return;
  if (!save.music) { turn++; stopMusic(0.2); return; }
  if (now?.name === name) { turn++; return; }
  const mine = ++turn, data = await get(`bgm-${name}`);
  if (!data || mine !== turn) return;
  let b; try { b = await decode(data.slice(0)); } catch { return; }
  if (mine !== turn) return;
  stopMusic();
  const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
  src.buffer = b; src.loop = true; src.loopStart = EDGE; src.loopEnd = EDGE + MUSIC[name].loop;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(MUSIC[name].vol, t + FADE);
  src.connect(g).connect(band); src.start(t, EDGE);
  now = { name, src, g };
}

let asked = 0;
function wake() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    fx = ctx.createGain(); fx.connect(ctx.destination); band = ctx.createGain(); band.connect(ctx.destination);
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  // 음악을 못 받았으면 다음 탭에 다시 해 본다
  if (save.music && !now && performance.now() - asked > 5000) { asked = performance.now(); music(); }
}
// iOS는 손을 뗄 때만 소리를 허락하고, 전화가 오면 다시 멈춘다. 그래서 계속 듣는다.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
