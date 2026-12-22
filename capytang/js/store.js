// 저장. 지금은 이 브라우저에만 남는다. 계정 저장을 붙일 때는 read/write 두 함수만 바꾸면 된다.
import { OLD_SKINS } from './theme-capybara.js';
const KEY = 'capy-tang:v1', OLD_KEY = 'penguin-escape:v1';

const fresh = () => ({
  gold: 100,
  stars: {},            // { 스테이지 번호: 별 수 }
  items: { lift: 2, storm: 2, turn: 2 },
  skins: ['mandarin'], skin: 'mandarin',
  seen: {},             // 설명을 이미 본 요소
  sound: true, music: true,
  run: null,            // 진행 중이던 판
});

function read() {
  try {
    const now = JSON.parse(localStorage.getItem(KEY));
    if (now) return now;
    // 펭귄 버전의 기록을 이어받는다. 등장 동물이 바뀌었으니 설명은 다시 보여 준다.
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    return old && { ...old, seen: {}, skins: old.skins.map(s => OLD_SKINS[s] || s), skin: OLD_SKINS[old.skin] || old.skin };
  } catch { return null; }
}
function write(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 저장이 막힌 환경에서도 게임은 된다 */ }
}

export const save = Object.assign(fresh(), read());
export const persist = () => write(save);
export const restore = data => { Object.assign(save, data); };
export function resetSave() { Object.assign(save, fresh()); persist(); }

export const unlocked = total => {
  let n = 1;
  while (n < total && save.stars[n]) n++;
  return n;
};
export const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
