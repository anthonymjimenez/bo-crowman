// Places, exits and their physical positions. The list, map and assisted walking all
// use these same destinations so a hint cannot point at an unavailable conversation.
const locations = {
  row: 'Rookery Row',
  nest: 'The Nest',
  flat: 'Above Hardware',
  stroll: 'The walk over',
  hotel: 'The Gilded Perch',
  dye: 'The dye floor',
  mill: 'The stairs',
  office: 'The office',
  loft: 'The rafters',
  boiler: 'The boiler room',
  ward: 'The front hall',
  hall: 'The ward',
  paint: 'The mural',
};
const widths = { row: 4080, stroll: 4080, hotel: 3650 };
let verticalMove = 0;
let target = null,
  moving = 0,
  hop = -2,
  slow = false,
  stride = 0,
  scrollX = 0,
  entry = 0,
  guardTime = 0,
  hushed = false,
  hidden = false;
const near = (spots, x = g.x) => spots.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
function stops() {
  const a = [],
    b = f(),
    d = g.day;
  const stop = (x, name, fn, goal = false, pic = '') => a.push({ x, name, fn, goal, pic });
  const shot = (x, id, goal = false) =>
    stop(x, titleOf({ id }) + (has(id) ? '  ✓' : ''), () => closeUp(id), goal, id);
  const go = (x, title, loc, to, goal = false, dir = 1) =>
    stop(x, title, () => run(move(loc, to, dir)), goal);
  const person = (x, who, key, s) => {
    stop(x, 'Show ' + who + ' a picture', () => run(visit(who, key, s)));
    Object.assign(a.at(-1), { who, key, greeting: s });
  };
  switch (g.loc) {
    case 'row':
      if (!d) {
        if (!b.Seller) stop(177, 'Umbrella stall', () => doJob('Seller'), true);
        if (!b['Mrs Pell']) stop(557, 'Mrs Pell’s seeds', () => doJob('Mrs Pell'), true);
        if (!b.Pip) stop(1870, 'Pip’s belt', () => doJob('Pip'), true);
        if (g.job === 8 && !b.letter) stop(1260, 'Ma’s Tea • mail', dropAtMa, true);
        if (b.letter && !b.home) stop(1520, 'Up to the Nest', checkRoom, true);
        if (b.home) stop(3000, 'Knock for Mags', visitFlat, true);
        if (!b.pawn) stop(2410, 'Look in the window', () => run(still('t08', 'Keep walking'), fx('pawn')));
      } else if (d === 3 && b.outside) {
        if (!b.paidVisit) stop(1260, 'Count the rent with Ma', () => run(call('count')), true);
        else stop(2420, 'The camera in the window', () => run(call('glass')), true);
        stop(1870, 'The orange chairs', () => run(still('u13', 'Back to the Row')));
        if (!b.paidVisit && g.sold + (b.free ? 1 : 0) < 50 && !b.finalSale)
          stop(179, 'One last sale', () => run(bg('t02'), 'sale', call('oneMore'), fx('finalSale')));
      } else if (d === 2 && b.night) {
        if (!b.battery) stop(1260, 'Ask Ma for batteries', () => run(call('batteries')), true);
        else stop(3850, 'Up Hill Road', () => run(call('hill')), true);
      } else {
        if (d === 1 && !b.wipe) {
          stop(1260, 'Wipe Ma’s window', getCloser, true);
          break;
        }
        if (d === 1 && !b.rags) stop(1870, 'Ask Pip about work', () => run(call('laundry')), true);
        else person(1870, 'Pip', 't05', 'askpip');
        person(1260, 'Ma', 'f05', 'mother');
        person(177, 'Seller', 't02', 'stall');
        if (d === 1 && b.rags && !b.curtains) stop(557, 'Help Mrs Pell', approachPell, true);
        else if (b.curtains) person(557, 'Mrs Pell', 'f10', 'pe');
        if (d === 1 && b.curtains && !b.kit)
          stop(3450, 'Take the rags to Kit', () => run(call('union')), true);
        if (b.kit) {
          person(3200, 'Len', 'f13', 'lenlook');
          if (d === 3) stop(3450, 'Print with Kit', () => run(call('print')), true);
          else person(3450, 'Kit', 'f13', 'klook');
          if (d === 1)
            stop(
              1520,
              'Home • lay out the pages',
              () =>
                run(bg('f17'), cmd('layout'), still('f18', 'Watch the six-ten', 'gap', 1.8), arrival(2)),
              true,
            );
        }
        if (d === 1) stop(2950, 'Knock for Mags', () => run(bg('f11'), cue('knock_three'), 'quiet'));
        if (d === 2 && !b.works) stop(3850, 'Halvorsen’s & Daughters', () => run(call('yard')), true);
        if (b.works) {
          person(3650, 'Dee', 's02', 'spare');
          person(3900, 'Tomas', 's01', 'tlook');
          if (d === 2) stop(1520, 'Pack for Ashcombe', () => run(call('night')), true);
        }
      }
      break;
    case 'nest':
      stop(121, 'Darkroom', () => run(bg('t14'), 'dry'));
      stop(412, 'Old Side Door', () => run(still('t15', 'Put it back'), fx('old')), !b.old);
      stop(672, 'Open the envelope', () => run(still('t16', 'Fold it up'), fx('env')), !b.env);
      stop(968, 'Empty case', () => run(bg('t14'), 'case'));
      stop(1195, 'Downstairs', () => run(fx('home'), move('row', 1520)), b.old && b.env);
      break;
    case 'flat':
      stop(96, 'Behind the coats', () => run(still('t19', 'Look closer'), 'thurs', 'mustard', fx('wall')));
      stop(412, 'This month’s Side Door', magazine, !b.offer);
      stop(632, 'The shelf', () => (b.offer ? takeGear() : run('shelf')), b.offer);
      stop(863, 'A strip of negatives', () =>
        run(
          still('t19', 'Ask about the bus', 'bus'),
          'oldbus',
          'latebus',
          'latebus2',
          'latebus3',
          'latebus4',
          fx('bus'),
        ),
      );
      stop(1132, 'Ads for Atlas', () => run('desk'));
      if (b.offer) {
        a[1].fn = () => run(still('t20', 'Put it down'));
        a[2].name = 'Take the camera';
      }
      break;
    case 'stroll':
      stop([2330, 1670, 1020, 340][b.stroll], 'Walk to the Perch', walkStory, true);
      break;
    case 'hotel': {
      let need = kinds(0) < 3;
      stop(165, 'Dance with Mags', () =>
        run(bg('t26'), 144, 145, 146, hold('Go around once', 'dance', 2.5, 't37'), fx('dance')),
      );
      stop(
        409,
        'The ballroom',
        () => (has('room') ? shoot('room') : run(call('roomShot'))),
        !has('room'),
        'room',
      );
      shot(670, 'water', has('room') && need && !has('water'));
      shot(903, 'lamp', false);
      shot(1153, 'piano', has('room') && need && !has('piano'));
      shot(1448, 'clock');
      shot(1710, 'bell');
      shot(1930, 'window');
      shot(2130, 'porter');
      shot(2470, 'card');
      shot(2940, 'bed');
      stop(
        3460,
        'The next roof',
        () => {
          if (!has('room') || need) return note('Get the ballroom and two more views first.');
          run(ask(opt(label('answer.29')), opt(label('answer.30'), call('leaveHotel'))));
        },
        has('room') && !need,
      );
      break;
    }
    case 'dye':
      shot(332, 'vats', !has('vats') && kinds(1) < 2);
      go(749, 'Take the stairs', 'mill', 79, !b.roof && (has('vats') || kinds(1) > 0));
      stop(
        1145,
        'Out to the yard',
        () => {
          if (kinds(1) < 2) return note('Bring Kit two different pictures of the tannery.');
          run(ask(opt(label('answer.31')), opt(label('answer.32'), call('leaveWorks'))));
        },
        kinds(1) >= 2 && b.roof,
      );
      break;
    case 'mill':
      go(80, 'Back to the vats', 'dye', 800, b.roof && kinds(1) >= 2, -1);
      shot(333, 'machines', !has('machines') && kinds(1) < 2);
      shot(615, 'hooks', b.roof && kinds(1) < 2 && !has('hooks'));
      go(1084, 'Across the office', 'office', 96, !b.roof);
      break;
    case 'office':
      go(79, 'Downstairs', 'mill', 983, b.roof, -1);
      shot(620, 'sleep');
      stop(1160, 'Into the rafters', () => run(fx('roof'), move('loft', 100)), !b.roof);
      break;
    case 'loft':
      shot(800, 'bat', !has('bat'));
      go(84, 'Back down', 'office', 1067, has('bat'), -1);
      break;
    case 'boiler':
      go(1150, 'Through to the ward', 'hall', 112, true);
      break;
    case 'ward':
      stop(
        609,
        'Cross while they’re working',
        () => run(bg('s16'), 277, 278, hold('Edge past the crew', 'crew', 1.8), move('hall', 102)),
        true,
      );
      break;
    case 'hall':
      stop(1100, 'Follow the painted wall', () => run(move('paint', 94)), true);
      break;
    case 'paint':
      shot(548, 'mural');
      stop(1124, 'Up to the tower', () => run(call('tower')), true);
      break;
  }
  return a.sort((a, b) => a.x - b.x);
}
function walkStory() {
  let n = f().stroll++;
  if (n === 0) run(...span(88, 92));
  if (n === 1) run(bg('t22'), 94, 95, 96, 97);
  if (n === 2) run(...span(98, 101));
  if (n === 3) run(call('gate'));
}
function nearStop() {
  let s = near(stops());
  return s && Math.abs(s.x - g.x) < 108 ? s : null;
}
function objective() {
  return near(stops().filter((s) => s.goal)) || near(stops());
}
function follow(s = objective()) {
  if (!s) return;
  if (Math.abs(s.x - g.x) < 36) {
    s.fn();
    return;
  }
  target = { x: s.x, arrive: true };
  hushed = false;
}
function useSpot() {
  let s = nearStop();
  if (s) s.fn();
  else follow();
}
function raise() {
  let s = nearStop();
  if (s?.pic) return s.fn();
  if (g.loc === 'hotel') return follow(near(stops().filter((s) => s.pic)));
  if (g.loc === 'row' && g.day > 0 && !f().outside && !(g.day === 2 && f().night))
    return shoot(g.x > 3160 && g.x < 3550 ? 'press' : 'row');
  if (!f().gear) return note('The camera case is empty.');
  const other = near(stops().filter((a) => a.pic));
  if (other) return follow(other);
  note(objective()?.name || 'Follow the list.');
}
function resumeWorld() {
  entry = now;
  verticalMove = 0;
  guardTime = 0;
  sceneSound();
  scrollX = clamp(g.x - 640, 0, (widths[g.loc] || W) - W);
  if (g.loc === 'row' && !g.day && !f().met && !musicName) song('The Round');
}
function tasks() {
  let b = f();
  if (g.loc === 'hotel')
    return [
      ['The ballroom', has('room')],
      ['Two more views', kinds(0) >= 3],
      ['A dance?', b.dance],
      ['Next roof at dawn'],
    ];
  if (g.loc === 'stroll') return [['Walk with Mags']];
  if (!g.day)
    return [
      ['Umbrellas', b.Seller],
      ['Mrs Pell’s seeds', b['Mrs Pell']],
      ['Pip’s belt', b.Pip],
      ['Ma • the mail', b.letter],
      ['Up to my room', b.home],
      ['Mags • Hardware', b.gear],
    ];
  if (g.day === 1)
    return [
      ['Ma’s window', b.wipe],
      ['Stop at Pip’s', b.rags],
      ['Pell’s curtains', b.curtains],
      ['Kit • Union Rooms', b.kit],
      ['Lay out the pages'],
    ];
  if (g.day === 2)
    return [
      ['Halvorsen’s', b.yard],
      ['Two different shots', kinds(1) >= 2],
      ['Look in the rafters', b.roof],
      ['Make prints at home', b.works],
      ['Get my jacket', b.night],
      ['Batteries', b.battery],
      ['Ashcombe', !!b.route],
      ['The clock tower', has('march')],
    ];
  return [
    ['Frame twelve', photo(g.layout[6])?.ready],
    ['Print fifty', b.bound],
    ['Rent meeting', b.outside],
    ['Ma’s by six', b.paidVisit],
    ['The pawnshop', b.done],
  ];
}
function patrolling() {
  return ['mill', 'dye', 'office', 'ward'].includes(g.loc);
}
function updateWalk() {
  guardTime += dt;
  let dir = axis('right', 'left');
  verticalMove = axis('down', 'up');
  if (dir || verticalMove) target = null;
  if (g.loc === 'stroll' && verticalMove) {
    dir = verticalMove;
    verticalMove = 0;
  }
  let previousDepth = g.depth || 0;
  g.depth = clamp(previousDepth + verticalMove * dt * 52, -8, 10);
  let auto = target;
  if (auto) dir = Math.sign(auto.x - g.x);
  let sneaking = keyDown.sneak || (auto && patrolling()) || slow;
  let speed = sneaking ? 168 : keyDown.run || auto ? 615 : 350;
  if (g.loc === 'stroll') speed = clamp(speed, 285, 435);
  let last = g.x;
  g.x = clamp(
    g.x + dir * Math.min(speed * dt, auto ? Math.abs(auto.x - g.x) : 100),
    55,
    (widths[g.loc] || W) - 55,
  );
  moving = Math.sign(g.x - last) || Math.sign(g.depth - previousDepth);
  if (moving) {
    if (dir) g.facing = dir;
    stride += Math.abs(g.x - last) + Math.abs(g.depth - previousDepth) * 4;
    if (now - sfxAt > (sneaking ? 0.61 : keyDown.run ? 0.22 : 0.33)) {
      sfxAt = now;
      sound(
        'bo_step_' + (g.loc === 'hotel' ? 'carpet' : patrolling() ? 'metal' : 'stone'),
        sneaking ? 0.035 : 0.095,
      );
    }
  }
  const watch = patrolling(),
    nearGuard = watch && Math.abs(g.x - guardX()) < 145;
  if (nearGuard && !sneaking && moving && !hushed && now - entry > 0.6) {
    hushed = true;
    target = null;
    g.x = clamp(g.x - dir * 136, 65, 1210);
    sound('bo_step_metal', 0.18);
    note(
      g.loc === 'office' ? 'His hat moved.   Hold C to tiptoe.' : 'Footsteps.   Hold C to slip past.',
      2.7,
    );
  }
  if (!nearGuard) hushed = false;
  if (watch && g.loc !== 'office' && Math.floor(guardTime * 2) !== Math.floor((guardTime - dt) * 2))
    sound('bo_step_metal', 0.18 / (1 + Math.abs(g.x - guardX()) / 240));
  scrollX = clamp(g.x - 640, 0, (widths[g.loc] || W) - W);
  if (g.loc === 'stroll' && g.x <= objective().x + 4) return walkStory();
  if (g.loc === 'row' && !g.day && g.job === 8 && !f().pawn && Math.abs(g.x - 2410) < 40)
    return run(still('t08', 'Keep walking'), fx('pawn'));
  if (auto && target && Math.abs(g.x - auto.x) < 2) {
    target = null;
    if (auto.visit) deliverPrint(auto.visit);
    else if (auto.arrive) nearStop()?.fn();
  }
}
function guardX() {
  return g.loc === 'office' ? 620 : 640 + 350 * Math.sin(guardTime * 0.96);
}
function rain(x = 0, right = W, y = 0, bottom = H, count = 106) {
  const span = right - x;
  for (let i = 0; i < count; i++) {
    const h = (i % 4) * 7 + 9,
      j = loop(i * 273.47 + now * (475 + (i % 7) * 37), bottom - y),
      l = x + loop(i * 351.7 - 0.163 * j, span);
    line(l, y + j, l - h * 0.14, Math.min(y + j + h, bottom), '#dcddff47', 1 + (i % 3) * 0.42);
  }
}
function lamp(x, y, r, color = '#ffcb63') {
  let a = c.createRadialGradient(x, y, 1, x, y, r);
  a.addColorStop(0, color + '85');
  a.addColorStop(1, color + '00');
  rect(x - r, y - r, r * 2, r * 2, a);
}
function world(hud = true) {
  const street = ['row', 'stroll'].includes(g.loc);
  const floor = street ? cityWalk() : rooms();
  if (!hud || hidden) return;
  const s = nearStop(),
    dest = objective();
  let x = g.x - scrollX;
  if (s) {
    const y = floor - 237,
      px = clamp(x, 189, 1091);
    tag('E   ' + s.name, px, y, s.fn);
    txt('▼', px, y + 26, 18, cream, 'center');
    button(px - 100, y + 20, 200, 240, s.fn);
  }
  if ((!g.day && !f().met && now - entry < 12) || g.loc === 'stroll' || (patrolling() && now - entry < 4)) {
    const help =
      g.loc === 'stroll'
        ? '←    Walk with Mags'
        : patrolling()
          ? 'C   Tiptoe when you hear steps'
          : '←  →    Walk        E    Talk        X    Next stop        Tab    List';
    tag(help, 640, 46, () => follow(), cream, '#161325ea', 19);
  }
  if (
    g.loc === 'row' &&
    g.day > 0 &&
    f().wipe &&
    !f().outside &&
    !(g.day === 2 && f().night) &&
    !moving &&
    now - entry < 10
  )
    tag('I    Pictures   /   Show someone', 640, 46, album, cream, '#171329dd', 18);
  if (touch) {
    tag('☰', 52, 47, () => press('back'));
    tag('List', 1206, 46, () => press('list'));
    tag('Next →', 1181, 661, () => follow());
    tag('P', 64, 657, () => press('photo'));
  }
  if (dest && !s && !touch && now - entry < 6 && g.loc !== 'stroll') {
    let left = dest.x < g.x;
    tag(
      (left ? '‹   ' : '') + dest.name + (left ? '' : '   ›'),
      left ? 196 : 1084,
      662,
      () => follow(),
      cream,
      '#100d20dc',
      18,
    );
  }
}
