// Changes to the blockout are kept here so the source maps stay intact.
const maps = DB.maps,
  byId = (list) => Object.fromEntries(list.map((o) => [o.id, o]));
const subjects = byId(DB.subjects),
  items = byId([...DB.items, ...DB.shinies]),
  upgrades = byId(DB.upgrades);
const rooms = {
  union_rooms: "Union Rooms",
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
  "ashcombe.grounds": "Hill Road",
  "ashcombe.hall": "Entrance hall",
  "ashcombe.basement": "Boiler house",
  "ashcombe.corridor": "Long corridor",
  "ashcombe.rechall": "Recreation hall",
  "ashcombe.ward": "The ward",
  "ashcombe.tower": "Clock tower"
};
const links = {
  "ur.exit": ["Rookery Row", "rookery_row", 35, 15],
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
  "t.hole": ["Pickers' hole", "tannery.yard", 52, 35],
  "t.wicket": ["Tomas's gate", "tannery.yard", 10, 35],
  "y.staff": ["Staff door", "tannery.vathall", 6, 27],
  "y.load": ["Loading bay", "tannery.vathall", 38, 27],
  "y.picker": ["Picker hole", "tannery_lane", 23, 5],
  "y.wicket": ["Staff gate", "tannery_lane", 12, 5],
  "v.stairs_up": ["Catwalks", "tannery.catwalks", 3, 4],
  "v.vat_hop": ["Gold vat ladder", "tannery.catwalks", 27, 4],
  "v.staff": ["Staff door", "tannery.yard", 12, 17],
  "v.load": ["Loading bay", "tannery.yard", 45, 17],
  "c.stairs": ["Vat Hall", "tannery.vathall", 3, 4],
  "c.hoist": ["Gold vat", "tannery.vathall", 29, 6]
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
  "ur.kit": "kit_idle",
  "ur.len": "len_idle",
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
const notes = {};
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
const rota = "hotel.sub.06",
  van = "hotel.sub.09";
const ashLinks = {
  "g.fanlight": ["Climb the fanlight", "ashcombe.hall", 12, 19],
  "g.chute": ["Laundry chute", "ashcombe.ward", 1, 12],
  "g.coal": ["Coal chute", "ashcombe.basement", 29, 5],
  "h.fanlight": ["Hill Road", "ashcombe.grounds", 24, 4],
  "h.stair": ["Long corridor", "ashcombe.corridor", 2, 4],
  "h.base": ["Boiler house", "ashcombe.basement", 3, 5],
  "b.coal": ["Coal chute", "ashcombe.grounds", 49, 15],
  "b.stair": ["Entrance hall", "ashcombe.hall", 4, 17],
  "c.stair": ["Entrance hall", "ashcombe.hall", 14, 3],
  "c.hall": ["Recreation hall", "ashcombe.rechall", 14, 1],
  "c.ward": ["Ward", "ashcombe.ward", 33, 6],
  "r.doors": ["Long corridor", "ashcombe.corridor", 34, 7],
  "w.chute": ["Laundry chute", "ashcombe.grounds", 4, 6],
  "w.stair": ["Long corridor", "ashcombe.corridor", 67, 4],
  "w.tower": ["Clock tower", "ashcombe.tower", 3, 11],
  "t.stair": ["Ward", "ashcombe.ward", 16, 1]
};
Object.assign(links, ashLinks);
for (const m of Object.values(maps)) {
  m.connections = m.connections.filter((o) => links[o.id]);
  if (m.id === "tannery.yard") {
    m.connections.push({ id: "y.picker", x: 52, y: 35 }, { id: "y.wicket", x: 10, y: 35 });
    m.guards = m.guards.filter((g) => g.id === "guard.rufus");
  }
  if (m.id === "tannery.vathall") m.guards = [];
  if (m.id === "ashcombe.corridor") {
    const guard = m.guards[0];
    guard.speed_tiles_s = 1.75;
    guard.waypoints.forEach((w) => (w.wait_s = Math.min(w.wait_s, 3)));
  }
  if (m.id === "ashcombe.grounds") {
    m.grid[25] = m.grid[25].replace("GGGG", "GHHG");
    m.markers = m.markers.filter((o) => o.id !== "ash.sub.02");
  }
  if (m.id === "ashcombe.tower") m.markers.find((o) => o.id === "ash.item.roll").kind = "story";
  if (m.id === "ashcombe.ward") m.markers.find((o) => o.id === "ash.item.02").y = 12;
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
const proof = ["hotel_09", "tannery_07", "tannery_06"];
const dated = () => seen("tannery_06") && flag("shift");
const ashCaptions = [
  "Hill Road",
  "Staff, 1934",
  "Long corridor",
  "Ward names",
  "Dance floor",
  "The mural",
  "One made bed",
  "May W.",
  "The handcart",
  "Site office",
  "Clock works",
  "East face",
  "This morning",
  "Frames 9-11"
];
const caption = {
  hotel_01: "The ballroom",
  hotel_02: "Chandelier",
  hotel_03: "Stopped clock",
  hotel_04: "Reception bell",
  hotel_05: "Grand piano",
  hotel_06: "Last shift",
  booth: "Chief's desk",
  hooks: "Coat hooks",
  topShelf: "Pip up high",
  frame12: "The six-ten",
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
  tannery_06: "Site dates",
  tannery_07: "Purchase letter",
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
ashCaptions.forEach((name, i) => (caption["ashcombe_" + String(i + 1).padStart(2, "0")] = name));
const idFor = (o) =>
  o.id
    .replace("ash.sub.", "ashcombe_")
    .replace(".sub.", "_")
    .replace("rookery_row", "row")
    .replace("nest_01", "nest_01_a");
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
  union: [35, 15, "Union Rooms"],
  stall: [38, 15, "Umbrella stall"],
  pell: [3, 15, "Mrs Pell"],
  pip: [21, 15, "Lint Trap"],
  gap: [27, 15, "Side window"],
  ma: [10, 15, "Ma's Tea"],
  west: [0, 15, "Gilded Perch"],
  home: [14, 15, "The Nest"],
  east: [43, 15, "Tannery Lane"],
  pawn: [31, 15, "Pawn & Loan"],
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
  walkOn(27, 9, "phone", "Telephone")
];
const special = {
  "hotel.lobby": [walkOn(25, 6, "bell", "Ring for service")],
  "hotel.ballroom": [
    walkOn(34, 23, "piano", "Play a note"),
    walkOn(4, 15, "hotel_12", "Chief", "subject"),
    walkOn(4, 15, "chief", "Talk to Chief")
  ],
  "tannery.catwalks": [walkOn(32, 24, "family", "Under the mug")],
  "tannery.yard": [walkOn(25, 31, "radio", "Boombox"), walkOn(42, 20, "flood", "Floodlight")],
  "tannery.vathall": [
    walkOn(28, 19, "reel", "Start the reel"),
    walkOn(7, 24, "hooks", "Coat hooks", "subject")
  ],
  "ashcombe.grounds": [walkOn(27, 28, "outside", "Leave Hill Road")],
  "ashcombe.tower": [walkOn(11, 8, "eastFace", "Talk to Mags")]
};
for (const [id, name, flavour, icon] of [
  ["ash.item.01", "Dance programme", DB.script["ash.program"][1], "icon_field_journal"],
  ["ash.item.02", "Locker key", DB.script["ash.key"][1], "icon_brass_key"],
  ["ash.item.03", "Copper coil", DB.script["ash.coil"][1], "icon_copper_coil"]
])
  items[id] = { id, name, flavour, icon: icon + ".png", category: "Keepsake", sell_value: 0 };
signs["ash.item.roll"] = "Retrieve last March's film";
notes["ash.prop.01"] = DB.script["ash.sold"][1];
for (const id of Object.keys(DB.script)) if (id.includes(".prop.")) notes[id] = DB.script[id][1];
