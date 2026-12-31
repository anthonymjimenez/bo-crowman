// Map the old camera's subject IDs to the twenty subjects in the manuscript.
// Keep the actual negative (including its crop, flash and pose) for every reader.
const topics = {
  hotel_01: "room",
  hotel_02: "lamp",
  hotel_03: "clock",
  hotel_04: "bell",
  hotel_05: "piano",
  hotel_07: "window",
  hotel_08: "water",
  hotel_10: "bed",
  hotel_11: "porter",
  hotel_13: "card",
  tannery_01: "vats",
  tannery_03: "machines",
  hooks: "hooks",
  tannery_09: "bat",
  ashcombe_06: "mural",
  frame12: "march",
  ashcombe_13: "now",
  mags_thursday: "bo",
  block: "row",
  press: "press"
};
const readyPrints = () => p.photos.filter((a) => a.ready && topics[a.id]);
const remembers = (who, id) => p.shown[who]?.includes(id);
const inPrint = (id) => lastIssue()?.page.includes(id);
const soldTo = (who) => (p.shown[who] || []).some(inPrint);

function visit(who, intro, extras = []) {
  optionMenu(who, [
    ["Show a photograph", () => wc(intro, () => showTo(who)), !readyPrints().length],
    ...extras,
    ["Back", () => {}]
  ]);
}
function showTo(who, after = () => {}, opts = {}) {
  const roll = readyPrints().filter(
    (a) => (!opts.hotel || a.spot === "hotel") && a.id !== opts.except
  );
  if (!roll.length) return message("Develop a print first");
  const pick = () => {
    album(roll, opts.required ? null : () => {}, (a) =>
      present(who, a, () => {
        save();
        if (opts.required || roll.length < 2 || opts.once) return after(a);
        decide(
          who,
          [
            [33, () => after(a)],
            [34, pick]
          ],
          () => after(a)
        );
      })
    );
    menu.reader = who;
    menu.index = Math.max(
      0,
      roll.findIndex((a) => !remembers(who, a.id))
    );
  };
  pick();
}
function present(who, a, after) {
  const sent = (p.shown[who] ??= []),
    repeat = sent.includes(a.id);
  if (!repeat) sent.push(a.id);
  const reply = ["show." + who + "." + topics[a.id]];
  if (who === "Tomas" && a.id === "tannery_09" && !repeat) {
    reply.splice(0, 1, 257, "bird");
    p.flags.reward = true;
  } else if (who === "Mags" && a.id === firstFrame && !repeat)
    reply.push("moreMags", "terms", "deal");
  else if (!repeat && sent.length === 2 && DB.script["wc.second" + who]) {
    reply.push("second" + who);
    if (who === "Mags") reply.push("secondMags2");
  } else if (!repeat && who === "Len" && sent.length === 1) reply.push("firstLen");
  fx("paper");
  wc(reply, after);
  menu.print = a;
}
// Album shortcut only offers people who are physically present. The route still
// belongs to the player. No jump to an unvisited room or automatic story skip.
function readersHere() {
  if (p.finished || !p.day) return [];
  const here = (id) => dist(p, marker(id)) < 3;
  if (m.id === "union_rooms")
    return [
      ["ur.kit", "metKit", "Kit"],
      ["ur.len", "metLen", "Len"]
    ]
      .filter(([id, met]) => flag(met) && here(id))
      .map(([, , who]) => who);
  if (m.id === "lint_trap" && flag("brief") && here("npc.pip")) return ["Pip"];
  if (m.id === "tannery_lane" && flag("metTomas") && here("npc.tomas")) return ["Tomas"];
  if (m.id === "tannery.yard" && flag("metDee") && here("npc.dee")) return ["Dee"];
  if (m.id === "ashcombe.tower" && flag("roll")) return ["Mags"];
  if (!street()) return [];
  return [
    ["ma", "Ma"],
    ["stall", "Seller"],
    ["pell", "Mrs Pell"]
  ]
    .filter(([id]) => interactive().some((o) => o.id === id) && dist(p, place(id)) < 3)
    .map(([, who]) => who);
}
function offerPrint(w) {
  const a = w.roll[w.index],
    who = readersHere()[0];
  if (!who || !a.ready || !topics[a.id] || w.pick) return;
  present(who, a, () => {
    save();
    show(w);
  });
}
function pip() {
  if (p.stage !== "wash") return visit("Pip", "askpip", [["Pip's shelf", shop]]);
  const hand = () =>
    showTo(
      "Customer",
      (a) =>
        wc("186 first", () =>
          showTo(
            "Customer",
            () =>
              wc("189 190 pipwage", () => {
                sceneMusic("posting");
                p.flags.brief = true;
                p.marks += 3;
                fx("coins");
                done("seeds", "+3 Marks • Mrs Pell, then Kit");
              }),
            { hotel: true, required: true, except: a.id }
          )
        ),
      { hotel: true, required: true }
    );
  wc("180 181 182 184", hand);
}
function tomas() {
  if (!flag("metTomas"))
    return wc("236 237 238 239 241 242", () => {
      p.flags.metTomas = p.flags.staff = true;
      done(null, "Staff gate open • Or use the Pickers' hole");
    });
  if (seen("tannery_09") && flag("returned") && !flag("reward")) {
    return wc("tlook", () =>
      decide("The shape in the rafters", [
        [
          8,
          () => present("Tomas", photo("tannery_09"), () => done(null, "Head west for home"))
        ],
        [9, () => wc("wait", () => done())]
      ])
    );
  }
  visit("Tomas", "tlook", [["Ask for a portrait", () => ask("tomas")]]);
}
function meetDee() {
  const met = () => {
    p.flags.metDee = true;
    done();
  };
  wc(244, () =>
    decide("Dee • The radiator", [
      [
        6,
        () =>
          playMoment(
            "radiator",
            () =>
              wc(248, () => {
                p.flags.helped = true;
                p.pocket = 10;
                fx("coins");
                met();
                message("+10 Marks • Put aside");
              }),
            2.8
          )
      ],
      [7, () => wc("refund", met)]
    ])
  );
}
