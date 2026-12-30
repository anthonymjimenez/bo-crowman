// The score and effects share one clock, unlocked by a key or pointer press.
const sound = {
  ctx: null,
  buffers: new Map(),
  scene: null,
  wanted: null,
  current: null,
  level: 0
};
function startSound() {
  if (!sound.ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    sound.ctx = new Audio();
    sound.music = sound.ctx.createGain();
    sound.music.gain.value = 0;
    sound.music.connect(sound.ctx.destination);
  }
  if (sound.ctx.state !== "running" && !document.hidden) sound.ctx.resume().catch(() => {});
}
// The four supplied records are the entire score. Each cue plays a finite
// phrase, then returns to the room. Walking and stealth never select music.
const chapterRecords = ["The Press", "Two Cups", "The Round", "Frame Twelve"];
const cues = {
  deliveries: { name: "The Round", mix: 0.84 },
  posting: { name: "The Round", offset: 65.828571 / 3, mix: 0.78 },
  orders: { name: "The Round", offset: (65.828571 * 2) / 3, mix: 0.82 },
  dance: { name: "Two Cups", length: 12.17017 },
  tea: { name: "Two Cups", mix: 0.9 },
  tower: { name: "Two Cups", offset: 12.17017, mix: 0.8 },
  club: { name: "The Press", mix: 0.49 },
  layout: { name: "The Press", mix: 0.71, passes: 2 },
  skyline: { name: "Frame Twelve", mix: 0.91 },
  reflection: { name: "Frame Twelve", offset: 11.294127, mix: 1.16 }
};
function warmRecord(name) {
  if (!sound.buffers.has(name)) sound.buffers.set(name, decodeRecord(name));
  return sound.buffers.get(name);
}
function sceneMusic(key) {
  if (!prefs.music || !p || p.preview) return;
  sound.scene = { ...cues[key], key, room: m.id };
}
function scoreCue() {
  if (!prefs.music) return null;
  if (menu?.audition) return menu.audition;
  if (!p || !sound.scene || sound.scene.room !== m?.id || menu?.kind === "memory") return null;
  return sound.scene;
}
async function decodeRecord(name) {
  const data = await fetch(DB.music[name] || DB.clips[name]);
  return sound.ctx.decodeAudioData(await data.arrayBuffer());
}
function fadeRecord(current) {
  if (!current) return;
  const now = sound.ctx.currentTime,
    end = now + (prefs.music ? 0.55 : 0.06);
  const { gain, source } = current,
    value = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(value, now);
  gain.linearRampToValueAtTime(0, end);
  source.stop(end);
}
function finishCue(cue) {
  if (sound.scene === cue) sound.scene = null;
  if (menu?.audition === cue) {
    menu.audition = null;
    for (const row of menu.options) row[3] = "Side finished • Select a track";
  }
}
async function cueRecord(cue) {
  sound.wanted = cue;
  let buffer;
  if (cue) {
    try {
      buffer = await warmRecord(cue.name);
    } catch (err) {
      console.warn("Could not play " + cue.name, err);
      finishCue(cue);
      return;
    }
    // A different selection may have overtaken async decoding.
    if (sound.wanted !== cue || scoreCue() !== cue) return;
  }
  const outgoing = sound.current;
  sound.current = null;
  fadeRecord(outgoing);
  if (!cue) return;
  const { ctx } = sound,
    now = ctx.currentTime,
    start = now + 0.009;
  const source = ctx.createBufferSource(),
    fader = ctx.createGain(),
    gain = fader.gain;
  const offset = cue.offset || 0;
  source.buffer = buffer;
  source.connect(fader).connect(sound.music);
  const pass = Math.min(buffer.duration - offset, cue.length || (cue.passes ? 12 : Infinity));
  const span = pass * (cue.passes || 1);
  if (cue.passes > 1) {
    source.loop = true;
    source.loopStart = offset;
    source.loopEnd = offset + pass;
  }
  const level = cue.mix || 1;
  gain.setValueAtTime(0, now);
  gain.linearRampToValueAtTime(level, start + (outgoing ? 0.24 : 0.012));
  if (cue.passes > 1) {
    // Let the machine settle under the player's second look at the cover.
    gain.setValueAtTime(level, start + pass - 0.5);
    gain.linearRampToValueAtTime(level * 0.62, start + pass + 0.45);
  }
  gain.setValueAtTime(
    cue.passes > 1 ? level * 0.62 : level,
    start + span - (cue.key ? 1.05 : 0.12)
  );
  gain.linearRampToValueAtTime(0, start + span);
  source.onended = () => {
    source.disconnect();
    fader.disconnect();
    if (sound.current?.source !== source) return;
    sound.current = null;
    sound.wanted = null;
    finishCue(cue);
  };
  source.start(start, offset, span);
  sound.current = { cue, name: cue.name, source, gain, started: start, offset, span };
}
function updateMusic() {
  if (!sound.ctx) return;
  ambience();
  if (
    sound.scene &&
    (!p || !prefs.music || sound.scene.room !== m?.id || menu?.kind === "memory" || menu?.audition)
  )
    sound.scene = null;
  const cue = scoreCue();
  if (cue !== sound.wanted) cueRecord(cue);
  const foreground =
    menu?.listening ||
    moment() === "waltz" ||
    ["desk", "cover", "imprint", "spread", "dissolve"].includes(menu?.kind) ||
    ["skyline", "reflection"].includes(cue?.key);
  const underSpeech = !foreground && (aim || menu);
  const pauseForSound =
    !foreground && (aim?.match || ["develop", "phone", "goodbye"].includes(moment()));
  const level =
    (pauseForSound ? 0 : prefs.music / 145) *
    (underSpeech ? 10 ** (TUNE("audio.duck_db") / 20) : 1);
  if (level !== sound.level) {
    const at = sound.ctx.currentTime;
    sound.music.gain.setTargetAtTime(level, at, level < sound.level ? 0.055 : 0.17);
    sound.level = level;
  }
}

function clipName(key) {
  if (!key) return null;
  for (const name of [key, "SFX_" + key])
    for (const suffix of ["", "_01"]) {
      if (DB.clips[name + suffix]) return name + suffix;
    }
}
async function playClip(key, volume = 0.55, loop = false, cut = null) {
  const name = clipName(key),
    c = sound.ctx;
  if (!c || !name || !volume) return;
  if (!sound.buffers.has(name)) sound.buffers.set(name, decodeRecord(name));
  try {
    const buffer = await sound.buffers.get(name);
    const src = c.createBufferSource(),
      gain = c.createGain();
    src.buffer = buffer;
    src.loop = loop;
    src.connect(gain).connect(c.destination);
    gain.gain.value = volume;
    if (cut) {
      const at = c.currentTime + (cut.delay || 0);
      const end = at + cut.length;
      if (cut.in) {
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + cut.in);
      }
      gain.gain.setValueAtTime(volume, end - (cut.out || 0.03));
      gain.gain.linearRampToValueAtTime(0, end);
      src.start(at, cut.from || 0, cut.length);
    } else src.start();
    return { src, gain };
  } catch {
    return null;
  }
}
function fx(key) {
  const clip =
    {
      Photo: "camera_shutter",
      tick: "UI_move",
      click: "UI_move",
      noise: "floor_creak",
      Alert: "guard_curious",
      Spotted: "guard_spotted",
      Caw: "VOX_bo_caw",
      publish: "stapler",
      demolition: "collapse",
      knock: "knock_three",
      step:
        "bo_step_" +
        (isHome()
          ? "wood"
          : m?.spot === "hotel"
            ? "carpet"
            : m?.spot === "tannery"
              ? "metal"
              : "stone")
    }[key] || key;
  if (key === "step" && p.sneak && !p.sprint) return;
  if (key === "train_pass") return trainSound();
  const level = key === "step" ? 0.24 : 0.64;
  playClip(clip, (prefs.effects * level) / 100);
}
for (const k of ["Photo", "Alert", "Spotted", "Caw", "publish", "demolition"])
  events.addEventListener(k, () => fx(k));
// One quiet inflection on a change of speaker. Fast reading should never
// build a queue of sounds, and a page of text isn't a new speaking turn.
async function voice(key, line = "") {
  const ctx = sound.ctx;
  if (!ctx || !prefs.voices || !prefs.effects) return;
  const name = "VOX_" + key + "_reaction_" + (line.trimEnd().endsWith("?") ? "02" : "01");
  if (!DB.clips[name]) return;
  const last = sound.reaction;
  if (last && ctx.currentTime - last.at < (last.key === key ? 4 : 1.15)) return;
  const turn = { key, at: ctx.currentTime };
  sound.reaction = turn;
  const page = menu;
  try {
    await warmRecord(name);
  } catch {
    return;
  }
  if (turn !== sound.reaction || page !== menu || !prefs.voices || !prefs.effects) return;
  if (ctx.currentTime - turn.at > 0.22) return;
  return playClip(name, prefs.effects * 0.0032);
}
const backgrounds = {
  "hotel.lobby": "hotel_lobby",
  "hotel.ballroom": "hotel_ballroom_rain",
  "hotel.upper": "hotel_upstairs_wind",
  "hotel.subbasement": "hotel_cellar",
  "tannery.yard": "tannery_yard",
  "tannery.catwalks": "tannery_vathall",
  "tannery.vathall": "tannery_vathall",
  "ashcombe.grounds": "hotel_ballroom_rain",
  "ashcombe.basement": "tannery_pumproom",
  "ashcombe.hall": "hotel_lobby",
  "ashcombe.corridor": "hotel_upstairs_wind",
  "ashcombe.rechall": "hotel_ballroom_rain",
  "ashcombe.ward": "hotel_upstairs_wind",
  "ashcombe.tower": "hotel_upstairs_wind",
  nest_loft: "nest_night",
  union_rooms: "lint_trap",
  lint_trap: "lint_trap"
};
function ambience() {
  let name =
    !p || !prefs.effects
      ? null
      : go
        ? "SFX_bo_glide_loop"
        : aim?.match && aim.locked
          ? "SFX_then_hum_loop"
          : flag("demo") && m.spot === "hotel"
            ? "SFX_engines_loop"
            : "AMB_" + (backgrounds[m.id] || "row_night") + "_loop";
  if (aim?.id === "frame12" && aim.locked) name = null;
  if (menu?.kind === "memory" && prefs.effects) name = menu.bed || null;
  if (menu?.audition) name = null;
  const volume = prefs.effects * 0.0027;
  const desired = [name, volume].join("/");
  if (sound.bed === desired) return;
  sound.bed = desired;
  if (sound.env) {
    const end = sound.ctx.currentTime + 0.28;
    sound.env.gain.gain.linearRampToValueAtTime(0, end);
    sound.env.src.stop(end);
    sound.env = null;
  }
  if (name && volume)
    playClip(name, volume, true).then((env) => {
      if (sound.bed !== desired || sound.env) env?.src.stop();
      else sound.env = env;
    });
}
