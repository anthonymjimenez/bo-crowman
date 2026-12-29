// Use the packaged game code and the actual foot collider, including hops and patrols.
function playtest(snap = () => {}) {
  const results = [];
  const check = (test, label) => {
    if (!test)
      throw Error(
        label +
          " " +
          JSON.stringify([
            m?.id,
            p?.stage,
            p?.x,
            p?.y,
            menu?.kind,
            menu?.line,
            aim?.id,
            focus?.text,
            nearby().map((o) => o.id)
          ])
      );
  };
  function capture(n) {
    render();
    snap(n);
  }
  function skip() {
    for (let i = 0; i < 40 && menu; i++) {
      render();
      const kind = menu.kind;
      if (kind === "encounter" || kind === "talk") activate(0);
      else if (
        ["still", "chapter", "compare", "notice", "letter", "wall", "spread", "contact"].includes(
          kind
        )
      )
        back();
      else if (kind === "lens") {
        magnify();
        magnify();
      } else break;
    }
  }
  function visit(dest) {
    const goal = typeof dest === "string" ? interactive().find((o) => o.id === dest) : dest;
    check(goal, "No marker " + dest);
    for (
      let tries = 0;
      tries < 12 && dist(p, goal) > (typeof dest === "string" ? 1.5 : 0.3);
      tries++
    ) {
      skip();
      navigateTo(goal, false);
      for (let j = 0; j < 3600 && (walk.length || flight); j++) {
        if (menu) break;
        update(1 / 60);
      }
    }
    skip();
    check(dist(p, goal) < 1.86, "Cannot reach " + JSON.stringify(goal));
    render();
    if (typeof dest === "string") interact(goal);
  }
  function pass(id, room) {
    visit(id);
    skip();
    check(m.id === room, id + " did not lead to " + room);
  }
  function pic(x, y, id, wait = 0) {
    visit(point(x, y));
    check(
      candidates().some((o) => o.id === id),
      "Missing " + id + " at " + JSON.stringify(candidates())
    );
    capture("at_" + id);
    press("p");
    for (let i = 0; i < 8 && aim && aim.id !== id; i++) press("tab");
    skip();
    check(aim?.id === id, "Expected " + id);
    if (wait) {
      updateAim(0.5);
      capture("first");
      updateAim(wait - 0.5);
    }
    capture(id);
    press("enter");
    skip();
    check(seen(id), "No photo of " + id);
  }
  function align() {
    check(aim?.match, "No alignment puzzle");
    render();
    press("enter");
    check(aim && !aim.locked, "Accepted a misaligned frame");
    moveAim(-aim.dx, -aim.dy);
    check(aim.locked, "Alignment did not snap");
    render();
    press("enter");
    skip();
  }
  function issue(n) {
    visit("film");
    capture("film" + n);
    skip();
    visit("desk");
    check(menu.kind === "desk", "Desk");
    capture("desk" + n);
    if (!n) {
      activate(0);
      activate(1);
      activate(2);
    } else {
      activate(3);
      press("p");
      shiftIndex(2);
    }
    check(menu.kind === "cover", "Cover");
    capture("cover" + n);
    activate();
    check(lastIssue().page.length === 3 + n, "Wrong page count");
    capture("zine" + n);
    shiftIndex(1);
    render();
    shiftIndex(1);
    render();
    skip();
    results.push("Issue " + n + " paid " + lastIssue().earnings);
  }
  title();
  capture("title");
  check(scoreName() === "Marrowgate", "Title music");
  newGame();
  capture("intro");
  skip();
  capture("row");
  visit("stall");
  capture("stall");
  skip();
  visit("pell");
  capture("pell");
  skip();
  press(" ");
  skip();
  visit("pip");
  skip();
  visit("gap");
  skip();
  visit("ma");
  skip();
  check(p.marks === 12 && p.stage === "west", "The rent");
  pass("west", "hotel.lobby");
  capture("lobby");
  visit(point(18, 17));
  visit(point(15, 12));
  capture("gap");
  visit(point(15, 8));
  check(p.y < 10, "Hop");
  pass("l.doors", "hotel.ballroom");
  capture("ballroom");
  pic(24, 20, "hotel_01", 8.3);
  check(photo("hotel_01").pic === "hotel_01_mags", "Mags missed her cue");
  resume();
  check(aim?.match, "Resume lost match");
  capture("match");
  align();
  press("c");
  check(scoreName() === "Featherfoot", "Sneak music missing");
  press("escape");
  check(scoreName() === "Marrowgate", "Leak");
  back();
  press("c");
  pic(27, 22, "hotel_07");
  pic(16, 9, "hotel_02");
  pic(34, 23, "hotel_05");
  pic(21, 21, "hotel_08");
  pass("b.doors", "hotel.lobby");
  pic(13, 1, "hotel_03");
  visit("bell");
  skip();
  pass("l.shaft", "hotel.upper");
  visit("312");
  skip();
  capture("bedroom");
  check(menu?.kind === "bedroom", "Closed room");
  activate();
  check(aim?.id === "hotel_10", "Missed bedroom");
  render();
  press("enter");
  skip();
  check(seen("hotel_10") && p.film === 0, "Five frames");
  pass("u.shaft", "hotel.lobby");
  pass("l.doors", "hotel.ballroom");
  press("c");
  visit(point(7, 9));
  visit(point(2, 9));
  visit(point(2, 20));
  visit("b.stairs");
  render();
  activate();
  skip();
  check(m.id === "hotel.subbasement" && scoreName() === "Marrowgate", "Basement");
  pic(25, 3, "hotel_06");
  pass("s.shaft", "hotel.upper");
  pic(12, 26, "hotel_09");
  visit("u.glide");
  for (let i = 0; i < 100; i++) update(1 / 60);
  skip();
  check(isHome() && p.photos.length === 9, "Hotel escape");
  capture("friday");
  issue(0);
  pass("n.door", "rookery_row");
  visit("ma");
  skip();
  visit("wall4");
  skip();
  pass("pip", "lint_trap");
  capture("lint");
  visit("npc.pip");
  skip();
  capture("shop");
  activate(0);
  skip();
  check(flag("brief"), "No brief");
  pass("lt.door", "rookery_row");
  pass("east", "tannery_lane");
  capture("lane");
  visit("npc.tomas");
  skip();
  capture("tomas");
  activate(0);
  skip();
  check(flag("staff") && aim?.id === "lane_01_tomas", "Portrait");
  updateAim(3);
  shoot();
  skip();
  pass("t.wicket", "tannery.yard");
  capture("yard");
  if (!p.sneak) press("c");
  pass("y.staff", "tannery.vathall");
  pass("v.stairs_up", "tannery.catwalks");
  capture("cats");
  visit("family");
  skip();
  pic(34, 24, "tannery_07");
  pic(21, 12, "tannery_01");
  resume();
  align();
  pass("c.stairs", "tannery.vathall");
  pass("v.stairs_down", "tannery.basement");
  pic(20, 3, "tannery_08");
  pass("b.culvert", "tannery.yard");
  pass("y.tow", "tannery_lane");
  pass("t.west", "rookery_row");
  pass("home", "nest_loft");
  issue(1);
  pass("n.door", "rookery_row");
  visit("wall1");
  skip();
  visit("wall4");
  capture("reply");
  check(menu.line === script("ans.ball"), "Wrong reply");
  skip();
  pass("home", "nest_loft");
  visit("wall");
  skip();
  activate(1);
  visit("phone");
  skip();
  check(p.hung === "hotel_07" && flag("call"), "Personal wall");
  visit("rest");
  skip();
  capture("sunday");
  visit("ma");
  skip();
  check(flag("receipt"), "Rent");
  visit("home");
  render();
  activate();
  capture("letter");
  activate();
  capture("window");
  skip();
  press("p");
  capture("last");
  align();
  check(p.finished, "Ending failed");
  capture("done");
  results.push("Sunday and Saint Bramble's");
  check(!("flash" in saved), "Saved a frame clock");
  const safe = saved;
  const final = structuredClone(p);
  for (const [route, exit] of Object.entries(gateOut)) {
    const [name, room, x, y] = links[route];
    p = structuredClone(final);
    p.preview = true;
    p.route = route;
    p.day = 1;
    p.flags.staff = route === "t.wicket";
    enter(room, x, y, true);
    const ok = (id) => {
      const a = marker(id),
        q = pathTo(p, a, 1.4);
      return dist(q.at(-1) || p, a) < 1.85;
    };
    check(ok(exit), route + " missing exit");
    check(
      ok(route === "t.race" ? "y.culvert" : route === "t.wicket" ? "y.staff" : "y.load"),
      route + " blocked entry"
    );
    check(
      ok(route === "t.gate" ? "y.picker" : "y.lane") || route === "t.race",
      route + " blocked alternate exit"
    );
  }
  results.push("Four tannery routes");
  enter("hotel.ballroom", 4, 13, true);
  startEncounter(guards[0]);
  render();
  check(menu.kind === "encounter" && menu.options.length === 6, "Chief standoff");
  endEncounter(menu, "win");
  skip();
  check(guards[0].dismissed, "Chief was not dismissed");
  p.flags["ask.tomas"] = false;
  p.photos = p.photos.filter((a) => a.id !== "lane_01_tomas");
  enter("tannery_lane", 9, 7, true);
  raiseCamera("lane_01_tomas");
  check(!aim, "Consent bypass");
  p.day = 3;
  p.marks = 11;
  p.flags.receipt = false;
  enter("rookery_row", 10, 15, true);
  interact(place("ma"));
  skip();
  check(flag("receipt") && !p.paid && p.marks === 0, "Short-rent path");
  results.push("Standoff, consent and short rent");
  enter("hotel.lobby", 18, 24, true);
  const pipe = marker("l.pipe");
  check(dist(pathTo(p, pipe, 1.4).at(-1), pipe) < 1.85, "Hotel pipe");
  for (const [id, room] of Object.entries(maps)) {
    const q = room.connections[0];
    enter(id, q?.x || 8, q?.y || 8, true);
    render();
    mapScreen();
  }
  for (const [id, theme] of Object.entries(coverLines)) {
    if (id.startsWith("hotel")) check(script("ans." + theme), "Missing cover reply");
    else check(script("let." + theme), "Missing letter");
  }
  results.push("Both hotel entrances, all maps and cover replies");
  title();
  newGame(true);
  skip();
  press("p");
  updateAim(0.45);
  shoot();
  skip();
  align();
  check(
    photo("hotel_01").pic === "hotel_01" && saved === safe,
    "Preview overwrote save or missed early frame"
  );
  resume();
  check(p.finished, "Resume epilogue");
  spread(p.issues[0], title);
  return results;
}
