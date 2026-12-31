const trainPassing = () => !!p && p.train >= 44;
const lastIssue = () => p.issues.at(-1);
const hotelDetail = () =>
  hotelList.some((id) => id !== "hotel_01" && seen(id)) || seen("booth");
const booked = () => p.issues.length > 0;
const gateOut = {
  "t.hole": "y.picker",
  "t.wicket": "y.wicket"
};
function objective() {
  const at = (x, y, text) => ({ x, y, text }),
    to = (id, text) => ({ ...marker(id), text });
  if (m.id === "union_rooms") return unionGoal();
  if (m.spot === "ashcombe") return ashObjective();
  if (street()) return streetGoal();
  if (m.id === "mags_flat")
    return flag("camera")
      ? to("flat.door", "Downstairs • Walk west with Mags")
      : flag("plan")
        ? to("flat.shelf", "Top shelf • Mags's camera")
        : to("flat.bed", "Side Door • On the bed");
  switch (m.id) {
    case "hotel.lobby":
      if (p.x > 32 && p.y > 7) return to("l.pipe", "E • Climb the drainpipe");
      if (p.y > 21) return at(18, 21, "Through the gate or east to the pipe");
      if (p.y >= 10)
        return at(
          15,
          8,
          p.y < 14 ? "Space + ↑ at the cracked boards" : "Follow the carpet north"
        );
      return to(
        "l.doors",
        seen("hotel_01") ? "Back to the ballroom" : "Grand doors • Ballroom"
      );
    case "hotel.ballroom":
      if (!seen("hotel_01")) return at(24, 18, "P • Look through Mags's camera");
      if (!seen("hotel_07")) return at(27, 22, "P • Mags by the window");
      if (!hotelDetail()) return at(21, 21, "P • The puddle, or another hotel detail");
      return p.x > 6.6
        ? at(6, 9, p.film ? "Explore or head NW to the stairs" : "Head northwest to the stairs")
        : to("b.stairs", "C • Keep left past the porter");
    case "hotel.subbasement":
      return flag("demo")
        ? to("s.shaft", "Shift • Run southeast for the lift")
        : at(
            25,
            3,
            flag("mark")
              ? "P • Photograph the last shift"
              : "Follow the pipes to the shift board"
          );
    case "hotel.upper":
      if (!flag("demo")) return to("u.shaft", "Explore the rooms • Lift to lobby");
      return seen("hotel_09")
        ? to("u.glide", "West edge • Space to glide")
        : at(12, 26, "P • The van below the roof");
    case "nest_loft":
      return homeGoal();
    case "nest_perch":
      return to("p.loft", "Back downstairs");
    case "lint_trap":
      return p.stage === "wash"
        ? to("npc.pip", "Pip • By the washers")
        : to("lt.door", "Out to the street");
    case "tannery_lane":
      if (flag("returned"))
        return flag("staff") && seen("tannery_09") && !flag("reward")
          ? to("npc.tomas", "Show Tomas his ghost")
          : to("t.west", "Head west for home");
      if (!flag("metTomas")) return to("npc.tomas", "Tomas • Ask about the tannery");
      return to(flag("staff") ? "t.wicket" : "t.hole", "Tomas's gate or the Pickers' hole");
    case "tannery.yard":
      if (dated())
        return to(
          p.route === "t.hole" ? "y.wicket" : "y.picker",
          "Use the other exit • Back to Tomas"
        );
      if (p.route === "t.hole" && !flag("metDee"))
        return to("npc.dee", "Dee • By the loading bay");
      return flag("staff") && p.x < 28
        ? to("y.staff", "Staff door • Watch for the dog")
        : to("y.load", "Inside through the loading bay");
    case "tannery.vathall":
      if (dated())
        return to(
          flag("staff") && p.route === "t.hole" ? "v.staff" : "v.load",
          "Go back outside"
        );
      if (flag("request") && !seen("hooks") && !flag("skipHooks"))
        return at(7, 24, "P • Nursery hooks or go upstairs");
      return to("v.stairs_up", "Upstairs • Catwalks and office");
    case "tannery.catwalks":
      if (!flag("family")) return at(32, 24, "Southeast • Photo under the mug");
      if (!seen("tannery_07")) return at(34, 23, "P • Photograph the purchase letter");
      if (!seen("tannery_06")) return at(33, 26, "P • The dates on the office desk");
      if (!seen("tannery_01")) return at(22, 14, "P • Match the vats to the old print");
      return to("c.stairs", "Back down to the vat hall");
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
  return (
    o.label ||
    links[o.id]?.[0] ||
    signs[o.id] ||
    items[o.id]?.name ||
    {
      cp: "Catch your breath",
      sprop: "Read note",
      locker: "Hide",
      lamp: "Switch lamp",
      npc: "Talk"
    }[o.kind] ||
    "Examine"
  );
}
function interactive() {
  if (street()) {
    const ids = !p.day
      ? [...(routeStops.includes(p.stage) ? parcels() : [p.stage]), "pawn"]
      : ["ma", "home", "pip", "phone", "stall", "pawn"];
    if (p.day && !["tea", "wash"].includes(p.stage)) ids.push("pell");
    if (flag("metKit") || p.stage === "club" || p.day === 3) ids.push("union");
    if (["tannery", "hill"].includes(p.stage)) ids.push("east");
    return [...new Set(ids)].map((id) =>
      id === "east" && p.stage === "hill"
        ? { ...place("east"), label: "Bus to Hill Road" }
        : place(id)
    );
  }
  if (isHome()) return [...homeSpots, ...m.connections];
  const arr = [
    ...m.connections,
    ...(special[m.id] || []).filter(
      (o) =>
        o.kind !== "subject" &&
        (o.id !== "outside" || seen("ashcombe_13")) &&
        (o.id !== "eastFace" || !flag("lowered"))
    )
  ];
  for (const o of m.markers) {
    if (
      ["mags", "hazard", "subject"].includes(o.kind) ||
      p.items[o.id] ||
      o.id === "tannery.item.02" ||
      o.id === "hotel.prop.07" ||
      o.id === "int.shop"
    )
      continue;
    if (m.spot === "hotel" && flag("demo") && o.kind !== "cp") continue;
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
        dist(a, p) -
        dist(b, p) -
        (a.id === focus?.id ? 0.38 : 0) +
        (b.id === focus?.id ? 0.38 : 0)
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
    return message("Move closer • X walks the trail", 1.6);
  }
  if (o.kind === "exit") return travel(o);
  if (m.id === "mags_flat") return flatAction(o.id);
  if (m.id === "union_rooms") return unionAction(o.id);
  if (o.id === "chief") return meetChief();
  if (o.id === "ash.item.roll") return recoverRoll();
  if (o.id === "eastFace")
    return seen("ashcombe_12") ? say("ash.leave") : raiseCamera("ashcombe_12");
  if (o.id === "outside") return leaveAshcombe();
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
    if (o.id === "hotel.prop.06" && !flag("mark")) return shiftBoard();
    if (!p.notes.includes(o.id)) p.notes.push(o.id);
    save();
    if (o.id === "hotel.prop.02") return still("rotaEarly", notes[o.id], () => {});
    return talk("bo", notes[o.id] || o.name);
  }
  if (o.kind === "item" || o.kind === "shiny") return chooseItem(o);
  if (isHome()) return station(o.id);
  if (street()) return streetAction(o);
  if (o.id === "npc.pip") return pip();
  if (o.id === "npc.tomas") return tomas();
  if (o.id === "npc.dee") {
    if (!flag("metDee")) return meetDee();
    const goods = Object.keys(p.items).filter(
      (id) => p.items[id] === "take" && !p.sold.includes(id) && Number(items[id].sell_value) > 0
    );
    return optionMenu("Dee • The Pickers", [
      ["Show a picture", () => wc("spare", () => showTo("Dee"))],
      ["Ask for a portrait", () => ask("dee")],
      ...goods.map((id) => [
        "Sell " + items[id].name + " • " + items[id].sell_value,
        () => {
          p.sold.push(id);
          p.marks += Number(items[id].sell_value);
          fx("coins");
          done(null, "Sold • " + items[id].name);
        }
      ]),
      ["Back", () => {}]
    ]);
  }
  if (o.id === "bell") {
    fx("hotel_bell");
    p.flags.bell = true;
    if (!flag("key")) {
      p.flags.key = true;
      p.items["hotel.item.01"] = "take";
      fx("key_312");
      save();
      return say("bell.key");
    }
    return raiseCamera("hotel_04");
  }
  if (o.id === "piano") {
    if (!flag("piano") && companion) {
      p.flags.piano = true;
      return wc(141, () => interact(o));
    }
    fx("hotel_piano");
    fx("pigeons_flap");
    p.flags.piano = true;
    return raiseCamera("hotel_05");
  }
  if (bedViews[o.id]) return bedroom(o.id);
  if (o.id === "family") {
    p.flags.family = true;
    fx("paper");
    done();
    return still("photo_halvorsen", script("family.caption"), () => say("family.turn"));
  }
  if (["radio", "valve", "flood", "reel"].includes(o.id)) return distractGuards(o);
  say(DB.script[o.id] ? o.id : "int.feet");
}
function travel(o) {
  const [name, to, x, y] = links[o.id],
    id = o.id;
  if (id === "flat.door" && !flag("camera")) return message(objective().text);
  if (id === "ur.exit" && p.stage === "sales") return message(unionGoal().text);
  if (id === "g.chute" || id === "g.fanlight" || id === "g.coal") p.ingress = id;
  if (id === "t.hole" && !flag("metTomas"))
    return message("Speak to Tomas about the building first");
  if (id === "t.stair" && !seen("ashcombe_13")) return say("ash.early");
  if (id === "v.stairs_up" || id === "v.vat_hop") p.flags.skipHooks = true;
  if (id === "b.stairs") {
    if (!seen("hotel_07")) return say("roll.mags");
    if (!hotelDetail()) return message("One more detail • Try the puddle under the balcony");
    if (!flag("commit"))
      return optionMenu("Leave the hotel rooms?", [
        [
          "Downstairs • Keep this roll",
          () => {
            p.flags.commit = true;
            p.hotelSpent = !p.film;
            p.film = 0;
            travel(o);
          }
        ],
        [script(answer(29)), () => {}]
      ]);
  }
  if (id === "s.shaft" && !flag("demo")) return message("Follow the pipes first");
  if (id === "s.stairs") return message("The stair door has jammed");
  if ((id === "u.shaft" || id === "u.window") && flag("demo"))
    return message("The lift is full of dust");
  if (id === "u.glide") return flag("demo") ? glideOut() : message("Mags is waiting inside");
  if (
    (id === "n.door" && ["home", "prints", "works", "call", "layout"].includes(p.stage)) ||
    (id === "n.door" && p.day === 3 && !flag("develop3"))
  )
    return message(objective().text);
  if (["t.wicket", "y.staff", "y.wicket", "v.staff"].includes(id) && !flag("staff") && !dated())
    return message("Locked • Talk to Tomas");
  if (gateOut[id]) {
    if (dated()) return message("West • Back to the Nest");
    p.route = id;
  }
  if (dated() && id === gateOut[p.route])
    return message("Try the other gate • " + objective().text);
  if (to === "tannery_lane" && dated() && !flag("returned")) {
    p.stage = "works";
    enter(to, x, y);
    return meetAtGate();
  }
  if (id === "l.pipe" || id === "s.shaft") fx("liftcable_climb");
  enter(to, x, y);
  if (id === "t.stair" && !flag("stairClicks")) {
    p.flags.stairClicks = true;
    return signal("ward", () => say("ash.return", () => done()));
  }
}
function bedroom(id) {
  if (id === "312" && !flag("key")) return say("room.lock");
  const pic = { 312: "hotel_10", porter: "hotel_11", corner: "hotel_13" }[id];
  const open = () =>
    show({
      kind: "bedroom",
      pic: bedViews[id],
      title: caption[pic],
      options: [
        [
          seen(pic) ? "View your print" : "P  Frame this room",
          () => (seen(pic) ? still(photo(pic).pic, caption[pic], () => {}) : raiseCamera(pic))
        ],
        ["Back to the hall", () => {}]
      ],
      back: () => {}
    });
  if (flag(id)) return open();
  p.flags[id] = true;
  fx(id === "312" ? "key_312" : "bo_step_wood");
  open();
}
function storyCheck() {
  const once = (id, fn) => {
    if (!flag(id)) {
      p.flags[id] = true;
      fn();
    }
  };
  if (onTheWay()) return;
  if (street() && !p.day && Math.abs(p.x - 31) < 0.7 && !flag("windowSeen")) {
    p.flags.windowSeen = true;
    return still("pawnClosed", "Pawn & Loan • 40 Marks", () => done());
  }
  if (m.id === "tannery.yard" && !flag("metDee") && dist(p, marker("npc.dee")) < 3.2)
    return meetDee();
  if (m.id === "tannery.catwalks" && !flag("chalk") && dist(p, point(33, 24)) < 5)
    return once("chalk", () => say("pump.mark pump.match lup.3"));
  if (
    m.id === "hotel.ballroom" &&
    seen("hotel_01") &&
    !flag("dance") &&
    !p.preview &&
    dist(p, point(25, 21)) < 3
  ) {
    return once("dance", () =>
      wc("144 145 146", () => {
        fx("VOX_mags_clicks_near");
        playMoment("waltz", () => message("P • Mags by the window"), 3.25);
      })
    );
  }
  if (m.id === "hotel.lobby") {
    if (p.y < 18 && p.x < 32 && !flag("clicks"))
      return once("clicks", () =>
        wc("119 120", () => {
          signal("lobby", () => wc(122));
        })
      );
  }
  if (m.id === "hotel.ballroom" && p.x < 9 && p.y < 16)
    once("dog", () => message("C • Sneak   Keep left of the desk"));
  if (m.id === "hotel.subbasement" && dist(p, marker(rota)) < 5 && !flag("mark"))
    return shiftBoard();
  if (m.id === "hotel.upper" && flag("demo") && p.x < 26)
    once("roof", () => signal("roof", () => message("P • Photograph the van below the roof")));
}
function shiftBoard() {
  p.flags.mark = true;
  done();
  say("pro.07.mark", () => message("P • The last name on the board"));
}
function demolition() {
  p.flags.demo = true;
  p.sneak = false;
  shake = 0.35;
  fx("plaster_fall");
  done();
  say("pro.08.engines wc.escape", () =>
    playMoment(
      "goodbye",
      () => {
        companion = null;
        message("Run southeast • Lift cables");
      },
      2.35
    )
  );
}
function glideOut() {
  if (!seen("hotel_09")) return message("Get a picture of that van first");
  go = { x: p.x, time: 0 };
  walk = [];
  keys.clear();
}
function morning() {
  event("demolition");
  atDawn();
}
