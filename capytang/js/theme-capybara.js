// 동물 테마. 다른 동물로 바꾸려면 같은 모양의 파일을 만들고 main.js의 import 한 줄만 바꾼다.
// 정지 그림(SVG 문자열)은 모두 "위를 보는" 자세이고, 폭 100 x 높이 100*len 좌표를 쓴다.

// 머리에 얹는 꾸미기. 한 장에 다섯 개가 같은 간격으로 놓여 있다. scale은 그림 한 칸을 게임판 몇 칸 크기로 그릴지
const TOPS = { src: 'img/tops.webp', size: 224, order: ['mandarin', 'towel', 'duck', 'flower', 'hat'], scale: { mandarin: 0.5, towel: 0.46, duck: 0.48, flower: 0.48, hat: 0.46 } };
const topOf = skin => Math.max(0, TOPS.order.indexOf(skin));

export const SKINS = [
  { id: 'mandarin', name: '귤', price: 0 },
  { id: 'towel', name: '줄무늬 수건', price: 200 },
  { id: 'duck', name: '고무 오리', price: 300 },
  { id: 'flower', name: '동백꽃', price: 500 },
  { id: 'hat', name: '밀짚모자', price: 800 },
];
// 펭귄 버전에서 저장한 꾸미기를 같은 값의 것으로 이어 준다
export const OLD_SKINS = { coral: 'mandarin', lemon: 'towel', mint: 'duck', berry: 'flower', cap: 'hat' };

// 동물 그림. 한 장에 여러 포즈가 같은 간격으로 놓여 있고, 몸의 중심이 각 칸의 가운데다.
// len은 차지하는 칸 수, unit은 게임판 한 칸에 해당하는 그림 픽셀 수, crown은 포즈마다 머리 장식을 얹을 높이(그림 픽셀)
// soft는 그림이 이미 움츠리고 늘어나 있을 때 코드의 움직임을 줄이는 비율이다. 없는 포즈는 idle로 대신하고, rest가 있으면 가만히 있을 때 그 포즈를 쓴다.
const CAPY = ['idle', 'ready', 'slide', 'bump'];
const OTTER = { src: 'img/otter.webp', len: 3, w: 720, h: 660, poses: ['asleep', 'idle', 'slide'], unit: 206, shadow: [0.42, 1.36] };
const photos = {
  hero: { src: 'img/capy-adult.webp', len: 2, w: 1493, h: 640, poses: CAPY, unit: 265, soft: 0.5, crown: { idle: 288, ready: 310, slide: 262, bump: 290 }, shadow: [0.43, 0.9] },
  baby: { src: 'img/capy-baby.webp', len: 1, w: 1200, h: 420, poses: CAPY, unit: 390, shadow: [0.33, 0.47] },
  // 이전 아기 그림: { src: 'art/capy-baby-old.png', len: 1, w: 1493, h: 640, poses: CAPY, unit: 470, soft: 0.5, shadow: [0.27, 0.47] }
  otter: OTTER,
  otterAsleep: { ...OTTER, rest: 'asleep' },
  pillar: { src: 'img/pot.webp', len: 1, w: 320, h: 320, poses: ['idle'], unit: 330 },
  hunter: { src: 'img/croc.webp', len: 2, w: 560, h: 640, poses: ['idle', 'bite'], unit: 293, shadow: [0.3, 0.92] },
};
// 화면(DOM)과 배경에 쓰는 정지 그림. 캔버스는 view.js가 원본에서 직접 잘라 쓴다.
function still(name, skin, pose = 'idle') {
  const p = photos[name], half = p.len * 50, k = 100 / p.unit, fw = p.w / p.poses.length, w = fw * k, h = p.h * k;
  const i = p.poses.indexOf(pose === 'idle' && p.rest || pose);
  const t = TOPS.scale[skin] * 100, n = TOPS.size;
  const top = p.crown ? `<svg x="${50 - t / 2}" y="${half + (p.crown[pose] - p.h / 2) * k - t / 2}" width="${t}" height="${t}" viewBox="${topOf(skin) * n} 0 ${n} ${n}"><image href="${TOPS.src}" width="${n * TOPS.order.length}" height="${n}"/></svg>` : '';
  return `<svg x="${50 - w / 2}" y="${half - h / 2}" width="${w}" height="${h}" viewBox="${fw * i} 0 ${fw} ${p.h}"><image href="${p.src}" width="${p.w}" height="${p.h}"/></svg>${top}`;
}
const portrait = (name, skin) => `<svg viewBox="-8 -4 116 ${photos[name].len * 100 + 8}" width="116" height="${photos[name].len * 100 + 8}">${still(name, skin)}</svg>`;

// 판: 비눗물로 미끄러운 편백나무 마루. g는 칸 단위가 아니라 픽셀 단위다.
// frame은 모서리를 고정하고 변만 길이 방향으로 늘린다. planks는 널빤지 열 장이고 한 줄에 한 장씩 비율대로 잘라 쓴다.
const art = { frame: 'img/board-frame.webp', planks: 'img/board-planks.webp', tops: TOPS.src, balloon: 'img/balloon.webp' };
const RIM = { size: 822, corner: 80, thick: 53 }; // 틀 그림의 크기, 모서리 조각, 두께(그림 픽셀)
const PLANK = { w: 681, h: 62, count: 10 };

function drawFloor(g, { w, h, cell: c, art }) {
  g.lineCap = 'round'; g.imageSmoothingQuality = 'high';
  const gap = c * 0.1, k = c * 0.3 / RIM.thick, out = gap + c * 0.3; // 칸과 틀 사이, 틀 그림의 배율, 칸에서 틀 바깥까지
  const X = -out, Y = -out, W = w * c + out * 2, H = h * c + out * 2;
  const box = (grow, dy, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(X - grow, Y - grow + dy, W + grow * 2, H + grow * 2, c * 0.3 + grow); g.fill(); };
  box(c * 0.09, c * 0.19, 'rgba(214,255,243,.32)'); box(0, c * 0.1, '#5f3117');

  g.save(); g.beginPath(); g.roundRect(-gap, -gap, w * c + gap * 2, h * c + gap * 2, c * 0.14); g.clip();
  g.fillStyle = '#f3dab1'; g.fillRect(-gap, -gap, w * c + gap * 2, h * c + gap * 2);
  const ph = PLANK.h, pw = (w * c + gap * 2) * ph / c; // 널빤지 한 장의 높이가 한 칸
  if (art.planks) for (let y = -1; y <= h; y++) g.drawImage(art.planks, 0, (y + PLANK.count) % PLANK.count * ph, pw, ph, -gap, y * c, w * c + gap * 2, c + 0.5);
  g.strokeStyle = 'rgba(122,66,28,.2)'; g.lineWidth = c * 0.14; g.beginPath(); g.roundRect(-gap, -gap, w * c + gap * 2, h * c + gap * 2, c * 0.14); g.stroke();
  g.restore();

  if (art.frame) {
    const s = RIM.size, q = RIM.corner, d = q * k, mid = s - q * 2, e = 0.5; // e: 조각 사이가 벌어져 보이지 않게 겹치는 폭
    const put = (sx, sy, sw, sh, x, y, dw, dh) => g.drawImage(art.frame, sx, sy, sw, sh, x, y, dw, dh);
    put(q, 0, mid, q, X + d - e, Y, W - d * 2 + e * 2, d); put(q, s - q, mid, q, X + d - e, Y + H - d, W - d * 2 + e * 2, d);
    put(0, q, q, mid, X, Y + d - e, d, H - d * 2 + e * 2); put(s - q, q, q, mid, X + W - d, Y + d - e, d, H - d * 2 + e * 2);
    for (const [i, x] of [X, X + W - d].entries()) for (const [n, y] of [Y, Y + H - d].entries()) put(i * (s - q), n * (s - q), q, q, x, y, d, d);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 2) { g.fillStyle = 'rgba(190,122,60,.13)'; g.beginPath(); g.roundRect((x + 0.04) * c, (y + 0.04) * c, c * 0.92, c * 0.92, c * 0.18); g.fill(); }
  // 비누 거품과 물기
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = c * 0.07;
  for (let i = 0; i < 5; i++) { const x = ((i * 0.37 + 0.08) % 1) * w * c, y = (0.14 + 0.82 * ((i * 0.61 + 0.2) % 1)) * h * c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * 0.45, y - c * 0.45); g.moveTo(x + c * 0.24, y + c * 0.02); g.lineTo(x + c * 0.44, y - c * 0.18); g.stroke(); }
}

export const theme = {
  id: 'capybara',
  title: '카피탕',
  spriteOf: p => p.kind === 'runner' ? (p.len === 1 ? 'baby' : 'hero') : p.kind === 'sleeper' ? (p.wake > 0 ? 'otterAsleep' : 'otter') : p.kind,
  // 화면에 끼워 넣는 정지 그림(SVG 문자열)
  sprites: skin => Object.fromEntries(Object.keys(photos).map(name => [name, portrait(name, skin)])),
  // 상점에서 머리 장식을 크게 보여 주는 얼굴 그림
  bust: skin => `<svg viewBox="-6 4 112 114" width="112" height="114">${still('hero', skin)}</svg>`,
  photos,
  tops: { ...TOPS, indexOf: topOf },
  art,
  drawFloor,
  shadow: 'rgba(110,58,20,.26)',
  bubbles: ['#ffffff', '#dff7f2', '#fff3da'],
  water: ['#e8fff6', '#a9e6d8', '#ffffff'],
  shards: ['#a9cfe0', '#3a6ea5', '#1c3a55'],
  // 새 요소가 처음 나오는 스테이지에서 한 번 보여 주는 설명
  intros: {
    chick: ['아기 카피바라', '한 칸만 차지해서 좁은 틈에 숨어 있어요. 움직이는 법은 어른과 같아요.'],
    pillar: ['금 간 항아리', '한 번 부딪히면 깨져요. 길을 내려면 누군가 먼저 부딪혀야 해요.'],
    sleeper: ['잠꾸러기 수달', '숫자만큼 다른 동물이 나가면 잠에서 깨요. 그때부터 움직일 수 있어요.'],
    alarm: ['알람 카피바라', '움직일 때마다 숫자가 줄어요. 0이 되기 전에 내보내세요.'],
    hunter: ['배고픈 악어', '빨간 칸에 멈춘 동물을 잡아요. 멈추지 않고 지나가는 건 괜찮아요.'],
  },
  text: {
    start: '카피바라를 탭하면 머리 방향으로 미끄러져요. 모두 온천에 보내 주세요.',
    caught: '악어 앞 빨간 칸에 멈추면 안 돼요.',
    storm: '소용돌이',
  },
};
