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
  if (isHome()) {
    sprite("scene_loft_panorama_evening", 0, 0);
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
    anchored("prop_hotel_chandelier", 349, 142);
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
  if (base) {
    const hotelDoor = m.id === "hotel.subbasement";
    anchored(
      hotelDoor ? "prop_hotel_iron_door_sealed" : "prop_tannery_accord_door_marked",
      hotelDoor ? 408 : 328,
      24
    );
    if (!hotelDoor) {
      anchored("prop_tannery_boot_rat_family", 232, 338);
      anchored("prop_tannery_gas_room_door", 533, 304);
      textAt("FOLLOW THE WATER", 370, 6, "#c9bdc8");
    }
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
  if (street) {
    for (let i = 0; i < 44; i += 3) if (i < 6 || i > 23) tile(c, 0, 0, i * 16, 48, 3, 4);
    anchored("prop_rookery_row_tea_shop_front", 157, 119);
    anchored("prop_rookery_row_laundromat_front_lint_trap", 344, 119);
    for (let i = 0; i < 6; i++)
      anchored("prop_rookery_row_crow_perched", 219 + i * 17, 217 + Math.sin(i) * 2);
    line(198, 217, 452, 219, black, 2);
    prop("prop_rookery_row_power_pole", 456, 247, true);
    glow(347, 104, 82, pink, 0.28);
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
    if (key) prop("prop_" + key, X, Y, true);
  }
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
  let sheet = p.moving
    ? { walk: "walk", sneak: "sneak", scurry: "scurry", squeeze: "squeeze", climb: "climb" }[p.mode]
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
    isHome() && sheet === "idle" ? "nest_idle" : "bo_" + sheet,
    x,
    y,
    p.face,
    p.sprint ? 12 : p.moving ? 8 : 4,
    f,
    h
  );
}
function guardSprite(a, x, y) {
  const dog = a.id === "guard.hoteldog",
    stoat = a.id === "guard.contractor";
  const body = a.id === "guard.rufus" ? "nightwatch" : a.id.split(".")[1];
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
  const zoom = aim?.zoom || 1;
  g.save();
  g.translate(W / 2, H / 2);
  g.scale(zoom, zoom);
  g.translate(-W / 2 - x0, -H / 2 - y0);
  g.drawImage(floorCanvas, -128, -128);
  const X = p.x * T + 8,
    Y = 14 + p.y * T;
  if (m.id === "hotel.lobby") {
    facade();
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
    g.fillStyle = "#abbfff26";
    g.beginPath();
    g.moveTo(372, 52);
    g.lineTo(419, 52);
    g.lineTo(440, 324);
    g.lineTo(338, 324);
    g.fill();
    glow(391, 298, 85, "#9bbdff", 0.42);
    anchored("prop_hotel_chandelier", 264, 176);
    for (let i = 0; i < 46; i++)
      block(350 + ((i * 61) % 80), 106 + ((i * 23 + t * 83) % 205), 1, 3, "#a6bdea80");
  }
  if (m.id === "tannery.catwalks") actor("critter_bat_hang", 392, 34, undefined, 5);
  if (isHome()) {
    drawRecordPlayer(190, 77);
    actor("pecks_peck", 393, 68, undefined, 4);
    if (flag("gift") && !p.items["shiny.08"]) anchored("icon_foil_star", 385, 68);
    if (flag("water")) anchored("prop_nest_plant_flower", 406, 108);
    if (p.issues.length) anchored("prop_nest_zine_archive_" + p.issues.length, 173, 95);
    anchored(
      "prop_nest_pinboard_s" + (p.issues.length === 2 ? 3 : flag("returned") ? 2 : p.issues.length),
      135,
      65
    );
    let wall = p.photos.filter((a) => a.ready).slice(-6);
    wall.forEach((a, i) => drawPrint(a, 191 + (i % 3) * 28, 26 + Math.floor(i / 3) * 24, 20, 15));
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
    if (!a.sleeping && !a.dismissed)
      beam(
        a,
        a.bearing,
        a.angle,
        a.range,
        a.state === "Spotted" ? red : a.state === "Patrol" ? "#ffdf97" : "#ffaa45"
      );
    if ((debug || p.faces[a.id]) && a.waypoints.length > 1) {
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
  if (hud && !aim && !go && prefs.trail && (!menu || menu.kind === "pause")) {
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
  if (!p.hidden && hud && !aim) add(p, boSprite);
  if (companion)
    add(companion, (x, y) =>
      actor(
        companion.walk ? "mags_walk" : "mags_idle",
        x,
        y,
        companion.face,
        companion.walk ? 6 : 2
      )
    );
  for (let a of guards) add(a, (x, y) => guardSprite(a, x, y));
  for (let o of m.markers)
    if (o.kind === "npc") {
      let key =
        cast[o.id] || (o.id.includes("picker") ? "picker_raccoon_work" : "ambient_hare_idle");
      add(o, (x, y) => actor(key, x, y));
    }
  for (let a of list.sort((a, b) => a.y - b.y))
    if (Math.abs(a.x - x0 - 160) < 235 && a.y >= y0 && a.y < y0 + 335) a.draw();
  if (m.id === "tannery_lane" || m.id === "rookery_row") {
    let lane = m.id === "tannery_lane";
    for (const [x, y, c] of lane
      ? [
          [274, 162, gold],
          [130, 120, "#ff832c"]
        ]
      : [
          [154, 135, gold],
          [336, 135, pink],
          [385, 138, mint]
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
  if (m.id === "tannery.basement") actor("critter_rat_idle", 250, 330);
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
    if (items[o.id] && !p.items[o.id] && (o.id !== "shiny.08" || flag("gift"))) {
      let asset = items[o.id].icon.slice(0, -4);
      anchored(images[asset] ? asset : "icon_field_journal", o.x * 16 + 8, o.y * 16 + 14);
    }
  }
  if (hud && !aim && !go) worldLabels();
  g.restore();
  // The balcony looks across the room. Change to the supplied side view while framing that vista.
  if (aim && targetInFrame()?.id === "hotel.sub.01") {
    g.save();
    g.translate(160 + (24 - aim.x) * T * zoom, 90 + (18 - aim.y) * T * zoom);
    g.scale(0.67 * zoom, 0.67 * zoom);
    block(-640, -360, 1280, 720, black);
    sprite("scene_ballroom_reveal", -120, -63);
    for (let n = 0; n < 47; n++) {
      const v = (n * 31 + 96 * t) % 152;
      block(8 + ((n * 53) % 72) - v * 0.08, v - 63, 1, 3, "#acc5ff77");
    }
    glow(48, 65, 48, "#accaff", 0.22);
    g.restore();
  }
  if (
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
}
function worldLabels() {
  if (menu && menu.kind !== "pause") return;
  for (const a of guards) {
    let x = a.x * 16 + 8,
      y = a.y * 16 - 42;
    if (a.sleeping || a.dismissed) textAt("z z", x, y + 3, blue, 0, "center", true);
    else if (a.state !== "Patrol") {
      part(
        "alert_bubbles",
        x - 8,
        y - 4,
        16 * ({ Curious: 0, Search: 1, Spotted: 2, Lost: 3 }[a.state] || 0),
        0,
        16,
        16
      );
      block(x - 12, y + 11, 24, 3, black);
      block(x - 11, y + 12, a.alert * 0.22, 1, a.state === "Spotted" ? red : gold);
    }
    if (debug) tag(a.state + " " + r(a.alert), x, y - 10, cream);
  }
  const showAll = m.id === "tannery_lane";
  for (let o of interactive()) {
    if (o.kind === "lamp" || o.kind === "locker" || o.kind === "sprop" || o.kind === "cp") continue;
    if (o.kind === "npc" && !signs[o.id]) continue;
    if (o.kind === "interact" && isHome() && ![1, 3, 5, 11].includes(+o.id.slice(-2))) continue;
    let x = o.x * 16 + 8,
      y = o.y * 16 - (o.kind === "npc" ? 34 : 0);
    let c = o.kind === "exit" ? gold : o.kind === "npc" ? mint : pink;
    if (
      (o.id === focus?.id ||
        (showAll && o.kind === "exit") ||
        (o.kind === "exit" && dist(p, o) < 6)) &&
      x > cam.x + 36 &&
      x < cam.x + 284 &&
      dist(p, o) > 1.9
    ) {
      let name = label(o);
      if (m.id === "tannery_lane" && o.id !== "t.west") name = name.split(" ")[0];
      tag(name, x, y - (isHome() ? 28 : 16), c);
    }
    textAt("↓", x, y - 5 + Math.sin(t * 4) * 2, c, 0, "center", true);
  }
  for (let o of candidates()) {
    if (o.state) continue;
    let x = o.x * 16 + 8,
      y = o.y * 16 + 1;
    const f = Math.floor(t * 7) % 4;
    part("sparkle", x - 5, y - 6, 10 * f, 0, 10, 10);
    if (
      !seen(o.id) &&
      x - cam.x > 53 &&
      x - cam.x < 267 &&
      dist(o, p) > 1.5 &&
      dist(o, p) < 6.5 &&
      o.id !== "hotel.sub.07" &&
      o.id !== "nest.sub.02"
    )
      tag("P  " + o.caption.replace("[PH] ", ""), x, y - 17, o.tier === "Story" ? gold : mint);
  }
}
