// An evening print co-op in a former union hall. The drying line holds the
// pictures Bo actually chose. The blank space above the club table is for the tower.
function makeClubCast() {
  for (const who of ["kit", "len"]) {
    const kit = who === "kit",
      fur = kit ? "#393046" : "#bf6435",
      light = kit ? "#655579" : "#faad57",
      shade = kit ? "#231c35" : "#80352d",
      cloth = kit ? "#368b82" : "#9a5643",
      scarf = kit ? "#f75951" : "#ffbe43";
    images["portrait_" + who] = painted(240, 48, () => {
      for (let i = 0; i < 5; i++) {
        g.save();
        g.translate(i * 48, 0);
        const smile = i === 1,
          blink = i === 3;
        patch([4, 48, 8, 40, 20, 34, 37, 34, 45, 40, 48, 48], ink);
        patch([6, 48, 10, 40, 24, 36, 37, 35, 45, 42, 46, 48], cloth);
        patch([17, 37, 19, 48, 29, 44, 35, 48, 39, 38], paper);
        block(18, 42, 3, 6, scarf);
        if (kit) {
          patch([12, 22, 10, 3, 22, 10, 34, 11, 43, 4, 41, 27], ink);
          patch([13, 21, 12, 6, 22, 13, 32, 14, 41, 7, 39, 23], fur);
          patch([15, 16, 14, 9, 20, 14], pink);
          patch([34, 14, 39, 10, 38, 16], pink);
        } else {
          for (const x of [15, 29]) {
            oval(x, 13, 6, 15, ink);
            oval(x, 13, 5, 14, light);
            oval(x + 1, 12, 3, 11, "#bd5a4b");
            block(x, 3, 2, 8, "#f18a66");
          }
        }
        oval(25, 25, 17, 15, ink);
        oval(25, 24, 16, 14, fur);
        oval(29, 22, 13, 12, light);
        oval(23, 27, 12, 10, fur);
        patch([12, 23, 12, 33, 21, 39, 30, 37, 19, 30], shade);
        if (kit) {
          patch(
            [10, 22, 3, 19, 6, 14, 11, 15, 6, 9, 11, 9, 16, 15, 35, 12, 42, 14, 42, 17, 21, 19],
            ink
          );
          patch([11, 19, 5, 17, 9, 15, 12, 16, 8, 10, 16, 16, 36, 13, 41, 16, 16, 20], scarf);
          block(17, 17, 3, 1, paper);
          block(30, 15, 2, 1, paper);
          for (const x of [23, 36]) {
            oval(x, 23, 6, 5, ink);
            oval(x, 23, 5, 4, "#ffc252");
            oval(x, 23, 4, 3.5, "#fff3c1");
            if (!blink) {
              oval(x + (i === 2 ? -1 : 1), 23, 1.6, 3, ink);
              block(x, 21, 1, 1, cream);
            } else block(x - 3, 23, 6, 1, ink);
          }
          block(10, 22, 8, 2, gold);
          block(29, 22, 2, 1, gold);
          oval(11, 32, 2, 3, gold);
          oval(11, 32, 1, 2, shade);
        } else {
          for (const x of [22, 35]) {
            oval(x, 23, 7, 6, ink);
            oval(x, 23, 6, 5, "#f9cf88");
            oval(x, 23, 5, 4, "#4a2e50");
            line(x - 3, 22, x + 1, 20, "#a0838b");
            block(x + 1, 20, 2, 1, paper);
          }
          block(10, 22, 8, 2, ink);
          block(27, 22, 4, 2, ink);
        }
        oval(32, 31, 9, 5, kit ? "#bcabad" : "#ffe2ac");
        oval(27, 30, 5, 3, kit ? "#ded2c2" : cream);
        patch([29, 27, 36, 27, 33, 31], ink);
        if (smile) {
          oval(32, 33, 4, 2, ink);
          block(31, 33, 2, 1, pink);
        } else line(29, 33, 36, i === 2 ? 34 : 32, shade);
        line(21, 30, 11, 28, "#f9e7c1");
        line(22, 31, 13, 32, "#f9e7c1");
        line(38, 29, 46, 28, cream);
        line(39, 31, 46, 33, cream);
        if (!kit) {
          block(20, 41, 16, 6, black);
          edge(23, 41, 8, 6, "#aaa1a2");
          block(21, 40, 5, 1, paper);
        }
        g.restore();
      }
    });
    images[who + "_idle"] = painted(96, 54, () => {
      for (let i = 0; i < 2; i++) {
        g.save();
        g.translate(i * 48, 0);
        for (const x of [17, 25]) {
          block(x, 40, 7, 10, ink);
          block(x + 1, 41, 4, 8, shade);
          block(x, 48, 8, 3, black);
          block(x + 1, 48, 6, 1, light);
        }
        patch([11, 45, 15, 26, 33, 26, 37, 45], black);
        patch([13, 43, 16, 27, 32, 27, 35, 43], cloth);
        block(19, 29, 11, 14, kit ? "#195855" : "#523041");
        block(19, 37, 11, 1, scarf);
        block(20, 31, 2, 2, cream);
        block(13, 39, 4, 5, light);
        block(31, 39, 4, 5, light);
        g.drawImage(images["portrait_" + who], 0, 0, 48, 40, 10, 6 + i, 28, 24);
        if (!kit) {
          block(23, 30, 11, 7, black);
          edge(26, 31, 5, 5, lav);
          block(23, 30, 4, 1, cream);
        } else {
          block(23, 37, 8, 4, paper);
          block(24, 39, 6, 1, "#dc6248");
        }
        g.restore();
      }
    });
  }
}
function unionDoorway() {
  const open = p.day > 0;
  block(546, 178, 38, 68, "#211329");
  block(549, 182, 30, 60, open ? "#c97231" : "#452d49");
  block(552, 185, 24, 53, open ? "#ffc767" : "#191831");
  for (let i = 0; i < 6; i++) block(552, 212 + i * 5, 24, 3, "#4c2c3e");
  line(552, 225, 575, 198, ink, 2);
  block(534, 161, 58, 22, ink);
  edge(535, 162, 56, 20, open ? gold : "#bb6963");
  textAt("UNION", 563, 164, paper, 0, "center");
  textAt("ROOMS", 563, 173, open ? mint : lav, 0, "center");
  if (open) {
    glow(563, 209, 49, "#ffab42", 0.41);
    for (let j = 0; j < 11; j++)
      block(543 + ((j * 7) % 34), 246 + 4 * j, 6 + (j % 4), 1, "#ffa77266");
  }
}
function paintUnion() {
  const morning = p.day === 3;
  bricks(0, 0, 448, 102, true);
  wash(0, 83, 448, 109, "#55324a", "#191229");
  for (let y = 84; y < 196; y += 9) {
    for (let x = -((y * 5) % 68); x < 448; x += 68) {
      block(
        x,
        y,
        67,
        8,
        ["#563446", "#482b43", "#6d3b49", "#5b3440"][Math.abs((y + x / 4) | 0) % 4]
      );
      block(x + 2, y + 1, 60, 1, "#db8f7440");
    }
  }
  stipple(0, 84, 448, 100, 1050, ["#130d2744", "#fead8c18"], 3);
  block(0, 82, 448, 5, ink);
  block(0, 82, 448, 1, "#905048");
  for (const x of [69, 164, 365]) {
    block(x - 4, 12, 54, 67, black);
    wash(x, 15, 46, 60, morning ? "#934788" : "#443882", morning ? "#ffc470" : "#ed7881");
    for (let j = 0; j < 7; j++) {
      const y = 45 + ((j * j * 3 + x) % 15);
      block(x + j * 7, y, 7, 75 - y, "#2b2045");
      for (let k = y + 2; k < 71; k += 5) block(x + j * 7 + 1, k, 2, 2, (k + j) % 3 ? gold : plum);
    }
    for (let i = 0; i < 4; i++) block(x + i * 15, 15, 2, 60, ink);
    for (let i = 0; i < 4; i++) block(x, 15 + i * 20, 46, 2, ink);
    block(x - 4, 75, 55, 3, "#b2654d");
    patch([x, 78, x + 46, 78, x + 95, 159, x + 41, 159], morning ? "#ffca7333" : "#fa6d6920");
    glow(x + 25, 66, 52, morning ? "#ffc566" : "#ef635a", 0.24);
  }
  block(12, 22, 47, 85, ink);
  block(16, 25, 39, 78, "#75514a");
  block(19, 27, 33, 49, "#301a35");
  wash(20, 29, 31, 45, "#345574", "#b1909d");
  for (let i = 0; i < 6; i++) block(20, 29 + i * 6, 31, 2, "#261e3b99");
  block(20, 78, 31, 21, "#42263b");
  block(22, 80, 27, 17, "#653944");
  block(48, 73, 4, 5, gold);
  block(16, 102, 40, 2, cream);
  block(14, 14, 44, 12, "#b03939");
  textAt("EXIT", 36, 17, cream, 0, "center");
  block(10, 106, 54, 18, "#302037");
  edge(12, 109, 50, 12, "#a86656");
  for (let i = 0; i < 12; i++) block(15 + i * 4, 110, 2, 9, "#7b4445");
  for (const x of [0, 121, 214, 352, 429]) {
    block(x, 0, 9, 91, "#160f28");
    block(x + 1, 1, 2, 87, "#793e48");
    block(x + 3, 1, 4, 87, "#462848");
    block(x, 81, 9, 6, ink);
  }
  // Hand bills, the rotating rack of magazines, and the club's map.
  block(218, 30, 40, 52, ink);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const x = 221 + j * 11,
        y = 34 + i * 15;
      block(x, y, 10, 13, [paper, pink, mint, gold][(i * 7 + j) % 4]);
      block(x + 1, y + 2, 8, 2, "#aa3445");
      sprite(i ? "hotel_01" : "tannery_02", x + 1, y + 5, 8, 7);
    }
    block(219, 45 + i * 15, 38, 3, "#784236");
  }
  textAt("ZINES", 242, 22, paper, 0, "center", true);
  block(263, 21, 88, 61, ink);
  block(265, 23, 84, 57, "#774439");
  for (let i = 0; i < 10; i++) {
    const x = 267 + (i % 5) * 16,
      y = 28 + Math.floor(i / 5) * 25;
    block(x, y, 14, 21, [paper, "#f9b481", "#8ec7ab"][i % 3]);
    block(x + 3, y + 4, 9, 2, "#822942");
    block(x + 3, y + 8, 6, 1, "#822942");
    block(x + 2, y + 11, 10, 1, ink);
    block(x + 6, y + 1, 2, 2, red);
  }
  for (const x of [136, 304]) {
    const sign = x === 136 ? "UNION ROOMS" : "PRINT CLUB";
    block(x - 44, 7, 88, 16, ink);
    edge(x - 43, 8, 86, 14, "#d97955");
    textAt(sign, x, 11, paper, 0, "center");
  }
  for (let i = 0; i < 8; i++) {
    const x = 386 + (i % 4) * 9,
      y = 70 - Math.floor(i / 4) * 9;
    block(x, y, 8, 9, i % 2 ? "#e2af7a" : "#e65b56");
    block(x + 1, y, 6, 2, cream);
  }
  block(374, 79, 65, 9, "#7c483b");
  block(373, 77, 66, 3, "#f7ae70");
  for (let x of [376, 431]) block(x, 87, 6, 11, "#2c1b2a");
  anchored("prop_nest_plant_flower", 64, 90);
  anchored("prop_nest_kettle_steam", 396, 77);
  anchored("prop_nest_mugs", 421, 77);
  anchored("prop_nest_record_crate", 366, 96);
  anchored("prop_nest_coat_hook", 432, 64);
  // The platen press and its flywheel.
  for (const x of [86, 115]) block(x, 76, 6, 20, ink);
  block(77, 72, 54, 10, "#131623");
  block(81, 73, 47, 2, "#ddb47c");
  block(95, 45, 26, 26, "#346867");
  block(102, 37, 12, 34, "#213243");
  block(97, 38, 22, 3, "#b68c5f");
  block(81, 52, 43, 4, ink);
  block(86, 56, 37, 7, "#a03e46");
  block(88, 62, 34, 4, paper);
  for (const [i, c] of [black, "#bc7952", "#1b2836"].entries())
    oval(89, 65, 17 - 2 * i, 17 - 2 * i, c);
  // The composing table.
  for (const x of [158, 207]) {
    block(x, 87, 5, 14, ink);
    block(x, 90, 2, 6, "#9d6047");
  }
  block(152, 72, 67, 18, "#613338");
  block(152, 70, 67, 6, "#ca7950");
  block(152, 74, 67, 2, "#ffc578");
  for (let i = 0; i < 3; i++) {
    block(157 + i * 20, 78, 18, 10, "#2c1731");
    block(158 + i * 20, 79, 16, 8, "#804337");
    block(163 + i * 20, 82, 6, 2, gold);
  }
  for (let i = 0; i < 6; i++) block(160 + (i % 2), 69 - i * 2, 29, 2, i % 2 ? paper : "#c98d6a");
  block(195, 62, 13, 8, ink);
  block(196, 62, 11, 2, mint);
  block(0, 0, 448, 6, black);
  block(0, 4, 448, 1, "#703747");
  for (let j = 0; j < 3; j++) {
    const x = [78, 197, 375][j];
    block(x, 0, 2, 22, ink);
    patch([x - 7, 22, x + 8, 22, x + 17, 29, x - 16, 29], "#1d695e");
    block(x - 12, 29, 25, 2, gold);
    patch([x - 10, 31, x + 10, 31, x + 45, 108, x - 44, 108], "#ffcc7020");
    glow(x, 34, 40, "#ffba53", 0.4);
  }
  festoon(129, 32, 83, 12, ink);
  for (let i = 0; i < 4; i++) {
    const x = 135 + i * 19,
      y = 34 + (i === 0 || i === 3 ? 4 : 10);
    block(x, y, 15, 13, cream);
    sprite(["hotel_04", "row_03", "tannery_01", "hotel_01"][i], x + 1, y + 2, 13, 8);
    block(x + 7, y - 2, 2, 5, gold);
  }
  for (let i = 0; i < 7; i++) {
    const x = 55 + i * 55;
    block(x, 162, 52, 10, "#21182d");
    block(x + 2, 162, 48, 2, "#804345");
    if (i % 2) {
      block(x + 10, 152, 18, 10, paper);
      block(x + 13, 155, 12, 2, "#a44348");
    }
  }
}
function unionLife() {
  const record = sound.current;
  const onBeat = record?.name === "The Press" && !menu?.listening;
  const angle = prefs.flashSafe
    ? 0
    : onBeat
      ? (sound.ctx.currentTime - record.started) * PI
      : t * 1.9;
  for (let i = 0; i < 6; i++)
    line(
      89,
      65,
      89 + Math.cos(angle + (i * PI) / 3) * 13,
      65 + Math.sin(angle + (i * PI) / 3) * 13,
      "#c39157",
      2
    );
  if (onBeat && !prefs.flashSafe) {
    const stroke = r(3 * (1 - Math.cos(angle * 4)));
    block(105, 55, 18, 9, "#182439");
    block(106, 54 + stroke, 18, 4, "#bc5050");
    block(106, 63, 20, 2, paper);
    block(162, 66 - stroke / 2, 28, 2, cream);
  }
  oval(89, 65, 5, 5, ink);
  oval(89, 65, 3, 3, gold);
  steam(397, 54, cream);
  if (p.clubPrint) {
    block(272, 30, 36, 36, paper);
    drawPrint(photo(p.clubPrint), 274, 34, 32, 24);
    block(282, 28, 12, 4, mint);
  }
  block(311, 36, 33, 31, ink);
  edge(312, 37, 31, 29, paper);
  if (p.day === 3 && seen("frame12")) {
    drawPrint(photo("frame12"), 313, 39, 29, 24);
    block(322, 35, 10, 4, pink);
  } else textAt("?", 328, 48, gold, 1, "center");
  if (p.day === 3 && booked()) printedCover(lastIssue(), 180, 47, 21);
}

function drawBackIssues() {
  grid(320, 180, true);
  for (const i of [0, 1]) {
    const x = 25 + 141 * i;
    g.save();
    g.translate(x + 63, 77);
    g.rotate(i ? 0.045 : -0.045);
    g.translate(-63, -69);
    block(3, 3, 126, 134, black);
    block(0, 0, 126, 134, i ? cream : paper);
    if (!i) {
      block(3, 3, 120, 27, ink);
      cutout("SIDE DOOR", 63, 6, 17, true);
      sprite("tannery_01", 5, 34, 116, 70);
      block(4, 101, 118, 15, ink);
      textAt("INSIDE THE OLD WORKS", 63, 105, mint, 0, "center");
      textAt("Ed. Mags   •   No. 8", 63, 120, ink, 0, "center");
      sprite("tape_pink", 44, 0, 42, 7);
    } else {
      block(0, 0, 126, 23, "#ac3242");
      textAt("SIDE DOOR", 63, 7, cream, 1, "center");
      sprite("hotel_01_open", 0, 23, 126, 63);
      block(0, 85, 126, 15, ink);
      textAt("AN OFFICIAL TOUR", 63, 89, paper, 0, "center");
      textAt("WITH THE KIND PERMISSION", 63, 104, ink, 0, "center");
      textAt("OF STERLING-HOLT", 63, 115, "#95243e", 0, "center");
    }
    g.restore();
  }
}
function drawLedger() {
  grid();
  sheet(40, 8, 240, 132);
  textAt("ANNUAL DUES", 53, 22, ink, 1);
  textAt("CASH   EGGS", 207, 23, "#894044");
  const members = [
    ["Kit • Secretary", "1", "6"],
    ["Len • Drains", "—", "3"],
    ["Mags • Editor", "2", "—"],
    ["Bo Crowman • Courier", "—", "—"]
  ];
  members.forEach(([name, a, b], i) => {
    let y = 45 + i * 17;
    textAt(name, 55, y, ink);
    textAt(a, 213, y, ink);
    textAt(b, 248, y, ink);
  });
  line(45, 115, 271, 115, ink);
  textAt("Tea fund • See Kit", 54, 124, "#8b3447");
}
function drawBellCard(front) {
  grid(320, 180, true);
  sprite("row_03", 8, 18, 149, 83);
  shade("#150e2b66");
  g.save();
  g.translate(161, 76);
  g.rotate(-0.054);
  block(-105, -49, 218, 110, "#0a0719");
  block(-109, -53, 218, 110, "#ffdfb0");
  edge(-105, -49, 210, 102, "#9b3545");
  edge(-103, -47, 206, 98, "#9b3545");
  stipple(-105, -49, 215, 105, 900, ["#97333214", "#fffce322"]);
  if (front) {
    for (const x of [-6, 6]) {
      oval(x, -31, 9, 9, "#bb7941");
      oval(x, -31, 7, 7, "#ffdfb0");
    }
    textAt("BELL'S STUDIO", 0, -12, "#862e48", 1, "center");
    textAt("Weddings   •   Engagements", 0, 6, ink, 0, "center");
    textAt("24  STATION  PARADE", 0, 22, "#873546", 0, "center");
    textAt("414-206", 0, 34, ink, 0, "center");
  } else {
    textAt("BO  —  ASK FOR BILL", 0, -34, "#80404c", 0, "center");
    textAt("40 MARKS", 0, -14, ink, 1, "center");
    textAt("per wedding.  Kit provided.", 0, 2, ink, 0, "center");
    textAt("Bring your book Monday 9am", 0, 19, "#234466", 0, "center");
    line(-72, 32, 72, 28, "#386188");
    textAt("Ma", 58, 34, "#234466", 1);
  }
  g.restore();
}
function unionBroadside() {
  grid();
  block(28, 9, 264, 130, ink);
  drawPrint(photo("frame12"), 31, 12, 258, 124);
  sprite("tape_yellow", 115, 5);
  block(222, 89, 81, 49, paper);
  textAt("ORDERS", 232, 94, "#953248", 1);
  for (let k = 0; k < 5; k++) {
    const x = 229 + 13 * k;
    for (let j = 0; j < 4; j++) line(x + j * 3, 110, x + j * 3 - 1, 122, ink);
    line(x - 2, 120, x + 11, 111, "#932548");
  }
  textAt("CALL KIT", 232, 127, ink);
}
