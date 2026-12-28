// The score and effects share one clock, unlocked by a key or pointer press.
const sound = { ctx: null, buffers: new Map(), wanted: null, current: null, level: 0 };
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
function scoreName() {
  if (Object.hasOwn(DB.music, prefs.score)) return prefs.score;
  return m?.spot === "hubs" ? "Marrowgate" : "Bojack Crowman";
}
async function decodeRecord(name) {
  // The data URL is inside the offline file. Decode each record only on first use.
  const data = await fetch(DB.music[name]);
  return sound.ctx.decodeAudioData(await data.arrayBuffer());
}
async function cueRecord(name) {
  sound.wanted = name;
  if (sound.current?.name === name) return;
  if (!sound.buffers.has(name)) sound.buffers.set(name, decodeRecord(name));
  let buffer;
  try {
    buffer = await sound.buffers.get(name);
  } catch (err) {
    console.warn("Could not play " + name, err);
    return;
  }
  // A quick room change or a second selection can overtake decoding.
  if (sound.wanted !== name || sound.current?.name === name) return;
  const { ctx, current } = sound,
    now = ctx.currentTime,
    end = now + (current ? TUNE("audio.layer_crossfade") : 0.12),
    source = ctx.createBufferSource(),
    fader = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  source.connect(fader).connect(sound.music);
  fader.gain.setValueAtTime(0, now);
  fader.gain.linearRampToValueAtTime(1, end);
  source.start(now);
  if (current) {
    const value = current.gain.value;
    current.gain.cancelScheduledValues(now);
    current.gain.setValueAtTime(value, now);
    current.gain.linearRampToValueAtTime(0, end);
    current.source.stop(end);
  }
  sound.current = { name, source, gain: fader.gain };
}
function updateMusic() {
  if (!sound.ctx) return;
  const name = scoreName();
  if (prefs.music && name !== sound.wanted) cueRecord(name);
  const quiet = aim || (menu && menu.kind !== "title" && !menu.listening);
  const level = (prefs.music / 230) * (quiet ? 10 ** (TUNE("audio.duck_db") / 20) : 1);
  if (level !== sound.level) {
    sound.level = level;
    sound.music.gain.setTargetAtTime(level, sound.ctx.currentTime, 0.06);
  }
}
