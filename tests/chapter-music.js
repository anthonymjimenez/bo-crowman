// These assertions monitor the actual stereo bus after browser decoding.
async function testMusic() {
  async function until(check, message) {
    const limit = performance.now() + 5200;
    while (!check()) {
      if (performance.now() >= limit)
        throw Error(
          message +
            JSON.stringify([
              p?.day,
              p?.stage,
              menu?.kind,
              sound.ctx.state,
              sound.ctx.currentTime,
              sound.scene,
              sound.current?.name,
              sound.current?.gain.value,
              sound.level,
              document.hidden
            ])
        );
      await new Promise((done) => setTimeout(done, 32));
    }
  }
  // Run the Web Audio graph on Chrome's silent sink even if the host has no output device.
  if (sound.ctx.setSinkId) await sound.ctx.setSinkId({ type: "none" });
  const tap = sound.ctx.createAnalyser();
  sound.music.connect(tap);
  const samples = new Float32Array(tap.fftSize);
  function audible() {
    tap.getFloatTimeDomainData(samples);
    return samples.some((n) => Math.abs(n) > 0.001);
  }
  const durations = [12, 24.34034, 65.828571, 22.588254];
  const cue = async (index, offset = 0, span = durations[index] - offset) => {
    const name = chapterRecords[index];
    await until(
      () => sound.current?.name === name && sound.current.gain.value > 0.36 && audible(),
      "Missing music " + name
    );
    const record = sound.current;
    if (
      Math.abs(record.source.buffer.duration - durations[index]) > 0.065 ||
      Math.abs(record.offset - offset) > 0.02 ||
      Math.abs(record.span - span) > 0.065
    )
      throw Error("Bad excerpt " + name);
    return record;
  };
  const quiet = async () => until(() => !sound.current && !audible(), "Leaking music");
  if (
    Object.keys(DB.music).length !== 4 ||
    Object.keys(DB.clips).some((n) => n.startsWith("MUS_"))
  )
    throw Error("Extra music");
  const removed = [
    "guard_curious",
    "guard_spotted",
    "engines_loop",
    "shift_bell",
    "floor_creak",
    "then_hum_loop",
    "then_lock",
    "train_pass",
    "bulb_buzz_loop",
    "radio_races_loop"
  ];
  if (removed.some(clipName)) throw Error("An alarm or horn was packaged");
  const voices = Object.keys(DB.clips).filter((name) => name.includes("_reaction_"));
  if (voices.length !== 26 || Object.keys(DB.clips).some((name) => name.includes("_line_")))
    throw Error("Voice pack includes old chatter or is missing a speaker");
  for (const clip of await Promise.all(voices.map(warmRecord))) {
    if (clip.duration > 0.19 || !clip.getChannelData(0).some((v) => Math.abs(v) > 0.1))
      throw Error("Missing or overlong dialogue cue");
  }
  sound.reaction = null;
  const hello = await voice("mags", "Bo?");
  if (hello?.src.buffer !== (await warmRecord("VOX_mags_reaction_02")))
    throw Error("Question cue");
  if (await voice("bo")) throw Error("Overlapping reactions");
  sound.reaction.at -= 2;
  if (await voice("mags")) throw Error("Same speaker repeated");
  prefs.voices = false;
  if (await voice("bo")) throw Error("Voice mute ignored");
  prefs.voices = true;
  if (!DB.clips.VOX_bo_clicks_01 || !DB.clips.VOX_mags_clicks_near)
    throw Error("Missing signals");
  const rain = await decodeRecord("AMB_hotel_ballroom_rain_loop");
  if (!rain.duration) throw Error("Missing ambience");
  newGame();
  activate();
  const opening = await cue(2);
  press("c");
  fx("step");
  await until(() => sound.level > 0.28, "Missing street mix");
  if (!p.sneak || sound.current !== opening || sound.buffers.has("SFX_bo_step_stone_01"))
    throw Error("Sneak is audible");
  press("c");
  say("op.02.till");
  await until(() => sound.level < 0.2, "No dialogue dip");
  close();
  rentNotice();
  await quiet();
  sixTen(() => {});
  await until(() => sound.train && sound.train.src.buffer.duration > 4, "Missing six-ten");
  activate(1);
  back();
  enter("hotel.ballroom", 22, 29, true);
  press("c");
  await quiet();
  ambience(); // Start the new room's ambience before watching for extra cues.
  const room = sound.bed;
  const previous = [...sound.buffers.keys()].join();
  event("Alert", "test");
  event("Spotted", "test");
  p.train = 43.99;
  update(0.02);
  ambience();
  if (sound.bed !== room || !trainPassing() || [...sound.buffers.keys()].join() !== previous)
    throw Error(
      "Alarm check failed " +
        JSON.stringify([
          room,
          sound.bed,
          menu?.kind,
          p.train,
          [...sound.buffers.keys()].filter((key) => !previous.split(",").includes(key))
        ])
    );
  playMoment("waltz", () => {}, 3.25);
  await cue(1, 0, 12.17);
  close();
  p.day = 1;
  enter("rookery_row", 13, 15, true);
  p.stage = "tea";
  streetAction(place("ma"));
  await until(() => sound.current?.cue.key === "tea", "Wrong Friday music");
  await cue(1);
  close();
  enter("nest_loft", 9, 8, true);
  p.photos = [
    { id: "hotel_01", pic: "hotel_01", spot: "hotel", day: 0, stars: 4, ready: true }
  ];
  p.flags.develop1 = true;
  desk();
  const inkRun = await cue(0, 0, 24);
  if (!inkRun.source.loop || Math.abs(inkRun.source.loopEnd - 12) > 0.025)
    throw Error("Press loop");
  close();
  p.day = 2;
  p.photos.push({ id: "tannery_01", pic: "tannery_01", day: 1, spot: "tannery" });
  enter("lint_trap", 5, 10, true);
  sceneMusic("posting");
  await cue(2, 21.943);
  close();
  enter("ashcombe.tower", 3, 11, true);
  clockTalk();
  await cue(1, 12.17017);
  memoryScene(0, true);
  await quiet();
  close();
  p.day = 3;
  enter("nest_loft", 9, 8, true);
  p.photos.push({ id: "ashcombe_13", pic: "ashcombe_13", day: 2, spot: "ashcombe" });
  memoryScene(0, true);
  await quiet();
  close();
  startMatch("frame12");
  steady();
  if (scoreCue()) throw Error("Brass arrived before reveal");
  finishMatch();
  const brass = await cue(3);
  press("t");
  if (sound.current !== brass) throw Error("Restarted reveal");
  close();
  enter("union_rooms", 6, 7, true);
  meeting();
  await cue(2, 43.886);
  close();
  enter("rookery_row", 31, 15, true);
  p.stage = "glass";
  p.issues[0] = { n: 2, cover: "frame12", theme: "ash9", page: ["frame12", "ashcombe_13"] };
  p.flags.receipt = true;
  p.wedding = 1;
  pawnWindow();
  await cue(3, 11.294127);
  title();
  await quiet();
  recordPlayer(title);
  for (const i of [0, 1, 2, 3]) {
    activate(i);
    const spin = await cue(i);
    if (spin.source.loop) throw Error("Record does not end");
  }
  sound.current.source.stop();
  await quiet();
  if (menu.audition || !menu.options[0][3].startsWith("Side finished"))
    throw Error("No natural finish");
  activate(1);
  await cue(1);
  activate(4);
  await quiet();
  if (prefs.music) throw Error("Did not mute");
  activate(4);
  if (!prefs.music) throw Error("Music stayed muted");
  activate(0);
  await cue(0);
  back();
  await quiet();
  return "26 short reactions, voice mute and spacing, four songs, six-ten, silent patrols and sneak, reveal and record player";
}
