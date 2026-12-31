// The print is a keepsake. Its pose is saved, so opening it from an older
// chapter, a print sleeve or the wall produces exactly the same photograph.
const firstFrame = "mags_thursday";
caption[firstFrame] = "Thursday";
function drawCourier(pose, stop) {
  const shut = pose === 1,
    box = pose === 2;
  // Painted with hard edges on the same native pixel grid as the walks.
  const poly = (c, ...pts) => patch(pts, c),
    d = "#0d0d23",
    pl = "#242042",
    mid = "#353262",
    cool = "#757bd0",
    rim = "#ffcf80";
  if (stop === "stall") {
    // Glazed shop front, umbrellas and pools of reflected signage.
    wash(0, 0, 320, 180, "#323071", "#b14d69");
    g.drawImage(images.street_thursday_empty, 382, 102, 313, 174, 0, 0, 320, 180);
    wash(0, 0, 320, 180, "#120f43a1", "#14072830");
    for (let i = 0; i < 6; i++) {
      const x = 210 + i * 23;
      block(x, 52 + (i % 2) * 9, 19, 84, "#242052");
      for (let j = 0; j < 5; j++) block(x + 4, 64 + j * 11, 8, 5, j % 3 ? gold : "#a096ee");
    }
    // A striped canopy. Cold rain in the distance, warm lights on Bo's left.
    for (let i = 0; i < 9; i++) {
      const x = -19 + 45 * i;
      poly(i % 2 ? "#dd3462" : "#ffe5b2", x + 24, 0, x + 59, 0, x + 45, 22, x, 22);
      block(x, 21, 45, 9, i % 2 ? "#972343" : "#e78766");
      oval(x + 22, 28, 22, 6, i % 2 ? "#bd234c" : "#ffbb81");
    }
    block(0, 2, 320, 1, "#27183155");
    festoon(0, 24, 244, 14, d, true);
    for (let i = 0; i < 92; i++) {
      let x = 7 + ((i * 71) % 315),
        y = 37 + ((i * 53) % 140);
      block(x, y, 1, 3 + (i % 5), i % 3 === 1 ? "#fee0a36d" : "#afdeff4c");
    }
    glow(256, 86, 83, "#f89762", 0.71);
    glow(88, 60, 58, "#ffaa4e", 0.44);
    for (const [x, y, c] of [
      [242, 67, gold],
      [267, 81, "#ff8b73"],
      [285, 102, "#91aaff"],
      [252, 111, paper],
      [18, 96, blue],
      [58, 72, paper]
    ]) {
      glow(x, y, 17, c, 0.82);
      oval(x, y, 3, 3, c + "ba");
    }
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 22;
      block(x, 116, 2, 64, d);
      oval(x + 2, 119, 10, 13, d);
      oval(x, 116, 8, 10, [mint, "#ff9053", gold][i]);
      block(x, 115, 6, 6, d);
    }
  } else {
    const backdrop = {
      pip: "row_01",
      pell: "letter_photo_colour",
      tea: "row_03",
      works: "tannery_05",
      shoes: "nest_03_street",
      bridge: "row_02"
    }[stop];
    sprite(backdrop, 0, 0, 320, 180);
    shade("#10092345");
    if (stop === "shoes") {
      block(11, 17, 85, 28, ink);
      edge(12, 18, 83, 26, pink);
      textAt("SHOES", 53, 27, gold, 1, "center");
      anchored("boot", 272, 128);
    }
    if (stop === "pell") sprite("fire_escape", -20, 0, 114, 182);
    glow(56, 91, 66, "#ffa248", 0.44);
  }
  // Olive oilskin, shoulder seam, satchel and collar.
  poly(d, 62, 180, 70, 147, 83, 132, 104, 122, 109, 96, 181, 96, 205, 125, 224, 137, 244, 180);
  poly("#253427", 66, 180, 74, 148, 94, 129, 156, 106, 198, 125, 220, 139, 238, 180);
  poly("#476126", 68, 180, 78, 147, 98, 131, 150, 119, 146, 180);
  poly("#708831", 78, 150, 98, 131, 128, 126, 86, 153, 77, 178, 69, 178);
  poly("#253e2b", 114, 149, 143, 132, 161, 177, 108, 180);
  poly("#17252b", 171, 116, 206, 135, 208, 180, 151, 180);
  poly("#3d5d32", 172, 114, 208, 134, 194, 165, 186, 146);
  line(208, 134, 224, 145, rim);
  line(224, 145, 239, 179, "#ff8a4a", 2);
  poly("#9f5227", 81, 134, 92, 128, 136, 180, 111, 180);
  line(89, 132, 129, 180, "#e89443", 3);
  line(81, 136, 112, 180, "#341729", 3);
  poly("#d88c48", 89, 157, 106, 144, 113, 152, 97, 166);
  poly("#653225", 94, 157, 105, 149, 108, 152, 97, 161);
  for (let i = 0; i < 4; i++) block(118 + i * 9, 160 + i * 3, 4, 1, "#8ca45c");
  // Feathered silhouette, including the ragged feathers below the jaw.
  g.save();
  if (shut) g.translate(0, 4);
  if (box) g.translate(-3, -3);
  poly(
    d,
    83,
    70,
    88,
    51,
    99,
    41,
    102,
    30,
    119,
    36,
    133,
    29,
    151,
    30,
    177,
    39,
    200,
    57,
    209,
    77,
    203,
    104,
    195,
    120,
    183,
    127,
    185,
    145,
    172,
    139,
    167,
    158,
    151,
    147,
    137,
    156,
    129,
    134,
    118,
    141,
    114,
    126,
    104,
    125,
    97,
    111,
    88,
    110,
    92,
    99,
    83,
    96,
    88,
    87,
    79,
    84
  );
  poly(
    pl,
    85,
    78,
    93,
    52,
    113,
    36,
    148,
    33,
    178,
    45,
    205,
    70,
    193,
    114,
    177,
    126,
    180,
    138,
    170,
    134,
    165,
    151,
    150,
    139,
    140,
    147,
    126,
    123,
    118,
    130,
    104,
    113,
    94,
    108,
    98,
    103,
    87,
    95,
    94,
    91
  );
  poly(
    "#2f2a59",
    88,
    80,
    96,
    60,
    120,
    45,
    173,
    52,
    192,
    74,
    170,
    98,
    140,
    103,
    114,
    97,
    96,
    90
  );
  poly(
    "#121427",
    103,
    104,
    138,
    111,
    173,
    96,
    194,
    101,
    180,
    121,
    172,
    116,
    164,
    139,
    151,
    133,
    146,
    141,
    137,
    127,
    128,
    134,
    125,
    119,
    115,
    122
  );
  poly("#463b7d", 88, 73, 98, 54, 131, 46, 176, 51, 143, 69, 124, 90, 100, 87);
  poly("#6257a2", 89, 78, 96, 57, 113, 48, 137, 53, 110, 78, 97, 74);
  poly("#312659", 111, 89, 152, 62, 173, 64, 155, 91, 119, 102, 125, 95);
  for (let i = 0; i < 19; i++) {
    const x = 98 + ((i * 13) % 50),
      y = 72 + ((i * 11) % 37);
    line(x, y, x + 3 + (i % 5), y - 4, (i % 2 ? "#8472cd" : "#11163d") + "8a");
  }
  // Eye and little reflections from the bulbs behind Mags.
  poly("#19132a", 134, 76, 161, 62, 182, 79, 168, 95, 146, 94);
  if (shut) {
    line(145, 85, 157, 80, "#100d1b", 4);
    line(157, 80, 171, 84, "#100d1b", 4);
    line(147, 89, 159, 85, "#776abc", 2);
  } else {
    oval(159, 79, 14, 13, "#8b86b7");
    oval(159, 78, 13, 12, "#faf4e1");
    const ex = box ? 154 : 163,
      ey = box ? 81 : 77;
    oval(ex, ey, 9, 10, d);
    oval(ex - 1, ey, 7, 8, "#19162b");
    block(ex - 4, ey - 6, 4, 4, cream);
    block(ex + 4, ey + 2, 2, 2, "#a7c9f7");
    line(142, 71, 158, 64, "#ab9aef", 2);
  }
  // Long graphite bill, sharp reflected rim and a sliver of the smile.
  poly(
    "#0a091b",
    169,
    88,
    181,
    77,
    199,
    73,
    218,
    79,
    236,
    90,
    251,
    103,
    253,
    112,
    245,
    115,
    227,
    113,
    204,
    122,
    179,
    118,
    170,
    105,
    164,
    102
  );
  poly(
    "#69658a",
    171,
    89,
    186,
    78,
    199,
    76,
    219,
    82,
    236,
    95,
    250,
    108,
    243,
    111,
    220,
    108,
    187,
    107,
    171,
    101
  );
  poly("#928cab", 180, 85, 197, 77, 215, 82, 244, 103, 225, 96, 211, 90);
  poly("#484764", 171, 96, 186, 94, 208, 99, 234, 107, 187, 105, 173, 102);
  poly("#47405e", 176, 107, 196, 111, 227, 112, 206, 118, 185, 117);
  if (shut) poly("#cf7459", 175, 104, 194, 108, 224, 111, 198, 114, 185, 112);
  line(198, 76, 218, 82, "#ffeda5", 2);
  line(218, 82, 247, 103, "#fbba80", 2);
  block(189, 84, 6, 3, "#211933");
  block(194, 83, 4, 2, "#453352");
  line(176, 114, 187, 120, "#757ebc", 1);
  line(207, 116, 220, 113, "#cbb0af");
  // A blue cap with a brass pin and the unmistakable crumbs.
  poly(
    "#100f28",
    80,
    77,
    80,
    57,
    88,
    41,
    109,
    27,
    129,
    22,
    151,
    23,
    176,
    33,
    190,
    43,
    205,
    40,
    221,
    43,
    222,
    47,
    195,
    55,
    149,
    60,
    119,
    70,
    96,
    84
  );
  poly(
    "#3f3b83",
    83,
    72,
    84,
    57,
    91,
    43,
    111,
    29,
    130,
    25,
    153,
    27,
    173,
    35,
    186,
    46,
    140,
    55,
    100,
    74
  );
  poly("#5755a1", 85, 63, 89, 49, 100, 40, 128, 26, 144, 28, 131, 38, 126, 50, 113, 58);
  poly(
    "#252250",
    84,
    71,
    100,
    66,
    145,
    48,
    186,
    44,
    203,
    42,
    219,
    44,
    207,
    48,
    167,
    53,
    120,
    64,
    97,
    80
  );
  line(99, 64, 143, 48, cool, 2);
  line(144, 48, 193, 42, cool, 2);
  line(112, 29, 132, 24, "#a7b7fa", 2);
  line(92, 42, 112, 29, "#bbb8db", 2);
  line(131, 24, 154, 26, "#ffdc99", 2);
  line(154, 27, 173, 35, rim, 2);
  line(143, 29, 134, 42, mid);
  line(134, 42, 134, 51, mid);
  oval(108, 62, 6, 6, "#190f26");
  oval(108, 61, 5, 5, "#a76232");
  block(106, 58, 4, 4, "#ffcc64");
  for (const [x, y, w] of [
    [119, 31, 5],
    [128, 34, 4],
    [118, 39, 3],
    [135, 30, 2],
    [124, 36, 2],
    [113, 37, 2],
    [104, 44, 3]
  ]) {
    block(x, y + 1, w, 3, "#602d25");
    block(x, y, w, 3, gold);
    block(x, y, 2, 1, cream);
  }
  g.restore();
  // A corner of the next delivery is still in frame.
  g.save();
  g.translate(box ? 26 : 1, box ? -36 : 0);
  poly("#432033", -28, 163, 45, 138, 86, 149, 90, 231, -28, 231);
  poly("#be6a39", -28, 165, 46, 141, 82, 151, 85, 229, -28, 231);
  poly("#f8b86a", -28, 165, 45, 141, 83, 151, 17, 176);
  poly("#ad5932", 19, 176, 83, 151, 84, 225, 22, 224);
  line(12, 151, 47, 165, paper, 2);
  line(47, 165, 49, 227, paper, 2);
  line(-17, 162, 30, 182, paper, 2);
  if (box) {
    block(54, 170, 24, 23, "#ffe7ac");
    textAt("PELL", 56, 175, ink);
  }
  g.restore();
  for (const [x, y] of [
    [135, 154],
    [86, 72],
    [107, 91],
    [110, 120],
    [212, 147],
    [148, 132],
    [81, 97],
    [235, 163],
    [129, 60]
  ]) {
    block(x, y, 1, 3, "#adcfff");
    block(x + 1, y + 2, 1, 1, paper);
  }
  stipple(0, 0, 320, 180, 2800, ["#f7d6cc16", "#ffdcb420", "#0c08222f"], 1);
  glow(75, 83, 59, "#6667df", 0.24);
  glow(228, 72, 29, "#ffb05d", 0.16);
}
function personalImage(pose, stop = p?.portraitStop || "stall") {
  const key = firstFrame + "_" + stop + "_" + pose;
  if (!images[key]) images[key] = painted(320, 180, () => drawCourier(pose, stop));
  return key;
}
function personalPrint() {
  return {
    id: firstFrame,
    pic: personalImage(p.pose || 0),
    person: true,
    private: true,
    day: 0,
    ready: true,
    stars: 0,
    spot: "hubs",
    author: "Mags"
  };
}
function recoverPrint() {
  const a = photo(firstFrame);
  if (a) a.pic = personalImage(p.pose || 0);
  else if (flag("develop1") || p.issues.length) p.photos.unshift(personalPrint());
}

const moment = () => (menu?.kind === "moment" ? menu.scene : null);
const elapsedScene = () => Math.max(0, t - (menu?.since ?? t));
function playMoment(scene, next, seconds = 0) {
  if (scene === "waltz") sceneMusic("dance");
  show({ kind: "moment", scene, back: next, seconds });
}
function cueMoment() {
  const w = menu;
  if (w?.kind !== "moment") return;
  const dt = elapsedScene();
  if (w.scene === "click" && !w.shot && dt >= 0.76) {
    w.shot = true;
    event("Photo");
    p.flash = t;
  }
  if (w.seconds && dt >= w.seconds) {
    close();
    w.back();
  }
}
function takeThursday() {
  const choose = (pose) => () => {
    p.pose = pose;
    delete p.pendingPose;
    p.stage = parcels()[0] || "ma";
    p.flags.thursday = true;
    p.choices.push("pose." + pose);
    save();
    playMoment(
      "click",
      () => {
        if (t - (p.flash ?? -1) > 0.9) fx("Photo");
        wc("26 27 28 29 30", () => {
          companion = null;
          done(null, streetGoal().text);
        });
      },
      1.55
    );
  };
  wc("24", () =>
    optionMenu(
      "One for Thursday",
      [0, 1, 2].map((i) => [script(answer([3, 5, 4][i])), choose(i)]),
      null
    )
  );
}
function shareBiscuit() {
  const choose = (i) => () => {
    p.flags.shared = true;
    p.biscuit = i;
    playMoment(
      "share",
      () => say("half." + i + " half.last", () => done("pip", "+2 Marks • One delivery left")),
      1.95
    );
  };
  talk(
    "mags",
    script("half.offer"),
    [
      [script("half.big"), choose(0)],
      [script("half.small"), choose(1)]
    ],
    1
  );
}
function revealThursday(next) {
  if (!seen(firstFrame)) p.photos.unshift(personalPrint());
  playMoment("develop", next);
}
function darkroomReveal(w) {
  const age = elapsedScene(),
    v = prefs.flashSafe || w.finished ? 1 : clamp((age - 0.1) / 2.35, 0, 1);
  // The print stays in the bath until the player picks it up.
  block(0, 0, 320, 180, "#1e091d");
  glow(38, 8, 172, "#fc2519", 0.42);
  for (let i = 0; i < 14; i++) block(i * 25, 0, 2, 180, "#100c232d");
  for (const x of [4, 294]) for (let i = 1; i < 14; i++) block(x, i * 14, 15, 4, "#e2403522");
  block(20, 6, 282, 154, "#0c0813");
  block(21, 5, 278, 151, "#673043");
  edge(23, 7, 274, 147, "#a84943");
  block(28, 12, 264, 138, "#350e25");
  const y = 14 + (prefs.flashSafe ? 0 : Math.sin(age) * 1.2);
  block(45, y + 2, 234, 134, "#1f0a1d");
  block(43, y, 234, 134, "#ffeed0");
  fade(v, () => drawPrint(photo(firstFrame), 48, y + 4, 224, 126));
  fade((1 - v) * 0.68, () => block(29, 12, 262, 137, "#ad261a"));
  for (let i = 0; i < 8; i++) {
    const yy = 25 + ((i * 51) % 113);
    block(31 + ((i * 37) % 200) + Math.sin(age + i) * 6, yy, i * 3 + 4, 1, "#fff3be35");
  }
  if (v === 1) {
    block(6, 12, 61, 12, black);
    textAt("FRAME 01", 11, 15, paper);
    center("Thursday   •   Photo by Mags", 164, paper);
    textAt("▸", 303, 164, gold);
  }
}
function momentScreen(w) {
  const e = elapsedScene(),
    scene = w.scene;
  if (scene === "develop") darkroomReveal(w);
  else if (["radiator", "shelf", "pages", "straighten"].includes(scene)) storyMoment(scene, e);
  else {
    block(0, 0, 320, 8, black);
    block(0, 165, 320, 15, black);
    if (scene === "click") {
      if (e > 0.7 && e < 0.88 && !prefs.flashSafe) shade("#100918cc");
      corners(42, 28, 236, 113);
    }
    if (scene === "goodbye" && e > 1.33) center(script("night.two"), 167, paper);
    if (scene === "quiet") {
      center("Only water.", 167, blue);
      textAt("▸", 303, 167, gold);
    }
  }
  hit(0, 0, 320, 180, () => activate());
}
// A turn in six steps. The feet trade places without changing either collision box.
function waltz(add) {
  const e = elapsedScene(),
    v = clamp((e - 0.22) / 2.6, 0, 1),
    beat = v * 6;
  const progress = v - Math.sin(beat * PI * 2) / (12 * PI);
  const angle = progress * PI * 2;
  const cx = p.x + 0.17,
    cy = p.y - 0.06;
  const lift = 2.5 * Math.abs(Math.sin(beat * PI));
  const sway = 0.31 * Math.sin(angle * 2);
  const x = Math.cos(angle) * 0.89,
    y = Math.sin(angle) * 0.71;
  const stumble = clamp(1 - Math.abs(beat - 4.9) * 2.5, 0, 1);
  const lead = companion.x < p.x ? -1 : 1;
  const bo = { x: cx + sway - x * lead, y: cy - y * lead - 0.08 * stumble };
  const mags = { x: cx + sway + x * lead, y: cy + y * lead };
  const facing = dir(mags.x - bo.x, mags.y - bo.y);
  const moving = v > 0 && v < 1;
  add(bo, (a, b) =>
    actor(
      stumble > 0.55 ? "bo_startled" : moving ? "bo_walk" : "bo_idle",
      a,
      b,
      facing,
      6,
      stumble > 0.55 ? 1 : null,
      lift + 4 * stumble
    )
  );
  add(mags, (a, b) =>
    actor(moving ? "mags_walk" : "mags_idle", a, b, point(-facing.x, -facing.y), 7, null, lift)
  );
}
function gestureFace() {
  if (!companion || !menu) return p.face;
  return dir(companion.x - p.x, companion.y - p.y);
}
function performBo(x, y) {
  const scene = moment(),
    e = elapsedScene();
  if (scene === "click") {
    actor(
      p.pose === 2 ? "bo_idle_parcel" : "bo_idle_nocamera",
      x,
      y,
      p.pose === 2 ? point(0, 1) : point(-1, 0),
      3,
      p.pose === 1 ? 2 : 0
    );
    if (p.pose === 1) block(x - 4, y - 31, 4, 1, "#34245c");
    return true;
  }
  if (scene === "share" || scene === "handoff") {
    actor("bo_interact_nocamera", x, y, gestureFace(), 0, e < 0.24 || e > 1.48 ? 0 : 1);
    return true;
  }
  if (menu?.kind === "signal" && menu.place === "phone") {
    actor("nest_hug", x, y, point(0, 1), 2);
    return true;
  }
  if (scene === "goodbye") {
    actor("bo_idle", x, y, point(-1, 0), 2);
    return true;
  }
  if (isHome() && p.day === 1 && !flag("develop1") && tick < 1.22 && !p.moving && !menu) {
    actor("nest_wetshake", x, y, point(0, 1), 7);
    return true;
  }
  if (isHome() && menu?.kind === "talk" && p.hung) {
    actor("nest_hug", x, y, point(0, 1), 2);
    return true;
  }
  if (!menu && p.cool < 0.1 && !flight && !go && !p.moving && p.cameraDown > t) {
    actor("bo_camera", x, y, p.face, 0, 0);
    return true;
  }
  if (menu?.kind === "talk" && menu.who === "bo" && e < 0.52 && menu.pose === 3) {
    actor(
      flag("camera") ? "bo_startled" : "bo_startled_nocamera",
      x,
      y,
      gestureFace(),
      0,
      e < 0.28 ? 1 : 0
    );
    return true;
  }
  if (
    !p.moving &&
    !menu &&
    !flight &&
    !go &&
    !p.sneak &&
    street() &&
    p.day === 0 &&
    tick % 8 > 7.5 &&
    !prefs.flashSafe
  ) {
    actor("nest_wetshake", x, y, p.face, 9);
    return true;
  }
  return false;
}
function performMags(x, y) {
  const scene = moment(),
    e = elapsedScene(),
    d = dir(p.x * 16 + 8 - x, p.y * 16 + 14 - y);
  const holds = !flag("camera") || menu?.beforeGift || (scene === "handoff" && e < 0.62);
  if (scene === "goodbye") {
    actor("mags_walk", x, y, point(-1, 0), 7);
    return;
  }
  const gesture =
    scene === "share" ||
    scene === "handoff" ||
    (menu?.kind === "talk" && menu.who === "mags" && e < 0.78 && menu.pose !== 3);
  if (gesture) {
    g.save();
    g.translate(r(x), r(y));
    if (d.x < 0) g.scale(-1, 1);
    part(holds ? "mags_point_camera" : "mags_point", -24, -54, 0, 0, 48, 56);
    g.restore();
  } else {
    const walk = companion.walk && !menu;
    actor(
      (walk ? "mags_walk" : "mags_idle") + (holds ? "_camera" : ""),
      x,
      y,
      walk ? companion.face : d,
      walk ? 7 : 2
    );
  }
  if (scene === "click" || scene === "handoff" || scene === "share") {
    const bx = p.x * 16 + 8,
      by = p.y * 16 + 14,
      sign = bx > x ? 1 : -1;
    if (scene === "click") {
      const yy = r(y - 22 - 13 * Math.sin((clamp(e / 0.6, 0, 1) * PI) / 2));
      const xx = x + sign * 9;
      block(xx - 6, yy - 5, 13, 10, ink);
      block(xx - 5, yy - 4, 11, 3, "#817b99");
      oval(xx + sign * 4, yy, 4, 5, "#d7a175");
      oval(xx + sign * 4, yy, 3, 4, "#24243e");
      block(xx + sign * 4, yy - 2, 2, 2, cream);
      if (e > 0.72 && e < 0.86 && !prefs.flashSafe) glow(xx, yy, 48, paper, 0.9);
    } else {
      const k = clamp((e - 0.25) / 1.1, 0, 1);
      if (scene === "handoff") {
        const a = mix(x, bx, k),
          b = mix(y, by, k) - 20 - 7 * Math.sin(PI * k);
        block(a - 6, b - 5, 13, 10, ink);
        block(a - 6, b - 6, 13, 3, blue);
        oval(a, b, 4, 4, cream);
        oval(a, b, 3, 3, ink);
      } else {
        const a = (x + bx) / 2,
          b = (y + by) / 2 - 22;
        for (let side of [-1, 1]) {
          const w = side === (p.biscuit ? sign : -sign) ? 5 : 3;
          block(a + side * (3 + 8 * k) - w / 2, b, w, 5, "#e4963b");
          block(a + side * (3 + 8 * k) - w / 2, b, w, 1, paper);
        }
        if (k > 0 && k < 1)
          for (let i = 0; i < 6; i++)
            block(a - 4 + ((i * 17) % 9), b + 5 + k * k * 17 + (i % 4), 1, 1, gold);
      }
    }
  }
}
