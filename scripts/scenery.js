// Marrowgate at walking height. Rooms are painted once at the native scale.
// The foreground, light, reflections and actors use the same world coordinates.
function painted(w, h, fn) {
  const prev = g,
    layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  g = layer.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.save();
  try {
    fn();
  } finally {
    g.restore();
    g = prev;
  }
  return layer;
}
function fade(alpha, fn) {
  g.save();
  g.globalAlpha *= clamp(alpha, 0, 1);
  fn();
  g.restore();
}
function clipped(x, y, w, h, fn) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  fn();
  g.restore();
}
function patch(points, c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) g.lineTo(r(points[i]), r(points[i + 1]));
  g.closePath();
  g.fill();
}
function wash(x, y, w, h, top, bottom, horizontal = false) {
  const d = g.createLinearGradient(x, y, horizontal ? x + w : x, horizontal ? y : y + h);
  d.addColorStop(0, top);
  d.addColorStop(1, bottom);
  block(x, y, w, h, d);
}
function stipple(x, y, w, h, count, palette, size = 1) {
  let seed = (x * 51 + y * 143 + h * 79 + w * 37 + 2493) | 0;
  function choose(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return ((seed / 4294967296) * n) | 0;
  }
  for (let i = 0; i < count; i++)
    block(x + choose(w), y + choose(h), 1 + choose(size), 1, palette[choose(palette.length)]);
}
function pipes(x, y, w, h, vertical = false) {
  const c = ["#100f24", "#62425b", "#ae735d", "#60465b", "#35253a", "#19132b"];
  for (let j = 0; j < c.length; j++)
    block(x + (vertical ? j : 0), y + (vertical ? 0 : j), vertical ? 1 : w, vertical ? h : 1, c[j]);
  for (let i = 6; i < (vertical ? h : w) - 2; i += 39) {
    const xx = x + (vertical ? -2 : i),
      yy = y + (vertical ? i : -2);
    block(xx, yy, vertical ? 10 : 5, vertical ? 5 : 10, ink);
    block(xx + 1, yy + 1, vertical ? 8 : 3, vertical ? 3 : 8, "#6b4e57");
    block(xx + 1, yy + 1, 2, 2, "#dd9962");
  }
}
function bricks(x, y, w, h, night = false) {
  const swatches = night
    ? ["#21183b", "#271d48", "#352354", "#392750", "#402547"]
    : ["#462340", "#53283e", "#68314d", "#70334c", "#793b50"];
  block(x, y, w, h, "#1c1129");
  clipped(x, y, w, h, () => {
    for (let j = 0; j < h; j += 7)
      for (let i = -(j % 2) * 9; i < w; i += 18) {
        const a = x + i,
          b = y + j;
        block(a, b, 17, 6, swatches[(i + 5 * j + 27) % 5]);
        block(a, b, 16, 1, "#d8ad9b27");
      }
    stipple(x, y, w, h, (w * h) / 28, ["#150e2744", "#feac871e"], 3);
  });
}
function festoon(x, y, w, d, color, lights = false) {
  for (let i = 0; i <= w; i++) {
    const dy = y + Math.sin((PI * i) / w) * d;
    block(x + i, dy, 1, 2, color);
    if (lights && i % 21 === 6) {
      const shade = [gold, pink, mint][Math.floor(i / 21) % 3];
      block(x + i - 1, dy + 1, 3, 5, ink);
      block(x + i - 1, dy + 4, 3, 3, shade);
      glow(x + i, dy + 6, 12, shade, 0.37);
    }
  }
}
function velvet(x, y, w, h, c = "#491432") {
  block(x, y, w, h, "#25132c");
  for (let i = 0; i < w; i += 8) {
    block(x + i, y, 6, h, c);
    block(x + i + 1, y, 2, h, "#e9425549");
    block(x + i + 3, y, 1, h, "#fc936832");
  }
  block(x, y + h - 6, w, 2, "#de914c");
  block(x, y + h - 3, w, 1, "#e9bb73");
}
function column(x, base, h) {
  const y = base - h;
  block(x - 9, y, 18, h, "#361728");
  for (let i = 0; i < 14; i++)
    block(
      x - 7 + i,
      y,
      1,
      h,
      [
        "#74312b",
        "#b35c38",
        "#dd8955",
        "#ffdd93",
        "#ffe4aa",
        "#ffd798",
        "#efb17c",
        "#df905c",
        "#d27f59",
        "#ac4940",
        "#8b3841",
        "#80343d",
        "#601e37",
        "#4c1532"
      ][i]
    );
  for (let yy of [y, y + 7, base - 13, base - 6]) {
    block(x - 12, yy, 24, 6, "#301426");
    block(x - 11, yy, 22, 4, "#a45538");
    block(x - 10, yy, 15, 1, gold);
    block(x - 7, yy + 2, 16, 1, "#793336");
  }
}
function sunburst(x, y, radius, n, c) {
  for (let i = 0; i < n; i++) {
    const a = (PI * 2 * i) / n;
    line(
      x + Math.cos(a) * 4,
      y + Math.sin(a) * 3,
      x + Math.cos(a) * radius,
      y + Math.sin(a) * radius * 0.64,
      c
    );
  }
  oval(x, y, 4, 3, c);
  oval(x, y, 2, 1, paper);
}
function sconce(x, y) {
  block(x - 4, y - 8, 9, 20, "#5a222b");
  block(x - 3, y - 7, 7, 17, "#ae5236");
  block(x - 2, y - 5, 5, 11, gold);
  block(x - 1, y - 5, 3, 9, paper);
  block(x - 5, y + 6, 11, 2, "#c67236");
  glow(x, y, 32, "#ff9a38", 0.53);
}
function palaceWindow(x, y, w, h, cold = false) {
  block(x - 5, y - 5, w + 10, h + 9, "#1d1834");
  edge(x - 4, y - 4, w + 8, h + 8, "#a5614b");
  edge(x - 2, y - 2, w + 4, h + 4, "#ffe4a1");
  wash(x, y, w, h, cold ? "#cdc7ff" : "#414eaa", cold ? "#5869bc" : "#18153e");
  for (let j = 0; j < 14; j++) {
    const xx = x + ((j * 7) % w),
      yy = y + h - 5 - ((j * 21) % 22);
    block(xx, yy, Math.min(5, w + x - xx), y + h - yy, cold ? "#4e4d8869" : "#130f2f");
    if (j % 3 === 1) block(xx + 1, yy + 3, 2, 2, cold ? "#dccdff" : "#ffc78f");
  }
  for (let i = 1; i < 4; i++) block(x + (i * w) / 4, y, 2, h, "#161331");
  for (let j = 1; j <= 2; j++) block(x, y + (j * h) / 3, w, 2, "#201635");
  block(x - 6, y + h, w + 12, 2, "#f5b672");
  block(x - 7, y + h + 2, w + 14, 3, "#49233b");
  glow(x + w / 2, y + h * 0.5, w * 1.1, blue, cold ? 0.37 : 0.16);
}
function hotelWall(x, y, width, height, cold = false) {
  block(x, y, width, height, "#132539");
  clipped(x, y, width, height, () => {
    for (let i = 0; i < width; i += 32)
      for (let j = 0; j < height; j += 16) tile("hotel", 1, 4, x + i, y + j, 2, 1);
    wash(x, y, width, height, "#050520a8", "#4514253f");
  });
  for (let j of [0, height - 18, height - 6]) {
    block(x, y + j, width, 6, "#421b2b");
    block(x, y + j, width, 1, "#e49c58");
    block(x, y + j + 2, width, 1, "#875138");
  }
  for (let i = x + 28; i < x + width - 27; i += 92) {
    palaceWindow(i - 17, y + 10, 35, height - 35, cold);
    column(i + 44, y + height, height);
    sconce(i + 24, y + height - 33);
  }
}
function floorInlay(x, y, w, h) {
  edge(x, y, w, h, "#351c38");
  edge(x + 1, y + 1, w - 2, h - 2, "#cb7b51aa");
  edge(x + 5, y + 5, w - 10, h - 10, "#e08c4e88");
  for (const xx of [x + 4, x + w - 5])
    for (const yy of [y + 4, y + h - 5]) {
      oval(xx, yy, 6, 5, "#4c213a");
      edge(xx - 3, yy - 3, 7, 7, "#dc965f");
      block(xx - 1, yy - 1, 3, 3, "#ffb263");
    }
}
function runner(x, y, w, h) {
  block(x, y, w, h, "#35142d");
  block(x + 3, y, w - 6, h, "#761839");
  for (let i = 0; i < h; i += 3) block(x + 4, y + i, w - 8, 1, "#ff6b5620");
  for (let xx of [x + 2, x + 6, x + w - 4, x + w - 8]) block(xx, y, 1, h, "#ffbf67");
  for (let i = 12; i < h - 4; i += 17) {
    const a = x + w / 2,
      b = y + i;
    for (let dx of [-1, 1]) for (let dy of [-1, 1]) line(a + dx * 12, b, a, b + dy * 7, "#d87644");
    block(a - 2, b - 1, 5, 3, "#ea8b54");
    for (let side of [x + 9, x + w - 12]) block(side, b - 2, 3, 5, "#e68c51");
  }
}
function mirrorStreak(x, y, w, h, c) {
  for (let i = 1; i < h; i += 2) {
    const xx = x + ((i * 37) % w),
      size = 3 + ((i * 13) % 14);
    fade((1 - i / h) * 0.65, () => block(xx, y + i, size, 1, c));
  }
}
function danceFloor() {
  // Recessed parquet with a brass perimeter and a reflected skylight.
  for (const [x, y, w, h] of [
    [131, 117, 462, 339],
    [151, 135, 422, 302],
    [166, 149, 392, 269]
  ])
    floorInlay(x, y, w, h);
  for (const [x, y] of [
    [196, 178],
    [552, 177],
    [194, 386],
    [549, 390],
    [356, 240]
  ])
    sunburst(x, y, 29, 24, "#cc835541");
  const rail = () => {
    for (let x = 140; x < 590; x += 49) anchored("prop_hotel_balcony_railing", x, 97);
  };
  hotelWall(107, -87, 590, 103, true);
  rail();
  for (let i = 0; i < 4; i++) {
    const x = 198 + i * 105;
    patch([x - 9, 17, x + 22, 17, x + 93, 237, x + 15, 237], "#a793ff13");
    mirrorStreak(x, 12, 36, 138, blue);
  }
  // Hotel runners, hall of mirrors, a service passage and Chief's old post.
  runner(43, 58, 38, 361);
  for (let i = 0; i < 4; i++) {
    const y = 94 + i * 87;
    block(86, y - 19, 12, 45, "#412339");
    edge(87, y - 17, 10, 40, "#985449");
    sconce(93, y + 6);
  }
  setProps([
    ["prop_hotel_armchair", 65, 252],
    ["bedside", 79, 255],
    ["calendar", 85, 227],
    ["suitcase", 147, 376],
    ["prop_hotel_potted_dead_palm", 629, 420]
  ]);
  velvet(622, 179, 25, 118);
  velvet(649, 179, 25, 108);
  sconce(641, 205);
  runner(332, 426, 60, 67);
  // A slightly irregular pool lets the chandeliers fall away naturally at the edge.
  for (const x of [274, 465]) {
    column(x, 470, 75);
    sconce(x, 413);
    velvet(x - 26, 383, 19, 82);
    velvet(x + 8, 383, 19, 82);
  }
  stipple(239, 213, 341, 202, 430, ["#3211296f", "#fce2a63e", "#82344267"], 4);
}
function setProps(list) {
  for (const [key, x, y] of list) prop(key, x, y, true);
}
function reception() {
  hotelWall(17, -82, 525, 98);
  velvet(224, -61, 24, 76);
  velvet(290, -61, 24, 76);
  block(249, -57, 41, 73, "#100921");
  edge(247, -59, 45, 75, "#e59355");
  for (const a of [252, 265, 278]) block(a, -55, 1, 66, "#824953");
  textAt("BALLROOM", 269, -37, gold, 0, "center", true);
  runner(224, 16, 80, 144);
  runner(224, 193, 80, 102);
  for (let xx of [50, 336]) for (let y of [19, 200]) floorInlay(xx, y, 146, 95);
  for (let x of [73, 166, 387, 475]) {
    mirrorStreak(x, 5, 22, 85, blue);
    column(x, 147, 38);
    glow(x, 123, 38, "#f79751", 0.29);
  }
  for (let x of [52, 476]) column(x, 280, 89);
  for (let x of [319, 450]) sconce(x, 37);
  anchored("prop_hotel_lobby_clock", 215, 14);
  anchored("prop_hotel_key_rack", 439, 59);
  for (let i = 0; i < 8; i++) block(404 + i * 10, 70 + (i % 2) * 4, 2, 6, "#ffe395");
  setProps([
    ["suitcase", 373, 109],
    ["bedside", 470, 112],
    ["prop_hotel_armchair_torn", 136, 212],
    ["prop_hotel_potted_dead_palm", 181, 256],
    ["suitcase", 379, 219]
  ]);
  festoon(24, 160, 185, 10, black);
  festoon(311, 158, 221, 16, ink);
  for (let x of [110, 355]) block(x, 174, 60, 1, "#696184");
  for (let i = 0; i < 6; i++) {
    const x = 28 + i * 97;
    block(x, 352, 2, 23, "#0e0b26");
    mirrorStreak(x - 8, 349, 22, 63, gold);
  }
}
function skyline(x, base, w, h) {
  wash(x, base - h, w, h, "#151139", "#b34883");
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < w; i += 18 + j * 11) {
      const height = 10 + ((i * 13 + j * 47) % (h - 15)) - j * 5,
        b = base - height;
      block(x + i, b, 17 + j * 11, height, ["#553278", "#332459", "#171435"][j]);
      if (i % 4 === 0) block(x + i + 4, b - 9, 1, 10, "#212046");
      for (let v = 4; v < height - 3; v += 6)
        for (let u = 2; u < 15 + j * 11; u += 5)
          if ((i * v + u * 7 + j * 5) % 7 < 3)
            block(
              x + i + u,
              b + v,
              2,
              3,
              ((i + u) % 7 < 3 ? "#ffc08c" : "#a8bbff") + (j === 2 ? "ae" : "66")
            );
    }
  }
}
function roofWalk() {
  skyline(-90, 14, 562, 128);
  skyline(-112, 520, 561, 87);
  for (let i = 0; i < 4; i++) {
    const y = 30 + i * 94;
    pipes(13, y, 393, 6);
    block(17, y + 6, 387, 3, "#13112399");
    for (let k = 0; k < 8; k++) block(38 + k * 49, y + 6, 2, 4, "#db995f");
  }
  // The roof ends at a parapet. The street beyond it is three storeys down.
  block(-24, 427, 456, 64, "#141331");
  block(-15, 424, 446, 4, "#a0a2c6");
  for (let i = 0; i < 7; i++) {
    block(-12 + i * 64, 445, 34, 2, "#b19a8060");
    block(19 + i * 64, 425, 4, 3, ink);
  }
  patch([215, 446, 295, 426, 313, 455, 216, 451], "#ffed9c36");
  // Miniature of the actual van seen through the lens.
  g.drawImage(images.hotel_09, 33, 62, 211, 75, 166, 437, 59, 22);
  glow(229, 448, 20, gold, 0.36);
  mirrorStreak(184, 457, 33, 32, "#97aed8");
  setProps([
    ["signal", 30, 317],
    ["dish", 78, 392],
    ["grate", 310, 396],
    ["ac", 151, 222],
    ["bags", 314, 136]
  ]);
  for (let i = 0; i < 5; i++) anchored("prop_hotel_balcony_railing", 42 + i * 80, 429);
  festoon(11, 327, 294, 48, "#171129");
  festoon(18, 331, 298, 45, "#28132a");
  for (let x of [459, 569]) {
    floorInlay(x, 228, 78, 58);
    floorInlay(x, 371, 78, 69);
  }
  runner(433, 307, 295, 39);
  for (const x of [494, 592]) {
    block(x - 14, 275, 29, 10, "#391426");
    edge(x - 14, 275, 29, 10, "#ffb34c");
    textAt(x === 494 ? "312" : "PORTER", x, 277, paper, 0, "center");
    sconce(x + 22, 293);
  }
  hotelWall(438, 150, 285, 73, true);
  glow(495, 253, 76, "#87b8ff", 0.44);
}

function factoryWindow(x, y, w, h) {
  block(x - 4, y - 5, w + 8, h + 11, "#11122b");
  edge(x - 2, y - 2, w + 4, h + 4, "#8a5356");
  wash(x, y, w, h, "#918fea", "#282754");
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5; i++) {
      const sx = r(x + (i * w) / 5),
        sy = r(y + (j * h) / 4);
      const tint = (sx * 19 + sy * 13) % 7;
      block(
        sx,
        sy,
        r(w / 5) - 1,
        r(h / 4) - 1,
        ["#0a1126a6", "#e8f7ff6c", "#ffad6a40", "#6264da52", "#27255f55", "#12163755", "#e4f9ff18"][
          tint
        ]
      );
      block(sx - 1, sy, 1, r(h / 4), ink);
      if (tint === 0) line(sx + 2, sy + 1, sx + 6, sy + 6, "#cdc2f033");
    }
  block(x - 2, y + h / 2, w + 4, 2, "#181330");
  block(x - 3, y + h, w + 6, 2, "#857297");
  glow(x + w / 2, y + h * 0.45, w, "#7484ff", 0.34);
}
function striped(x, y, w) {
  block(x, y, w, 6, "#1d1a31");
  for (let i = 0; i < w - 6; i += 10)
    for (let h = 0; h < 5; h++) block(x + i + h, y + h, 5, 1, "#c18246");
}
function factoryWall(x, y, w) {
  bricks(x, y, w, 90, true);
  for (let i = x + 9; i < x + w - 47; i += 93) {
    factoryWindow(i, y + 13, 45, 44);
    pipes(i + 63, y, 6, 89, true);
    patch([i, y + 56, i + 45, y + 56, i + 99, y + 141, i + 25, y + 139], "#8fdbff14");
  }
  pipes(x, y + 68, w, 6);
  block(x, y + 89, w, 5, "#0a0a1b");
}
function pumpRoom(hotel) {
  const x = hotel ? 408 : 328,
    w = hotel ? 544 : 640;
  // The same masons built both doors. The steam pipes are different.
  factoryWall(-48, -94, w + 74);
  bricks(0, -71, w, 91, !hotel);
  for (let a = 4; a < w; a += 79) {
    pipes(a, -73, 6, 94, true);
    block(a + 5, -65, 2, 82, "#130c2699");
    if (Math.abs(x - a) > 66) {
      const im = images.pump_still;
      g.drawImage(im, 120, 39, 100, 113, a + 8, -58, 68, 77);
      glow(a + 34, -34, 39, hotel ? "#e07648" : "#418ed6", 0.31);
    }
  }
  block(0, 16, w, 6, "#232041");
  block(0, 14, w, 2, "#776383");
  pipes(0, -55, w, 6);
  pipes(0, -63, w, 6);
  g.drawImage(images.pump_still, 318, 18, 166, 136, x - 64, -83, 128, 106);
  anchored(hotel ? "prop_hotel_iron_door_sealed" : "prop_tannery_accord_door_marked", x, 24);
  if (!hotel) textAt("FOLLOW THE WATER", x + 39, -9, cream, 0, "left", true);
  for (const a of [x - 39, x + 39]) sconce(a, 0);
  for (let y = 40; y < 360; y += 84) {
    block(17, y, w - 34, 1, "#0101258b");
    block(17, y + 1, w - 34, 1, "#b1bcff17");
    for (let i = 27; i < w - 16; i += 68) block(i, y - 1, 2, 2, "#90a4d044");
  }
  for (let i = 0; i < 18; i++) block(x - 90 + i * 11, 112, 6, 2, "#deb75c88");
  for (const xx of [22, w - 30]) pipes(xx, 11, 8, 302, true);
  const drain = hotel ? 221 : 256;
  block(drain, 25, 13, 275, "#0a132a");
  for (let i = 30; i < 300; i += 5) {
    block(drain, i, 13, 2, "#354355");
    block(drain + 1, i, 12, 1, "#557887");
  }
  for (let i = 65; i < w; i += 130) {
    mirrorStreak(i, 32, 21, 191, "#5384bc");
    glow(i, 245, 58, "#217594", 0.28);
  }
  setProps([
    ["grate", x, 56],
    ["prop_tannery_barrel_rust", 142, 203],
    ["prop_tannery_chain_hook", 116, 167],
    ["prop_tannery_pallet", 324, 252]
  ]);
  if (!hotel) {
    g.drawImage(images.pump_still, 133, 49, 73, 101, 193, 71, 73, 72);
    pipes(52, 256, 188, 6);
    setProps([
      ["drums", 527, 158],
      ["grate", 218, 240],
      ["prop_tannery_lockers_closed", 457, 359]
    ]);
    glow(226, 132, 48, "#82a3ee", 0.35);
  }
}
function dyeVats(upstairs) {
  factoryWall(0, -76, 704);
  for (let a = 147; a < 550; a += 126) {
    striped(a, 25, 83);
    festoon(a, 20, 126, 22, "#121329");
    pipes(a + 100, -17, 5, 135, true);
  }
  for (let y of [112, 240]) {
    for (let x of [205, 317, 429]) {
      let col = (y === 112 ? [pink, gold, mint] : ["#ba77ff", "#609bff", "#ff784b"])[
        (x - 205) / 112
      ];
      oval(x + 7, y + 18, 43, 15, "#090a1dc0");
      patch([x - 13, y + 8, x + 28, y + 10, x + 42, y + 68, x - 26, y + 70], col + "16");
      mirrorStreak(x - 17, y + 19, 38, 50, col);
      glow(x + 4, y - 7, 66, col, 0.25);
    }
  }
  if (upstairs) {
    const src = images.tannery_01;
    // Use the same six pools of dye as the camera. Bridge panels sit on top.
    g.drawImage(src, 0, 28, 320, 140, 147, 44, 453, 242);
    wash(147, 44, 453, 242, "#10072930", "#10042924");
    for (let j = 1; j <= 19; j++)
      for (let i = 8; i < 43; i++) {
        if (cell(i, j) !== "=") continue;
        const x = i * 16,
          y = j * 16;
        block(x, y, 16, 16, "#1d2039");
        tile("tannery", 7, 1, x, y);
        for (let d of [-1, 1]) {
          if (cell(i, j + d) !== "=") {
            block(x, y + (d > 0 ? 14 : 0), 16, 2, "#eda24c");
            block(x + 4, y + (d > 0 ? 14 : 0), 2, 2, "#42233a");
          }
          if (cell(i + d, j) !== "=") block(x + (d > 0 ? 14 : 0), y, 2, 16, "#c07e47");
        }
      }
    for (let x of [185, 289, 368, 488, 567]) {
      block(x, 146, 2, 15, ink);
      block(x, 146, 2, 2, gold);
    }
    block(180, 146, 412, 2, "#15122b");
    block(180, 146, 412, 1, "#c07e47");
    // Foreman's office, punched cards, coat and the photograph under the mug.
    bricks(456, 292, 147, 44, true);
    factoryWindow(491, 292, 63, 33);
    sprite("calendar", 464, 301);
    sprite("porter_uniform", 566, 297, 21, 26);
    glow(529, 375, 75, "#ffa85b", 0.43);
    g.drawImage(images.tannery_10, 0, 2, 320, 178, 225, 303, 121, 57);
    setProps([
      ["radio_table", 593, 413],
      ["suitcase", 492, 433],
      ["prop_tannery_pallet", 143, 257]
    ]);
  } else {
    for (const x of [141, 554]) pipes(x, 16, 5, 432, true);
    for (const y of [58, 244, 426]) striped(18, y, 84);
    for (const y of [127, 260])
      for (let i = 0; i < 54; i++) block(155 + i * 7, y, 3, 2, "#bb8a4d7c");
    g.drawImage(images.tannery_03, 49, 27, 90, 140, 81, 294, 39, 61);
    for (let col = 0; col < 4; col++) {
      const x = 253 + 17 * col;
      flatDye(x, 344, [pink, gold, blue, mint][col]);
    }
    setProps([
      ["pallets", 496, 434],
      ["drums", 579, 183],
      ["cart", 330, 415],
      ["prop_tannery_lockers_closed", 651, 126]
    ]);
  }
}
function flatDye(x, y, c) {
  for (let j = 0; j < 18; j++) {
    const width = 10 + ((j * 37) % 17);
    block(x - width * 0.5, y + j * 2, width, 2, c + "33");
    block(x - 5 + (j % 13), y + j * 2, 3, 1, c + "66");
  }
}
// Broken reflections in the rainwater between the tram rails.
function wetYard() {
  for (let k = 0; k < 5; k++) {
    const x = 88 + k * 155,
      y = 302 + (k % 2) * 45;
    const c = k % 2 ? "#8acfff" : "#ffbe69";
    for (let j = 0; j < 3; j++) {
      const yy = y + j * 84,
        xx = x + Math.sin(k + j * 3) * 32;
      for (let i = 0; i < 24; i++) {
        const span = Math.sin((i / 24) * PI) * (45 + 13 * Math.sin(i * 2.43 + k));
        block(xx - span, yy + i, 2 * span, 1, "#0e103e7e");
        if (i % 4 !== 3)
          block(xx + Math.sin(i * 5) * 11 - 10, yy + i, 5 + (i % 5) * 4, 1, c + "53");
      }
      for (let i = 0; i < 12; i++)
        block(xx + Math.sin(i * 8) * 45, yy + i * 2, 3 + ((i * 7) % 15), 1, c + "45");
    }
  }
  for (const x of [143, 363, 636, 800]) {
    const c = x % 2 ? "#ffbd64" : "#94d3ff";
    for (const y of [247, 452]) {
      const xx = x + (y === 452 ? 23 : 0);
      oval(xx, y, 43, 7, "#15102d77");
      block(xx - 3, y - 65, 6, 66, ink);
      block(xx - 2, y - 57, 2, 55, "#a0756f");
      block(xx - 12, y - 69, 24, 6, ink);
      block(xx - 11, y - 68, 21, 2, "#8e746c");
      block(xx - 9, y - 63, 18, 3, c);
      block(xx - 6, y - 62, 12, 2, cream);
      patch([xx - 9, y - 60, xx + 9, y - 60, xx + 61, y + 28, xx - 18, y + 26], c + "19");
      glow(xx, y - 61, 55, c, 0.54);
      glow(xx + 20, y + 5, 64, c, 0.27);
      mirrorStreak(xx + 6, y + 5, 17, 68, c);
    }
  }
  for (const x of [119, 276, 432, 589, 745]) {
    const y = 247;
    block(x - 21, y - 16, 42, 11, "#121027");
    textAt("BAY 0" + (1 + Math.floor(x / 155)), x, y - 14, gold, 0, "center");
  }
  for (let i = 0; i < 4; i++) {
    const x = 73 + i * 236;
    festoon(x, 353, 236, 29, ink);
    festoon(x, 356, 236, 22, "#2e2134");
    block(x - 2, 350, 4, 79, "#141024");
    block(x - 1, 355, 1, 68, "#816968");
    lantern(x, 354, red);
  }
}
function yardStreet() {
  skyline(-32, 18, 1010, 123);
  factoryWall(79, 142, 730);
  g.drawImage(images.tannery_02, 0, 0, 320, 180, 277, 120, 229, 117);
  g.drawImage(images.tannery_05, 0, 0, 320, 171, 16, 301, 62, 54);
  for (const x of [201, 727]) {
    block(x - 23, 168, 46, 77, "#110f2c");
    block(x - 21, 168, 42, 12, "#4e3e5c");
    for (let y = 170; y < 188; y += 3) block(x - 20, y, 40, 2, "#776283");
    striped(x - 24, 160, 48);
    glow(x, 185, 34, gold, 0.35);
    mirrorStreak(x - 10, 234, 22, 44, gold);
  }
  for (let i = 0; i < 3; i++) festoon(127 + i * 231, 100, 224, 34 + i * 5, black, true);
  for (let y of [263, 407, 530])
    for (let i = 0; i < 58; i++) block(96 + i * 14, y, 8, 2, "#c48a5f66");
  // Overhead rails and a cobbled yard, with the canal on the left.
  for (let x of [304, 533]) {
    for (let j = 262; j <= 558; j += 15) block(x - 5, j, 38, 4, "#301d3166");
    for (let a of [x, x + 25]) {
      block(a, 259, 4, 311, "#22142e");
      block(a, 259, 2, 311, "#81626b");
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = 87 + 145 * i;
    setProps([
      ["signal", x, 575],
      ["prop_tannery_pallet", x + 84, 502]
    ]);
    glow(x, 519, 58, i % 2 ? "#e45c54" : gold, 0.3);
    mirrorStreak(x, 524, 18, 43, pink);
  }
  wetYard();
  for (let i = 0; i < 4; i++) striped([52, 146, 403, 818][i], 574, 40);
  setProps([
    ["pallets", 324, 367],
    ["drums", 640, 429],
    ["barrier", 484, 550],
    ["prop_tannery_yard_shed", 747, 372],
    ["prop_tannery_barrel_gold", 659, 364],
    ["prop_tannery_crate", 508, 340],
    ["prop_tannery_barrel_rust", 819, 454]
  ]);
}
function laneStreet() {
  factoryWall(40, -58, 412);
  for (let i = 0; i < 4; i++) anchored("prop_tannery_lane_chainlink_section", 100 + i * 88, 65);
  anchored("prop_tannery_lane_factory_gate", 264, 65);
  anchored("prop_tannery_lane_chainlink_cut_hole", 377, 65);
  anchored("prop_tannery_sign_halvorsen", 267, 18);
  anchored("prop_tannery_lane_tomas_shack", 134, 107);
  festoon(30, -5, 165, 39, ink, true);
  festoon(201, -2, 222, 21, ink);
  for (let i = 0; i < 4; i++) {
    const xx = [72, 200, 264, 376][i];
    block(xx - 7, 42, 14, 13, ink);
    textAt(["A", "D", "B", "C"][i], xx, 45, gold, 1, "center");
    mirrorStreak(xx - 5, 55, 17, 63, gold);
  }
  block(33, 195, 429, 5, "#17142d");
  block(35, 196, 429, 1, "#db796a");
  for (let i = 0; i < 380; i++)
    block(
      23 + ((i * 47) % 403),
      203 + ((i * 23) % 49),
      2 + (i % 12),
      1,
      i % 2 ? "#618bba55" : "#ffad6926"
    );
}
function lintInterior() {
  // Washers, the sock, a lost property shelf, and Pip's half-finished radio.
  bricks(-4, -42, 329, 60, true);
  festoon(0, 3, 168, 25, ink, true);
  for (let i = 0; i < 5; i++) anchored("prop_lint_trap_washer_running", 33 + i * 29, 48);
  block(18, 49, 144, 2, "#534367");
  sprite("neon_open", 211, 12);
  block(211, 35, 64, 3, ink);
  block(211, 35, 64, 1, gold);
  for (let i = 0; i < 6; i++) {
    block(213 + 10 * i, 29 - (i % 4), 7, 6 + (i % 4), i % 2 ? "#72548d" : "#a5536b");
    block(220 + 10 * i, 30, 1, 4, "#fff3bd");
  }
  block(122, 38, 4, 12, pink);
  block(119, 47, 5, 4, pink);
  mirrorStreak(125, 57, 30, 57, pink);
  floorInlay(97, 116, 117, 43);
  glow(228, 41, 58, pink, 0.37);
}
function decorateRoom() {
  switch (m.id) {
    case "hotel.ballroom":
      danceFloor();
      break;
    case "hotel.lobby":
      reception();
      break;
    case "hotel.upper":
      roofWalk();
      break;
    case "hotel.subbasement":
      pumpRoom(true);
      break;
    case "tannery.basement":
      pumpRoom(false);
      break;
    case "tannery.vathall":
      dyeVats(false);
      break;
    case "tannery.catwalks":
      dyeVats(true);
      break;
    case "tannery_lane":
      laneStreet();
      break;
    case "tannery.yard":
      yardStreet();
      break;
    case "lint_trap":
      lintInterior();
      break;
    case "nest_perch":
      skyline(-8, 65, 346, 101);
      block(0, 62, 320, 6, "#19162d");
      block(0, 62, 320, 1, "#d46c75");
      festoon(10, 37, 240, 21, ink, true);
      prop("washing", 137, 96, true);
      mirrorStreak(244, 145, 26, 34, "#fc914b");
      break;
  }
}

// The north gallery can be seen above the dance floor from the south.
// As Bo walks under it the underside clears, keeping the actual route visible.
let gallery;
function balcony() {
  if (!gallery)
    gallery = painted(531, 153, () => {
      const sw = images.hotel_01;
      g.drawImage(sw, 0, 0, 320, 106, 0, 0, 531, 149);
      block(0, 92, 531, 56, "#34142a");
      for (let i = 0; i < 15; i++) tile("hotel", 1, 4, 3 + i * 36, 113, 2, 1);
      // Match the repeating decoration on the Perch wall.
      for (const x of [2, 130, 265, 400]) {
        g.drawImage(sw, 57, 74, 107, 62, x, 69, 128, 71);
      }
      for (let x = 0; x < 531; x += 48) anchored("prop_hotel_balcony_railing", x + 24, 69);
      for (let x of [28, 132, 395, 501]) {
        column(x, 148, 88);
        sconce(x + 15, 111);
      }
      for (let x of [81, 459]) {
        velvet(x - 23, 71, 46, 69);
        sconce(x, 96);
      }
      for (const x of [56, 421]) anchored("prop_hotel_armchair_torn", x, 147);
      block(0, 141, 531, 3, "#381c32");
      block(0, 142, 531, 1, "#bf7945");
      wash(0, 143, 531, 10, "#180d22cc", "#110d2300");
    });
  const alpha = clamp((p.y - 16.8) / 2.2, 0, 1) * clamp((p.x - 7) / 3, 0, 1);
  if (alpha === 0) return;
  fade(alpha, () => {
    g.drawImage(gallery, 120, 125);
    for (let x of [199, 349, 490]) {
      glow(x, 167, 78, "#adcaff", 0.41);
      mirrorStreak(x - 19, 267, 32, 78, blue);
    }
    for (let i = 0; i < 26; i++)
      block(325 + ((i * 41) % 132), 136 + ((t * 96 + i * 61) % 169), 1, 3, "#d2e9ff8f");
  });
}
function steam(x, y, color, time = t) {
  for (let i = 0; i < 10; i++) {
    const u = (time * 0.38 + i * 0.1) % 1;
    block(
      x + Math.sin(u * 6 + time) * 3,
      y - 14 * u,
      1 + (i % 3),
      2,
      color + (u < 0.5 ? "b7" : "65")
    );
  }
}
function lantern(x, y, c) {
  block(x - 3, y - 7, 7, 8, ink);
  block(x - 2, y - 6, 5, 5, c);
  block(x, y - 5, 1, 3, cream);
  glow(x, y - 3, 20, c, 0.42);
}
function swaying(x, y, length, scale) {
  const dx = 3 * Math.sin(t * scale);
  line(x, y, x + dx, y + length, "#24132c");
  anchored("prop_hotel_chandelier", x + dx, y + length + 42);
  glow(x + dx, y + length + 27, 47, "#ffc474", 0.29);
}
function waterStars(x, y, w, h, palette) {
  for (let i = 0; i < 38; i++) {
    const xx = x + ((i * 31) % w),
      yy = y + ((i * 29) % h);
    const phase = t * 0.75 + i * 1.36;
    block(
      xx + Math.sin(phase) * 3,
      yy,
      2 + 4 * (1 + Math.sin(phase)),
      1,
      palette[i % palette.length]
    );
  }
}
function passingLight() {
  if (!trainPassing()) return;
  const phase = (p.train - 44) / 8;
  if (street()) {
    for (let i = 0; i < 7; i++) {
      const x = 740 - phase * 1040 + i * 47;
      patch([x, 121, x + 23, 121, x + 80, 305, x + 41, 305], "#ffe17e24");
    }
  }
  if (m.spot === "tannery" && !aim) {
    const x = cam.x + 450 - phase * 739;
    for (let i = 0; i < 5; i++) {
      const k = x + i * 29;
      patch([k, cam.y, k + 14, cam.y, k + 90, cam.y + 184, k + 70, cam.y + 184], "#ffdda329");
    }
  }
}
function livingRoom() {
  if (street()) {
    steam(162, 213, "#fff8ce");
    steam(183, 214, "#fff7c3", t + 1);
    waterStars(71, 267, 157, 35, ["#ffd89d98", "#ef597942", "#8364bd57"]);
    waterStars(349, 261, 296, 45, ["#a4dcfb80", "#ff899354", "#8364bdb2"]);
    glow(581, 196, 81, "#fc8e42", 0.29);
    neighbourhood();
  } else if (m.id === "hotel.ballroom") {
    balcony();
    swaying(269, 9, 115, 0.9);
    for (let i = 0; i < 16; i++)
      block(167 + i * 27, 202 + Math.sin(t * 1.02 + i * 1.2) * 11, 1, 1, "#f6e2a795");
    if (p.y > 22) glow(368, 378, 90, "#e08776", 0.23);
    if (!flag("piano")) {
      for (let i = 0; i < 3; i++)
        actor("critter_pigeon_idle", 532 + i * 13, 373, point(i === 1 ? -1 : 1, 0), 3 + i);
    }
  } else if (m.id === "hotel.upper") {
    if (flag("demo")) {
      lantern(20, 342, "#ff5342");
      glow(218, 445, 34, gold, 0.41);
      for (let i = 0; i < 35; i++)
        block((i * 79 + t * 53) % 440, 180 + ((i * 71 + t * 21) % 270), 3, 1, "#ffefca70");
    }
  } else if (m.id === "hotel.lobby") {
    if (p.y < 19) {
      swaying(344, -21, 114, 1.15);
      lantern(424, 73, gold);
    }
  } else if (m.id === "nest_perch") {
    block(240 - ((t * 6) % 290), 30, 2, 1, "#ffcc85");
    steam(266, 116, "#ffcb92");
  } else if (isHome()) {
    glow(59, 86, 75, "#fa4450", 0.22);
    glow(197, 81, 59, gold, 0.29);
    steam(199, 100, "#fff8d7");
    for (let i = 0; i < 18; i++)
      block(380 + ((i * 11) % 57), 10 + ((i * 29 + t * 74) % 49), 1, 2, "#bbd5ff79");
    if (p.day > 1) lantern(379, 79, "#ff9c4d");
  } else if (m.id === "lint_trap") {
    for (let i = 0; i < 5; i++) {
      const x = 33 + i * 29,
        a = t * (2 + i * 0.04);
      if (i === 3) continue;
      for (let j = 0; j < 3; j++)
        block(x + Math.cos(a + j * 0.7) * 6, 33 + Math.sin(a + j * 0.7) * 5, 2, 2, "#ffe4fc9d");
    }
    steam(212, 74, "#f5bedd");
  } else if (m.id === "tannery_lane" || m.id === "tannery.yard") {
    const lane = m.id === "tannery_lane";
    for (let j = 0; j < 3; j++) steam(lane ? 339 : 769, lane ? 122 : 253, "#ffb364", t + j * 0.35);
    if (lane) waterStars(56, 207, 355, 42, ["#9176e971", "#fff28462", "#a1e3e290"]);
    else {
      for (let i = 0; i < 50; i++) {
        const x = (i * 129) % 875,
          y = 259 + ((i * 109) % 311);
        const phase = (i * 0.29 + t * 0.73) % 1;
        if (phase < 0.67) oval(x, y, 1 + phase * 9, 0.65, phase < 0.38 ? "#add8ff60" : "#b7dcf528");
      }
      waterStars(1, 125, 45, 434, ["#9583ff80", "#9776aa48"]);
      lantern(720, 180, red);
      lantern(201, 180, red);
    }
  } else if (m.id.endsWith("basement")) {
    const x = m.spot === "hotel" ? 408 : 328;
    for (let i = 0; i < 3; i++) steam(x - 71 + i * 4, 30, "#a9e5fb", t + 1.3 * i);
    waterStars(x - 56, 77, 98, 23, ["#5799bd78", "#b9fbdf64", "#91c2fd99"]);
    if (m.spot === "tannery" && !flag("valve")) steam(226, 95, "#b9dfff");
  } else if (m.spot === "tannery") {
    for (let x of [208, 320, 434]) {
      for (let i = 0; i < 2; i++) steam(x + i * 7, 87, "#d7e1ef", t + i * 2 + x * 0.1);
      if (m.id === "tannery.vathall")
        for (let i = 0; i < 3; i++)
          block(x + i * 8, 102 + ((t * 9 + i * 5) % 22), 1, 3, "#ffeab155");
    }
  }
  passingLight();
}

// Street changes survive re-entry and a reload because the covers and pasted
// locations are the source of truth. The first reply stays on its own wall.
const reactionKinds = {
  ball: "dance",
  piano: "dance",
  puddle: "dance",
  chan: "lights",
  bed: "laundry",
  chair: "laundry",
  post: "memories",
  clock: "clock",
  chief: "chief",
  mags: "tea",
  desk: "bell",
  van: "watch",
  door: "watch"
};
function wallLife(w) {
  const frame = p.issues[w.issue],
    x = walls[w.id].x * 16 + 8;
  if (!frame) return;
  const hasReply = w.issue === 0 && p.day >= 2;
  if (hasReply) {
    block(x - 14, 221, 30, 14, paper);
    block(x - 8, 219, 12, 4, pink);
    for (let j = 0; j < 3; j++) block(x - 10, 225 + 3 * j, 14 + 3 * (j % 2), 1, "#785574");
    if (!flag("answer")) textAt("!", x + 19, 216 + r(2 * Math.sin(t * 3)), gold, 1, "center", true);
  }
  if (!w.issue && p.day < 2) return;
  const c = w.issue ? mint : gold;
  lantern(x - 16, 234, c);
  lantern(x + 19, 231, c);
  glow(x, 222, 32, c, 0.26);
}
function coverResponse(theme, wallX) {
  // Keep the gathering off the posting and clear of the six doorways and stalls.
  const kind = reactionKinds[theme],
    y = 249;
  const x = [115, 65, 228, 325, 453, 565][p.walls[0].id];
  const centre = clamp(wallX, 94, 615);
  if (kind === "dance" || kind === "lights") {
    festoon(centre - 98, 139, 181, 21, ink, true);
    if (kind === "dance") {
      const v = prefs.flashSafe ? 0 : Math.sin(t * 2.1);
      actor("ambient_hare_idle", x - 33 + v * 4, y + 6, point(1, 0), 3, null, Math.abs(v) * 2);
      actor("ambient_cat_idle", x - 8 + v * 5, y + 6, point(-1, 0), 2, null, Math.abs(v) * 1.5);
      for (let i = 0; i < 7; i++) oval(x - 51 + i * 12, 260 + 2 * Math.sin(i), 6, 1, "#ef896580");
    } else {
      anchored("prop_hotel_chandelier", x, 190);
      glow(x, 174, 47, gold, 0.51);
    }
  } else if (kind === "chief") {
    actor("biscuit_doze", x - 16, 256);
    block(x - 46, 251, 12, 4, pink);
    block(x - 45, 250, 10, 1, cream);
  } else if (kind === "laundry") {
    sprite("washing", centre - 58, 144);
    sprite("porter_uniform", centre + 12, 159, 23, 29);
  } else if (kind === "memories" || kind === "clock") {
    if (kind === "clock") anchored("prop_hotel_lobby_clock", x - 18, 189);
    else
      for (let i = 0; i < 3; i++) {
        const a = photo(p.issues[0].page[i]);
        block(x - 49 + i * 30, 174, 26, 18, paper);
        drawPrint(a, x - 48 + i * 30, 175, 24, 14);
      }
  } else if (kind === "watch") {
    block(x - 63, 175, 55, 15, ink);
    textAt("EYES OPEN", x - 36, 179, gold, 0, "center");
    actor("ambient_courier_idle", x - 29, 256);
  } else if (kind === "tea" || kind === "bell") {
    anchored("radio_table", x - 12, 250);
    if (kind === "tea") {
      anchored("prop_hotel_armchair", x - 41, 253);
      teaCups(x - 17, 224, true);
    } else {
      oval(x - 11, 224, 6, 4, gold);
      block(x - 12, 217, 2, 5, cream);
    }
  }
}
function teaCups(x, y, two) {
  for (let i = 0; i < (two ? 2 : 1); i++) {
    const a = x + i * 13;
    block(a - 4, y + 4, 10, 1, ink);
    edge(a + 3, y, 4, 4, paper);
    block(a - 2, y - 1, 6, 5, cream);
    block(a - 2, y - 1, 6, 1, "#8b4826");
    steam(a, y - 1, "#ffe7c4", t + i * 2);
  }
}
function neighbourhood() {
  const zero = p.issues[0],
    one = p.issues[1];
  if (flag("tea") && zero) {
    block(111, 201, 20, 28, paper);
    drawPrint(photo(zero.cover), 113, 205, 16, 14);
    sprite("tape_pink", 115, 198, 13, 4);
    textAt("CQ", 121, 220, ink, 0, "center");
    teaCups(182, 222, true);
  }
  for (const w of p.walls) wallLife(w);
  if (!p.walls.length) return;
  const a = walls[p.walls[0].id],
    x = a.x * 16 + 8;
  if (p.day === 1)
    actor("ambient_rabbit_idle", x + (x > 530 ? -26 : 26), 249, point(x > 530 ? 1 : -1, 0));
  if (p.day >= 2) {
    coverResponse(zero.theme, x);
    const newPost = p.walls.find((w) => w.issue === 1);
    if (newPost && one) {
      const x = walls[newPost.id].x * 16 + 8;
      if (one.theme === "was") {
        const colors = [pink, gold, blue, mint, "#bb81ff", "#ff7959"];
        for (let i = 0; i < 6; i++) colorHand(x - 22 + i * 8, 183 + (i % 2) * 6, colors[i]);
        sprite("washing", 342, 135);
        festoon(296, 134, 169, 23, ink, true);
      }
      if (one.theme === "wants") {
        for (const j of [81, 258, 484, 659]) {
          block(j - 28, 161, 57, 13, "#eac896");
          textAt("FOR SALE", j, 164, ink, 0, "center");
          line(j - 20, 162, j + 17, 172, "#cb183c", 2);
          line(j + 20, 162, j - 20, 172, "#cb183c", 2);
        }
      }
      if (one.theme === "under") {
        for (const a of [63, 260, 388, 563, 674]) {
          const y = 237;
          line(a, y, a, y - 12, paper);
          line(a - 6, y - 11, a, y - 6, paper);
          line(a + 6, y - 11, a, y - 6, paper);
          lantern(a + 7, y + 4, gold);
        }
      }
      if (p.day === 3) {
        actor("ambient_hare_idle", 197, 249);
        actor("ambient_rabbit_idle", 133, 243);
        sprite("tape_mint", 137, 177);
        block(126, 181, 80, 13, ink);
        textAt(
          ["was", "wants", "under"].includes(one.theme)
            ? { was: "DYE WORKERS", wants: "TENANTS", under: "NIGHT WATCH" }[one.theme]
            : "READERS",
          166,
          184,
          mint,
          0,
          "center"
        );
      }
    }
  }
}
