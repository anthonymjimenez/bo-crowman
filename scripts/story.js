function objective() {
  const target = (id, text) => ({ ...marker(id), text }),
    at = (x, y, text) => ({ x, y, text });
  const photoCount = unspent().length,
    published = p.issues.length;
  switch (m.id) {
    case "hotel.lobby":
      if (p.x > 34 && p.y > 6) return target("l.pipe", "E • Climb the drainpipe");
      if (p.y > 21.5) return at(18, 21, "Walk up through the gap");
      if (p.y >= 10)
        return at(
          15,
          8,
          p.y < 14
            ? Math.abs(p.x - 15) > 1.45
              ? "Line up with the three arrows"
              : "Space + up • Hop the gap"
            : "Follow the carpet north"
        );
      return target("l.doors", "Grand doors • Ballroom");
    case "hotel.ballroom":
      if (!seen("hotel.sub.01") && !photoCount) return at(24, 20, "P • Photograph the ballroom");
      return p.x > 6.6
        ? at(6, 9, "Service door • Northwest")
        : target("b.stairs", "C • Sneak down the left wall");
    case "hotel.subbasement":
      return flag("demo")
        ? target("s.shaft", "Shift • Run to the lift")
        : at(25, 3, "P • Photograph the iron door");
    case "hotel.upper":
      return flag("demo")
        ? target("u.glide", "Glide from the west roof")
        : target("u.shaft", "Descend to reception");
    case "nest_loft":
      if (!published || (flag("returned") && published === 1)) {
        const count = issueSlots();
        if (photoCount < count)
          return published
            ? target("n.door", "Take " + (count - photoCount) + " more photos")
            : target("nest.obj.01", "Develop your film");
        return p.photos.some((a) => !a.ready)
          ? target("nest.obj.01", "Darkroom • Develop film")
          : target("nest.obj.03", "Zine desk • Issue #" + published);
      }
      return published === 2
        ? target(
            "nest.obj.05",
            p.variant ? "Rest • A knock at the door" : "Rest • Let the city read"
          )
        : target("n.door", "Out to Rookery Row");
    case "nest_perch":
      return target("p.loft", "Back to the loft");
    case "rookery_row":
      if (!p.gear.length) return target("r.lint", "Find Pip at the Lint Trap");
      return flag("returned")
        ? target("r.nest", "Home • The Nest")
        : target("r.east", "Go east to Tannery Lane");
    case "lint_trap":
      return p.gear.length
        ? target("lt.door", "Return to the street")
        : target("npc.pip", "Buy an upgrade from Pip");
    case "tannery_lane":
      if (flag("returned") && (!flag("staff") || !seen("tannery.sub.09") || flag("reward")))
        return target("t.west", "Head west for home");
      if (!flag("metTomas") || flag("returned")) return target("npc.tomas", "Speak to Tomas");
      return flag("staff")
        ? target("t.wicket", "Staff gate or another route")
        : target("t.race", "Choose an entrance • A to D");
    case "tannery.yard":
      if (p.x < 5.5)
        return seen(tDoor)
          ? target("y.tow", "Follow the towpath south")
          : target("y.culvert", "North • Slip into the culvert");
      if (seen(tDoor))
        return target(
          p.x > 41 ? "y.picker" : flag("staff") && p.x < 21 ? "y.wicket" : "y.lane",
          "Leave the yard"
        );
      if (p.route === "t.gate" || p.y < 15)
        return target("y.flue", "Climb to the chimney • Northeast");
      if (flag("staff") && p.x < 31) return target("y.staff", "Find the staff door");
      return target("y.load", "Sneak to the loading bay");
    case "tannery.vathall":
      if (seen(tDoor))
        return target(flag("staff") && p.x < 22 ? "v.staff" : "v.load", "Back to the yard");
      return target("v.stairs_down", "Go down to the basement");
    case "tannery.catwalks":
      return target(
        seen(tDoor) ? "c.flue" : "c.stairs",
        seen(tDoor) ? "Out through the flue" : "West • Stairs to Vat Hall"
      );
    case "tannery.basement":
      return seen(tDoor)
        ? target("b.culvert", "Escape through the culvert")
        : at(20, 3, "P • Search for Mags's mark");
  }
}
function refreshRoute(force = false) {
  let next = objective();
  let key = [m.id, next?.x, next?.y, ...position(p)].join("/");
  if (force || key !== focus?.key) {
    route = next ? pathTo(p, next, 0.8) : [];
    focus = { ...next, key };
  } else focus.text = next.text;
}
function label(o) {
  if (o.kind === "exit") return links[o.id][0];
  if (o.kind === "item" || o.kind === "shiny") return items[o.id].name;
  if (o.kind === "subject") return subjects[o.id].caption.replace("[PH] ", "");
  if (o.kind === "cp") return "Rest & save";
  if (o.kind === "sprop") return "Read";
  if (o.kind === "lamp") return "Switch lamp";
  if (o.kind === "locker") return "Hide";
  if (o.id.startsWith("nest.obj")) return DB.nest_objects.find((a) => a.id === o.id).name;
  return signs[o.id] || "Talk";
}
function interactive() {
  const arr = [...m.connections];
  for (let o of m.markers) {
    if (["mags", "hazard", "subject"].includes(o.kind) || p.items[o.id]) continue;
    if (o.id === "shiny.08" && !flag("gift")) continue;
    if (o.id === "npc.dee" && flag("metDee")) continue;
    if (o.id.startsWith("nest.obj")) {
      if (["06", "19"].includes(o.id.slice(-2))) continue;
      const index = +o.id.slice(-2);
      let offset = {
        2: [1, 8],
        3: [9, 7],
        4: [7, 8],
        5: [21, 7],
        8: [22, 7],
        9: [28, 7],
        13: [24, 7],
        14: [23, 7],
        17: [19, 8],
        18: [25, 7],
        23: [28, 9]
      }[index];
      if (isHome() && offset) o = { ...o, x: offset[0], y: offset[1] };
    }
    arr.push(o);
  }
  if (inSpot()) {
    m.lights.forEach((a, i) => {
      if (a.kind === "warm") arr.push({ ...a, id: m.id + "-lamp" + i, kind: "lamp" });
    });
    m.grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] === "h") arr.push({ x, y, id: "locker", kind: "locker" });
    });
  }
  return arr;
}
function nearby() {
  const a = interactive()
    .filter((o) => dist(o, p) <= cfg.reach)
    .sort(
      (a, b) =>
        dist(a, p) - dist(b, p) - (a.id === focus?.id ? 0.38 : 0) + (b.id === focus?.id ? 0.38 : 0)
    );
  return a;
}
function interact(obj) {
  if (p.hidden) {
    p.hidden = false;
    return;
  }
  if (flight || go || menu) return;
  walk = [];
  const near = nearby();
  if (!obj && near.length > 1 && Math.abs(dist(near[0], p) - dist(near[1], p)) < 0.58) {
    return optionMenu(
      "Within reach",
      near.map((a) => [label(a), () => interact(a)]),
      () => {}
    );
  }
  const o = obj || near[0];
  if (!o) {
    if (candidates().length) return raiseCamera();
    return message("Move closer • G shows the trail", 1.6);
  }
  if (o.kind === "exit") return travel(o);
  if (o.kind === "lamp") {
    p.flags[o.id] = !flag(o.id);
    fx("click");
    return;
  }
  if (o.kind === "locker") {
    if (guards.some((g) => visible(g) && g.state !== "Patrol"))
      return message("They saw you • break sight first");
    p.hidden = true;
    p.x = o.x;
    p.y = o.y;
    return;
  }
  if (o.kind === "cp") {
    p.nerve = Math.max(p.nerve, TUNE("nerve.rest.restore_to"));
    p.checkpoint = snapSaved();
    if (save()) message("Chalk mark • checkpoint saved");
    return;
  }
  if (o.kind === "sprop") {
    if (!p.notes.includes(o.id)) p.notes.push(o.id);
    save();
    return talk("bo", notes[o.id] || o.name);
  }
  if (o.kind === "item" || o.kind === "shiny") return chooseItem(o);
  if (o.id.startsWith("nest.obj")) return station(+o.id.slice(-2));
  if (o.id === "npc.pip" || o.id === "int.shop") return shop();
  if (o.id === "npc.ma" || o.id === "int.snacks") return teaShop();
  if (o.id === "npc.tomas") return tomas();
  if (o.id === "npc.dee") return meetDee(false);
  const lines = {
    "int.code_poster":
      "Take pictures. Leave the rest. Never force a door. Mind the living. Nobody goes in alone.",
    "int.zine_rack": "Someone folded the corner of my ballroom spread. First reader.",
    "int.gas_door": "Gas behind the seal. I'll need a rebreather for that.",
    "int.vantage":
      "From left to right, the canal runs under the wall, then a wicket, the high gate and a cut in the mesh.",
    "npc.biscuit": "Biscuit's asleep. A moth lands on the badge and settles in too."
  };
  talk(
    "bo",
    lines[o.id] ||
      {
        "amb.customer": "Three loads, two socks. What a town.",
        "amb.urbexer": "You ever see a brick wall with a keyhole in it?"
      }[o.id] ||
      "Everybody's talking about the demolition. Nobody saw an owl."
  );
}
function travel(o) {
  const id = o.id,
    [name, to, x, y] = links[id];
  if (id === "b.stairs" && !p.photos.length)
    return talk(
      "mags",
      "One picture for the zine before we leave. Try the piano or the floor under the skylight."
    );
  if (id === "s.shaft" && !flag("demo")) return message("Find the iron door first");
  if (id === "s.stairs" && flag("demo")) return message("Stairs blocked • use the lift");
  if ((id === "u.shaft" || id === "u.window") && flag("demo"))
    return message("Dust fills the shaft • head west");
  if (id === "u.glide") return flag("demo") ? glideOut() : message("Mags is waiting inside");
  if (id === "n.door" && !p.issues.length)
    return talk(
      "bo",
      "I owe Mags one last look at the Perch. Develop the film on the left, then make Issue #0 at the desk."
    );
  if (id === "r.east" && !p.gear.length) return message("See Pip for an upgrade first");
  if (["t.wicket", "y.staff", "y.wicket", "v.staff"].includes(id) && !flag("staff"))
    return message("Locked • ask Tomas about the ghost");
  if (id.startsWith("t.") && id !== "t.west") {
    p.route = id;
    if (id === "t.hole" && !flag("metDee")) return meetDee(false, () => enter(to, x, y));
  }
  if (id === "y.picker" && flag("shift") && !flag("exitDee"))
    return meetDee(true, () => enter(to, x, y));
  if (id === "y.load" && p.route === "t.hole" && !flag("metDee"))
    return meetDee(false, () => enter(to, x, y));
  if (id === "l.pipe" || id === "s.shaft" || id === "t.gate" || id === "c.flue")
    charge(TUNE("stamina.climb_drain") * 3);
  enter(to, x, y);
}
function storyCheck() {
  const once = (key, f) => {
    if (!flag(key)) {
      p.flags[key] = true;
      f();
    }
  };
  if (m.id === "hotel.lobby" && p.y < 15 && p.y > 11 && p.x < 32)
    once("hop", () =>
      talk("mags", "See those three cracked boards? Line up with one and tap Space as you move up.")
    );
  if (m.id === "hotel.ballroom" && p.x < 9 && p.y < 13)
    once("dog", () =>
      talk(
        "mags",
        "C for quiet feet. Stay against the left wall. If Chief wakes up, offer a rice cake."
      )
    );
  if (m.id === "hotel.subbasement" && dist(p, marker(hDoor)) < 5) doorScene();
  if (m.id === "hotel.upper" && flag("demo") && p.x < 26)
    once("roof", () =>
      talk(
        "bo",
        "Mags? …The van below has the same logo as the notice. West edge, then Space to glide.",
        null,
        2
      )
    );
  if (flag("demo") && m.spot === "hotel")
    for (let q of m.markers.filter((o) => o.kind === "hazard")) {
      if (dist(q, p) < 1.4)
        once(q.id, () => {
          shake = 0.15;
          damage(5);
          fx("noise");
        });
    }
  if (m.id === "tannery.yard" && p.route === "t.hole" && p.y < 20 && !flag("metDee"))
    meetDee(false);
  if (m.id === "tannery.catwalks" && p.x > 28 && p.y > 20)
    once("snore", () => message("A snore • a photo might help with the watch"));
  if (m.id === "tannery.catwalks" && p.x < 8 && p.y > 22)
    once("vent", () => message("A draft • follow the vent east"));
}
function doorScene() {
  if (flag("mark")) return;
  p.flags.mark = true;
  const explain = (opening) =>
    talk(
      "mags",
      opening +
        " The Accord seal. Older than the hotel. I'll chalk our mark. Get a shot of the door.",
      null,
      2
    );
  talk(
    "mags",
    "…This shouldn't be here.",
    [
      ["♥  Mags? You okay?", () => explain("I will be.")],
      ["~  Secret wine cellar?", () => explain("Look closer, featherhead.")],
      ["■  What is it?", () => explain("There, above the bolt.")]
    ],
    3
  );
}
function demolition() {
  p.flags.demo = true;
  shake = 1.4;
  event("demolition");
  talk(
    "mags",
    "Engines. They're early. The lift cables will get you to the roof.",
    [
      ["♥  Not without you.", run],
      ["~  Great timing.", run],
      ["■  Which way out?", run]
    ],
    2
  );
  function run() {
    talk("mags", "Remember the door. Go.", null, 4, () => {
      companion = null;
      message("Shift to run • lift in the southeast");
    });
  }
}
function glideOut() {
  if (!flag("demo")) return;
  if (!seen(van)) {
    const v = marker(van),
      old = point(p.x, p.y);
    p.x = v.x;
    p.y = v.y - 2;
    raiseCamera(v);
    shoot(true);
    p.x = old.x;
    p.y = old.y;
  }
  go = { time: 0, x: p.x };
  walk = [];
  save();
}
function morning() {
  enter("nest_loft", 18, 7);
  p.flags.prologue = true;
  save();
  card("scene_a_dawn_wake", "CHAPTER 1", "Rust and Salvage", () =>
    talk(
      "bo",
      "The Perch is rubble. Mags didn't come home. All I've got is this roll of film.",
      null,
      2
    )
  );
}
