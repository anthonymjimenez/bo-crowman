// Use the packaged game code and the actual foot collider, including hops and patrols.
function playtest(snap = () => {}) {
  const results = [];
  let alternate = false;
  const spring = () => ({ ...structuredClone(saved), preview: true });
  const replay = (state) => {
    saved = structuredClone(state);
    resume();
  };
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
    snap(alternate ? "alt_" + n : n);
  }
  function skip() {
    for (let i = 0; i < 96 && menu; i++) {
      render();
      const kind = menu.kind;

      if (
        menu.id &&
        [
          "wc.104",
          "wc.14",
          "wc.72",
          "wc.119",
          "wc.305",
          "wc.315",
          "wc.340",
          "wc.354",
          "wc.416",
          "wc.38",
          "wc.427",
          "wc.193",
          "wc.34",
          "wc.6",
          "wc.178",
          "wc.280",
          "wc.314",
          "wc.124",
          "wc.366",
          "wc.424",
          "pawn.pair"
        ].includes(menu.id)
      )
        capture(menu.id);
      if (kind === "dawn") {
        capture("roofBefore");
        t += 2.1;
        capture("roofDust");
        t += 3;
        capture("roofAfter");
        back();
        continue;
      }
      if (menu.id === "wc.368") {
        menu.since = t - 1;
        capture("letters");
      }
      if (kind === "notice") capture("notice-" + menu.title);
      if (kind === "still" && menu.pic) capture("still-" + menu.pic);
      if (kind === "passing") {
        if (menu.options) {
          menu.start = t - 1.35;
          capture("sixTen");
          activate(alternate ? 1 : 0);
        } else {
          menu.since = t - 0.6;
          capture(menu.choice ? "hand" : "saucer");
          back();
        }
        continue;
      }
      if (kind === "signal") {
        const before = menu;
        menu.since = t - (alternate ? 5 : 2);
        capture("listen" + menu.place);
        press("enter");
        check(menu === before && menu.taps === 1, "Lost first click");
        capture("answer" + menu.place);
        press("e");
        check(menu !== before, "Missed second click");
        continue;
      }
      if (menu.id === "wc.bell" && !alternate) {
        press("t");
        check(menu.flipped && flag("cardTurned"), "Bell's card didn't turn");
        capture("reverse");
      }

      if (kind === "memory") {
        if (menu.id === "wc.305" && !p.preview) {
          resume();
          check(menu.id === "wc.305", "Lost memory");
        }
        if (menu.id === "mem.free") capture("county");
        press("enter");
        continue;
      }
      if (kind === "options") {
        const n = menu.title;
        if (n === "Crowbar Quarterly") break;
        if (n === "One big print") capture("pin");
        const choice = {
          "The prints in your bag": alternate ? 0 : 1,
          "Keep these pages?": 0,
          "Last lift • Tannery Lane": alternate ? 1 : 0,
          "Dee • The radiator": alternate ? 1 : 0,
          Chief: alternate ? 1 : 0,
          "One big print": alternate ? 1 : 0,
          "Mags by the window": alternate ? 1 : 0,
          "The seller waits.": alternate ? 1 : 0,
          "Bell's Wedding Studio": alternate ? 2 : 1
        }[n];
        activate(n?.startsWith("Short by") && alternate ? 1 : choice || 0);
        continue;
      }
      if (kind === "album" && menu.reader) {
        capture("show-" + menu.reader);
        activate();
        continue;
      }
      if (menu.print) capture("reaction-" + menu.who);
      if (kind === "spread") {
        capture("zine");
        press("arrowright");
        capture("zine2");
        press("arrowright");
        capture("zine3");
        back();
        continue;
      }
      if (kind === "hill") capture("hill");
      if (kind === "wall" && p.day === 3) capture("newReader");
      if (kind === "still" && menu.pic === "site_dates") capture("schedule");
      if (
        kind === "options" &&
        ["One for Thursday", "Mags by the window", "Dee • Pickers"].includes(menu.title)
      )
        activate(alternate ? 1 : 0);
      else if (kind === "dissolve") {
        menu.since = t - 0.6;
        capture("march");
        menu.since = t - 4.4;
        capture("gapNow");
        back();
      } else if (kind === "encounter" || kind === "talk")
        activate(alternate && kind === "talk" && menu.options.length === 3 ? 1 : 0);
      else if (kind === "moment") {
        // Move past the previous shutter flash when skipping dialogue in the same tick.
        t += 0.25;
        menu.since =
          t - (["click", "share", "handoff", "goodbye"].includes(menu.scene) ? 0.63 : 2.6);
        if (menu.scene === "waltz") {
          for (let i = 0; i < 6; i++) {
            menu.since = t - (0.36 + i * 0.435);
            capture("beat" + i);
          }
        }
        if (!p.preview) capture(menu.scene);
        activate();
      } else if (
        ["still", "chapter", "thought", "hill", "notice", "wall", "spread", "contact"].includes(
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
    skip();
    for (let i = 0; i < 8 && aim && aim.id !== id; i++) {
      press("tab");
      skip();
    }
    skip();
    check(aim?.id === id, "Expected " + id);
    if (wait) {
      updateAim(0.5);
      capture("first");
      if (id === "hotel_01") {
        updateAim(6.4);
        check(entranceStep(aim) !== null, "Mags walk in");
        capture("entering");
        updateAim(wait - 6.9);
      } else updateAim(wait - 0.5);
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

  function doIt(id) {
    visit(id);
    skip();
  }
  function layOut(...ids) {
    check(menu?.kind === "desk", "Missing desk");
    capture("layout" + p.day);
    for (const id of ids) {
      const i = menu.roll.findIndex((a) => a.id === id);
      check(i !== -1, "Missing print " + id);
      activate(i);
    }
    capture("pinned" + p.day);
    press("p");
    skip();
  }
  title();
  capture("title");
  newGame();
  capture("intro");
  skip();
  capture("row");
  mapScreen();
  snap("mapRow");
  doIt("stall");
  check(p.marks === 7 && p.stage === "pell" && !companion, "Bad first stop");
  resume();
  doIt("pell");
  press(" ");
  skip();
  check(p.stage === "pip" && p.marks === 9, "Fire escape");
  doIt("pip");
  check(p.marks === 12, "Laundry");
  capture("laundry");
  doIt("ma");
  check(p.stage === "home" && p.trainChoice === 0 && flag("cardTurned"), "Train or card");
  pass("home", "nest_loft");
  capture("home");
  doIt("album");
  doIt("desk");
  pass("n.door", "rookery_row");
  pass("flat", "mags_flat");
  capture("flat");
  doIt("flat.bus");
  doIt("flat.wall");
  doIt("flat.bed");
  doIt("flat.shelf");
  pass("flat.door", "rookery_row");
  check(flag("camera") && !!companion && p.stage === "west", "Camera");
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
  check(p.sneak && !scoreCue(), "Sneaking started a record");
  press("escape");
  check(!scoreCue(), "Pause started a record");
  back();
  press("c");
  check(
    road.every(([x]) => flag("walk" + x)),
    "Missed walk dialogue"
  );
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
  check(seen("hotel_10") && p.film === 1, "Five frames");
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
  check(m.id === "hotel.subbasement" && !scoreCue(), "Basement");
  pic(25, 3, "hotel_06");
  pass("s.shaft", "hotel.upper");
  pic(12, 26, "hotel_09");
  visit("u.glide");
  for (let i = 0; i < 100; i++) update(1 / 60);
  skip();
  check(isHome() && p.photos.length === 9, "Hotel escape");
  capture("friday");

  doIt("film");
  check(flag("develop1") && photo("hotel_08").inverted, "Development");
  pass("n.door", "rookery_row");
  doIt("ma");
  press("i");
  check(menu?.kind === "album", "Album shortcut");
  press("g");
  check(menu?.print?.id === firstFrame, "Show print from album");
  press("enter");
  press("escape");
  pic(25, 15, "block");
  pass("pip", "lint_trap");
  doIt("npc.pip");
  pass("lt.door", "rookery_row");
  doIt("pell");
  check(p.shown.Customer.length === 2 && p.shown.Ma.length, "Sharing");
  pass("union", "union_rooms");
  doIt("ur.kit");
  pic(11, 6, "press");
  doIt("ur.len");
  doIt("ur.kit");
  check(flag("union") && p.stage === "layout", "Deal with Kit");
  capture("union");
  pass("ur.exit", "rookery_row");
  pass("home", "nest_loft");
  doIt("film");
  check(photo("block").ready && photo("press").ready, "Extra roll");
  visit("desk");
  layOut("hotel_08", "hotel_10");
  check(p.day === 2 && p.stage === "tannery", "Hotel pages");
  pass("n.door", "rookery_row");
  pass("east", "tannery_lane");
  doIt("npc.tomas");
  pass("t.wicket", "tannery.yard");
  capture("yard");
  if (!p.sneak) press("c");
  pass("y.staff", "tannery.vathall");
  pic(7, 24, "hooks");
  pass("v.stairs_up", "tannery.catwalks");
  pic(24, 2, "tannery_09");
  doIt("family");
  pic(34, 24, "tannery_07");
  pic(33, 26, "tannery_06");
  pic(21, 12, "tannery_01");
  resume();
  align();
  check(dated(), "Unmatched");
  pass("c.stairs", "tannery.vathall");
  pass("v.load", "tannery.yard");
  pass("y.picker", "tannery_lane");
  doIt("npc.tomas");
  pass("t.west", "rookery_row");
  pass("home", "nest_loft");
  visit("desk");
  layOut("hooks");
  doIt("phone");
  check(flag("call"), "Phone");
  pass("n.door", "rookery_row");
  doIt("ma");
  pass("east", "ashcombe.grounds");
  capture("grounds");
  const hill = spring();
  pic(27, 28, "ashcombe_01");
  press("c");
  pass("g.fanlight", "ashcombe.hall");
  capture("grandStairs");
  pass("h.stair", "ashcombe.corridor");
  pic(2, 4, "ashcombe_03");
  pic(23, 6, "ashcombe_08");
  pass("c.hall", "ashcombe.rechall");
  capture("rec");
  pic(26, 8, "ashcombe_06");
  pass("r.doors", "ashcombe.corridor");
  pass("c.ward", "ashcombe.ward");
  pic(5, 4, "ashcombe_07");
  pass("w.tower", "ashcombe.tower");
  capture("tower");
  visit(point(8, 10));
  capture("clockWorks");
  visit("ash.item.roll");
  skip();
  check(flag("roll"), "No film");
  pic(8, 15, "ashcombe_13");
  pass("t.stair", "ashcombe.ward");
  pass("w.chute", "ashcombe.grounds");
  pass("outside", "nest_loft");
  capture("sunday");

  doIt("film");
  resume();
  align();
  check(flag("develop3") && seen("frame12"), "Lost the roll");
  pass("n.door", "rookery_row");
  pass("union", "union_rooms");
  doIt("ur.kit");
  visit("ur.press");
  layOut("ashcombe_06");
  check(menu?.kind === "cover", "Missing cover");
  capture("cover");
  activate();
  skip();
  check(booked() && p.issues.length === 1 && p.pages.flat().length === 8, "Bad print run");
  const pressSave = structuredClone(saved);
  doIt("ur.len");
  check(p.stage === "rent", "Meeting");
  pass("ur.exit", "rookery_row");
  doIt("ma");
  check(flag("receipt"), "Rent");
  capture("pawn");
  doIt("pawn");
  check(aim?.id === "lastThursday", "Final portrait");
  capture("lastThursday");
  press("enter");
  skip();
  check(p.finished && menu?.title === "Crowbar Quarterly", "Incomplete");
  capture("end");
  const end = saved;
  results.push({
    day: p.day,
    issue: lastIssue(),
    shares: p.shown,
    fund: p.fund,
    paid: p.paid,
    photos: p.photos.length
  });
  check(p.paid && p.fund === 120, "Expected a full run to pay the rent");
  alternate = true;
  // Revisit the same press run. Give away the last copy and keep Dee's fee for food.
  replay(pressSave);
  skip();
  check(
    p.stage === "rent" && lastIssue().sales === 48 && p.flags.freeCopy,
    "Give Chief his copy"
  );
  pass("ur.exit", "rookery_row");
  doIt("stall");
  doIt("stall");
  check(lastIssue().sales === 49, "Sold a fifty-first copy");
  doIt("ma");
  check(!p.paid && flag("receipt") && p.arrears === 1 && p.pocket === 10, "Short ending");
  doIt("pawn");
  resume();
  check(aim?.id === "lastThursday", "Return to last shot");
  press("enter");
  skip();
  check(p.finished && !p.paid && p.wedding === "Call", "One more week");
  results.push("One Mark short, offered an extension, and resumed the last portrait");
  replay(hill);
  pass("g.chute", "ashcombe.ward");
  pass("w.tower", "ashcombe.tower");
  doIt("ash.item.roll");
  check(flag("roll"), "Laundry route");
  replay(hill);
  pass("g.coal", "ashcombe.basement");
  pass("b.stair", "ashcombe.hall");
  results.push("All three Ashcombe entrances");
  newGame();
  skip();
  doIt("pip");
  resume();
  check(
    p.marks === 7 && p.stage === "stall" && !interactive().some((o) => o.id === "pip"),
    "First parcel at laundry"
  );
  doIt("pell");
  press(" ");
  skip();
  doIt("stall");
  check(p.marks === 12 && p.stage === "ma", "Flexible parcel order");
  doIt("ma");
  check(p.trainChoice === 1, "Alternate six-ten");
  newGame();
  skip();
  doIt("pell");
  press(" ");
  skip();
  check(p.stage === "stall" && p.marks === 6 && flag("thursday"), "Pell first");
  results.push("All three opening stops and both train choices");
  saved = end;
  fridayPreview();
  skip();
  check(saved === end && p.stage === "club", "Friday preview saved");
  resume();
  check(p.finished, "Epilogue");
  activate(0);
  render();
  return results;
}
