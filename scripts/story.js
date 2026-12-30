const trainPassing = () => !!p && p.train >= 44;
const lastIssue = () => p.issues.at(-1);
const pasted = () => p.walls.some((w) => w.issue === p.issues.length - 1);
const booked = () => p.issues.length === p.day;
const gateOut = {
  "t.hole": "y.picker",
  "t.wicket": "y.wicket"
};
function objective() {
  const at = (x, y, text) => ({ x, y, text }),
    to = (id, text) => ({ ...marker(id), text }),
    spot = (id, text) => ({ ...place(id), text });
  if (m.id === "union_rooms") return unionGoal();
  if (m.spot === "ashcombe") return ashObjective();
  if (street()) {
    if (!p.day)
      return {
        stall: spot("stall", "Three parcels • Umbrella stall →"),
        pell: spot("pell", "Two left • Mrs Pell, far west"),
        pip: spot("pip", "Last parcel • The Lint Trap"),
        gap: spot("gap", "Look east of the laundry"),
        ma: spot("ma", "Tea at Ma's"),
        west: spot("west", "West • Gilded Perch")
      }[p.stage];
    if (p.day === 3 && !booked()) return spot("union", "East • Union Rooms to print Issue Two");
    if (p.day === 3)
      return flag("receipt")
        ? spot("pawn", "East • Pawn & Loan")
        : !flag("queue")
          ? spot("ma", "Ma's • Take Issue Two to the queue")
          : seen("hooks") && !flag("repair")
            ? spot("pell", "Take Mrs Pell her picture")
            : spot("ma", "Pay Ma by six • " + p.marks + "/120");
    if (flag("returned") && !booked()) return spot("home", "Home • Develop the film");
    if (p.day === 1 && !flag("tea")) return spot("ma", "Mags said she'd meet me at Ma's");
    if (!pasted())
      return {
        ...[walls[4], ...walls].find((w) => !p.walls.some((a) => a.id === +w.id.slice(4))),
        text: "Paste a copy on a bare wall"
      };
    if (p.day === 2)
      return !flag("answer")
        ? { ...walls[p.walls[0].id], text: "Someone wrote back • Issue Zero" }
        : spot("home", "Head home • Pick a print");
    if (!flag("union")) return spot("union", "Show the club • Union Rooms, past Pawn & Loan");
    if (!flag("brief")) return spot("pip", "The Lint Trap • Show Pip the van");
    if (!flag("request")) return spot("pell", "A request • Mrs Pell, far west");
    return spot("east", "Saturday • Tannery Lane");
  }
  switch (m.id) {
    case "hotel.lobby":
      if (p.x > 32 && p.y > 7) return to("l.pipe", "E • Climb the drainpipe");
      if (p.y > 21) return at(18, 21, "Through the gate or east to the pipe");
      if (p.y >= 10)
        return at(15, 8, p.y < 14 ? "Space + ↑ at the cracked boards" : "Follow the carpet north");
      return to("l.doors", seen("hotel_01") ? "Back to the ballroom" : "Grand doors • Ballroom");
    case "hotel.ballroom":
      if (!seen("hotel_01")) return at(24, 18, "P • Look through Mags's camera");
      if (!seen("hotel_07")) return at(27, 22, "P • Mags by the window");
      return p.x > 6.6
        ? at(6, 9, p.film ? "Explore or head NW to the stairs" : "Head northwest to the stairs")
        : to("b.stairs", "C • Keep left past Chief");
    case "hotel.subbasement":
      return flag("demo")
        ? to("s.shaft", "Shift • Run southeast for the lift")
        : at(
            25,
            3,
            flag("mark")
              ? "P • Get the time and Chief's name"
              : "Follow the pipes to the shift board"
          );
    case "hotel.upper":
      if (!flag("demo")) return to("u.shaft", "Explore the rooms • Lift to lobby");
      return seen("hotel_09")
        ? to("u.glide", "West edge • Space to glide")
        : at(12, 26, "P • The van below the roof");
    case "nest_loft":
      if (p.day === 3 && flag("develop3"))
        return to(
          "n.door",
          booked() ? "Issue Two • Down to Ma's" : "Downstairs • Print at the Union Rooms"
        );
      if (!booked())
        return flag("develop" + p.day)
          ? at(9, 8, "Zine desk • Make Issue " + (p.day - 1))
          : at(3, 8, "Darkroom • Develop the film");
      if (p.day === 2 && flag("answer"))
        return !p.hung
          ? at(21, 8, "One for the wall")
          : !flag("call")
            ? at(27, 9, "The phone is ringing")
            : at(23, 9, "Pack for Hill Road • By the bed");
      return to("n.door", p.day === 1 && !flag("tea") ? "Downstairs • Meet Mags" : "Rookery Row");
    case "nest_perch":
      return to("p.loft", "Back downstairs");
    case "lint_trap":
      return !flag("brief") && flag("union")
        ? to("npc.pip", "Show Pip the photograph")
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
          "Use the other exit • Warn Tomas"
        );
      if (p.route === "t.hole" && !flag("metDee")) return to("npc.dee", "Dee • By the loading bay");
      return flag("staff") && p.x < 28
        ? to("y.staff", "Staff door • Watch for the dog")
        : to("y.load", "Inside through the loading bay");
    case "tannery.vathall":
      if (dated())
        return to(flag("staff") && p.route === "t.hole" ? "v.staff" : "v.load", "Go back outside");
      if (flag("request") && !seen("hooks") && !flag("skipHooks"))
        return at(7, 24, "P • Mrs Pell's hooks or go upstairs");
      return to("v.stairs_up", "Upstairs • Catwalks and office");
    case "tannery.catwalks":
      if (!flag("family")) return at(32, 24, "Southeast • Photo under the mug");
      if (!seen("tannery_07")) return at(34, 23, "P • Photograph the purchase letter");
      if (!seen("tannery_01")) return at(22, 14, "P • Match the vats to the old print");
      if (!dated()) return at(33, 26, "P • The dates on the office desk");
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
    if (!p.day) return [place(p.stage), place("pawn")];
    let all = ["ma", "home", "pip", "phone", "stall"].map(place);
    if (p.day === 3) return ["union", "ma", "pell", "pawn", "pip", "stall", "home"].map(place);
    if (flag("union") || (flag("tea") && pasted())) all.push(place("union"));
    if (p.day === 1 && flag("brief")) all.push(place("pell"));
    if (p.day === 1 && flag("brief") && !flag("returned")) all.push(place("east"));
    if ((booked() && (flag("tea") || p.day === 2)) || p.day === 3)
      for (const w of walls) {
        const n = +w.id.slice(4);
        if (p.walls.some((a) => a.id === n)) all.push({ ...w, label: "Read the wall" });
        else if (p.day !== 3) all.push(w);
      }
    return all;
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
    return message("Move closer • X walks the trail", 1.6);
  }
  if (o.kind === "exit") return travel(o);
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
      ...(flag("helped") ? [] : [[script("dee.help"), helpDee]]),
      ...(!flag("helped") && !flag("deal") ? [[script("dee.bargain"), bargain]] : []),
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
    if (!flag("bellHint") && companion) {
      p.flags.bellHint = true;
      return say("roll.desk", () => interact(o));
    }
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
      return say("roll.piano", () => interact(o));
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
  if (id === "g.chute" || id === "g.fanlight" || id === "g.coal") p.ingress = id;
  if (id === "t.stair" && !seen("ashcombe_13")) return say("ash.early");
  if (id === "v.stairs_up" || id === "v.vat_hop") p.flags.skipHooks = true;
  if (id === "b.stairs") {
    if (!seen("hotel_07")) return say("roll.mags");
    if (!flag("commit"))
      return optionMenu("Leave the hotel rooms?", [
        [
          "Downstairs • Keep this roll",
          () => {
            p.flags.commit = true;
            p.film = 0;
            travel(o);
          }
        ],
        ["Stay a little longer", () => {}]
      ]);
  }
  if (id === "s.shaft" && !flag("demo")) return message("Follow the pipes first");
  if (id === "s.stairs") return message("The stair door has jammed");
  if ((id === "u.shaft" || id === "u.window") && flag("demo"))
    return message("The lift is full of dust");
  if (id === "u.glide") return flag("demo") ? glideOut() : message("Mags is waiting inside");
  if (id === "n.door" && !booked() && !(p.day === 3 && flag("develop3"))) return say("c1.02.leave");
  if (["t.wicket", "y.staff", "y.wicket", "v.staff"].includes(id) && !flag("staff") && !dated())
    return message("Locked • Talk to Tomas");
  if (gateOut[id]) {
    if (dated()) return message("Time to get the warning out");
    p.route = id;
  }
  if (flag("shift") && id === gateOut[p.route]) return say("out.way");
  if (id === "l.pipe" || id === "s.shaft") fx("liftcable_climb");
  enter(to, x, y);
  if (id === "lt.door" && flag("brief") && !flag("rowTalk")) {
    p.flags.rowTalk = true;
    return say("mags.ask mags.row mags.gone", () => done());
  }
  if (id === "t.stair" && !flag("stairClicks")) {
    p.flags.stairClicks = true;
    return signal("ward", () => say("ash.return", () => done()));
  }
  if (m.id === "tannery_lane" && flag("returned") && seen("hooks") && !flag("hinge")) {
    p.flags.hinge = true;
    return still("school_coat_hooks", caption.hooks, () =>
      say("pell.tomas pell.stuck pell.hinge", () => done())
    );
  }
}
function streetAction(o) {
  const pay = (n, stage) => {
    p.marks += n;
    fx("coins");
    done(stage, "+" + n + " Marks");
  };
  switch (o.id) {
    case "union":
      return enter("union_rooms", 4.5, 7);
    case "pawn":
      return pawnWindow();
    case "stall":
      if (p.day) return ask("stall");
      return reply("op.01", "op.01.stall", () => {
        p.pendingPose = true;
        pay(3, "pell");
        companion = { x: 36, y: 15, face: point(1, 0) };
        say("rd.m1 rd.m2 rd.m3 rd.m4 rd.m5 rd.p1 rd.p2", takeThursday);
      });
    case "pell":
      if (p.day === 3) return fixHinge();
      if (p.day) return requestHooks();
      return flag("pellHint")
        ? deliverPell()
        : say("rd.pell1", () => {
            p.flags.pellHint = true;
            message("Space • Climb to Mrs Pell");
          });
    case "pip":
      if (p.day === 3)
        return booked() ? say("ash.sale") : message("Union Rooms • East of Pawn & Loan");
      if (p.day) return enter("lint_trap", 5, 10);
      return still("closedFour", script("pip.sign"), () =>
        say("rd.pip1 rd.pip2 rd.pip3", () => done("gap"))
      );
    case "gap":
      fx("bo_squeeze");
      return say("rd.pip4 rd.pip5", () => pay(3, "ma"));
    case "ma":
      if (p.day === 3 && !booked()) return message("Kit is waiting at the Union Rooms • East");
      if (p.day) return teaShop();
      return rentNotice();
    case "west":
      p.flags.camera = true;
      p.stage = "hotel";
      p.film = 5;
      return enter("hotel.lobby", 18, 24);
    case "home":
      if (flag("returned") && p.day === 1) {
        p.day = 2;
        p.stage = "saturday";
      }
      enter("nest_loft", 28, 7);
      if (p.day === 2 && !booked())
        chapter("Saturday", script("sat.1"), "Time for Issue One.", () => {});
      return;
    case "phone":
      fx("phone_ringing");
      return say("tel.mags1 tel.mags2");
    case "east":
      if (!flag("union")) return message("Take your first issue to the Union Rooms");
      if (!flag("request")) return requestHooks();
      if (flag("saturday")) return enter("tannery_lane", 1, 10);
      p.flags.saturday = true;
      return chapter("Saturday", "Halvorsen & Daughters", script("sat.van"), () =>
        enter("tannery_lane", 1, 10)
      );
    default:
      return paste(+o.id.slice(4));
  }
}
function deliverPell() {
  fx("bo_climb_pipe");
  p.flags.ladder = true;
  say("rd.pell2 rd.pell3", () => {
    p.flags.ladder = false;
    p.marks += 2;
    fx("coins");
    shareBiscuit();
  });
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
  fx(id === "312" ? "key_312" : "floor_creak");
  say(id === "312" ? "rm.key" : id === "porter" ? "rm.hole" : "rm.ledge", open);
}
function storyCheck() {
  const once = (id, fn) => {
    if (!flag(id)) {
      p.flags[id] = true;
      fn();
    }
  };
  if (street() && !p.day && Math.abs(p.x - 31) < 1 && !flag("windowSeen")) return pawnWindow();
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
      say("dance.1 dance.2 dance.3", () => {
        fx("VOX_mags_clicks_near");
        playMoment("waltz", () => message("P • Mags by the window"), 3.25);
      })
    );
  }
  if (m.id === "hotel.lobby") {
    if (p.y < 18 && p.x < 32 && !flag("clicks"))
      return once("clicks", () =>
        say("clk.1", () => {
          signal("lobby", () => say("clk.3 clk.4"));
        })
      );
    if (p.y < 15 && p.y > 11 && p.x < 32) once("hop", () => fx("floor_creak"));
  }
  if (m.id === "hotel.ballroom" && p.x < 9 && p.y < 16)
    once("dog", () => say("pro.04.dog pro.04.how"));
  if (m.id === "hotel.subbasement" && dist(p, marker(rota)) < 5 && !flag("mark"))
    return shiftBoard();
  if (m.id === "hotel.upper" && flag("demo")) {
    if (p.x < 36) once("memory", () => message(script(seen("hotel_11") ? "run.kept" : "run.lost")));
    if (p.x < 26)
      once("roof", () => {
        fx("VOX_bo_clicks");
        say("pro.09.wait pro.09.van seed.roof");
      });
  }
}
function shiftBoard() {
  reply("pro.07", "pro.07.see", () =>
    say("rota.time rota.name pro.07.mark pro.07.shoot", () => {
      p.flags.mark = true;
      done();
    })
  );
}
function demolition() {
  p.flags.demo = true;
  p.sneak = false;
  shake = 0.35;
  fx("plaster_fall");
  done();
  say("pro.08.engines", () =>
    reply("pro.08", "pro.08.ask", () =>
      say("pro.08.go", () =>
        playMoment(
          "goodbye",
          () => {
            companion = null;
            message("Run southeast • Lift cables");
          },
          2.35
        )
      )
    )
  );
}
function glideOut() {
  if (!seen("hotel_09")) return message("Get a picture of that van first");
  go = { x: p.x, time: 0 };
  fx("bo_glide_loop");
  walk = [];
  keys.clear();
}
function morning() {
  go = null;
  event("demolition");
  p.day = 1;
  p.stage = "friday";
  p.film = 12;
  enter("nest_loft", 21, 8);
  chapter("", script("night.roof"), script("night.wait"), () =>
    chapter("Friday", script("fri.late"), script("fri.meet"), () => {})
  );
}
