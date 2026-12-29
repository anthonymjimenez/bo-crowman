const coverLines = {
  hotel_01: "ball",
  hotel_02: "chan",
  hotel_03: "clock",
  hotel_04: "desk",
  hotel_05: "piano",
  hotel_06: "door",
  hotel_07: "mags",
  hotel_08: "puddle",
  hotel_09: "van",
  hotel_10: "bed",
  hotel_11: "chair",
  hotel_12: "chief",
  hotel_13: "post",
  tannery_01: "was",
  tannery_07: "wants",
  tannery_08: "under"
};
const rollFor = (n) =>
  p.photos.filter(
    (a) => !a.private && (n === 0 ? a.day === 0 : a.day !== 0 && a.id !== "nest_03_look_back")
  );
function station(id) {
  if (id === "records") return recordPlayer();
  if (id === "album") return album();
  if (id === "film") return develop();
  if (id === "desk") return booked() || p.day === 3 ? archive() : desk();
  if (id === "phone") {
    if (p.day !== 2 || !flag("answer")) return message("No new messages");
    fx("VOX_phone_clicks");
    p.flags.call = true;
    done();
    return playMoment("phone", () => say("clk.10 " + (p.flags.shared ? "half.phone" : "clk.11")));
  }
  if (id === "wall") {
    if (!p.photos.length) return;
    if (!p.hung && p.day === 2 && flag("answer"))
      return say("wall.1", () =>
        album(
          p.photos,
          () => {},
          (a) => {
            p.hung = a.id;
            fx("pin_print");
            done(null, "Pinned • " + caption[a.id]);
          }
        )
      );
    if (p.hung) return still(photo(p.hung).pic, "One for the wall • " + caption[p.hung], () => {});
    return album();
  }
  if (id === "window")
    return p.day === 3 && flag("receipt")
      ? ending()
      : still(p.day === 3 ? "nest_01_c" : "nest_01_a", "Marrowgate • From my window", () => {});
  if (id === "rest") {
    if (p.day === 2 && p.hung && flag("call")) return sunday();
    message(objective().text);
  }
}
function develop() {
  if (booked() || p.day === 3 || flag("develop" + p.day)) return album();
  const n = p.day - 1,
    roll = rollFor(n);
  fx("darkroom_slosh");
  const contact = () =>
    show({
      kind: "contact",
      roll,
      index: 0,
      back: () => {
        for (const a of roll) a.ready = true;
        const finish = () => {
          p.flags["develop" + p.day] = true;
          done(null, "Zine desk • Right of the darkroom");
        };
        if (n === 0)
          return say("c1.02.mags", () =>
            inspect(photo("hotel_07"), "lights", () => say("lup.1 c1.02.want", finish))
          );
        say("c1.20.dev", finish);
      }
    });
  if (!n) return revealThursday(contact);
  contact();
}
function album(roll = p.photos, back = () => {}, pick = null) {
  if (!roll.length) {
    message("No photographs yet");
    return back();
  }
  if (roll === p.photos && seen(firstFrame)) {
    const pair = [photo(firstFrame), photo("hotel_07")].filter(Boolean);
    roll = [...pair, ...roll.filter((a) => !pair.includes(a))];
  }
  show({ kind: "album", roll, back, pick });
}
function archive(back = () => {}) {
  if (!p.issues.length) {
    message("No issues yet");
    return back();
  }
  optionMenu(
    "Crowbar Quarterly",
    p.issues.map((issue, n) => [
      "Issue " + (n ? "One" : "Zero") + " • " + caption[issue.cover],
      () => spread(issue, back)
    ]),
    back
  );
}
function desk() {
  if (!flag("develop" + p.day)) return say("c1.02.leave");
  const n = p.day - 1;
  const roll = rollFor(n);
  const choices = n
    ? [
        ...proof,
        ...roll.filter((a) => people.includes(a.id)).map((a) => a.id),
        ...roll.filter((a) => !people.includes(a.id) && !proof.includes(a.id)).map((a) => a.id)
      ]
    : roll.map((a) => a.id);
  show({
    kind: "desk",
    n,
    roll: choices.map(photo),
    selection: n ? [...proof] : [],
    back: () => {}
  });
}
function choosePrint() {
  const w = menu,
    a = w.roll[w.index];
  if (!a) return finishDesk();
  const s = w.selection,
    i = s.indexOf(a.id);
  if (w.n && proof.includes(a.id)) {
    message("The three clues stay together");
    return;
  }
  if (i >= 0) s.splice(i, 1);
  else if (s.length < (w.n ? 6 : 3)) s.push(a.id);
  else return message("Remove a print before adding another");
  fx("pin_print");
  if (!w.n && s.length === 3) finishDesk();
}
function finishDesk() {
  const w = menu;
  if (w.selection.length < 3) return message("Choose three prints");
  const cover = w.selection
    .filter((id) => coverLines[id] && (!w.n || proof.includes(id)))
    .map(photo);
  show({ kind: "cover", roll: cover, selection: [...w.selection], back: () => show(w) });
}
function publish() {
  const w = menu,
    n = p.issues.length,
    cover = w.roll[w.index].id;
  const page = [cover, ...w.selection.filter((id) => id !== cover)];
  const earnings = (n ? 33 : 26) + page.reduce((v, id) => v + photo(id).stars * 2, 0);
  const issue = { n, page, cover, earnings, theme: coverLines[cover] };
  p.issues.push(issue);
  p.marks += earnings;
  event("publish");
  done();
  spread(issue, () => {
    if (!n) return say("zine.0.done zine.0.next");
    say("zine.1.cov_" + issue.theme + " zine.1.string");
  });
}
function spread(issue, back) {
  show({ kind: "spread", issue, roll: [0, 1, 2], back });
}
function paste(id) {
  const old = p.walls.find((w) => w.id === id);
  if (old) {
    const issue = p.issues[old.issue];
    if (old.issue === 0 && p.day >= 2 && p.walls.some((w) => w.issue === 1)) {
      p.flags.answer = true;
      done();
      return show({
        kind: "wall",
        issue,
        line: script("ans." + issue.theme),
        back: () => say("c1.21." + lastIssue().theme)
      });
    }
    return show({ kind: "wall", issue, line: "Still here. Still dry.", back: () => {} });
  }
  if (p.day === 1 && p.walls.length >= 5) return message("Save a wall for the next issue");

  const sales = p.issues.length === 1 ? 2 : 3;
  p.walls.push({ issue: p.issues.length - 1, id, sales });
  p.marks += sales;
  fx("paste_brush");
  done();
  show({
    kind: "wall",
    issue: lastIssue(),
    line: "A reader buys a copy.  +" + sales + " Marks.  " + p.walls.length + " of 6 walls.",
    back: () => {}
  });
}
function teaShop() {
  if (p.day === 3) {
    if (flag("receipt")) return say("sun.stairs");
    const paid = p.marks >= 120;
    p.paid = paid;
    return say(
      "crowd." + lastIssue().theme + " " + (paid ? "sun.paid1" : "sun.short1 sun.short2"),
      () => {
        p.marks = Math.max(0, p.marks - 120);
        p.flags.receipt = true;
        fx("coins");
        done();
        notice(
          "Receipt",
          ["Rookery Row • Top floor", "120 Marks • PAID", "Your new owner", "STERLING-HOLT"],
          () => say((paid ? "sun.bo_paid" : "sun.bo_short") + " sun.stairs")
        );
      }
    );
  }
  if (!flag("tea")) {
    const theme = p.issues[0].theme;
    return reply("c1.03", "c1.03.hello", () =>
      say(
        "ma." +
          (["ball", "bed", "chief", "door"].includes(theme) ? theme : "any") +
          " c1.03.gift c1.03.window c1.03.wall",
        () => {
          p.snacks += 2;
          p.flags.tea = true;
          done(null, "Paste a copy • Look for a bare wall");
        }
      )
    );
  }
  return optionMenu("Ma's Tea • " + p.marks + " Marks", [
    [
      "Rice cake • 2 Marks",
      () => {
        p.snacks++;
        p.marks -= 2;
        done(null, "Still warm");
      },
      p.marks < 2
    ],
    ["Ask for a picture", () => say("ask.ma", () => raiseCamera("row_03"))],
    ["Head back out", () => {}]
  ]);
}
function pip() {
  if (flag("brief")) return shop();
  if (!flag("tea") || !pasted()) return message("Meet Ma and paste a copy first");
  still("hotel_09", "I put the picture of the van on Pip's counter.", () =>
    reply("c1.04", "c1.04.hi", () =>
      say("c1.04.logo c1.04.cam1 c1.04.cam2 c1.04.cam3 c1.04.brief", () => {
        p.flags.brief = true;
        done();
        shop();
      })
    )
  );
}
function shop() {
  const buy = (id, cost, tip) => {
    p.marks -= cost;
    p.flags[id] = true;
    if (id === "film") p.film += 12;
    fx("coins");
    done(null, tip);
  };
  optionMenu("Pip's shelf • " + p.marks + " Marks", [
    [
      "Odd socks • Quiet feet • 8",
      () => buy("socks", 8, "Soft landings • Quieter steps"),
      flag("socks") || p.marks < 8
    ],
    ["Film • 12 frames • 10", () => buy("film", 10, "Twelve extra frames"), p.marks < 10],
    [
      "Field glasses • Patrol paths • 12",
      () => buy("glass", 12, "Patrol paths revealed"),
      flag("glass") || p.marks < 12
    ],
    ["Save it for the rent", () => say("op.06.skip")]
  ]);
}
function ask(id) {
  const pose = () => {
    p.flags["ask." + id] = true;
    save();
    raiseCamera({ tomas: "lane_01_tomas", dee: "lane_02_dee", stall: "row_04_stall" }[id]);
  };
  say((id === "tomas" ? "ask.tom1 " : "") + "ask." + id, pose);
}
function tomas() {
  if (flag("staff") && seen("tannery_09") && !flag("reward")) {
    p.flags.reward = true;
    p.film += 12;
    done();
    return still(photo("tannery_09").pic, "Thirty years in the rafters.", () =>
      say("c1.19.bat c1.19.roll")
    );
  }
  if (!flag("metTomas")) {
    return say("c1.07.hello", () =>
      reply("c1.07", "c1.07.ask", () => {
        p.flags.metTomas = true;
        p.flags.staff = !p.choices.includes("c1.07.c3");
        done();
        optionMenu("Tomas", [
          ["Ask for a portrait", () => ask("tomas")],
          ["Go to the yard", () => {}]
        ]);
      })
    );
  }
  optionMenu("Tomas", [
    ["Ask for a portrait", () => ask("tomas")],
    [
      "I'll find that ghost",
      () => {
        p.flags.staff = true;
        done();
        say("c1.07.r1");
      }
    ],
    ["Goodnight", () => {}]
  ]);
}
function distractGuards(o) {
  const soundName = {
    radio: "radio_races_loop",
    valve: "valve_turn",
    flood: "bulb_buzz_loop",
    reel: "floor_creak"
  }[o.id];
  fx(soundName);
  p.flags[o.id] = true;
  for (const guard of guards) {
    guard.distracted = tick + 8;
    guard.bearing = Math.atan2(o.y - guard.y, o.x - guard.x);
    guard.alert = 0;
  }
  if (o.id === "valve")
    return still(trainPassing() ? "pump_train" : "pump_valve", script("pump.valve"), () => {});
  message("They're looking away • Eight seconds");
}
function sunday() {
  p.day = 3;
  p.stage = "sunday";
  enter("rookery_row", 14, 15);
  chapter("Sunday", "Rent day.", "Seven windows have gone dark.", () => {});
}
function ending() {
  p.stage = "ending";
  save();
  fx("knock");
  say("c1.22.knock", () =>
    show({
      kind: "letter",
      theme: lastIssue().theme,
      back: () =>
        still("letter_photo", script("let.photo"), () =>
          say("let.wall let.photo2 let.photo3 let.photo4", () => {
            message("P • Look back through the window", 6);
          })
        )
    })
  );
}
function lastShot() {
  const a = { id: "nest_03_look_back", pic: "nest_03_street", stars: 5, day: 3, ready: true };
  p.photos.push(a);
  still("nest_03_gone", "By the time I lower the camera, the car is gone.", () =>
    say("let.mine c1.22.last", () =>
      inspect(a, "pass", () =>
        say("next.1", () => {
          p.finished = true;
          p.stage = "complete";
          save();
          finale();
        })
      )
    )
  );
}
function finale() {
  still("next_01_bramble", script("next.card"), () =>
    optionMenu(
      "End of Chapter One",
      [
        ["Read your issues", () => archive(finale)],
        ["All photographs", () => album(p.photos, finale)],
        ["Title screen", title]
      ],
      title
    )
  );
}
