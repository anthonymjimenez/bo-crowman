const menuNames = ['Continue', 'New game', 'Pictures', 'Records', 'Settings', 'Quit'];
const settings = [
  ['Text size', 'size', 'Small', 'Medium', 'Large'],
  ['Text speed', 'speed', 'Slow', 'Normal', 'All at once'],
  ['Music', 'music', 'Off', 'Quiet', 'Normal', 'Loud'],
  ['Sound', 'sound', 'Off', 'Quiet', 'Normal', 'Loud'],
  ['Rain', 'rain', 'Off', 'Quiet', 'Normal', 'Loud'],
  ['Flashes', 'flashes', 'Normal', 'Soft'],
  ['Shaking', 'shake', 'Normal', 'None'],
  ['Buttons to hold', 'toggle', 'Hold', 'Press once'],
];
const bindings = [
  ['Walk left', 'left', '←', 'Stick'],
  ['Walk right', 'right', '→', 'Stick'],
  ['Run', 'run', 'Shift', 'B'],
  ['Tiptoe', 'sneak', 'C', 'LB'],
  ['Hop', 'hop', 'Space', 'A'],
  ['Talk • use', 'ok', 'E', 'A'],
  ['Camera', 'photo', 'P', 'Y'],
  ['Zoom', 'zoom', 'Z', 'RB'],
  ['List', 'list', 'Tab', 'X'],
  ['Next stop', 'follow', 'X', 'RT'],
  ['Pause', 'back', 'Esc', 'Start'],
];
function wood() {
  rect(0, 0, W, H, '#171228');
  for (let y = 0; y < 10; y++) {
    let color = ['#352035', '#312039', '#3c263c', '#34233d'][y % 4];
    rect(0, y * 81, W, 79, color);
    for (let i = 0; i < 2; i++) {
      let x = loop(723 * y + i * 614, 1440);
      rect(x, y * 81, 2, 79, '#1e1732');
    }
    for (let i = 0; i < 9; i++) rect(loop(732 * y + i * 203, 1321), y * 81 + 8 * i, 180, 0.78, '#b8885b16');
  }
}
function notePage(x, y, w, h, max = 8) {
  turn(x, y, -0.04, () => {
    panel(0, 0, w, h);
    let items = tasks(),
      start = Math.max(0, items.length - max),
      dy = (h - 57) / Math.min(max, items.length);
    pen(days[g.day], 24, 35, Math.min(32, w * 0.098));
    items.slice(start).forEach(([s, b], i) => {
      let yy = 64 + dy * (i + 0.43);
      line(0, yy + dy * 0.39, w, yy + dy * 0.39, '#a1a1b78a', 1);
      pen(s, 23, yy, Math.min(24, dy * 0.69), blue, 'left', w - 38);
      if (b) line(20, yy + 2, Math.min(w - 17, 23 + width(s, 21, hand)), yy - 3, blue, 2.2);
    });
  });
}
function tin(x, y) {
  round(x, y, 285, 74, 9, ink);
  round(x + 4, y + 4, 277, 66, 8, green);
  round(x + 17, y + 17, 251, 44, 3, cream);
  txt(
    g.money + ' of ' + g.due + ' Marks',
    x + 142,
    y + 42,
    24,
    g.money >= g.due ? green : '#ad2e24',
    'center',
    sans,
    'bold',
  );
}
function selectButton(m, i, x, y, w, h, key = 'ok') {
  button(x, y, w, h, () => {
    m.i = i;
    menuKey(key);
  });
}
function openMain() {
  g = recent() || fresh(1);
  game = false;
  modal = [];
  push('main', { i: recent() ? 0 : 1 });
}
function mainScreen(m) {
  art('m02');
  rect(118, 114, 1040, 534, '#130f19');
  rect(1090, 664, 190, 56, '#211b26');
  let last = recent();
  for (let i = 0; i < 6; i++) {
    let x = 147 + (i % 3) * 328,
      y = 144 + Math.floor(i / 3) * 271;
    let k = [last?.bg || 't01', 'm02', 't30', 't09', 't08', 't17'][i];
    if (i === 1) crop('m02', 467, 145, 299, 168, x, y, 302, 168);
    else if (i === 2 && last?.shots.length) printPhoto(last.shots.at(-1), x, y, 302, 168);
    else if (i === 0 && last?.bg && !(k in blockViews) && k !== 'm01') {
      if (oldScenes[k]) fullBleed(oldScenes[k], x, y, 302, 168);
      else boardShot(k, x, y, 302, 168);
    } else
      fullBleed(['row_03', 'nest_01_a', 'hotel_08', 'nest_02', 'hotel_03', 'nest_01_a'][i], x, y, 302, 168);
    if (!last && !i) rect(x, y, 302, 168, '#130e19a8');
    txt(menuNames[i], x, y + 192, 24, m.i === i ? yellow : cream, 'left', sans, 'bold');
    if (!i && last) txt(days[last.day], x + 297, y + 192, 20, '#ccbca6', 'right');
    if (m.i === i) circle(x + 151, y + 82, 165, 93);
    selectButton(m, i, x - 8, y - 8, 321, 230);
  }
  for (let y of [124, 359, 394, 630]) for (let j = 0; j < 25; j++) round(144 + j * 40, y, 20, 10, 2, cream);
  hints(['Enter', 'Open', 'ok']);
}
function envelopes(m) {
  wood();
  pen('WHICH ONE?', 68, 66, 48, yellow);
  txt(m.create ? 'New game' : 'Continue', 1207, 66, 28, paper, 'right');
  for (let n = 0; n < 3; n++) {
    let x = 77 + 389 * n,
      v = get(n + 1);
    turn(x, 146, n % 2 ? 0.024 : -0.028, () => {
      panel(0, 0, 351, 413, '#e8d7ac');
      line(0, 0, 175, 101, '#b69f7d');
      line(175, 101, 351, 0, '#b69f7d');
      pen(n + 1, 21, 151, 58);
      pen(v ? days[v.day] : 'Empty', 87, 142, 29, v ? blue : '#826950');
      if (v) {
        txt(v.flags.done ? 'Chapter finished' : locations[v.loc], 88, 185, 20, ink);
        if (v.shots.length) printPhoto(v.shots.at(-1), 23, 220, 305, 165, true, 9);
        else fullBleed('row_01', 23, 220, 305, 165);
      }
      if (m.i === n) circle(170, 160, 175, 63);
    });
    selectButton(m, n, x - 9, 126, 368, 450);
  }
  hints(['Enter', m.create ? 'Start' : 'Open', 'ok'], get(m.i + 1) && ['Del', 'Throw away', 'delete'], [
    'Esc',
    'Back',
    'back',
  ]);
}
function pauseNames() {
  return [
    'Back to it',
    'Map',
    'Pictures',
    f().kit ? 'The magazine' : null,
    'Settings',
    'Save and quit',
  ].filter(Boolean);
}
function pauseScreen(m) {
  rect(0, 0, W, H, '#110b20a3');
  panel(212, 65, 872, 556, '#e9dab7');
  line(213, 65, 635, 177, '#c5ae84');
  line(635, 177, 1083, 65, '#c5ae84');
  pauseNames().forEach((s, i) => {
    let y = 215 + i * 67;
    pen(s, 281, y, 32);
    if (m.i === i) circle(428, y, 178, 35);
    selectButton(m, i, 254, y - 30, 360, 61);
  });
  notePage(700, 195, 327, 299);
  tin(722, 511);
  hints(['Enter', 'Open', 'ok'], ['Esc', 'Back to it', 'back']);
}
function mapScreen(m) {
  wood();
  const all = stops();
  if (!all.length) return;
  m.i = loop(m.i, all.length);
  const s = all[m.i],
    hills = f().kit,
    works = f().curtains,
    perch = g.day === 0;
  panel(83, 44, 1114, 579, '#ece0bf');
  clip(90, 52, 1098, 562, () => {
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 14; i++)
        round(102 + i * 79 + j * 2, 57 + j * 67, 67, 53, 3, (i + j) % 3 ? '#e0d2ac' : '#e5d9b6');
    for (let i = 89; i < 1190; i += 15) {
      let y = 269 + 23 * Math.sin(i / 134);
      line(i, y - 9, i + 2, y + 9, '#6e5350', 4);
      line(i, y, i + 15, 269 + 23 * Math.sin((i + 15) / 134), '#4b3b40', 6);
    }
    pen('The six-ten', 186, 263, 21, '#675454');
    c.save();
    c.setLineDash([9, 6]);
    line(263, 475, 263, 358, blue, 3);
    line(263, 358, 621, 287, blue, 3);
    if (works) line(269, 521, 824, 486, blue, 3);
    if (hills) {
      line(889, 490, 957, 186, blue, 3);
      line(951, 215, 621, 287, blue, 3);
    }
    c.restore();

    crop('m14', 162, 503, 207, 65, 160, 463, 233, 74);
    txt('Rookery Row', 271, 576, 23, ink, 'center', sans, 'bold');
    rect(562, 176, 128, 114, '#73545b');
    rect(590, 143, 72, 41, '#aa7446');
    oval(626, 145, 35, 28, '#b98a54');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) rect(570 + i * 20, 188 + j * 20, 8, 10, cream);
    txt('The Gilded Perch', 622, 320, 22, ink, 'center', sans, 'bold');
    if (!perch) {
      line(547, 123, 694, 294, red, 8);
      line(545, 298, 706, 111, red, 8);
    }
    if (hills) {
      crop('m14', 973, 72, 135, 130, 943, 83, 149, 135);
      txt('Ashcombe', 1016, 242, 22, ink, 'center', sans, 'bold');
    }
    if (works) {
      crop('m14', 787, 429, 125, 114, 765, 418, 130, 119);
      txt('Halvorsen’s', 823, 553, 23, ink, 'center', sans, 'bold');
    }
  });
  let [x, y] =
    g.loc === 'row'
      ? [185 + (s.x - 178) * 0.051, 490]
      : g.loc === 'hotel'
        ? [625, 213]
        : ['mill', 'office', 'dye', 'loft'].includes(g.loc)
          ? [832, 473]
          : f().route
            ? [1014, 155]
            : [268, 503];
  if (g.loc === 'row' && s.x > 3740) [x, y] = g.day === 2 && f().night ? [1014, 155] : [832, 473];
  circle(x, y, 104, 65);
  turn(115, 92, -0.03, () => {
    panel(0, 0, 364, 145);
    pen(s.name, 21, 38, 25, blue, 'left', 327);
    txt(locations[g.loc], 22, 81, 21, ink);
    txt(m.i + 1 + ' of ' + all.length + (s.goal ? '   •   On the list' : ''), 22, 116, 19, ink);
  });
  hints(
    ['‹', 'Previous', 'left'],
    ['›', 'Next', 'right'],
    ['Enter', q() ? 'Return' : 'Walk there', 'ok'],
    ['Esc', 'Back', 'back'],
  );
}
function pictures(m) {
  const pick = m.type === 'pick',
    a = pick ? candidates(m.slot) : allIn(m.area),
    p = a[m.i],
    start = Math.floor(m.i / 9) * 9;
  rect(0, 0, W, H, '#211b27');
  if (pick) pen(slotNames[m.slot], 68, 44, 30, yellow);
  else
    areas.forEach((s, i) => {
      round(62 + i * 164, 23, 160, 61, 7, m.area === i ? cream : '#9a8e80');
      txt(s, 142 + i * 164, 49, 20, ink, 'center', sans, 'bold');
      button(62 + i * 164, 18, 160, 50, () => {
        m.area = i;
        m.i = 0;
      });
    });
  rect(51, 68, 681, 593, cream);
  for (let n = 0; n < 3; n++) {
    let y = 85 + 192 * n;
    rect(65, y, 653, 184, '#100e17');
    for (let j = 0; j < 23; j++) for (let k of [6, 168]) rect(75 + j * 28, y + k, 15, 9, cream);
  }
  a.slice(start, start + 9).forEach((v, i) => {
    let x = 84 + (i % 3) * 213,
      y = 108 + Math.floor(i / 3) * 192;
    printPhoto(v, x, y, 196, 113, true);
    txt(titleOf(v), x, y + 129, 17, cream, 'left', sans, '', 199);
    if (i + start === m.i) circle(x + 96, y + 57, 111, 73);
    selectButton(m, i + start, x - 5, y - 6, 206, 150);
  });
  if (p) {
    printPhoto(p, 786, 108, 438, 246, true, 13, -0.026);
    txt(titleOf(p), 777, 423, 32, cream, 'left', serif, 'bold', 445);
    txt(areas[area(p)] + '   •   ' + days[p.day], 778, 468, 22, '#dbc7b2');
    let people = Object.keys(g.shown).filter((w) => seen(w, p));
    if (p.flip) pen('Printed upside down', 778, 511, 20, yellow);
    if (p.id === 'sleep') pen('Private   /   Keep this one out.', 778, 511, 21, yellow);
    if (people.length)
      wrap('Shown to ' + people.join(', '), 431, 21).forEach((s, i) =>
        txt(s, 778, 556 + i * 28, 21, cream),
      );
    txt(m.i + 1 + ' / ' + a.length, 1229, 52, 20, cream, 'right');
  } else {
    txt('No pictures yet.', 995, 324, 27, cream, 'center');
  }
  hints(
    !pick && readers(p).length && ['G', 'Show someone', 'give'],
    !pick && ['Tab', 'Next place', 'list'],
    p && ['Enter', pick ? 'Put here' : 'Closer', 'ok'],
    ['Esc', 'Back', 'back'],
  );
}
function inspect(m) {
  let p = allIn(m.area)[m.i];
  wood();
  printPhoto(p, 161, 48, 958, 539, m.words, 20, 0.014);
  txt(titleOf(p), 143, 649, 27, cream, 'left', serif, 'bold', 397);
  hints(
    readers(p).length && ['G', 'Show someone', 'give'],
    ['T', m.words ? 'Hide writing' : 'Show writing', 't'],
    ['B', 'Save PNG', 'save'],
    ['›', 'Next', 'right'],
    ['Esc', 'Back', 'back'],
  );
}
function options(m) {
  wood();
  panel(157, 38, 963, 608);
  rect(157, 38, 963, 71, green);
  txt('Settings', 194, 75, 37, paper, 'left', sans, 'bold');
  txt('One mark on each line', 1080, 76, 23, paper, 'right');
  settings.forEach(([s, key, ...values], i) => {
    let y = 151 + i * 56;
    txt(s, 196, y, 24, ink, 'left', serif, 'bold');
    if (i === m.i) circle(311, y, 143, 29);
    line(187, y + 27, 1084, y + 27, '#b299724d', 1);
    values.forEach((v, j) => {
      let x = 469 + j * 164;
      rect(x, y - 13, 25, 25, ink);
      rect(x + 3, y - 10, 19, 19, paper);
      if (opts[key] === j) pen('✓', x - 1, y - 5, 37, red);
      txt(v, x + 34, y, 21, ink);
      button(x - 11, y - 25, 161, 50, () => {
        m.i = i;
        opts[key] = j;
        adjust();
      });
    });
  });
  pen('Keys and buttons   ▸', 194, 607, 25);
  if (m.i === 8) circle(341, 607, 172, 29);
  selectButton(m, 8, 164, 582, 373, 54);
  hints(['← →', 'Change', 'right'], ['Esc', 'Done', 'back']);
}
function keyScreen(m) {
  art('m20');
  rect(117, 119, 554, 499, cream);
  bindings.forEach(([label, k, def, pad], i) => {
    let y = 145 + i * 43;
    txt(label, 150, y, 23, ink);
    tag(opts.keys[k] || def, 451, y, null, cream, ink, 16);
    txt(pad, 568, y, 18, ink, 'center', sans, 'bold');
    if (i === m.i) circle(446, y, 82, 24);
    selectButton(m, i, 135, y - 21, 497, 42);
  });
  rect(718, 645, 563, 75, '#503323');
  hints(
    ['R', 'Reset', 'r'],
    ['Enter', m.capture ? 'Press a key…' : 'Change key', 'ok'],
    ['Esc', 'Back', 'back'],
  );
}
function vinyl(m) {
  art('m18');
  rect(745, 158, 485, 383, '#543729');
  let playing = channel.record && !channel.record.ended;
  records.forEach((s, i) => {
    let y = 214 + i * 76;
    txt(s, 803, y, 32, m.i === i ? cream : '#bda797');
    if (i === m.i) circle(916, y, 161, 37);
    selectButton(m, i, 764, y - 35, 448, 68);
  });
  turn(330, 356, playing ? now * 1.8 : 0, () => {
    oval(0, 0, 81, 82, '#e8b536');
    pen(playing ? musicName : records[m.i], 0, -16, 19, ink, 'center', 147);
    oval(0, 0, 5, 5, ink);
    txt('Side A', 0, 26, 17, ink, 'center');
  });
  rect(869, 647, 411, 73, '#4a2c21');
  hints(['Enter', playing && musicName === records[m.i] ? 'Stop' : 'Play', 'ok'], ['Esc', 'Back', 'back']);
}
function finish(i) {
  wood();
  turn(341, 345, 0.047, () => cover(-187, -270, 374, 540));
  txt('End of', 609, 176, 32, cream);
  crop('m23', 642, 291, 516, 84, 609, 211, 516, 84);
  ['Read your magazine', 'Credits', 'Back to the title'].forEach((s, j) => {
    let y = 378 + 67 * j;
    txt(s, 604, y, 31, cream);
    if (j === i) circle(749, y, 192, 37);
    button(544, y - 32, 438, 64, () => finishAction(j));
  });
  hints(['Enter', 'Open', 'ok']);
}
function finishAction(i) {
  if (!i) push('reader');
  else if (i === 1) push('credits');
  else title();
}
function menu(m) {
  switch (m.type) {
    case 'title':
      titleFront();
      break;
    case 'main':
      mainScreen(m);
      break;
    case 'saves':
      envelopes(m);
      break;
    case 'confirm':
      if (m.why === 'exit') art('m22');
      else wood();
      panel(296, 198, 688, 307);
      txt(
        {
          exit: 'Save and quit?',
          delete: 'Throw this envelope away?',
          replace: 'Start over in this envelope?',
        }[m.why],
        349,
        269,
        35,
        ink,
        'left',
        serif,
        'bold',
      );
      txt(
        m.why === 'exit'
          ? 'You’ll come back to ' + locations[g.loc] + '.'
          : 'This will replace the saved game in slot ' + m.slot + '.',
        349,
        332,
        23,
        ink,
        'left',
        serif,
        '',
        580,
      );
      [
        m.why === 'exit' ? 'Save and quit' : m.why === 'delete' ? 'Throw away' : 'Start over',
        'Stay',
      ].forEach((s, i) => {
        let x = 490 + i * 300;
        pen(s, x, 425, 28, blue, 'center');
        if (m.i === i) circle(x, 425, 131, 43);
        selectButton(m, i, x - 128, 375, 256, 100);
      });
      hints(['↔', 'Choose', 'left'], ['Enter', 'OK', 'ok']);
      break;
    case 'pause':
      pauseScreen(m);
      break;
    case 'map':
      mapScreen(m);
      break;
    case 'list':
      notePage(70, 63, 417, 484);
      tin(112, 559);
      hints(!q() && ['X', 'Next stop', 'follow'], ['Tab', 'Put away', 'list']);
      break;
    case 'album':
    case 'pick':
      pictures(m);
      break;
    case 'one':
      inspect(m);
      break;
    case 'options':
      options(m);
      break;
    case 'keys':
      keyScreen(m);
      break;
    case 'vinyl':
      vinyl(m);
      break;
    case 'desk':
      desk(m.i);
      break;
    case 'neighbors':
      readerMenu(m);
      break;
    case 'reader':
      wood();
      spread(m.i);
      hints(
        ['←', 'Previous', 'left'],
        ['→', 'Next', 'right'],
        ['B', 'Save issue', 'save'],
        ['Esc', 'Back', 'back'],
      );
      break;
    case 'gallery': {
      const names = Object.keys(bank.catalogue),
        id = names[m.i],
        image = pic(id);
      if (image) {
        const scale = Math.min(W / image.width, H / image.height);
        c.drawImage(
          image,
          (W - scale * image.width) / 2,
          (H - scale * image.height) / 2,
          scale * image.width,
          scale * image.height,
        );
      }
      if (!m.clean) {
        shade(571);
        let category = { t: 'Thursday', f: 'Friday', s: 'Saturday', u: 'Sunday', m: 'Menus' }[id[0]];
        if (id.includes('-')) category = id.startsWith('fig') ? 'Figures' : 'Portraits';
        txt(
          m.i + 1 + ' / ' + names.length + '     ' + category + '    •    ' + bank.catalogue[id],
          37,
          676,
          19,
          cream,
          'left',
          sans,
          'bold',
          555,
        );
        hints(
          ['‹', 'Previous', 'left'],
          ['›', 'Next', 'right'],
          ['T', 'Hide', 't'],
          ['Esc', 'Back', 'back'],
        );
      }
      break;
    }
    case 'credits':
      art('m24');
      rect(256, 194, 370, 362, '#f6eedf');
      [
        ['Story', 'Anthony Jimenez'],
        ['In pictures', 'The Gilded Perch'],
        ['', 'Halvorsen’s & Daughters'],
        ['', 'Ashcombe • The Row'],
        ['Music', 'The Round • Two Cups'],
        ['', 'The Press • Frame Twelve'],
        ['Thanks to', 'Our first readers'],
      ].forEach(([s, v], i) => {
        txt(s, 267, 220 + i * 49, 18, '#c03827', 'left', serif, 'bold');
        txt(v, 392, 220 + i * 49, 18, ink, 'left', serif, '', 216);
      });
      rect(1095, 642, 185, 78, '#523729');
      hints(['V', 'Art book', 'hide'], ['Esc', 'Back', 'back']);
      break;
  }
}
