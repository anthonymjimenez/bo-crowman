// Changes to the blockout are kept here so the source maps stay intact.
const maps = DB.maps,
  byId = (list) => Object.fromEntries(list.map((o) => [o.id, o]));
const subjects = byId(DB.subjects),
  items = byId([...DB.items, ...DB.shinies]),
  upgrades = byId(DB.upgrades);
const rooms = {
  "hotel.lobby": "Gilded Perch",
  "hotel.ballroom": "Ballroom",
  "hotel.subbasement": "Below the Perch",
  "hotel.upper": "Upper floor",
  nest_loft: "The Nest",
  nest_perch: "The Perch",
  rookery_row: "Rookery Row",
  lint_trap: "The Lint Trap",
  tannery_lane: "Tannery Lane",
  "tannery.yard": "Tannery yard",
  "tannery.vathall": "Vat Hall",
  "tannery.catwalks": "Catwalks",
  "tannery.basement": "Pump room"
};
const links = {
  "l.doors": ["Ballroom", "hotel.ballroom", 22, 29],
  "l.shaft": ["Lift cables", "hotel.upper", 44, 19],
  "l.pipe": ["Climb to room 314", "hotel.upper", 46, 25],
  "b.doors": ["Lobby", "hotel.lobby", 16, 1],
  "b.stairs": ["Basement", "hotel.subbasement", 3, 4],
  "s.stairs": ["Back to the dog", "hotel.ballroom", 3, 26],
  "s.shaft": ["Climb to the roof", "hotel.upper", 44, 19],
  "u.shaft": ["Down to reception", "hotel.lobby", 33, 4],
  "u.window": ["Service alley", "hotel.lobby", 35, 12],
  "u.glide": ["Glide off the roof"],
  "n.door": ["Rookery Row", "rookery_row", 14, 15],
  "n.perch": ["Up to the Perch", "nest_perch", 3, 8],
  "p.loft": ["Back downstairs", "nest_loft", 17, 7],
  "r.nest": ["Home", "nest_loft", 28, 7],
  "r.lint": ["The Lint Trap", "lint_trap", 5, 10],
  "r.east": ["Tannery Lane", "tannery_lane", 1, 10],
  "lt.door": ["Rookery Row", "rookery_row", 21, 15],
  "t.west": ["Rookery Row", "rookery_row", 42, 15],
  "t.race": ["A • Culvert", "tannery.yard", 4, 35],
  "t.gate": ["B • Climb the gate", "tannery.yard", 26, 35],
  "t.hole": ["C • Pickers", "tannery.yard", 52, 35],
  "t.wicket": ["D • Staff entrance", "tannery.yard", 10, 35],
  "y.culvert": ["Culvert to basement", "tannery.basement", 2, 9],
  "y.staff": ["Staff door", "tannery.vathall", 6, 27],
  "y.load": ["Loading bay", "tannery.vathall", 38, 27],
  "y.flue": ["Chimney to catwalks", "tannery.catwalks", 41, 16],
  "y.lane": ["Tannery Lane", "tannery_lane", 16, 5],
  "y.tow": ["Towpath", "tannery_lane", 4, 5],
  "y.picker": ["Picker hole", "tannery_lane", 23, 5],
  "y.wicket": ["Staff gate", "tannery_lane", 12, 5],
  "v.stairs_up": ["Catwalks", "tannery.catwalks", 3, 4],
  "v.stairs_down": ["Basement", "tannery.basement", 3, 13],
  "v.drain": ["Drain to basement", "tannery.basement", 30, 12],
  "v.vat_hop": ["Gold vat ladder", "tannery.catwalks", 27, 4],
  "v.staff": ["Staff door", "tannery.yard", 12, 17],
  "v.load": ["Loading bay", "tannery.yard", 45, 17],
  "c.stairs": ["Vat Hall", "tannery.vathall", 3, 4],
  "c.flue": ["Up the chimney", "tannery.yard", 54, 4],
  "c.hoist": ["Gold vat", "tannery.vathall", 29, 6],
  "b.culvert": ["Culvert to yard", "tannery.yard", 4, 9],
  "b.drain": ["Pipe to Vat Hall", "tannery.vathall", 31, 11]
};
const signs = {
  "npc.dee": "Dee",
  "npc.tomas": "Tomas",
  "npc.ma": "Ma",
  "npc.pip": "Pip",
  "int.snacks": "Tea shop",
  "int.shop": "Gear",
  "int.gas_door": "Gas store",
  "int.vantage": "Scout the yard",
  "int.code_poster": "The Code",
  "int.zine_rack": "Zines",
  "npc.biscuit": "Biscuit",
  "npc.counter": "Counter"
};
const cast = {
  "npc.ma": "ma_idle",
  "npc.pip": "pip_idle",
  "npc.tomas": "tomas_mop",
  "npc.dee": "dee_idle",
  "npc.biscuit": "biscuit_doze",
  "npc.counter": "ambient_rabbit_idle",
  "amb.urbexer": "ambient_hare_idle",
  "amb.customer": "ambient_cat_idle",
  "amb.jay_courier": "ambient_courier_idle",
  "amb.pigeon_pair": "critter_pigeon_idle",
  "amb.rat_kid": "critter_rat_idle",
  "amb.raccoon_vendor": "picker_raccoon_idle",
  "amb.crow_wire": "pecks_peck"
};
const notes = {
  "hotel.prop.01":
    "By order of Sterling-Holt. Demolition starts at dawn. No personal effects may be removed.",
  "hotel.prop.02":
    "Every name on the last shift has a line through it. Someone crossed out the date, too.",
  "hotel.prop.03": "Last Dance at the Gilded Perch. Admission for two. The stub is still attached.",
  "hotel.prop.04": "The radio is tuned to the races. The bowl has a name on it. Chief.",
  "hotel.prop.05": "Boiler log, 1931. Bricked up the door. Cold draft still comes through.",
  "hotel.prop.06":
    "Three lines of chalk. A crow's foot. Mags taught me that one. It means I was here.",
  "hotel.prop.07":
    "A postcard of the Perch on opening night. Someone has circled the roof in pencil.",
  "tannery.prop.01": "SOLD. Sterling-Holt Holdings. The paint is still wet.",
  "tannery.prop.02":
    "Zero days without an accident. Someone used the back to list twenty-five birthdays.",
  "tannery.prop.03":
    "A bolt cutter, a nest of copper wire and half a sandwich. The Pickers travel light.",
  "tannery.prop.04": "Sterling-Holt issues its staff a thermos. This one smells like soup.",
  "tannery.prop.05": "In the dye ledger someone wrote, for the girls, in six shades of blue.",
  "tannery.prop.06": "A child's glove, dipped in every dye the factory made.",
  "tannery.prop.07": "Survey stakes. They want to dig straight through the foundations."
};
const cfg = {
  reach: 1.85,
  hopTime: 0.32,
  chase: 4.25,
  noticeTime: 0.7,
  faceRange: 1.1,
  closeRange: 3,
  focus: 7.8,
  pan: 6,
  frameW: 126,
  frameH: 84,
  step: 0.87,
  standFleeMin: 30,
  standFleeBonus: 15,
  standFleeMax: 90,
  standFleeRange: 8,
  bluffMin: 40
};
const hDoor = "hotel.sub.06",
  van = "hotel.sub.09",
  tDoor = "tannery.sub.08";
for (const m of Object.values(maps)) {
  m.connections = m.connections.filter((o) => links[o.id]);
  if (m.id === "tannery.yard") {
    Object.assign(
      m.connections.find((o) => o.id === "y.lane"),
      { x: 26, y: 35 }
    );
    for (const [id, x] of [
      ["y.tow", 4],
      ["y.picker", 52],
      ["y.wicket", 10]
    ])
      m.connections.push({ id, x, y: 35 });
  }
  if (m.id === "tannery.basement") m.connections.find((o) => o.id === "b.stairs").id = "b.up";
  if (m.id === "hotel.upper")
    Object.assign(
      m.markers.find((o) => o.id === van),
      { y: 28 }
    );

  if (m.id === "hotel.ballroom")
    Object.assign(
      m.markers.find((o) => o.id === "hotel.sub.05"),
      { x: 34, y: 25 }
    );
  if (m.id === "nest_loft") Object.assign(m.connections[0], { x: 28, y: 6 });
  for (const o of m.connections) o.kind = "exit";
}
links["b.up"] = ["Vat Hall stairs", "tannery.vathall", 3, 15];

// Positions on the illustrated street use the same 16 px foot grid as the interiors.
const street = () => m?.id === "rookery_row";
const walkOn = (x, y, id, label, kind = "story") => ({ id, x, y, label, kind });
const row = maps.rookery_row;
row.connections = [];
row.markers = [];
row.lights = [];
row.grid = Array(20).fill(".".repeat(44));
row.size_tiles = [44, 20];
const loft = maps.nest_loft;
loft.markers = [];
loft.lights = [];
loft.connections[0].x = 28;
loft.connections[0].y = 7;
const upper = maps["hotel.upper"];
upper.markers.push(
  walkOn(31, 19, "312", "Room 312"),
  walkOn(37, 19, "porter", "The porter's room"),
  walkOn(31, 21, "corner", "Corner room")
);
const hotelList = [
  "hotel_01",
  "hotel_02",
  "hotel_03",
  "hotel_04",
  "hotel_05",
  "hotel_08",
  "hotel_10",
  "hotel_11",
  "hotel_12",
  "hotel_13"
];
const proof = ["tannery_01", "tannery_07", "tannery_08"];
const caption = {
  hotel_01: "The ballroom",
  hotel_02: "Chandelier",
  hotel_03: "Stopped clock",
  hotel_04: "Reception bell",
  hotel_05: "Grand piano",
  hotel_06: "The first door",
  hotel_07: "Mags",
  hotel_08: "After the rain",
  hotel_09: "The waiting van",
  hotel_10: "Room 312",
  hotel_11: "Porter's chair",
  hotel_12: "Chief",
  hotel_13: "Postcard",
  tannery_01: "The vats",
  tannery_02: "The chimney",
  tannery_03: "The machines",
  tannery_04: "Family in a boot",
  tannery_05: "Graffiti crow",
  tannery_06: "On the clock",
  tannery_07: "Purchase letter",
  tannery_08: "The second door",
  tannery_09: "The ghost",
  tannery_10: "Handprints",
  row_01: "The Lint Trap",
  row_02: "On the wire",
  row_03: "Tea at Ma's",
  row_04_stall: "Umbrella seller",
  lane_01_tomas: "Tomas",
  lane_02_dee: "Dee's hands",
  nest_01_a: "From the roof",
  nest_02: "Pecks",
  nest_03_look_back: "Looking back"
};
const idFor = (o) =>
  o.id.replace(".sub.", "_").replace("rookery_row", "row").replace("nest_01", "nest_01_a");
const bedViews = { 312: "target_312", porter: "target_porter", corner: "target_corner" };
const walls = [
  [2, 15],
  [7, 15],
  [16, 15],
  [23, 15],
  [31, 15],
  [40, 15]
].map(([x, y], i) => walkOn(x, y, "wall" + i, "Paste a copy"));
const places = {
  stall: [38, 15, "Umbrella stall"],
  pell: [3, 15, "Mrs Pell"],
  pip: [21, 15, "Lint Trap"],
  gap: [27, 15, "Side window"],
  ma: [10, 15, "Ma's Tea"],
  west: [0, 15, "Gilded Perch"],
  home: [14, 15, "The Nest"],
  east: [43, 15, "Tannery Lane"],
  phone: [41, 15, "Payphone"]
};
const place = (id) => walkOn(places[id][0], places[id][1], id, places[id][2]);
const homeSpots = [
  walkOn(3, 8, "film", "Darkroom"),
  walkOn(9, 8, "desk", "Zine desk"),
  walkOn(13, 8, "album", "Prints"),
  walkOn(15, 9, "records", "Record player"),
  walkOn(21, 8, "wall", "Photo wall"),
  walkOn(25, 7, "window", "Look outside"),
  walkOn(23, 9, "rest", "Bed"),
  walkOn(27, 9, "phone", "Answerphone")
];
const special = {
  "hotel.lobby": [walkOn(25, 6, "bell", "Ring for service")],
  "hotel.ballroom": [
    walkOn(34, 23, "piano", "Play a note"),
    walkOn(4, 15, "hotel_12", "Chief", "subject")
  ],
  "tannery.catwalks": [walkOn(32, 24, "family", "Under the mug")],
  "tannery.yard": [walkOn(25, 31, "radio", "Boombox"), walkOn(42, 20, "flood", "Floodlight")],
  "tannery.vathall": [walkOn(28, 19, "reel", "Start the reel")],
  "tannery.basement": [walkOn(14, 8, "valve", "Open the valve")]
};
