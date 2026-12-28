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
  "n.door": ["Rookery Row", "rookery_row", 11, 8],
  "n.perch": ["Up to the Perch", "nest_perch", 3, 8],
  "p.loft": ["Back downstairs", "nest_loft", 17, 7],
  "r.nest": ["Home", "nest_loft", 28, 7],
  "r.lint": ["The Lint Trap", "lint_trap", 5, 10],
  "r.east": ["Tannery Lane", "tannery_lane", 1, 10],
  "lt.door": ["Rookery Row", "rookery_row", 21, 8],
  "t.west": ["Rookery Row", "rookery_row", 42, 11],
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
const firstLines = {
  "hotel.ballroom": [
    "mags",
    "Rain on the dance floor. That picture's yours, Bo. Press P to frame it. Use the arrows to aim, then Enter to shoot.",
    1
  ],
  "hotel.subbasement": [
    "mags",
    "Cold air this far down? Follow the pipes east. L switches on your light."
  ],
  rookery_row: [
    "bo",
    "Everything smells like tea and wet brick. Pip works in the back of the Lint Trap, under the pink neon."
  ],
  tannery_lane: [
    "bo",
    "The chimney's still standing. Tomas used to work here. If anybody knows a way in…"
  ],
  "tannery.yard": [
    "bo",
    "Watch the light. A photo of a guard lets me trace the patrol. F throws a pebble. C keeps my feet quiet."
  ],
  "tannery.vathall": [
    "bo",
    "There's a rhythm to those boots. I can wait in a locker or draw the guard away with a caw."
  ],
  "tannery.catwalks": [
    "bo",
    "All that colour, floating in the dark. The office is to the southeast. Better let sleeping stoats lie."
  ],
  "tannery.basement": ["bo", "Listen. Water under the floor. Just like the hotel."]
};
const tips = [
  [
    "MOVE",
    "WASD or arrows. Hold Shift to run. C toggles sneak. Hold Alt and move to peek. Space hops."
  ],
  [
    "EXPLORE",
    "E or Enter to interact. Click a point to walk. G toggles the trail. Tab opens your journal."
  ],
  [
    "SHOOT",
    "P or right click. Aim with the mouse or arrows. Z zooms. F changes flash. Enter or click shoots."
  ],
  [
    "EVADE",
    "Hide in open lockers. Q caws. F throws a pebble. L lights the way. R eats a rice cake."
  ],
  [
    "CAMERA",
    "Story frames are free. Photograph a guard to learn the patrol. Esc lowers the camera."
  ]
];
const cfg = {
  reach: 1.7,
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
  if (m.id === "rookery_row")
    Object.assign(
      m.markers.find((o) => o.id === "npc.ma"),
      { x: 8, y: 8 }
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
