function issueSlots() {
  return p.issues.length
    ? TUNE("zine.photo_slots") + TUNE("zine.cover_slots")
    : TUNE("zine.issue0.photo_slots");
}
function develop() {
  let roll = p.photos.filter((a) => !a.ready);
  if (!roll.length) return album();
  for (const a of roll) a.ready = true;
  save();
  const after = () => {
    if (!p.issues.length)
      talk(
        "bo",
        "Sterling-Holt. The van belonged to them. If I put these pictures in Crowbar Quarterly, maybe somebody will know why.",
        null,
        3
      );
    else if (flag("returned")) talk("bo", "Two doors. Same seal. Time for another issue.");
  };
  show({ kind: "develop", roll, index: 0, back: after });
}
function desk() {
  if (p.issues.length === 2) return archive();
  if (p.issues.length === 1 && !flag("returned"))
    return talk("bo", "Next issue needs a lead. The van, the tannery, that symbol over the door…");
  let roll = unspent().filter((a) => a.ready);
  if (roll.length < issueSlots())
    return talk(
      "bo",
      unspent().length >= issueSlots()
        ? "I need to develop the film first. The darkroom is on the left."
        : "I need " +
            (issueSlots() - roll.length) +
            " more developed prints. Extras count. P raises the camera here, too."
    );
  show({ kind: "desk", index: 0, roll, selected: [], back: () => {} });
}
function choosePrint() {
  let w = menu,
    i = p.photos.indexOf(w.roll[w.index]);
  if (w.selected.includes(i)) w.selected.splice(w.selected.indexOf(i), 1);
  else if (w.selected.length < issueSlots()) w.selected.push(i);
  if (w.selected.length === issueSlots()) w.index = w.roll.length;
  else w.index = (w.index + 1) % w.roll.length;
}
function publish() {
  let indices = menu.selected,
    issue = p.issues.length;
  if (indices.length !== issueSlots() || indices.some((i) => p.photos[i].issue != null)) return;
  let stats = issueValue(indices);
  p.issues.push({ images: indices.map((i) => p.photos[i].src), ...stats, post: p.post });
  indices.forEach((i) => (p.photos[i].issue = issue));
  p.post = [];
  p.marks += stats.pay;
  p.cred += TUNE("zine.cred_per_issue");
  event("publish", stats.pay);
  save();
  show({
    kind: "spread",
    number: issue,
    back: () =>
      talk(
        "bo",
        "Crowbar Quarterly #" +
          issue +
          " • " +
          stats.pay +
          " Marks and 3 Cred. " +
          (issue
            ? "I ran a red thread between the doors. The string goes straight through the canal."
            : "Pip left a note on the counter. Same company just bought Halvorsen Tannery. Time to visit the Lint Trap."),
        null,
        1
      )
  });
}
function archive() {
  if (!p.issues.length) return talk("bo", "A whole shelf for one issue. I like my odds.");
  optionMenu(
    "Crowbar Quarterly",
    p.issues.map((a, i) => [
      "Issue #" + i + " • " + a.pay + " Marks",
      () => show({ kind: "spread", number: i, back: archive })
    ])
  );
}
function album(roll = p.photos, back = () => {}, name = "Contact sheet") {
  if (!roll.length) return message("No prints yet");
  show({ kind: "album", roll, back, name, index: 0 });
}
function station(index) {
  switch (index) {
    case 1:
      return develop();
    case 2:
      return album(p.photos.filter((a) => a.ready));
    case 3:
      return desk();
    case 4:
      return journal(4);
    case 5:
      return rest();
    case 7:
      return album(
        p.photos.filter((o) => o.ready),
        () => {},
        "Gallery wall"
      );
    case 8:
    case 16:
      return journal(5);
    case 9:
    case 23:
      return talk("bo", p.letter || "Just a coupon for tea. Ma, I live upstairs.");
    case 10:
      return talk(
        "bo",
        p.variant
          ? "A breath. Two small clicks. Then the line goes dead. …Mags?"
          : "Pip left a message. “Bo, come by the shop. I've got something for that camera.”",
        null,
        3
      );
    case 11:
      prefs.music = prefs.music ? 0 : 50;
      write(prefKey, prefs);
      startSound();
      return message(prefs.music ? "Now playing • Marrowgate" : "Needle lifted");
    case 12: {
      const count = Math.min(p.tin, TUNE("inventory.snack_cap") - p.snacks);
      p.snacks += count;
      p.tin -= count;
      heal(20);
      save();
      return message("Tea • " + p.snacks + " snacks packed");
    }
    case 13:
      if (flag("gift") && !p.items["shiny.08"])
        return chooseItem({ id: "shiny.08", kind: "shiny", x: 24, y: 4 });
      if (flag("fed")) return message("Pecks will find it at dawn");
      if (!p.snacks) return message("An empty feeder • try Ma's");
      return talk("bo", "Something for Pecks?", [
        [
          "Leave a rice cake",
          () => {
            p.snacks--;
            p.flags.fed = true;
            save();
          }
        ],
        ["Maybe later", () => {}]
      ]);
    case 14:
    case 21:
      p.flags.water = true;
      save();
      return message("Watered • a new leaf is uncurling");
    case 15:
      return journal();
    case 17:
      return talk(
        "bo",
        "One of the button eyes came loose. Mags sewed it on upside down. Looks better that way.",
        null,
        1
      );
    case 18:
    case 20:
      return raiseCamera();
  }
}
function variant() {
  if (p.cred > p.hoard && p.cred >= TUNE("standing.v1.vesper_letter_cred_min")) return "cred";
  if (p.hoard > p.cred && p.hoard >= TUNE("standing.v1.dee_partner_hoard_min")) return "hoard";
  return "neutral";
}
function rest() {
  restock();
  if (flag("fed") && !p.items["shiny.08"]) p.flags.gift = true;
  if (p.issues.length < 2) {
    save();
    return card("scene_a_dawn_wake", "DAWN", "Fresh film • Nerve restored", () => {});
  }
  if (!p.variant) {
    p.variant = variant();
    p.letter = {
      cred: "“Issue One made the rounds. Mags would be proud.”  — Vesper",
      hoard: "“You've got an eye for value. Partners?”  — Dee",
      neutral: "Two issues. Two doors. One owl short."
    }[p.variant];
    save();
    return card("scene_b_evening_cosy", "EVENING", "The first readers", () =>
      talk("bo", p.letter + "  The answering machine is blinking.")
    );
  }
  save();
  card(
    { cred: "scene_g1_code_leaning", hoard: "scene_g2_hoard_leaning" }[p.variant] ||
      "scene_f_cliffhanger",
    "THREE KNOCKS",
    "An envelope slides under the door.",
    ending
  );
  fx("knock");
}
function ending() {
  p.finished = true;
  save();
  show({ kind: "letter", back: credits });
}
function buy(item) {
  if (p.gear.includes(item.id) || p.marks < +item.cost) return;
  p.marks -= +item.cost;
  p.gear.push(item.id);
  for (let change of item.effects.split(";")) {
    const [key, v] = change.split("=");
    p.boost[key] = Number(v);
  }
  save();
  talk(
    "pip",
    item.name + ". Try it out before you go. The tannery's east, past the last streetlight.",
    null,
    1
  );
}
function shop() {
  if (p.gear.length >= p.issues.length) {
    return talk("pip", "Fresh film? Ten Marks for twelve shots.", [
      [
        "Buy a roll • 10",
        () => {
          p.marks -= 10;
          p.film += TUNE("film.roll_item_shots");
          save();
        },
        p.marks < 10
      ],
      ["Leave", () => {}]
    ]);
  }
  const available = DB.upgrades.filter((a) => !p.gear.includes(a.id));
  optionMenu(
    "Pip's bench • " + p.marks + " Marks",
    available.map((a) => [
      a.name + " • " + a.cost,
      () => buy(a),
      p.marks < +a.cost,
      a.description.replace("->", "→")
    ]),
    () => {}
  );
}
function teaShop() {
  if (!flag("tea")) {
    p.flags.tea = true;
    const n = p.snacks + TUNE("economy.ma_gift_snacks");
    p.snacks = Math.min(n, TUNE("inventory.snack_cap"));
    p.tin = n - p.snacks;
    save();
    return talk(
      "ma",
      "Two rice cakes. One for you and one for… well. Take them both. I'll keep the kettle on.",
      null,
      2
    );
  }
  talk("ma", "Still warm.", [
    [
      "Rice cake • 5 Marks",
      () => {
        p.marks -= 5;
        p.snacks++;
        save();
      },
      p.marks < 5 || p.snacks >= TUNE("inventory.snack_cap")
    ],
    ["See you, Ma.", () => {}]
  ]);
}
function tomas() {
  p.flags.metTomas = true;
  save();
  if (seen("tannery.sub.09") && flag("staff") && !flag("reward")) {
    p.flags.reward = true;
    p.film += TUNE("film.roll_item_shots");
    save();
    return talk(
      "tomas",
      "A bat! Thirty years I kept a light on for a ghost. Keep this roll, kid. Twelve frames.",
      null,
      1
    );
  }
  if (flag("staff"))
    return talk(
      "tomas",
      "The little gate west of the big one. Stay left. The stairs down are behind the lockers."
    );
  talk(
    "tomas",
    "Been hearing a ghost in the rafters. Bring me a picture and I'll tell the night shift. I'll leave the staff door off the latch.",
    [
      [
        "♥  I'll look for your ghost.",
        () => {
          p.flags.staff = true;
          save();
          message("Staff gate open • west of the main gate");
        }
      ],
      ["■  I'll take the canal.", () => {}]
    ]
  );
}
function meetDee(exiting, pass = () => {}) {
  const sales = Object.keys(p.items).filter(
    (id) => items[id].sell_value > 0 && p.items[id] === "take" && !p.sold.includes(id)
  );
  const finish = () => {
    p.flags[exiting ? "exitDee" : "metDee"] = true;
    pass();
    save();
  };
  const deal = () => {
    p.flags.deal = true;
    finish();
  };
  let options = sales.map((id) => [
    "Sell " + items[id].name + " • " + items[id].sell_value,
    () => {
      p.sold.push(id);
      p.marks += +items[id].sell_value;
      deal();
    }
  ]);
  if (exiting && flag("deal")) {
    if (seen("tannery.sub.07"))
      options.push([
        "Show the purchase letter",
        () => {
          finish();
          talk(
            "dee",
            "Regardless of condition? They don't care what we strip. They want what's under it.",
            null,
            4
          );
        }
      ]);
    options.push(["See you around.", finish]);
  } else {
    if (!exiting && p.snacks)
      options.push([
        "Trade a rice cake",
        () => {
          p.snacks--;
          deal();
        }
      ]);
    options.push(
      [
        "Talk your way through",
        () => startEncounter({ id: "dee", opponent: "opp.dee", name: "Dee" }, finish)
      ],
      ["Step back", () => {}]
    );
  }
  talk(
    "dee",
    exiting
      ? "Heading out? Let's see what you found."
      : "A camera. That's new. What did you bring for the Pickers?",
    options,
    3
  );
}
