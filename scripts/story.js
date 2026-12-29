const trainPassing = () => !!p && p.train >= 44;
const lastIssue = () => p.issues.at(-1);
const pasted = () => p.walls.some((w) => w.issue === p.issues.length - 1);
const booked = () => p.issues.length === p.day;
const gateOut = {
  "t.race": "y.tow",
  "t.gate": "y.lane",
  "t.hole": "y.picker",
  "t.wicket": "y.wicket"
};
function objective() {
  const at = (x, y, text) => ({ x, y, text }),
    to = (id, text) => ({ ...marker(id), text }),
    spot = (id, text) => ({ ...place(id), text });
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
    if (p.day === 3)
      return flag("receipt") ? spot("home", "Go upstairs • Home") : spot("ma", "The rent • See Ma");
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
    if (!flag("brief")) return spot("pip", "The Lint Trap • Show Pip the van");
    return spot("east", "Head east to Tannery Lane");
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
            flag("mark") ? "P • Get the seal and her mark" : "Follow the pipes to the iron door"
          );
    case "hotel.upper":
      if (!flag("demo")) return to("u.shaft", "Explore the rooms • Lift to lobby");
      return seen("hotel_09")
        ? to("u.glide", "West edge • Space to glide")
        : at(12, 26, "P • The van below the roof");
    case "nest_loft":
      if (p.day === 3)
        return flag("receipt")
          ? at(25, 7, "P • Look back")
          : to("n.door", "Sunday • Rent due at Ma's");
      if (!booked())
        return flag("develop" + p.day)
          ? at(9, 8, "Zine desk • Make Issue " + (p.day - 1))
          : at(3, 8, "Darkroom • Develop the film");
      if (p.day === 2 && flag("answer"))
        return !p.hung
          ? at(21, 8, "One for the wall")
          : !flag("call")
            ? at(27, 9, "A message on the phone")
            : at(23, 9, "Bed • Let the city read");
      return to("n.door", p.day === 1 && !flag("tea") ? "Downstairs • Meet Mags" : "Rookery Row");
    case "nest_perch":
      return to("p.loft", "Back downstairs");
    case "lint_trap":
      return !flag("brief")
        ? to("npc.pip", "Show Pip the photograph")
        : to("lt.door", "Out to the street");
    case "tannery_lane":
      if (flag("returned"))
        return flag("staff") && seen("tannery_09") && !flag("reward")
          ? to("npc.tomas", "Show Tomas his ghost")
          : to("t.west", "Head west for home");
      if (!flag("metTomas")) return to("npc.tomas", "Tomas • Ask about the tannery");
      return to(flag("staff") ? "t.wicket" : "t.gate", "Choose a way inside • A to D");
    case "tannery.yard":
      if (seen("tannery_08"))
        return to(
          p.x < 7 && p.route !== "t.race" ? "y.tow" : p.route !== "t.gate" ? "y.lane" : "y.picker",
          "Find a different way out"
        );
      if (p.x < 6) return to("y.culvert", "Culvert • Up through the basement");
      if (p.x < 28 && flag("staff")) return to("y.staff", "Staff door • Watch for guards");
      return to("y.load", "Get inside • Loading bay");
    case "tannery.vathall":
      if (seen("tannery_08")) return to("v.load", "Through the loading bay");
      return seen("tannery_07") && seen("tannery_01")
        ? to("v.stairs_down", "Downstairs • Find the hatch")
        : to("v.stairs_up", "Upstairs • Catwalks and office");
    case "tannery.catwalks":
      if (!flag("family")) return at(32, 24, "Southeast • Photo under the mug");
      if (!seen("tannery_07")) return at(34, 23, "P • Photograph the purchase letter");
      if (!seen("tannery_01")) return at(22, 14, "P • Match the vats to the old print");
      return to("c.stairs", "Stairs • Down to the basement");
    case "tannery.basement":
      if (!seen("tannery_01") || !seen("tannery_07"))
        return to("b.up", "Office above • Take the stairs");
      if (!seen("tannery_08")) return at(20, 3, "P • Check the second door");
      return to(p.route === "t.race" ? "b.up" : "b.culvert", "Find another way out");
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
    if (!p.day) return [place(p.stage)];
    let all = ["ma", "home", "pip", "phone", "stall"].map(place);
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
  const arr = [...m.connections, ...(special[m.id] || []).filter((o) => o.kind !== "subject")];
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
    if (o.id === "hotel.prop.06" && !flag("mark")) return doorScene();
    if (!p.notes.includes(o.id)) p.notes.push(o.id);
    save();
    return talk("bo", notes[o.id] || o.name);
  }
  if (o.kind === "item" || o.kind === "shiny") return chooseItem(o);
  if (isHome()) return station(o.id);
  if (street()) return streetAction(o);
  if (o.id === "npc.pip") return pip();
  if (o.id === "npc.tomas") return tomas();
  if (o.id === "npc.dee") {
    const goods = Object.keys(p.items).filter(
      (id) => p.items[id] === "take" && !p.sold.includes(id) && Number(items[id].sell_value) > 0
    );
    return optionMenu("Dee • The Pickers", [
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
  const lines = {
    "int.code_poster": "Take pictures. Leave the rest. Mind the living. Nobody goes in alone.",
    "int.zine_rack": "Someone folded the corner of my ballroom spread. First reader.",
    "int.gas_door": "That air stings. I'll stay this side of the seal.",
    "int.vantage":
      "Four ways in. Left to right, a culvert, a staff gate, a big fence and a hole in it."
  };
  talk("bo", lines[o.id] || "Everybody saw the demolition. Nobody saw an owl.");
}
function travel(o) {
  const [name, to, x, y] = links[o.id],
    id = o.id;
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
  if (id === "n.door" && !booked() && p.day !== 3) return say("c1.02.leave");
  if (["t.wicket", "y.staff", "y.wicket", "v.staff"].includes(id) && !flag("staff"))
    return message("Locked • Talk to Tomas");
  if (id.startsWith("t.") && id !== "t.west") p.route = id;
  if (flag("shift") && id === gateOut[p.route]) return say("out.way");
  if (id === "l.pipe" || id === "s.shaft") fx("liftcable_climb");
  enter(to, x, y);
}
function streetAction(o) {
  const pay = (n, stage) => {
    p.marks += n;
    fx("coins");
    done(stage, "+" + n + " Marks");
  };
  switch (o.id) {
    case "stall":
      if (p.day) return ask("stall");
      return reply("op.01", "op.01.stall", () => {
        p.pendingPose = true;
        pay(3, "pell");
        companion = { x: 36, y: 15, face: point(1, 0) };
        say("rd.m1 rd.m2 rd.m3 rd.m4 rd.m5 rd.p1 rd.p2", takeThursday);
      });
    case "pell":
      return flag("pellHint")
        ? deliverPell()
        : say("rd.pell1", () => {
            p.flags.pellHint = true;
            message("Space • Climb to Mrs Pell");
          });
    case "pip":
      if (p.day) return enter("lint_trap", 5, 10);
      return still("sign_closed_sock", "CLOSED. SOCK.", () =>
        say("rd.pip1 rd.pip2 rd.pip3", () => done("gap"))
      );
    case "gap":
      fx("bo_squeeze");
      return say("rd.pip4 rd.pip5", () => pay(3, "ma"));
    case "ma":
      if (p.day) return teaShop();
      return say("op.02.tab op.02.tab2 op.02.ma", () =>
        notice(
          "Rent notice",
          ["Rookery Row • Top floor", "80 Marks → 120 Marks", "Due Sunday • New owner"],
          () =>
            say("op.02.bo op.02.eat op.02.till", () => {
              p.train = 44;
              fx("train_pass");
              fx("cups_rattle");
              chapter("", "The train swallows the rest.", "", () =>
                reply("op.02", "op.02.till2", () =>
                  reply("op.03", "op.03.face", () =>
                    say("op.03.plan op.03.plan2 op.03.go op.03.go2", () => done("west"))
                  )
                )
              );
            })
        )
      );
    case "west":
      p.flags.camera = true;
      p.stage = "hotel";
      p.film = 5;
      return enter("hotel.lobby", 18, 24);
    case "home":
      if (p.day === 3 && !flag("receipt")) return message("See Ma first");
      if (flag("returned") && p.day === 1) {
        p.day = 2;
        p.stage = "saturday";
      }
      enter("nest_loft", 28, 7);
      if (p.day === 3) ending();
      else if (!booked())
        chapter("Saturday", "Two doors. Same seal.", "Time for Issue One.", () => {});
      return;
    case "phone":
      fx("phone_ringing");
      return say("tel.mags1 tel.mags2");
    case "east":
      return enter("tannery_lane", 1, 10);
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
        playMoment("waltz", () => message("This time we stayed dry."), 3.25);
      })
    );
  }
  if (m.id === "hotel.lobby") {
    if (p.y < 18 && p.x < 32 && !flag("clicks"))
      return once("clicks", () =>
        say("clk.1", () => {
          fx("VOX_mags_clicks_near");
          say("clk.2 clk.3 clk.4");
        })
      );
    if (p.y < 15 && p.y > 11 && p.x < 32) once("hop", () => fx("floor_creak"));
  }
  if (m.id === "hotel.ballroom" && p.x < 9 && p.y < 16)
    once("dog", () => say("pro.04.dog pro.04.how"));
  if (m.id === "hotel.subbasement" && dist(p, marker(hDoor)) < 5 && !flag("mark"))
    return doorScene();
  if (m.id === "hotel.upper" && flag("demo")) {
    if (p.x < 36) once("memory", () => message(script(seen("hotel_11") ? "run.kept" : "run.lost")));
    if (p.x < 26)
      once("roof", () => {
        fx("VOX_bo_clicks");
        say("pro.09.wait pro.09.van");
      });
  }
  if (
    m.id === "tannery.basement" &&
    dist(p, marker(tDoor)) < 5 &&
    seen("tannery_01") &&
    seen("tannery_07")
  )
    once("alone", () => {
      fx("VOX_bo_clicks");
      playMoment("quiet", () => say("pump.mark"));
    });
}
function doorScene() {
  reply("pro.07", "pro.07.see", () =>
    say("pro.07.seal seal.reply pro.07.mark pro.07.shoot", () => {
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
  chapter("", "I wait on the next roof.", "The hotel goes first.", () =>
    chapter("Friday", "Mags is late.", "She said she'd meet me downstairs.", () => {})
  );
}
