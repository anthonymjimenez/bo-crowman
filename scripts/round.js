// Keep the neighbourhood patrol and the hotel porter distinct.
caption.hotel_12 = "The night porter";
caption.booth = "Porter's desk";
for (const o of special["hotel.ballroom"]) {
  if (o.id === "chief") o.label = "Talk to the porter";
  if (o.id === "hotel_12") o.label = caption.hotel_12;
}
// The rooms belong to the same continuous tile world as Rookery Row.
places.flat = [40, 15, "Mags's • Upstairs"];
rooms.mags_flat = "Mags's flat";
maps.mags_flat = {
  ...maps.nest_loft,
  id: "mags_flat",
  title: rooms.mags_flat,
  size_tiles: [20, 12],
  elevation: [],
  lights: [],
  props: [],
  guards: [],
  triggers: [],
  grid: Array.from({ length: 12 }, (_, y) =>
    y < 6 || y > 9 ? "#".repeat(20) : "#..................#"
  ),
  connections: [walkOn(18, 7, "flat.door", "Down to the Row", "exit")],
  markers: [
    walkOn(2, 6, "flat.bed", "Side Door • New issue"),
    walkOn(6, 6, "flat.wall", "Thursday pictures"),
    walkOn(10, 6, "flat.bus", "Last bus • Contact sheet"),
    walkOn(13, 6, "flat.desk", "Atlas proofs"),
    walkOn(16, 6, "flat.shelf", "Top shelf")
  ]
};
links["flat.door"] = ["Rookery Row", "rookery_row", 40, 15];
const road = [
  [33, "84 85 86 87"],
  [22, "88 89 90 91 92"],
  [11, "94 95 96 97"],
  [4, "98 99 100 101"]
];
function onTheWay() {
  if (!street() || p.stage !== "west" || menu) return false;
  const beat = road.find(([x]) => p.x <= x && !flag("walk" + x));
  if (!beat) return false;
  const [x, ids] = beat;
  wc(ids, () => {
    p.flags["walk" + x] = true;
    done(null, "West • Gilded Perch");
  });
  return true;
}
function rentNotice() {
  sound.scene = null;
  wc(34, () =>
    notice(
      "Rent notice",
      [
        "Sterling-Holt Properties",
        "The Nest • Rookery Row",
        "80 Marks → 120 Marks",
        "Due Sunday • Six o'clock"
      ],
      () =>
        wc("36 37 38", () =>
          sixTen(() => wc("40 41 43 bell", () => done("home", "Home • Check the desk")))
        )
    )
  );
}
function flatAction(id) {
  switch (id) {
    case "flat.wall":
      return still("t19", "Thursdays • A print a week", () => wc("thurs mustard"));
    case "flat.desk":
      return wc("desk");
    case "flat.bus":
      return wc("oldbus latebus latebus2 latebus3 latebus4", () => {
        p.flags.bus = true;
        done();
      });
    case "flat.bed":
      return still("t20", "Side Door • The Gilded Perch", () => {
        if (flag("plan")) return;
        wc("61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 77 78", () => {
          p.flags.plan = true;
          done(null, "Top shelf • Beside the door");
        });
      });
    case "flat.shelf":
      if (!flag("plan") || flag("camera")) return wc("shelf");
      fx("camera_open");
      return playMoment(
        "handoff",
        () =>
          wc("80 81", () => {
            p.flags.camera = true;
            done("west", "Head downstairs with Mags");
          }),
        1.6
      );
  }
}
function atDawn() {
  go = null;
  p.stage = "dawn";
  delete p.sixAM;
  save();
  const home = () => {
    p.day = 1;
    p.stage = "prints";
    p.film = 12;
    enter("nest_loft", 21, 8);
    chapter("Friday", "The Nest   •   The first roll", "Darkroom at the far end.", () => {});
  };
  const after = () =>
    wc(
      "155 157 158 160 161 162 163 164 " +
        (p.hotelSpent ? "allroll busline" : "165") +
        " 166 167",
      home
    );
  wc("150 151 152 153", () => {
    fx("demolition");
    p.sixAM = t;
    show({ kind: "dawn", back: after });
  });
}
// The shot is built from the same two exposures that the player lines up
// on Sunday. Anchor the far roofline while the dome sinks behind the viaduct.
function dawnView() {
  const elapsed = p.sixAM == null ? 0 : prefs.flashSafe ? 6 : t - p.sixAM;
  const k = clamp((elapsed - 0.28) / 2, 0, 1);
  sprite("ashcombe_13", 0, 0);
  part("ashcombe_13", 82, 54, 172, 54, 72, 76);
  clipped(75, 28, 90, 98, () =>
    part("beforeTrain", 75, 28 + Math.floor(100 * k * k), 75, 28, 90, 98)
  );
  wash(0, 0, 320, 95, "#23103d15", "#f0886d66");
  glow(48, 66, 105, "#ffb561", 0.42);
  if (k) {
    for (let i = 0; i < 50; i++) {
      const h = clamp(elapsed - 0.62 - (i % 7) * 0.12, 0, 4);
      const x = 119 + Math.sin(i * 2.7) * (12 + 19 * h) + h * 4;
      const y = 125 - (((i * 7) % 20) + 5) * h;
      fade(0.7 * clamp(h * 3, 0, 1) * clamp(1.5 - h * 0.33, 0, 1), () =>
        oval(x, y, 5 + 4 * h, 4 + 3 * h, i % 3 ? "#a37873" : "#624958")
      );
    }
    for (let i = 0; i < 10; i++) {
      const x = 95 + ((i * 17) % 70) + (i - 4) * elapsed * 5,
        y = 89 - i * 2 - elapsed * (14 + i * 3);
      const d = prefs.flashSafe ? 1 : Math.cos(i + elapsed * 13) * 2;
      line(x - 2, y - d, x, y, ink);
      line(x, y, x + 2, y - d, ink);
    }
  }
  block(0, 132, 320, 48, "#160e26");
  block(0, 130, 320, 3, "#714559");
  actor("bo_idle", 211, 136, point(0, -1), 2);
  sprite("mags_from_behind", 231, 92, 34, 46);
  if (menu?.kind === "dawn") footer("Six o'clock   •   The Gilded Perch     ▸", back);
}
const routeStops = ["stall", "pell", "pip"];
const parcels = () => routeStops.filter((id) => !flag("paid." + id));
function deliver(stop, marks) {
  if (flag("paid." + stop)) return;
  p.flags["paid." + stop] = true;
  p.marks += marks;
  fx("coins");
  if (!flag("thursday")) {
    p.portraitStop = stop;
    p.pendingPose = true;
    companion = { x: p.x + (p.x < 5 ? 2 : -2), y: p.y, face: point(p.x < 5 ? -1 : 1, 0) };
    save();
    return takeThursday();
  }
  done(
    parcels()[0] || "ma",
    "+" + marks + " Marks • " + (parcels().length ? "One parcel left" : "Tea at Ma's")
  );
}
function streetGoal() {
  if (!p.day && routeStops.includes(p.stage)) {
    const left = parcels();
    const dest = place(left[0]);
    return {
      ...dest,
      text: ["", "Last parcel", "Two left", "Three parcels"][left.length] + " • " + dest.label
    };
  }
  const [id, text] = {
    ma: ["ma", "Tea at Ma's"],
    home: ["home", "Home • The Nest"],
    flat: ["flat", "East • Upstairs at Mags's"],
    west: ["west", "West • Gilded Perch"],
    prints: ["home", "Home • Develop the hotel film"],
    tea: ["ma", "Bring the prints to Ma's"],
    wash: ["pip", "The Lint Trap • Pip"],
    seeds: ["pell", "Rags for Mrs Pell • West"],
    club: ["union", "Kit's rags • Union Rooms"],
    layout: ["home", "Home • Lay out the hotel pages"],
    tannery: ["east", "East • Tannery Lane"],
    works: ["home", "The Nest • Develop the tannery roll"],
    call: ["home", "Home • The phone"],
    batteries: ["ma", "Batteries • Ma's Tea"],
    hill: ["east", "East • Hill Road"],
    sunday: ["union", "Union Rooms • Bring Kit the prints"],
    sales: ["union", "Union Rooms • Meeting at four"],
    rent: ["ma", "Count up with Ma • Six o'clock"],
    glass: ["pawn", "Meet Mags • Pawn & Loan"],
    portrait: ["pawn", "One last picture"]
  }[p.stage] || ["home", "Home • The Nest"];
  return { ...place(id), text };
}
function streetAction(o) {
  switch (o.id) {
    case "union":
      return enter("union_rooms", 4.5, 7);
    case "pawn":
      return pawnWindow();
    case "home":
      return enter("nest_loft", 28, 7);
    case "flat":
      return enter("mags_flat", 17, 7);
    case "stall": {
      if (p.day) {
        if (
          p.stage === "rent" &&
          !flag("lastSale") &&
          lastIssue().sales + Number(flag("freeCopy")) < 50
        )
          return wc("sale", () => {
            p.flags.lastSale = true;
            recordSales(1);
            done(null, "One more copy • +1 Mark");
          });
        return visit("Seller", "stall", [["Ask for a portrait", () => ask("stall")]]);
      }
      const sign = () => wc(12, () => deliver("stall", 3));
      return wc("6 7 8", () =>
        decide("The seller waits.", [
          [27, () => wc("denied nosir", sign)],
          [28, sign]
        ])
      );
    }
    case "pell":
      if (p.day) {
        if (p.stage !== "seeds") return visit("Mrs Pell", "pe");
        return wc("193 pe", () =>
          showTo(
            "Mrs Pell",
            () =>
              wc("195 196 197 199 200 201 202", () => {
                p.flags.request = true;
                done("club", "Kit • Union Rooms, past Pawn & Loan");
              }),
            { hotel: true }
          )
        );
      }
      return flag("pellHint")
        ? deliverPell()
        : wc(14, () => {
            p.flags.pellHint = true;
            message("Space • Climb to Mrs Pell");
          });
    case "pip":
      if (p.day) return enter("lint_trap", 5, 10);
      return wc("18 19 21", () => deliver("pip", 3));
    case "ma":
      if (!p.day) return rentNotice();
      if (p.stage === "tea") sceneMusic("tea");
      if (p.stage === "tea")
        return wc("173 174 175 176 corner mother", () =>
          showTo("Ma", () => {
            p.flags.tea = true;
            done("wash", "Pip • The Lint Trap");
          })
        );
      if (p.stage === "batteries")
        return wc("264 265 266 267 268 270 271 274", () => {
          p.flags.batteries = true;
          done("hill", "East • Last bus to Hill Road");
        });
      if (p.stage === "rent") return rentDay();
      return visit("Ma", "mother");
    case "west":
      if (onTheWay()) return;
      p.stage = "hotel";
      p.film = 5;
      return enter("hotel.lobby", 18, 24);
    case "phone":
      fx("VOX_phone_clicks");
      return wc("quiet");
    case "east":
      if (p.stage === "hill") return leaveForAshcombe();
      return enter("tannery_lane", 1, 10);
  }
}
function deliverPell() {
  fx("bo_climb_pipe");
  p.flags.ladder = true;
  wc(16, () => {
    p.flags.ladder = false;
    deliver("pell", 2);
  });
}

// New compositions use the same 16-pixel foot grid, cast and city layers.
function paintFlat() {
  wash(0, 0, 320, 180, "#552746", "#241c3c");
  for (let x = 0; x < 320; x += 7) {
    block(x, 0, 2, 89, "#90405160");
    block(x + 2, 0, 1, 89, "#ffad7a20");
  }
  block(0, 79, 320, 16, "#311d36");
  block(0, 77, 320, 3, "#9a4b48");
  for (let y = 94; y < 181; y += 8)
    for (let x = -(y % 24) * 2; x < 320; x += 54) {
      block(x, y, 53, 7, ["#532e42", "#67364a", "#482942"][Math.floor((x + 80 + y) / 54) % 3]);
      block(x, y, 49, 1, "#ba736024");
    }
  stipple(0, 94, 320, 80, 670, ["#2b153c72", "#ec9a7825"], 3);
  block(17, 4, 73, 68, ink);
  sprite("window_skyline_night", 20, 6, 67, 62);
  for (let x of [20, 42, 65, 86]) block(x, 6, 2, 62, ink);
  block(20, 29, 67, 2, ink);
  block(15, 68, 78, 4, "#d1745b");
  patch([20, 72, 88, 72, 143, 180, 75, 180], "#f7807a25");
  sprite("prop_nest_curtain_open", 9, 3, 88, 71);
  anchored("prop_nest_bed_slept", 45, 102);
  block(19, 84, 23, 13, paper);
  block(20, 85, 21, 4, pink);
  sprite("hotel_01", 23, 90, 16, 6);
  block(99, 17, 71, 52, "#311936");
  edge(100, 18, 69, 50, "#b16146");
  for (let i = 0; i < 6; i++) {
    const x = 105 + (i % 3) * 21,
      y = 23 + Math.floor(i / 3) * 21;
    block(x, y, 16, 18, paper);
    sprite(wallPrint(i), x + 1, y + 1, 14, 13);
    block(x + 6, y - 1, 4, 2, i % 2 ? pink : gold);
  }
  anchored("prop_nest_plant_s3", 100, 101);
  sprite("prop_nest_zine_desk_wip", 171, 57, 72, 51);
  anchored("prop_nest_bedside_lamp", 181, 75);
  anchored("prop_nest_gear_shelf", 253, 97);
  sprite("prop_nest_door_hall_light", 276, 21, 39, 90);
  anchored("prop_nest_string_lights", 166, 18);
  glow(181, 56, 60, "#ff9c4b", 0.36);
  glow(303, 94, 60, gold, 0.2);
  glow(45, 51, 52, "#688dee", 0.24);
  block(101, 121, 121, 31, "#773348");
  edge(103, 122, 117, 28, "#c9785e");
  edge(107, 124, 109, 24, "#ad5458");
  for (let i = 0; i < 7; i++) oval(119 + i * 14, 135, 4, 3, "#d8856044");
}
function preparePlates() {
  images.lastThursday = painted(320, 180, () => {
    shopGlass("pawn.pair");
    sprite("mags_looking_round", 116, 8, 130, 182);
    glow(252, 59, 76, "#ff984b", 0.2);
    stipple(0, 0, 320, 180, 2800, ["#25153525", "#f6b28116"], 1);
  });
  images.block = painted(320, 180, () => {
    g.save();
    g.scale(0.5, 0.5);
    g.translate(-24, 4);
    for (const layer of ["1_sky", "2_far", "3_street", "4_signs"])
      sprite("thursday_" + layer, 0, 0);
    sprite("thursday_7_el", 0, 0);
    sprite("fire_escape", 18, 164);
    sprite("washing", 46, 137);
    sprite("news", 289, 223);
    sprite("bags", 450, 224);
    sprite("stall", 583, 185);
    actor("ambient_cat_idle", 241, 259, point(-1, 0), 0, 0);
    sprite("thursday_6_cars", 0, 52);
    g.restore();
    stipple(0, 0, 320, 180, 2000, ["#25153525", "#f6b28116"], 1);
  });
  images.press = painted(320, 180, () => {
    g.save();
    g.translate(-68, -24);
    g.scale(1.4, 1.4);
    paintUnion();
    actor("kit_idle", 124, 123, point(-1, 0), 0, 0);
    g.restore();
  });
}
function fridayPreview() {
  newGame(true);
  Object.assign(p, {
    day: 1,
    stage: "seeds",
    pose: 0,
    film: 12,
    flags: { camera: true, develop1: true, brief: true, tea: true }
  });
  p.photos = [
    personalPrint(),
    ...["hotel_08", "hotel_01", "hotel_07", "hotel_05", "hotel_10"].map((id) => ({
      id,
      pic: id,
      inverted: id === "hotel_08",
      spot: "hotel",
      day: 0,
      ready: true,
      stars: 4
    }))
  ];
  enter("rookery_row", 4.4, 15);
  streetAction(place("pell"));
}
