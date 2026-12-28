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
  await until(() => playing("Bojack Crowman") && audible(), "Silent title");
  const intro = sound.current;
  if (Math.abs(intro.source.buffer.duration - 107.826) > 0.06) throw Error("Incomplete title loop");
  newGame();
  await until(() => sound.level < 0.12, "Dialogue did not lower music");
  activate(0);
  activate(0);
  enter("hotel.upper", 10, 10, true);
  await until(() => sound.level > 0.2, "Music did not recover");
  if (sound.current !== intro) throw Error("Music restarted between rooms");
  enter("nest_loft", 13, 8, true);
  await until(() => playing("Marrowgate"), "Missing Nest music");
  await until(
    () => intro.gain.value < 0.001 && sound.current.gain.value > 0.99 && audible(),
    "Failed crossfade"
  );
  station(11);
  activate(3);
  await until(() => sound.music.gain.value < 0.0001 && !audible(), "Mute failed");
  activate(1);
  await until(() => playing("Bojack Crowman") && audible(), "Cannot play record");
  return "Audio verified • title, dialogue, rooms, crossfade, mute and record player";
}
