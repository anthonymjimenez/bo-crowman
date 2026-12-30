// These are Bo's memories. The officer stays out of frame. None of the
// photography here spends the present-day roll or changes the player's money.
const recollection = [
  ["gallery", "mem.view mem.viewbo mem.wait mem.train mem.shutter", "mem.clock"],
  ["clock", "mem.hear mem.roll mem.brass mem.hide mem.stay", "mem.clock"],
  ["gate", "mem.both", "mem.clock"],
  [
    "camera",
    "mem.off1 mem.mine mem.off2 mem.route mem.off3 mem.hand mem.reach mem.grab",
    "mem.clock"
  ],
  ["station", "mem.desk", "mem.station"],
  ["cell", "mem.count mem.free", "mem.fourteen"],
  ["ticket", "mem.ma mem.told mem.bothwhy mem.belt", "mem.home"],
  ["door", "mem.door mem.second", "mem.home"],
  ["proof", "mem.edit mem.pick mem.answer mem.tea", "mem.home"],
  ["open", "mem.truth mem.crumb", "mem.home"],
  ["tray", "mem.present", "mem.front"]
].flatMap(([shot, ids, heading]) => ids.split(" ").map((id) => ({ shot, id, heading })));
const contactIDs = ["mem.one", "mem.two", "mem.three"];
function memoryScene(index = 0, replay = false, selection = 0) {
  if (index >= recollection.length) {
    if (replay) return finale();
    delete p.memoryIndex;
    p.stage = "twelve";
    save();
    return startMatch("frame12");
  }
  const { shot, id, heading } = recollection[index];
  const key = id === "mem.answer" ? contactIDs[selection] : id;
  const [who, line] = DB.script[key];
  const next = () => memoryScene(index + 1, replay, selection);
  if (!replay) {
    p.stage = "march";
    p.memoryIndex = index;
    if (id === "mem.answer") p.contactPick = selection;
    save();
  }
  const bed = ["clock", "gallery"].includes(shot)
    ? "AMB_hotel_upstairs_wind_loop"
    : ["gate", "camera"].includes(shot)
      ? "AMB_hotel_ballroom_rain_loop"
      : "AMB_nest_night_loop";
  const cues = {
    "mem.hear": "Photo",
    "mem.roll": "camera_open",
    "mem.stay": "key_312",
    "mem.both": "bo_step_stone",
    "mem.desk": "UI_stamp",
    "mem.free": "key_312",
    "mem.ma": "paper",
    "mem.door": "knock_three",
    "mem.second": "paper",
    "mem.present": "darkroom_slosh"
  };
  if (cues[id]) fx(cues[id]);
  const options =
    id === "mem.pick"
      ? contactIDs.map((entry, i) => [
          script(entry),
          () => {
            fx("pin_print");
            memoryScene(index + 1, replay, i);
          }
        ])
      : null;
  show({
    kind: "memory",
    id: key,
    who,
    line,
    shot,
    heading,
    options,
    bed,
    replay,
    selection,
    step: index,
    back: options ? null : next
  });
  if (who === "mags" || who === "ma" || who === "bo") voice(who, line);
}
function drawMemory(w) {
  const time = prefs.flashSafe ? 3 : elapsedScene();
  const { shot, id } = w;
  g.imageSmoothingEnabled = false;
  block(0, 0, W, H, black);
  if (shot === "gallery") {
    sprite("beforeTrain", 0, 0);
    nightTrain(id === "mem.shutter" ? clamp(0.27 + time / 2, 0, 1) : 0);
    corners(8, 8, 304, 136);
    block(154, 81, 13, 1, "#fff6c499");
    block(160, 75, 1, 13, "#fff6c499");
    tag("12   •   1/60", 265, 12, gold);
  } else if (shot === "clock") {
    sprite(id === "mem.stay" ? "ashcombe_11" : "ashcombe_12", 0, 0);
    glow(166, 112, 53, "#fab870", 0.25);
    if (id === "mem.hide") {
      sprite("ashcombe_11", 0, 0);
      glow(186, 88, 65, "#ffab32", 0.35);
      corners(117, 43, 122, 79);
    }
  } else if (shot === "gate" || shot === "camera") {
    const closer = shot === "camera";
    sprite("ashcombe_01", -15, -7, 351, 197);
    // The sale notice wasn't there yet.
    block(201, 113, 119, 65, "#131024");
    for (let j = 0; j < 20; j++) {
      block(204 + 6 * j, 113, 2, 43, "#402435");
      block(204 + 6 * j, 115, 1, 16, "#a2706354");
    }
    shade(closer ? "#060514a8" : "#100d2944");
    const sweep = prefs.flashSafe ? 0 : Math.sin(time * 0.55) * 12;
    patch([0, 102, 0, 133, 216 + sweep, 94, 243 + sweep, 59], "#ffe5b226");
    glow(26, 118, 64, "#fffcb4", 0.48);
    if (closer) policeCamera(w, time);
    else {
      g.save();
      g.scale(1.75, 1.75);
      actor("bo_startled", 80, 80, point(-1, 0));
      actor("mags_idle", 112, 81, point(-1, 0));
      g.restore();
      patrolCar();
    }
    drizzle(46);
  } else if (shot === "station" || shot === "cell" || shot === "ticket") countyDesk(shot, id, time);
  else if (shot === "door" || shot === "open") doorLight(shot, id, time);
  else if (shot === "proof") contactProof(w);
  else {
    block(0, 0, W, H, "#1d0b1a");
    block(25, 9, 270, 133, "#702036");
    block(30, 14, 260, 123, "#350c21");
    block(37, 21, 246, 109, "#c25047");
    fade(0.17 + 0.5 * clamp(time / 2.9, 0, 1), () => sprite("marchSky", 41, 25, 238, 101));
    jostleTray(time);
  }
  if (!["tray", "proof"].includes(shot)) {
    for (let k = 0; k < 7; k++) block(0, 18 * k + 9, 320, 1, "#120c1911");
    if (!prefs.flashSafe)
      for (let k = 0; k < 42; k++)
        block(
          (k * 71 + Math.floor(t * 9) * 23) % 320,
          (k * k * 11 + Math.floor(t * 9) * 17) % 143,
          1,
          1,
          "#fffdeb2c"
        );
  }
  if (shot !== "proof") {
    const title = script(w.heading);
    block(9, 8, measure(title, 1) + 14, 14, ink);
    block(10, 9, 2, 11, gold);
    textAt(title, 17, 12, paper, 1);
  }
  if (w.who === "cue" && !w.options) {
    footer("Enter   •   " + w.line, back);
  } else if (w.options) {
    footer("← →   " + w.line + "      Enter   Circle it");
  } else {
    const speaking = w.who !== "thought";
    block(0, 139, 320, 41, "#0b0918fa");
    block(0, 139, 320, 1, "#796054");
    if (speaking) {
      const name = names[w.who];
      block(12, 132, measure(name) + 14, 14, w.who === "officer" ? "#ff9d68" : paper);
      textAt(name, 19, 136, ink);
    }
    wrap(w.line, 14, speaking ? 151 : 148, 285, cream, 10);
    textAt("▸", 305, 164, gold);
  }
  if (!w.options) hit(0, 0, 320, 180, back);
}
function jostleTray(time) {
  for (let j = 0; j < 12; j++)
    block(
      42 + ((j * 37) % 156) + Math.sin(time + j) * 3,
      38 + ((j * 41) % 82),
      30 + j * 2,
      1,
      "#ffb57935"
    );
}
function nightTrain(f) {
  // A whole string of carriages crosses the viaduct below the Perch.
  for (let i = 0; i < 11; i++) {
    const x = i * 32 - 9;
    block(x, 123, 5, 17, "#241b28");
    line(x + 1, 129, x + 12, 139, "#332237", 2);
    line(x + 2, 127, x - 10, 139, "#332237", 2);
  }
  block(0, 121, 320, 5, "#18142b");
  block(0, 122, 320, 1, "#b58358");
  block(0, 126, 320, 2, "#5e493e");
  for (let i = 0; i < 6; i++) {
    const x = r(f * 254) - 43 - 39 * i;
    block(x, 109, 38, 12, "#17132a");
    block(x + 1, 108, 35, 1, "#ffdb83");
    block(x + 1, 110, 36, 8, "#a14c34");
    for (let j = 0; j < 8; j++) {
      block(x + 2 + 4 * j, 111, 3, 5, (j + 3 * i) % 5 === 0 ? "#533144" : "#fff7bf");
      if ((j + i) % 3) block(x + 4 * j + 3, 114, 1, 2, "#3f2539");
    }
    if (!i) {
      block(x + 34, 113, 4, 4, cream);
      glow(x + 38, 114, 19, "#ffa851", 0.6);
    }
    block(x + 2, 118, 33, 1, "#e3a25d");
    glow(x + 15, 114, 15, "#ff9e55", 0.28);
  }
}
function policeCamera(w, e) {
  // The body is the very one in the pawnbroker's window. The player's view never
  // leaves the strap. Bo cannot vouch for what Mags saw from the other side.
  const tug = w.id === "mem.grab";
  const x = tug ? 109 - r(33 * clamp(e * 3, 0, 1)) : 106 + r(Math.sin(e * 2.25) * 3);
  const y = tug ? 53 : 60;
  line(x + 13, y + 7, 187, 3, ink, 5);
  line(x + 69, y + 9, 199, 4, ink, 5);
  line(x + 15, y + 7, 187, 3, "#ad805c");
  line(x + 70, y + 9, 199, 4, "#ad805c");
  glow(x + 38, y + 31, 73, "#f2aa72", 0.18);
  part("pawnClosed", x, y, 75, 53, 83, 62, 1);
  patch([319, 7, 314, 81, 211, 51, 187, 25, 201, -6], ink);
  patch([320, 9, 320, 67, 214, 44, 196, 22, 207, -4], "#263355");
  for (let i = 0; i < 2; i++) line(234 + i * 6, 11, 222 + i * 6, 47, "#d39b55", 2);
  for (let i = 0; i < 4; i++) {
    oval(194 + i * 5, 15 + i * 7, 13, 6, black);
    oval(194 + i * 5, 13 + i * 7, 12, 5, "#48405c");
  }
  block(194, 10, 4, 21, "#47322d");
  line(196, 11, 196, 29, "#cbb48b");
  for (let j = 0; j < 3; j++) {
    line(188 + j * 5, 11 + j * 7, 196 + j * 4, 10 + j * 7, "#8b7c8b");
  }
  line(222, 13, 306, 26, "#4a5370", 2);
  patch([250, 34, 291, 46, 309, 65, 250, 55], "#142038");
  for (let i = 0; i < 2; i++) {
    oval(217, 19 + 10 * i, 3, 3, "#08091a");
    oval(216, 18 + 10 * i, 2, 2, "#cb985f");
  }
  const h = tug ? 68 : -39;
  const reach = tug ? 58 : 0;
  patch(
    [
      0,
      98 + 15 * (1 - Number(tug)),
      57,
      107,
      110 + h,
      85 - h * 0.8,
      147 + h,
      108 - h * 0.8,
      85,
      154,
      0,
      154
    ],
    "#111122"
  );
  patch([52, 120, 117 + h, 91 - h * 0.8, 132 + h, 106 - h * 0.8, 71, 147], "#312848");
  patch([0, 126 - reach / 4, 73, 116 - reach / 4, 94, 133 - reach / 6, 81, 149, 0, 151], "#436132");
  patch([0, 124 - reach / 4, 68, 115 - reach / 4, 42, 128, 0, 140], "#86983b");
  line(69, 116 - reach / 4, 80, 142, "#98a849", 3);
  for (let j = 0; j < 4; j++) {
    const y0 = 102 + j * 6 - h * 0.81;
    line(117 + h, y0 + 7, 147 + h + 4 * Math.sin(j), y0, "#08071a", 8);
    line(119 + h, y0 + 4, 145 + h + 4 * Math.sin(j), y0, "#373353", 3);
  }
}
function countyDesk(shot, id, e) {
  const ticket = shot === "ticket",
    cell = shot === "cell";
  if (cell) {
    wash(0, 0, W, H, "#172237", "#563849");
    const n = id === "mem.free" ? 14 : Math.min(14, 1 + Math.floor(e * 7));
    block(121, 15, 171, 87, "#111228");
    wash(125, 19, 162, 79, "#7ba8af", "#ffcb95");
    g.drawImage(images.beforeTrain, 24, 28, 265, 82, 125, 47, 162, 51);
    wash(125, 19, 162, 79, "#83cdd650", "#f688423d");
    shade("#2a21343d");
    for (let y = 16; y < 109; y += 12)
      for (let x = 0; x < 119; x += 38) {
        block(x, y, 36, 1, "#11172b82");
        block(x + (y % 24 === 4 ? 17 : 0), y, 1, 12, "#0a092576");
      }
    stipple(0, 0, 320, 138, 840, ["#44354438", "#c7eaf026"]);
    patch([122, 103, 298, 103, 259, 142, 80, 142], "#ffcf773b");
    for (let i = 0; i < 7; i++) {
      block(133 + i * 24, 17, 6, 84, "#121325");
      block(139 + i * 24, 21, 1, 75, "#8b694e");
      patch(
        [133 + i * 24, 101, 139 + i * 24, 101, 100 + i * 24, 140, 91 + i * 24, 140],
        "#0a0e23bb"
      );
    }
    block(116, 98, 180, 6, "#171126");
    for (let i = 0; i < n; i++) {
      const k = i % 5,
        x = 22 + Math.floor(i / 5) * 27 + 4 * k;
      if (k === 4) line(x - 18, 80, x + 1, 66, paper, 2);
      else line(x, 65 + (i % 3), x - 2, 83 - (i % 4), paper);
    }
    return;
  }
  wash(0, 0, 320, 180, ticket ? "#90422a" : "#393d4b", "#190f20");
  for (let i = 0; i < 20; i++) block(0, 5 + i * 8, 320, 1, "#1108202a");
  glow(190, 53, 150, "#ffbf6b", 0.36);
  g.save();
  g.translate(162, 79);
  block(-109, -52, 225, 118, "#1c1325");
  block(-112, -55, 225, 118, ticket ? paper : "#ccc6ae");
  stipple(-112, -55, 225, 118, 1500, ["#60253a13", "#61583a19"]);
  textAt(ticket ? "PAWN & LOAN" : "COUNTY    /    INTAKE", 0, -46, ink, 1, "center");
  block(-105, -31, 210, 2, ink);
  const labels = ticket
    ? [
        ["ONE CAMERA", "BLACK"],
        ["40 MARKS", "PAID"],
        ["Ticket  41-987", "Keep dry"]
      ]
    : [
        ["01   MAGS", "RELEASED"],
        ["02   BO CROWMAN", "HELD"],
        ["EFFECTS", "1 CAMERA"]
      ];
  labels.forEach(([key, value], i) => {
    const top = -22 + i * 16;
    textAt(key, -97, top, ink);
    textAt(value, 93, top, ink, 0, "right");
    block(-98, top + 10, 192, 1, "#9e8169");
  });
  const stamp = "#962942";
  edge(26, 25, 68, 21, stamp);
  edge(28, 27, 64, 17, stamp);
  textAt(ticket ? "PAID" : "FILED", 60, 32, stamp, 1, "center");
  g.restore();
}
function doorLight(shot, id, e) {
  block(0, 0, 320, 180, "#221228");
  for (let i = 0; i < 10; i++) {
    block(i * 34, 8, 33, 97, "#412134");
    block(i * 34, 8, 1, 96, "#7a3b3a");
  }
  block(0, 95, 320, 8, "#140f1d");
  block(0, 103, 320, 2, "#f5af52");
  patch([82, 105, 235, 105, 293, 152, 27, 152], "#dc754350");
  for (let x = 24; x < 318; x += 35) {
    block(x, 12, 2, 79, "#f4875420");
    block(x + 5, 35, 1, 44, "#f16a3822");
    block(x, 108, 1, 30, "#13082665");
  }
  block(0, 84, 320, 4, "#301728");
  block(0, 85, 320, 1, "#c3875d");
  stipple(0, 4, 320, 130, 750, ["#ffdf7120", "#09042140"]);
  glow(161, 101, 93, "#ef8b47", 0.32);
  anchored("prop_nest_plant_flower", 260, 108);
  const light = shot === "open";
  if (!light) {
    for (let x of [122, 177]) {
      block(x, 87, 10, 16, black);
      oval(x + 3, 101, 12, 3, black);
    }
  }
  if (shot === "open") {
    const width = r(57 + clamp(e, 0, 1) * 96);
    block(165 - width / 2, 0, width, 109, "#ffdd97");
    glow(165, 69, 108, "#f99346", 0.74);
    g.save();
    g.translate(165, 121);
    g.scale(2.6, 2.6);
    actor("mags_idle", 0, 0, point(0, 1));
    g.restore();
    for (let x of [133, 188]) {
      block(x - 4, 84, 20, 18, "#b55949");
      block(x - 3, 85, 17, 15, paper);
      edge(x + 11, 88, 10, 9, paper);
      block(x - 4, 83, 21, 3, cream);
      block(x - 3, 84, 18, 1, "#61332c");
      block(x - 3, 94, 17, 2, "#de6538");
      steam(x + 4, 82, cream);
    }
    if (id === "mem.crumb") {
      block(120, 106, 89, 2, ink);
      oval(160, 116, 45, 10, "#ddb477");
      oval(160, 114, 43, 9, paper);
      oval(160, 114, 33, 6, "#e9bf83");
      oval(160, 111, 23, 6, "#bd6228");
      oval(160, 109, 22, 5, "#ffbc54");
      patch([168, 103, 172, 109, 166, 111, 170, 115, 188, 115, 188, 103], "#efcf95");
      for (let j = 0; j < 8; j++) block(143 + 3 * j, 107 + ((j * 3) % 5), 2, 2, "#994428");
    }
  } else if (id === "mem.second") {
    const progress = clamp(e * 1.5, 0.1, 1);
    block(86, 103, 145, progress * 34, paper);
    for (let i = 0; i < 3; i++) sprite(picks[i], 91 + i * 46, 105, 43, progress * 25);
  }
}
const picks = ["hotel_08", "tannery_03", "hotel_05"];
function contactProof(w) {
  grid(320, 180, true);
  sheet(11, 22, 297, 109);
  textAt("CONTACT   /   MAGS", 23, 31, ink, 1);
  textAt("PICK ONE", 294, 33, "#943143", 0, "right");
  block(15, 51, 288, 72, black);
  for (let j = 0; j < 29; j++) for (let y of [54, 115]) block(20 + j * 10, y, 5, 4, "#cc9561");
  const which = w.id === "mem.pick" ? w.index : w.id === "mem.edit" ? -1 : w.selection;
  for (let j = 0; j < 3; j++) {
    const x = 19 + 95 * j;
    sprite(picks[j], x, 61, 90, 50);
    if (which === j) {
      edge(x - 2, 59, 94, 54, gold);
      edge(x - 1, 60, 92, 52, gold);
      if (!w.options) {
        g.beginPath();
        g.ellipse(x + 45, 86, 49, 31, -0.16, 0, PI * 2);
        g.lineWidth = 2;
        g.strokeStyle = "#ed4b34";
        g.stroke();
      }
    }
    if (w.options) hit(x, 55, 92, 63, () => activate(j), j);
  }
}
function patrolCar() {
  patch([206, 96, 237, 67, 306, 67, 328, 85, 337, 138, 192, 138, 184, 107], black);
  patch([210, 94, 239, 69, 303, 69, 322, 86, 326, 128, 195, 128, 189, 109], "#232138");
  block(239, 68, 65, 2, "#836579");
  patch([217, 94, 241, 72, 262, 72, 254, 94], "#526086");
  patch([258, 94, 266, 72, 298, 72, 304, 94], "#384566");
  patch([263, 92, 283, 72, 276, 72, 260, 90], "#976c813d");
  block(204, 96, 116, 2, "#927184");
  block(228, 101, 92, 32, "#c2b499");
  block(226, 100, 94, 3, "#d09c48");
  block(250, 99, 3, 32, ink);
  block(305, 99, 2, 34, ink);
  block(253, 106, 10, 2, ink);
  block(255, 106, 6, 1, cream);
  textAt("COUNTY", 280, 115, "#222342", 0, "center");
  block(208, 102, 20, 6, "#794a47");
  block(210, 103, 15, 2, gold);
  block(188, 110, 20, 5, "#ffe391");
  glow(190, 114, 49, "#ffde81", 0.59);
  oval(224, 134, 17, 17, black);
  oval(224, 134, 11, 11, "#5e5364");
  oval(224, 134, 8, 8, "#2b2839");
  oval(224, 134, 6, 6, "#ae917b");
  block(256, 63, 23, 5, ink);
  block(259, 59, 17, 7, "#b12e50");
  block(261, 59, 8, 3, "#ff7758");
  glow(268, 64, 28, "#d1383c", 0.38);
}
function shopGlass(id) {
  sprite("pawnOpen", 0, 0);
  if (!["pawn.pair", "pawn.thursday", "pawn.thursday2"].includes(id)) return;
  g.save();
  clipped(30, 31, 260, 108, () => {
    block(30, 31, 260, 108, "#1c143444");
    g.save();
    g.globalAlpha = 0.53;
    g.translate(301, 0);
    g.scale(-1, 1);
    g.drawImage(images.hotel_07, 78, 15, 96, 143, 27, 32, 85, 120);
    g.restore();
    fade(0.56, () =>
      g.drawImage(images[personalImage(p.pose || 0)], 55, 31, 188, 132, 40, 32, 128, 100)
    );
    patch([69, 32, 83, 32, 149, 140, 127, 140], "#e8ddff31");
    patch([234, 31, 237, 31, 283, 136, 279, 136], "#f1f8ff48");
  });
  g.restore();
}
