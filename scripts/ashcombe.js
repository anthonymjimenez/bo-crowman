// The prints tell us which conversations actually happened, including after a reload.
function meetChief() {
  const dog = guards.find((g) => g.id === "guard.hoteldog");
  if (dog) Object.assign(dog, { dismissed: true, sleeping: false, alert: 0, woke: false });
  const pick = (key, id) => () => {
    p.chiefChoice = id;
    p.choices.push(key);
    p.flags.chiefOK = id === "hotel_12";
    p.flags.noChief = !id;
    if (!id) {
      heal(15);
      return say("chief.away", () => done());
    }
    save();
    say(id === "hotel_12" ? "chief.button" : "chief.deskok", () => raiseCamera(id));
  };
  if (flag("noChief")) return say("chief.tea");
  if (p.chiefChoice) return raiseCamera(p.chiefChoice);
  const askChief = () =>
    optionMenu(
      "Chief • The last shift",
      [
        [script("chief.portrait"), pick("chief.portrait", "hotel_12"), !p.film],
        [script("chief.desk"), pick("chief.desk", "booth"), !p.film],
        [script("chief.no"), pick("chief.no", null)]
      ],
      null
    );
  p.flags.metChief = true;
  say(
    "roll.chief roll.chief2 roll.chief3 chief.side chief.bo chief.mops chief.coat chief.ask chief.bed",
    askChief
  );
}
function fridayTea() {
  sceneMusic("tea");
  const theme = p.issues[0].theme;
  reply("c1.03", "c1.03.hello", () => {
    const seat = p.choices.includes("c1.03.c1") ? "think.seat " : "";
    const cover = "ma." + (["ball", "bed", "chief", "door"].includes(theme) ? theme : "any");
    const chief = seen("hotel_12")
      ? "chief.print"
      : seen("booth")
        ? "chief.thanks"
        : flag("noChief")
          ? "chief.tea"
          : "";
    say(
      seat +
        "friday.bo friday.m friday.b2 friday.m2 " +
        cover +
        (theme === "mags" ? " cover.mags" : "") +
        " seed.mags2 fri.bus fri.answer fri.price fri.sick fri.photo fri.contra fri.tower fri.change fri.no fri.kit",
      () =>
        playMoment(
          "pages",
          () =>
            say("c1.03.gift c1.03.window c1.03.wall " + chief, () => {
              p.snacks += 2;
              p.flags.tea = true;
              done(null, "Paste a copy • Look for a bare wall");
            }),
          2.6
        )
    );
  });
}
function requestHooks() {
  if (flag("request")) return say("pell.ask");
  say("pell.ask pell.name pell.go", () => {
    p.flags.request = true;
    done(null, "Mrs Pell • Coat hooks near the staff door");
  });
}
function liftPip() {
  say("pip.high pip.height pip.self pip.want", () =>
    playMoment(
      "shelf",
      () =>
        still("school_top_shelf", script("pip.credit"), () => {
          p.flags.liftPip = true;
          p.photos.push({
            id: "topShelf",
            pic: "school_top_shelf",
            day: 1,
            spot: "hubs",
            stars: 4,
            person: true
          });
          done();
          shop();
        }),
      1.6
    )
  );
}
function meetDee() {
  say("dee.price dee.no dee.week dee.food", () => {
    p.flags.metDee = true;
    done();
    optionMenu("Dee • Pickers", [
      [script("dee.help"), helpDee],
      [script("dee.leave"), () => {}],
      [script("dee.bargain"), bargain],
      ["Ask for a portrait", () => ask("dee")]
    ]);
  });
}
function bargain() {
  startEncounter({ id: "dee", name: "Dee", opponent: "opp.dee" }, () => {
    p.flags.deal = true;
    p.flags.staff = true;
    done(null, "Dee lifts the latch • Staff door open");
  });
}
function helpDee() {
  if (flag("helped")) return;
  say("dee.step", () =>
    playMoment(
      "radiator",
      () =>
        say("dee.van dee.full", () => {
          p.flags.helped = true;
          p.marks += 10;
          fx("coins");
          done(null, "+10 Marks • Dee's share");
        }),
      2.8
    )
  );
}
function officeLens() {
  inspect(photo("tannery_06"), "plan", () =>
    still("site_dates", script("lup.4"), () =>
      say("seed.dates", () => {
        p.flags.shift = true;
        fx("paper");
        checkWorks();
      })
    )
  );
}
// Both orders of the photographs work, including a save made at the old vat match.
function checkWorks() {
  if (!dated()) return done("tannery", objective().text);
  done("lift");
  liftChoice();
}
function liftChoice() {
  const dee = !flag("helped") && !flag("deal") && !flag("metDee");
  optionMenu(
    script("lift.title"),
    [
      [
        script("lift.go"),
        () => {
          fx("liftcable_climb");
          meetAtGate();
        }
      ],
      [script(dee ? "lift.dee" : "lift.stay"), () => say("out.way", () => done("tannery"))]
    ],
    null
  );
}
function meetAtGate() {
  p.stage = "proof";
  p.sneak = false;
  enter("tannery_lane", 11, 7);
  nightProof();
}
function nightProof() {
  const leave = () => {
    p.flags.proofRead = true;
    done("tannery", objective().text);
  };
  const hooks = () => {
    if (!seen("hooks") || flag("hinge")) return leave();
    p.flags.hinge = true;
    still("school_coat_hooks", caption.hooks, () => say("pell.tomas pell.stuck pell.hinge", leave));
  };
  say("works.warn works.night works.promise works.fold works.read", () =>
    afterSixPage("cut", () =>
      afterSixPage("lifted", () => say("works.ask works.point works.call", hooks))
    )
  );
}
function leaveForAshcombe() {
  p.sneak = false;
  p.stage = "ashcombe";
  p.film = 8;
  p.flags.radio = false;
  enter("ashcombe.grounds", 27, 28);
}
function ashArrival(id) {
  if (id === "ashcombe.grounds")
    return show({
      kind: "hill",
      back: () =>
        say("ash.think1 ash.sold ash.think2 ash.seek", () =>
          optionMenu(
            "Hill Road • Choose an approach",
            [
              ["Over the railings • Main hall", () => approach("g.fanlight")],
              ["Laundry chute • Ward", () => approach("g.chute")],
              ["Boiler house • Coal chute", () => approach("g.coal")]
            ],
            () => approach("g.fanlight")
          )
        )
    });
  if (id === "ashcombe.hall" && p.y === 19 && !flag("returnTrip")) return say("ash.bar");
  if (flag("returnTrip")) return;
  if (id === "ashcombe.corridor")
    return say("ash.crew1 ash.crew2", () =>
      message("C • Sneak   Recesses hide you   E • Hall halfway", 5)
    );
  if (id === "ashcombe.tower") {
    fx("VOX_mags_clicks_near");
    return still("ashcombe_12", "The east face", () =>
      clockTea(() => {
        delete p.pendingArrival;
        done();
      })
    );
  }
  if (id === "ashcombe.ward")
    return message("Clock stair north • Recreation hall via the east stair", 5);
  if (id === "ashcombe.rechall") return message("P • The painted wall on the right", 4);
}
function approach(id) {
  delete p.pendingArrival;
  p.approach = id;
  done(null, "P • Take pictures on the way in", 4);
}
function ashObjective() {
  const exit = (id, text) => ({ ...marker(id), text });
  const has = seen("ashcombe_13");
  switch (m.id) {
    case "ashcombe.grounds":
      if (has) return { x: 27, y: 28, id: "outside", text: "Hill Road • Meet Mags by the gate" };
      if (p.y >= 25.5 && p.approach && p.approach !== "g.fanlight")
        return {
          x: p.approach === "g.chute" ? 6 : 51,
          y: 24,
          text: "Through the gap in the fence"
        };
      return exit(p.approach || "g.fanlight", "Go in • Railings, laundry or boiler house");
    case "ashcombe.basement":
      return has
        ? exit("b.coal", "Coal chute • The road")
        : exit("b.stair", "Up the west stair • Main hall");
    case "ashcombe.hall":
      return has
        ? exit("h.fanlight", "Outside • Over the sill")
        : exit("h.stair", "Grand stairs • Corridor");
    case "ashcombe.corridor":
      if (has) return exit("c.stair", "West • Main hall");
      if (!flag("ashcombe.rechall") && p.x < 39)
        return exit("c.hall", "Double doors • Recreation hall");
      return exit("c.ward", "East • Ward and clock tower");
    case "ashcombe.rechall":
      if (!seen("ashcombe_06") && p.film) return { x: 26, y: 8, text: "P • The mural, east wall" };
      return exit("r.doors", "Back to the corridor");
    case "ashcombe.ward":
      if (has) return exit("w.chute", "Laundry chute or retrace your steps");
      return exit("w.tower", "North stair • Clock tower");
    case "ashcombe.tower":
      if (!flag("roll")) return exit("ash.item.roll", "E • Look inside the clock works");
      if (!has) return { x: 8, y: 15, text: "P • Take the city from the gallery" };
      return exit("t.stair", "Down to the ward • Leave by any route");
  }
}
function recoverRoll() {
  if (flag("roll")) return still("ashcombe_11", script("ash.roll"), () => {});
  p.stage = "roll";
  save();
  fx("camera_open");
  still("ashcombe_11", "B.C.  •  Last March", () =>
    say("ash.roll " + (p.film === 8 ? "ash.m3" : "ash.short"), () => {
      p.flags.roll = true;
      done("ashcombe", "Gallery through the south doors");
    })
  );
}
function clockPortrait() {
  talk("bo", script("ash.face"), [
    [
      "Ask Mags",
      () =>
        say("ash.yesphoto", () => {
          p.flags.clockPhoto = true;
          raiseCamera("ashcombe_12");
        })
    ],
    [
      script("ash.private"),
      () => {
        p.flags.lowered = true;
        done();
      }
    ]
  ]);
}
function ashPhoto(id) {
  const lines = {
    ashcombe_06: "ash.mural ash.mural2",
    ashcombe_07: "ash.bed",
    ashcombe_08: "ash.cards",
    ashcombe_13: "ash.m4 ash.b2"
  };
  if (id === "ashcombe_01") photo(id).then = "ashcombe_02";
  if (id === "ashcombe_13") {
    p.flags.returnTrip = true;
    p.checkpoint = snapSaved();
  }
  done(null, caption[id] + " • Kept");
  if (lines[id]) say(lines[id]);
}
function leaveAshcombe() {
  if (!seen("ashcombe_13")) return say("ash.early");
  say("ash.gate ash.home union.gate", () => {
    p.day = 3;
    p.stage = "sunday";
    enter("nest_loft", 21, 8);
    chapter("Sunday", script("sun.day"), script("sun.day2"), () => {});
  });
}
function developMarch() {
  fx("darkroom_slosh");
  if (!seen("ashcombe_14"))
    p.photos.push({ id: "ashcombe_14", pic: "ashcombe_14", spot: "ashcombe", day: 3, stars: 4 });
  for (const a of rollFor(2)) a.ready = true;
  show({
    kind: "contact",
    roll: rollFor(2),
    back: () =>
      still("ashcombe_14", "Last March • 9   10   11", () =>
        say("ash.dev ash.twelve", () => {
          memoryScene(0);
        })
      )
  });
}
function marchView(city) {
  return "marchSky" + city.pic.slice("ashcombe_13".length);
}
function finishTwelve() {
  sceneMusic("skyline");
  const city = photo("ashcombe_13");
  city.then = marchView(city);
  if (!seen("frame12"))
    p.photos.push({
      id: "frame12",
      pic: city.then,
      then: city.pic,
      dx: city.dx,
      dy: city.dy,
      spot: "ashcombe",
      day: 3,
      ready: true,
      stars: 5
    });
  show({
    kind: "dissolve",
    back: () =>
      say("ash.look", () => {
        p.flags.develop3 = true;
        done("sunday", "Take the prints to Kit • Union Rooms");
      })
  });
}
function readAtMas() {
  if (flag("receipt")) return say(p.paid ? "ma.next" : "ma.apron");
  if (!flag("queue")) {
    return say("ash.sale dee.sunday", () =>
      readerNote(lastIssue().theme, () =>
        say("crowd." + p.issues[1].theme + (seen("hooks") ? " crowd.tomas" : ""), () => {
          p.flags.queue = true;
          done(null, seen("hooks") ? "Mrs Pell's copy • West" : "E • Settle up with Ma");
        })
      )
    );
  }
  if (seen("hooks") && !flag("repair")) return message("Mrs Pell is waiting for her print");
  optionMenu("Rent • " + p.marks + " of 120 Marks", [
    [p.marks >= 120 ? "Pay 120 Marks" : "Pay what you have • Seven days for the rest", rentDay],
    ["Read the note", () => readerNote(lastIssue().theme, () => {})],
    ["Back to the street", () => {}]
  ]);
}
// Only the note inside the cover has arrived by teatime. Other letters belong to the epilogue.
function readerBook(back) {
  const issue = p.issues[2];
  const themes = [...new Set(issue.page.map((id) => coverLines[id]))];
  optionMenu(
    "Postbag • Issue Two",
    themes.map((theme) => [
      (issue.theme === theme ? "Sunday" : "Later") +
        " • " +
        caption[issue.page.find((id) => coverLines[id] === theme)],
      () => readerNote(theme, () => readerBook(back))
    ]),
    back
  );
}
function readerNote(theme, back) {
  const issue = p.issues[2];
  show({
    kind: "wall",
    heading: theme !== issue.theme ? "In the post" : issue.ad ? "For Mr Bell" : "For Bo",
    issue,
    line: script("ans." + theme),
    back
  });
}
function fixHinge() {
  if (!seen("hooks")) return say("rd.pell1");
  if (flag("repair")) return say("pell.chair");
  still("school_coat_hooks", script("pell.photo"), () =>
    say("pell.top pell.wait pell.nine pell.sorry pell.read pell.last pell.word pell.chair", () => {
      p.flags.repair = true;
      done(null, "Mrs Pell's door is open");
    })
  );
}
function rentDay() {
  if (!flag("receipt")) {
    p.paid = p.marks >= 120;
    p.arrears = Math.max(0, 120 - p.marks);
    p.bakery = !p.paid;
    p.marks = Math.max(0, p.marks - 120);
    p.flags.receipt = true;
    fx("coins");
    done("rent");
  }
  receipt(weddingOffer);
}
function receipt(next) {
  notice(
    p.paid ? "Rent received" : script("sun.short1"),
    [
      "Rookery Row • Top floor",
      120 - p.arrears + " of 120 Marks paid",
      p.paid ? p.marks + " Marks left" : p.arrears + " still due in 7 days",
      p.paid ? "Next month • 120" : "Bakery • Monday, 4 am"
    ],
    next
  );
}
function pawnWindow() {
  if (p.day === 3 && !flag("receipt"))
    return message(booked() ? "Pay the rent first" : "Union Rooms • Next door");
  if (!p.day) {
    p.flags.windowSeen = true;
    return still("pawnClosed", "Pawn & Loan   •   40 Marks, unclaimed", () =>
      say("think.pawn", () => done())
    );
  }
  still("pawnOpen", script("pawn.open"), () =>
    say(
      "pawn.think " +
        ["bell.called", "bell.chips", "bell.wait"][p.wedding - 1] +
        " pawn.after " +
        (flag("afterSix") ? "pawn.six pawn.sales " : "") +
        "pawn.answer pawn.pair pawn.thursday pawn.thursday2",
      () => {
        p.finished = true;
        done("complete");
        finale();
      }
    )
  );
}
