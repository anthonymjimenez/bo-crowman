function makeGuards() {
  if (m.spot === "ashcombe" && flag("returnTrip")) return [];
  const shifted = flag("shift");
  return m.guards
    .filter((g) => (g.phase === "post" ? shifted : !shifted || g.id !== "guard.marlo"))
    .map((g) => {
      const a = g.waypoints[0],
        profile = DB.guards.find((o) => o.id === g.id) || {
          hearing_mult: g.id === "guard.dog" ? 1.25 : 0.85,
          vision_range: g.cone_tiles,
          standoff_opponent: "opp.nightwatch"
        };
      return {
        ...g,
        x: a.x,
        y: a.y,
        bearing: bearing(a.face),
        state: "Patrol",
        alert: 0,
        heard: 0,
        awake: 0,
        sleeping: !!g.sleep,
        dismissed: g.id === "guard.hoteldog" && flag("metChief"),
        index: 0,
        wait: a.wait_s,
        hears: +profile.hearing_mult,
        range: +profile.vision_range,
        opponent: profile.standoff_opponent,
        angle: (g.cone_deg * PI) / 180,
        grace: 0,
        lost: 0
      };
    });
}
function bearing(d) {
  return (["E", "SE", "S", "SW", "W", "NW", "N", "NE"].indexOf(d) * PI) / 4;
}
function light(o) {
  if (m.lights.some((k, i) => !flag(m.id + "-lamp" + i) && dist(o, k) < k.r)) return "lit";
  return m.dark[Math.round(o.y)]?.[Math.round(o.x)] === "1" ? "dark" : "soft";
}
function visible(g) {
  if (
    g.sleeping ||
    (g.distracted || 0) > tick ||
    p.hidden ||
    g.grace > 0 ||
    "vg".includes(cell(p.x, p.y))
  )
    return false;
  const a = Math.atan2(p.y - g.y, p.x - g.x) - g.bearing;
  return (
    dist(g, p) <= (p.torch ? TUNE("stealth.flashlight_beam_seen_range") : g.range) &&
    Math.cos(a) >= Math.cos(g.angle / 2) &&
    clearLine(g, p)
  );
}
function noise(o, r, flash = false) {
  if (!flash && m.spot !== "ashcombe" && trainPassing()) return;
  if (o === p && flag("socks") && !flash) r *= 0.55;
  for (const g of guards) {
    if (g.grace > 0 || g.alert >= 100 || g.dismissed) continue;
    if (dist(g, o) <= r * g.hears || (flash && clearLine(g, o))) {
      g.awake = 4;
      g.sleeping = false;
      g.heard = 2.4;
      g.alert = Math.max(g.alert, TUNE("stealth.noise_heard_min_suspicion"));
      g.target = point(o.x, o.y);
      g.bearing = Math.atan2(o.y - g.y, o.x - g.x);
      if (g.id === "guard.hoteldog" && dist(g, p) < cfg.closeRange) g.woke = true;
    }
  }
}
function distract(caw) {
  if (caw && p.cool > 0) return message("Caw in " + Math.ceil(p.cool) + " s", 1);
  if (!caw && !p.pebbles) return message("No pebbles • rest at home");
  let target = point(p.x, p.y);
  if (caw) {
    p.cool = TUNE("distract.caw.cooldown");
    event("Caw");
  } else {
    p.pebbles--;
    fx("noise");
    for (let i = 0; i < TUNE("distract.pebble.throw_range"); i++) {
      if (!free(target.x + p.face.x, target.y + p.face.y)) break;
      target.x += p.face.x;
      target.y += p.face.y;
    }
  }
  let radius = TUNE("distract." + (caw ? "caw" : "pebble") + ".noise_radius");
  ring = { ...target, radius, when: t };
  noise(target, radius);
}
function pursue(g, a, speed, dt) {
  if (!g.speed_tiles_s || !a || dist(g, a) < 0.05) return;
  let q = a;
  if (!clearLine(g, a) || g.stuck) {
    if (!g.next || tick > g.next || dist(g, g.step) < 0.2) {
      g.step = pathTo(g, a, 0.85, true)[0] || a;
      g.next = tick + 0.34;
    }
    q = g.step;
  }
  const d = dir(q.x - g.x, q.y - g.y),
    k = Math.min(speed * dt, dist(g, q));
  g.bearing = Math.atan2(d.y, d.x);
  const prev = point(g.x, g.y);
  moveFeet(g, d.x * k, d.y * k, true);
  g.stuck = dist(prev, g) < 0.001;
  g.walking = !g.stuck;
}
function patrol(g, dt) {
  if (g.waypoints.length < 2) return;
  let next = g.waypoints[g.index];
  if (g.wait > 0) {
    g.wait -= dt;
    g.bearing = bearing(next.face);
    return;
  }
  if (dist(g, next) < 0.08) {
    g.wait = next.wait_s;
    if (g.at === g.index) {
      g.index = (g.index + 1) % g.waypoints.length;
      g.wait = 0;
    } else g.at = g.index;
  } else pursue(g, next, g.speed_tiles_s, dt);
}
function setAlert(g, state) {
  if (g.state === state) return;
  event("Guard state", [g.id, state]);
  g.state = state;
  if (state === "Spotted") {
    event("Spotted", g.name);
    shake = 0.17;
    if (damage(TUNE("nerve.loss.spotted"))) return true;
    for (const other of guards)
      if (other !== g && dist(other, g) < 12) {
        other.target = point(p.x, p.y);
        other.alert = 65;
      }
  } else if (state === "Curious" || state === "Search") event("Alert", g.name);
}
function updateGuards(dt) {
  for (const g of guards) {
    if (g.dismissed || g.distracted > tick) continue;
    g.walking = false;
    g.grace -= dt;
    g.heard -= dt;
    g.awake -= dt;
    if (g.sleep)
      g.sleeping = g.awake <= 0 && tick % g.sleep.period_s < g.sleep.period_s - g.sleep.awake_s;
    if (g.sleeping) {
      g.alert = 0;
      g.state = "Patrol";
      continue;
    }
    let canSee = visible(g),
      d = dist(g, p);
    if (g.woke) {
      g.woke = false;
      startEncounter(g);
      return;
    }
    if (canSee) {
      let range =
        d <= TUNE("stealth.range.near_max")
          ? "near"
          : d <= TUNE("stealth.range.mid_max")
            ? "mid"
            : "far";
      let rate = TUNE("stealth.rate." + range);
      if (p.sneak && !p.sprint) rate *= TUNE("stealth.mult.sneaking");
      const l = light(p);
      if (l !== "soft")
        rate *= TUNE(l === "lit" ? "stealth.mult.light_pool" : "stealth.mult.darkness");
      if (p.torch) rate *= TUNE("stealth.mult.flashlight_on");
      if (heightAt(p) > heightAt(g)) rate *= TUNE("stealth.mult.high_perch");
      if (prefs.assistance && g.state === "Curious")
        rate /= TUNE("stealth.assist.curious_duration_mult");
      g.alert = Math.min(100, g.alert + rate * dt);
      g.target = point(p.x, p.y);
      g.blind = 0;
    } else {
      g.blind = (g.blind || 0) + dt;
      if (g.heard <= 0) g.alert = Math.max(0, g.alert - TUNE("stealth.decay_rate") * dt);
    }
    let state = g.state;
    if (g.alert >= TUNE("stealth.state.spotted_at")) state = "Spotted";
    else if (state === "Spotted") {
      if (g.blind > cfg.noticeTime) {
        g.lost = TUNE("stealth.lost.duration");
        state = "Lost";
        g.alert = 45;
      }
    } else if (state === "Lost" && !canSee) {
      g.lost -= dt;
      if (g.lost <= 0) {
        state = "Patrol";
        g.angle = ((g.cone_deg * PI) / 180) * (1 + TUNE("stealth.lost.cone_widen"));
      }
    } else if (
      g.alert >= TUNE("stealth.state.searching_min") ||
      (state === "Search" && g.blind < TUNE("stealth.search.duration"))
    )
      state = "Search";
    else state = g.alert >= TUNE("stealth.state.curious_min") ? "Curious" : "Patrol";
    if (setAlert(g, state)) return;
    if (state === "Spotted" && g.id === "guard.contractor") {
      p.flags.radio = true;
      g.alert = 0;
      g.grace = 12;
      message("Radio crackle • watch alerted");
      continue;
    }
    if (state === "Patrol") patrol(g, dt);
    else if (g.target) {
      if (dist(g, g.target) > 0.35) {
        g.bearing = Math.atan2(g.target.y - g.y, g.target.x - g.x);
        if (state !== "Curious" || g.heard > 0)
          pursue(g, g.target, state === "Spotted" ? cfg.chase : 1.65, dt);
      } else if (!canSee) g.bearing += dt * 1.5;
    }
    if (
      state === "Spotted" &&
      (d < cfg.faceRange || g.id === "guard.hoteldog") &&
      !p.hidden &&
      clearLine(g, p)
    ) {
      startEncounter(g);
      return;
    }
  }
}
