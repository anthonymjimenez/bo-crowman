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
  return "Audio verified • title, dialogue, sneak, walking, room exit and mute";
}
