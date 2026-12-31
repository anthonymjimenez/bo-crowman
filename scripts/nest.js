// Three evenings at the desk make a single edition.
function homeGoal() {
  const station = (id, text) => ({ ...homeSpots.find((o) => o.id === id), text });
  if (!p.day && !flag("envelopes")) return station("desk", "Desk • The envelopes");
  if (
    p.stage === "prints" ||
    (p.stage === "works" && !flag("develop2")) ||
    (p.day === 3 && !flag("develop3"))
  )
    return station("film", "Darkroom • Develop the film");
  if (p.stage === "layout" || p.stage === "works")
    return station("desk", "Zine desk • Choose your pages");
  if (p.stage === "call") return station("phone", "The phone is ringing");
  return { ...marker("n.door"), text: !p.day ? "Downstairs • Meet Mags" : streetGoal().text };
}
function station(id) {
  if (id === "records") return recordPlayer();
  if (id === "window")
    return still(
      p.day === 3 ? "nest_01_c" : "nest_01_a",
      "Marrowgate • From my window",
      () => {}
    );
  if (!p.day) {
    if (id === "desk")
      return still("t16", "CROWBAR QUARTERLY • Notes on old envelopes", () => {
        p.flags.envelopes = true;
        done("flat", "Mags's flat • Upstairs by the payphone");
      });
    if (id === "album" || id === "wall")
      return still("t15", "Side Door • When Mags ran it", () => {});
    if (id === "phone") return wc("quiet");
    return wc(id === "film" ? "dry" : "case");
  }
  if (id === "album") return album();
  if (id === "film") return develop();
  if (id === "desk") {
    if (booked()) return archive();
    if (p.stage === "layout" || (p.stage === "works" && flag("develop2"))) return desk();
    return message(
      p.day === 3 && flag("develop3")
        ? "Kit has the press at the Union Rooms"
        : objective().text
    );
  }
  if (id === "phone") {
    if (p.stage !== "call") return message("No new messages");
    const hangup = () =>
      wc("phone", () => {
        p.flags.call = true;
        done("batteries", "Get batteries at Ma's • Hill Road tonight");
      });
    fx("VOX_phone_clicks");
    return wc(260, () =>
      decide("Two clicks. A pause.", [
        [10, () => signal("phone", hangup)],
        [
          11,
          () => {
            p.flags.longWait = true;
            hangup();
          }
        ]
      ])
    );
  }
  if (id === "wall")
    return album(
      p.photos.filter((a) => a.ready),
      () => {},
      (a) => {
        p.hung = a.id;
        fx("pin_print");
        done(null, "Pinned • " + caption[a.id]);
      }
    );
  if (id === "rest") return message(objective().text);
}
function develop() {
  if (p.day === 3 && !flag("develop3")) return developMarch();
  const roll = p.photos.filter((a) => !a.ready);
  if (!["prints", "works"].includes(p.stage) || flag("develop" + p.day)) {
    if (!roll.length) return album();
    fx("darkroom_slosh");
    return show({
      kind: "contact",
      roll,
      back: () => {
        for (const a of roll) a.ready = true;
        done(null, "Prints ready • I opens the album");
      }
    });
  }
  fx("darkroom_slosh");
  const contact = () =>
    show({
      kind: "contact",
      roll,
      index: 0,
      back: () => {
        for (const a of roll) a.ready = true;
        p.flags["develop" + p.day] = true;
        if (p.day === 1)
          return inspect(photo("hotel_07"), "lights", () =>
            done("tea", "Bring a print to Ma's")
          );
        done(null, "Zine desk • Lay out the tannery");
      }
    });
  if (p.day === 1) return revealThursday(contact);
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
  if (booked()) return spread(lastIssue(), back);
  message("No issue yet");
  back();
}
const anchors = (n) => [["hotel_01"], ["tannery_01"], ["frame12", "ashcombe_13"]][n];
const required = (n) => [3, 2, 2][n];
const rollFor = (n) =>
  p.photos.filter(
    (a) =>
      !a.private &&
      !a.personal &&
      (n === 0
        ? a.spot === "hotel"
        : n === 1
          ? a.spot === "tannery"
          : a.spot === "ashcombe" && a.id !== "ashcombe_14")
  );
function desk() {
  sceneMusic("layout");
  const n = p.day - 1,
    fixed = anchors(n);
  const ids = [...new Set([...fixed, ...rollFor(n).map((a) => a.id)])];
  show({
    kind: "desk",
    n,
    roll: ids.map(photo),
    selection: p.pages[n]?.slice() || [...fixed],
    back: () => {}
  });
}
function choosePrint() {
  const w = menu,
    s = w.selection,
    a = w.roll[w.index];
  if (!a) return;
  if (anchors(w.n).includes(a.id)) return message("This print anchors the spread");
  const i = s.indexOf(a.id);
  if (i >= 0) s.splice(i, 1);
  else if (s.length < (w.n === 2 ? 3 : required(w.n))) s.push(a.id);
  else return message("Unpin one to make room");
  fx("pin_print");
}
function finishDesk() {
  const w = menu;
  if (w.selection.length < required(w.n)) return message("Choose " + required(w.n) + " prints");
  p.pages[w.n] = w.selection.slice();
  if (w.n === 2) {
    const selection = p.pages.flat();
    return show({
      kind: "cover",
      roll: ["frame12", ...selection.filter((id) => id !== "frame12")].map(photo),
      selection,
      back: () => show(w)
    });
  }
  optionMenu(
    "Keep these pages?",
    [
      [
        w.n ? "Put them away" : "Sleep • Saturday",
        () => {
          if (w.n) {
            fx("VOX_phone_clicks");
            return done("call", "The phone • By the bed");
          }
          p.day = 2;
          p.stage = "tannery";
          p.flags.saturday = true;
          p.film = 12;
          enter("nest_loft", 23, 8);
          chapter(
            "Saturday",
            "Halvorsen & Daughters",
            "Mrs Pell said they start on Tuesday.",
            () => {}
          );
        }
      ],
      ["Back to the desk", () => show(w)]
    ],
    () => show(w)
  );
}
function spread(issue, back, fresh = false) {
  show({ kind: "spread", issue, roll: [0, 1, 2], back, fresh });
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
    ["Keep the change", () => {}]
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
