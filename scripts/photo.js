// Store a photograph as a composition, so the same print survives saves and exports.
const photo = (id) => p.photos.find((a) => a.id === id);
const protectedShots = [
  "hotel_01",
  "hotel_07",
  "hotel_08",
  "lastThursday",
  "hotel_06",
  "hotel_09",
  ...proof,
  "tannery_01",
  "ashcombe_01",
  "ashcombe_13",
  "hooks"
];
const people = ["lane_01_tomas", "lane_02_dee", "row_04_stall"];
const sitter = { lane_01_tomas: "tomas", lane_02_dee: "dee", row_04_stall: "stall" };
caption.lastThursday = "See you Thursday";
caption.press = "Kit's press";
caption.block = "Rookery Row";
function scenes() {
  if (p.stage === "portrait") return [walkOn(31, 15, "lastThursday")];
  if (m.id === "union_rooms" && flag("metKit"))
    return [walkOn(marker("ur.press").x, marker("ur.press").y, "press")];
  if (!flag("camera")) return [];
  if (street())
    return [
      walkOn(21, 15, "row_01"),
      walkOn(25, 15, "block"),
      walkOn(16, 15, "row_02"),
      walkOn(10, 15, "row_03"),
      walkOn(38, 15, "row_04_stall")
    ];
  if (isHome()) return [walkOn(24, 8, "nest_02")];
  const arr = [...m.markers, ...(special[m.id] || [])]
    .filter((o) => o.kind === "subject")
    .map((o) => ({ ...o, id: idFor(o) }))
    .filter((o) => caption[o.id]);
  if (m.spot === "ashcombe") return arr.filter((o) => o.id !== "ashcombe_13" || flag("roll"));
  if (m.id === "tannery_lane") arr.push(walkOn(9, 7, "lane_01_tomas"));
  if (m.id === "tannery.yard") arr.push(walkOn(54, 17, "lane_02_dee"));
  if (m.spot === "hotel") {
    if (!seen("hotel_01")) return arr.filter((o) => o.id === "hotel_01");
    if (!flag("demo"))
      return arr.filter(
        (o) =>
          o.id !== "hotel_09" && !(o.id === "hotel_12" && (flag("noChief") || seen("booth")))
      );
    return arr.filter((o) => o.id === "hotel_09");
  }
  return arr;
}
function candidates() {
  return scenes()
    .filter(
      (o) =>
        !seen(o.id) &&
        !(o.id === "ashcombe_12" && flag("lowered")) &&
        (p.film || protectedShots.includes(o.id)) &&
        dist(o, p) < (o.id === "hotel_01" ? 14 : 6.7)
    )
    .sort((a, b) => {
      const main =
        m.id === "tannery.catwalks"
          ? !seen("tannery_07")
            ? "tannery_07"
            : !seen("tannery_06")
              ? "tannery_06"
              : "tannery_01"
          : m.id === "ashcombe.tower" && flag("roll") && p.y >= 13
            ? "ashcombe_13"
            : "";
      return (b.id === main) - (a.id === main) || dist(a, p) - dist(b, p);
    });
}
function raiseCamera(fixed) {
  if (!flag("camera")) return message("Mags has the camera");
  const list = candidates(),
    id = typeof fixed === "string" ? fixed : fixed?.id || list[0]?.id;
  if (id && id !== "hotel_01" && !seen("hotel_01")) return message("First shot • The ballroom");
  if (!id)
    return message(
      !seen("hotel_01")
        ? "First picture • Through the grand doors"
        : "Move closer to a gold glint"
    );
  if (seen(id)) return still(photo(id).pic, caption[id], () => {});
  if (sitter[id] && !flag("ask." + sitter[id])) return message("E • Ask first");
  if (id === "hotel_12" && !flag("chiefOK")) return meetChief();
  if (id === "row_03" && !flag("ask.ma")) {
    p.flags["ask.ma"] = true;
    return say("ask.ma", () => raiseCamera(id));
  }
  if (id === "ashcombe_12" && !flag("clockPhoto")) return clockPortrait();
  if (id === "hotel_06" && !flag("mark")) {
    if (dist(p, marker(rota)) < 5) return shiftBoard();
    return message("Move closer to the rota");
  }
  if (id === "hotel_04" && !flag("bell")) return message("E • Ring the bell first");
  if (id === "tannery_01" && !flag("family")) return say("vat.need");
  if (id === "tannery_06" && !seen("tannery_07")) return say("pump.need");
  if (!p.film && !protectedShots.includes(id)) {
    fx("camera_empty");
    return message(
      m.spot === "hotel"
        ? "Roll full • Three story shots reserved"
        : "Roll full • Key evidence still fits"
    );
  }
  const start = () => {
    aim = {
      id,
      timer: 0,
      zoom: id.startsWith("ashcombe_") ? 1 : [1, 2, 3].find((z) => !images[id + "_x" + z]) || 1,
      dx: 0,
      dy: 0,
      flash: false
    };
    walk = [];
    keys.clear();
    toast = null;
    fx("camera_raise");
  };
  if (id === "hotel_07" && !p.preview && !flag("dance")) {
    p.flags.dance = true;
    return wc("144 145 146", () => {
      fx("VOX_mags_clicks_near");
      playMoment("waltz", () => raiseCamera("hotel_07"), 3.25);
    });
  }

  if (id === "hotel_08" && !flag("puddle")) {
    p.flags.puddle = true;
    return wc("130 131", start);
  }
  if (id === "hotel_01" && !p.preview && !flag("rain")) {
    p.flags.rain = true;
    return wc(127, start);
  }
  if (id === "tannery_01" && !flag("flashTip")) {
    p.flags.flashTip = true;
    return wc(251, start);
  }
  start();
}
// The photographer can freeze any step between the doorway and the final pose.
function entranceStep(a) {
  if (a.id !== "hotel_01" || a.timer < 5.8 || a.timer >= 8) return null;
  return Math.floor((a.timer - 5.8) * 12);
}
function selectedPic(a) {
  if (a.id === "hotel_01" && a.timer >= 8) return "hotel_01_mags";
  if (a.id === "lane_01_tomas" && a.timer < 2.5) return "lane_01_tomas_stiff";
  if (a.id === "tannery_01" && trainPassing()) return "tannery_01_train";
  if (a.id === "hotel_06") return a.timer > 4 ? "rotaMags" : "rotaLate";
  if (a.id === "hooks") return "school_coat_hooks";
  if (a.id === "booth") return "hotel_04";
  if (a.id === "tannery_06") return "officeDates";
  if (a.id.startsWith("ashcombe_") && a.zoom > 1) return a.id + "_x" + a.zoom;
  return images[a.id + "_x" + a.zoom] ? a.id + "_x" + a.zoom : a.id;
}
function cycleZoom(step = 1) {
  if (
    !aim ||
    aim.match ||
    ["hotel_01", "hotel_06", "tannery_06"].includes(aim.id) ||
    (!images[aim.id + "_x1"] && !images[aim.id + "_x3"])
  )
    return;
  aim.zoom = 1 + ((aim.zoom - 1 + step + 3) % 3);
  fx("camera_zoom");
}
function cycleSubject() {
  const list = candidates();
  if (list.length < 2 || aim.match) return;
  const next = list[(list.findIndex((o) => o.id === aim.id) + 1) % list.length];
  aim = null;
  raiseCamera(next);
}
function startMatch(id) {
  if (id === "frame12" && sound.ctx && prefs.music) warmRecord("Frame Twelve").catch(() => {});
  aim = {
    id,
    timer: 0,
    match: true,
    zoom: 1,
    dx: id === "tannery_01" ? -34 : 36,
    dy: id === "frame12" ? 18 : -18,
    locked: false
  };
  keys.clear();
  walk = [];
  toast = null;
  fx("camera_raise");
}
const matches = {
  hotel_01: ["hotel_01", "hotel_01_then", "Line up the balcony"],
  tannery_01: ["tannery_01", "tannery_01_then", "Match the rims of the vats"],
  frame12: ["ashcombe_13", "marchSky", "Frame 12 • Line up the rail"]
};
function moveAim(dx, dy) {
  const a = aim;
  if (!a || a.locked || (!a.match && a.id === "hotel_01")) return;
  a.dx = clamp(a.dx + dx, a.match ? -65 : -13, a.match ? 65 : 13);
  a.dy = clamp(a.dy + dy, a.match ? -45 : -7, a.match ? 45 : 7);
  const snap = prefs.assistance ? 12 : 6;
  if (a.match && Math.abs(a.dx) <= snap && Math.abs(a.dy) <= snap) {
    a.dx = a.dy = 0;
    a.locked = true;
    fx("pin_print");
    keys.clear();
  }
}
function updateAim(dt) {
  const a = aim,
    old = a.timer;
  a.timer += dt;
  if (!a.match && a.id === "hotel_01") {
    if (old < 3 && a.timer >= 3) fx("thunder");
    if (old < 5 && a.timer >= 5) fx("tick");
    if (old < 8 && a.timer >= 8) {
      voice("mags");
    }
  }
  const v = motion(),
    speed = dt * (a.match ? 52 : 18) * (prefs.slow ? 0.65 : 1);
  if (v.x || v.y) moveAim(v.x * speed, v.y * speed);
}
function finishMatch() {
  const a = aim;
  if (!a.locked) return;
  aim = null;
  keys.clear();
  fx("Photo");
  p.flash = t;
  p.cameraDown = t + 0.58;
  if (a.id === "frame12") return finishTwelve();
  photo(a.id).then = matches[a.id][1];
  if (a.id === "tannery_01") {
    return checkWorks();
  }
  p.stage = "hotel";
  done();
  say("then.2 then.3", () =>
    p.preview
      ? optionMenu(
          "First look",
          [
            ["Explore the hotel • no saves", () => {}],
            ["Back to the title", title]
          ],
          title
        )
      : say("roll.1 roll.2", () => message("Five frames • Look for gold glints", 4))
  );
}
function shoot() {
  const a = aim;
  if (!a) return;
  if (a.match) return finishMatch();
  const id = a.id,
    pic = selectedPic(a);
  const person =
    people.includes(id) ||
    id === "ashcombe_12" ||
    pic === "rotaMags" ||
    pic === "hotel_01_mags" ||
    entranceStep(a) != null ||
    ["hotel_07", "hotel_12", "tannery_04", "tannery_06", "tannery_09"].includes(id);
  const score =
    1 +
    Number(Math.abs(a.dx) < 10 && Math.abs(a.dy) < 6) +
    Number(pic === id || a.zoom === 2 || a.id === "hotel_01") +
    Number(!a.flash || light(p) === "dark") +
    Number(person);
  p.photos.push({
    id,
    pic,
    step: entranceStep(a),
    dx: r(a.dx),
    dy: r(a.dy),
    flash: a.flash,
    person,
    stars: score,
    moment: a.timer,
    day: p.day,
    spot: m.spot,
    inverted: id === "hotel_08",
    ready: id === "lastThursday"
  });
  if (!protectedShots.includes(id)) p.film--;
  aim = null;
  keys.clear();
  event("Photo", id);
  p.flash = t;
  p.cameraDown = t + 0.48;
  if (a.flash) noise(p, 9, true);
  else if (!flag("socks")) noise(p, 2);
  if (id === "hotel_01") {
    p.stage = "align";
    save();
    return say((person ? "pro.03.with" : "pro.03.without") + " then.0", () =>
      still("photo_opening_night", "Opening night • 1931", () =>
        say("then.1", () => startMatch(id))
      )
    );
  }
  if (id === "lastThursday") return closeChapter();
  if (id === "hotel_08") {
    done();
    return wc("133 134 135 136 137 138 139");
  }
  if (id === "tannery_09") {
    done();
    return wc(255);
  }
  if (id === "press" || id === "block") {
    done(null, "Darkroom • Develop these to show people");
    return;
  }
  if (id.startsWith("ashcombe_")) return ashPhoto(id);
  if (id === "hotel_06") return demolition();
  if (id === "hotel_07") {
    return say("mag.4", () =>
      optionMenu(
        "Mags by the window",
        [
          [script("print.one"), () => say("print.ask print.ok", () => done())],
          [
            script("print.two"),
            () => {
              photo(id).personal = true;
              say("print.keep print.us", () => done());
            }
          ]
        ],
        null
      )
    );
  }
  if (id === "tannery_01") {
    p.stage = "vats";
    save();
    return startMatch(id);
  }
  if (id === "tannery_06") {
    p.stage = "dates";
    save();
    return officeLens();
  }
  done(null, caption[id] + " • Kept");
  if (id === "hotel_09") return message("Sterling-Holt • West edge, then Space");
  if (id === "lane_01_tomas") return say("ask.tom2");
  if (id === "tannery_07") return still(pic, script("office.letter"), () => say("desk.reveal"));
}
function drawPrint(a, x, y, w, h, then = false) {
  const im = images[then && a.then ? a.then : a.pic];
  if (a.inverted && !then) {
    g.save();
    g.translate(x + w, y + h);
    g.scale(-1, -1);
    drawPrint({ ...a, inverted: false }, 0, 0, w, h);
    g.restore();
    return;
  }
  const pad = a.dx || a.dy ? 14 : 0;
  g.drawImage(
    im,
    pad - (a.dx || 0),
    pad * 0.56 - (a.dy || 0),
    320 - pad * 2,
    180 - pad * 1.12,
    r(x),
    r(y),
    w,
    h
  );
  if (!then && a.id === "hotel_01" && a.step != null) {
    g.save();
    g.translate(r(x), r(y));
    g.scale(w / 320, h / 180);
    const progress = a.step / 26,
      xx = r(mix(302, 192, progress)),
      yy = r(mix(148, 158, progress));
    oval(xx, yy, 16, 2, "#180d2a9e");
    const frame = Math.floor(a.step * 0.6) % (images.mags_walk.width / 48);
    actor("mags_walk", xx, yy, point(-1, 0), 0, frame);
    g.restore();
  }
  if (a.id === "hotel_07") {
    const [cx, cy] = clueCentre(a, "lights");
    const scale = w / 320;
    for (const side of [-1, 1]) {
      const xx = x + (cx + side * 7) * scale,
        yy = y + (cy * h) / 180;
      glow(xx, yy, Math.max(3, 8 * scale), gold, 0.53);
      block(
        xx - scale,
        yy - Math.max(1, scale),
        Math.max(1, r(scale * 3)),
        Math.max(1, r(scale * 2)),
        gold
      );
      if (scale >= 0.6) block(xx, yy, Math.max(1, r(scale)), Math.max(1, r(scale)), cream);
    }
  }
  if (a.id.startsWith("ashcombe_") && !then && (a.pic === a.id || a.pic === a.id + "_x1")) {
    const layer = {
      ashcombe_01: "torch",
      ashcombe_03: "worklamp",
      ashcombe_07: "moon",
      ashcombe_13: "city"
    }[a.id];
    if (layer) {
      const elapsed = a.moment ?? a.timer ?? 0;
      const power = prefs.flashSafe ? 0.32 : 0.31 - 0.28 * Math.cos(elapsed * 1.12);
      g.save();
      g.globalCompositeOperation = "screen";
      g.globalAlpha *= power;
      g.drawImage(
        images[a.id + "_" + layer + (layer === "city" ? "_lights" : "_light")],
        pad - (a.dx || 0),
        pad * 0.56 - (a.dy || 0),
        320 - pad * 2,
        180 - pad * 1.12,
        r(x),
        r(y),
        w,
        h
      );
      g.restore();
    }
  }
  if (a.flash) block(x, y, w, h, "#ffe5ac1c");
}
const clues = {
  lights: [251, 112, "Window behind Mags"],
  plan: [231, 124, "On the office desk"]
};
function clueCentre(a, clue) {
  const [cx, cy, name] = clues[clue];
  if (!a.dx && !a.dy) return [cx, cy, name];
  return [
    r(((cx - 14 + (a.dx || 0)) * 320) / 292),
    r(((cy - 7.84 + (a.dy || 0)) * 320) / 292),
    name
  ];
}
function inspect(a, clue, next) {
  show({ kind: "lens", a, clue, lx: 73, ly: 88, next });
}
function locate(x, y) {
  const w = menu,
    [tx, ty] = clueCentre(w.a, w.clue);
  w.lx = clamp(x, 10, 310);
  w.ly = clamp(y, 10, 170);
  w.found = Math.hypot(w.lx - tx, w.ly - ty) < (prefs.assistance ? 52 : 30);
}
function magnify() {
  if (!menu.found) {
    locate(...clueCentre(menu.a, menu.clue));
    fx("camera_zoom");
    return;
  }
  const next = menu.next;
  close();
  next();
}
function chooseItem(o) {
  const a = items[o.id];
  const choose = (take) => {
    p.items[o.id] = take ? "take" : "leave";
    if (take) {
      p.hoard += +a.hoard_on_take || 1;
      p.cred += +a.cred_on_take || 0;
    } else p.cred += +a.cred_on_leave || 1;
    if (take && o.id === "hotel.item.01") p.flags.key = true;
    fx("UI_stamp");
    done(null, take ? "Took it" : "Left it");
  };
  show({
    kind: "object",
    title: a.name,
    icon: a.icon.slice(0, -4),
    line: a.flavour,
    options: [
      ["Leave it here", () => choose(false)],
      ["Take it", () => choose(true)]
    ],
    back: () => {}
  });
}
