// The score and effects share one clock, unlocked by a key or pointer press.
const sound = {
  ctx: null,
  buffers: new Map(),
  offsets: new Map(),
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
// The two roaming records resume in place. Story cues start on a downbeat, once per scene.
const roaming = new Set(["Marrowgate", "Featherfoot"]);
const chapterRecords = ["The Press", "Two Cups", "The Round", "Frame Twelve"];
function warmRecord(name) {
  if (!sound.buffers.has(name)) sound.buffers.set(name, decodeRecord(name));
  return sound.buffers.get(name);
}
function sceneMusic(name) {
  if (!sound.ctx || !prefs.music || p?.preview) return;
  sound.scene = { name, room: m.id };
}
function pressMusic() {
  return (
    p &&
    p.day < 3 &&
    (["desk", "cover"].includes(menu?.kind) || (menu?.kind === "spread" && menu.fresh))
  );
}
function scoreName() {
  // C stays toggled between rooms, even when there is nobody to sneak past.
  const sneaking = prefs.sneakMusic && p?.sneak && !p.sprint && !p.hidden && !menu && !aim && !go;
  if (sneaking && guards.some((g) => !g.dismissed)) return "Featherfoot";
  if (menu?.audition) return menu.audition;
  if (pressMusic()) return "The Press";
  return sound.scene?.name || "Marrowgate";
}
async function decodeRecord(name) {
  // The data URL is inside the offline file. Decode each record only on first use.
  const data = await fetch(DB.music[name] || DB.clips[name]);
  return sound.ctx.decodeAudioData(await data.arrayBuffer());
}
async function cueRecord(name) {
  sound.wanted = name;
  if (sound.current?.name === name) return;
  let buffer;
  try {
    buffer = await warmRecord(name);
  } catch (err) {
    console.warn("Could not play " + name, err);
    return;
  }
  // A quick room change or a second selection can overtake decoding.
  if (sound.wanted !== name || sound.current?.name === name) return;
  const { ctx, current } = sound,
    now = ctx.currentTime,
    end = now + (current ? TUNE("audio.layer_crossfade") : 0.12),
    offset = roaming.has(name) ? sound.offsets.get(name) || 0 : 0,
    source = ctx.createBufferSource(),
    fader = ctx.createGain();
  source.buffer = buffer;
  source.loop = roaming.has(name) || name === "The Press";
  if (name === "The Press") source.loopEnd = Math.min(12, buffer.duration);
  source.connect(fader).connect(sound.music);
  fader.gain.setValueAtTime(0, now);
  const onset = name === "Frame Twelve" || name === "The Press" ? now + 0.022 : end;
  fader.gain.linearRampToValueAtTime(1, onset);
  source.start(now, offset);
  if (current) {
    // Resume each record in place when the player switches in and out of sneak.
    if (roaming.has(current.name))
      sound.offsets.set(current.name, (end - current.started) % current.source.buffer.duration);
    const value = current.gain.value;
    current.gain.cancelScheduledValues(now);
    current.gain.setValueAtTime(value, now);
    current.gain.linearRampToValueAtTime(0, end);
    current.source.stop(end);
  }
  sound.current = {
    name,
    source,
    gain: fader.gain,
    started: now - offset,
    until: source.loop ? Infinity : now + buffer.duration - 0.34
  };
  if (sound.scene?.name === name) sound.scene.until = sound.current.until;
}
function updateMusic() {
  if (!sound.ctx) return;
  ambience();
  const clock = sound.ctx.currentTime;
  if (
    sound.scene &&
    (!prefs.music || !p || sound.scene.room !== m?.id || clock >= sound.scene.until)
  )
    sound.scene = null;
  if (menu?.audition && sound.current?.name === menu.audition && clock >= sound.current.until) {
    menu.audition = null;
    menu.options[0][3] = "Side finished • Select a track";
  }
  const name = scoreName();
  if ((prefs.music || sound.wanted) && name !== sound.wanted) cueRecord(name);
  const reveal =
    name === "Frame Twelve" &&
    (aim?.id === "frame12" ||
      menu?.kind === "dissolve" ||
      menu?.id === "ash.look" ||
      menu?.pic === "pawnOpen" ||
      p?.finished);
  const quiet =
    !reveal && !pressMusic() && (aim || (menu && menu.kind !== "title" && !menu.listening));
  const silence =
    !reveal &&
    ((p && (t - p.flash < 0.27 || ["develop", "phone", "goodbye"].includes(moment()))) ||
      aim?.match);
  const level =
    (silence ? 0 : prefs.music / 230) * (quiet ? 10 ** (TUNE("audio.duck_db") / 20) : 1);
  if (level !== sound.level) {
    sound.level = level;
    sound.music.gain.setTargetAtTime(level, sound.ctx.currentTime, 0.06);
  }
}

function clipName(key) {
  if (!key) return null;
  for (const name of [key, "SFX_" + key])
    for (const suffix of ["", "_01"]) {
      if (DB.clips[name + suffix]) return name + suffix;
    }
}
async function playClip(key, volume = 0.55, loop = false) {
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
    src.start();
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
  const level = key === "step" ? (p.sneak ? 0.08 : 0.24) : 0.64;
  playClip(clip, (prefs.effects * level) / 100);
}
for (const k of ["Photo", "Alert", "Spotted", "Caw", "publish", "demolition"])
  events.addEventListener(k, () => fx(k));
function voice(key) {
  const stem = "VOX_" + key + "_line_0",
    variant = 1 + ((log.length + Math.floor(t * 3)) % 3);
  if (!prefs.voices && prefs.voices !== undefined) return;
  playClip(DB.clips[stem + variant] ? stem + variant : stem + 1, prefs.effects * 0.004);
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
  lint_trap: "lint_trap"
};
function ambience() {
  let name =
    !p || !prefs.effects
      ? null
      : go
        ? "SFX_bo_glide_loop"
        : aim?.match && aim.locked
          ? aim.id === "hotel_01"
            ? "MUS_then_ballroom_loop"
            : "SFX_then_hum_loop"
          : flag("demo") && m.spot === "hotel"
            ? "SFX_engines_loop"
            : "AMB_" + (backgrounds[m.id] || "row_night") + "_loop";
  if (aim?.id === "frame12" && aim.locked) name = null;
  const music = name?.startsWith("MUS"),
    volume = music ? prefs.music * 0.004 : prefs.effects * 0.003;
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
