const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d", { alpha: false });
const W = 320,
  H = 180,
  T = 16,
  images = {},
  prints = new Map(),
  events = new EventTarget();
const PI = Math.PI,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dir = (x, y) => {
  let n = Math.hypot(x, y) || 1;
  return { x: x / n, y: y / n };
};
const point = (x, y) => ({ x, y }),
  round = (p) => point(Math.round(p.x), Math.round(p.y));
const position = (p) => [Math.round(p.x), Math.round(p.y)];
const saveKey = "bo-crowman.chapter-one.1",
  prefKey = "bo-crowman.prefs.1";
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
let prefs = {
  music: 50,
  effects: 75,
  assistance: false,
  flashSafe: false,
  slow: false,
  trail: true,
  ...read(prefKey)
};
let saved = read(saveKey),
  p,
  m,
  guards = [],
  companion,
  t = 0,
  cam = { x: 0, y: 0 },
  walk = [],
  menu,
  aim,
  go,
  toast,
  focus,
  flight,
  printCard;
let keys = new Set(),
  mouse = { x: -10, y: -10 },
  buttons = [],
  debug = false,
  tick = 0,
  route = [],
  log = [],
  ring,
  shake = 0;
const TUNE = (key) => p?.boost?.[key] ?? DB.tuning[key];
const isHome = () => m?.id === "nest_loft",
  inSpot = () => m?.spot !== "hubs";
const seen = (id) => p.photos.some((a) => a.id === id),
  unspent = () => p.photos.filter((a) => a.issue == null);
const marker = (id) => [...m.markers, ...m.connections].find((o) => o.id === id);
const flag = (id) => !!p.flags[id];
function event(type, details = "") {
  let entry = [+t.toFixed(2), m?.id, type, details];
  log.push(entry);
  if (log.length > 250) log.shift();
  events.dispatchEvent(new CustomEvent(type, { detail: details }));
}
function newGame() {
  const v = DB.tuning;
  p = {
    version: 1,
    x: 18,
    y: 24,
    face: point(0, -1),
    flags: {},
    boost: {},
    faces: {},
    items: {},
    sold: [],
    notes: [],
    choices: [],
    photos: [],
    issues: [],
    gear: [],
    snacks: v["inventory.start_snacks"],
    pebbles: v["inventory.start_pebbles"],
    marks: v["inventory.start_marks"],
    film: v["film.shots_per_outing"],
    nerve: v["nerve.start"],
    stamina: v["stamina.max"],
    cred: 0,
    hoard: 0,
    sneak: false,
    torch: false,
    checkpoint: null,
    entry: null,
    tin: 0,
    post: [],
    played: 0
  };
  prints.clear();
  log = [];
  menu = null;
  enter("hotel.lobby", 18, 24);
  talk(
    "mags",
    "One night left at the Gilded Perch. By morning it'll be a hole in the skyline. What do we take?",
    [
      [
        "♥  Pictures. That's all.",
        () => intro("Good. And if I get in the way, get my good side.")
      ],
      ["~  The piano, if it'll fit.", () => intro("I'll hold the gate. You do the lifting.")],
      [
        "■  Nothing we can't put back.",
        () => intro("That's the Code. Leave the place as you found it.")
      ]
    ],
    1
  );
}
function intro(line) {
  talk(
    "mags",
    line + " Head up through the gap in the gate. Use W or the arrows. I'll be right behind you."
  );
}
function save() {
  if (!p) return;
  let state = { ...p, room: m.id, guardState: guards, clock: tick };
  if (flight) {
    state.x = flight.from.x;
    state.y = flight.from.y;
  }
  if (write(saveKey, state)) {
    saved = read(saveKey);
    return true;
  }
  message("Storage full • save unavailable", 6);
  return false;
}
function resume() {
  p = structuredClone(saved);
  const snapshot = p.guardState;
  delete p.guardState;
  menu = null;
  enter(p.room, p.x, p.y, true);
  guards = snapshot || guards;
  tick = p.clock || 0;
  if (p.finished) message("The Nest • Rest to replay the ending");
  else message("Film loaded • " + rooms[m.id]);
}
function message(text, time = 3) {
  toast = { text, end: t + time };
}
function damage(n) {
  p.nerve = Math.max(inSpot() ? 0 : 1, p.nerve - n);
  if (p.nerve <= 0) {
    if (flag("demo") && m.spot === "hotel") {
      p.nerve = 1;
      return;
    }
    bail(false);
    return true;
  }
}
function heal(n) {
  p.nerve = Math.min(TUNE("nerve.max"), p.nerve + n);
}
function charge(n) {
  p.stamina = Math.max(0, p.stamina - n);
  p.recharge = TUNE("stamina.regen_delay");
}
function restock() {
  p.nerve = TUNE("nerve.max");
  p.stamina = TUNE("stamina.max");
  p.film = Math.max(p.film, TUNE("film.shots_per_outing"));
  p.pebbles = TUNE("inventory.pebble_cap");
}
function snapSaved() {
  return { place: m.id, x: p.x, y: p.y, items: Object.keys(p.items) };
}
function bail(caught) {
  const spot = m.spot,
    start = (caught ? p.entry : p.checkpoint) || p.entry;
  if (!start || !inSpot()) return;
  let count = 0;
  if (spot !== "hotel" || !caught) {
    for (const [id, choice] of Object.entries(p.items)) {
      if (choice !== "take" || start.items.includes(id) || p.sold.includes(id)) continue;
      p.cred -= p.changes?.[id] || 0;
      p.hoard -= +items[id].hoard_on_take;
      delete p.items[id];
      count++;
    }
  }
  p.nerve = TUNE("nerve.rest.restore_to");
  p.sneak = false;
  menu = null;
  event(caught ? "Thrown out" : "Bail", count);
  if (caught && spot === "hotel") enter("hotel.ballroom", 8, 9);
  else if (caught) enter("tannery_lane", 16, 6);
  else enter(start.place, start.x, start.y);
  message(
    caught && spot === "hotel"
      ? "Mags • Try the left wall, featherfoot."
      : "Caught your breath • photos kept" + (count ? " • items returned" : ""),
    4
  );
}
function enter(id, x, y, loading = false) {
  const was = m?.spot;
  m = maps[id];
  p.room = id;
  p.x = x;
  p.y = y;
  if (!loading) {
    p.face = point(0, -1);
    p.hidden = false;
    p.dark = 0;
    p.cool = 0;
    p.torch = false;
  }
  companion = m.spot === "hotel" && !flag("demo") ? { x: x + 1.8, y, face: point(-1, 0) } : null;
  tick = 0;
  guards = makeGuards();
  walk = [];
  flight = null;
  go = null;
  aim = null;
  toast = null;
  printCard = null;
  focus = null;
  shake = 0;
  ring = null;
  route = [];
  p.moving = false;
  refreshRoute(true);
  cameraFollow(1, true);
  paintMap();
  if (loading) return;
  if (flag("radio") && guards.some((a) => a.opponent === "opp.nightwatch")) {
    const guard = guards.find((a) => a.opponent === "opp.nightwatch");
    guard.alert = 100;
    guard.target = point(x, y);
    guard.blind = 0;
    p.flags.radio = false;
  }
  if (inSpot() && (was !== m.spot || !p.entry || p.entry.place.split(".")[0] !== m.spot)) {
    p.checkpoint = p.entry = snapSaved();
  }
  if (id === "nest_loft") {
    p.sneak = false;
    restock();
  }
  if (id === "tannery_lane" && was === "tannery" && seen(tDoor)) p.flags.returned = true;
  event("Enter", id);
  if (!flag(id) && firstLines[id]) {
    const [who, line, pose] = firstLines[id];
    const greet = () => talk(who, line, null, pose);
    if (id === "hotel.ballroom")
      card("scene_ballroom_reveal", "THE BALLROOM", "Rain through a broken skylight.", greet);
    else greet();
  }
  p.flags[id] = true;
  save();
}
const sound = { music: new Audio(DB.music) };
sound.music.loop = true;
function startSound() {
  if (!sound.ctx) {
    let C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    sound.ctx = new C();
  }
  if (sound.ctx.state === "suspended") sound.ctx.resume().catch(() => {});
  if (prefs.music > 0 && sound.music.paused) {
    sound.music.volume = prefs.music / 240;
    sound.music.play().catch(() => {});
  }
}
function fx(tag) {
  const a = sound.ctx;
  if (!a || !prefs.effects) return;
  function pulse(delay, hz, end, dur, vol, noise = false) {
    let o;
    if (noise) {
      const buf = a.createBuffer(1, Math.round(a.sampleRate * dur), a.sampleRate);
      let data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      o = a.createBufferSource();
      o.buffer = buf;
    } else o = a.createOscillator();
    const at = a.currentTime + delay,
      v = a.createGain(),
      b = a.createBiquadFilter();
    let f = noise ? b.frequency : o.frequency;
    f.setValueAtTime(hz, at);
    f.exponentialRampToValueAtTime(end, at + dur);
    v.gain.setValueAtTime(0.0001, at);
    v.gain.linearRampToValueAtTime((vol * prefs.effects) / 100, at + 0.005);
    v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(b);
    b.connect(v);
    v.connect(a.destination);
    o.start(at);
    o.stop(at + dur + 0.01);
  }
  switch (tag) {
    case "Photo":
      pulse(0, 7500, 200, 0.08, 0.65, true);
      pulse(0.08, 3100, 500, 0.09, 0.38, true);
      pulse(0.18, 550, 130, 0.25, 0.06);
      break;
    case "step":
      pulse(0, p.sneak ? 320 : 1700, 140, 0.12, p.sneak ? 0.055 : p.sprint ? 0.38 : 0.18, true);
      break;
    case "Caw":
      pulse(0, 2200, 300, 0.45, 0.3, true);
      pulse(0, 640, 210, 0.43, 0.11);
      break;
    case "noise":
      pulse(0, 5400, 300, 0.18, 0.34, true);
      break;
    case "Alert":
      pulse(0, 230, 880, 0.22, 0.11);
      break;
    case "Spotted":
      pulse(0, 440, 1060, 0.37, 0.2);
      pulse(0.1, 240, 780, 0.42, 0.08);
      break;
    case "demolition":
      for (let i = 0; i < 8; i++) pulse(i * 0.19, 360, 60, 0.9, 0.7, true);
      break;
    case "publish":
      pulse(0, 3600, 220, 0.17, 0.43, true);
      pulse(0.18, 7200, 360, 0.12, 0.52, true);
      break;
    case "knock":
      for (let i = 0; i < 3; i++) pulse(i * 0.27, 170, 58, 0.27, 0.38);
      break;
    default:
      pulse(0, 530, 220, 0.06, 0.075);
  }
}
for (const type of ["Photo", "Alert", "Spotted", "Caw", "publish", "demolition"])
  events.addEventListener(type, () => fx(type));
