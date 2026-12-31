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
      "Porter • The last shift",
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
  done("tannery");
  decide("Last lift • Tannery Lane", [
    [31, () => message("Use the other gate when you're ready")],
    [
      32,
      () => {
        fx("liftcable_climb");
        p.stage = "works";
        enter("tannery_lane", 11, 7);
        meetAtGate();
      }
    ]
  ]);
}
function meetAtGate() {
  p.sneak = false;
  fx("darkroom_slosh");
  const roll = p.photos.filter((a) => !a.ready);
  show({
    kind: "contact",
    roll,
    back: () => {
      for (const a of roll) a.ready = true;
      p.flags.develop2 = true;
      done(
        "works",
        seen("tannery_09") ? "Show Tomas what lives in the roof" : "Home • The zine desk"
      );
    }
  });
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
    return wc("277 278", () => message("C • Sneak   Recesses hide you   E • Hall halfway", 5));
  if (id === "ashcombe.tower") {
    fx("VOX_mags_clicks_near");
    const open = (tool) => {
      p.tool = tool;
      delete p.pendingArrival;
      fx("key_312");
      done(null, "E • Retrieve the roll from the clock");
    };
    return signal("ward", () =>
      wc("283 284", () =>
        decide("The bottom panel", [
          [15, () => open("light")],
          [16, () => open("screwdriver")]
        ])
      )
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
      if (has)
        return { x: 27, y: 28, id: "outside", text: "Hill Road • Meet Mags by the gate" };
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
      if (!seen("ashcombe_06") && p.film)
        return { x: 26, y: 8, text: "P • The mural, east wall" };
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
  still("ashcombe_11", "B.C. • Last March", () => wc("287 288", () => memoryScene()));
}
function clockTalk() {
  p.stage = "clockTalk";
  save();
  sceneMusic("tower");
  const takeCity = () =>
    wc(338, () => {
      p.flags.roll = true;
      done("ashcombe", "Take the same view • South gallery");
    });
  const showMags = () =>
    wc("tellMags noedit agree", () => showTo("Mags", takeCity, { required: true, once: true }));
  wc("314 315 316 317 318 319 320 321 322 323 324", () =>
    still("ashcombe_11", "The minute hand moves.", () =>
      wc(
        "back back2 back3 back4 back5 back6 back7 326 327 328 329 330 331 332 333 334 335 336",
        () =>
          decide("The prints in your bag", [
            [17, takeCity],
            [18, showMags]
          ])
      )
    )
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
    ashcombe_06: "wc.280",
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
  fx("VOX_phone_clicks");
  wc("342 343 344", () => {
    p.day = 3;
    p.stage = "sunday";
    enter("nest_loft", 21, 8);
    chapter(
      "Sunday",
      "The Nest   •   Before breakfast",
      "One roll from last March. One from this morning.",
      () => {}
    );
  });
}
function developMarch() {
  fx("darkroom_slosh");
  if (!seen("ashcombe_14"))
    p.photos.push({
      id: "ashcombe_14",
      pic: "ashcombe_14",
      spot: "ashcombe",
      day: 3,
      stars: 4
    });
  for (const a of p.photos) a.ready = true;
  show({
    kind: "contact",
    roll: rollFor(2),
    back: () =>
      still("ashcombe_14", "Last March • 9   10   11", () =>
        say("ash.dev ash.twelve", () => {
          done("twelve");
          startMatch("frame12");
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
