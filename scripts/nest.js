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
  tannery_06: "under",
  booth: "booth",
  ashcombe_01: "ash10",
  ashcombe_02: "ash2",
  ashcombe_03: "ash4",
  ashcombe_04: "ash2",
  ashcombe_05: "ash7",
  ashcombe_06: "ash1",
  ashcombe_07: "ash5",
  ashcombe_08: "ash6",
  ashcombe_09: "ash3",
  ashcombe_10: "ash3",
  ashcombe_11: "ash8",
  ashcombe_12: "ash8",
  ashcombe_13: "ash9",
  ashcombe_14: "ash2",
  frame12: "ash9"
};
const anchors = (n) => (n === 1 ? proof : n === 2 ? ["frame12", "ashcombe_13"] : []);
const rollFor = (n) =>
  p.photos.filter(
    (a) =>
      !a.private &&
      !a.personal &&
      (n === 0
        ? a.day === 0
        : n === 1
          ? a.id === "hotel_09" || (a.day > 0 && a.spot !== "ashcombe")
          : a.spot === "ashcombe")
  );
function station(id) {
  if (id === "records") return recordPlayer();
  if (id === "album") return album();
  if (id === "film") return develop();
  if (id === "desk") {
    if (p.day === 3 && flag("develop3") && !booked())
      return message("The big press is at the Union Rooms • East");
    return booked() ? archive() : desk();
  }
  if (id === "phone") {
    if (p.day !== 2 || !flag("answer")) return message("No new messages");
    return hillCall();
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
    return still(p.day === 3 ? "nest_01_c" : "nest_01_a", "Marrowgate • From my window", () => {});
  if (id === "rest") {
    if (p.day === 2 && p.hung && flag("call")) return say("seed.torch", leaveForAshcombe);
    message(objective().text);
  }
}
function develop() {
  if (booked() || flag("develop" + p.day)) return album();
  const n = p.day - 1;
  if (n === 2) return developMarch();
  const roll = n === 0 ? p.photos.filter((a) => a.day === 0 && !a.private) : rollFor(n);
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
          return say("seed.sleeve c1.02.mags", () =>
            inspect(photo("hotel_07"), "lights", () => say("lup.1", finish))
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
      "Issue " + ["Zero", "One", "Two"][n] + " • " + caption[issue.cover],
      () => spread(issue, back)
    ]),
    back
  );
}
function desk() {
  if (!flag("develop" + p.day)) return say("c1.02.leave");
  sceneMusic("layout");
  const n = p.day - 1;
  const roll = rollFor(n);
  const fixed = anchors(n);
  const choices = [...fixed, ...roll.filter((a) => !fixed.includes(a.id)).map((a) => a.id)];
  show({
    kind: "desk",
    n,
    roll: choices.map(photo),
    selection: n === 1 ? [...proof, "tannery_01"] : [...fixed],
    back: () => {}
  });
}
function choosePrint() {
  const w = menu,
    a = w.roll[w.index];
  if (!a) return finishDesk();
  const s = w.selection,
    i = s.indexOf(a.id);
  if (anchors(w.n).includes(a.id)) {
    message(w.n === 1 ? "Keep the van, letter and dates" : "Keep both halves of the view");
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
    .filter((id) => coverLines[id] && (w.n !== 1 || [...proof, "tannery_01"].includes(id)))
    .map(photo);
  show({ kind: "cover", roll: cover, selection: [...w.selection], back: () => show(w) });
}
// Let the player see who would buy a cover and how much rent the issue would pay.
function quoteIssue(n, selection, cover) {
  const page = [cover, ...selection.filter((id) => id !== cover)];
  const quality = page.reduce((v, id) => v + Math.max(0, photo(id).stars - 2), 0);
  const requests = page.filter((id) =>
    ["hooks", "topShelf", "tannery_09", "hotel_12", "booth"].includes(id)
  ).length;
  const theme = n === 1 && cover === "hotel_09" ? "wants" : coverLines[cover];
  const readers =
    n === 0
      ? photo(cover).person
        ? "Regulars"
        : "Hotel staff"
      : n === 1
        ? { was: "Dye crew", wants: "Tenants", under: "Night shift" }[theme]
        : ["ash1", "ash4", "ash5", "ash6", "ash7"].includes(theme)
          ? "Families"
          : theme === "ash9"
            ? "The Row"
            : "Porters";
  const coverSales =
    { Regulars: 2, "Dye crew": 1, Tenants: 2, Families: 3, "The Row": 1 }[readers] || 0;
  const sales =
    [18, 20, 36][n] + quality + requests * 3 + coverSales + (n === 2 ? 2 * (page.length - 3) : 0);
  const paper = n === 2 ? paperCost : 0;
  return { n, page, cover, sales, paper, earnings: sales - paper, theme, readers };
}
function publish() {
  const issue = quoteIssue(p.issues.length, menu.selection, menu.roll[menu.index].id);
  const { n } = issue;
  if (n === 2) return offerStrip(issue, menu);
  commitIssue(issue);
}
function commitIssue(issue) {
  const { n, earnings } = issue;
  if (n === 2) p.stage = "pressRun";
  p.issues.push(issue);
  p.marks += earnings;
  event("publish");
  done();
  spread(
    issue,
    () => {
      if (!n) return say("zine.0.done zine.0.next");
      if (n === 2) return firstRun();
      say("zine.1.cov_" + issue.theme + " zine.1.string");
    },
    true
  );
}
function spread(issue, back, fresh = false) {
  show({ kind: "spread", issue, roll: [0, 1, 2], back, fresh });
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
        back: () => say("reply." + issue.theme)
      });
    }
    return show({ kind: "wall", issue, line: script("wall.here"), back: () => {} });
  }
  if (p.day === 1 && p.walls.length >= 5) return message("Save a wall for the next issue");

  const sales = p.issues.length === 1 ? 2 : 3;
  p.walls.push({ issue: p.issues.length - 1, id, sales });
  p.marks += sales;
  fx("paste_brush");
  if (p.day === 2 && p.walls.filter((w) => w.issue === 1).length === 1) sceneMusic("posting");
  done();
  show({
    kind: "wall",
    issue: lastIssue(),
    line: "A reader buys a copy.  +" + sales + " Marks.  " + p.walls.length + " of 6 walls.",
    back: () => {}
  });
}
function teaShop() {
  if (p.day === 3) return readAtMas();
  if (!flag("tea")) return fridayTea();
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
    ["Ask for a picture", () => raiseCamera("row_03")],
    ["Head back out", () => {}]
  ]);
}
function pip() {
  if (flag("brief")) return shop();
  if (!flag("tea") || !pasted()) return message("Meet Ma and paste a copy first");
  if (!flag("union")) return message("Show the paper at the Union Rooms first • East");
  still("hotel_09", script("pip.van"), () =>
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
    ...(flag("liftPip") ? [] : [[script("pip.title"), liftPip]]),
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
    return still(photo("tannery_09").pic, script("tom.bat"), () => say("c1.19.bat c1.19.roll"));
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
      script("tom.ghost"),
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
    radio: "tick",
    valve: "bo_step_metal",
    flood: "pin_print",
    reel: "camera_open"
  }[o.id];
  fx(soundName);
  p.flags[o.id] = true;
  for (const guard of guards) {
    guard.distracted = tick + 8;
    guard.bearing = Math.atan2(o.y - guard.y, o.x - guard.x);
    guard.alert = 0;
  }
  message("They're looking away • Eight seconds");
}
function finale() {
  optionMenu(
    script("end.card"),
    [
      ["Read your issues", () => archive(finale)],
      ["All photographs", () => album(p.photos, finale)],
      ["Letters from readers", () => readerBook(finale)],
      ...(p.order != null ? [["Len's order • Thursday", () => orderStub(finale)]] : []),
      ...(flag("afterSix")
        ? [["After Six • Mags and Tomas", () => afterSixPage("issue", finale)]]
        : []),
      [
        p.paid ? "Rent paid • " + p.marks + " left" : p.arrears + " short • Bakery at four",
        () => receipt(finale)
      ],
      ["Last March • Replay", () => memoryScene(0, true)],
      ["Title screen", title]
    ],
    title
  );
}
