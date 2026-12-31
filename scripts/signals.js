// Some conversations are carried by the things Bo can hear or do.
// The words the train takes from Ma are never printed, even with sound off.
async function trainSound(distance) {
  const local = distance === "window";
  const token = {};
  sound.trainToken = token;
  if (sound.train) {
    const end = sound.ctx.currentTime + 0.12;
    sound.train.gain.gain.linearRampToValueAtTime(0, end);
    sound.train.src.stop(end);
    sound.train = null;
  }
  const train = await playClip(
    "six_ten",
    prefs.effects * (local ? 0.0055 : 0.0018),
    false,
    local
      ? { length: 4.8, in: 0.32, out: 1.15 }
      : { from: 0.5, length: 3.5, in: 0.8, out: 1.25 }
  );
  if (sound.trainToken !== token) train?.src.stop();
  else sound.train = train;
}
function sixTen(next) {
  p.train = 44;
  trainSound("window");
  playClip("cups_rattle", prefs.effects * 0.0012, false, {
    delay: 0.22,
    length: 2.42,
    out: 0.42
  });
  const finish = (i) => {
    p.trainChoice = i;
    p.choices.push(i ? "train.hand" : "train.cup");
    show({
      kind: "passing",
      start,
      choice: i,
      back: () => {
        p.train = 0;
        next();
      }
    });
  };
  const start = t;
  show({
    kind: "passing",
    start,
    options: [
      ["train.cup", 0],
      ["train.hand", 1]
    ].map(([, i]) => [script(answer(i ? 1 : 2)), () => finish(i)])
  });
}
function drawPassing(w) {
  const age = t - w.start,
    choosing = w.choice == null,
    hand = w.choice === 1,
    v = choosing ? 0 : prefs.flashSafe ? 1 : clamp(elapsedScene() * 3, 0, 1),
    moving = age < 4.7 && !prefs.flashSafe,
    wobble = moving ? Math.sin(age * 46) * Math.min(1, 4.7 - age) : 0;
  block(0, 0, W, H, black);
  clipped(0, 0, 320, 128, () => {
    sprite("street_thursday_empty", -145, -15);
    if (prefs.flashSafe || age < 4.8)
      part(
        "train_7_el_with_train",
        prefs.flashSafe ? -120 : 245 - age * 200,
        -8,
        0,
        0,
        704,
        88
      );
    drizzle(78);
    shade("#2119385c");
    for (const x of [8, 96, 231, 304]) {
      block(x, 0, 11, 91, "#26192a");
      block(x, 0, 2, 90, "#92524d");
      block(x + 8, 0, 1, 90, "#6b3840");
    }
    block(0, 71, 320, 14, "#462430");
    block(0, 70, 320, 3, "#a45740");
    for (let i = 0; i < 9; i++)
      block(0, 77 + i * 8, 320, 8, ["#592d34", "#733833", "#92493b"][i % 3]);
    block(0, 77, 320, 52, "#42182160");
    for (let i = 0; i < 51; i++)
      block((i * 71) % 320, 81 + ((i * 31) % 46), 4 + ((i * 3) % 20), 1, "#ffc67f36");
    // Lamplight on the sugar tin, the two rent books and the edge of the counter.
    glow(165, 69, 124, "#ffbf62", 0.32);
    block(18, 54, 33, 34, "#306667");
    block(21, 57, 23, 29, "#4d9986");
    block(16, 51, 37, 5, "#e4ae60");
    block(29, 47, 11, 4, "#ffcd7a");
    block(18, 64, 33, 12, paper);
    textAt("SUGAR", 22, 67, ink);
    for (let i = 0; i < 2; i++) {
      let x = 10 + 15 * i,
        y = 108 - 18 * i;
      block(x + 2, y + 4, 69, 22, ink);
      block(x, y + 3, 67, 19, paper);
      block(x, y, 68, 19, i ? "#427764" : "#92264a");
      edge(x + 2, y + 2, 64, 15, "#ffc777");
      textAt(i ? "THE NEST" : "MA'S TEA", x + 8, y + 7, cream);
    }
    const talk = age < 3.6 && !prefs.flashSafe && Math.sin(age * 12) > 0;
    const pose = age > 2.4 && age < 2.57 && !prefs.flashSafe ? 3 : hand ? 1 : talk ? 0 : 4;
    part("portrait_ma", 103, -5, pose * 48, 0, 48, 48, 1.98);
    block(0, 85, 320, 4, "#4f2332");
    block(0, 88, 320, 2, "#bb6843");
    // Ma's cuff and fingers rest on the rim of the till. Bo's sleeve enters from below.
    patch([113, 66, 129, 68, 144, 93, 127, 104, 102, 80], ink);
    patch([112, 68, 126, 69, 139, 92, 126, 98, 105, 79], "#bc6d2e");
    line(113, 89, 131, 79, paper, 4);
    oval(141, 99, 19, 8, ink);
    for (let j = 0; j < 3; j++) line(130, 94 + 4 * j, 159 - j * 3, 98 + 4 * j, "#625665", 3);
    const cup = (x, y, rattle) => {
      oval(x, y + 3, 25, 5, "#3f1929");
      oval(x, y, 23, 5, "#ffc580");
      oval(x, y - 1, 21, 4, cream);
      x += rattle;
      oval(x + 16, y - 11, 7, 7, paper);
      oval(x + 16, y - 11, 5, 4, "#78402e");
      patch(
        [
          x - 16,
          y - 17,
          x + 16,
          y - 17,
          x + 12,
          y - 1,
          x + 7,
          y + 1,
          x - 8,
          y + 1,
          x - 13,
          y - 1
        ],
        paper
      );
      block(x - 13, y - 10, 25, 2, "#b7553e");
      block(x - 11, y - 13, 4, 10, "#ffe4a8");
      oval(x, y - 17, 16, 4, cream);
      oval(x, y - 17, 14, 3, "#894423");
      steam(x - 4, y - 21, "#fff6c5");
    };
    cup(229, 102, wobble * (hand ? 1 : 1 - v));
    cup(287, 120, -wobble);
    if (v) {
      const x = hand ? 148 : 246,
        y = (hand ? 103 : 96) + 45 * (1 - v);
      patch([x - 9, y + 12, x + 10, y + 5, x + 52, 143, x + 8, 143], ink);
      patch([x - 4, y + 15, x + 10, y + 8, x + 47, 143, x + 13, 143], "#6b853c");
      line(x, y + 17, x + 16, y + 10, "#c6cc68", 4);
      oval(x, y + 5, 12, 8, "#29253e");
      for (let j = 0; j < 3; j++)
        line(x + 4, y + 5 + j * 3, x - 15 + j * 3, y - 3 + j * 3, "#4c435c", 3);
    }
    if (choosing) {
      const x = w.index ? 146 : 229,
        y = w.index ? 92 : 74;
      for (let i = 0; i < 4; i++) block(x - 4 + i, y + i, 9 - i * 2, 1, gold);
    }
  });
  tag("MA'S TEA   •   6.10", 60, 7, gold);
  if (choosing) {
    center(script("night.train"), 133, paper);
    option(16, 149, 137, 16, 0);
    option(166, 149, 138, 16, 1);
    center("←  →    Enter", 168, lav);
  } else {
    center(script(hand ? "train.held" : "train.caught"), 143, paper);
    center("Enter   ▸", 164, mint);
    hit(0, 0, W, H, back);
  }
}
const bellCardVisible = (w) =>
  w.kind === "thought" &&
  ["call.first", "call.gap", "call.enough", "bell.card", "wc.bell"].includes(w.id);
function turnCard(w) {
  if (!bellCardVisible(w)) return;
  w.flipped = !w.flipped;
  if (w.id === "bell.card" || w.id === "wc.bell") p.flags.cardTurned = true;
  fx("paper");
}
// Split Bo's two beak taps at the gap between transients. There is no time limit.
function signal(place, next) {
  const phone = place === "phone";
  if (place === "roof") {
    // This time Bo calls first. Leave space for the answer that never comes.
    return show({ kind: "signal", place, id: "pro.09.wait", taps: 0, next });
  }
  const id = phone ? "night.clicks" : place === "lobby" ? "clk.2" : "ash.out";
  if (phone)
    playClip("VOX_phone_clicks", prefs.effects * 0.006, false, {
      from: 0.65,
      length: 1.87,
      in: 0.03,
      out: 0.15
    });
  else fx(place === "lobby" ? "VOX_mags_clicks_near" : "VOX_mags_clicks_far");
  show({ kind: "signal", place, id, taps: 0, next });
}
function answerSignal(w) {
  if (menu !== w || w.taps >= 2) return;
  const e = elapsedScene();
  if (!w.taps) {
    if (w.place === "phone" && e >= 4.5) p.flags.longWait = true;
    w.first = e;
    playClip("VOX_bo_clicks", prefs.effects * 0.005, false, { length: 0.199, out: 0.055 });
    w.taps++;
    return;
  }
  playClip("VOX_bo_clicks", prefs.effects * 0.005, false, {
    from: 0.211,
    length: 0.68,
    out: 0.31,
    delay: Math.max(0, w.first + 0.14 - e)
  });
  w.taps++;
  close();
  w.next();
}
function drawSignal(w) {
  const e = elapsedScene(),
    phone = w.place === "phone";
  const offset = phone ? 1.08 : 0;
  g.save();
  if (phone) g.translate(0, -125);
  block(0, 125, 320, 55, "#0b081af4");
  block(0, 125, 320, 1, "#77495c");
  center(script(phone && e < offset && !w.taps ? "night.breath" : w.id), 132, cream);
  for (let i = 0; i < 2; i++) {
    const x = 153 + i * 14;
    oval(x, 149, 4, 4, i < w.taps ? mint : lav);
    if (i >= w.taps) oval(x, 149, 3, 3, ink);
    if (w.place !== "roof" && (e > offset + i * 0.2 || w.taps)) block(x - 3, 141, 7, 2, gold);
  }
  center(
    script(w.taps ? "clk.again" : w.place === "roof" ? "clk.call" : "clk.prompt"),
    161,
    mint
  );
  g.restore();
  hit(0, 0, W, H, () => answerSignal(w));
}
