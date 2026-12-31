// The negative stores the framing, so every print, conversation and page uses the same crop.
const areas = ['The Perch', 'Halvorsen’s', 'Ashcombe', 'The Row'];
const subjects = {
  room: ['The ballroom', 0, 't26', 127],
  water: ['The puddle', 0, 't30'],
  piano: ['The piano', 0, 't32', 141],
  lamp: ['The chandelier', 0, 'f01'],
  window: ['Mags at the window', 0, 'f01'],
  clock: ['The clock', 0, 't26'],
  bell: ['At the desk', 0, 't33'],
  bed: ['Room 312', 0, 't34'],
  porter: ['The porter’s room', 0, 't35'],
  card: ['Opening night', 0, 't36'],
  vats: ['The dye floor', 1, 's04', 251],
  machines: ['The belts', 1, 's05'],
  hooks: ['The nursery', 1, 's06'],
  sleep: ['His break', 1, 's07'],
  bat: ['Up in the rafters', 1, 's08', 255],
  mural: ['The city on the wall', 2, 's18', 280],
  march: ['Last March', 2, 's23', 296],
  now: ['This morning', 2, 's33'],
  bo: ['Thursday • by Mags', 3, 't01'],
  mags: ['Sunday • by Bo', 3, 'u22'],
  row: ['Rookery Row', 3, 'f02'],
  press: ['The Union Rooms', 3, 'f13'],
};
const photo = (uid) => g.shots.find((p) => p.uid === uid),
  area = (p) => subjects[p.id][1],
  titleOf = (p) => subjects[p.id][0],
  allIn = (i) => g.shots.filter((p) => area(p) === i),
  kinds = (i) =>
    new Set(
      allIn(i)
        .filter((p) => p.id !== 'sleep')
        .map((p) => p.id),
    ).size;
function addPhoto(id, attrs = {}) {
  const p = { uid: g.shots.length + 1, id, day: g.day, z: 1, x: 0.5, y: 0.5, ready: false, ...attrs };
  g.shots.push(p);
  return p;
}
function develop() {
  for (let p of g.shots) p.ready = true;
}
function printsFor(a) {
  return g.shots.filter(
    (p) =>
      p.ready &&
      p.id !== 'sleep' &&
      p.id !== 'mags' &&
      (a.filter === 'hotel'
        ? area(p) === 0
        : a.filter === 'next'
          ? area(p) === 0 && !seen(a.who, p)
          : true),
  );
}
function renderNegative(p, words = false, live = false) {
  let [, , k, thought] = subjects[p.id],
    id = p.id;
  rect(0, 0, W, H, ink);
  c.save();
  if (p.flip) {
    c.translate(W, H);
    c.rotate(Math.PI);
  }
  c.scale(p.z, p.z);
  c.translate(-p.x * W + (W * 0.5) / p.z, -p.y * H + (H * 0.5) / p.z);
  if (id === 'bo') fullBleed('thursday_pose' + (p.pose || 0));
  else if (id === 'row') {
    // Keep the same block in each print, including after a change of day.
    crisp(() => cut('street_thursday_empty', p.block ?? 103, 126, 320, 180, 0, 0, W, H));
  } else if (lenses[id]) {
    fullBleed(lenses[id]);
    if (id === 'mural') worldGlow(548, 303, 416, '#ffc179', 0.53);
  } else if (['vats', 'mags'].includes(id)) {
    crop(k, 55, 41, 1170, 591, 0, 0, W, H);
    if (id === 'vats' && (!words || label(thought) !== "Don't need the flash.")) {
      cleanPencil(k);
      if (words)
        wrap(label(thought), 420, 51, hand, 'bold').forEach((line, i) =>
          pen(line, 70, 296 + i * 62, 51, yellow, 'left', 431),
        );
    }
  } else if (id === 'machines') crop(k, 0, 0, 1280, 528, 0, 0, W, H);
  else if (id === 'press')
    crisp(() => cut(p.day === 3 ? 'union_morning' : 'union_evening', 44, 0, 320, 180, 0, 0, W, H));
  else art(k);
  if (id === 'march' && live) trainLights(now - began);
  if (id === 'room' && live) rain(540, 785, 0, 555, 68);
  c.restore();
  if (words && id === 'bat') pen(label(thought), 116, 362, 62, yellow);
  if (words && thought && !['bat', 'vats'].includes(id)) {
    const at = { room: [62, 220, 430], piano: [80, 80, 460], march: [862, 95, 380], mural: [849, 75, 385] }[
      id
    ];
    turn(at[0], at[1], -0.068, () => {
      wrap(label(thought), at[2], 63, hand, 'bold italic').forEach((s, i) => {
        c.shadowColor = '#251120';
        c.shadowBlur = 5;
        pen(s, 0, i * 69, 63, yellow, 'left', at[2]);
      });
    });
  }
}
function printPhoto(p, x, y, w, h, words = false, border = 0, angle = 0, grey = false) {
  if (!p) return;
  turn(x + w / 2, y + h / 2, angle, () => {
    if (border) panel(-w / 2 - border, -h / 2 - border, w + 2 * border, h + 2 * border, paper);
    clip(-w / 2, -h / 2, w, h, () => {
      const s = Math.max(w / W, h / H);
      c.scale(s, s);
      c.translate(-640, -360);
      if (grey) c.filter = 'grayscale(1) sepia(.3) contrast(1.12)';
      renderNegative(p, words);
    });
  });
}
function negativeKey(p) {
  if (p.id === 'row') return 'city/street_thursday_empty';
  if (p.id === 'press') return p.day === 3 ? 'city/union_morning' : 'city/union_evening';
  if (p.id === 'bo') return 'city/thursday_pose' + (p.pose || 0);
  return lenses[p.id] ? 'city/' + lenses[p.id] : subjects[p.id][2];
}
function startCamera(a) {
  aim = { id: a.id, x: 0.5, y: 0.5, z: 1, ready: true };
  aim.day = g.day;
  if (a.id === 'row') aim.block = clamp(Math.round(g.x / 4) - 289, 0, 384);
  pic(negativeKey(aim));
  sound('camera_raise', 0.24);
  if (a.id === 'mags') pic('u21');
}
function adjustLens(x, y, d = 0) {
  aim.z = clamp(aim.z + d, 1, 2.35);
  if ((x || y) && aim.z === 1) aim.z = 1.17;
  let b = 0.5 / aim.z;
  aim.x = clamp(aim.x + x, b, 1 - b);
  aim.y = clamp(aim.y + y, b, 1 - b);
}
function viewfinder(a) {
  let age = now - began,
    t = clamp(age / 0.44, 0, 1),
    id = a.id;
  if (!topMenu()) {
    const x = axis('right', 'left'),
      y = axis('down', 'up');
    if (x || y) adjustLens(x * dt * 0.32, y * dt * 0.32);
  }
  rect(0, 0, W, H, '#090711');
  clip(
    52,
    38,
    1176,
    610,
    () => {
      c.translate(52, 38);
      c.scale(1176 / W, 610 / H);
      if (t < 1) c.filter = 'blur(' + (1 - t) * 6 + 'px)';
      renderNegative({ ...aim, id }, true, true);
    },
    32,
  );
  let left = id === 'march' || id === 'mags' ? 1 : g.film;
  for (let j = 0; j < left; j++) rect(54 + j * 12, 672, 6, 18, paper);
  for (let i = -18; i <= 18; i++) rect(640 + i * 22, 670 - (i % 4 ? 5 : 11), 2, i % 4 ? 7 : 13, '#837889');
  line(232, 673, 1048, 673, '#6c627a');
  txt('▲', 640 + (1 - t) * 256, 689, 20, yellow, 'center');
  line(1250, 124, 1250, 548, '#685d71');
  let ly = 295 + (aim.z - 1) * 45;
  line(1237, ly, 1263, ly, yellow, 4);
  if (!has('room') || g.shots.length < 5 || a.required || touch)
    hints(['Z', 'Zoom', 'zoom'], ['Enter', 'Take it', 'ok']);
  if (!a.required) tag('×', 24, 32, () => press('back'), cream, ink, 17);
}
function take(a) {
  if (!pic(negativeKey(aim))) return;
  let id = a.id;
  if (!['march', 'now', 'mags'].includes(id)) {
    if (g.film <= 0) {
      note('Out of film.');
      next();
      return;
    }
    g.film--;
  }
  const p = addPhoto(id, {
    ...aim,
    ready: id === 'mags' || (g.day === 3 && g.loc === 'row'),
    flip: id === 'water',
  });
  if (id === 'mags') p.ready = true;
  if (id === 'now') f().newView = p.uid;
  sound('camera_shutter', 0.69);
  flash = now + 0.18;
  if (id === 'sleep') f().private = true;
  next();
  if (!q()) note(titleOf(p) + '   /   ' + g.film + ' left', 1.3);
}
function shoot(id) {
  if (
    g.film <= Math.max(0, 3 - kinds(0)) + Math.max(0, 2 - kinds(1)) &&
    (has(id) || id === 'sleep' || area({ id }) >= 2 || kinds(area({ id })) >= (area({ id }) ? 2 : 3))
  ) {
    note('Save the last frames for the list.');
    return;
  }
  run(camera(id));
}
function shareScreen(a) {
  const ps = printsFor(a),
    p = ps[selection];
  if (!p) return;
  rect(0, 0, W, H, '#110a19ba');
  pen(
    a.who === 'Customer'
      ? 'Pass one down the row'
      : a.who === 'Ma' && !f().glass
        ? 'Hold one up to the glass'
        : 'Show ' + a.who + ' a picture',
    53,
    65,
    39,
    yellow,
  );
  printPhoto(p, 137, 136, 545, 307, true, 13, -0.027);
  circle(409, 294, 310, 199);
  txt(titleOf(p), 410, 510, 29, cream, 'center', serif, 'bold');
  txt(
    selection + 1 + ' / ' + ps.length + (seen(a.who, p) ? '    •    Already shown' : ''),
    405,
    548,
    20,
    '#f3c777',
    'center',
    sans,
  );
  const start = clamp(selection - 2, 0, Math.max(0, ps.length - 5));
  ps.slice(start, start + 5).forEach((p, i) => {
    let x = 50 + i * 148;
    printPhoto(p, x, 582, 125, 70, false, 5, i % 2 ? 0.035 : -0.026);
    if (i + start === selection) circle(x + 62, 618, 74, 49);
    button(x - 6, 575, 138, 86, () => (i + start === selection ? choosePrint(a) : (selection = i + start)));
  });
  // When someone leans in to read, use their full-size illustration.
  const visitor = { 'Mrs Pell': 'mrs-pell', Seller: 'umbrella-seller' }[a.who] || a.who.toLowerCase();
  if (a.who !== 'Customer' && bank.pics['face-' + visitor]) {
    const img = pic('face-' + visitor);
    if (img) {
      c.save();
      c.translate(1042, 694 + Math.sin(now * 2.6) * 2);
      if (a.who !== 'Ma') c.scale(-1, 1);
      const w = (376 * img.width) / img.height;
      c.drawImage(img, -w / 2, -376, w, 376);
      c.restore();
    }
  }
  button(106, 110, 588, 345, () => choosePrint(a));
  hints(
    ['‹', 'Previous', 'left'],
    ['›', 'Next', 'right'],
    ['Enter', 'Show', 'ok'],
    !a.required && ['Esc', 'Never mind', 'back'],
  );
}
function choosePrint(a) {
  const p = printsFor(a)[selection];
  if (!p) {
    next();
    return;
  }
  const who = a.who,
    repeat = seen(who, p);
  remember(who, p);
  let lineId = 'show.' + who + '.' + p.id;
  if (who === 'Tomas' && p.id === 'bat' && !repeat) {
    lineId = 257;
    f().batShown = true;
  }
  if (who === 'Len' && p.id === 'march') f().lenTrain = true;
  if (who === 'Ma' && !f().glass) f().glass = true;
  if (who === 'Mrs Pell' && p.id === 'water') f().window = true;
  g.present = p.uid;
  const replies = [cmd('talk', { id: lineId, print: p.uid })];
  if (who === 'Tomas' && p.id === 'bat' && !repeat) replies.push('bird');
  const count = g.shown[who].length;
  if (who === 'Mags' && p.id === 'bo' && !repeat) replies.push('moreMags', 'terms', 'deal');
  else if (!repeat && !a.required && count === 2 && label('second' + who)) {
    replies.push('second' + who);
    if (who === 'Mags') replies.push('secondMags2');
  } else if (!repeat && who === 'Len' && count === 1) replies.push('firstLen');
  if (!a.required && printsFor(a).length > 1)
    replies.push(ask(opt(label('answer.33')), opt(label('answer.34'), share(who))));
  sound('paper');
  next(...replies);
}
async function download(p, issue = false) {
  const selected = issue ? g.layout.map(photo).filter(Boolean) : [p];
  const needed = new Set(selected.map(negativeKey));
  for (let k of needed) pic(k);
  await Promise.all([...needed].map((k) => cache.get(k).decode()));
  let canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = issue ? 3240 : 1080;
  const old = c;
  c = canvas.getContext('2d');
  c.scale(1.5, 1.5);
  if (issue) {
    for (let j = 0; j < 3; j++) {
      rect(0, 0, W, H, '#2a1c20');
      spread(j);
      c.translate(0, H);
    }
  } else renderNegative(p, !!topMenu()?.words);
  c = old;
  let link = document.createElement('a');
  link.download = issue ? 'Crowbar Quarterly - No 1.png' : 'Bo Crowman - ' + titleOf(p) + '.png';
  link.href = canvas.toDataURL();
  link.click();
}
const slotNames = [
  'Cover',
  'Perch  /  1',
  'Perch  /  2',
  'Perch  /  3',
  'Tannery  /  1',
  'Tannery  /  2',
  'Last March',
  'This morning',
  'Back page',
];
function candidates(i) {
  return g.shots.filter(
    (p) =>
      p.ready &&
      p.id !== 'sleep' &&
      p.id !== 'mags' &&
      p.id !== 'bo' &&
      (i === 0
        ? ['march', 'room', 'water', 'vats', 'hooks', 'now'].includes(p.id)
        : i === 8
          ? !['march', 'now'].includes(p.id)
          : i < 4
            ? area(p) === 0
            : i < 6
              ? area(p) === 1
              : p.id === (i === 6 ? 'march' : 'now')),
  );
}
function fillLayout() {
  for (let i = 0; i < 8; i++) {
    if (g.layout[i]) continue;
    let p =
      i === 0
        ? g.shots.find((x) => x.id === 'march' && x.ready)
        : candidates(i).find(
            (x) => !g.layout.slice(i < 4 ? 1 : 4, i < 4 ? 4 : 6).some((uid) => photo(uid)?.id === x.id),
          );
    if (p) g.layout[i] = p.uid;
  }
}
function emptySlot() {
  for (let i of g.day === 1 ? [1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7]) if (!g.layout[i]) return i;
  return 0;
}
function validate() {
  const need = g.day === 1 ? [1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i of need) if (!g.layout[i]) return 'Choose a picture for ' + slotNames[i] + '.';
  if (!g.layout.slice(1, 4).some((u) => photo(u)?.id === 'room')) return 'Give the ballroom a page.';
  return '';
}
function putIn(i, p) {
  const j = g.layout.findIndex(
    (u, j) =>
      u && photo(u)?.id === p.id && j !== i && i > 0 && i < 6 && (i < 4 ? j > 0 && j < 4 : j >= 4 && j < 6),
  );
  if (j >= 0) g.layout[j] = g.layout[i] || null;
  g.layout[i] = p.uid;
  sound('paper');
  save();
}
function desk(i) {
  const coords = [
    [55, 137, 218, 270],
    [325, 135, 251, 149],
    [609, 135, 251, 149],
    [332, 321, 251, 149],
    [916, 135, 272, 149],
    [912, 325, 272, 149],
    [329, 497, 246, 120],
    [611, 497, 246, 120],
    [57, 469, 220, 131],
  ];
  wood();
  pen('CROWBAR QUARTERLY', 49, 55, 39, yellow);
  txt(
    g.day === 1 ? 'Friday • The floor of the Nest' : 'Sunday • Union Rooms',
    1214,
    54,
    23,
    paper,
    'right',
  );
  coords.forEach(([x, y, w, h], j) => {
    let p = photo(g.layout[j]);
    if (!j) {
      cover(x, y, w, h);
    } else {
      panel(x - 6, y - 7, w + 12, h + 14);
      if (p) printPhoto(p, x, y, w, h, false);
      else {
        c.save();
        c.setLineDash([10, 6]);
        c.strokeStyle = '#85735fb0';
        c.strokeRect(x + 5, y + 4, w - 10, h - 8);
        c.restore();
        pen(
          j === 8 ? 'Optional' : g.day === 1 && j > 3 ? 'Still to take' : 'Choose a print',
          x + w / 2,
          y + h * 0.42,
          21,
          blue,
          'center',
        );
      }
      rect(x, y + h - 29, w, 29, paper);
      txt(slotNames[j], x + 10, y + h - 14, 19, ink, 'left', sans, 'bold');
    }
    button(x - 6, y - 5, w + 12, h + 10, () => {
      if (q()?.type === 'layout' && !topMenu()) selection = j;
      else topMenu().i = j;
      layoutInput('ok');
    });
    if (i === j) circle(x + w / 2, y + h / 2, w / 2 + 24, h / 2 + 19);
  });
  pen('The Gilded Perch', 610, 388, 26, cream);
  pen('One Mark', 610, 424, 22, yellow);
  pen('Halvorsen’s', 914, 539, 28, cream);
  txt('50 copies   /   10 for paper', 914, 578, 20, paper);
  hints(
    ['↔', 'Page', 'right'],
    ['Enter', 'Choose', 'ok'],
    ['R', 'Lift', 'r'],
    ['A', 'Lay out', 'auto'],
    q()?.type === 'layout' && !topMenu()
      ? ['K', g.day === 1 ? 'Mark the gaps' : 'Give to Kit', 'k']
      : ['Esc', 'Back', 'back'],
  );
}
function cover(x, y, w, h) {
  panel(x, y, w, h, yellow);
  let p = photo(g.layout[0]);
  if (p) printPhoto(p, x + 5, y + h * 0.23, w - 10, h * 0.63, false, 0, 0, true);
  else rect(x + 6, y + h * 0.23, w - 12, h * 0.63, cream);
  pen('CROWBAR', x + w / 2, y + h * 0.073, w * 0.137, ink, 'center', w * 0.91);
  pen('QUARTERLY', x + w / 2, y + h * 0.167, w * 0.121, ink, 'center', w * 0.92);
  if (!p) txt('Cover', x + w / 2, y + h * 0.52, 22, ink, 'center');
  txt('Bo Crowman', x + 8, y + h * 0.93, w * 0.083, ink, 'left', hand, 'bold');
  txt('1 Mark', x + w - 8, y + h * 0.93, w * 0.082, '#ab2520', 'right', hand, 'bold');
}
function spread(i) {
  if (i === 0) {
    cover(675, 46, 441, 602);
    panel(165, 46, 482, 602);
    let p = photo(g.layout[8]);
    if (p) printPhoto(p, 186, 79, 440, 259, false, 0, 0, true);
    else pen('No ads.', 406, 214, 48, ink, 'center');
    pen('No. 1  /  Rookery Row', 201, 410, 31, ink);
    txt('Pictures and layout by Bo Crowman', 201, 466, 23, ink);
    txt('Printed at the Union Rooms by Kit', 201, 502, 23, ink);
    txt('Fifty copies   •   One Mark', 201, 572, 24, '#b13623');
    return;
  }
  panel(48, 70, 1184, 562);
  line(640, 70, 640, 632, '#c9b497', 5);
  for (let j = 0; j < 2; j++) {
    let x = 72 + 592 * j;
    if (i === 2) {
      printPhoto(photo(g.layout[6 + j]), x, 130, 542, 305, false, 0, 0, true);
      pen(j ? 'This morning' : 'Last March', x + 270, 502, 32, ink, 'center');
      line(x + 120, 555, x + 421, 555, '#c0ab90');
    } else {
      printPhoto(photo(g.layout[j ? 4 : 1]), x, 92, 540, 279, false, 0, 0, true);
      printPhoto(photo(g.layout[j ? 5 : 2]), x, 383, j ? 540 : 264, 150, false, 0, 0, true);
      if (!j) printPhoto(photo(g.layout[3]), x + 276, 383, 264, 150, false, 0, 0, true);
      pen(j ? 'Halvorsen’s & Daughters' : 'The Gilded Perch', x, 573, 28, ink);
    }
  }
}

// Pick the photograph first. The same street stops power the route picker and walking.
function readers(p) {
  if (!game || q() || g.loc !== 'row' || !p?.ready || ['sleep', 'mags'].includes(p.id)) return [];
  return stops().filter((s) => s.who);
}
function sendPrint(m) {
  let p = photo(m.uid),
    reader = readers(p)[m.i];
  if (!reader) return;
  modal = [];
  resetInput();
  const visit = { uid: p.uid, who: reader.who };
  if (Math.abs(reader.x - g.x) < 64) deliverPrint(visit);
  else target = { x: reader.x, visit };
}
function deliverPrint(v) {
  const p = photo(v.uid),
    s = readers(p).find((s) => s.who === v.who);
  if (s) run(bg(s.key), s.greeting, { ...share(s.who), chosen: p.uid });
}
function readerMenu(m) {
  const p = photo(m.uid),
    list = readers(p);
  wood();
  pen('Who should see it?', 63, 78, 47, yellow);
  printPhoto(p, 75, 164, 520, 293, true, 12, -0.042);
  pen(titleOf(p), 76, 530, 29, cream);
  let reader = list[m.i];
  if (reader && seen(reader.who, p)) {
    let text = label('show.' + reader.who + '.' + p.id);
    wrap('“' + text + '”', 562, 22)
      .slice(0, 3)
      .forEach((s, i) => txt(s, 78, 573 + 28 * i, 22, cream));
  }
  turn(701, 88, 0.023, () => {
    panel(0, 0, 477, 535);
    pen('ROOKERY ROW', 32, 42, 28, blue);
    list.forEach((s, i) => {
      let y = 103 + i * 54;
      line(11, y + 24, 463, y + 24, '#8b80695c', 1);
      pen(s.who === 'Seller' ? 'Umbrella seller' : s.who, 32, y, 23, blue);
      if (i === m.i) circle(146, y, 131, 27);
      if (seen(s.who, p)) txt('Seen it', 421, y, 19, green, 'right');
      button(696, 166 + i * 54, 476, 53, () => {
        m.i = i;
        sendPrint(m);
      });
    });
  });
  hints(['↕', 'Choose', 'down'], ['Enter', 'Walk over', 'ok'], ['Esc', 'Back', 'back']);
}

// The dye floor illustration has Bo’s yellow pencil baked into the art.
// Cache just the ink rectangle under a removable matte, keeping the lens crop identical.
const plainFrames = {};
function cleanPencil(k) {
  let img = pic(k);
  if (!img || !document.createElement) return;
  const [x, y, w, h] = [141, 344, 622, 260];
  if (!plainFrames[k]) {
    let el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    let ctx = el.getContext('2d');
    ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
    let pixels = ctx.getImageData(0, 0, w, h),
      a = pixels.data,
      mask = new Uint8Array(w * h);
    for (let j = 0; j < w * h; j++) {
      let i = 4 * j;
      if (a[i] > 138 && a[i + 1] > 94 && a[i + 1] - a[i + 2] > 33 && a[i] - a[i + 2] > 69) mask[j] = 1;
    }
    let matte = mask.slice();
    for (let j = 0; j < w * h; j++)
      if (mask[j]) for (let offset of [1, -1, w, -w, 2, -2, 2 * w, -2 * w]) matte[j + offset] = 1;
    let directions = [1, w, -1, -w];
    for (let j = 0; j < w * h; j++)
      if (matte[j]) {
        let sum = 0,
          r = 0,
          g = 0,
          b = 0;
        for (let d of directions) {
          let p = j,
            n = 0;
          while (matte[p] && n < 36) {
            p += d;
            n++;
          }
          if (matte[p] || p < 0 || p >= w * h) continue;
          let wt = 1 / (n * n);
          sum += wt;
          r += wt * a[4 * p];
          g += wt * a[4 * p + 1];
          b += wt * a[4 * p + 2];
        }
        if (sum) {
          a[4 * j] = r / sum;
          a[4 * j + 1] = g / sum;
          a[4 * j + 2] = b / sum;
        }
      }
    ctx.putImageData(pixels, 0, 0);
    plainFrames[k] = el;
  }
  c.drawImage(
    plainFrames[k],
    ((x - 82.5) * W) / 1755,
    ((y - 61.5) * H) / 886.5,
    (w * W) / 1755,
    (h * H) / 886.5,
  );
}
