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
const fridaySample = Boolean(Number("@@FRIDAY@@"));
const saveKey = "bo-crowman.chapter-one.8",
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
  voices: true,
  music: 50,
  effects: 75,
  assistance: false,
  flashSafe: false,
  slow: false,
  trail: true,
  ...read(prefKey)
};
// Discard obsolete track preferences without changing volume.
if ("score" in prefs || "sneakMusic" in prefs) {
  delete prefs.sneakMusic;
  delete prefs.score;
  write(prefKey, prefs);
}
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
function newGame(preview = false) {
  sound.scene = null;
  prepareChapterArt();
  const v = DB.tuning;
  p = {
    version: 8,
    shown: {},
    pages: [],
    fund: 80,
    day: 0,
    preview,
    stage: "stall",
    train: 0,
    walls: [],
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
    marks: 4,
    film: 5,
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
  preparePlates();
  prints.clear();
  log = [];
  menu = null;
  if (preview) {
    Object.assign(p, { stage: "hotel", marks: 12, flags: { camera: true } });
    enter("hotel.ballroom", 24, 20);
    return;
  }
  enter("rookery_row", 33, 16);
  chapter("Thursday", "Marrowgate   •   Three parcels left", script("intro.tea"), () => {
    sceneMusic("deliveries");
    message("Arrows to walk • E delivers • Any order");
  });
}
function save() {
  if (!p || p.preview) return false;
  let state = { ...p, room: m.id, guardState: guards, clock: tick };
  delete state.flash;
  delete state.cameraDown;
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
  sound.scene = null;
  p = structuredClone(saved);
  preparePlates();
  recoverPrint();
  const snapshot = p.guardState;
  delete p.guardState;
  menu = null;
  enter(p.room, p.x, p.y, true);
  guards = snapshot || guards;
  tick = p.clock || 0;
  if (p.pendingPose) return takeThursday();
  if (p.stage === "march") return memoryScene(p.memoryIndex);
  if (p.stage === "clockTalk") return clockTalk();
  if (p.stage === "dawn") return atDawn();
  if (p.stage === "sales") return meeting();
  if (p.stage === "count") return rentDay();
  if (p.stage === "portrait") return lastPortrait();
  if (p.pendingArrival) return ashArrival(p.pendingArrival);
  if (p.openingScene) return openingScene(p.openingScene);
  if (p.finished) finale();
  else if (p.stage === "twelve") startMatch("frame12");
  else if (p.stage === "dates") officeLens();
  else if (p.stage === "roll") recoverRoll();
  else if (p.stage === "vats") startMatch("tannery_01");
  else if (p.stage === "align") startMatch("hotel_01");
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
function snapSaved() {
  return { place: m.id, x: p.x, y: p.y, items: Object.keys(p.items) };
}
function bail(caught) {
  p.nerve = 80;
  p.sneak = false;
  menu = null;
  const at = p.checkpoint || p.entry;
  if (at) enter(at.place, at.x, at.y, true);
  message(caught ? "Lost them • Film safe" : "A moment to breathe • Prints kept");
}
let enteredRoom = -1;
function enter(id, x, y, loading = false) {
  enteredRoom = !loading && m && m.id !== id ? t : -1;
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
  companion =
    (m.spot === "hotel" && !flag("demo")) ||
    (street() && !p.day && (p.stage === "west" || p.pendingPose))
      ? { x: x + 1.8, y, face: point(-1, 0) }
      : null;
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
  p.sprint = false;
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
  if (m.spot === "ashcombe") {
    p.checkpoint = snapSaved();
    if (flag("returnTrip")) p.nerve = Math.max(p.nerve, 55);
  }
  if (id === "nest_loft") {
    p.sneak = false;
    p.nerve = 100;
    p.stamina = TUNE("stamina.max");
    p.pebbles = TUNE("inventory.pebble_cap");
  }
  if (id === "tannery_lane" && was === "tannery" && dated()) p.flags.returned = true;
  event("Enter", id);
  const first = !flag(id);
  p.flags[id] = true;
  if (first && ["mags_flat", "hotel.lobby", "hotel.ballroom"].includes(id)) p.openingScene = id;
  if (first && (id === "ashcombe.grounds" || id === "ashcombe.tower")) p.pendingArrival = id;
  save();
  if (first) arrival(id);
}
const names = {
  chief: "Chief",
  customer: "Customer",
  worker: "Worker",
  kit: "Kit",
  len: "Len",
  officer: "Officer",
  surveyor: "Surveyor",
  bo: "Bo",
  mags: "Mags",
  ma: "Ma",
  stall: "Umbrella seller",
  pell: "Mrs Pell",
  nightwatch: "Night Watch",
  pip: "Pip",
  sleepydog: "The porter",
  tomas: "Tomas",
  dee: "Dee",
  ratmum: "Mum",
  contractor: "Contractor",
  clipboard: "Site office",
  courier: "Jay"
};
const script = (id) =>
  DB.script[id][1]
    .replace("{gap}", () => String(Math.max(0, 120 - p.marks)))
    .replace("{print}", () => caption[p.clubPrint] || "the hotel");
function say(ids, next = () => {}) {
  const list = Array.isArray(ids) ? ids.slice() : ids.trim().split(/\s+/).filter(Boolean);
  function step() {
    if (!list.length) {
      next();
      return;
    }
    const id = list.shift();
    if (id === "face.bite") sound.scene = null;
    if (id === "pawn.pair") sceneMusic("reflection");
    if (id === "order.read") sceneMusic("orders");
    const [who, , pose] = DB.script[id],
      line = script(id);
    if (who === "thought")
      return show({
        kind: "thought",
        line,
        back: step,
        id,
        beforeGift: id === "op.risk" || id === "think.handoff"
      });
    if (who === "card") return chapter("", line, "", step);
    talk(who, line, null, pose || 0, step);
    menu.id = id;
    menu.beforeGift = id.startsWith("op.04.") || id === "op.05.give";
  }
  step();
}
function reply(id, question, next) {
  const [who, line] = DB.script[question];
  talk(
    who,
    line,
    [1, 2, 3].map((i) => [
      script(id + ".c" + i),
      () => {
        p.choices.push(id + ".c" + i);
        say(id + ".r" + i, next);
      }
    ]),
    DB.script[question][2] || 1
  );
  menu.id = question;
}
function done(stage, tip) {
  if (stage) p.stage = stage;
  refreshRoute(true);
  save();
  if (tip) message(tip);
}
function chapter(title, line, sub, back) {
  show({ kind: "chapter", title, line, sub, back });
}
function still(pic, line, back) {
  show({ kind: "still", pic, line, back });
}
// Script numbers refer to the submitted four-day manuscript. Keep the original
// lines for small discoveries and the existing interactive sequences.
const wc = (ids, next) =>
  say(
    (Array.isArray(ids) ? ids : String(ids).split(/\s+/)).map((id) => "wc." + id),
    next
  );
const answer = (n) => "wc.answer." + String(n).padStart(2, "0");
function decide(title, options, cancel = null) {
  optionMenu(
    title,
    options.map(([n, fn]) => [
      script(answer(n)),
      () => {
        p.choices.push(answer(n));
        fn();
      }
    ]),
    cancel
  );
}
function arrival(id) {
  if (id === "union_rooms") return sceneMusic("club");
  if (m.spot === "ashcombe") return ashArrival(id);
  if (p.openingScene) return openingScene(id);
  if (id === "hotel.subbasement") return message("L • Torch   Follow the pipes");
  if (id === "tannery.catwalks") return message("Look for the office at the far end");
}
function openingScene(id) {
  const finish = (tip) => {
    delete p.openingScene;
    done(null, tip);
  };
  if (id === "mags_flat") return wc("53 54", () => finish("Side Door • On the bed"));
  if (id === "hotel.lobby")
    return wc("104 105 106", () =>
      say("wc.introduction", () =>
        wc("108 110 112 113 114 115 116", () =>
          finish("C • Sneak    L • Torch    X • Follow the trail")
        )
      )
    );
  if (id === "hotel.ballroom") return wc("124 125", () => finish("P • Frame the ballroom"));
}
