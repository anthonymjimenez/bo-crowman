// This runs only inside the instrumented browser test, after a real keypress.
async function testMusic() {
  async function until(check, message) {
    const limit = performance.now() + 6000;
    while (!check()) {
      if (performance.now() >= limit) throw Error(message);
      await new Promise((done) => setTimeout(done, 30));
    }
  }
  const tap = sound.ctx.createAnalyser();
  sound.music.connect(tap);
  const samples = new Float32Array(tap.fftSize);
  const audible = () => {
    tap.getFloatTimeDomainData(samples);
    return samples.some((n) => Math.abs(n) > 0.001);
  };
  const playing = (name) => sound.current?.name === name && sound.current.source.loop;
  const ready = (name) => playing(name) && sound.current.gain.value > 0.99 && audible();
  await until(() => ready("Marrowgate"), "Title music");
  const intro = sound.current;
  const vox = await decodeRecord("VOX_mags_line_01"),
    rain = await decodeRecord("AMB_hotel_ballroom_rain_loop");
  if (!vox.duration || !rain.duration) throw Error("Missing new audio");
  newGame();
  await until(() => sound.level < 0.12, "Dialogue did not lower music");
  activate(0);
  activate(0);
  enter("hotel.ballroom", 22, 29, true);
  await until(() => sound.level > 0.2, "Music did not recover");
  if (sound.current !== intro) throw Error("Walking changed the score");
  press("c");
  await until(() => ready("Featherfoot") && intro.gain.value < 0.001, "Silent sneak");
  const sneak = sound.current;
  if (Math.abs(sneak.source.buffer.duration - 107.826) > 0.06) throw Error("Incomplete sneak loop");
  press("c");
  await until(() => ready("Marrowgate") && sneak.gain.value < 0.001, "Sneak music kept playing");
  press("c");
  await until(() => ready("Featherfoot"), "Cannot resume sneak music");
  if (sound.current.started >= sound.ctx.currentTime - 0.5) throw Error("Sneak loop restarted");
  enter("hotel.subbasement", 3, 4, true);
  await until(() => ready("Marrowgate"), "Sneak music followed Bo downstairs");
  enter("nest_loft", 13, 8, true);
  recordPlayer();
  activate(1);
  await until(() => sound.music.gain.value < 0.0001 && !audible(), "Mute failed");
  activate(1);
  await until(() => ready("Marrowgate"), "Restoring volume changed the score");
  back();
  const cue = async (name, duration, loop = false) => {
    await until(() => playingHere(name) && audible(), "Silent or missing record " + name);
    const { source } = sound.current;
    if (source.loop !== loop || Math.abs(source.buffer.duration - duration) > 0.065)
      throw Error("Length or loop error for " + name + " " + source.buffer.duration);
  };
  const playingHere = (name) => sound.current?.name === name && sound.current.gain.value > 0.98;
  newGame();
  activate();
  await cue("The Round", 65.829);
  p.day = 1;
  p.issues = [{ theme: "ball" }];
  fridayTea();
  await cue("Two Cups", 24.34);
  close();
  enter("nest_loft", 9, 8, true);
  p.issues = [];
  p.flags.develop1 = true;
  desk();
  await cue("The Press", 12, true);
  if (Math.abs(sound.current.source.loopEnd - 12) > 0.02) throw Error("Bad press loop");
  close();
  p.day = 3;
  p.photos.push({ id: "ashcombe_13", pic: "ashcombe_13", day: 2, spot: "ashcombe" });
  startMatch("frame12");
  await until(() => sound.level === 0, "Music under the alignment");
  steady();
  await cue("Frame Twelve", 22.588);
  const brass = sound.current;
  finishMatch();
  await until(() => sound.level > 0.16 && audible(), "Lost the brass on the reveal");
  if (sound.current !== brass) throw Error("Brass restarted");
  sound.scene.until = sound.ctx.currentTime;
  await until(() => ready("Marrowgate"), "One-shot didn't return");
  close();
  enter("rookery_row", 31, 15, true);
  p.issues[2] = { n: 2, cover: "frame12", theme: "ash9", page: ["frame12", "ashcombe_13"] };
  p.flags.receipt = true;
  pawnWindow();
  await cue("Frame Twelve", 22.588);
  if (sound.current === brass) throw Error("Missing pawnshop reprise");
  title();
  await until(() => ready("Marrowgate"), "Title score did not reset");
  recordPlayer(title);
  activate(2);
  activate(1);
  await cue("Two Cups", 24.34);
  back();
  back();
  await until(() => ready("Marrowgate"), "Record player leaked into game");
  return "Audio verified • 4 scene tracks, 2 returning records, alignment, reprise, preview, sneak and mute";
}
