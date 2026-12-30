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
      if (kind === "chapter" && menu.title) capture("day-" + menu.title);
      if (
        [
          "think.pawn",
          "think.mastrap",
          "think.window",
          "rd.pip2",
          "op.04.w2",
          "op.risk",
          "op.04.ready",
          "chief.mops",
          "friday.b2",
          "c1.04.cam1",
          "union.kit",
          "union.pin",
          "union.recv",
          "union.hello",
          "union.choice",
          "union.sell",
          "union.end",
          "union.wall",
          "union.proof",
          "union.sunday",
          "union.rack",
          "union.ledger",
          "union.ad",
          "ad.name",
          "ad.cash",
          "bell.card",
          "call.gap",
          "call.first",
          "ma.squeeze",
          "ma.saucer",
          "op.02.till",
          "ash.return",
          "clk.wait",
          "face.ask",
          "face.r1",
          "face.own",
          "pawn.pair",
          "call.want",
          "mem.truth",
          "bell.final",
          "bell.r1",
          "cuff.ask",
          "ink.want",
          "ink.pride",
          "works.point",
          "works.warn",
          "desk.ask",
          "desk.reason",
          "six.drying",
          "six.me",
          "gift.club",
          "gift.saved",
          "gift.place",
          "gift.found",
          "pawn.sales",
          "gift.time",
          "six.ally",
          "six.coin",
          "six.hand",
          "six.blunt",
          "order.lamp",
          "order.quiet",
          "order.price",
          "order.ad",
          "order.name",
          "order.club",
          "order.wait",
          "ma.coverad",
          "ma.covername",
          "pawn.thursday2",
          "op.02.till2",
          "op.03.plan",
          "op.03.face",
          "ash.roll",
          "ash.dev",
          "seed.dates",
          "ash.mural2",
          "ash.sale",
          "mags.row",
          "seed.mags2",
          "ask.tomas",
          "ash.bar",
          "ma.pocket",
          "ash.twelve"
        ].includes(menu.id)
      )
        capture(menu.id);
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
        if (before.place === "roof") check(menu?.id === "seed.roof", "Rooftop answer");
        continue;
      }
      if (menu.id === "bell.card" && !alternate) {
        press("t");
        check(menu.flipped && flag("cardTurned"), "Bell's card didn't turn");
        capture("reverse");
      }
      if (kind === "memory") {
        menu.since = t - 2.8;
        if (!alternate || menu.id === "mem.pick") capture(menu.id);
        if (["mem.off2", "mem.one"].includes(menu.id) && !p.preview && !menu.replay) {
          const id = menu.id;
          resume();
          check(menu.id === id, "Wrong memory after reload");
        }
        if (menu.options) {
          press("arrowright");
          activate(alternate ? 2 : 0);
        } else press("enter");
        continue;
      }
      if (kind === "options" && menu.title === script("gift.spare")) {
        capture("spare");
        activate(alternate ? 1 : 0);
        continue;
      }
      if (kind === "column") {
        if (menu.state === "cut" && !p.preview && !results.includes("Recovered Tomas's proof")) {
          results.push("Recovered Tomas's proof");
          resume();
          check(p.stage === "proof" && menu.id === "works.warn", "Lost the gate scene");
          continue;
        }
        capture("afterSix-" + menu.state);
        press("enter");
        continue;
      }
      if (kind === "order" && !menu.options) {
        if (p.stage === "signed" && !p.preview && !results.includes("Recovered the order slip")) {
          results.push("Recovered the order slip");
          const cash = p.marks;
          resume();
          check(
            menu.kind === "order" && menu.index === p.order && cash === p.marks,
            "Lost a signed order"
          );
        }
        capture("slip-" + menu.index);
        press("enter");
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
    for (let i = 0; i < 8 && aim && aim.id !== id; i++) press("tab");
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
  function returnToPress() {
    check(flag("develop3") && seen("frame12"), "Lost the roll");
    pass("n.door", "rookery_row");
    visit("ma");
    check(!flag("queue"), "Queue before press");
    pass("union", "union_rooms");
    capture("morningClub");
    visit("ur.kit");
    skip();
    visit("ur.press");
  }
  function deliver(crop) {
    const cash = p.marks;
    check(needsOrder() && !flag("buzz") && focus?.id === "ur.len", "Missing first delivery");
    interact(marker("ur.exit"));
    check(m.id === "union_rooms" && !flag("buzz"), "Skipped the sample copy");
    visit("ur.len");
    skip();
    check(menu.kind === "order" && !flag("buzz"), "No crop choice");
    for (let i = 0; i < 3; i++) {
      capture("crop-" + i);
      press("arrowright");
    }
    press("escape");
    check(menu.kind === "order", "Lost the sample");
    press(String(1 + crop));
    skip();
    check(
      p.order === crop && flag("buzz") && cash === p.marks,
      "A future order changed Sunday's cash"
    );
    check(
      clubHasTwelve() === !alternate && p.gift === (alternate ? "ma" : "club"),
      "Wrong location for spare print"
    );
    visit("ur.board");
    check(menu.id === (alternate ? "union.sunday" : "union.pinned"), "Wall does not match choice");
    skip();
    visit("ur.len");
    check(menu.kind === "order" && menu.index === crop && !menu.options, "Reordered");
    skip();
  }
  function issue(n) {
    visit("film");
    if (n === 0) {
      check(moment() === "develop" && p.photos[0].private, "Thursday print not first");
      activate();
      check(moment() === "develop", "Print skipped");
      capture("thursday");
      activate();
      activate();
      check(menu.kind === "contact", "Missing contact sheet");
      check(!rollFor(0).some((a) => a.private), "Personal print in the paper");
    }
    capture("film" + n);
    skip();
    if (n === 2) {
      check(aim?.id === "frame12", "Frame 12 missing");
      resume();
      check(aim?.id === "frame12", "Reload lost March");
      capture("matchMarch");
      align();
    }
    if (n === 2) {
      returnToPress();
      // Compare both outcomes from the very same wallet and the same three photographs.
      const fullRun = structuredClone(saved);
      activate(2);
      press("p");
      activate();
      const byline = proofWithStrip(menu.issue, false),
        ad = proofWithStrip(menu.issue, true);
      check(
        p.marks + byline.earnings < 120 && p.marks + ad.earnings >= 120,
        "Bell can't make rent on a small run"
      );
      capture("shortByline");
      press("arrowdown");
      capture("paidBell");
      press("enter");
      const paid = p.marks;
      check(saved.stage === "pressRun" && paid >= 120, "Advert not booked");
      resume();
      skip();
      check(
        p.marks === paid && p.choices.filter((k) => k === "ad.bell").length === 1,
        "Advert repaid on reload"
      );
      deliver(1);
      pass("ur.exit", "rookery_row");
      visit("ma");
      skip();
      visit("pell");
      skip();
      visit("ma");
      activate();
      skip();
      visit("pawn");
      skip();
      check(p.finished && p.paid && lastIssue().ad && p.marks === paid - 120, "Paid advert finale");
      results.push(
        "Same small issue • byline " + (paid - paperCost) + ", Bell " + paid + " before rent"
      );
      saved = fullRun;
      resume();
      visit("ur.press");
    } else visit("desk");
    check(menu.kind === "desk", "Desk");
    capture("desk" + n);
    if (n === 1) {
      const desk = menu;
      album();
      menu.index = menu.roll.findIndex((a) => a.id === "tannery_06");
      press("z");
      capture("fullDates");
      press("z");
      check(menu.roll[menu.index].id === "tannery_06" && !menu.full, "Lost the dates");
      menu = desk;
    }
    if (!n) {
      activate(0);
      activate(1);
      activate(2);
    } else if (n === 1) {
      activate(menu.roll.findIndex((a) => a.id === "hooks"));
      press("p");
      shiftIndex(2);
    } else {
      for (const id of ["ashcombe_01", "ashcombe_06", "ashcombe_07", "ashcombe_03"])
        activate(menu.roll.findIndex((a) => a.id === id));
      press("p");
      shiftIndex(3);
    }
    check(menu.kind === "cover", "Cover");
    capture("cover" + n);
    activate();
    if (n === 2) {
      check(menu.kind === "imprint", "No placement decision");
      capture("byline");
      press("arrowdown");
      capture("weddingAd");
      const amount = p.marks;
      press("escape");
      check(menu.kind === "cover" && p.marks === amount && !booked(), "Edited proof paid");
      activate();
      activate(0);
      check(!lastIssue().ad, "Ad on independent cover");
    }
    check(lastIssue().page.length === [3, 5, 6][n], "Wrong page count");
    capture("zine" + n);
    shiftIndex(1);
    render();
    shiftIndex(1);
    render();
    skip();
    if (n === 2) {
      const cash = p.marks;
      check(saved.stage === "firstCopy" && flag("afterSix"), "Press save");
      resume();
      check(p.marks === cash, "Reload doubled press sales");
      deliver(2);
    }
    results.push("Issue " + n + " paid " + lastIssue().earnings);
  }
  // Test actual bitmap widths, including the space taken by the next-page arrow.
  for (const [id, [speaker, template]] of Object.entries(DB.script)) {
    const line = template.replace("{gap}", "108").replace("{print}", "The waiting van");
    if ([...line].some((c) => !DB.fonts[0].order.includes(c)))
      throw Error("Missing glyph in " + id);
    const single = /^[♥~■]/.test(line);
    const caption = speaker === "thought" || id.startsWith("mem.");
    const width = single ? 222 : caption ? 285 : 231;
    const rows = single ? 1 : caption ? 2 : 3;
    let row = "",
      count = 1;
    for (const word of line.split(" ")) {
      if (row && measure(row + " " + word) > width) {
        row = "";
        count++;
      }
      row += (row ? " " : "") + word;
      if (measure(row) > width) throw Error("Overwide word in " + id);
    }
    if (count > rows || (!caption && !single && count === 3 && measure(row) > 221))
      throw Error("Text overflows in " + id);
  }
  results.push("Script glyphs and dialogue widths");
  title();
  capture("title");
  check(
    !scoreCue() && Object.keys(DB.music).length === 4 && chapterRecords.every((k) => DB.music[k]),
    "Unexpected title score"
  );
  newGame();
  capture("intro");
  skip();
  capture("row");
  mapScreen();
  snap("mapRow");
  render();
  press("v");
  check(cleanView, "Clean view");
  capture("street");
  press("v");
  visit("stall");
  capture("stall");
  activate(0);
  activate();
  check(saved.pendingPose && saved.marks === 7, "Delivery save ahead of portrait");
  skip();
  const completed = structuredClone(saved);
  saved.pendingPose = true;
  delete saved.pose;
  delete saved.flags.thursday;
  resume();
  activate();
  activate();
  check(menu.options.length === 3, "Interrupted portrait did not resume");
  activate(1);
  skip();
  check(p.marks === 7 && p.pose === 1 && !saved.pendingPose, "Interrupted portrait payment");
  saved = completed;
  resume();
  visit("pell");
  capture("pell");
  skip();
  press(" ");
  skip();
  const atLaundry = structuredClone(saved);
  check(p.stage === "pip" && p.marks === 9, "Expected one parcel left");
  visit("pip");
  check(menu.id === "rd.pip1" && menu.who === "bo", "Parcel handoff");
  activate();
  check(menu.id === "rd.pip2" && menu.who === "pip", "Pip takes the parcel");
  skip();
  check(!menu && p.stage === "ma" && p.marks === 12, "Pip payment");
  const delivered = structuredClone(saved);
  saved = { ...atLaundry, stage: "gap" };
  resume();
  check(p.stage === "pip", "Old laundry window save");
  visit("pip");
  skip();
  resume();
  check(
    p.stage === "ma" && p.marks === 12 && !interactive().some((o) => o.id === "pip"),
    "Duplicate delivery"
  );
  saved = delivered;
  resume();
  results.push("Two-line delivery and old laundry saves");
  const beforeTea = structuredClone(saved);
  visit("ma");
  skip();
  check(p.trainChoice === 0 && flag("cardTurned"), "Missed tea gesture or card");
  const afterTea = structuredClone(saved);
  alternate = true;
  saved = beforeTea;
  resume();
  visit("ma");
  skip();
  check(p.trainChoice === 1 && !flag("cardTurned"), "Missed alternate gesture");
  alternate = false;
  saved = afterTea;
  resume();
  results.push("Both train gestures, Bell's rate, and two-tap replies");
  check(
    p.marks === 12 && p.stage === "west" && flag("shared") && flag("thursday"),
    "First Thursday"
  );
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
  const firstRoll = spring();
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
  check(m.id === "hotel.subbasement" && !scoreCue(), "Basement");
  pic(25, 3, "hotel_06");
  pass("s.shaft", "hotel.upper");
  pic(12, 26, "hotel_09");
  visit("u.glide");
  for (let i = 0; i < 100; i++) update(1 / 60);
  skip();
  check(isHome() && p.photos.length === 9, "Hotel escape");
  capture("friday");
  issue(0);
  album();
  check(menu.roll[0].id === firstFrame && menu.roll[1].id === "hotel_07", "Photo pairing");
  capture("keepsake");
  press("z");
  check(menu.full, "Album did not enlarge");
  capture("largePrint");
  press("escape");
  check(menu.kind === "album" && !menu.full, "Lost the album after enlarging");
  back();
  pass("n.door", "rookery_row");
  visit("ma");
  skip();
  visit("wall4");
  skip();
  pass("union", "union_rooms");
  capture("unionEntry");
  visit("ur.kit");
  skip();
  capture("pressHall");
  visit("ur.rack");
  skip();
  visit("ur.len");
  skip();
  capture("clubEast");
  visit("ur.dues");
  skip();
  visit("ur.board");
  skip();
  check(menu?.kind === "album", "Missing club pin");
  activate(0);
  skip();
  check(p.clubPrint === p.issues[0].cover, "Photo on club wall");
  capture("clubWall");
  pass("ur.exit", "rookery_row");
  pass("pip", "lint_trap");
  capture("lint");
  visit("npc.pip");
  skip();
  capture("shop");
  const shopping = spring();
  activate(0);
  skip();
  check(flag("brief"), "No brief");
  pass("lt.door", "rookery_row");
  visit("pell");
  skip();
  pass("east", "tannery_lane");
  check(calendarDay() === "Saturday", "Tannery date");
  mapScreen();
  snap("laneSaturday");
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
  pic(7, 24, "hooks");
  pass("v.stairs_up", "tannery.catwalks");
  capture("cats");
  const posted = p.marks;
  paste(4);
  skip();
  check(p.marks === posted, "Wall paid twice");
  visit("family");
  skip();
  pic(34, 24, "tannery_07");
  check(
    focus.x === 33 && candidates()[0]?.id === "tannery_06",
    "Dates should be next to the letter"
  );
  pic(33, 26, "tannery_06");
  check(!dated() && focus.x === 22, "Lost the vat match");
  pic(21, 12, "tannery_01");
  resume();
  align();
  check(dated() && menu.title === script("lift.title"), "Missing exit choice");
  capture("lift");
  resume();
  check(menu.title === script("lift.title"), "Lost lift on reload");
  activate(1);
  skip();
  pass("c.stairs", "tannery.vathall");
  pass("v.load", "tannery.yard");
  pass("y.picker", "tannery_lane");
  check(flag("hinge") && flag("proofRead"), "Tomas missed the request or proof");
  pass("t.west", "rookery_row");
  check(focus?.id === "home" && calendarDay() === "Saturday", "Saturday route home");
  capture("returnFromTannery");
  pass("home", "nest_loft");
  issue(1);
  pass("n.door", "rookery_row");
  visit("wall1");
  skip();
  for (const wall of ["wall2", "wall3"]) {
    visit(wall);
    skip();
  }
  visit("wall4");
  capture("reply");
  check(menu.line === script("ans.ball"), "Wrong reply");
  back();
  check(menu.id === "reply.ball", "Bo responded to the wrong issue");
  skip();
  pass("home", "nest_loft");
  visit("wall");
  skip();
  activate(0);
  visit("phone");
  skip();
  check(p.hung === firstFrame && flag("call"), "Personal wall");
  capture("paired");
  visit("rest");
  skip();
  check(menu?.title?.includes("Hill Road"), "Missing entry choices");
  activate(0);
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
  issue(2);
  check(photo("ashcombe_13").then === "marchSky" && seen("frame12"), "Missing skyline pair");
  check(lastIssue().theme === "ash1" && flag("buzz") && p.order === 2, "Mural reply, first run");
  check(
    p.marks >= 120 && p.marks - 6 < 120 && p.marks - 6 + paperCost >= 120,
    "Extra wall sales should cover the paper gap"
  );
  capture("pressAfter");
  pass("ur.exit", "rookery_row");
  visit("ma");
  skip();
  visit("pell");
  skip();
  check(flag("repair"), "Door not repaired");
  visit("ma");
  render();
  activate();
  capture("receipt");
  skip();
  check(flag("receipt") && p.paid, "Rent " + p.arrears);
  visit("pawn");
  capture("shopOpen");
  skip();
  check(p.finished && p.gift === "club" && flag("afterSix"), "Ending failed");
  capture("done");
  results.push("Full Ashcombe run, March alignment, reader, hinge, rent and pawnshop");
  check(!("flash" in saved), "Saved a frame clock");
  const safe = saved;
  const final = structuredClone(p);
  alternate = true;
  replay(firstRoll);
  pic(27, 22, "hotel_07");
  check(
    photo("hotel_07").personal && !rollFor(0).includes(photo("hotel_07")),
    "Mags's private print"
  );
  const chief = (choice, id) => {
    enter("hotel.ballroom", 4, 15, true);
    meetChief();
    skip();
    check(menu.title.includes("Chief"), "No permission menu");
    activate(choice);
    skip();
    check(aim?.id === id, "Wrong Chief choice");
    shoot();
    skip();
    check(seen(id), "Lost the portrait");
  };
  chief(1, "booth");
  replay(firstRoll);
  chief(0, "hotel_12");
  results.push("Private portrait, Chief's desk and consent");
  replay(shopping);
  p.trainChoice = 1;
  delete p.flags.cardTurned;
  visit("npc.pip");
  activate(3);
  skip();
  check(seen("topShelf"), "Pip request");
  activate(2);
  skip();
  check(flag("glass"), "No field glasses");
  pass("lt.door", "rookery_row");
  visit("pell");
  skip();
  pass("east", "tannery_lane");
  pass("t.hole", "tannery.yard");
  if (!p.sneak) press("c");
  visit("npc.dee");
  skip();
  check(flag("metDee") && !flag("helped"), "No option to turn down Dee");
  if (menu) back();
  pass("y.load", "tannery.vathall");
  pass("v.stairs_up", "tannery.catwalks");
  visit("family");
  skip();
  pic(34, 24, "tannery_07");
  pic(21, 12, "tannery_01");
  align();
  pic(33, 26, "tannery_06");
  check(dated() && menu.title === script("lift.title"), "Old vat-first order");
  activate(0);
  skip();
  check(
    m.id === "tannery_lane" && flag("returned") && flag("proofRead") && !flag("hinge"),
    "Lift missed Tomas"
  );
  results.push("Letter, dates and vat match in either order, lift and walk out");
  pass("t.west", "rookery_row");
  pass("home", "nest_loft");
  visit("film");
  skip();
  visit("desk");
  activate(menu.roll.findIndex((a) => a.id === "tannery_01"));
  press("p");
  activate();
  skip();
  check(
    lastIssue().page.every((id) => proof.includes(id)) && lastIssue().page.length === 3,
    "Evidence lost"
  );
  pass("n.door", "rookery_row");
  visit("wall2");
  skip();
  visit("wall4");
  skip();
  pass("home", "nest_loft");
  visit("wall");
  skip();
  activate(1);
  visit("phone");
  skip();
  visit("rest");
  skip();
  activate(1);
  if (!p.sneak) press("c");
  pass("g.chute", "ashcombe.ward");
  pass("w.tower", "ashcombe.tower");
  visit("ash.item.roll");
  skip();
  visit(point(8, 15));
  raiseCamera("ashcombe_13");
  cycleZoom(1);
  moveAim(9, 4);
  shoot();
  skip();
  pass("t.stair", "ashcombe.ward");
  pass("w.chute", "ashcombe.grounds");
  pass("outside", "nest_loft");
  visit("film");
  skip();
  check(aim?.match, "March negative missing");
  align();
  check(photo("frame12").pic === "marchSky_x2" && photo("frame12").dx === 9, "Skyline crop");
  returnToPress();
  activate(2);
  press("p");
  activate();
  const priced = menu.issue.earnings,
    heldProof = menu,
    beforePrint = structuredClone(p);
  const base = p.marks;
  activate(1);
  check(
    p.marks === base + priced + paperCost &&
      lastIssue().ad &&
      lastIssue().sponsor === 24 &&
      lastIssue().sales === lastIssue().earnings,
    "Bell must cover the paper exactly"
  );
  capture("advertised");
  skip();
  deliver(1);
  check(flag("buzz"), "Advert branch");
  pass("ur.exit", "rookery_row");
  visit("ma");
  skip();
  visit("ma");
  activate();
  skip();
  visit("pawn");
  skip();
  check(p.finished && lastIssue().ad && p.order === 1, "Advert ending");
  close();
  p = beforePrint;
  enter("union_rooms", beforePrint.x, beforePrint.y, true);
  show(heldProof);
  activate(0);
  skip();
  deliver(0);
  check(
    p.marks === base + priced && p.marks < 120 && !lastIssue().ad && lastIssue().sponsor === 0,
    "Byline net or arrears"
  );
  const owed = 120 - p.marks;
  pass("ur.exit", "rookery_row");
  visit("ma");
  skip();
  visit("ma");
  activate();
  capture("short");
  skip();
  check(p.arrears === owed && !p.paid && p.bakery, "Missed shift or lost arrears");
  visit("pawn");
  skip();
  check(
    p.finished && !p.paid && p.gift === "ma" && flag("framed") && flag("afterSix"),
    "Short-rent finale"
  );
  results.push("Picker and laundry route • short by " + owed + " Marks");
  // Previously completed issues never acquire new costs, an order or a gift.
  const legacy = structuredClone(p);
  delete legacy.order;
  delete legacy.gift;
  delete legacy.flags.afterSix;
  const oldIssue = legacy.issues[2];
  delete oldIssue.paper;
  delete oldIssue.sponsor;
  delete oldIssue.sales;
  oldIssue.ad = true;
  oldIssue.earnings = 55;
  replay(legacy);
  check(
    menu.options.length === 6 && p.arrears === owed && lastIssue().earnings === 55,
    "Changed a v0.5 ending"
  );
  spread(lastIssue(), finale);
  capture("oldAd");
  back();
  check(p.arrears === owed && !p.order, "Rebilled a v0.5 issue");
  replay(hill);
  pass("g.coal", "ashcombe.basement");
  pic(23, 6, "ashcombe_09");
  pass("b.stair", "ashcombe.hall");
  pass("h.base", "ashcombe.basement");
  pass("b.coal", "ashcombe.grounds");
  results.push("All three Hill Road approaches");
  results.push("Union Rooms, both proofs, press economics, March scene and contact sheet");
  saved = safe;
  alternate = false;
  p = structuredClone(final);
  p.preview = true;
  close();
  for (const [key, [, to, x, y]] of Object.entries(ashLinks)) {
    enter(to, x, y, true);
    check(free(x, y), "Blocked doorway " + key);
    for (const o of m.connections) {
      const path = pathTo(p, o);
      check(dist(path.at(-1) || p, o) < 1.85, "Cannot reach " + o.id + " from " + key);
    }
  }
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
    check(ok(route === "t.wicket" ? "y.staff" : "y.load"), route + " blocked entry");
    check(ok(route === "t.wicket" ? "y.picker" : "y.wicket"), route + " blocked alternate exit");
  }
  results.push("Two tannery routes");
  close();
  p.flags.returnTrip = false;
  enter("ashcombe.corridor", 2, 4, true);
  startEncounter(guards[0]);
  check(response(menu, "evidence_win") === script("evidence.hill"), "Hill Road evidence");
  endEncounter(menu, "win", "evidence_win");
  capture("surveyResult");
  p.flags.returnTrip = true;
  close();
  enter("hotel.ballroom", 4, 13, true);
  startEncounter(guards[0]);
  render();
  check(menu.kind === "encounter" && menu.options.length === 6, "Chief standoff");
  endEncounter(menu, "win");
  skip();
  activate(2);
  skip();
  check(flag("noChief") && !seen("hotel_12"), "Camera put away");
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
  activate();
  skip();
  check(
    flag("receipt") && !p.paid && p.marks === 0 && p.arrears === 109 && p.bakery,
    "Short-rent path"
  );
  results.push("Standoff, consent and short rent");
  enter("hotel.lobby", 18, 24, true);
  const pipe = marker("l.pipe");
  check(dist(pathTo(p, pipe, 1.4).at(-1), pipe) < 1.85, "Hotel pipe");
  for (const [id, room] of Object.entries(maps)) {
    const q = room.connections[0];
    enter(id, q?.x || 8, q?.y || 8, true);
    render();
    mapScreen();
    snap("map-" + id);
  }
  p = structuredClone(final);
  p.preview = true;
  delete p.flash;
  enter("rookery_row", walls[p.walls[0].id].x, 15, true);
  close();
  for (const [id, theme] of Object.entries(coverLines)) {
    if (id.startsWith("hotel") || id === "booth") {
      check(
        script("ans." + theme) && script("reply." + theme) && reactionKinds[theme],
        "Missing cover reply " + id
      );
      p.issues[0].theme = theme;
    } else if (theme.startsWith("ash")) {
      check(script("ans." + theme), "No Ashcombe reply");
    } else {
      check(script("crowd." + theme), "Missing crowd");
      p.issues[1].theme = theme;
    }
    capture("reaction_" + theme);
  }
  // Simulate v0.2 and the three variations in a preview. Leave the real save alone.
  p.photos = p.photos.filter((a) => !a.private);
  delete p.pose;
  recoverPrint();
  recoverPrint();
  check(
    p.photos[0].pic === firstFrame + "_0" && p.photos.filter((a) => a.private).length === 1,
    "Migrating album"
  );
  for (let i = 0; i < 3; i++) {
    takeThursday();
    activate();
    activate();
    activate(i);
    skip();
    p = JSON.parse(JSON.stringify(p));
    recoverPrint();
    check(p.pose === i && photo(firstFrame).pic === firstFrame + "_" + i, "Pose recovery");
    album();
    capture("pose" + i);
    back();
  }
  results.push("Three Thursday poses, photo pairing, legacy album and single wall payment");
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
  newGame(true);
  skip();
  press("p");
  updateAim(6.9);
  shoot();
  const frozen = structuredClone(photo("hotel_01"));
  check(frozen.person && frozen.step != null && saved === safe, "Mid-step photograph");
  drawPrint(frozen, 0, 0, 320, 180);
  resume();
  check(p.finished, "Resume epilogue");
  const held = saved;
  activate(menu.options.findIndex(([s]) => s.startsWith("Letters")));
  check(
    menu.options.length > 1 && menu.options[0][0].startsWith("Sunday"),
    "Missing the cover letter"
  );
  activate(1);
  check(menu.kind === "wall" && menu.heading === "In the post", "Missing the later letters");
  back();
  back();
  for (const label of ["After Six", "Len's order", "Last March"]) {
    activate(menu.options.findIndex(([s]) => s.startsWith(label)));
    skip();
    check(menu.title === script("end.card") && saved === held, "Replay changed completion");
  }
  check(menu.title === script("end.card") && held === saved, "Memoir replay changed save");
  spread(p.issues[2], title);
  return results;
}
