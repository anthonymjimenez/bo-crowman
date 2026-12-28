const tinted = new Map();
function glyphs(font, color) {
  let key = font.file + color;
  if (!tinted.has(key)) {
    let a = images[font.file.slice(0, -4)],
      c = document.createElement("canvas");
    c.width = a.width;
    c.height = a.height;
    const b = c.getContext("2d");
    b.drawImage(a, 0, 0);
    b.globalCompositeOperation = "source-in";
    b.fillStyle = color;
    b.fillRect(0, 0, c.width, c.height);
    tinted.set(key, c);
  }
  return tinted.get(key);
}
function measure(s, f = 0) {
  let a = DB.fonts[f],
    w = 0;
  for (let c of f ? String(s).toUpperCase() : String(s)) w += (a.widths[c] ?? 4) + 1;
  return w - 1;
}
function textAt(s, x, y, c = cream, f = 0, align = "left", shadow = false) {
  if (shadow) textAt(s, x + 1, y + 1, black, f, align);
  let a = DB.fonts[f],
    im = glyphs(a, c);
  if (align !== "left") x -= measure(s, f) * (align === "right" ? 1 : 0.5);
  x = r(x);
  y = r(y);
  for (let char of f ? String(s).toUpperCase() : String(s)) {
    let i = a.order.indexOf(char);
    if (i < 0) i = a.order.indexOf("?");
    g.drawImage(im, (i % 16) * a.cell_w, Math.floor(i / 16) * 10, a.cell_w, 10, x, y, a.cell_w, 10);
    x += (a.widths[char] ?? 4) + 1;
  }
}
function wrap(s, x, y, width, c = ink, step = 10) {
  let row = "";
  for (let word of s.split(" ")) {
    if (row && measure(row + " " + word) > width) {
      textAt(row, x, y, c);
      y += step;
      row = "";
    }
    row += (row ? " " : "") + word;
  }
  if (row) textAt(row, x, y, c);
  return y + step;
}
function tag(s, cx, y, c = paper) {
  let w = measure(s) + 10,
    x = r(cx - w / 2);
  block(x, y, w, 12, ink);
  block(x + 1, y + 1, 2, 10, c);
  textAt(s, x + 6, y + 3, c);
}
function sheet(x, y, w, h) {
  block(x + 2, y + 3, w, h, black);
  block(x, y, w, h, paper);
  for (let i = 12; i < h - 2; i += 10) block(x, i + y, w, 1, "#f6cd99");
  for (let i = 2; i < w - 2; i += 5) block(x + i, y, 2, ((i * 7) % 3) - 1, paper);
  block(x + 8, y - 2, 18, 5, "#ff8aabae");
  block(x + w - 27, y - 2, 18, 5, "#77e6b4bc");
}
function panel(x, y, w, h, c = ink) {
  block(x + 2, y + 2, w, h, black);
  block(x, y, w, h, c);
  edge(x + 1, y + 1, w - 2, h - 2, "#5c466c");
}
function hit(x, y, w, h, fn, i) {
  buttons.push({ x, y, w, h, fn, i });
}
function port(key, x, y, frame = 0, s = 1) {
  block(x - 1, y - 1, 48 * s + 2, 48 * s + 2, ink);
  block(x, y, 48 * s, 48 * s, "#e4e0f7");
  part("portrait_" + key, x, y, frame * 48, 0, 48, 48, s);
  block(x + 4, y - 2, 16, 4, pink);
}
function show(w) {
  keys.clear();
  walk = [];
  buttons = [];
  menu = { index: 0, ...w };
}
function close() {
  menu = null;
  keys.clear();
  buttons = [];
}
function back() {
  let f = menu?.back;
  if (!f) return;
  close();
  fx("tick");
  f();
}
function optionMenu(title, options, back = () => {}) {
  show({
    kind: "options",
    title,
    options,
    back,
    index: Math.max(
      0,
      options.findIndex((a) => !a[2])
    )
  });
}
function talk(who, line, choices, pose = 0, after = null, cancel = false) {
  const fn = after || (() => {});
  show({
    kind: "talk",
    line,
    who,
    pose,
    options: choices || [["Continue  ▸", fn]],
    back: cancel ? () => {} : choices ? null : fn
  });
}
function card(image, heading, line, after) {
  show({ kind: "card", image, heading, line, back: after });
}
function title() {
  p = null;
  m = null;
  aim = null;
  toast = null;
  let options = [];
  if (saved?.version === 1) options.push(["Continue", resume]);
  options.push(
    [
      "New game",
      () =>
        saved?.version === 1
          ? optionMenu(
              "Replace saved game?",
              [
                ["Keep my save", title],
                ["Start over", newGame]
              ],
              title
            )
          : newGame()
    ],
    ["How to play", help],
    ["Settings", settings],
    ["Credits", credits]
  );
  show({ kind: "title", options });
}
function pause() {
  if (!p || menu || go) return;
  save();
  optionMenu(
    "Paused",
    [
      ["Resume", () => {}],
      ["Field journal", () => journal()],
      ["How to play", help],
      ["Settings", settings],
      ...((inSpot() && !flag("demo")) || m.spot === "tannery"
        ? [["Back to checkpoint", () => bail(false)]]
        : []),
      [
        "Save and quit",
        () => {
          if (save()) title();
        }
      ]
    ],
    () => {}
  );
}
function help() {
  show({ kind: "help", back: p ? pause : title });
}
function credits() {
  show({ kind: "credits", back: title });
}
function settings(i = 0) {
  const adjust = (name, index) => () => {
    prefs[name] =
      typeof prefs[name] === "boolean"
        ? !prefs[name]
        : prefs[name] + 25 > 100
          ? 0
          : prefs[name] + 25;
    write(prefKey, prefs);
    settings(index);
  };
  const options = [
    ["Music", "music"],
    ["Sound effects", "effects"],
    ["Guiding trail", "trail"],
    ["Slow camera", "slow"],
    ["Stealth assist", "assistance"],
    ["Reduce flashes & shake", "flashSafe"]
  ].map(([label, k], a) => [
    label + "   " + (typeof prefs[k] === "boolean" ? (prefs[k] ? "On" : "Off") : prefs[k] + "%"),
    adjust(k, a)
  ]);
  const leave = p ? pause : title;
  const records = options.length;
  options.push(["Record player  ▸", () => recordPlayer(() => settings(records))], ["Back", leave]);
  show({ kind: "options", title: "Settings", options, index: i, back: leave });
}
function recordPlayer(leave = () => {}, index) {
  const names = ["auto", ...Object.keys(DB.music)];
  const select = (i) => {
    if (i < names.length) prefs.score = names[i];
    if (i === names.length && prefs.music) {
      prefs.lastMusic = prefs.music;
      prefs.music = 0;
    } else if (!prefs.music) prefs.music = prefs.lastMusic || 50;
    write(prefKey, prefs);
    recordPlayer(leave, i);
  };
  const active = Math.max(0, names.indexOf(prefs.score));
  const status = prefs.music ? "Now playing • " + scoreName() : "Needle lifted";
  const options = names.map((name, i) => [
    (i === 0 ? "Follow location" : name) + (i === active ? "   •" : ""),
    () => select(i),
    false,
    status
  ]);
  options.push(
    [prefs.music ? "Lift needle" : "Drop needle", () => select(names.length), false, status],
    ["Back", leave, false, status]
  );
  show({
    kind: "options",
    title: "Record player",
    listening: true,
    options,
    index: index ?? active,
    back: leave
  });
}
const tabs = ["Map", "Rumours", "Faces", "Photos", "Notes", "Gear"];
function journal(index = 0) {
  show({ kind: "journal", index, back: () => {} });
}
function option(x, y, w, h, i, isPaper = false) {
  const a = menu.options[i],
    on = i === menu.index;
  if (on) {
    block(x, y, w, h, isPaper ? "#ff91aa" : gold);
    block(x + 1, y + 1, 2, h - 2, isPaper ? "#ae3364" : "#dc5b36");
  } else if (!isPaper) block(x, y, w, h, plum);
  const start = on ? "▸ " : "  ";
  textAt(start + a[0], x + 4, y + (h - 6) / 2, a[2] ? "#927b83" : on || isPaper ? ink : cream);
  hit(x, y, w, h, () => activate(i), i);
}
function menuTitle() {
  sprite("social_320x180", 0, 0);
  drizzle(72);
  textAt("v@@VERSION@@", 312, 167, paper, 0, "right", true);
  drawRecordPlayer(158, 156);
  block(194, 164, 11, 11, gold);
  textAt("M", 199, 166, ink, 0, "center");
  textAt("Record player", 209, 166, paper, 0, "left", true);
  hit(157, 155, 115, 24, () => recordPlayer(title));
  let x = 29,
    y = 85,
    w = 121,
    h = menu.options.length * 14 + 8;
  block(x + 6, y + 2, w, h, black);
  sheet(x, y, w, h);
  menu.options.forEach((_, i) => option(x + 4, y + 4 + i * 14, w - 8, 13, i, true));
  textAt("↑↓  Select     Enter  Play", x + 1, y + h + 5, paper, 0, "left", true);
}
function talkScreen() {
  const w = menu,
    who = {
      bo: "Bo",
      pip: "Pip",
      mags: "Mags",
      nightwatch: "Night Watch",
      ma: "Ma",
      dee: "Dee",
      sleepydog: "Chief",
      tomas: "Tomas"
    }[w.who];
  const y = 171 - (w.options.length * 13 + 47);
  block(0, 0, 320, 180, "#06032348");
  sheet(9, y, 302, 174 - y);
  port(w.who, 15, y + 9, w.pose);
  block(71, y - 6, measure(who, 1) + 15, 14, ink);
  textAt(who, 78, y - 3, gold, 1);
  wrap(w.line, 72, y + 12, 230);
  for (let i = 0; i < w.options.length; i++) option(71, y + 45 + i * 13, 234, 12, i, true);
  if (w.options.length === 1) hit(0, 0, 320, 180, () => activate(0));
}
function optionScreen() {
  const w = menu,
    hint = w.options[w.index]?.[3],
    count = Math.min(hint ? 7 : 8, w.options.length);
  const h = 35 + count * 15 + (hint ? 17 : 0),
    y = r((180 - h) / 2);
  block(0, 0, 320, 180, "#08061dab");
  sheet(56, y, 208, h);
  textAt(w.title, 160, y + 9, ink, 1, "center");
  if (w.listening) {
    drawRecordPlayer(71, y + 1);
    sprite("prop_nest_record_crate", 221, y + 1);
  }
  let off = clamp(w.index - 3, 0, w.options.length - count);
  for (let i = 0; i < count; i++) option(62, y + i * 15 + 22, 196, 14, i + off, true);
  if (hint) textAt(hint, 160, y + h - 24, ink, 0, "center");
  if (w.back) {
    textAt("Esc  Back", 254, y + h - 10, ink, 0, "right");
    hit(205, y + h - 13, 55, 13, back);
  }
  if (w.options.length > count) textAt(w.index + 1 + "/" + w.options.length, 63, y + h - 10, ink);
}
function drawInfo() {
  const w = menu;
  if (w.kind === "letter") {
    sprite("17_letter", 0, 0);
    return;
  }
  if (w.kind === "card") {
    sprite(w.image, 0, 0);
    block(0, 135, W, 45, "#100b27ed");
    textAt(w.heading, 13, 144, gold, 1);
    textAt(w.line, 13, 161, cream);
    textAt("Enter ▸", 306, 158, pink, 0, "right");
    return;
  }
  block(0, 0, W, H, black);
  if (w.kind === "credits") {
    sprite("social_320x180", 0, 0);
    sheet(12, 85, 210, 89);
    textAt("CROWBAR QUARTERLY", 23, 94, ink, 1);
    wrap("A game about taking pictures and leaving things where you found them.", 23, 110, 179);
    textAt("Music • Bojack Crowman / Marrowgate", 23, 134, ink);
    textAt("AI-assisted art, writing, code & Marrowgate", 23, 145, ink);
    textAt("Bo Crowman • v@@VERSION@@", 23, 157, ink);
  } else {
    textAt("FIELD GUIDE", 15, 10, gold, 1);
    tips.forEach(([key, s], i) => {
      let y = 30 + i * 26;
      textAt(key, 15, y, mint);
      wrap(s, 66, y, 238, cream);
    });
  }
  textAt("Enter  Back", 308, 166, paper, 0, "right", true);
}
function bar(x, y, w, v, color) {
  block(x, y, w, 4, plum);
  block(x, y, r(clamp(v, 0, 1) * w), 4, color);
}
function encounterScreen() {
  const f = menu,
    shown = p.faces[f.guard.id] || (f.guard.id === "dee" && flag("metDee"));
  block(0, 0, W, H, ink);
  textAt(f.guard.name, 9, 7, gold, 1);
  textAt("STANDOFF", 309, 7, red, 1, "right");
  textAt("Patience " + f.patience, 9, 23, cream);
  textAt("Resolve " + f.resolve, 163, 23, cream);
  bar(9, 33, 145, f.patience / f.opp.patience, pink);
  bar(163, 33, 146, f.resolve / f.opp.resolve, mint);
  port(f.portrait, 10, 47, f.resolve < f.opp.resolve / 2 ? 2 : 3, 1.5);
  sheet(91, 47, 218, 51);
  wrap(f.line, 98, 55, 201);
  textAt(
    shown
      ? f.opp.traits.split(";").join(" • ").replaceAll("_", " ")
      : "Traits  ?  •  Photograph to reveal",
    91,
    104,
    blue
  );
  textAt("Nerve " + r(p.nerve), 91, 117, pink);
  textAt(f.report || "Choose a response", 308, 117, gold, 0, "right");
  const labels = [
    "Talk",
    "Bluff " + Math.floor(cfg.bluffMin + p.nerve / 2) + "%",
    "Show evidence",
    "Offer",
    f.used ? "Used" : "Distract",
    "Flee " + f.flee + "%"
  ];
  f.options = labels.map((s, i) => [
    s,
    () => attempt(f, DB.standoff_actions[i].action),
    (i === 4 && f.used) || (i === 2 && !p.photos.length)
  ]);
  for (let i = 0; i < 6; i++) option(8 + (i % 3) * 102, 130 + Math.floor(i / 3) * 21, 99, 18, i);
}
function drawPrint(a, x, y, w, h) {
  const im = printImage(a);
  if (im.width) g.drawImage(im, x, y, w, h);
}
function photosScreen() {
  const w = menu,
    desk = w.kind === "desk",
    dev = w.kind === "develop";
  const i = clamp(w.index, 0, w.roll.length - 1),
    a = w.roll[i];
  block(0, 0, W, H, dev ? "#290e1f" : ink);
  if (dev) sprite("scene_d_darkroom_red", 0, 0);
  block(0, 0, W, H, dev ? "#27041cc9" : "#0e082633");
  textAt(desk ? "ISSUE #" + p.issues.length : dev ? "DARKROOM" : w.name, 10, 8, gold, 1);
  textAt(i + 1 + " / " + w.roll.length, 308, 8, paper, 0, "right");
  sheet(12, 27, 140, 119);
  drawPrint(a, 19, 34, 126, 84);
  textAt(a.caption, 19, 124, ink);
  textAt("★".repeat(a.stars), 19, 135, "#a74039");
  textAt(a.score + " pts", 145, 135, ink, 0, "right");
  if (desk) {
    let stats = issueValue(w.selected);
    textAt("Crowbar Quarterly", 166, 31, mint, 1);
    textAt("First print is the cover", 166, 45, cream);
    for (let j = 0; j < issueSlots(); j++) {
      const x = 166 + (j % 3) * 45,
        y = 58 + Math.floor(j / 3) * 32;
      edge(x, y, 40, 28, j === 0 ? gold : lav);
      if (w.selected[j] != null) drawPrint(p.photos[w.selected[j]], x + 1, y + 1, 38, 26);
      else textAt(j === 0 ? "Cover" : String(j + 1), x + 20, y + 11, lav, 0, "center");
    }
    const ready = w.selected.length === issueSlots();
    textAt(w.selected.length + " / " + issueSlots() + " prints", 166, 124, cream);
    textAt(stats.pay + " Marks", 305, 124, gold, 0, "right");
    if (stats.notes) textAt("Includes " + stats.notes + " for notes", 166, 136, mint);
    const label = w.selected.includes(p.photos.indexOf(a)) ? "Remove" : "Use print";
    photoButton(
      92,
      label,
      () => {
        w.index = i;
        choosePrint();
      },
      w.index < w.roll.length
    );
    if (ready) photoButton(169, "Publish", publish, w.index === w.roll.length);
  } else {
    textAt(a.issue != null ? "In issue #" + a.issue : "Film print", 169, 32, mint, 1);
    wrap(subjects[a.id]?.description || a.name, 169, 51, 135, cream);
    if (a.terms) {
      textAt("Base   Frame   Light", 169, 109, gold);
      textAt(
        a.terms[0] + "     ×" + a.terms[1].toFixed(2) + "    ×" + a.terms[2].toFixed(2),
        169,
        121,
        paper
      );
    }
    photoButton(92, dev && i === w.roll.length - 1 ? "Done" : "Next", () => activate(), true);
  }
  photoButton(11, "←  →", () => shiftIndex(1));
  photoButton(247, dev ? "Skip" : "Back", back);
  hit(10, 24, 69, 116, () => shiftIndex(-1));
  hit(80, 24, 74, 116, () => shiftIndex(1));
}
function photoButton(x, s, fn, on = false) {
  block(x, 155, 66, 16, on ? gold : plum);
  textAt(s, x + 33, 160, on ? ink : paper, 0, "center");
  hit(x, 155, 66, 16, fn);
}
function journalScreen() {
  const idx = menu.index;
  block(0, 0, 320, 180, ink);
  for (let i = 0; i < tabs.length; i++) {
    let x = 7 + i * 51;
    block(x, 8, 50, 15, i === idx ? paper : plum);
    textAt(tabs[i], x + 25, 13, i === idx ? ink : cream, 0, "center");
    hit(x, 5, 50, 18, () => journal(i));
  }
  sheet(7, 24, 306, 141);
  let x = 18,
    y = 34;
  function row(s, color = ink) {
    if (y < 147) y = wrap(s, x, y, 280, color, 10) + 4;
  }
  if (!idx) {
    const [width, height] = m.size_tiles,
      k = Math.min(5, Math.floor(175 / width), Math.floor(117 / height)),
      l = 94 - r((k * width) / 2),
      u = 94 - r((k * height) / 2);
    block(l - 3, u - 3, k * width + 6, k * height + 6, black);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++)
        block(
          l + i * k,
          u + j * k,
          k,
          k,
          free(i, j)
            ? m.dark[j][i] === "1"
              ? "#3a3159"
              : "#705681"
            : cell(i, j) === "#"
              ? "#271e39"
              : ink
        );
    for (let o of [...m.markers, ...m.connections])
      if (o.kind === "subject" || o.kind === "exit" || items[o.id] || o.kind === "cp")
        block(
          l + o.x * k,
          u + o.y * k,
          k,
          k,
          items[o.id] ? pink : o.kind === "subject" ? mint : gold
        );
    block(l + p.x * k - 1, u + p.y * k - 1, k + 2, k + 2, red);
    block(l + p.x * k, u + p.y * k, k, k, cream);
    textAt(rooms[m.id], 188, 38, ink);
    wrap(focus.text, 188, 53, 110, "#862743");
    [
      ["You", red],
      ["Exits and rest", gold],
      ["Photos", mint],
      ["Items", pink]
    ].forEach(([s, c], j) => {
      block(188, 94 + j * 13, 8, 8, ink);
      block(189, 95 + j * 13, 6, 6, c);
      textAt(s, 201, 95 + j * 13, ink);
    });
  } else if (idx === 1) {
    row(focus.text, "#9a3146");
    row(
      flag("prologue")
        ? "Rust and Salvage • Trace Mags's mark from the hotel to the tannery."
        : "The Gilded Perch • Record the hotel before dawn. Stay close to Mags."
    );
    if (flag("staff"))
      row(
        seen("tannery.sub.09")
          ? "Night Shift • Show Tomas the bat photo."
          : "Night Shift • Find the ghost above the vats."
      );
    row(p.issues.length + " issues published. " + unspent().length + " unused prints on hand.");
  } else if (idx === 2) {
    if (!Object.keys(p.faces).length) row("Photograph a guard to see patrol routes and traits.");
    for (let id of Object.keys(p.faces)) {
      const a = DB.guards.find((o) => o.id === id),
        opp = DB.opponents.find((o) => o.id === a.standoff_opponent);
      row(
        a.name +
          "  •  " +
          (opp ? opp.traits.replaceAll(";", " · ").replaceAll("_", " ") : "Office lookout")
      );
    }
  } else if (idx === 3) {
    row(p.photos.length + " frames • Enter to inspect");
    p.photos.slice(-10).forEach((a, i) => {
      let x = 16 + (i % 5) * 58,
        y = 51 + Math.floor(i / 5) * 51;
      drawPrint(a, x, y, 54, 36);
      textAt("★".repeat(a.stars) + (a.issue != null ? " #" + a.issue : ""), x, y + 39, ink);
    });
    hit(10, 28, 300, 130, () => activate());
  } else if (idx === 4) {
    if (seen(hDoor)) row("The hotel • An Accord seal older than the building.");
    if (seen(tDoor)) row("The tannery • They're digging. Follow the water.");
    if (!p.notes.length && !seen(hDoor)) row("Read letters and notices to keep notes here.");
    for (let id of p.notes.slice(-3).reverse()) row(notes[id]);
  } else {
    row("Cred " + p.cred + "   •   Hoard " + p.hoard + "   •   " + p.marks + " Marks", "#92234b");
    row("Rice cakes " + p.snacks + "     Pebbles " + p.pebbles + "     Film " + p.film);
    row(p.gear.map((id) => upgrades[id].name).join(", ") || "Camera, field journal and flashlight");
    row(
      "In the bag • " +
        (Object.keys(p.items)
          .filter((id) => p.items[id] === "take" && !p.sold.includes(id))
          .map((id) => items[id].name)
          .join(", ") || "Empty")
    );
  }
  textAt("←  →   Tabs", 10, 171, paper);
  textAt("Esc  Close", 310, 171, paper, 0, "right");
  hit(240, 165, 80, 15, back);
}
function hud() {
  const nerve = r(p.nerve);
  if (aim) return viewfinder();
  if (go) return;
  panel(5, 5, 65, 17);
  textAt("♥ " + nerve, 11, 11, nerve < 30 ? red : pink);
  textAt("Nerve", 63, 11, paper, 0, "right");
  bar(8, 19, 59, p.nerve / 100, pink);
  if (p.stamina < 99) bar(8, 24, 59, p.stamina / 100, mint);
  panel(248, 5, 48, 17);
  anchored("icon_film_roll", 259, 21);
  textAt(p.film + "/24", 291, 11, p.film <= 4 ? red : cream, 0, "right");
  panel(298, 5, 17, 17);
  for (let i = 0; i < 3; i++) block(303, 10 + 3 * i, 7, 1, paper);
  hit(296, 0, 24, 26, pause);
  hit(246, 0, 50, 26, () => raiseCamera());
  hit(0, 0, 71, 25, () => journal());
  if (tick < 3.4 && m.id !== "hotel.lobby") tag(rooms[m.id], 160, 7, paper);
  if (debug) tag([m.id, ...position(p), light(p), p.mode].join(" "), 160, 27, blue);
  let near = nearby()[0],
    guide = focus?.text;
  let state = p.hidden ? "E  Leave hiding" : near ? "E  " + label(near) : null;
  if (p.cool > 9.5) state = "CAW!";
  if (p.sneak && !p.sprint && !p.hidden) tag("SNEAK", 26, 30, mint);
  if (inSpot() && guards.length) tag(p.torch ? "Torch" : light(p), 286, 30, p.torch ? gold : lav);
  if (toast?.end > t) state = toast.text;
  if (state) tag(state, 160, 143, mint);
  if (guide) {
    const dest = route[Math.min(1, route.length - 1)] || focus;
    const a = dest.x - p.x,
      b = dest.y - p.y;
    const arrow =
      Math.hypot(a, b) < 0.7
        ? ""
        : Math.abs(a) > Math.abs(b)
          ? a < 0
            ? "←  "
            : "→  "
          : b < 0
            ? "↑  "
            : "↓  ";
    tag(arrow + guide, 160, 162, gold);
  }
  tag("Tab", 20, 162, paper);
  hit(0, 154, 46, 26, () => journal());
  tag("P", 302, 162, mint);
  hit(279, 154, 41, 26, () => raiseCamera());
  if (state) hit(51, 141, 218, 16, () => interact());
  if (printCard?.end > t) {
    let a = printCard.photo;
    if (printCard.flash && !prefs.flashSafe && printCard.end - t > 2.9)
      block(0, 0, 320, 180, "#fffdefab");
    sheet(243, 46, 70, 69);
    drawPrint(a, 247, 50, 62, 41);
    textAt("★".repeat(a.stars), 248, 95, ink);
    textAt(a.score, 308, 95, ink, 0, "right");
    textAt(a.faces.length ? "Face memory" : "On film", 248, 105, ink);
  }
}
function viewfinder() {
  const o = targetInFrame(),
    fw = cfg.frameW,
    fh = cfg.frameH,
    x = (320 - fw) / 2,
    y = (180 - fh) / 2;
  for (const rect of [
    [0, 0, W, y],
    [0, y + fh, W, y],
    [0, y, x, fh],
    [x + fw, y, x, fh]
  ])
    block(...rect, "#09062099");
  for (let i of [0, 1])
    for (let j of [0, 1]) {
      let a = x + i * fw,
        b = y + j * fh;
      block(a - 10 * i, b, 11, 1, cream);
      block(a, b - 10 * j, 1, 11, cream);
    }
  g.setLineDash([1, 3]);
  for (let q = 1; q < 3; q++) {
    line(x + (fw * q) / 3, y, x + (fw * q) / 3, y + fh, "#ffffff69");
    line(x, y + (fh * q) / 3, x + fw, y + (fh * q) / 3, "#ffffff69");
  }
  g.setLineDash([]);
  block(157, 90, 7, 1, cream);
  block(160, 87, 1, 7, cream);
  tag("Z  ×" + aim.zoom, 33, 10, paper);
  tag("F  Flash " + (aim.flash ? "on" : "off"), 266, 10, gold);
  tag(o ? o.tier + " • " + o.name : "Free frame", 160, 30, o ? mint : cream);
  tag(
    toast?.end > t ? toast.text : "Aim  ↑↓←→     Tab  Cycle     Enter  Shoot     Esc  Lower",
    160,
    158,
    paper
  );
  if (o?.tier === "Story") tag("Story • free", 160, 138, gold);
  hit(0, 0, 70, 27, () => cycleZoom());
  hit(214, 0, 106, 27, () => {
    aim.flash = !aim.flash;
  });
  hit(237, 151, 83, 29, () => {
    aim = null;
  });
  hit(70, 151, 62, 29, cycleSubject);
}
function render() {
  g = ctx;
  buttons = [];
  if (p) {
    drawWorld();
    if (!menu) hud();
  }
  if (!menu) return;
  switch (menu.kind) {
    case "title":
      menuTitle();
      break;
    case "talk":
      talkScreen();
      break;
    case "options":
      optionScreen();
      break;
    case "encounter":
      encounterScreen();
      break;
    case "album":
    case "develop":
    case "desk":
      photosScreen();
      break;
    case "journal":
      journalScreen();
      break;
    case "spread":
      spreadScreen(menu);
      break;
    default:
      drawInfo();
  }
}

// A completed issue is assembled from the player's own saved exposures.
function spreadScreen(w) {
  block(0, 0, W, H, "#17102a");
  const issue = p.issues[w.number];
  const a = issue.images.map((src) => p.photos.find((v) => v.src === src));
  sheet(11, 10, 145, 146);
  sheet(157, 10, 152, 146);
  textAt("CROWBAR", 21, 19, ink, 1);
  textAt("QUARTERLY", 21, 30, "#a92d53", 1);
  block(114, 17, 34, 20, ink);
  textAt("#" + w.number, 131, 23, paper, 1, "center");
  edge(18, 43, 131, 89, ink);
  drawPrint(a[0], 20, 45, 127, 85);
  block(24, 41, 20, 5, "#fea05fbb");
  block(119, 126, 23, 5, "#ff9facad");
  textAt(w.number ? "RUST AND SALVAGE" : "THE GILDED PERCH", 83, 139, ink, 1, "center");
  textAt("MARROWGATE", 167, 18, ink, 1);
  textAt("BY BO", 298, 18, "#912652", 1, "right");
  for (let j = 1; j < a.length; j++) {
    const x = 166 + ((j - 1) % 2) * 69,
      y = 32 + Math.floor((j - 1) / 2) * 39;
    block(x, y, 64, 37, ink);
    drawPrint(a[j], x + 2, y + 2, 60, 33);
    if (!w.number) wrap(a[j].caption, x + 1, y + 41, 62, ink);
  }
  if (w.number) {
    textAt("Two doors.", 238, 114, ink);
    textAt("One mark.", 238, 125, ink);
    textAt("Find the water.", 238, 136, "#923256");
  } else {
    textAt("LAST NIGHT AT THE PERCH", 166, 102, "#8b2550");
    wrap("By morning only the rain was left. These frames are for Mags.", 166, 114, 131, ink, 10);
    if (issue.post.length) textAt("Left in place • " + issue.post.length, 166, 142, ink);
  }
  block(19, 164, 60, 13, "#ffffff13");
  textAt("Save PNG", 49, 168, mint, 0, "center");
  textAt("+" + issue.pay + " Marks    +3 Cred", 163, 168, gold, 0, "center");
  textAt("Enter  ▸", 295, 168, paper, 0, "right");
  hit(10, 160, 80, 20, downloadIssue);
  hit(91, 160, 229, 20, back);
}
function downloadIssue() {
  const out = document.createElement("canvas"),
    k = 5;
  out.width = 320 * k;
  out.height = 161 * k;
  const a = out.getContext("2d");
  a.imageSmoothingEnabled = false;
  a.drawImage(canvas, 0, 0, 320, 161, 0, 0, out.width, out.height);
  const link = document.createElement("a");
  link.href = out.toDataURL();
  link.download = "Crowbar Quarterly - Issue " + menu.number + ".png";
  link.click();
}
