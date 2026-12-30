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
  if (p.day === 3 && clubHasTwelve()) {
    drawPrint(photo("frame12"), 313, 39, 29, 24);
    block(322, 35, 10, 4, pink);
  } else textAt("?", 328, 48, gold, 1, "center");
  if (p.day === 3 && booked()) printedCover(lastIssue(), 180, 47, 21);
  // Let the first run of After Six dry above the composing table.
  if (p.day === 3) {
    line(125, 27, 171, 32, ink);
    line(171, 32, 217, 27, ink);
    for (let i = 0; i < 4; i++) {
      const x = 130 + 22 * i,
        y = i === 0 || i === 3 ? 28 : 31;
      block(x + 1, y + 2, 18, 24, ink);
      block(x, y, 18, 24, paper);
      block(x + 1, y + 2, 16, 5, "#0f4946");
      block(x + 2, y + 3, 3, 3, gold);
      sprite("tannery_01_then", x + 1, y + 9, 7, 11);
      for (let j = 0; j < 6; j++)
        block(x + 9, y + 9 + 2 * j, j === 5 ? 4 : 7, 1, j === 5 ? "#8e213c" : ink);
      block(x + 7, y - 3, 3, 6, "#d87954");
    }
  }
}

function drawBackIssues() {
  grid(320, 180, true);
  for (const i of [0, 1]) {
    const x = 25 + 141 * i;
    g.save();
    g.translate(x + 63, 77);
    g.translate(0, i ? 3 : -1);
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
  const pinned = clubHasTwelve();
  grid(320, 180, true);
  block(14, 7, 292, 132, "#693d36");
  block(17, 10, 286, 126, "#91583a");
  stipple(17, 10, 286, 126, 950, ["#542c2999", "#d4a55b8a"]);
  tag("PRINT CLUB   •   UNION ROOMS", 160, 12, gold);
  const card = (x, print, label) => {
    block(x + 2, 33, 131, 94, "#492d27");
    block(x, 31, 131, 94, print ? paper : "#6c4436");
    edge(x, 31, 131, 94, cream);
    if (print) {
      drawPrint(photo(print), x + 4, 35, 123, 69);
      textAt(label, x + 65, 111, ink, 0, "center");
    } else {
      textAt("ASHCOMBE", x + 65, 67, cream, 1, "center");
      textAt("Clock tower", x + 65, 82, paper, 0, "center");
    }
    block(x + 57, 27, 17, 7, print ? pink : "#cca878");
  };
  card(24, p.clubPrint || p.issues[0].cover, caption[p.clubPrint || p.issues[0].cover]);
  card(165, pinned ? "frame12" : null, "Bo Crowman  •  12");
}

// The proof and the finished paper use the very same lines and type.
function afterSixPage(state, back) {
  fx("paper");
  show({ kind: "column", state, back });
}
function drawColumn(w) {
  const cut = w.state === "cut",
    published = w.state === "issue";
  const wine = "#8e213c",
    teal = "#0f4946",
    stock = "#ffedc4";
  grid(320, 180, true);
  block(16, 12, 295, 149, black);
  block(13, 9, 294, 149, "#bd835f");
  block(10, 6, 294, 149, stock);
  stipple(10, 6, 294, 149, 550, ["#c5815838", "#a145352b"]);
  block(15, 11, 284, 32, teal);
  // Clock on the nameplate, a few minutes past six.
  oval(33, 27, 13, 13, gold);
  oval(33, 27, 11, 11, teal);
  for (let j = 0; j < 12; j++) {
    const angle = (PI * j) / 6;
    block(r(33 + 9 * Math.sin(angle)), r(27 + 9 * Math.cos(angle)), 1, 1, cream);
  }
  line(33, 27, 37, 20, cream, 2);
  line(33, 27, 32, 34, cream, 2);
  block(32, 26, 3, 3, gold);
  g.save();
  g.translate(55, 20);
  g.scale(2, 2);
  textAt(script("six.title"), 0, 0, stock, 1);
  g.restore();
  textAt(published ? "VOL. 1     NO. 1" : "READER'S PROOF", 291, 16, gold, 0, "right");
  textAt(script("six.editor"), 291, 29, stock, 0, "right");
  block(15, 46, 284, 1, teal);
  block(16, 53, 99, 77, ink);
  g.drawImage(images.tannery_01_then, 34, 15, 252, 151, 18, 55, 95, 73);
  block(16, 130, 99, 15, teal);
  textAt("HALVORSEN'S", 65, 134, stock, 0, "center");
  block(121, 53, 1, 92, "#ad885e");
  textAt(script("six.head"), 129, 53, wine, 1);
  textAt(script("six.by"), 129, 65, teal);
  const bottom = wrap(script("six.body"), 129, 80, 168, ink, 10);
  const y = Math.max(133, bottom + 2);
  textAt(script("six.last"), 129, y, ink, 1);
  if (cut) {
    block(126, y - 3, 167, 15, "#9e583b");
    block(125, y - 5, 167, 16, "#edc18b");
    block(129, y - 4, 134, 14, "#ffdc9c");
    textAt(script("six.cover"), 137, y, wine);
    for (let x = 188; x < 273; x += 5) block(x, y + 3, 3, 1, wine);
    patch([278, y - 5, 292, y - 5, 292, y + 11], "#ae643c");
    patch([278, y - 5, 292, y + 11, 278, y + 11], cream);
  } else if (!published) {
    block(128, y + 10, measure(script("six.last"), 1), 1, wine);
    sprite("tape_pink", 50, 49);
  }
  if (!published) sprite("tape_yellow", 168, 2);
  hit(0, 0, 320, 162, back);
  footer(cut ? "Enter • Lift the strip" : "Enter • Continue", back);
}

// The enlarger can use the entire negative even when the book used a detail.
const crops = [
  ["order.whole", 0, 0, 320, 180],
  ["order.hotel", 39, 42, 160, 90],
  ["order.engine", 183, 84, 96, 54]
];
function drawOrder(w) {
  const picking = !!w.options,
    red = "#932d46";
  grid();
  block(9, 19, 205, 139, black);
  block(6, 16, 205, 139, "#ffecc3");
  block(11, 21, 195, 110, ink);
  const [title, x, y, width, height] = crops[w.index];
  g.drawImage(images.marchSky, x, y, width, height, 12, 22, 192, 108);
  sprite("tape_yellow", 84, 9);
  textAt("12", 14, 138, red, 1);
  textAt(script(title), 108, 138, ink, 0, "center");
  sheet(216, 10, 98, 145);
  textAt(picking ? "FOR LEN" : "ORDER 01", 224, 18, ink, 1);
  textAt(picking ? "Frame twelve" : "For Len's dad", 224, 32, red);
  block(224, 46, 81, 1, red);
  if (picking) {
    crops.forEach(([, sx, sy, sw, sh], i) => {
      const top = 51 + i * 33,
        on = w.index === i;
      block(220, top, 89, 31, on ? pink : "#f5cf96");
      textAt(on ? "▸" : String(i + 1), 226, top + 11, ink);
      block(241, top + 1, 50, 29, ink);
      g.drawImage(images.marchSky, sx, sy, sw, sh, 242, top + 2, 48, 27);
      hit(219, top, 91, 33, () => activate(i), i);
    });
    hit(6, 16, 205, 139, () => activate());
    footer("← →   Try a crop       Enter   Make the print", () => activate());
  } else {
    textAt("Thursday", 224, 53, ink, 1);
    textAt("Club steps", 224, 65, ink);
    textAt("4 Marks", 224, 83, red, 1);
    textAt(script("order.due"), 224, 95, ink);
    block(224, 109, 81, 1, red);
    textAt(script("order.weather"), 224, 117, ink);
    textAt(script("order.back"), 224, 134, red, 1);
    hit(0, 0, 320, 162, back);
    footer("Enter • Continue", back);
  }
}
