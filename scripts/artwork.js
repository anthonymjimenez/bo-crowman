// Compose the camera plates once, including a second exposure at the exact gallery viewpoint.
function prepareChapterArt() {
  if (images.marchSky) return;
  const plate = (id, draw) => (images[id] = painted(W, H, draw));
  const lastMarch = painted(W, H, () => {
    sprite("ashcombe_13", 0, 0);
    // The old roof interrupts the two shafts of light from the demolition site.
    const x = 119;
    g.drawImage(images.ashcombe_13, 172, 54, 72, 76, 82, 54, 72, 76);
    for (const side of [-1, 1]) {
      const sx = side === 1 ? 143 : 76;
      block(sx, 78, 19, 47, "#22192b");
      block(sx, 76, 19, 3, "#654136");
      block(sx + 2, 73, 14, 3, "#362436");
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 7; j++)
          block(sx + 3 + i * 5, 82 + j * 6, 2, 3, (i + j) % 3 ? "#78504b" : "#ffb568");
    }
    block(x - 27, 62, 54, 65, "#282037");
    block(x - 23, 58, 46, 6, "#291b30");
    block(x - 2, 34, 1, 16, "#bc7657");
    patch([x - 1, 34, x + 9, 36, x - 1, 39], "#dd5c51");
    oval(x, 57, 14, 14, "#4b2a38");
    oval(x, 56, 12, 12, "#ac6840");
    for (let j = -2; j < 3; j++) line(x + j, 44, x + 5 * j, 58, "#69313c");
    block(x - 15, 56, 30, 5, "#352133");
    for (let j = 0; j < 7; j++) {
      const y = 71 + j * 7;
      block(x - 27, y - 2, 54, 1, "#604050");
      for (let i = 0; i < 9; i++) {
        const a = x - 25 + i * 6;
        block(a, y, 4, 5, "#100f24");
        block(a + 1, y, 2, 4, (i * 3 + j * 7) % 5 < 2 ? "#ffcc7d" : "#76484b");
        block(a, y + 1, 3, 1, "#37223477");
      }
    }
    block(90, 59, 58, 10, "#5f3833");
    block(89, 58, 60, 1, "#d3945f");
    textAt("THE PERCH", x, 60, gold, 0, "center");
    glow(x, 62, 24, "#ed8a40", 0.25);
    block(108, 116, 22, 10, "#150e25");
    block(106, 114, 26, 2, "#ba7447");
    for (let i = 0; i < 5; i++) block(108 + i * 5, 116, 2, 10, "#bd8153");
    g.drawImage(images.ashcombe_13, 77, 126, 90, 18, 77, 126, 90, 18);
  });
  images.beforeTrain = lastMarch;
  plate("marchSky", () => {
    g.save();
    g.filter = "grayscale(1) sepia(0.25) brightness(1.32)";
    g.drawImage(lastMarch, 0, 0);
    nightTrain(1);
    g.restore();
    shade("#ddc4a611");
    stipple(0, 0, 320, 180, 1750, ["#fffbe618", "#120b211d", "#fff6d212"]);
    for (const x of [16, 215, 288]) block(x, 0, 1, 180, "#fffbe614");
  });
  for (let i = 1; i <= 13; i++) {
    const id = "ashcombe_" + String(i).padStart(2, "0");
    const [cx, cy] = [
      [160, 90],
      [157, 98],
      [153, 95],
      [180, 88],
      [160, 82],
      [215, 73],
      [160, 87],
      [120, 90],
      [158, 88],
      [156, 103],
      [165, 94],
      [171, 100],
      [207, 87],
      [120, 96]
    ][i];
    // Where A provides the full render, sample the original lens rather than a blown-up game frame.
    for (const z of [1, 2, 3]) {
      const f = [0, 1, 1.32, 1.86][z];
      const x = clamp(cx - 160 / f, 0, 320 - 320 / f),
        y = clamp(cy - 90 / f, 0, 180 - 180 / f);
      const source = (z > 1 && images[id + "_beauty_1280"]) || images[id];
      const scale = source.width === 1280 ? 4 : 1;
      if (z > 1)
        plate(id + "_x" + z, () =>
          g.drawImage(
            source,
            x * scale,
            y * scale,
            (320 * scale) / f,
            (180 * scale) / f,
            0,
            0,
            W,
            H
          )
        );
      if (i === 13 && z > 1)
        plate("marchSky_x" + z, () =>
          g.drawImage(images.marchSky, x, y, 320 / f, 180 / f, 0, 0, W, H)
        );
    }
  }
  makeClubCast();
  // Both shift notices share the same paper. Someone changed the start time in pencil.
  for (const id of ["rotaEarly", "rotaLate", "rotaMags"])
    plate(id, () => {
      const changed = id !== "rotaEarly";
      sprite("hotel_04", 0, 0);
      shade("#130c24a0");
      block(47, 15, 234, 152, black);
      block(43, 10, 234, 152, "#733f33");
      block(48, 15, 224, 142, "#392039");
      block(57, 18, 206, 138, "#e7c998");
      stipple(57, 18, 206, 137, 600, ["#67131219", "#fbf0b92c"]);
      textAt("GILDED PERCH", 160, 25, ink, 1, "center");
      textAt("FRIDAY   •   LAST SHIFT", 160, 40, "#813b3f", 0, "center");
      for (const [i, role] of ["RECEPTION", "PORTER", "LAUNDRY", "NIGHT WATCH"].entries()) {
        const y = 56 + i * 14;
        textAt(role, 67, y, ink);
        textAt(["NELL", "ARTHUR", "BESS", "CHIEF"][i], 158, y, ink);
        textAt("6 AM", 222, y, ink);
        block(64, y + 9, 192, 1, "#997160");
        if (i < 3) line(65, y + 5, 251, y + 1, "#922937", 2);
      }
      textAt("DEMOLITION", 68, 125, ink);
      textAt("6 AM", 157, 125, ink);
      if (changed) {
        line(153, 131, 182, 123, "#a52428", 2);
        textAt("3 AM", 213, 122, "#a52428", 1);
        chalkFoot(247, 148, "#782941");
      }
      sprite("tape_yellow", 144, 6);
      if (id === "rotaMags") {
        actor("mags_point", 271, 146, point(-1, 0));
        glow(258, 118, 33, "#ffc866", 0.3);
      }
    });
  plate("officeDates", () => {
    sprite("tannery_06", 0, 0);
    sprite("site_dates", 212, 119, 42, 22);
    chalkFoot(296, 113, paper);
  });
  for (const id of ["pawnOpen", "pawnClosed"])
    plate(id, () => {
      const open = id === "pawnOpen";
      block(0, 0, 320, 180, ink);
      g.drawImage(
        images[(open ? "sunday" : "thursday") + "_3_street"],
        463,
        187,
        85,
        48,
        0,
        0,
        320,
        180
      );
      shade("#0f08246c");
      glow(160, 98, 114, "#ffbb68", 0.53);
      block(29, 9, 262, 22, black);
      textAt(
        open ? "PAWN & LOAN   ·   OPEN" : "PAWN & LOAN   ·   CLOSED",
        160,
        14,
        open ? mint : gold,
        1,
        "center"
      );
      block(41, 145, 240, 5, "#301e32");
      block(44, 143, 232, 2, "#f8c184");
      block(62, 122, 115, 21, "#321e30");
      block(60, 120, 119, 4, "#d7945a");
      block(105, 53, 29, 9, ink);
      block(85, 58, 18, 5, black);
      block(82, 61, 69, 11, "#d1b289");
      block(75, 66, 82, 49, black);
      block(77, 68, 78, 7, "#ddb880");
      block(78, 79, 75, 27, "#503034");
      for (const x of [81, 87, 93, 140, 146]) block(x, 79, 2, 27, "#301a2b");
      for (const [i, c] of [ink, "#b69072", "#472e3d", black, "#49608b", "#1b1936"].entries())
        oval(117, 89, 26 - i * 3, 26 - i * 3, c);
      oval(111, 83, 4, 3, cream);
      block(80, 115, 74, 4, "#74504a");
      block(147, 71, 4, 4, "#be2d36");
      line(152, 71, 213, 101, ink);
      block(186, 99, 78, 44, paper);
      textAt("40 MARKS", 225, 108, ink, 1, "center");
      textAt("UNCLAIMED", 225, 126, "#822341", 0, "center");
      patch([18, 0, 39, 0, 135, 160, 114, 160], "#c7ddff22");
      patch([49, 0, 54, 0, 150, 160, 145, 160], "#eaffff24");
    });
}
function chalkFoot(x, y, c) {
  line(x, y, x, y - 12, c, 2);
  line(x - 6, y - 11, x, y - 5, c, 2);
  line(x + 6, y - 11, x, y - 5, c, 2);
}
function drawHillCard() {
  sprite("ashcombe_01", 0, 0);
  glow(208 + Math.sin(t * 1.4) * 4, 103, 13, "#ffcc77", 0.35 + 0.18 * Math.sin(t * 2));
  drizzle(63);
  block(8, 10, 126, 43, "#110c24e0");
  textAt(script("ash.card"), 15, 14, paper, 1);
  textAt("COUNTY ASYLUM", 15, 28, paper);
  textAt("HILL ROAD  •  SAT", 15, 39, gold);
  footer("Enter • Go in", back);
}
// The desk and lens show the slip in context. Reading it opens a typeset copy.
function siteNotice() {
  const x = 48,
    y = 20;
  block(x + 3, y + 4, 224, 114, black);
  block(x, y, 224, 114, "#e0edf5");
  block(x, y, 224, 24, "#95233d");
  textAt("STERLING-HOLT", x + 10, y + 10, cream, 1);
  textAt("SITE DATES", x + 214, y + 10, cream, 1, "right");
  sprite("tape_yellow", 145, y - 5);
  block(x + 97, y + 24, 1, 90, "#b6b2c7");
  const jobs = ["Gilded Perch", "Halvorsen's", "Hill Road", "Rookery Row"];
  const start = ["Fri  6 am", "Tue, before light", "Sun, before light", "—"];
  jobs.forEach((job, i) => {
    const row = y + 32 + i * 22;
    if (i) block(x + 4, row - 8, 216, 1, "#abb9d3");
    textAt(job, x + 10, row, ink, 1);
    textAt(start[i], x + 105, row, ink);
    if (!i) {
      block(x + 103, row + 3, 46, 1, "#bf2442");
      textAt("3 AM", x + 175, row, "#a62139", 1);
    }
  });
}
function drawThought(w) {
  if (w.id === "think.mastrap") port("ma", 12, 88, 4);
  if (["ash.think1", "ash.think2"].includes(w.id)) sprite("ashcombe_01", 0, 0);
  if (w.id === "think.pawn") sprite("pawnClosed", 0, 0);
  if (w.id.startsWith("pawn.") || ["bell.called", "bell.wait", "bell.chips"].includes(w.id))
    shopGlass(w.id);
  if (bellCardVisible(w)) drawBellCard((w.id === "bell.card") !== !!w.flipped);
  if (w.id === "union.rack") drawBackIssues();
  if (["union.sunday", "union.pinned", "gift.club"].includes(w.id)) unionBroadside();
  if (w.id === "gift.place") {
    grid(320, 180, true);
    block(31, 5, 258, 140, "#603332");
    edge(33, 7, 254, 136, gold);
    block(37, 10, 246, 130, paper);
    g.drawImage(images.marchSky, 0, 0, 320, 180, 40, 13, 240, 124);
  }
  if (w.id === "union.ledger") drawLedger();
  if (w.id === "ash.look") drawPrint(photo("frame12"), 0, 0, 320, 180);
  if (w.id === "ash.mural2") sprite("ashcombe_06", 0, 0);
  if (w.id === "ash.bed") sprite("ashcombe_07", 0, 0);
  if (w.id === "seed.dates") {
    grid();
    siteNotice();
  }
  const y = measure(w.line) > 289 ? 146 : 157;
  block(0, y, 320, 180 - y, "#0c091ef5");
  block(9, y + 6, 2, 180 - y - 12, gold);
  wrap(w.line, 17, y + 6, 288, cream, 10);
  textAt("▸", 306, 165, mint);
  if (bellCardVisible(w)) {
    tag(script("bell.turn"), 160, 7, mint);
    hit(0, 0, 320, y, () => turnCard(w));
    hit(0, y, 320, 180 - y, back);
  } else hit(0, 0, 320, 180, back);
}
function skylineReveal() {
  const e = elapsedScene();
  const now = prefs.flashSafe ? +(e > 1.8) : clamp((e - 1.4) / 1.9, 0, 1);
  const a = photo("ashcombe_13");
  drawPrint(a, 0, 0, W, H, true);
  fade(now, () => drawPrint(a, 0, 0, W, H));
  tag(now < 0.5 ? "12   •   LAST MARCH" : "SUNDAY   •   BEFORE LIGHT", 160, 6);
  footer("T • Look again          Enter • Keep both", back);
}
function storyMoment(scene, e) {
  if (scene === "radiator" || scene === "shelf") {
    shade("#120d28b0");
    const carrying = scene === "radiator";
    const x = carrying ? 86 + r(42 * Math.min(1, e / 2.4)) : 112;
    oval(160, 142, 104, 7, "#0e0922");
    if (carrying) part("bo_dee_radiator", x - 56, 31, 112 * (Math.floor(e * 6) % 4), 0, 112, 56, 2);
    else part("bo_lift_pip", x, 31, 0, 0, 48, 56, 2);
    return;
  }
  const issue = scene === "pages" ? p.issues[0] : lastIssue();
  if (scene === "straighten") {
    const k = clamp(e / 1.4, 0, 1);
    g.save();
    g.translate(159, 85);
    g.translate(r((k - 1) * 6), r((1 - k) * 5));
    printedCover(issue, -42, -59, 84);
    g.restore();
    sprite("tape_yellow", 141, 21);
  } else {
    shade("#180c238a");
    printedCover(issue, 36, 22, 93);
    const a = photo(issue.page[1 + Number(e > 1.2)]);
    block(133, 22, 142, 129, paper);
    drawPrint(a, 141, 40, 125, 72);
    textAt(caption[a.id], 205, 126, ink, 1, "center");
    steam(289, 118, "#ffead5");
  }
}
// Hill Road is drawn on the map's 16px grid. Furniture sits on its collision footprint.
function ashClock(x, y, radius) {
  for (const [n, c] of [
    [4, "#170f26"],
    [2, "#765049"],
    [0, "#afbee0"],
    [-3, "#7381af"]
  ])
    oval(x, y, radius + n, radius + n, c);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    line(
      x + Math.cos(a) * (radius - 8),
      y + Math.sin(a) * (radius - 8),
      x + Math.cos(a) * (radius - 3),
      y + Math.sin(a) * (radius - 3),
      ink,
      2
    );
  }
  line(x, y, x - radius * 0.62, y - radius * 0.32, ink, 3);
  line(x, y, x + radius * 0.14, y - radius * 0.8, ink, 2);
  oval(x, y, 3, 3, "#ffc479");
}
function ashWindow(x, y, w, h) {
  block(x - 3, y - 4, w + 6, h + 7, "#141225");
  wash(x, y, w, h, "#353b77", "#97bfe0");
  for (let i = 0; i < w; i += 8) block(x + i, y, 2, h, "#272349");
  for (let j = 7; j < h; j += 12) block(x, y + j, w, 2, "#201e42");
  block(x - 3, y + h, w + 6, 2, "#927d92");
  glow(x + w / 2, y + h - 8, w * 1.4, "#709edd", 0.26);
}
function ashChair(x, y) {
  block(x - 8, y - 23, 16, 15, "#202039");
  block(x - 6, y - 21, 12, 13, "#425773");
  block(x - 8, y - 8, 16, 3, "#8694b6");
  for (const k of [-9, 9]) {
    oval(x + k, y - 6, 3, 8, "#10122a");
    block(x + k - 1, y - 10, 2, 10, "#a5a0a8");
    block(x + k - 2, y - 14, 5, 2, "#6a443b");
  }
}
function ashBed(x, y, made) {
  oval(x, y, 18, 4, "#080a1b96");
  for (const k of [-14, 13]) {
    block(x + k, y - 38, 2, 38, "#16142f");
    block(x + k, y - 38, 1, 37, "#8687a2");
  }
  block(x - 14, y - 34, 28, 2, "#afb0be");
  for (let j = 0; j < 5; j++) block(x - 11 + j * 5, y - 34, 1, 9, "#777389");
  block(x - 13, y - 26, 27, 19, made ? "#c3c7dc" : "#17172c");
  for (let j = 0; j < 5; j++) block(x - 13, y - 25 + j * 4, 27, 1, made ? "#939ab7" : "#58516d");
  if (made) {
    block(x - 10, y - 29, 21, 7, "#f4ead3");
    block(x - 12, y - 18, 25, 12, "#7385a7");
    block(x - 12, y - 17, 25, 2, "#cec6a5");
    glow(x, y - 18, 27, "#97c2ff", 0.38);
  }
  block(x - 14, y - 8, 29, 4, "#38344d");
  block(x - 14, y - 10, 29, 2, "#84819b");
}
function paintHill() {
  const [cols, rows] = m.size_tiles,
    w = cols * T,
    h = rows * T;
  const place = m.id.split(".")[1],
    outside = place === "grounds",
    tower = place === "tower";
  if (tower) {
    wash(-128, -128, 512, 533, "#0d0c25", "#403255");
    stipple(-125, -120, 510, 310, 160, ["#d8e4ff", "#8279b0"]);
    g.drawImage(images.ashcombe_13, 0, 30, 320, 105, -115, 114, 496, 182);
    for (let y = 58; y < 222; y += 18) {
      block(36, y, 14, 15, "#282339");
      block(209, y, 14, 15, "#241f33");
    }
    block(48, 32, 160, 188, "#26172b");
  }
  if (outside) {
    for (let x = -80; x < w + 128; x += 320) sprite("skyline_perch_night", x, -95);
    sprite("ashcombe_01", 76, -185, 742, 292);
  } else if (!tower) {
    wash(-72, -102, w + 144, 124, "#191733", "#3d415c");
    block(0, -18, w, 32, "#19414b");
    block(0, -19, w, 3, "#737487");
    stipple(0, -65, w, 77, w / 2, ["#090c2029", "#96aec02b"]);
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const c = cell(i, j),
        x = i * T,
        y = j * T,
        n = (i * 51 + j * 101) % 17;
      if (tower && c === ",") continue;
      if (outside && j <= 2 && i >= 5 && i <= 50) continue;
      let col = outside ? (j > 26 ? "#343148" : "#24283c") : (i + j) % 2 ? "#323350" : "#30324b";
      if (c === "r") col = "#532f42";
      if (c === "w") col = "#2b4860";
      block(x, y, T, T, col);
      if (!outside) {
        block(x, y, 1, 16, "#14152854");
        block(x, y, 16, 1, "#15152840");
      }
      stipple(x, y, 15, 15, 7, ["#07062330", "#8095aa22", "#7049572c"], 2);
      if (c === "x") line(x + 2, y + 6, x + 13, y + n / 2, "#1d1835");
      if (c === "w" || (outside && n < 4)) block(x + n, y + 7, 8, 1, "#7baacf54");
      if (c === "#" || c === "L" || c === "W") {
        block(x, y - 9, 16, 25, "#16172d");
        block(x, y - 9, 16, 2, "#545069");
        block(x, y - 3, 15, 17, "#1c2e42");
        block(x, y, 16, 1, "#455669");
        if (c === "W" && (!i || cell(i - 1, j) !== "W" || tower))
          ashWindow(x + 1, y - 46, cell(i + 1, j) === "W" ? 30 : 14, 54);
        if (c === "L") block(x + 4, y + 2, 5, 6, "#94633f");
      } else if (c === "S") {
        for (let k = 0; k < 4; k++) {
          block(x, y + k * 4, T, 3, "#736781");
          block(x, y + k * 4, T, 1, "#a49390");
        }
      } else if (c === "h") {
        block(x + 1, y - 12, 14, 28, "#0a1225");
        edge(x, y - 14, T, 30, "#557585");
        for (let k = 0; k < 3; k++) block(x + 3, y - 9 + 3 * k, 10, 1, "#486079");
        block(x + 11, y + 4, 2, 3, mint);
      } else if (c === "H" || c === "d" || c === "s" || c === "g" || c === "v") {
        block(x, y + 13, T, 2, "#daa05a");
        if (c === "H") for (let k = -2; k < 4; k++) block(x + 1, y + 4 * k, 14, 2, "#d99654");
      } else if (c === "f" || c === "G" || c === "R") {
        for (let sx = 0; sx < 16; sx += 4) block(x + sx, y - 15, 2, 31, "#0c1020");
        block(x, y - 12, T, 2, "#504760");
        block(x, y + 7, T, 3, ink);
      }
    }
  if (!outside && !tower)
    for (let i = 1; i < cols - 1; i++) {
      if (cell(i, 0) !== "W" || cell(i - 1, 0) === "W") continue;
      const x = i * T;
      const wide = cell(i + 1, 0) === "W" ? 30 : 14;
      ashWindow(x + 1, -46, wide, 54);
      for (let k = 0; k < 4; k++) {
        const a = x - 9 * k,
          y = 16 + 17 * k;
        patch([a, y, a + wide, y, a + wide - 8, y + 14, a - 8, y + 14], "#77beff26");
        line(a + wide / 2, y, a + wide / 2 - 8, y + 13, "#19264177", 2);
      }
      glow(x, 17, 52, blue, 0.18);
    }
  if (outside) {
    for (let x = 56; x < w; x += 101) {
      mirrorStreak(x, 418, 17, 57, "#b58493");
      for (let k = 0; k < 7; k++) block(x + 3 * k, 444 + k * 2, 6, 1, "#afacdb36");
    }
    block(0, 430, w, 2, "#6e6683");
    for (let k = 0; k < w; k += 72) block(k, 465, 25, 2, "#ae8472");
    block(139, 96, 44, 64, "#342942");
    for (let i = 0; i < 6; i++) {
      line(94, 105 + i * 8, 177, 105 + i * 8, ink);
      block(96 + i * 12, 104 + i * 8, 8, 11, i % 2 ? "#675774" : "#514665");
    }
    for (let i = 0; i < 3; i++) ashWindow(750 + 31 * i, 115, 23, 23);
    block(736, 142, 112, 50, "#35283a");
    textAt("BOILER HOUSE", 792, 156, paper, 0, "center");
    block(224, 270, 96, 61, "#241e36");
    block(226, 269, 93, 50, "#816476");
    block(230, 273, 21, 17, ink);
    block(256, 273, 58, 17, "#533d55");
    textAt("STERLING", 284, 279, paper, 0, "center");
    for (const xx of [240, 302]) oval(xx, 321, 8, 8, black);
    for (const a of m.props.filter((o) => o.kind === "plant")) {
      const [x, y] = a.rect;
      for (let i = 0; i < 18; i++)
        oval(
          x * T + 11 + (i % 3) * 8,
          y * T + 17 - ((i * 13) % 52),
          11,
          12,
          ["#172237", "#1c3043", "#142134"][i % 3]
        );
    }
    for (const x of [538, 611]) block(x, 353, 4, 47, "#48374a");
    block(528, 353, 96, 33, "#ebcfaf");
    textAt("SOLD", 576, 356, "#922e41", 1, "center");
    textAt("Sterling-Holt", 576, 372, ink, 0, "center");
    for (const [x, y, s] of [
      [105, 175, "LAUNDRY"],
      [391, 19, "ASHCOMBE"],
      [441, 382, "↑"]
    ]) {
      block(x - 26, y - 2, 52, 12, ink);
      textAt(s, x, y, gold, 0, "center");
    }
    ashClock(445, -60, 23);
  }
  if (place === "hall") {
    for (const x of [179, 298]) for (let y = 30; y < 121; y += 8) block(x, y, 5, 5, "#ae845b");
    for (let j = 0; j < 7; j++) {
      block(14, 82 + j * 12, 65, 11, "#7c695a");
      textAt("WARD " + (j + 1), 45, 84 + j * 12, paper, 0, "center");
    }
    ashChair(304, 174);
    for (const x of [137, 322]) {
      for (let j = 0; j < 3; j++) {
        const y = 123 + 64 * j;
        oval(x, y, 18, 5, "#0a1024");
        block(x - 13, y - 12, 26, 13, "#605067");
        block(x - 9, y - 67, 18, 58, "#524362");
        block(x - 6, y - 66, 3, 54, "#887692");
        block(x - 13, y - 71, 26, 6, "#9e8290");
        block(x - 15, y - 15, 30, 4, "#9d8085");
      }
    }
    // Worn stair runner and pools of light guide the player up the long hall.
    block(199, 108, 55, 218, "#55293980");
    for (const xx of [202, 249]) block(xx, 108, 2, 218, "#c0835552");
    for (const y of [122, 207, 291]) {
      glow(218, y, 79, "#e7b872", 0.24);
      edge(219, y - 7, 14, 14, "#bd8f666b");
      block(224, y - 2, 4, 4, "#dfb88880");
    }
    for (let i = 0; i < 9; i++) {
      const x = 61 + i * 25;
      patch([x, 340, x + 19, 340, x + 110, 184, x + 96, 184], "#87aae81c");
    }
    block(366, 206, 70, 47, "#28172a");
    block(367, 207, 68, 29, "#744843");
    sprite("site_dates", 377, 211, 29, 18);
    textAt("OFFICE", 393, 186, paper, 0, "center");
    for (let j = 0; j < 3; j++) block(382, 62 + 10 * j, 38, 7, "#573749");
  }
  if (place === "corridor") {
    for (const x of [104, 488, 763]) ashChair(x, x === 763 ? 94 : 47);
    block(287, 32, 34, 29, "#151931");
    for (let i = 0; i < 3; i++) block(287, 29 + 11 * i, 34, 3, "#647282");
    for (let i = 0; i < cols; i += 6) {
      const x = i * 16 + 48;
      block(x, 103, 21, 10, "#c8bea9");
      textAt(i === 18 ? "MAY" : String(i + 1), x + 10, 104, ink, 0, "center");
    }
    block(498, 115, 109, 11, ink);
    textAt("RECREATION  ↓", 552, 117, gold, 0, "center");
  }
  if (place === "ward") {
    for (const o of m.props) {
      const [x, y] = o.rect;
      ashBed(x * T + 16, y * T + 31, x === 5 && y === 2);
    }
    textAt("CLOCK  ↑", 262, -8, gold, 0, "center", true);
  }
  if (place === "rechall") {
    block(430, 50, 145, 100, "#100e24");
    sprite("ashcombe_06", 433, 52, 139, 93);
    block(430, 145, 145, 4, "#885945");
    glow(478, 77, 75, "#ffc477", 0.28);
    for (let i = 0; i < 3; i++) {
      const y = 48 + i * 49;
      patch([0, y, 0, y + 32, 247, y + 117, 284, y + 89], "#8ab8ff1f");
      for (let j = 0; j < 6; j++)
        line(31 + j * 33, y + 12 + j * 11, 31 + j * 33, y + 40 + j * 10, "#16173075", 4);
    }
    for (let i = 0; i < 5; i++) block(60, 150 + i * 17, 229, 1, "#97756640");
    for (let j = 0; j < 7; j++) ashChair(444, 168 + j * 7);
    for (let k = 0; k < 5; k++) block(96, 246 + k * 13, 288, 1, "#a1635066");
    anchored("prop_hotel_grand_piano", 333, 239);
    for (const x of [71, 393]) {
      block(x, 210, 34, 119, "#672e46");
      for (let j = 0; j < 5; j++) block(x + j * 7, 211, 3, 117, "#8c4152");
    }
    festoon(80, 202, 338, 26, ink, true);
    glow(221, 273, 110, "#e2834e", 0.24);
  }
  if (place === "basement") {
    for (let k = 0; k < 3; k++) pipes(0, -40 + k * 12, w, 7);
    block(364, 21, 103, 72, "#141025");
    for (let j = 0; j < 9; j++) {
      block(372 + 10 * j, 19, 8, 69, "#4a394c");
      block(372 + 10 * j, 20, 3, 65, "#976452");
    }
    for (let i = 0; i < 5; i++) oval(366 + 3 * i, 103, 12, 8, i % 2 ? "#552f3b" : "#9c5e4d");
    block(344, 112, 45, 6, "#704657");
    for (const x of [351, 378]) oval(x, 121, 5, 5, ink);
  }
  if (tower) {
    ashClock(128, 22, 43);
    ashClock(218, 90, 24);
    for (const x of [96, 154]) block(x, 48, 6, 108, ink);
    block(92, 53, 71, 6, ink);
    block(92, 150, 72, 6, ink);
    for (const [x, y, rr] of [
      [115, 104, 19],
      [143, 81, 13],
      [143, 128, 11]
    ]) {
      for (let j = 0; j < 18; j++) {
        const a = (j * PI) / 9;
        block(x + Math.cos(a) * rr - 3, y + Math.sin(a) * rr - 3, 6, 6, "#c07d44");
      }
      oval(x, y, rr, rr, "#81402e");
      oval(x, y, rr - 3, rr - 3, "#362337");
      for (let k = 0; k < 6; k++)
        line(x, y, x + Math.cos((k * PI) / 3) * rr, y + Math.sin((k * PI) / 3) * rr, "#af6634", 3);
      oval(x, y, 4, 4, gold);
    }
    glow(136, 112, 61, "#ff963e", 0.4);
  }
  for (const o of m.connections) {
    const x = o.x * T + 8,
      y = o.y * T + 9;
    block(x - 9, y + 4, 19, 2, gold);
    if (o.id === "w.tower") block(x - 9, y, 19, 2, gold);
  }
}
function livingHill() {
  if (flag("returnTrip")) {
    glow(p.x * 16, p.y * 16 - 26, 149, "#97b9eb", 0.34);
  }
  if (m.id === "ashcombe.tower") {
    if (!flag("roll")) sprite("icon_film_roll", 121, 137, 16, 16);
    glow(174, 143, 41, "#ff9e44", 0.41 + Math.sin(3 * t) * 0.04);
    oval(174, 142, 5, 2, "#fff6bc");
  }
  if (m.id === "ashcombe.grounds") {
    waterStars(68, 418, 740, 58, ["#ffd89d98", "#ef597942", "#8364bd57"]);
    glow(508 + Math.sin(t) * 8, -20, 31, "#ffbc7f", 0.5);
  } else
    for (let i = 0; i < 35; i++) {
      const x = cam.x + ((i * 71 + t * 4) % 320),
        y = cam.y + ((i * 53 + t * 3) % 180);
      block(x, y, 1, 1, "#ffe9c447");
    }
}
