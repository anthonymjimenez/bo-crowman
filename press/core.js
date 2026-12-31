// All coordinates are in a 1280 x 720 frame. The backing store runs at print resolution.
const screenCanvas = document.querySelector('canvas'),
  W = 1280,
  H = 720;
let c = screenCanvas.getContext('2d', { alpha: false });
c.scale(1.5, 1.5);
const cream = '#f4e9ce',
  paper = '#fff6e1',
  ink = '#21192a',
  yellow = '#ffda57',
  red = '#e14132',
  blue = '#26419a',
  green = '#28726c',
  serif = 'Georgia,serif',
  hand = '"Chalkboard SE","Comic Sans MS","Trebuchet MS",sans-serif',
  sans = '"Trebuchet MS",Arial,sans-serif';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  lerp = (a, b, t) => a + (b - a) * t,
  loop = (n, b) => ((n % b) + b) % b;
const days = ['Thursday', 'Friday', 'Saturday', 'Sunday'],
  records = Object.keys(bank.songs),
  cache = new Map();
let now = 0,
  dt = 0,
  buttons = [],
  keyDown = {},
  pointer = null,
  toast = '',
  until = 0,
  stamp = 0,
  flash = 0,
  touch = false,
  modal = [],
  selection = 0;
const topMenu = () => modal.at(-1),
  drawText = (s) => (document.getElementById('voice').textContent = s);
function pic(k) {
  if (!k) return null;
  if (!bank.pics[k]) throw Error('Missing image ' + k);
  let a = cache.get(k);
  if (!a) {
    a = new Image();
    a.src = bank.pics[k];
    cache.set(k, a);
  }
  a.last = now;
  a.lastFrame = frame;
  return a.complete && a.naturalWidth ? a : null;
}
function art(k, x = 0, y = 0, w = W, h = H) {
  let a = pic(k);
  if (a) c.drawImage(a, x, y, w, h);
}
function crop(k, sx, sy, sw, sh, x, y, w, h) {
  let a = pic(k);
  if (a) c.drawImage(a, sx * 1.5, sy * 1.5, sw * 1.5, sh * 1.5, x, y, w, h);
}
function rect(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function round(x, y, w, h, r, col) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
}
function oval(x, y, w, h, col) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
}
function line(x, y, x2, y2, col, width = 2) {
  c.strokeStyle = col;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
}
function clip(x, y, w, h, fn, r = 0) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  fn();
  c.restore();
}
function fade(a, fn) {
  if (a > 0) {
    c.save();
    c.globalAlpha *= Math.min(1, a);
    fn();
    c.restore();
  }
}
function turn(x, y, a, fn) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  fn();
  c.restore();
}
function shade(y = 360, end = '#0e0815fa', start = '#0e081500') {
  let gr = c.createLinearGradient(0, y, 0, H - 25);
  gr.addColorStop(0, start);
  gr.addColorStop(1, end);
  rect(0, y, W, H - y, gr);
}
function font(sz, f = serif, b = '') {
  c.font = b + ' ' + sz + 'px ' + f;
}
function txt(s, x, y, sz = 24, col = paper, align = 'left', f = serif, b = '', max = W) {
  font(sz, f, b);
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = col;
  c.fillText(s, x, y, max);
}
function pen(s, x, y, sz = 30, col = blue, align = 'left', max = W) {
  txt(s, x, y, sz, col, align, hand, 'bold italic', max);
}
function width(s, sz = 22, f = sans) {
  font(sz, f, 'bold');
  return c.measureText(s).width;
}
function wrap(s, w, sz, f = serif, b = '') {
  font(sz, f, b);
  let lines = [],
    cur = '';
  for (let word of s.split(' ')) {
    if (c.measureText(cur + ' ' + word).width > w && cur) {
      lines.push(cur);
      cur = '';
    }
    cur += (cur ? ' ' : '') + word;
  }
  return lines.concat(cur);
}
function circle(x, y, w, h, clr = red) {
  c.save();
  c.strokeStyle = clr;
  c.lineWidth = 4.3;
  c.beginPath();
  c.ellipse(x, y, w, h, -0.055, -0.22, 6.45);
  c.stroke();
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(x + 1, y + 2, w + 2, h * 0.95, -0.02, 2.3, 5.5);
  c.stroke();
  c.restore();
}
function panel(x, y, w, h, color = cream) {
  rect(x + 5, y + 8, w, h, '#120e175e');
  rect(x, y, w, h, color);
}
function button(x, y, w, h, fn) {
  buttons.push({ x, y, w, h, fn });
}
function tag(s, x, y, fn, col = ink, bg = cream, sz = 21) {
  const w = width(s, sz) + 30;
  round(x - w / 2, y - 21, w, 42, 5, bg);
  txt(s, x, y + 1, sz, col, 'center', sans, 'bold');
  if (fn) button(x - w / 2 - 4, y - 25, w + 8, 50, fn);
}
function hints(...pairs) {
  let x = 1250;
  for (let pair of pairs.reverse()) {
    if (!pair) continue;
    let [key, label, action] = pair,
      w = width(key, 16) + width(label, 17) + 49;
    x -= w;
    round(x, 658, w, 44, 8, '#110c1de8');
    let kw = width(key, 16) + 17;
    round(x + 8, 666, kw, 28, 4, cream);
    txt(key, x + 8 + kw / 2, 681, 16, ink, 'center', sans, 'bold');
    txt(label, x + kw + 17, 681, 17, paper, 'left', sans, 'bold');
    button(x, 653, w, 60, () => (typeof action === 'function' ? action() : press(action || key)));
    x -= 7;
  }
}
function note(s, t = 2) {
  toast = s;
  until = now + t;
  drawText(s);
}
function label(k) {
  return bank.script[k]?.[1] || '';
}
const prefix = 'bo.crowman.whole.city.7.',
  session = {};
let stored = true;
function get(k) {
  if (PREVIEW) return session[k];
  try {
    return JSON.parse(localStorage.getItem(prefix + k)) ?? session[k];
  } catch {
    return session[k];
  }
}
function put(k, value) {
  session[k] = structuredClone(value);
  if (PREVIEW) return;
  try {
    localStorage.setItem(prefix + k, JSON.stringify(value));
  } catch {
    stored = false;
  }
}
const opts = {
  size: 1,
  speed: 1,
  music: 2,
  sound: 2,
  rain: 2,
  flashes: 0,
  shake: 0,
  toggle: 0,
  keys: {},
  ...get('options'),
};
function recent() {
  return [1, 2, 3]
    .map((i) => get(i))
    .filter(Boolean)
    .sort((a, b) => b.time - a.time)[0];
}
let g = null,
  game = false,
  channel = {},
  musicName = '',
  sfxAt = 0;
function volume(bus) {
  return [0, 0.36, 0.73, 1][opts[bus]];
}
function stop(bus, fast = false) {
  const a = channel[bus];
  if (!a) return;
  delete channel[bus];
  if (fast) a.pause();
  else {
    let v = a.volume,
      i = 0,
      f = setInterval(() => {
        a.volume = v * (1 - ++i / 12);
        if (i === 12) {
          a.pause();
          clearInterval(f);
        }
      }, 28);
  }
}
function play(src, v, bus, repeat = false, which = 'sound') {
  if (!src) return;
  const a = new Audio(src);
  a.loop = repeat;
  a.volume = v * volume(which);
  a.bus = which;
  a.level = v;
  a.play().catch(() => {});
  if (bus) {
    stop(bus);
    channel[bus] = a;
  }
}
function sound(k, v = 0.4) {
  if (!k) return;
  let id = 'SFX_' + k + '_01';
  play(bank.clips[id] || bank.clips[k], v);
}
function song(k) {
  musicName = k || '';
  if (k) play(bank.songs[k], 0.46, 'record', false, 'music');
  else stop('record');
}
let air = '';
function ambience(k = '') {
  if (air === k) return;
  air = k;
  stop('air');
  if (k) play(bank.clips['AMB_' + k + '_loop'], 0.27, 'air', true, /rain|row/.test(k) ? 'rain' : 'sound');
}
function adjust() {
  for (let a of Object.values(channel)) a.volume = volume(a.bus) * a.level;
  put('options', opts);
}
function fresh(slot) {
  return {
    slot,
    day: 0,
    flags: {},
    money: 80,
    due: 80,
    pocket: 0,
    job: 0,
    loc: 'row',
    x: 1000,
    facing: -1,
    shots: [],
    shown: {},
    layout: [],
    sold: 0,
    film: 24,
    q: [],
    bg: '',
    time: 0,
  };
}
function save(show = false) {
  if (!game) return;
  g.time = Date.now();
  put(g.slot, g);
  if (show) stamp = now + 1.6;
}
function enterGame(state) {
  g = structuredClone(state);
  game = true;
  modal = [];
  resetInput();
  selection = 0;
  stop('record', true);
  musicName = '';
  if (!g.q.length) resumeWorld();
  else prepare();
}
function push(type, values = {}) {
  modal.push({ type, i: 0, ...values });
  resetInput();
}
function pop() {
  modal.pop();
  resetInput();
}
function title() {
  save();
  game = false;
  modal = [];
  g = recent() || fresh(1);
  song();
  ambience();
  push('title');
  until = stamp = 0;
}
const q = () => g.q[0],
  f = () => g.flags,
  has = (id) => g.shots.some((p) => p.id === id);
const cmd = (type, stuff = {}) => ({ type, ...stuff }),
  bg = (key) => cmd('bg', { key }),
  fx = (id, value = true) => cmd('set', { id, value }),
  call = (id, ...args) => cmd('call', { id, args }),
  cue = (id, v) => cmd('sound', { id, v }),
  music = (id) => cmd('song', { id }),
  still = (key, action = '', effect = '', time = 0) => cmd('still', { key, action, effect, time }),
  hold = (action, effect = '', time = 1.2, end = '') => cmd('hold', { action, effect, time, end }),
  ask = (...options) => cmd('answer', { options }),
  opt = (label, ...go) => [label, ...go],
  move = (loc, x, facing = 1) => cmd('move', { loc, x, facing }),
  span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i),
  share = (who, required = false, filter = '') => cmd('share', { who, required, filter }),
  camera = (id, required = false) => cmd('camera', { id, required });
let began = 0,
  progress = 0,
  pressed = false,
  latch = false,
  aim = {},
  shownText = '',
  letterTime = 0,
  clicks = 0;
function resetInput() {
  keyDown = {};
  pointer = null;
  pressed = latch = false;
  target = null;
  moving = 0;
}
function add(...things) {
  g.q.unshift(...things.flat(Infinity).filter((x) => x !== false && x != null));
}
function run(...things) {
  add(...things);
  prepare();
}
function next(...things) {
  g.q.shift();
  run(...things);
}
function prepare() {
  resetInput();
  selection = 0;
  began = now;
  progress = clicks = 0;
  shownText = '';
  while (q()) {
    let a = g.q.shift();
    if (typeof a !== 'object') {
      if (!bank.script[a]) throw Error('Missing line ' + a);
      a = cmd('talk', { id: a });
    }
    switch (a.type) {
      case 'bg':
        g.bg = a.key;
        break;
      case 'set':
        f()[a.id] = a.value;
        break;
      case 'sound':
        sound(a.id, a.v);
        break;
      case 'song':
        song(a.id);
        break;
      case 'move':
        Object.assign(g, { loc: a.loc, x: a.x, depth: 0, facing: a.facing, bg: '' });
        stamp = now + 1.35;
        break;
      case 'call':
        actions[a.id](...a.args);
        break;
      default:
        g.q.unshift(a);
        if (a.key) g.bg = a.key;
        if (g.bg) pic(oldScenes[g.bg] ? 'city/' + oldScenes[g.bg] : g.bg);
        if (a.type === 'talk') {
          shownText = label(a.id);
          letterTime = now;
          drawText(bank.script[a.id].slice(0, 2).join(' '));
        } else drawText(a.action || a.type);
        if (a.type === 'camera') startCamera(a);
        if (a.type === 'share') {
          selection = Math.max(
            0,
            printsFor(a).findIndex((p) => (a.chosen ? p.uid === a.chosen : !seen(a.who, p))),
          );
        }
        if (a.type === 'hold' || a.type === 'still') startAction(a);
        if (a.type === 'layout') selection = emptySlot();
        if (a.type === 'answer') selection = a.initial || 0;
        const nextArt = g.q.slice(1).find((x) => x?.key);
        if (nextArt) pic(oldScenes[nextArt.key] ? 'city/' + oldScenes[nextArt.key] : nextArt.key);
        sceneSound();
        save();
        return;
    }
  }
  g.bg = '';
  resumeWorld();
  save();
}
function sceneSound() {
  let k = g.bg;
  if (k === 't25') ambience('hotel_lobby');
  else if (['t26', 't30', 't32', 't37'].includes(k) || (!k && g.loc === 'hotel'))
    ambience('hotel_ballroom_rain');
  else if (k === 's03' || (!k && ['dye', 'mill'].includes(g.loc))) ambience('tannery_yard');
  else if (
    (!k && g.day === 0 && ['row', 'stroll'].includes(g.loc)) ||
    ['t02', 't03', 't04', 't08', 't21', 't22', 't23', 't24', 'u19', 'u20'].includes(k)
  )
    ambience('row_night');
  else if (k === 's08') ambience('hotel_upstairs_wind');
  else ambience();
}
function commitChoice(a) {
  let [, ...go] = a.options[selection];
  next(...go);
}
function newDay(day) {
  return cmd('day', { day, key: 'm0' + (day + 4) });
}
function seen(who, p) {
  return g.shown[who]?.includes(p.uid);
}
function remember(who, p) {
  (g.shown[who] ??= []).push(p.uid);
}
function printed(id) {
  return g.layout.some((u) => photo(u)?.id === id);
}
function soldTo(who) {
  return g.shown[who]?.some((u) => g.layout.includes(u));
}
