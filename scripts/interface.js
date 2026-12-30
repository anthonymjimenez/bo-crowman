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
    if (f && char === "•") char = "·";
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
  toast = null;
  menu = { index: 0, since: t, ...w };
  if (p) p.moving = false;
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

function talk(who, line, choices, pose = 0, after = null) {
  const done = after || (() => {});
  show({
    kind: "talk",
    line,
    who,
    pose,
    options: choices || [["Continue", done]],
    back: choices ? null : done
  });
  voice(who, line);
}
function notice(title, lines, back) {
  fx("paper");
  show({ kind: "notice", title, lines, back });
}
function title() {
  sound.scene = null;
  cleanView = false;
  p = null;
  m = null;
  aim = null;
  guards = [];
  go = null;
  toast = null;
  const start = () => newGame(false),
    fresh = () =>
      saved
        ? optionMenu(
            "Replace the current chapter?",
            [
              ["Keep my save", title],
              ["Start again", start]
            ],
            title
          )
        : start();
  show({
    kind: "title",
    options: [
      ...(saved ? [[saved.finished ? "Epilogue" : "Continue", resume]] : []),
      ["New game", fresh],
      ["First look • Ballroom", () => newGame(true)],
      ["How to play", help],
      ["Settings", settings],
      ["Credits", credits]
    ]
  });
}
function pause() {
  const ok = save();
  show({
    kind: "pause",
    title: p.preview ? "Preview • No saving" : ok ? "Game saved" : "Storage unavailable",
    back: () => {},
    options: [
      ["Resume", () => {}],
      ["Journal", journal],
      ["How to play", help],
      ["Settings", settings],
      ["Title screen", title]
    ]
  });
}
function help() {
  show({
    kind: "info",
    title: "Field guide",
    lines: [
      "Walk with arrows or WASD. E to talk or use an object.",
      "X follows the trail. G hides it. V hides the HUD.",
      "Space hops gaps. Hold Shift to run. C toggles sneak.",
      "L lights your torch. F throws a pebble. Q calls out.",
      "Find a star. P lifts the camera. Tab switches subjects.",
      "Z zooms. F flashes. Enter takes the shot. P lowers it.",
      "T or arrows line up a memory. Enter keeps both.",
      "Tab opens your journal. Esc pauses and saves."
    ],
    back: p ? () => {} : title
  });
}
function credits() {
  show({
    kind: "info",
    title: "Bo Crowman",
    lines: [
      "Crowbar Quarterly • Chapter One",
      "An Anthony Jimenez game",
      "Music • M on the title screen to listen",
      "Made for curious people with quiet feet.",
      "",
      "Bo Crowman v@@VERSION@@"
    ],
    back: title
  });
}
function journal() {
  const hint = objective()?.text || "The Nest";
  optionMenu("Field journal", [
    ["Next • " + hint, () => message(hint)],
    ["Map • " + rooms[m.id], () => show({ kind: "map", back: journal })],
    ["Photographs • " + p.photos.length, () => album(p.photos, journal), !p.photos.length],
    ["Crowbar Quarterly", () => archive(journal), !p.issues.length],
    [
      "Bo\'s notebook",
      () =>
        show({
          kind: "info",
          title: "This week",
          lines: [
            !p.day && !flag("camera")
              ? "Three parcels, then tea at Ma's."
              : flag("receipt")
                ? p.paid
                  ? "Rent paid"
                  : p.arrears + " Marks due in seven days"
                : "Rent • " + p.marks + " of 120 Marks by Sunday.",
            flag("union")
              ? "Kit has my print on the wall at the Union Rooms."
              : seen("hotel_01")
                ? "Mags lent me her camera. It pulls left."
                : "",
            p.day === 3 && flag("develop3") && !booked()
              ? "Take the skyline to Kit for the Sunday run."
              : "",
            flag("demo") && !flag("tea") ? script("journal.chief") : "",
            flag("request") && !flag("repair") && (!flag("returned") || seen("hooks"))
              ? seen("hooks")
                ? "Take Mrs Pell her print on Sunday."
                : "Mrs Pell • Coat hooks, staff side of the vat hall."
              : "",
            ...(flag("brief") && !dated()
              ? proof.map(
                  (k, i) =>
                    (seen(k) ? "★ " : "☆ ") +
                    ["Van at the Perch", "Sale letter • Office", "Site dates • Office desk"][i]
                )
              : []),
            dated() ? "Tomas • Tuesday. Hill Road • Sunday before light." : "",
            flag("roll") ? "Last March's film • Twelve frames" : "",
            p.order != null ? "Len • Four Marks on Thursday • " + script(crops[p.order][0]) : "",
            flag("afterSix")
              ? "After Six • Tomas in print. Mags next week."
              : p.choices.some((k) => k.startsWith("desk.c"))
                ? "Tomas and Mags • Sunday at seven"
                : flag("proofRead")
                  ? "Mags • Give her Tomas's proof."
                  : ""
          ].filter(Boolean),
          back: journal
        })
    ],
    [
      "Bag • " + p.snacks + " rice cakes, " + p.pebbles + " pebbles",
      () =>
        show({
          kind: "info",
          title: "Satchel",
          lines: [
            p.marks + " Marks • " + p.film + " frames",
            flag("camera") ? script("gear.camera") : "",
            p.snacks ? "Rice cake • " + script("con.snack") : "",
            p.pebbles ? "Pebbles • " + script("con.pebble") : "",
            flag("film") || flag("reward") ? "Film roll • " + script("con.film_roll") : "",
            flag("roll") ? "Last March • recovered roll" : "",
            ...Object.keys(p.items)
              .filter((id) => p.items[id] === "take")
              .map((id) => items[id].name),
            flag("socks") ? "Odd socks" : "",
            flag("glass") ? "Field glasses" : ""
          ]
            .filter(Boolean)
            .slice(0, 9),
          back: journal
        })
    ],
    ["Controls", help],
    ["Close", () => {}]
  ]);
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
    ["Character voices", "voices"],
    ["Stealth and focus assist", "assistance"],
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
function recordPlayer(leave = () => {}, index = 0, audition = null) {
  const toggle = () => {
    if (prefs.music) {
      prefs.lastMusic = prefs.music;
      prefs.music = 0;
    } else prefs.music = prefs.lastMusic || 50;
    write(prefKey, prefs);
    recordPlayer(leave, 4);
  };
  const status = !prefs.music
    ? "Needle lifted"
    : audition
      ? "Now playing • " + audition.name
      : "Enter • Listen to a record";
  const options = chapterRecords.map((name, i) => [
    "0" + (i + 1) + "    " + name,
    () => recordPlayer(leave, i, { name }),
    !prefs.music,
    status
  ]);
  options.push(
    [prefs.music ? "Lift needle" : "Drop needle", toggle, false, status],
    ["Back", leave, false, status]
  );
  show({
    kind: "options",
    title: "Chapter records",
    listening: true,
    options,
    index,
    audition,
    back: leave
  });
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
  const subtitle = "Crowman Tries to Cut It";
  const width = measure(subtitle, 1) + 20;
  const left = r(112 - width / 2);
  block(24, 55, 119, 14, ink);
  block(left + 2, 52, width, 15, black);
  block(left, 50, width, 15, ink);
  block(left, 50, 3, 15, pink);
  block(left + width - 3, 50, 3, 15, mint);
  textAt(subtitle, 112, 54, gold, 1, "center");
  textAt("v@@VERSION@@", 312, 167, paper, 0, "right", true);
  drawRecordPlayer(158, 156);
  block(194, 164, 11, 11, gold);
  textAt("M", 199, 166, ink, 0, "center");
  textAt("Record player", 209, 166, paper, 0, "left", true);
  hit(157, 155, 115, 24, () => recordPlayer(title));
  let x = 29,
    y = saved ? 70 : 82,
    w = 126,
    h = menu.options.length * 14 + 8;
  block(x + 6, y + 2, w, h, black);
  sheet(x, y, w, h);
  // Align the rules to the menu rows so none crosses the type.
  block(x + 1, y + 3, w - 2, h - 4, paper);
  menu.options.forEach((_, i) => {
    if (i) block(x + 4, y + 3 + i * 14, w - 8, 1, "#e8bb83");
    option(x + 4, y + 4 + i * 14, w - 8, 13, i, true);
  });
  textAt("↑↓  Select     Enter  Play", x + 1, y + h + 3, paper, 0, "left", true);
}
function bar(x, y, w, v, color) {
  block(x, y, w, 4, plum);
  block(x, y, r(clamp(v, 0, 1) * w), 4, color);
}
function encounterScreen() {
  const f = menu,
    shown = p.faces[f.guard.id] || flag("glass") || (f.guard.id === "dee" && flag("metDee"));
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

// Use the original cut paper at its native size for day cards. Smaller
// headlines get their own inked letters, never a shrunk photo of the type.
function cutout(s, x, y, h = 20, center = false) {
  const full = h >= 26,
    large = h >= 22;
  const pieces = Array.from(s.toUpperCase(), (c, i) => {
    const key = c + "_" + (1 + ((i * 3 + c.charCodeAt(0)) % 4));
    const im = images[key];
    const w =
      c === " " ? 5 : full && im ? im.width : (large ? 2 : 1) * measure(c, 1) + (large ? 5 : 6);
    return { c, key, im, w };
  });
  if (center) x -= r((pieces.reduce((v, a) => v + a.w - 1, 0) + 1) / 2);
  const stock = [paper, gold, ink, "#176164", cream, "#a52c4d", gold, ink];
  pieces.forEach(({ c, key, im, w }, i) => {
    if (c !== " ") {
      const top = y + [0, -1, 1, 0, -1, 0, 1][i % 7];
      if (full && im) sprite(key, x, top + r((h - im.height) / 2));
      else {
        const tone = stock[i % stock.length],
          dark = [ink, "#176164", "#a52c4d"].includes(tone);
        const factor = large ? 2 : 1,
          height = h - (i % 2);
        block(x + 1, top + 1, w, height, "#080717aa");
        block(x, top, w, height, tone);
        if ([0, 1, 4, 6].includes(i % 8)) block(x, top, w, 1, "#ad753e75");
        g.save();
        g.translate(
          x + Math.floor((w - measure(c, 1) * factor) / 2),
          top + Math.floor((height - 7 * factor) / 2)
        );
        g.scale(factor, factor);
        textAt(c, 0, 0, dark ? cream : ink, 1);
        g.restore();
      }
    }
    x += w - 1;
  });
}
function dayCard(w) {
  const day = !!w.title;
  if (street()) {
    sprite(
      p.day === 3 ? "street_sunday_empty" : "street_thursday_empty",
      -r(100 + Math.sin(t * 0.1) * 82),
      -16
    );
    part("train_7_el_with_train", r(330 - ((t * 140) % 1070)), -16, 0, 0, 704, 57);
    drizzle(74);
  }
  shade(day ? "#0b07278c" : "#09051bdb");
  if (day) {
    const top = 76;
    const heading =
      measure(w.line, 1) > 274 && w.line.includes(". ")
        ? w.line.split(". ").map((part, i) => (i ? part : part + "."))
        : [w.line];
    const weight = heading.every((s) => measure(s, 1) <= 274) ? 1 : 0;
    const width = Math.max(
      208,
      ...heading.map((s) => measure(s, weight) + 26),
      measure(w.sub) + 26
    );
    const left = r(160 - width / 2);
    block(left + 3, top + 3, width, 48, black);
    block(left, top, width, 48, ink);
    block(left + 4, top + 4, width - 8, 1, "#60516b");
    block(left + 4, top + 43, width - 8, 1, "#60516b");
    for (const side of [left + 4, left + width - 7])
      for (const dy of [10, 21, 32]) block(side, top + dy, 3, 5, "#645269");
    cutout(w.title, 160, 38, 31, true);
    const split = heading.length === 2;
    heading.forEach((s, i) => textAt(s, 160, split ? 85 + i * 11 : 90, cream, weight, "center"));
    textAt(w.sub, 160, split ? 108 : 105, gold, 0, "center");
  } else {
    if (w.line) center(w.line, w.sub ? 75 : 84, cream, measure(w.line, 1) < 296 ? 1 : 0);
    if (w.sub) center(w.sub, 94, gold);
  }
  block(130, 148, 63, 15, black);
  block(129, 147, 62, 14, mint);
  textAt("ENTER  ▸", 160, 151, ink, 1, "center");
}
function grid(w = 320, h = 180, deep = false) {
  block(0, 0, w, h, deep ? "#141028" : "#105459");
  for (let x = 0; x < w; x += 8) block(x, 0, 1, h, "#9af9cc1c");
  for (let y = 0; y < h; y += 8) block(0, y, w, 1, "#9af9cc1c");
}
function center(str, y, c = paper, f = 0) {
  textAt(str, 160, y, c, f, "center", true);
}
function strip(str, y = 164, c = mint) {
  const w = measure(str) + 18,
    x = r(160 - w / 2);
  block(x - 2, y - 1, w + 4, 15, black);
  block(x, y, w, 13, "#164840");
  edge(x + 1, y + 1, w - 2, 11, c);
  center(str, y + 3, cream);
}
function footer(str, fn) {
  block(0, 162, 320, 18, ink);
  center(str, 167, paper);
  if (fn) hit(0, 162, 320, 18, fn);
}
function heading(s) {
  cutout(s, 160, 7, 19, true);
}
function shade(alpha = "#09051baa") {
  block(0, 0, W, H, alpha);
}
function talkScreen() {
  const w = menu,
    choice = w.options.length > 1,
    y = (choice ? 92 : 132) + (prefs.flashSafe ? 0 : r(Math.max(0, 3 - elapsedScene() * 24)));
  if (w.id?.startsWith("pawn.")) shopGlass(w.id);
  const name = names[w.who] || w.who;
  const art = w.who === "surveyor" ? "nightwatch" : images["portrait_" + w.who] ? w.who : "bo";
  const blink = (elapsedScene() + 0.83) % 3.1;
  const frame =
    !prefs.flashSafe && ["bo", "mags"].includes(art) && !w.pose && blink < 0.11
      ? 3
      : Math.min(4, w.pose);
  port(art, 10, y - 4 - (choice ? 4 : 0), frame);
  sprite(choice ? "sheet_choice" : "sheet_talk", 63, y);
  block(67, y - 6, measure(name, 1) + 12, 11, ink);
  textAt(name, 72, y - 4, gold, 1);
  wrap(w.line, 72, y + 9, 231, ink, 9);
  if (choice) w.options.forEach((a, i) => option(69, y + 39 + i * 13, 237, 12, i, true));
  else {
    textAt("▸", 303, y + 29, "#884457");
    hit(0, 0, 320, 180, () => activate());
  }
}
function optionScreen() {
  const w = menu;
  shade();
  const start = clamp(w.index - 5, 0, Math.max(0, w.options.length - 9)),
    shown = w.options.slice(start, start + 9);
  const h = shown.length * 14 + 23,
    y = r(90 - h / 2);
  sheet(37, y, 246, h);
  tag(w.title, 160, y - 5, gold);
  shown.forEach((_, i) => option(43, y + 13 + i * 14, 234, 13, start + i, true));
  if (w.listening) strip(w.options[0][3]);
  if (w.back) {
    tag("Esc", 297, 8);
    hit(278, 0, 42, 30, back);
  }
}
let cleanView = false;
function hud() {
  if (!p || go || cleanView) return;
  const q = nearby()[0],
    a = flag("camera") && candidates()[0],
    goal = focus?.text;
  const photoReady =
    a &&
    !p.hidden &&
    (!q || (goal?.startsWith("P •") && dist(focus, a) < 3)) &&
    (seen("hotel_01") || a.id === "hotel_01");
  const action = p.hidden
    ? "Leave cover"
    : photoReady
      ? caption[a.id]
      : q
        ? label(q)
        : goal?.replace(/^P • /, "");
  const tip = toast?.end > t ? toast.text : null;
  // One tab for the interaction, plus a walking shortcut when the goal is elsewhere.
  if (action) {
    const key = photoReady ? "P" : q || p.hidden ? "E" : "X",
      color = key === "X" ? gold : mint;
    const canWalk =
      key !== "X" && !p.hidden && goal && route.length > 3 && dist(focus, photoReady ? a : q) > 2.5;
    const width = measure(action) + 28 + (canWalk ? 23 : 0),
      x = r((320 - width) / 2);
    block(x - 1, 161, width + 2, 16, "#09041de6");
    block(x + 2, 163, 14, 11, color);
    textAt(key, x + 9, 165, ink, 0, "center");
    textAt(action, x + 20, 165, cream);
    hit(x - 5, 157, width + 10 - (canWalk ? 23 : 0), 23, () =>
      photoReady ? raiseCamera() : q || p.hidden ? interact() : follow()
    );
    if (canWalk) {
      block(x + width - 21, 163, 1, 11, "#695778");
      textAt("X", x + width - 10, 165, gold, 0, "center");
      hit(x + width - 21, 157, 31, 23, follow);
    }
  }
  if (tip && tip !== action) tag(tip, 160, action ? 146 : 162, gold);
  else if (goal && (q || photoReady) && route.length > 3 && goal !== action && measure(goal) < 295)
    tag(goal, 160, 146, lav);
  const funds = p.day && m.spot === "hubs";
  const counter = funds
    ? flag("receipt")
      ? p.paid
        ? "RENT PAID"
        : p.arrears + " DUE • 7 DAYS"
      : "RENT  " + p.marks + " / 120"
    : flag("camera")
      ? p.film
        ? "FILM  " + p.film
        : "RESERVE"
      : "THU  " + p.marks + " M";
  const wid = measure(counter) + 11;
  block(315 - wid, 5, wid, 12, "#100825db");
  block(315 - wid, 5, 2, 12, funds ? pink : gold);
  textAt(counter, 311, 8, paper, 0, "right");
  if (inSpot() && !p.preview && flag("camera")) {
    const cash = p.marks + "/120 M";
    block(310 - measure(cash), 18, measure(cash) + 5, 11, "#100825db");
    textAt(cash, 311, 19, gold, 0, "right");
  }
  if (
    p.sneak ||
    p.stamina < 90 ||
    p.nerve < 95 ||
    guards.some((a) => !a.dismissed && !a.sleeping && (a.alert > 0 || dist(a, p) < 9))
  ) {
    block(5, 5, 84, 19, "#100825e8");
    textAt(p.sneak && !p.sprint ? "QUIET" : "NERVE", 9, 7, p.sneak ? mint : paper);
    bar(43, 9, 41, p.nerve / 100, mint);
    textAt("WINGS", 9, 15, cream);
    bar(43, 17, 41, p.stamina / TUNE("stamina.max"), gold);
  }
  if (inSpot() || isHome()) hit(0, 0, 85, 25, pause);
  if (trainPassing() && (street() || m.spot === "tannery"))
    tag("Train • " + Math.ceil(52 - p.train), 160, 6, blue);
  if (debug) tag(position(p).join(","), 160, 24);
}
function viewfinder() {
  const a = aim;
  if (a.match) return matchView();
  const first = a.id === "hotel_01",
    pic = selectedPic(a);
  block(0, 0, 320, 180, black);
  drawPrint({ ...a, pic, step: entranceStep(a) }, 0, 0, 320, 180);
  if (first) {
    for (let i = 0; i < 36; i++)
      block(85 + ((i * 37) % 100), (i * 23 + t * 76) % 157, 1, 2 + (i % 3), "#b8deff83");
    if (a.timer < 0.23)
      shade(
        "#07051b" +
          Math.max(0, r(240 - a.timer * 1000))
            .toString(16)
            .padStart(2, "0")
      );
    if (!prefs.flashSafe && a.timer >= 3 && a.timer < 3.16) shade("#e6f4ff60");
    if (a.timer < 5) {
      hit(0, 0, 320, 180, shoot);
      return;
    }
  }
  corners(10, 9, 300, 141);
  if (!first) {
    if (images[a.id + "_x3"] && !["hotel_06", "tannery_06"].includes(a.id)) {
      tag("Z ×" + a.zoom, 31, 12);
      hit(0, 0, 58, 30, () => cycleZoom());
    }
    tag(a.flash ? "Flash" : "F • Off", 285, 12, a.flash ? gold : paper);
    hit(262, 0, 58, 30, () => {
      a.flash = !a.flash;
    });
  }
  const labels = ["Frame", "Size", "Light", "Someone"];
  const on = [
    Math.abs(a.dx) < 10 && Math.abs(a.dy) < 6,
    a.zoom === 2 || pic === a.id || first,
    light(p) !== "dark" || a.flash || first,
    people.includes(a.id) ||
      pic === "hotel_01_mags" ||
      entranceStep(a) != null ||
      ["hotel_07", "hotel_12", "tannery_06", "tannery_04", "tannery_09"].includes(a.id)
  ];
  block(0, 150, 320, 30, ink);
  labels.forEach((s, i) => {
    const x = 10 + i * 76,
      tone = on[i] ? gold : "#342949";
    block(x, 151, 72, 12, tone);
    if (on[i]) block(x + 4, 155, 4, 4, ink);
    else edge(x + 4, 155, 4, 4, lav);
    textAt(s, x + 40, 154, on[i] ? ink : cream, 0, "center");
  });
  if (first && a.timer >= 5 && a.timer < 8) {
    textAt("Mags", 11, 168, gold, 1);
    textAt(script("pro.03.teach"), 53, 168, cream);
  } else {
    textAt(caption[a.id], 11, 168, cream, 1);
    block(218, 166, 43, 12, mint);
    textAt("Enter", 240, 169, ink, 1, "center");
    textAt("Shoot", 288, 169, cream, 1, "center");
  }
  hit(0, 0, 320, 180, shoot);
}
function corners(x, y, w, h) {
  for (const i of [0, 1])
    for (const j of [0, 1]) {
      block(x + (w - 13) * i, y + (h - 1) * j, 13, 1, cream);
      block(x + (w - 1) * i, y + (h - 13) * j, 1, 13, cream);
    }
}
function matchView() {
  const a = aim,
    [now, then, hint] = matches[a.id];
  const skyline = a.id === "frame12";
  const city = skyline ? photo("ashcombe_13") : null;
  if (skyline) drawPrint(city, 0, 0, W, H);
  else sprite(now, 0, 0);
  g.save();
  g.globalAlpha = a.locked ? 1 : 0.52;
  if (skyline) drawPrint({ ...city, pic: marchView(city) }, a.dx, a.dy, W, H);
  else sprite(then, a.dx, a.dy);
  g.restore();
  if (!a.locked) {
    corners(13 + a.dx, 14 + a.dy, 294, 133);
    const ref =
      a.id === "hotel_01"
        ? "photo_opening_night"
        : a.id === "tannery_01"
          ? "photo_halvorsen"
          : "ashcombe_14";
    block(5, 103, 78, 55, ink);
    block(6, 104, 76, 53, paper);
    sprite(ref, 8, 106, 72, 48);
    sprite("tape_mint", 29, 101, 27, 7);

    const x = 160 + a.dx,
      y = 87 + a.dy;
    edge(154, 81, 13, 13, mint);
    block(x - 4, y, 9, 1, paper);
    block(x, y - 4, 1, 9, paper);
    tag(hint, 160, 7);
    footer("Arrows to align   •   T to steady the picture", steady);
    hit(0, 0, 320, 161, () => moveAim(mouse.x - 160, mouse.y - 87));
  } else {
    strip(skyline ? "12 • Last March    Enter • Compare" : "In focus   Enter • Keep both");
    hit(0, 0, 320, 180, finishMatch);
  }
}
function steady() {
  if (aim?.match) moveAim(-aim.dx, -aim.dy);
}

function photoGrid(w) {
  grid(320, 180, w.kind === "contact");
  const desk = w.kind === "desk";
  cutout(desk ? "ISSUE " + w.n : "CONTACT", 9, 5, 17);
  const all = desk
    ? w.roll
    : w.roll.concat(
        (p.day === 1 ? hotelList : [])
          .filter((id) => !seen(id))
          .map((id) => ({ missing: true, id }))
      );
  const start = desk ? 12 * Math.floor(w.index / 12) : 0,
    items = all.slice(start, start + (desk ? 12 : 16));
  items.forEach((a, i) => {
    const x = 9 + (i % 4) * 77,
      y = 24 + Math.floor(i / 4) * (desk ? 41 : 34),
      idx = i + start,
      selected = w.selection?.indexOf(a.id) ?? -1;
    if (desk && idx === w.index) block(x - 2, y - 2, 70, 42, gold);
    if (a.missing) {
      sprite("snapshot_blank", x, y, 66, 31);
      const words = caption[a.id].split(" ");
      const lines = [""];
      for (const word of words) {
        const next = (lines.at(-1) + " " + word).trim();
        if (measure(next) > 60 && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = next;
      }
      lines.forEach((line, j) =>
        textAt(line, x + 33, y + 12 - (lines.length - 1) * 5 + j * 10, "#d3cbea", 0, "center")
      );
      return;
    }
    drawPrint(a, x, y, 66, desk ? 38 : 31);
    if (selected >= 0) {
      block(x + 1, y + 1, 10, 10, pink);
      textAt(selected + 1, x + 6, y + 3, ink, 0, "center");
    }
    if (desk) hit(x, y, 66, 38, () => activate(idx), idx);
  });
  const status = desk
    ? w.n
      ? (w.n === 2 ? "Skyline pair" : "3 clues") + "  •  " + w.selection.length + "/6"
      : "Pick three • " + w.selection.length + "/3"
    : "Developed • " + w.roll.length + " prints";
  block(314 - measure(status), 6, measure(status) + 5, 12, ink);
  textAt(status, 311, 9, paper, 0, "right");
  if (desk) {
    const pic = w.roll[w.index];
    const msg =
      toast?.end > t
        ? toast.text
        : pic
          ? caption[pic.id] + (anchors(w.n).includes(pic.id) ? " • Required" : " • Enter selects")
          : "";
    block(0, 148, 320, 14, ink);
    textAt(msg, 9, 152, mint, measure(msg, 1) < 227 ? 1 : 0);
    if (w.selection.length >= 3) {
      tag("P • Cover", 282, 150, gold);
      hit(242, 150, 78, 30, finishDesk);
    }
    footer("← →  Browse   •   Enter  Pin   •   Esc  Back", back);
  } else
    footer(
      p.day === 1
        ? "Blank frames are what I left behind.   ▸"
        : p.day === 2
          ? "Keep the van, the sale letter and the dates.   ▸"
          : "Two rolls • Last March and last night.   ▸",
      back
    );
}
function bigPrint(w) {
  const a = w.roll[w.index];
  if (w.full) {
    drawPrint(a, 0, 0, 320, 180, w.then);
    if (a.id === "tannery_06") {
      shade("#09051791");
      siteNotice();
    }
    block(0, 164, 320, 16, ink);
    textAt(caption[a.id], 9, 168, cream, 1);
    textAt("← →  Browse    Z • Back", 310, 169, mint, 0, "right");
    hit(0, 0, 320, 180, () => {
      w.full = false;
    });
    return;
  }
  grid();
  const picking = w.kind === "cover";
  if (!picking && !w.pick) {
    tag("Z • Enlarge", 35, 3, mint);
    hit(0, 0, 72, 16, () => {
      w.full = true;
    });
  }
  const x = 48,
    y = 19;
  block(x + 3, y + 4, 224, 138, black);
  block(x, y, 224, 136, paper);
  drawPrint(a, x + 5, y + 5, 214, 118, w.then);
  sprite("tape_pink", 66, 16);
  sprite("tape_mint", 224, 15);

  const forecast = picking ? quoteIssue(p.issues.length, w.selection, a.id) : null;
  const info = forecast
    ? forecast.readers + "  +" + forecast.earnings + " M"
    : a.private
      ? "By Mags"
      : a.personal
        ? "Private"
        : p.issues.some((issue) => issue.page.includes(a.id))
          ? "In print"
          : "Archive";
  // A clean paper margin for the caption and photo credit.
  block(x, 142, 224, 15, paper);
  const weight = measure(caption[a.id], 1) + measure(info) < 198 ? 1 : 0;
  textAt(caption[a.id], x + 7, 146, ink, weight);
  textAt(info, x + 217, 146, "#6b2746", 0, "right");
  tag(
    (picking
      ? (p.day === 3 ? "Byline • " : "Cover • ") + (p.marks + forecast.earnings) + "/120 Marks"
      : w.pick
        ? "Hang a print"
        : w.then && a.then
          ? a.id === "frame12"
            ? "NOW"
            : "THEN"
          : "PRINTS") +
      " • " +
      (w.index + 1) +
      "/" +
      w.roll.length,
    160,
    3,
    gold
  );
  textAt("←", 23, 81, paper, 0, "center");
  textAt("→", 295, 81, paper, 0, "center");
  hit(0, 0, 48, 160, () => shiftIndex(-1));
  hit(272, 0, 48, 160, () => shiftIndex(1));
  if (a.private && !w.pick && !picking) {
    block(0, 162, 320, 18, ink);
    textAt("P • Save PNG", 11, 167, mint);
    textAt("← →   Browse    Esc • Back", 309, 167, paper, 0, "right");
    hit(0, 162, 110, 18, downloadPortrait);
    hit(208, 162, 112, 18, back);
  } else
    footer(
      picking
        ? p.day === 3
          ? "Enter • Check the proof    Esc • Edit"
          : "Enter • Print this cover    Esc • Edit"
        : w.pick
          ? "Enter • Pin this one"
          : a.then
            ? "T • Then and now    Esc • Back"
            : "← →   Browse    Esc • Back",
      picking || w.pick ? () => activate() : back
    );
  hit(48, 15, 224, 142, () => activate());
}
function lensScreen(w) {
  drawPrint(w.a, 0, 0, 320, 180);
  const [x, y, name] = clueCentre(w.a, w.clue);
  shade("#09051655");
  const lx = w.lx,
    ly = w.ly;
  g.save();
  g.beginPath();
  g.arc(lx, ly, 40, 0, PI * 2);
  g.clip();
  drawPrint(w.a, -lx, -ly, 640, 360);
  if (w.clue === "lights")
    for (const d of [-14, 14]) {
      const xx = 2 * x - lx + d,
        yy = 2 * y - ly;
      glow(xx, yy, 13, gold, 0.72);
      oval(xx, yy, 4, 3, paper);
    }
  if (w.clue === "plan") sprite("site_dates", 2 * x - lx - 32, 2 * y - ly - 18, 64, 38);
  g.restore();
  g.strokeStyle = w.found ? mint : gold;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(lx, ly, 40, 0, PI * 2);
  g.stroke();
  g.lineWidth = 1;
  if (!w.found) edge(x - 6, y - 6, 12, 12, gold);
  footer(w.found ? "Enter • Look closer" : "Move the lens   •   " + name, magnify);
  hit(0, 0, 320, 162, () => {
    locate(mouse.x, mouse.y);
    if (w.found) magnify();
  });
}
// The thumbnails are read at 1x. Draw the type on whole pixels so the
// byline and advert remain legible when the player compares the two proofs.
function smallCover(issue, x, y, w) {
  // Print the spine, title and caption directly at the final size, even for
  // the copy Ma holds up. Only the photograph is resampled.
  const h = r((w * 200) / 144),
    cx = x + (w >> 1),
    compact = w < 100;
  const c = issue.n ? mint : pink,
    head = compact ? 45 : 51,
    bottom = compact ? 34 : 38;
  block(x + 2, y + 3, w, h, black);
  block(x, y, w, h, paper);
  block(x + 3, y + 3, w - 6, 12, ink);
  textAt(compact ? "CQ" : "MARROWGATE", x + 6, y + 6, c);
  textAt("NO. 0" + issue.n, x + w - 6, y + 6, cream, 0, "right");
  cutout("CROWBAR", cx, y + 18, compact ? 15 : 18, true);
  textAt(compact ? "QUARTERLY" : "Q U A R T E R L Y", cx, y + head - 10, ink, 0, "center");
  const a = photo(issue.cover);
  block(x + 3, y + head, w - 6, h - bottom - head, ink);
  drawPrint(a, x + 5, y + head + 2, w - 10, h - bottom - head - 4);
  const captionText = caption[a.id];
  textAt(
    captionText,
    cx,
    y + h - bottom + 3,
    ink,
    measure(captionText, 1) <= w - 8 ? 1 : 0,
    "center"
  );
  block(x + 3, y + h - 23, w - 6, 20, issue.ad ? "#892844" : ink);
  const topic = ["GILDED PERCH", "TUESDAY", "ASHCOMBE"][issue.n];
  textAt(issue.ad ? "BELL'S STUDIO" : topic, cx, y + h - 21, issue.ad ? cream : c, 0, "center");
  textAt(
    issue.ad ? (compact ? "414-206" : "Weddings • 414-206") : "By Bo Crowman",
    cx,
    y + h - 12,
    paper,
    0,
    "center"
  );
}
function printedCover(issue, x, y, width) {
  if (width >= 84 && width < 144) return smallCover(issue, x, y, width);
  g.save();
  g.translate(x, y);
  g.scale(width / 144, width / 144);
  const c = issue.n ? mint : pink;
  block(2, 3, 144, 200, black);
  block(0, 0, 144, 200, paper);
  for (let i = 0; i < 400; i++) block((i * 97) % 144, (i * i * 17) % 200, 1, 1, "#59363812");
  block(4, 4, 136, 19, ink);
  textAt("MARROWGATE", 8, 10, c);
  textAt("NO. 0" + issue.n, 135, 10, paper, 0, "right");
  cutout("CROWBAR", 72, 27, 24, true);
  textAt("Q U A R T E R L Y", 72, 55, ink, 1, "center");
  const a = photo(issue.cover);
  block(4, 69, 136, 82, ink);
  drawPrint(a, 6, 71, 132, 78);
  sprite("tape_mint", 9, 65);
  sprite("tape_pink", 110, 146);
  textAt(caption[a.id], 72, 157, ink, 1, "center");
  block(5, 171, 134, 24, ink);
  textAt(
    ["THE GILDED PERCH", "TUESDAY • BEFORE LIGHT", "ASHCOMBE"][issue.n],
    72,
    174,
    c,
    0,
    "center"
  );
  if (issue.ad) {
    block(4, 170, 136, 25, "#892844");
    textAt("BELL'S STUDIO", 72, 173, cream, 1, "center");
    textAt("WEDDINGS   •   414-206", 72, 185, paper, 0, "center");
  } else textAt("Photographs by Bo Crowman", 72, 184, paper, 0, "center");
  g.restore();
}
function spreadScreen(w) {
  const issue = w.issue;
  grid();
  if (w.kind === "wall" || w.index === 0) {
    printedCover(issue, 22, 7, 107);
    sprite("tape_yellow", 66, 4);
    sprite("sheet_tall", 151, 9);
    sprite("tape_pink", 204, 5);
    if (w.kind === "wall") {
      textAt(
        w.heading || (flag("answer") && issue.n === 0 ? "In pencil" : "On the wall"),
        165,
        25,
        ink,
        1
      );
      wrap(w.line, 165, 53, 124, ink, 12);
      sprite("stamp_you_were_there", 185, 117);
    } else {
      textAt(["ISSUE ZERO", "ISSUE ONE", "ISSUE TWO"][issue.n], 165, 26, ink, 1);
      let y = 48;
      for (const id of issue.page) {
        textAt(caption[id], 165, y, ink);
        y += 11;
      }
      if (issue.paper) {
        textAt("Club  +" + issue.sales + "   Paper  -" + issue.paper, 165, 116, ink);
        textAt(
          issue.ad ? "Bell's advert  +" + issue.sponsor : "By Bo Crowman",
          165,
          126,
          "#792146"
        );
        textAt("Net  +" + issue.earnings + " Marks", 165, 136, "#154d42");
      } else {
        textAt("Sales  +" + (issue.earnings - (issue.ad ? 15 : 0)) + " Marks", 165, 119, "#a9254c");
        if (issue.ad) textAt("Bell's advert  +15", 165, 130, "#a9254c");
      }
    }
  } else if (w.index === 1) {
    const n = issue.page.length;
    issue.page.forEach((id, i) => {
      const x = 18 + (i % 3) * 98,
        y = n > 3 ? 11 + Math.floor(i / 3) * 73 : 44;
      sprite("snapshot", x, y, 91, 70);
      drawPrint(photo(id), x + 5, y + 5, 78, 44);
      textAt(caption[id], x + 44, y + 54, ink, measure(caption[id], 1) <= 81 ? 1 : 0, "center");
      sprite(i % 2 ? "tape_pink" : "tape_yellow", x + 35, y - 3);
    });
  } else {
    const a = photo(["hotel_01", "tannery_01", "ashcombe_13"][issue.n]);
    heading("THEN AND NOW");
    block(6, 36, 308, 115, paper);
    drawPrint(a, 10, 40, 149, 84, true);
    drawPrint(a, 161, 40, 145, 84);
    textAt(
      ["Opening night • 1931", "Halvorsen & Daughters", "Last March • Frame 12"][issue.n],
      18,
      133,
      ink
    );
    textAt(
      ["Thursday • Last night", "Saturday • Dye floor", "Sunday • Before light"][issue.n],
      169,
      133,
      ink
    );
  }
  if (w.kind === "wall") footer("Enter • Continue", back);
  else {
    footer("P  Save PNG      ← →  Pages      Esc  Done");
    hit(0, 162, 115, 18, downloadIssue);
    hit(116, 162, 96, 18, () => shiftIndex(1));
    hit(215, 162, 105, 18, back);
    hit(0, 0, 320, 161, () => shiftIndex(1));
  }
}
function downloadPortrait() {
  const a = menu.roll[menu.index];
  if (!a?.private || menu.pick) return;
  const link = document.createElement("a");
  link.href = painted(1280, 720, () => drawPrint(a, 0, 0, 1280, 720)).toDataURL();
  link.download = "Thursday - Photo by Mags.png";
  link.click();
}
function downloadIssue() {
  const out = document.createElement("canvas");
  out.width = 1152;
  out.height = 1600;
  const previous = g;
  g = out.getContext("2d");
  g.imageSmoothingEnabled = false;
  try {
    g.scale(4, 4);
    grid(288, 400);
    const issue = menu.issue;
    printedCover(issue, 72, 8, 144);
    sprite("tape_yellow", 124, 3, 40, 12);
    const a = photo(["hotel_01", "tannery_01", "ashcombe_13"][issue.n]);
    block(6, 216, 276, 76, paper);
    drawPrint(a, 8, 218, 135, 72, true);
    drawPrint(a, 145, 218, 135, 72);
    tag("THEN", 31, 273);
    tag("NOW", 258, 273);
    issue.page.forEach((id, i) => {
      let x = 8 + (i % 3) * 92,
        y = 300 + Math.floor(i / 3) * 49;
      block(x, y, 88, 47, paper);
      drawPrint(photo(id), x + 2, y + 2, 84, 34);
      textAt(caption[id], x + 44, y + 38, ink, measure(caption[id], 1) <= 82 ? 1 : 0, "center");
    });
    if (issue.page.length <= 3) {
      cutout("ROOKERY ROW", 144, 358, 16, true);
      textAt("CROWBAR QUARTERLY   •   PRINTED UPSTAIRS AT MA'S", 144, 382, paper, 0, "center");
    }
  } finally {
    g = previous;
  }
  const link = document.createElement("a");
  link.href = out.toDataURL();
  link.download = "Crowbar Quarterly - Issue " + menu.issue.n + ".png";
  link.click();
}
function render() {
  buttons = [];
  g = ctx;
  const w = menu;
  if (aim && !w) return viewfinder();
  if (w?.kind === "memory") return drawMemory(w);
  if (p) drawWorld();
  else sprite("social_320x180", 0, 0);
  if (p && t - p.flash < 0.15 && !prefs.flashSafe) shade("#fff4db66");
  if (!w) {
    if (p) hud();
    return;
  }
  switch (w.kind) {
    case "title":
      return menuTitle();
    case "signal":
      return drawSignal(w);
    case "passing":
      return drawPassing(w);
    case "column":
      return drawColumn(w);
    case "order":
      return drawOrder(w);
    case "imprint":
      return drawImprint(w);
    case "thought":
      return drawThought(w);
    case "hill":
      return drawHillCard();
    case "dissolve":
      return skylineReveal();
    case "moment":
      return momentScreen(w);
    case "talk":
      return talkScreen();
    case "map":
      return mapScreen();
    case "encounter":
      return encounterScreen();
    case "options":
    case "pause":
      return optionScreen();
    case "chapter":
      return dayCard(w);
    case "still": {
      const im = images[w.pic];
      if (w.pic === "site_dates") {
        grid(320, 180, true);
        siteNotice();
      } else if (im.width < 300) {
        grid(320, 180, true);
        sprite(w.pic, 160 - im.width / 2, 75 - im.height / 2);
        sprite("tape_yellow", 146, 72 - im.height / 2);
      } else if (im.width > 320) sprite(w.pic, -244, -20);
      else sprite(w.pic, 0, 0);
      if (measure(w.line) > 300) {
        block(0, 152, 320, 28, ink);
        wrap(w.line, 9, 157, 302, cream, 10);
      } else footer(w.line + "  ▸");
      break;
    }
    case "notice": {
      shade();
      sprite("sterling_holt_sheet", 65, 31);
      block(65, 31, 188, 12, ink);
      textAt(w.title, 72, 33, paper, 1);
      w.lines.forEach((s, i) => textAt(s, 78, 55 + i * 17, ink));
      strip("Enter • Continue");
      break;
    }
    case "info":
      grid(320, 180, true);
      sheet(14, 20, 292, 138);
      tag(w.title, 160, 14, gold);
      {
        let y = 36;
        for (const s of w.lines) y = wrap(s, 23, y, 275, ink, 10) + 3;
      }
      footer("Enter • Back");
      break;
    case "object":
    case "bedroom": {
      grid(320, 180, true);
      if (w.pic) sprite(w.pic, 13, 12);
      else {
        const im = images[w.icon] ? w.icon : "icon_field_journal";
        sprite("sheet_note", 13, 50);
        sprite(im, 47, 62, 48, 48);
      }
      tag(w.title, 227, 28, gold);
      if (w.line) wrap(w.line, 154, 48, 150, paper, 10);
      w.options.forEach((a, i) => option(154, 102 + i * 20, 152, 17, i));
      return;
    }
    case "contact":
    case "desk":
      return photoGrid(w);
    case "album":
    case "cover":
      return bigPrint(w);
    case "lens":
      return lensScreen(w);
    case "spread":
    case "wall":
      return spreadScreen(w);
  }
  hit(0, 0, 320, 180, back);
}

// Rookery Row is one straight pavement. Show the shops as landmarks
// even on days when Bo doesn't have business there.
function streetKey(X, Y) {
  const baseline = Y(15);
  const blocks = [
    ["pell", "Pell", 28, 1],
    ["ma", "Ma's", 25, 0],
    ["home", "Nest", 16, 1],
    ["pip", "Lint Trap", 31, 0],
    ["pawn", "Pawn", 23, 1],
    ["union", "Union", 16, 0],
    ["stall", "Stall", 13, 1]
  ];
  for (const [i, [id, name, w, high]] of blocks.entries()) {
    const at = place(id),
      cx = X(at.x + 0.5),
      x = cx - Math.floor(w / 2),
      roof = baseline - 22 - ((i * 13) % 15);
    const target = at.x === focus?.x && at.y === focus?.y;
    const color = target ? gold : high ? cream : mint;
    block(x, roof, w, baseline - roof, "#423659");
    block(x, roof, w, 2, "#786996");
    block(x + 2, roof - 3, 4, 3, "#56486d");
    for (let win = x + 2; win < x + w - 4; win += 6) {
      block(win, roof + 5, 3, 5, (i + win) % 4 === 0 ? "#c8a164" : "#211b32");
    }
    block(x + 1, baseline - 11, w - 2, 2, target ? gold : "#8c7da2");
    block(cx - 2, baseline - 8, 5, 8, ink);
    const y = high ? 33 : 49;
    block(cx, y + 9, 1, roof - y - 10, "#9383ad");
    block(cx - 1, roof - 2, 3, 2, color);
    const shift = { pawn: -6, union: -2, stall: 6 }[id] || 0;
    textAt(name, cx + shift, y, color, 1, "center");
  }
}
// The tannery trip starts on Saturday, before the next issue is laid out.
function calendarDay() {
  return ["Thursday", "Friday", "Saturday", "Sunday"][p.day === 1 && flag("saturday") ? 2 : p.day];
}
function mapScreen() {
  grid(320, 180, true);
  // Draw each boundary once at a whole pixel. No overlapping fractional tiles.
  const [cols, rows] = m.size_tiles,
    k = Math.min(7, 294 / cols, 105 / rows);
  const left = r(160 - (cols * k) / 2),
    top = r(77 - (rows * k) / 2);
  const X = (i) => left + r(i * k),
    Y = (j) => top + r(j * k);
  block(0, 0, 320, 20, ink);
  block(9, 6, 3, 8, gold);
  textAt(rooms[m.id], 17, 6, cream, 1);
  textAt(calendarDay(), 310, 6, mint, 1, "right");
  block(left - 3, top - 3, r(cols * k) + 6, r(rows * k) + 6, black);
  edge(left - 3, top - 3, r(cols * k) + 6, r(rows * k) + 6, "#716683");
  block(left, top, r(cols * k), r(rows * k), "#251d38");
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (!free(i, j)) continue;
      block(X(i), Y(j), X(i + 1) - X(i), Y(j + 1) - Y(j), "#65587d");
      if (!j || !free(i, j - 1)) block(X(i), Y(j), X(i + 1) - X(i), 1, "#8e80a5");
    }
  if (street()) streetKey(X, Y);
  function mark(kind, x, y) {
    if (kind === "Route") return block(x - 1, y - 1, 2, 2, gold);
    block(x - 3, y - 3, 7, 7, black);
    switch (kind) {
      case "Bo":
        block(x - 1, y - 2, 3, 5, cream);
        block(x - 2, y - 1, 5, 3, cream);
        break;
      case "Place":
        block(x - 2, y - 2, 5, 5, mint);
        break;
      case "Photo":
        edge(x - 2, y - 2, 5, 5, gold);
        break;
      case "Guard":
        for (let i = 0; i < 3; i++) block(x - i, y + i * 2 - 2, 1 + 2 * i, i === 2 ? 1 : 2, red);
        break;
    }
  }
  const pin = (o, kind) => mark(kind, X(o.x + 0.5), Y(o.y + 0.5));
  for (const q of route) pin(q, "Route");
  for (const q of interactive()) if (["exit", "story", "npc"].includes(q.kind)) pin(q, "Place");
  for (const q of scenes()) if (!seen(q.id)) pin(q, "Photo");
  for (const q of guards) if (!q.dismissed) pin(q, "Guard");
  pin(p, "Bo");
  block(0, 136, 320, 44, ink);
  block(0, 136, 320, 1, "#685b80");
  const legend = ["Bo", "Route", "Place", "Photo", "Guard"];
  let start = 21;
  for (const item of legend) {
    mark(item, start, 145);
    textAt(item, start + 7, 142, cream, 1);
    start += item === "Bo" ? 47 : 61;
  }
  block(9, 154, 302, 1, "#453853");
  if (focus?.text) {
    const objective = focus.text.replace(/ →$/, "");
    const bold = measure(objective, 1) <= 228 && !/[←→↑↓]/.test(objective);
    textAt(objective, 10, 163, gold, bold ? 1 : 0);
  }
  textAt("Enter • Back", 310, 163, cream, 0, "right");
  hit(0, 0, 320, 180, back);
}
