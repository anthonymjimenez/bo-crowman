function candidates() {
  let available = [];
  for (const src of m.markers.filter((o) => o.kind === "subject")) {
    if (src.id === van && !flag("demo")) continue;
    const o = { ...src, ...subjects[src.id] };
    if (o.id === "hotel.sub.07") Object.assign(o, companion || {});
    if (o.id === "hotel.sub.08" && (!p.sneak || dist(p, point(18, 24)) > 1.5)) continue;
    if (o.id === "tannery.sub.10" && (p.x < 13 || p.y < 19 || p.x > 22)) continue;
    if (o.id === "tannery.sub.06" && !guards[0]?.sleeping) continue;
    if (o.id === "tannery.sub.06") o.y = 25;
    if (o.id === "tannery.sub.09") o.y = 1.5;
    if (o.id === "rookery_row.sub.02") o.y = 14;
    if (o.id === "nest.sub.02") {
      o.x = 24;
      o.y = 4;
    }
    if (o.id === "tannery.sub.01" && p.y > 18) continue;
    if (
      (dist(p, o) <= cfg.focus &&
        clearLine(p, {
          x: mix(p.x, o.x, Math.max(0, 1 - 1.1 / dist(p, o))),
          y: mix(p.y, o.y, Math.max(0, 1 - 1.1 / dist(p, o)))
        })) ||
      (o.frm && dist(p, point(...o.frm)) < 1.65) ||
      (o.id === "tannery.sub.01" && p.y < 15 && dist(p, o) < 7)
    )
      available.push(o);
  }
  for (const g of guards) {
    if (g.id === "guard.contractor" && g.sleeping) continue;
    if (dist(p, g) < cfg.focus && clearLine(p, g))
      available.push({ ...g, tier: "Face", base_points: 25, caption: g.name });
  }
  return available;
}
function raiseCamera(fixed) {
  if (flight || p.hidden || go) return;
  walk = [];
  const priority = (o) =>
    dist(p, o) +
    (seen(o.id) ? 4 : 0) -
    (o.tier === "Story" && !seen(o.id) ? 8 : 0) +
    (o.id === "hotel.sub.07" ? 5 : 0);
  let target = fixed || candidates().sort((a, b) => priority(a) - priority(b))[0];
  aim = {
    x: target?.x ?? p.x + p.face.x * 2,
    y: target?.y ?? p.y + p.face.y * 2,
    zoom: 1,
    reach: target ? Math.max(cfg.focus, dist(p, target)) : cfg.focus,
    flash: false,
    fixed:
      fixed?.kind === "item" || fixed?.kind === "shiny"
        ? { ...fixed, ...items[fixed.id], base_points: 10, tier: "Detail" }
        : null
  };
  printCard = null;
  toast = null;
  cameraFollow(1, true);
}
function moveAim(dx, dy) {
  if (!aim) return;
  aim.x = clamp(aim.x + dx, p.x - aim.reach, p.x + aim.reach);
  aim.y = clamp(aim.y + dy, p.y - aim.reach, p.y + aim.reach);
}
function aimAtMouse(x, y) {
  moveAim((x - 160) / (T * aim.zoom), (y - 90) / (T * aim.zoom));
  cameraFollow(0, true);
}
function targetInFrame() {
  const all = aim.fixed ? [aim.fixed] : candidates();
  return all
    .sort((a, b) => dist(a, aim) - dist(b, aim))
    .find(
      (o) =>
        Math.abs(o.x - aim.x) * T * aim.zoom < cfg.frameW * 0.49 &&
        Math.abs(o.y - aim.y) * T * aim.zoom < cfg.frameH * 0.49
    );
}
function cycleSubject() {
  const arr = candidates();
  if (!arr.length || aim.fixed) return;
  let a = arr[(arr.findIndex((o) => o.id === targetInFrame()?.id) + 1) % arr.length];
  aim.reach = Math.max(cfg.focus, dist(p, a));
  aim.x = a.x;
  aim.y = a.y;
}
function scorePhoto(o) {
  const first = !seen(o.id),
    a = aim.zoom;
  const centre = clamp(1 - (dist(o, aim) * a) / 4, 0, 1),
    size = (o.tier === "Face" ? 0.22 : 0.29) * a;
  const scale =
    size < TUNE("photo.framing.coverage_min") || size > TUNE("photo.framing.coverage_max")
      ? 0.7
      : 1;
  const framing = mix(TUNE("photo.framing.min"), TUNE("photo.framing.max"), centre * scale);
  const illumination = aim.flash
    ? TUNE("photo.light.flash")
    : light(o) === "dark" && !p.torch
      ? TUNE("photo.light.too_dark")
      : light(o) === "lit"
        ? TUNE("photo.light.max")
        : 1;
  const unique = TUNE("photo.uniqueness." + (first ? "first" : "repeat"));
  const faces = guards.filter(
    (g) =>
      Math.abs(g.x - aim.x) * T * a < cfg.frameW / 2 &&
      Math.abs(g.y - aim.y) * T * a < cfg.frameH / 2 &&
      clearLine(p, g)
  );
  let bonus = 1;
  if (faces.some((g) => g.state === "Patrol")) bonus *= TUNE("photo.bonus.guard_undetected");
  if (o.bonus_tags === "rain") bonus *= TUNE("photo.bonus.rain");
  if (o.bonus_tags === "critter") bonus *= TUNE("photo.bonus.critter");
  const score = Math.round(o.base_points * framing * illumination * unique * bonus);
  const stars = 1 + [2, 3, 4, 5].filter((n) => score >= TUNE("photo.stars." + n + "_min")).length;
  return {
    score,
    stars,
    faces: faces.map((o) => o.id),
    terms: [+o.base_points, framing, illumination, unique, bonus]
  };
}
function shoot(fallback = false) {
  if (!aim) return;
  const target = targetInFrame() || {
    id: "view." + m.id,
    name: rooms[m.id],
    base_points: 10,
    tier: "Common",
    x: aim.x,
    y: aim.y
  };
  const cost = target.tier === "Story" ? TUNE("film.story_shot_cost") : 1;
  if (p.film < cost) return message("Roll full • story shots still work");
  const result = scorePhoto(target);
  if (p.photos.length >= TUNE("photo.save_cap")) {
    const at = p.photos.findIndex(
      (o) => o.issue == null && !subjects[o.id]?.story_flag && !o.faces.length
    );
    if (at < 0 && !cost && seen(target.id)) return message("Already on film");
    if (at < 0 && cost) return message("Album full");
    if (at >= 0) p.photos.splice(at, 1);
  }
  // Render a clean exposure from the live world, without the HUD or viewfinder.
  cameraFollow(0, true);
  drawWorld(false);
  const print = document.createElement("canvas");
  print.width = cfg.frameW;
  print.height = cfg.frameH;
  const c = print.getContext("2d");
  c.filter = fallback ? "blur(1.6px) contrast(.85)" : "sepia(.17) contrast(1.1) saturate(.88)";
  c.drawImage(
    canvas,
    (W - print.width) / 2,
    (H - print.height) / 2,
    print.width,
    print.height,
    0,
    0,
    print.width,
    print.height
  );
  if (aim.flash) {
    c.fillStyle = "#fff5be33";
    c.fillRect(0, 0, print.width, print.height);
    noise(p, TUNE("photo.flash.noise_radius"), true);
  }
  p.film -= cost;
  if (result.stars >= TUNE("nerve.gain.good_photo_min_stars")) heal(TUNE("nerve.gain.good_photo"));
  const photo = {
    id: target.id,
    name: target.name,
    caption: (target.caption || target.name).replace("[PH] ", ""),
    spot: m.spot,
    src: print.toDataURL("image/png"),
    ...result
  };
  for (const id of photo.faces) p.faces[id] = true;
  prints.set(photo.src, print);
  p.photos.push(photo);
  if (target.story_flag) for (let key of target.story_flag.split(";")) p.flags[key] = true;
  printCard = { photo, end: t + 3, flash: aim.flash };
  aim = null;
  event("Photo", [photo.name, result.score]);
  if (target.id === hDoor && !flag("demo")) demolition();
  if (target.id === tDoor && !flag("shift")) {
    p.flags.shift = true;
    talk(
      "bo",
      "A crow's foot, worn almost to nothing. Under it, in Mags's hand… “They're digging. Follow the water.” How long has this been here?",
      null,
      2,
      () => message("Shift change • the yard has a second patrol", 4)
    );
  }
  save();
}
function printImage(photo) {
  if (!prints.has(photo.src)) {
    const a = new Image();
    a.src = photo.src;
    prints.set(photo.src, a);
  }
  return prints.get(photo.src);
}
function issueValue(indices, issue = p.issues.length) {
  let page = indices.map((i) => p.photos[i]);
  let points = page.reduce((n, a) => n + a.score, 0);
  const spots = new Set(page.filter((a) => a.spot !== "hubs").map((a) => a.spot));
  let value =
    (points / TUNE("zine.score_divisor") + spots.size * TUNE("zine.per_unique_spot")) *
    (page[0]?.stars === 5 ? 1 + TUNE("zine.cover_5star_bonus") : 1);
  let base =
    issue === 0
      ? clamp(
          Math.round(value + TUNE("zine.issue0.debut_bonus")),
          TUNE("zine.issue0.value_min"),
          TUNE("zine.issue0.value_cap")
        )
      : Math.min(Math.round(value), TUNE("zine.issue_value_cap"));
  let notes = p.post.length * TUNE("zine.note_bonus_marks");
  return { base, points, notes, pay: base + notes };
}
function chooseItem(o) {
  const a = items[o.id],
    collect = (take) => {
      p.items[o.id] = take ? "take" : "leave";
      let before = p.cred;
      p.cred = clamp(
        p.cred + Number(take ? a.cred_on_take : a.cred_on_leave),
        0,
        TUNE("standing.cred_max")
      );
      (p.changes ??= {})[o.id] = p.cred - before;
      if (take) p.hoard += +a.hoard_on_take;
      else p.post.push(a.name);
      event(take ? "Item taken" : "Left in place", o.id);
      message((take ? "Packed • " : "Left a note • ") + a.name);
      save();
    };
  talk(
    "bo",
    a.name + " • " + a.flavour,
    [
      ["Photograph", () => raiseCamera(o)],
      ["Take", () => collect(true)],
      a.take_leave_prompt === "no"
        ? ["Walk away", () => {}]
        : ["Leave a note", () => collect(false)]
    ],
    0,
    null,
    true
  );
}
