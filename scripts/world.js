const CARDINAL = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1]
];
function cell(x, y) {
  return m.grid[Math.round(y)]?.[Math.round(x)] ?? " ";
}
function heightAt(o) {
  return Number(m.elevation[Math.round(o.y)]?.[Math.round(o.x)] || 0);
}
function free(x, y, guard = false) {
  if (street()) return x >= 0 && x <= 43 && y >= 14.15 && y <= 17.65;
  const c = cell(x, y);
  if (guard) return !"#WAXc o^~RVLfGsgvHh".includes(c);
  if (isHome())
    return (
      x >= 0 &&
      x <= 29 &&
      y >= 6.6 &&
      y < 9.6 &&
      (y < 8.2 || x < 8 || (x >= 15 && x < 19) || x > 24)
    );
  if (m.id === "tannery.yard" && y > 35.48) return false;
  if (c === "L" && flag("staff") && m.id === "tannery.yard" && Math.round(x) === 12)
    return true;
  if (m.id === "tannery_lane" && y <= 3.45 && x < 3) return false;
  return !"#WAXc o^~RLfG".includes(c);
}
function clearLine(a, b) {
  const n = Math.ceil(dist(a, b) * 3);
  for (let i = 1; i < n; i++)
    if ("#XAVLo ".includes(cell(mix(a.x, b.x, i / n), mix(a.y, b.y, i / n)))) return false;
  return true;
}
// Use exactly the same solid cells for the breadcrumb path and the foot collider.
function pathTo(from, to, range = 0.35, guard = false) {
  const start = round(from),
    list = [start],
    seen = new Set([start.y * 100 + start.x]);
  let best = start;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (dist(a, to) < dist(best, to)) best = a;
    if (dist(a, to) <= range) {
      best = a;
      break;
    }
    for (const [dx, dy] of CARDINAL) {
      let x = a.x + dx,
        y = a.y + dy,
        hop = false;
      if (!guard && cell(x, y) === "o") {
        x += dx;
        y += dy;
        hop = true;
      }
      let key = y * 100 + x;
      if (!seen.has(key) && free(x, y, guard)) {
        seen.add(key);
        list.push({ x, y, prev: a, hop });
      }
    }
  }
  const path = [];
  for (let a = best; a.prev; a = a.prev) path.push({ x: a.x, y: a.y, hop: a.hop });
  return path.reverse();
}
function cameraFollow(dt, snap = false) {
  const peek = keys.has("alt") ? motion() : null;
  const look = peek || p.face,
    lead = peek ? TUNE("camera.peek_max_tiles") : TUNE("camera.lookahead_tiles");
  let x = p.x * T + 8 + look.x * lead * T,
    y = p.y * T - 14 + look.y * lead * T * 0.48;

  if (!aim && !peek && !go) {
    if (street()) {
      x = clamp(x, 160, 544);
      y = 215;
    } else if (isHome()) {
      x = clamp(x, 160, 320);
      y = 90;
    } else if (m.id === "nest_perch" || m.id === "mags_flat") {
      x = 160;
      y = 90;
    } else if (m.id === "lint_trap") {
      x = 160;
      y = 92;
    } else {
      x = clamp(x, 114, m.size_tiles[0] * T - 114);
      y = clamp(y, 18, m.size_tiles[1] * T - 66);
      if (m.id === "hotel.lobby" && p.y > 19) y -= 7;
      if (m.id === "hotel.upper" && flag("demo") && p.x < 26)
        y += clamp(17 + (p.y - 21) * 5, 12, 38);
    }
  }
  if (m.id === "union_rooms") {
    x = clamp(x, 160, 288);
    y = 90;
  }
  if (go) {
    x = 32;
    y = 310;
  }
  const alpha = snap || aim ? 1 : 1 - Math.exp(-dt * 8.3);
  cam.x = mix(cam.x, x - W / 2, alpha);
  cam.y = mix(cam.y, y - H / 2, alpha);
}
function motion() {
  const held = (a, b) => +(keys.has(a) || keys.has(b));
  return dir(
    held("d", "arrowright") - held("a", "arrowleft"),
    held("s", "arrowdown") - held("w", "arrowup")
  );
}
function moveFeet(obj, dx, dy, guard = false) {
  const r = guard ? 0.09 : 0.16;
  if (dx && [-r, r].every((y) => free(obj.x + dx + Math.sign(dx) * r, obj.y + y, guard)))
    obj.x += dx;
  if (dy && [-r, r].every((x) => free(obj.x + x, obj.y + dy + Math.sign(dy) * r, guard)))
    obj.y += dy;
}
function jump(heading, destination) {
  if (flight || p.hidden || isHome()) return;
  if (street() && !p.day && !flag("paid.pell") && dist(p, place("pell")) < 3)
    return deliverPell();
  if (m.id === "hotel.upper" && flag("demo") && dist(p, marker("u.glide")) < 3)
    return glideOut();
  const a = round(p),
    horiz = Math.abs(heading.x) > Math.abs(heading.y);
  const d = horiz ? point(Math.sign(heading.x), 0) : point(0, Math.sign(heading.y) || -1);
  const step = (k) => point(a.x + d.x * k, a.y + d.y * k);
  const ledge = heightAt(p) > 0 && heightAt(step(1)) < heightAt(p);
  const gap = cell(...position(step(1))) === "o";
  let b = destination || step(gap ? 2 : 1);
  if (
    !destination &&
    cell(...position(step(2))) === "o" &&
    !gap &&
    free(...position(step(1))) &&
    free(...position(step(3)))
  )
    b = step(3);
  if (!free(b.x, b.y) || (!gap && !free(...position(step(1))))) {
    if (gap && m.id === "hotel.lobby") {
      damage(TUNE("nerve.loss.scare_min"));
      message("Hop at the cracked gold edge.");
    }
    return;
  }
  flight = { from: point(p.x, p.y), to: b, elapsed: 0, duration: cfg.hopTime, ledge, d };
  p.face = d;
}
function fly(dt) {
  let f = flight;
  f.elapsed += dt;
  if (
    f.ledge &&
    !f.gliding &&
    keys.has(" ") &&
    f.elapsed >= 0.14 &&
    p.stamina >= TUNE("move.glide.stamina_start_cost")
  ) {
    let top = heightAt(f.from),
      last = f.to;
    for (let i = 1; i <= top * TUNE("move.glide.tiles_per_layer_drop"); i++) {
      const q = point(f.from.x + i * f.d.x, f.from.y + i * f.d.y);
      if (!free(q.x, q.y)) break;
      last = q;
    }
    f.to = last;
    f.gliding = true;
    charge(TUNE("move.glide.stamina_start_cost"));
    f.duration = Math.max(cfg.hopTime, dist(f.from, last) / TUNE("move.glide.speed"));
  }
  const k = Math.min(1, f.elapsed / f.duration);
  p.x = mix(f.from.x, f.to.x, k);
  p.y = mix(f.from.y, f.to.y, k);
  if (k >= 1) {
    flight = null;
    if (!f.gliding && heightAt(f.from) - heightAt(f.to) >= 2) {
      noise(p, TUNE("fall.medium.noise_radius"));
      damage(TUNE("fall.medium.nerve_loss"));
    }
  }
}
function navigateTo(dest, activate) {
  if (!dest) return;
  const path = pathTo(p, dest, activate ? 1.15 : 0.25);
  walk = path;
  if (activate) walk.push({ use: dest });
}
function advanceBo(dt) {
  p.cool = Math.max(0, p.cool - dt);
  if (p.recharge > 0) p.recharge -= dt;
  else p.stamina = Math.min(TUNE("stamina.max"), p.stamina + dt * TUNE("stamina.regen_rate"));
  if (flight) {
    fly(dt);
    return;
  }
  if (p.hidden) return;
  let v = motion(),
    from = { x: p.x, y: p.y };
  if (v.x || v.y) walk = [];
  else if (walk.length) {
    let a = walk[0];
    if (a.use) {
      walk = [];
      if (dist(p, a.use) < cfg.reach + 0.25) interact(a.use);
      return;
    }
    if (a.hop) {
      walk.shift();
      jump(dir(a.x - p.x, a.y - p.y), a);
      return;
    }
    v = dir(a.x - p.x, a.y - p.y);
  }
  const c = cell(p.x, p.y);
  p.crawl = "gvs".includes(c);
  p.climbing = c === "H" && !isHome();
  p.sprint = keys.has("shift") && !p.crawl && !p.climbing && p.stamina > 0;
  p.mode = p.crawl
    ? "squeeze"
    : p.climbing
      ? "climb"
      : p.sprint
        ? "scurry"
        : p.sneak
          ? "sneak"
          : "walk";
  p.moving = false;
  if (keys.has("alt") || (!v.x && !v.y)) return;
  p.face = v;
  const step = dt * TUNE("move." + p.mode + ".speed");
  if (walk.length && dist(p, walk[0]) <= step + 1e-5) {
    let a = walk.shift();
    p.x = a.x;
    p.y = a.y;
  } else moveFeet(p, v.x * step, v.y * step);
  p.moving = dist(p, from) > 0.0001;
  if (!p.moving) {
    walk = [];
    return;
  }
  if (p.sprint) charge(dt * TUNE("stamina.scurry_drain"));
  if (p.climbing) {
    charge(dt * TUNE("stamina.climb_drain"));
    if (!p.stamina) {
      if (free(p.x, p.y + 1)) p.y += 1;
      damage(TUNE("nerve.loss.climb_slide"));
      message("Slipped • rest a moment");
      keys.clear();
    }
  }
  p.foot = (p.foot || 0) + dist(from, p);
  if (p.foot > cfg.step) {
    p.foot = 0;
    fx("step");
    noise(
      p,
      c === "v"
        ? TUNE("move.squeeze.noise_radius_metal")
        : TUNE("move." + p.mode + ".noise_radius") || 2
    );
  }
}
function update(dt) {
  t += dt;
  shake = Math.max(0, shake - dt);
  updateMusic();
  if (
    menu?.kind === "thought" &&
    ![
      "union.rack",
      "union.ledger",
      "call.gap",
      "call.first",
      "call.enough",
      "bell.card",
      "wc.bell",
      "union.sunday"
    ].includes(menu.id) &&
    t - menu.since > (prefs.slow ? 1.7 : 1) * (1.65 + menu.line.length * 0.048)
  ) {
    const next = menu.back;
    close();
    next();
    return;
  }
  if (menu?.kind === "lens") {
    let v = motion();
    if (v.x || v.y) locate(menu.lx + dt * v.x * 110, menu.ly + dt * v.y * 110);
  }
  if (menu?.kind === "moment") {
    cueMoment();
    return;
  }
  if (!p || menu) return;
  if (go) {
    go.time += dt;
    p.x = go.x - go.time * TUNE("move.glide.speed");
    p.face = point(-1, 0);
    cameraFollow(dt);
    if (go.time >= 1.35) morning();
    return;
  }
  if (aim) {
    updateAim(dt);
    return;
  }
  // The crossing still masks footsteps. Only the six-ten at Ma’s is heard.
  p.train = (p.train + dt) % 52;
  tick += dt;
  p.played += dt;
  advanceBo(dt);
  if (menu || go) return;
  if (companion) {
    const d = dist(companion, p);
    companion.face = dir(p.x - companion.x, p.y - companion.y);
    companion.walk = d > 2.1;
    if (companion.walk) {
      let k = clamp((d - 2) * dt * 4, 0, 1);
      companion.x = mix(companion.x, p.x, k);
      companion.y = mix(companion.y, p.y, k);
    }
  }
  cameraFollow(dt);
  updateGuards(dt);
  if (menu) return;
  if (!flight) storyCheck();
  if (menu || aim) return;
  if (
    inSpot() &&
    !flag("returnTrip") &&
    m.id !== "ashcombe.tower" &&
    light(p) === "dark" &&
    !p.torch &&
    !p.hidden
  ) {
    p.dark += dt;
    if (p.dark > TUNE("nerve.dark.delay")) damage(TUNE("nerve.dark.drain") * dt);
  } else p.dark = 0;
  refreshRoute();
}
