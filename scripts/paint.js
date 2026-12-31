// Background geometry is baked once per room. Sprites, light, weather and props move independently.
const ink = "#110e27",
  black = "#080717",
  plum = "#28203e",
  paper = "#fff3bf",
  cream = "#fff9e7",
  pink = "#ff80af",
  gold = "#ffcf50",
  mint = "#74f4cc",
  blue = "#8fc8ff",
  lav = "#ada1c7",
  red = "#ff5c66";
let g = ctx,
  floorCanvas,
  props = [];
const r = Math.round;
function block(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(r(x), r(y), r(w), r(h));
}
function edge(x, y, w, h, c) {
  block(x, y, w, 1, c);
  block(x, y + h - 1, w, 1, c);
  block(x, y, 1, h, c);
  block(x + w - 1, y, 1, h, c);
}
function sprite(name, x, y, w, h) {
  const im = images[name];
  if (!im) throw Error("Missing sprite " + name);
  g.drawImage(im, r(x), r(y), w || im.width, h || im.height);
}
function part(name, x, y, sx, sy, w, h, scale = 1) {
  g.drawImage(images[name], sx, sy, w, h, r(x), r(y), r(w * scale), r(h * scale));
}
function oval(x, y, w, h, c) {
  g.beginPath();
  g.ellipse(r(x), r(y), w, h, 0, 0, PI * 2);
  g.fillStyle = c;
  g.fill();
}
function glow(x, y, radius, color, opacity = 0.28) {
  let grd = g.createRadialGradient(x, y, 2, x, y, radius);
  grd.addColorStop(0, color);
  grd.addColorStop(1, color + "00");
  g.save();
  g.globalAlpha *= opacity;
  g.globalCompositeOperation = "screen";
  g.fillStyle = grd;
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  g.restore();
}
function line(x, y, X, Y, c, w = 1) {
  g.beginPath();
  g.moveTo(r(x) + 0.5, r(y) + 0.5);
  g.lineTo(r(X) + 0.5, r(Y) + 0.5);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function tile(set, col, row, x, y, w = 1, h = 1) {
  part("tiles_" + set, x, y, col * T, row * T, w * T, h * T);
}
function drawRecordPlayer(x, y) {
  if (sound.current && prefs.music && !prefs.flashSafe) {
    const frame = Math.floor(sound.ctx.currentTime * 6) % 4;
    part("prop_nest_record_player_spin", x, y, frame * 32, 0, 32, 20);
  } else sprite("prop_nest_record_player_idle", x, y);
}
function anchored(key, x, y) {
  let im = images[key];
  sprite(key, x - im.width / 2, y - im.height);
}
function prop(key, x, y, front = false) {
  if (front) props.push({ key, x, y });
  else anchored(key, x, y);
}
function paintMap() {
  floorCanvas = document.createElement("canvas");
  const [cols, rows] = m.size_tiles;
  floorCanvas.width = cols * T + 256;
  floorCanvas.height = rows * T + 256;
  g = floorCanvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.translate(128, 128);
  props = [];
  const hotel = m.spot === "hotel",
    base = m.id.endsWith("basement"),
    lobby = m.id === "hotel.lobby",
    ball = m.id === "hotel.ballroom",
    yard = m.id === "tannery.yard";
  const street = m.id === "rookery_row",
    laundry = m.id === "lint_trap",
    lane = m.id === "tannery_lane";
  const a = "hotel",
    b = "tannery",
    c = "rookery_row",
    d = "tannery_lane",
    l = "lint_trap";
  block(-128, -128, floorCanvas.width, floorCanvas.height, black);
  if (street) {
    g = ctx;
    return;
  }
  if (m.id === "mags_flat") {
    paintFlat();
    g = ctx;
    return;
  }
  if (m.id === "union_rooms") {
    paintUnion();
    g = ctx;
    return;
  }
  if (m.spot === "ashcombe") {
    paintHill();
    g = ctx;
    return;
  }
  if (isHome()) {
    sprite(
      !p.day ? "nest_night" : p.day === 2 && flag("returned") ? "nest_dusk" : "nest_morning",
      0,
      0
    );
    g = ctx;
    return;
  }
  if (m.id === "nest_perch" || m.id === "hotel.upper" || lane || street) {
    for (let x = -320; x < cols * T; x += 320)
      sprite(
        m.id === "nest_perch" ? "skyline_perch_dusk" : "skyline_perch_night",
        x,
        m.id === "nest_perch" ? 0 : -64
      );
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      let q = cell(i, j),
        x = i * T,
        y = j * T,
        k = (i * 137 + j * 79 + i * j * 83) % 37;
      if (q === " ") continue;
      if (q === "o" || q === "^") {
        if (q === "o") {
          tile(a, 6, 2, x, y);
          if (cell(i, j - 1) !== "o") {
            tile(a, 7, 2, x, y);
            block(x, y, 16, 1, "#f48163");
          }
        } else tile(b, 6, 2, x, y);
        continue;
      }
      if (q === "~") tile(d, k % 3, 0, x, y);
      else if (q === "_") tile(c, j === 11 && i % 5 < 3 ? 6 : k < 6 ? 7 : 4 + (k % 2), 0, x, y);
      else if (q === "r" || m.id === "nest_perch") tile(c, k % 3 ? 2 : 3, 4, x, y);
      else if (laundry) tile(l, i > 12 ? 8 : k < 5 ? 1 : 0, 0, x, y);
      else if (q === "," || lane || street || yard)
        tile(lane || yard ? d : c, lane ? 6 : yard ? k % 2 : k < 3 ? 7 : 6, lane ? 0 : 1, x, y);
      else if (base) tile(b, 6, 4, x, y);
      else if (hotel) {
        let carpet =
          (lobby && i >= 14 && i <= 18) ||
          (ball && i <= 5) ||
          (m.id === "hotel.upper" && j >= 19 && j <= 21);
        if (carpet) tile(a, k % 8 === 0 ? 4 : 3, 3, x, y);
        else if (lobby && j < 9) tile(a, (i + j) % 2 ? 7 : 0, (i + j) % 2 ? 3 : 4, x, y);
        else tile(a, 6 + (k % 2), 0, x, y);
        if (lobby && (i === 14 || i === 18)) block(x + (i === 14 ? 1 : 14), y, 1, T, "#d97c40");
      } else tile(b, 6 + (k < 8 ? 1 : 0), 2, x, y);
      if (q === "x") tile(hotel ? a : b, hotel ? 7 : 0, hotel ? 1 : 3, x, y);
      if (q === "w")
        tile(hotel && !base ? a : b, hotel && !base ? 0 : 7, hotel && !base ? 3 : 4, x, y);
      if (q === "=") tile(b, 7, 1, x, y);
      if (q === "V")
        for (let n = 0; n < 4; n++)
          block(x + n * 4, y, n === 0 ? 2 : 1, T, n ? "#131320" : "#f9be48");
      if (q === "S")
        for (let n = 0; n < 4; n++) {
          block(x, y + 4 * n, T, 3, "#5d5163");
          block(x, y + 4 * n, T, 1, "#a48c82");
        }
      if (q === "H") tile(b, 1, 4, x, y);
      if (q === "v" || q === "g") {
        tile(b, 6, 3, x, y);
        block(x, y, 16, 16, "#06072677");
      }
      if (q === "d" || q === "s") {
        block(x, y, 16, 16, "#0c092951");
        block(x, y + 14, 16, 2, q === "s" ? mint : gold);
      }
      if (q === "f" || q === "G") {
        tile(d, q === "f" ? 2 : 3, 1, x, y);
        block(x, y, 16, 1, gold);
      }
      if (q === "R" && !(lobby && j === 22)) tile(b, 4, 2, x, y);
      if ("#LAW".includes(q)) {
        const high = j === 0 || (yard && j === 15) || (street && j === 6);
        if (high)
          for (let row = -3; row < 0; row++) {
            if (hotel && !base)
              tile(a, i % 7 === 2 ? 5 : 1, i % 7 === 2 ? 3 + row : 4, x, y + row * 16);
            else tile(b, 5 + Number(k === 1), 0, x, y + row * 16);
          }
        if (laundry) tile(l, 4, 0, x, y);
        else if (hotel && !base) tile(a, j === 0 ? 5 : 1, 4, x, y);
        else tile(b, base ? 4 : 5, base ? 4 : 0, x, y);
        if (q === "W" && cell(i - 1, j) !== "W")
          tile(hotel ? a : b, hotel ? 3 : 0, 0, x, y - 32, hotel ? 2 : 3, 3);
        if (q === "L") {
          block(x + 1, y - 13, 14, 29, "#251632");
          edge(x, y - 14, 16, 30, "#b86848");
          block(x + 6, y, 4, 4, gold);
        }
        if (cell(i, j + 1) !== "#") block(x, y + 16, 16, 5, "#04031b55");
      }
      if (m.dark[j][i] === "1") block(x, y, 16, 16, "#09062260");
    }
  if (m.id === "tannery.catwalks") {
    for (let [x, y, color] of [
      [12, 7, "magenta"],
      [19, 7, "teal"],
      [26, 7, "gold"],
      [12, 15, "violet"],
      [19, 15, "magenta"],
      [26, 15, "teal"]
    ]) {
      anchored("prop_tannery_vat_" + color, x * T + 12, y * T + 12);
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (cell(i, j) === "^") block(i * T, j * T, 16, 16, "#0d0b298b");
        if (cell(i, j) === "=") tile(b, 7, 1, i * T, j * T);
      }
    for (let i = 0; i < 42; i++) {
      let x = 238 + ((i * 17) % 99),
        y = 319 + ((i * 43) % 39);
      colorHand(x, y, ["#e35c8a", "#fbb763", "#2fa6ad"][i % 3]);
    }
    anchored("prop_tannery_chain_hook", 488, 95);
    anchored("prop_nest_mail_letter", 552, 376);
  }
  if (lobby) {
    // Broken beams, a glint at each safe take-off point, and a wash of light from the alley.
    for (let i = 2; i < 34; i++) {
      let start = i * 16,
        y = i >= 14 && i <= 16 ? 160 : 176;
      block(start, 160, 16, y - 144, "#080619");
      block(start, 160, 16, 2, "#482541");
      block(start + 3, 162, 1, 3 + (i % 10), "#34223a");
      for (let j = 0; j < 4; j++) block(start + j * 4, y + 12 + ((i * j) % 4), 3, 3, "#713841");
      if (i >= 14 && i <= 16) {
        block(start, 176, 15, 2, gold);
        block(start, 159, 15, 1, gold);
      }
    }
    for (let i = 0; i < 36; i++)
      if (i !== 18) {
        tile(b, 4, 2, i * 16, 349);
        block(i * 16, 349, 16, 2, "#c78c4d");
      }
    for (let i = 0; i < 35; i++) tile(c, 4 + (i % 2), 0, i * 16, 416);
    anchored("prop_hotel_lobby_clock", 216, 11);
    anchored("prop_hotel_key_rack", 447, 63);
    anchored("prop_hotel_lift_doors", 582, 96);

    for (let x of [16, 160, 368, 496]) anchored("prop_hotel_potted_dead_palm", x + 9, 163);
  }
  if (ball) {
    for (let x of [150, 296, 498, 627]) {
      anchored("prop_hotel_potted_dead_palm", x, 90);
      glow(x, 57, 40, "#ff8339", 0.32);
    }
    for (let i = 0; i < 76; i++) {
      let x = 256 + ((i * 31) % 262),
        y = 193 + ((i * 67) % 244);
      if (Math.abs(x - 391) > 35) block(x, y, (i % 6) + 2, 1, i % 2 ? "#c0806f5e" : "#27173b");
    }
    tile(a, 0, 0, 368, 272, 3, 3);
    for (let x = 130; x < 604; x += 48) anchored("prop_hotel_balcony_railing", x, 94);
    tile(b, 0, 4, 192, 80, 1, 1);
    tile(b, 1, 4, 192, 96);
    for (let y of [12, 18]) anchored("prop_tannery_lockers_hiding_spot", 26, (y + 1) * 16);
    block(320, 337, 63, 28, "#5f8cc555");
    for (let i = 0; i < 42; i++)
      block(
        320 + ((i * 31) % 60),
        340 + ((i * 41) % 22),
        1 + (i % 4),
        1,
        i % 3 ? "#7492ce" : "#f3eeec"
      );
  }
  if (m.id === "hotel.upper") {
    for (let i = 0; i < 16; i++) block(-110 + i * 6, 225 + ((i * 13) % 70), 2, 4, "#f9ca67");
    block(176, 448, 46, 19, "#534963");
    block(181, 449, 34, 14, "#bc9880");
    textAt("S-H", 189, 453, black);
    block(214, 452, 6, 7, blue);
    oval(183, 467, 4, 4, ink);
    oval(210, 467, 4, 4, ink);
  }
  if (m.id === "nest_perch") {
    anchored("prop_perch_water_tank", 278, 128);
    anchored("prop_perch_clothesline", 195, 110);
    anchored("prop_perch_deck_chair", 155, 149);
    anchored("prop_perch_planter_s2", 124, 165);
  }
  if (yard) {
    tile(b, 3, 0, 64, 128, 2, 2);
    for (let i = 0; i < 3; i++) tile(b, 0, 0, 315 + i * 137, 192, 3, 3);
    anchored("prop_tannery_sign_halvorsen", 392, 215);
    textAt("CAW!", 85, 372, pink, 1);
    for (let i = 0; i < 4; i++) tile(b, 1, 4, 272, 192 + i * 16);
    for (let x of [180, 278, 480, 715]) glow(x, 242, 63, "#ff9b31", 0.28);
    for (let y = 0; y < 3; y++)
      for (let x of [6, 7, 24, 25, 39, 40]) tile(b, 5, 0, x * T, 192 + 16 * y);
  }
  if (lane) {
    for (let i = 5; i < 28; i++) {
      for (let j = -2; j < 2; j++) tile(b, 5, 0, i * 16, j * 16);
      tile(b, 6, 1, i * 16, -38);
    }
    for (let i = 0; i < 3; i++) tile(b, 0, 0, 156 + i * 108, -27, 3, 3);
    for (let i = 5; i < 28; i += 3)
      anchored("prop_tannery_lane_chainlink_section", i * 16 + 24, 64);
    anchored("prop_tannery_lane_factory_gate", 256, 64);
    anchored("prop_tannery_lane_chainlink_cut_hole", 376, 64);
    anchored("prop_tannery_lane_tomas_shack", 137, 111);
    anchored("prop_tannery_lane_vantage_ladder", 183, 113);
    anchored("prop_tannery_sign_halvorsen", 300, 4);
  }
  dressRoom();
  for (let o of m.props) {
    const [x, y, u, v] = o.rect,
      X = (x + u + 1) * 8,
      Y = (v + 1) * 16;
    let key = {
      counter: laundry ? "lint_trap_counter" : "hotel_reception_desk",
      piano: "hotel_grand_piano",
      plant: "hotel_potted_dead_palm",
      furn: laundry
        ? x === 7
          ? "lint_trap_folding_table"
          : "lint_trap_couch"
        : x === 11 && street
          ? "rookery_row_bench"
          : "hotel_armchair",
      rubble: o.name.includes("skylight") ? "hotel_skylight_frame_fallen" : "hotel_rubble",
      building: "tannery_yard_shed",
      bed: "nest_bed_made",
      boiler: "tannery_vat_gold",
      locker: "tannery_lockers_hiding_spot",
      barrel: lane
        ? "tannery_lane_mooring_bollard"
        : street
          ? x === 2
            ? "rookery_row_bin"
            : "rookery_row_hydrant"
          : "tannery_barrel_rust",
      crate: street ? "rookery_row_dumpster" : "tannery_crate",
      tank: "perch_water_tank",
      stack: street ? "rookery_row_wanted_poster_board" : "tannery_lockers_closed",
      pillar: street
        ? "rookery_row_el_pillar"
        : lane
          ? "tannery_lane_streetlamp"
          : "tannery_barrel_gold",
      machine: o.name.includes("Punch") ? "tannery_punch_clock" : "tannery_pallet",
      shed: "tannery_yard_shed",
      desk: laundry ? "lint_trap_workbench" : "nest_zine_desk_idle",
      tarp: "tannery_lockers_closed"
    }[o.kind];
    if (o.kind.startsWith("vat")) key = "tannery_" + o.kind;
    if (laundry && o.kind === "machine") {
      for (let n = 0; n < 5; n++) {
        anchored("prop_lint_trap_dryer", 33 + n * 29, 16);
        anchored("prop_lint_trap_washer_running", 33 + n * 29, 48);
      }
      continue;
    }
    if (o.kind === "bed" && m.id === "hotel.upper") prop("bed_made", X, Y, true);
    else if (o.kind === "piano") prop("prop_hotel_grand_piano", X + 18, Y - 40, true);
    else if (o.kind === "desk" && m.id === "tannery.catwalks")
      prop("prop_" + key, X - 4, Y - 12);
    else if (key && !(m.id === "hotel.upper" && o.kind === "machine"))
      prop("prop_" + key, X, Y, true);
  }
  decorateRoom();
  block(-110, -100, cols * T + 220, rows * T + 210, "#100a3022");
  g = ctx;
}
function colorHand(x, y, color) {
  block(x, y, 4, 4, color);
  for (let i = 0; i < 4; i++) block(x + i, y - 2 - (i % 2), 1, 3, color);
}
function facade() {
  const k = clamp((p.y - 18.4) / 1.9, 0, 1);
  if (!k || (aim && aim.y < 17)) return;
  g.save();
  g.globalAlpha = k;
  for (let i = 1; i < 35; i++) {
    let x = i * 16;
    for (let j = 15; j < 20; j++) tile("hotel", j === 19 ? 5 : j === 15 ? 3 : 1, 4, x, j * 16);
    if (i % 4 === 1) tile("hotel", 5, 0, x, 240, 1, 4);
  }
  for (let i of [5, 9, 22, 26]) tile("hotel", 3, 0, i * 16, 258, 2, 3);
  block(255, 274, 66, 46, black);
  for (let x of [254, 320]) {
    block(x, 272, 2, 48, gold);
    block(x + 2, 272, 2, 48, "#7b363b");
  }
  block(229, 249, 118, 24, ink);
  edge(230, 250, 116, 22, gold);
  edge(232, 252, 112, 18, "#ab5454");
  textAt("GILDED PERCH", 288, 258, paper, 1, "center");
  for (let j = 0; j < 12; j++) block(234 + j * 10, 271, 2, 2, gold);
  for (let x of [227, 350]) {
    anchored("prop_hotel_potted_dead_palm", x, 328);
    glow(x, 289, 34, "#ff9948", 0.56);
  }
  for (let x of [260, 312]) block(x, 320, 2, 31, "#ae6775");
  g.restore();
}
function actor(sheet, x, y, d = { x: 1, y: 0 }, n = 0, frame = null, lift = 0) {
  const im = images[sheet];
  if (!im) throw Error("Missing actor " + sheet);
  const w = sheet.startsWith("critter")
    ? 16
    : sheet.startsWith("pecks")
      ? 32
      : sheet.startsWith("biscuit")
        ? 56
        : 48;
  const rows = im.height > 100 ? 3 : 1,
    h = im.height / rows;
  const col = frame ?? Math.floor(t * (n || 3)) % (im.width / w);
  const j = rows === 1 ? 0 : Math.abs(d.x) > 0.5 ? 2 : d.y < 0 ? 1 : 0;
  g.save();
  g.translate(r(x), r(y - lift));
  if (d.x < 0 && (j === 2 || sheet === "bo_squeeze" || w <= 32)) g.scale(-1, 1);
  part(sheet, -w / 2, -h + 2, w * col, h * j, w, h);
  g.restore();
}
function boSprite(x, y) {
  if (performBo(x, y)) return;
  let sheet = p.moving
    ? { walk: "walk", sneak: "sneak", scurry: "scurry", squeeze: "squeeze", climb: "climb" }[
        p.mode
      ]
    : p.sneak
      ? "sneak"
      : "idle";
  let f = null,
    h = 0;
  if (!p.moving && p.sneak) f = 0;
  if (p.cool > TUNE("distract.caw.cooldown") - 0.38) {
    sheet = "caw";
    f = 1;
  }
  if (aim) {
    sheet = "camera";
    f = 1;
  }
  if (flight || go) {
    sheet = "hop";
    f = go || flight.gliding ? 2 : 1;
    h = go
      ? 14 - Math.min(13, go.time * 10)
      : Math.sin((PI * flight.elapsed) / flight.duration) * 15;
  }
  actor(
    (!flag("camera") || menu?.beforeGift) && images["bo_" + sheet + "_nocamera"]
      ? "bo_" +
          sheet +
          (["stall", "pell", "pip"].includes(p.stage) && ["walk", "idle"].includes(sheet)
            ? "_parcel"
            : "_nocamera")
      : isHome() && sheet === "idle"
        ? "nest_idle"
        : "bo_" + sheet,
    x,
    y,
    gestureFace(),
    p.sprint ? 12 : p.moving ? 8 : 4,
    f,
    h
  );
}
function guardSprite(a, x, y) {
  const dog = a.id === "guard.hoteldog",
    stoat = a.id === "guard.contractor";
  const body =
    a.id === "guard.rufus" || a.id === "guard.dog"
      ? "nightwatch"
      : a.id.startsWith("guard.surveyor")
        ? "marlo"
        : a.id.split(".")[1];
  let key = dog
    ? "hoteldog_" + (a.sleeping || a.dismissed ? "sleep" : "idle")
    : stoat
      ? "contractor_sit_" + (a.sleeping ? "asleep" : "awake")
      : "guard_" + body + "_" + (a.walking ? (a.state === "Spotted" ? "run" : "walk") : "idle");
  actor(key, x, y, point(Math.cos(a.bearing), Math.sin(a.bearing)), a.walking ? 7 : 2);
}
function beam(o, angle, span, radius, c) {
  let x = o.x * 16 + 8,
    y = o.y * 16 + 5;
  g.save();
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 0; i <= 36; i++) {
    let a = angle - span * 0.5 + (span * i) / 36,
      k = 0;
    for (; k < radius; k += 0.23)
      if ("#XAV ".includes(cell(o.x + Math.cos(a) * k, o.y + Math.sin(a) * k))) break;
    g.lineTo(r(x + Math.cos(a) * k * 16), r(y + Math.sin(a) * k * 16));
  }
  g.closePath();
  let fade = g.createRadialGradient(x, y, 2, x, y, radius * 16);
  fade.addColorStop(0, c + "77");
  fade.addColorStop(1, c + "21");
  g.fillStyle = fade;
  g.fill();
  g.strokeStyle = c + "77";
  g.stroke();
  g.restore();
}
function drizzle(density, time = t) {
  for (let i = 0; i < density; i++) {
    let x = r((((i * 103.31 - time * 24) % 335) + 335) % 335),
      y = r((i * 41.35 + time * (91 + 15 * (i % 4))) % 196) - 10;
    block(x, y, 1, 2, i % 2 ? "#aebcee6b" : "#8cb5ff44");
    block(x - 1, y + 2, 1, 2, "#8daef339");
  }
}
function drawWorld(hud = true) {
  g = ctx;
  g.imageSmoothingEnabled = false;
  block(0, 0, W, H, black);
  const x0 = r(cam.x) + (shake > 0 && !prefs.flashSafe ? r(Math.sin(t * 97) * 2) : 0),
    y0 = r(cam.y);
  const zoom = 1;
  g.save();
  g.translate(W / 2, H / 2);
  g.scale(zoom, zoom);
  g.translate(-W / 2 - x0, -H / 2 - y0);
  if (street()) drawRow();
  else g.drawImage(floorCanvas, -128, -128);
  if (m.id === "union_rooms") unionLife();
  const X = p.x * T + 8,
    Y = 14 + p.y * T;
  if (m.id === "hotel.lobby") {
    facade();
    if (p.y > 19) {
      for (const [key, x, y] of [
        ["car_red", 201, 425],
        ["taxi", 436, 425],
        ["barrier", 222, 372],
        ["barrier", 408, 343],
        ["news", 438, 384]
      ])
        anchored(key, x, y);
      for (const [x, y] of [
        [235, 391],
        [342, 394]
      ]) {
        oval(x, y, 29, 4, "#191934");
        block(x - 14, y, 18, 1, "#859bcb");
      }
    }
    if (p.y > 18) {
      for (let x of [205, 369]) {
        for (let i = 0; i < 23; i++) {
          let y = 312 + ((i * 21) % 98);
          block(
            x + Math.sin(i * 2 + t * 1.8) * 5,
            y,
            2 + (i % 8),
            1,
            i % 4 ? "#fab34a52" : "#ffd7959c"
          );
        }
        glow(x, 316, 65, "#ff8b35", 0.35);
      }
    }
    if (p.y < 17) {
      for (let j = 0; j < 3; j++)
        textAt("↑", 232 + 16 * j, 180 + r(Math.sin(t * 4)), gold, 0, "center", true);
    }
  }
  if (m.id === "hotel.ballroom") {
    ballroomPool();
    g.fillStyle = "#abbfff26";
    g.beginPath();
    g.moveTo(372, 52);
    g.lineTo(419, 52);
    g.lineTo(440, 324);
    g.lineTo(338, 324);
    g.fill();
    glow(391, 298, 133, "#9bbdff", 0.44);

    for (let i = 0; i < 46; i++)
      block(350 + ((i * 61) % 80), 106 + ((i * 23 + t * 83) % 205), 1, 3, "#a6bdea80");
  }
  if (m.spot === "ashcombe") livingHill();
  else livingRoom();
  if (m.id === "tannery.vathall") sprite("school_coat_hooks", 78, 348, 51, 28);
  if (m.id === "tannery.catwalks") chalkFoot(510, 361, paper);
  if (m.id === "tannery.catwalks") actor("critter_bat_hang", 392, 34, undefined, 5);
  if (isHome()) {
    drawRecordPlayer(224, 106);
    actor("pecks_peck", 391, 72, undefined, 4);
    if (p.issues.length) anchored("prop_nest_zine_archive_" + p.issues.length, 178, 95);
    p.photos
      .filter((a) => a.ready)
      .slice(-4)
      .forEach((a, i) => {
        block(106 + i * 16, 29 + (i % 2) * 3, 15, 11, paper);
        drawPrint(a, 107 + i * 16, 30 + (i % 2) * 3, 13, 8);
      });
    if (photo(firstFrame)?.ready && photo("hotel_07")?.ready) {
      line(306, 33, 380, 33, "#231633");
      [firstFrame, "hotel_07"].forEach((id, i) => {
        const x = 309 + i * 35;
        block(x, 34, 33, 23, paper);
        drawPrint(photo(id), x + 1, 35, 31, 18);
        block(x + 14, 31, 4, 6, i ? mint : pink);
      });
    }
    if (p.hung) {
      block(323, 62, 43, 31, paper);
      drawPrint(photo(p.hung), 325, 64, 39, 24);
      sprite("tape_pink", 334, 59, 14, 5);
    }
    if (p.x < 6) glow(47, 87, 87, "#ff3032", 0.32);
  }
  for (const [i, l] of m.lights.entries())
    if (!flag(m.id + "-lamp" + i)) {
      const x = l.x * 16 + 8,
        y = l.y * 16 + 6;
      glow(
        x,
        y,
        l.r * 22,
        l.kind === "warm" ? "#ff9b45" : l.kind === "red" ? "#ff2f5e" : "#83baff",
        0.25 + Math.sin(t * 3 + i) * 0.02
      );
      if (l.kind === "warm" && inSpot()) {
        block(x - 2, y - 2, 5, 5, ink);
        block(x - 1, y - 1, 3, 3, gold);
      }
    }
  if (m.id === "tannery.vathall" || m.id === "tannery.catwalks") {
    for (let [x, y, color] of [
      [12, 7, pink],
      [19, 7, mint],
      [26, 7, gold],
      [12, 15, "#ab6ef2"],
      [19, 15, pink],
      [26, 15, mint]
    ]) {
      glow(x * T + 11, y * T - 23, 53, color, 0.23);
    }
  }
  if (p.torch) beam(p, Math.atan2(p.face.y, p.face.x), 0.77, 8, "#fff2ac");
  for (const a of guards) {
    if (!a.sleeping && !a.dismissed && !(a.distracted > tick))
      beam(
        a,
        a.bearing,
        a.angle,
        a.range,
        a.state === "Spotted" ? red : a.state === "Patrol" ? "#ffdf97" : "#ffaa45"
      );
    if ((debug || flag("glass") || p.faces[a.id]) && a.waypoints.length > 1) {
      g.setLineDash([1, 4]);
      for (let i = 0; i < a.waypoints.length; i++) {
        let u = a.waypoints[i],
          v = a.waypoints[(i + 1) % a.waypoints.length];
        line(u.x * T + 8, u.y * T + 9, v.x * T + 8, v.y * T + 9, mint, 2);
      }
      g.setLineDash([]);
    }
  }
  if (ring && t - ring.when < 0.6) {
    let radius = (t - ring.when) * ring.radius * 25;
    g.beginPath();
    g.ellipse(ring.x * 16 + 8, ring.y * 16 + 10, radius, radius * 0.67, 0, 0, PI * 2);
    g.strokeStyle = "#fff1ab88";
    g.stroke();
  }
  if (hud && !cleanView && !aim && !go && prefs.trail && (!menu || menu.kind === "pause")) {
    for (let i = 0; i < route.length; i++) {
      let a = route[i];
      if (a.hop || i % 2 === 0) {
        let x = a.x * 16 + 8,
          y = a.y * 16 + 11;
        block(x - 1, y - 1, 4, 3, ink + "99");
        block(x, y, 2, 1, Math.floor(t * 5) % 10 === i % 10 ? cream : gold);
        if (a.hop) textAt("HOP", x, y - 12, paper, 0, "center", true);
      }
    }
  }
  const list = props.map((a) => ({
    ...a,
    draw: () => {
      g.save();
      if (
        Math.abs(a.x - X) < images[a.key].width / 2 + 6 &&
        a.y >= Y &&
        a.y - Y < images[a.key].height
      )
        g.globalAlpha = 0.49;
      oval(a.x, a.y - 1, images[a.key].width * 0.48, 4, "#0c061b55");
      anchored(a.key, a.x, a.y);
      g.restore();
    }
  }));
  function add(o, f) {
    let x = o.x * T + 8,
      y = o.y * T + 14;
    list.push({
      x,
      y,
      draw: () => {
        oval(x, y - 1, 11, 3, "#09071db0");
        f(x, y);
      }
    });
  }
  if (m.id === "mags_flat") {
    add({ x: moment() === "handoff" ? p.x - 2.4 : 12, y: 6.45 }, (x, y) =>
      moment() === "handoff"
        ? performMags(x, y)
        : actor("mags_idle", x, y, point(p.x < 12 ? -1 : 1, 0))
    );
  }
  const dancing = moment() === "waltz" && companion;
  if (m.id === "ashcombe.tower")
    add({ x: 11, y: 8 }, (x, y) => actor("mags_idle", x, y, point(-1, 0)));
  if (m.id === "ashcombe.grounds" && seen("ashcombe_13"))
    add({ x: 29, y: 28 }, (x, y) => actor("mags_idle", x, y, point(-1, 0)));
  if (m.id === "union_rooms" && p.day === 3) {
    if (booked()) {
      add({ x: 14.7, y: 8.6 }, (x, y) => actor("pip_idle", x, y));
      add({ x: 17, y: 7.4 }, (x, y) => actor("dee_idle", x, y));
      add({ x: 11, y: 8.5 }, (x, y) => actor("picker_raccoon_idle", x, y));
    }
    if (booked()) add({ x: 12.8, y: 7.1 }, (x, y) => actor("tomas_mop", x, y, point(1, 0)));
  }
  if (dancing) waltz(add);
  else if (!p.hidden && hud && !aim) add(flag("ladder") ? { x: 3, y: 11 } : p, boSprite);
  if (
    m.id === "hotel.lobby" &&
    (["wc.104", "wc.105", "wc.106", "wc.108", "wc.110"].includes(menu?.id) ||
      menu?.id === "wc.introduction")
  ) {
    const leaving = menu.id === "wc.110";
    if (menu.id === "wc.108") {
      const fx = p.x * 16 + 8,
        fy = p.y * 16 - 21;
      patch([251, 361, fx + 16, fy - 17, fx + 18, fy + 13], "#ffefb16b");
      glow(fx, fy, 28, "#ffe7ac", 0.8);
    }
    const dx = leaving ? (prefs.flashSafe ? 14 : elapsedScene() * 5) : 0;
    add({ x: 14.9 - dx, y: 23.25 }, (x, y) =>
      actor(
        leaving ? "guard_nightwatch_walk" : "guard_nightwatch_idle",
        x,
        y,
        point(leaving ? -1 : 1, 0),
        leaving ? 7 : 2
      )
    );
  }
  if (street()) {
    if (!p.day && !flag("paid.pip"))
      add({ x: 22.5, y: 14.5 }, (x, y) => actor("pip_idle", x, y, point(-1, 0)));
    if (p.day === 3 && (flag("queue") || flag("receipt")))
      add({ x: 29.45, y: 15.1 }, (x, y) => actor("mags_idle", x, y));
    if (p.day === 3 && booked() && !flag("receipt")) {
      add({ x: 8, y: 15 }, (x, y) => actor("ambient_rabbit_idle", x, y));
      add({ x: 6.35, y: 15 }, (x, y) => actor("ambient_courier_idle", x, y));
      add({ x: 14.9, y: 14.8 }, (x, y) => actor("dee_idle", x, y));
      if (seen("hooks")) add({ x: 3.9, y: 14.9 }, (x, y) => actor("tomas_mop", x, y));
    }
    // Leave the customer the counter. Shopkeepers stay put as Bo walks past.
    const space = (x) =>
      menu && Math.abs(p.x - x) < 1.6 && p.y < 16.8
        ? (p.x <= x ? 1 : -1) * (1.7 - Math.abs(p.x - x))
        : 0;
    add({ x: 10 + space(10), y: 14.7 }, (x, y) => actor("ma_idle", x, y));
    add({ x: moment() === "click" ? 39.8 : 38 + space(38), y: 14.7 }, (x, y) =>
      actor("picker_raccoon_idle", x, y)
    );
    add({ x: 18, y: 14.7 }, (x, y) => actor("critter_pigeon_idle", x, y));
    if (p.day > 0 && p.day < 3 && !p.walls.some((w) => w.id === 4))
      add({ x: 31, y: 15 }, (x, y) => actor("ambient_cat_idle", x, y));
    add({ x: 7, y: 15 }, (x, y) => actor("critter_rat_idle", x, y));
    if (!p.day) add({ x: 25, y: 15.6 }, (x, y) => actor("ambient_courier_idle", x, y));
  }
  for (const o of special[m.id] || []) {
    const key = o.id === "radio" ? "boombox" : o.id;
    if (["boombox", "reel", "flood"].includes(key)) add(o, (x, y) => anchored(key, x, y));
  }
  if (companion && !dancing) {
    const leaving = moment() === "goodbye";
    let mag = leaving ? { x: p.x - 1.5 - elapsedScene() * 5.4, y: p.y } : companion;
    if (menu && !leaving && dist(p, companion) < 1.45)
      mag = { x: p.x + (p.x > 32 ? -2 : 2), y: p.y };
    if (menu?.id?.startsWith("rd.pip")) mag = { x: p.x - 2, y: p.y };
    if (moment() === "click") mag = { x: p.x + (p.x < 5 ? 3.15 : -3.15), y: p.y };
    add(mag, performMags);
  }
  for (let a of guards) add(a, (x, y) => guardSprite(a, x, y));
  for (let o of m.markers)
    if (o.kind === "npc") {
      let key =
        cast[o.id] || (o.id.includes("picker") ? "picker_raccoon_work" : "ambient_hare_idle");
      // Stand next to the player, even when X follows the trail to the exact tile.
      const spot =
        m.id === "union_rooms"
          ? { ...o, x: o.x + (o.id === "ur.len" ? 1.34 : -1.34), y: o.y - 0.3 }
          : o;
      add(spot, (x, y) => actor(key, x, y));
    }
  for (let a of list.sort((a, b) => a.y - b.y))
    if (Math.abs(a.x - x0 - 160) < 235 && a.y >= y0 && a.y < y0 + 335) a.draw();
  if (m.id === "union_rooms" && menu?.id === "wc.368") {
    const lift = prefs.flashSafe ? 1 : clamp(elapsedScene() * 3, 0, 1);
    for (const [x, y] of [
      [184, 150],
      [213, 129],
      [244, 151],
      [280, 131],
      [366, 121],
      [p.x * 16 + 8, p.y * 16 + 14]
    ]) {
      const top = y - 34 - r(22 * lift);
      block(x + 10, top + 6, 4, y - top - 22, "#9b5a42");
      block(x + 5, top, 16, 16, cream);
      block(x + 5, top, 16, 3, "#902746");
      for (let i = 0; i < 3; i++) block(x + 7, top + 5 + i * 3, 11 - i, 1, ink);
    }
  }
  if (m.id === "tannery_lane") {
    for (const [x, y, c] of [
      [274, 162, gold],
      [130, 120, "#ff832c"]
    ]) {
      glow(x, y, 38, c, 0.29);
      for (let j = 0; j < 33; j++)
        block(
          x - 28 + ((j * 23) % 54),
          y + 10 + ((j * 7) % 44),
          1 + (j % 8),
          1,
          c + (j % 2 ? "4a" : "25")
        );
    }
  }
  if (flag("mark") && m.id === "hotel.subbasement") {
    line(438, 24, 438, 10, paper);
    line(438, 17, 433, 11, paper);
    line(438, 17, 443, 11, paper);
  }
  for (let o of m.markers) {
    if (o.kind === "cp") {
      textAt("♥", o.x * 16 + 8, o.y * 16 + 3, mint, 1, "center", true);
    }
    if (o.kind === "sprop" && hud && !aim)
      anchored("prop_nest_mail_letter", o.x * 16 + 8, o.y * 16 + 10);
    if (
      o.id !== "tannery.item.02" &&
      items[o.id] &&
      !p.items[o.id] &&
      (o.id !== "shiny.08" || flag("gift"))
    ) {
      let asset = items[o.id].icon.slice(0, -4);
      anchored(images[asset] ? asset : "icon_field_journal", o.x * 16 + 8, o.y * 16 + 14);
    }
  }
  if (hud && !cleanView && !aim && !go) worldLabels();
  g.restore();
  if (
    m.id === "ashcombe.grounds" ||
    m.id === "rookery_row" ||
    m.id === "tannery_lane" ||
    m.id === "tannery.yard" ||
    (m.id === "hotel.lobby" && p.y > 19) ||
    (m.id === "hotel.upper" && p.x < 27)
  )
    drizzle(95);
  const dark = light(p) === "dark" && !p.torch;
  const vignette = g.createRadialGradient(160, 90, dark ? 31 : 71, 160, 90, 183);
  vignette.addColorStop(0, "#08051a00");
  vignette.addColorStop(1, p.nerve < 30 ? "#7e1829bb" : dark ? "#060316ef" : "#07021f88");
  g.fillStyle = vignette;
  g.fillRect(0, 0, W, H);
  if (!menu && !cleanView && !prefs.flashSafe && t - enteredRoom < 0.42) {
    const remaining = 1 - (t - enteredRoom) / 0.42;
    const h = r(18 * remaining * remaining);
    block(0, 0, 320, h, black);
    block(0, 180 - h, 320, h, black);
    fade(remaining ** 3 * 0.45, () => shade(black));
  }
}

function drawRow() {
  const night = p.day === 3 ? "sunday" : "thursday";
  const passing = trainPassing();
  for (const l of ["1_sky", "2_far", "3_street", "4_signs"]) sprite(night + "_" + l, 0, 0);
  if (passing) block(0, 100, 704, 146, "#f1b15a0f");
  sprite("thursday_7_el", 0, 0);
  if (passing) part("train_7_el_with_train", r(704 - 176 * (p.train - 44)), 0, 0, 0, 704, 57);
  sprite("fire_escape", 18, 164);
  sprite("stall", 583, 185);
  sprite("bags", 450, 224);
  unionDoorway();
  sprite("news", 289, 223);
  sprite("phone", 657, 185);
  if (p.day === 3 && flag("receipt")) {
    if (flag("framed")) {
      block(150, 200, 45, 27, gold);
      block(151, 201, 43, 25, ink);
      sprite("marchSky", 153, 203, 39, 21);
    } else printedCover(lastIssue(), 173, 191, 24);
  }
  if (flag("repair")) {
    block(37, 201, 22, 40, "#46233e");
    block(40, 203, 16, 37, "#ffcf82");
    glow(47, 219, 34, "#ffb04a", 0.46);
  }
  for (const w of p.walls) {
    const at = walls[w.id],
      x = at.x * 16 - 3;
    block(x, 196, 23, 31, paper);
    drawPrint(photo(p.issues[w.issue].cover), x + 1, 202, 21, 18);
    textAt("CQ" + w.issue, x + 3, 196, ink);
    sprite("tape_mint", x + 4, 194, 13, 5);
  }
  sprite(night + "_6_cars", 0, 52);
  for (const [x, y, c] of [
    [151, 225, gold],
    [384, 211, pink],
    [612, 228, mint]
  ]) {
    glow(x, y, 63, c, 0.18 + 0.05 * Math.sin(t * 2));
    for (let j = 0; j < 25; j++)
      block(
        x - 22 + ((j * 29) % 49),
        265 + ((j * 19) % 41),
        1 + (j % 8),
        1,
        c + (j % 2 ? "54" : "30")
      );
  }
}
function worldLabels() {
  if (menu) return;
  for (const guard of guards) {
    if (guard.dismissed) continue;
    const x = guard.x * 16 + 8,
      y = guard.y * 16 - 35;
    if (guard.sleeping) textAt("z Z", x, y + Math.sin(t * 3) * 2, paper, 0, "center", true);
    else if (guard.alert > 0) {
      bar(x - 12, y, 24, guard.alert / 100, guard.alert >= 85 ? red : gold);
      textAt(guard.state, x, y - 10, cream, 0, "center", true);
    }
  }
  for (const o of interactive()) {
    const active = o.id === focus?.id && dist(o, focus) < 0.6,
      near = dist(p, o) < cfg.reach;
    if (!active && !near && !["exit", "story"].includes(o.kind)) continue;
    const x = o.x * 16 + 8,
      y = o.y * 16 - (o.kind === "npc" || street() ? 27 : 7);
    if (active && !near) {
      const alt = street() ? y - 18 : y;
      textAt("↓", x, alt + r(Math.sin(t * 3) * 2), paper, 0, "center", true);
    } else if (!near) {
      if (o.kind === "exit") textAt("▸", x, y, gold, 0, "center", true);
      else {
        block(x - 1, y - 1, 4, 4, ink);
        block(x, y, 2, 2, mint);
      }
    }
  }
  for (const o of scenes()) {
    if (seen(o.id) || (!p.film && !protectedShots.includes(o.id))) continue;
    const x = o.x * 16 + 8,
      y = o.y * 16 - 4 + Math.sin(o.x + t * 3) * 2;
    glow(x, y, 10, gold, 0.55);
    textAt("★", x, y - 4, gold, 0, "center", true);
  }
}

// Hand-place the street kit against the walkable floor. Large foreground items
// use prop() so Bo can walk behind them without disappearing.
function dressRoom() {
  const set = (...pieces) => pieces.forEach(([key, x, y]) => prop(key, x, y, true));
  const puddles = (...pts) =>
    pts.forEach(([x, y, w, c]) => {
      oval(x, y, w, 6, "#15152b");
      oval(x, y, w - 1, 5, c + "55");
      for (let j = 0; j < 11; j++)
        block(
          x - w * 0.7 + ((31 * j) % (w * 1.4)),
          y - 3 + ((j * 5) % 7),
          1 + (j % 5),
          1,
          c + "98"
        );
    });
  if (m.id === "hotel.lobby") {
    set(
      ["bags", 212, 234],
      ["cart", 348, 244],
      ["barrier", 151, 253],
      ["prop_hotel_armchair_torn", 320, 76],
      ["bags", 484, 87]
    );
    for (const [x, y] of [
      [150, 67],
      [249, 176],
      [436, 94],
      [584, 187]
    ])
      glow(x, y, 63, "#ffba63", 0.24);
    for (const x of [225, 302]) block(x, 185, 1, 144, "#edaa59");
    part("hotel_01_open", 235, -42, 126, 18, 51, 43);
    anchored("prop_hotel_potted_dead_palm", 210, 31);
  }
  if (m.id === "hotel.ballroom") {
    for (const x of [185, 312, 507, 609]) {
      anchored("prop_hotel_chandelier", x, 58);
      glow(x, 45, 44, gold, 0.37);
    }
    set(
      ["prop_hotel_armchair_torn", 232, 378],
      ["suitcase", 252, 398],
      ["prop_hotel_armchair_torn", 497, 313],
      ["prop_hotel_potted_dead_palm", 188, 441],
      ["prop_hotel_potted_dead_palm", 558, 469],
      ["prop_hotel_rubble", 462, 447],
      ["radio_table", 78, 260]
    );
    for (let i = 0; i < 12; i++) anchored("prop_hotel_balcony_railing", 147 + 43 * i, 499);
    glow(364, 470, 124, "#9da6ff", 0.32);
  }
  if (m.id === "hotel.upper") {
    set(
      ["calendar", 584, 260],
      ["window_open", 500, 245],
      ["porter_uniform", 633, 266],
      ["porter_chair", 566, 286],
      ["radio_table", 611, 280],
      ["bedside", 464, 276],
      ["suitcase", 544, 439],
      ["bulb", 596, 254],
      ["postcard", 500, 421],
      ["ceiling_down", 564, 235],
      ["hole_in_floor", 594, 280],
      ["dish", 298, 270],
      ["ac", 225, 316],
      ["washing", 121, 254]
    );
    glow(506, 262, 69, blue, 0.29);
    glow(600, 260, 49, gold, 0.42);
  }
  if (m.id === "nest_perch") {
    set(
      ["dish", 63, 130],
      ["ac", 35, 154],
      ["drumfire", 264, 147],
      ["tvs", 88, 170],
      ["prop_hotel_potted_dead_palm", 300, 172]
    );
    glow(264, 125, 65, "#fd7631", 0.5);
  }
  if (m.id === "lint_trap") {
    set(["vending", 32, 144], ["tvs", 212, 113], ["boombox", 157, 155], ["washing", 192, 31]);
    glow(95, 47, 83, mint, 0.22);
    glow(234, 75, 70, "#ff9560", 0.36);
  }
  if (m.id === "tannery_lane") {
    set(
      ["bags", 86, 163],
      ["car_blue", 336, 192],
      ["drumfire", 339, 150],
      ["barrier", 224, 86],
      ["flood", 183, 104],
      ["posters", 298, 61],
      ["bags", 422, 154],
      ["news", 17, 190]
    );
    puddles([150, 174, 34, blue], [285, 139, 45, mint]);
    glow(324, 117, 62, "#ff8752", 0.54);
    glow(163, 80, 94, paper, 0.4);
    textAt("KEEP CLEAR", 200, 101, "#ec975e");
  }
  if (m.id === "tannery.yard") {
    set(
      ["barrier", 151, 538],
      ["drums", 247, 528],
      ["bags", 112, 446],
      ["flood", 230, 429],
      ["pallets", 118, 345],
      ["reel", 201, 349],
      ["drums", 340, 417],
      ["cart", 508, 471],
      ["drums", 565, 505],
      ["barrier", 688, 483],
      ["bags", 884, 539],
      ["pallets", 818, 373],
      ["drumfire", 771, 275],
      ["flood", 851, 361],
      ["posters", 318, 235],
      ["signal", 416, 224],
      ["flood", 108, 212],
      ["drums", 93, 96]
    );
    puddles(
      [188, 408, 42, blue],
      [201, 561, 21, blue],
      [368, 525, 63, mint],
      [769, 396, 71, blue],
      [615, 455, 42, blue],
      [260, 295, 61, mint],
      [91, 238, 42, blue]
    );
    for (const [x, y, c] of [
      [210, 423, cream],
      [135, 353, gold],
      [414, 509, blue],
      [758, 315, "#ff9846"],
      [701, 493, paper],
      [844, 352, paper]
    ])
      glow(x, y, 110, c, 0.26);
    textAt("ZONE A", 210, 372, "#cb7963", 1);
  }
  if (m.id === "tannery.vathall" || m.id === "tannery.catwalks") {
    for (let i = 0; i < 8; i++) {
      const x = 96 + i * 66,
        y = 25 + (i % 2) * 43;
      anchored("prop_tannery_chain_hook", x, y);
      glow(x, y + 43, 61, [blue, pink, mint][i % 3], 0.16);
    }
    glow(108, 433, 110, "#7e9bff", 0.34);
    set(
      ["drums", 170, 414],
      ["flood", 566, 205],
      ["reel", 643, 434],
      ["bags", 509, 445],
      ["prop_tannery_pallet", 70, 392]
    );
    puddles([455, 401, 47, blue], [420, 295, 45, pink], [94, 235, 28, mint]);
  }
  if (m.id.endsWith("basement")) {
    const x = m.spot === "hotel" ? 408 : 328;
    set(
      ["flood", x + 87, 94],
      ["barrier", x + 63, 134],
      ["drums", x - 97, 89],
      ["reel", x - 47, 126],
      ["bags", 98, 67],
      ["grate", 258, 143]
    );
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++)
        block(x - 113 + j * 54 + i * 3, 92 + i * 2, 4, 1, "#efaa4755");
    puddles(
      [x, 89, 40, mint],
      [141, 129, 38, blue],
      [318, 217, 62, mint],
      [464, 244, 33, blue]
    );
    glow(x, 50, 105, "#71c9cf", 0.4);
    glow(x + 82, 88, 84, paper, 0.28);
    if (m.spot === "tannery") {
      part("pump_still", 64, 48, 0, 44, 86, 110);
      glow(96, 93, 59, mint, 0.18);
    }
  }
}
function ballroomPool() {
  // Reflect the balcony in the dance floor, with a light ripple as the rain lands.
  const im = images.hotel_08;
  for (let j = 0; j < 81; j++) {
    const y = 300 + j,
      dx = prefs.flashSafe ? 0 : Math.sin(j * 0.41 + t * 2.85);
    const w =
      Math.sqrt(Math.max(0, 1 - ((j - 40) / 41) ** 2)) *
        (92 + 8 * Math.sin(j * 0.35) + 10 * Math.sin(j * 0.17)) +
      Math.sin(j * 5.41) * 6;
    const x = 386 + 12 * Math.cos(j * 0.26) - w;
    block(x - 2, y, w * 2 + 4, 1, j % 4 === 0 ? "#9896d289" : "#1e203bb0");
    fade(0.38 + Math.sin((j * PI) / 80) * 0.43, () =>
      g.drawImage(im, 159 - w - dx, 27 + j * 1.5, w * 2, 2, r(x), y, r(w * 2), 1)
    );
  }
  waterStars(289, 309, 196, 65, ["#d5eaff8c", "#789cfd66", "#ffffcd8c"]);
  for (let i = 0; i < 12; i++) {
    const x = 342 + ((i * 73) % 100),
      y = 318 + ((i * 43) % 47),
      k = (i * 0.23 + t * 1.1) % 1;
    g.strokeStyle = "rgba(224,244,255," + (0.68 - k * 0.63) + ")";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, y, k * 11, k * 4, 0, 0, PI * 2);
    g.stroke();
  }
}
