// The manuscript's insert numbers identify objects in the scene. They use
// the game's own press type, ink, native photos and paper at 320 by 180.
const carmine = "#a82840",
  carbon = "#241932",
  cobalt = "#274e79";
function stationery(x, y, w, h, color = paper) {
  block(x + 3, y + 3, w, h, "#090519af");
  block(x, y, w, h, color);
  stipple(x, y, w, h, Math.round((w * h) / 35), ["#9a382018", "#fce8a12b"]);
}
function oldSideDoor() {
  grid(W, H, true);
  stationery(27, 13, 134, 132);
  stationery(161, 13, 132, 132, "#ffe7ad");
  block(154, 13, 11, 132, "#82213b1a");
  block(160, 13, 1, 132, "#4223376e");
  block(30, 16, 124, 25, carmine);
  cutout("SIDE DOOR", 92, 20, 16, true);
  sprite("letter_photo", 30, 43, 124, 74);
  block(30, 118, 124, 23, carbon);
  textAt("WE LET OURSELVES IN", 92, 126, paper, 0, "center");
  textAt("EDITED BY MAGS", 227, 22, carmine, 1, "center");
  // Bo's first published photograph, in two inks.
  block(170, 37, 114, 68, carbon);
  block(172, 39, 110, 64, "#c7b8a6");
  for (let i = 0; i < 14; i++) {
    const x = 173 + i * 8,
      y = 85 + ((i * 7) % 14);
    block(x, y, 8, 103 - y, carbon);
    block(x + 1, y - 4, 2, 5, carbon);
  }
  patch([198, 101, 206, 46, 220, 46, 227, 101], carbon);
  block(204, 44, 18, 5, carbon);
  block(205, 45, 16, 1, paper);
  for (let i = 0; i < 10; i++) block(207 - r(i * 0.7), 51 + i * 5, 4, 1, "#cbbdab");
  line(172, 55, 281, 86, "#34273e");
  line(172, 63, 281, 89, "#34273e");
  stipple(172, 39, 110, 64, 760, ["#170e303a", "#ffefc32c"]);
  textAt("Photo by Bo Crowman", 227, 111, ink, 0, "center");
  textAt("DON'T ASK FIRST", 227, 129, carmine, 1, "center");
  sprite("tape_clear", 144, 9, 33, 8);
}
function envelope() {
  grid();
  stationery(63, 13, 206, 125, "#e9b684");
  stationery(51, 23, 214, 125, "#ffdda7");
  for (const x of [52, 263]) {
    line(x, 24, 158, 95, "#bd8157");
    line(x, 147, 150, 91, "#bd8157");
  }
  cutout("CROWBAR", 157, 30, 23, true);
  textAt("Q U A R T E R L Y", 157, 57, cobalt, 1, "center");
  edge(121, 73, 70, 63, cobalt);
  edge(123, 74, 67, 60, "#4e5179");
  for (let i = 0; i < 8; i++) {
    const x = 129 + 7 * i,
      h = 11 + ((i * 11) % 17);
    edge(x, 124 - h, 7, h, cobalt);
    block(x + 2, 121 - h, 1, 4, cobalt);
  }
  edge(151, 89, 13, 35, cobalt);
  line(151, 89, 158, 80, cobalt);
  line(158, 80, 163, 89, cobalt);
  line(127, 125, 185, 126, cobalt);
  textAt("COVER", 70, 88, cobalt, 1);
  line(78, 101, 115, 112, cobalt);
  textAt("NO ADS", 201, 83, carmine, 1);
  line(200, 96, 243, 94, carmine);
  line(214, 142, 276, 83, ink, 5);
  line(214, 142, 276, 83, gold, 3);
  block(275, 80, 5, 5, pink);
}
function wallPrint(i) {
  return i === 5
    ? personalImage(p.pose || 0)
    : personalImage([0, 2, 1, 2, 0][i], ["bridge", "tea", "works", "pip", "shoes"][i]);
}
function thursdayWall() {
  grid(W, H, true);
  for (let i = 0; i < 6; i++) {
    const x = 14 + (i % 3) * 99,
      y = 8 + Math.floor(i / 3) * 76;
    stationery(x, y, 92, 67);
    const k = wallPrint(i);
    if (i === 0 || i === 3) g.drawImage(images[k], 43, 9, 241, 155, x + 4, y + 4, 84, 49);
    else sprite(k, x + 4, y + 4, 84, 49);
    if (i < 2) block(x + 4, y + 4, 84, 49, "#cd87434d");
    if (i === 1) block(x + 46, y + 44, 3, 2, gold);
    textAt(
      ["5 WEEKS AGO", "MUSTARD", "3 WEEKS AGO", "2 WEEKS AGO", "LAST WEEK", "TODAY"][i],
      x + 46,
      y + 56,
      ink,
      0,
      "center"
    );
    sprite(i % 2 ? "tape_mint" : "tape_pink", x + 31, y - 3, 30, 7);
  }
}
function atlasIssue() {
  grid(W, H, true);
  stationery(24, 10, 134, 140, "#cde3ec");
  stationery(158, 10, 138, 140, cream);
  block(27, 13, 128, 29, cobalt);
  textAt("S I D E  D O O R", 91, 22, cream, 1, "center");
  g.drawImage(images.beforeTrain, 57, 29, 124, 98, 28, 43, 126, 78);
  textAt("GOODBYE TO THE PERCH", 91, 126, cobalt, 0, "center");
  textAt("Courtesy of Sterling-Holt", 91, 137, ink, 0, "center");
  textAt("COME HOME", 227, 21, cobalt, 1, "center");
  textAt("TO THE PERCH", 227, 33, cobalt, 1, "center");
  g.drawImage(images.nest_01_a, 175, 0, 145, 148, 165, 48, 123, 65);
  block(160, 10, 2, 140, "#42416c42");
  textAt("From 400 Marks a month", 227, 120, cobalt, 0, "center");
  textAt("STERLING-HOLT", 227, 135, carmine, 1, "center");
}
function handbill() {
  grid(W, H, true);
  for (let i = 0; i < 3; i++) {
    const x = [9, 190, 74][i],
      y = [21, 16, 9][i];
    stationery(x, y, i === 2 ? 172 : 113, 138, i === 2 ? paper : "#dfb879");
    if (i === 2) continue;
    for (let j = 0; j < 11; j++) block(x + 7, y + 35 + j * 8, 96, 2, "#a42c4744");
    block(x + 4, y + 6, 104, 20, carmine);
    textAt("ROOKERY ROW", x + 56, y + 12, paper, 1, "center");
  }
  edge(78, 13, 164, 130, carmine);
  block(85, 21, 150, 2, carmine);
  cutout("RENT", 160, 28, 24, true);
  textAt("STREET MEETING", 160, 58, carmine, 1, "center");
  block(86, 76, 148, 17, carbon);
  textAt("SUNDAY   •   4 PM", 160, 81, cream, 1, "center");
  textAt("UNION ROOMS", 160, 100, carbon, 1, "center");
  textAt("Bring your notice.", 160, 116, carmine, 0, "center");
  textAt("Bring a chair.", 160, 127, carmine, 0, "center");
  sprite("tape_yellow", 139, 5, 42, 6);
}
function lenWall() {
  grid(W, H, true);
  const issues = [
    "letter_photo",
    "tannery_05",
    "nest_03_street",
    "row_02",
    "tannery_01_then",
    "nest_01_a",
    null,
    "hotel_05",
    "letter_photo_wall",
    "row_01"
  ];
  issues.forEach((pic, i) => {
    const x = 12 + (i % 5) * 60,
      y = 8 + Math.floor(i / 5) * 74;
    if (!pic) {
      edge(x, y, 55, 68, gold);
      textAt("?", x + 28, y + 22, gold, 1, "center");
      textAt("ASHCOMBE", x + 28, y + 45, gold, 0, "center");
      return;
    }
    stationery(x, y, 55, 68);
    block(x + 2, y + 3, 51, 13, i % 2 ? carmine : carbon);
    textAt("SIDE DOOR", x + 28, y + 6, paper, 0, "center");
    sprite(pic, x + 3, y + 17, 49, 36);
    textAt("NO. " + (i + 1), x + 28, y + 56, ink, 0, "center");
    block(x + 26, y - 1, 4, 4, i % 2 ? pink : mint);
  });
}
function readerPost() {
  grid(W, H, true);
  const cards = [
    [9, 11, 147, 39],
    [167, 12, 143, 38],
    [8, 60, 145, 37],
    [165, 60, 146, 48],
    [33, 117, 253, 35]
  ];
  cards.forEach(([x, y, w, h], i) => {
    stationery(x, y, w, h, [cream, "#ffcfba", paper, "#dbead4", cream][i]);
    sprite(i % 2 ? "tape_yellow" : "tape_mint", x + r(w / 2) - 12, y - 3, 24, 6);
    wrap(script("wc." + (427 + i)), x + 9, y + 10, w - 17, i === 2 ? carmine : carbon, 10);
  });
}
const inserts = {
  t15: oldSideDoor,
  t16: envelope,
  t19: thursdayWall,
  t20: atlasIssue,
  f14: handbill,
  f15: lenWall,
  u25: readerPost
};
