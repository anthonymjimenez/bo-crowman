function lineTime() {
  return opts.speed === 2 ? Infinity : (now - letterTime) * [31, 66][opts.speed] + 1;
}
function dialogue(a) {
  let [who, s] = bank.script[a.id],
    boTalk = who === 'Bo',
    k = g.bg;
  let minimal =
    !portraits[who] ||
    [
      't06',
      't25',
      't38',
      't40',
      's10',
      's20',
      's21',
      's22',
      's23',
      's25',
      's26',
      's31',
      's32',
      's34',
      'u19',
      'u20',
      't11',
      'u18',
    ].includes(k) ||
    g.loc === 'stroll';
  if (!minimal) {
    const sz = [26, 30, 37][opts.size];
    if (a.print) printPhoto(photo(a.print), 154, 92, 466, 262, true, 12, -0.04);
    talkNote(
      who,
      wrap(s, 882, sz, sans),
      sz,
      Math.floor(lineTime()),
      bank.script[a.id][2],
      lineTime() >= s.length,
    );
    return;
  }
  const sz = [26, 32, 39][opts.size],
    left = 90,
    w = 1100;
  let lines = wrap(s, w, sz),
    lh = Math.ceil(sz * 1.27),
    y = 618 - lh * (lines.length - 1);
  shade(Math.min(356, y - 180), '#0c0815fc');
  if (a.print) printPhoto(photo(a.print), boTalk ? 800 : 140, 105, 410, 231, true, 10, -0.046);
  txt(who, left, y - 46, 22, boTalk ? '#b8bfff' : yellow, 'left', sans, 'bold');
  let amount = Math.floor(lineTime());
  for (let l of lines) {
    txt(l.substring(0, Math.max(0, amount)), left, y, sz, cream);
    y += lh;
    amount -= l.length + 1;
  }
  if (lineTime() >= s.length)
    txt('▸', Math.min(W - 48, left + w - 12), 675 + Math.sin(now * 5) * 3, 30, yellow);
  if (touch) button(0, 0, W, H, () => press('ok'));
}
function answer(a) {
  const sz = [24, 28, 33][opts.size],
    h = sz + 22;
  let y = 650 - (a.options.length - 1) * h;
  shade(y - 237, '#100b18ff');
  if (g.bg === 't02') face('Seller', 1094, H, 300);
  txt('Bo', 234, y - 46, 22, '#b8bfff', 'left', sans, 'bold');
  a.options.forEach(([s], i) => {
    if (selection === i) txt('▶', 194, y, 24, yellow);
    txt(
      s,
      234,
      y,
      sz,
      selection === i ? paper : '#c3b8bd',
      'left',
      serif,
      selection === i ? 'bold' : '',
      825,
    );
    button(134, y - h * 0.5, 970, h, () => {
      selection = i;
      commitChoice(a);
    });
    y += h;
  });
}
function startAction(a) {
  if (a.end) pic(oldScenes[a.end] ? 'city/' + oldScenes[a.end] : a.end);
  switch (a.effect) {
    case 'jail':
      pic('s30');
      break;
    case 'gap':
      sound('six_ten', 0.37);
      break;
    case 'reflection':
      song('Frame Twelve');
      if (channel.record) channel.record.currentTime = 11;
      break;
    case 'hand':
    case 'cup':
      sound('cups_rattle');
      break;
    case 'first':
    case 'develop':
      sound('darkroom_slosh');
      pic('u02');
      break;
    case 'coins':
      sound('coins');
      break;
    case 'ladder':
      sound('bo_climb_pipe');
      break;
    case 'stack':
      sound('stapler');
      break;
    case 'dance':
      pic('t37');
      break;
    case 'pink':
      pic('u24');
      break;
  }
}
function trainLights(t) {
  let x = 862 - Math.max(0, 2.15 - t) * 443;
  clip(0, 557, W, 55, () => {
    if (x < 862) {
      rect(x, 557, 885 - x, 54, '#3d2941');
      for (let j = x; j < 885; j += 46) rect(j, 571, 16, 7, '#cbad72');
    }
    lamp(x, 578, 75);
  });
}
function deckPrints() {
  let arr = allIn(0).slice(0, 6);
  for (let i = 0; i < arr.length; i++)
    printPhoto(
      arr[i],
      73 + 390 * (i % 3),
      93 + 290 * Math.floor(i / 3),
      347,
      194,
      true,
      10,
      0.03 * Math.sin(i * 5),
    );
}
function stillArt(a) {
  let t = progress,
    age = now - began,
    k = g.bg,
    e = a.effect;
  if (k === 't11' || k === 'u18') {
    if (!opts.shake) c.translate(1.8 * Math.sin(now * 70), 1.6 * Math.sin(now * 47));
    art(k);
    clip(0, 86, 648, 116, () => {
      for (let i = 0; i < 4; i++) rect(loop(i * 287 - now * 982, 1148) - 147, 88, 21, 116, '#511b30bf');
    });
  } else if (e === 'jail') {
    art('s30');
    fade(0.5 - 0.5 * Math.cos(14 * 6.283 * t), () => art('s29'));
  } else if (e === 'wipe') {
    art('f03');
    let x = t * 1510;
    clip(0, 0, x, 720, () => art('f04'));
    if (t > 0 && t < 0.8)
      turn(x - 43, 313 + 98 * Math.sin(t * 18), t * 0.45, () => {
        round(-90, -74, 180, 148, 42, '#fee4bf');
        line(-18, 6, 235, 408, '#1d2223', 130);
        line(-18, 6, 235, 408, '#4e6026', 88);
      });
  } else if (e === 'develop') {
    turn(640, 360, Math.sin(t * 19) * 0.019, () => {
      art('u01', -666, -378, 1332, 756);
      fade(t * 2, () => art('u02', -666, -378, 1332, 756));
      fade(t * 2 - 1, () => art('u03', -666, -378, 1332, 756));
    });
  } else if (e === 'dance') {
    ballroomDance(t);
  } else if (e === 'collapse') {
    if (!opts.shake) c.translate((1 - t) * Math.sin(now * 92) * 5, (1 - t) * Math.cos(now * 44) * 6);
    art('t39', -7, -7, W + 14, H + 14);
    fade(t * t, () => art('t40'));
    for (let i = 0; i < 15; i++)
      oval(
        501 + i * 51 + t * 170,
        472 - (i % 4) * 28 - t * 88,
        53 + i * 3 + t * 22,
        41 + t * 28,
        '#e4d1c542',
      );
  } else if (e === 'ladder') {
    boardShot('t03');
    fade(t, () => boardShot('t04'));
  } else if (e === 'bus') {
    wood();
    for (let i = 0; i < 3; i++) {
      turn(260 + i * 380, 339, 0.03 * (i - 1), () => {
        panel(-165, -149, 330, 292);
        clip(-156, -139, 312, 236, () => {
          crop('t22', 0, 0, 901, 409, -156, -139, 526, 236);
          face(['Ma', 'Tomas', 'Len'][i], -35 + i * 38, 116, 202);
          rect(-156, -139, 312, 236, '#2e36535e');
          line(-40, -139, -101, 98, '#e1e8ff44', 20);
          line(-20, -139, -81, 98, '#e1e8ff33', 6);
        });
        pen(['9.40', '10.10', '11.55'][i], -123, 122, 22);
      });
    }
  } else {
    if (k) sceneBoard(k);
    else world(false);
    if (e === 'pink') fade(t, () => sceneBoard('u24'));
    else if (a.end) fade(t, () => sceneBoard(a.end));
  }
  if (
    ['t02', 't06', 't21', 't22', 't23', 't24', 't03', 't04', 't07', 't08', 't17', 'u19', 'u20'].includes(k)
  )
    rain(0, W, 0, H, 66);
  if (k === 't26' || k === 't37') rain(520, 746, 0, 540, 75);
  if (['u05', 'u15'].includes(k)) {
    for (let i = 0; i < 2; i++)
      printPhoto(photo(g.layout[6 + i]), 80 + 573 * i, 120, 542, 289, false, 0, 0.017, true);
  }
  if (k === 't19' && e !== 'bus') {
    let p = g.shots.find((p) => p.id === 'bo');
    if (p) printPhoto(p, 931, 389, 231, 136, false, 9, -0.04);
  }
  if (k === 'f08' || k === 'f09') {
    let p = photo(g.present);
    if (p) printPhoto(p, 51, 560, 274, 135, false, 4);
  }
  if (k === 'f16' && e !== 'prints') {
    wood();
    deckPrints();
  }
  if (k === 'u07') {
    wood();
    cover(67, 117, 331, 460);
    [1, 4].forEach((n, i) => {
      panel(437 + i * 392, 159, 356, 400);
      for (let j = 0; j < 2; j++)
        printPhoto(photo(g.layout[n + j]), 450 + i * 392, 175 + j * 180, 330, 170, false, 0, 0, true);
    });
  }
  if (k === 'u12') turn(1006, 378, 0.24, () => cover(-105, -132, 209, 268));
  if (k === 'u13') for (let x of [121, 621, 1087]) cover(x - 118, 335, 249, 319);
  switch (e) {
    case 'portrait':
      printPhoto(g.shots[0], 336, 118, 610, 343, false, 13, -0.054);
      break;
    case 'strap':
    case 'beam':
    case 'screw':
      lamp(500 - 114 * t, 380 + 135 * t, 121);
      break;
    case 'prints':
      wood();
      deckPrints();
      break;
    case 'hand':
    case 'cup':
      lamp(e === 'hand' ? 508 : 243, 470, 150 + 36 * t);
      break;
    case 'first':
    case 'dry':
      g.shots
        .filter((p) => (e === 'first' ? area(p) === 0 : area(p) === 1))
        .slice(0, 4)
        .forEach((p, i) =>
          fade(e === 'dry' ? 1 : 5 * t - i, () =>
            printPhoto(p, 47 + i * 304, 113 + (i % 2) * 28, 270, 152, true, 9, -0.08 + 0.04 * i),
          ),
        );
      break;
    case 'lobby':
    case 'crew':
    case 'dark':
    case 'hide':
    case 'strapoff':
      rect(0, 0, W, H, 'rgba(11,9,19,' + t * 0.79 + ')');
      break;
    case 'stack':
      for (let i = 0; i < Math.floor(t * 12); i++)
        turn(624 + (i % 2) * 6, 415 - i * 5, i % 2 ? 0.03 : -0.07, () => cover(-135, -154, 270, 309));
      break;
    case 'lastMarch':
      pen('LAST MARCH', 70, 69, 46, yellow);
      break;
    case 'gap':
      lamp(887 + t * 350, 287, 75);
      break;
    case 'curtain':
      line(451, 72, 908 + 88 * t, 72, '#603338', 11);
      for (let i = 0; i < 5; i++) if (i <= t * 5) oval(918 - 81 * i, 68, 9, 16, '#edc872');
      break;
    case 'card':
      if (a.turned) {
        panel(355, 276, 570, 158);
        wrap(label('bell'), 512, 26).forEach((s, i) => txt(s, 640, 331 + i * 37, 26, ink, 'center'));
      }
      break;
    case 'rewind':
    case 'roll':
    case 'belt':
    case 'carry':
    case 'coins':
    case 'pass':
    case 'climb':
      if (e === 'belt') {
        c.strokeStyle = '#181024';
        c.lineWidth = 11;
        c.beginPath();
        c.ellipse(767, 480 - t * 160, 39, 64, 0.29, 0, 6.3);
        c.stroke();
      }
      if (e === 'pass' && k === 'u08')
        turn(194 + 731 * t, 698 - 398 * t, -0.23 + t * 0.26, () => cover(-85, -100, 170, 200));
      if (e === 'coins') tag(Math.floor(g.money * t) + ' Marks', 650, 434);
      if (e === 'climb')
        crisp(() =>
          cut('bo_climb', 48 * (Math.floor(t * 12) % 2), 0, 48, 48, 560, 550 - 401 * t, 174, 174),
        );

      if (e === 'rewind')
        turn(637, 443, t * 15, () => {
          oval(0, 0, 79, 79, ink);
          oval(0, 0, 63, 63, cream);
          line(0, 0, 44, 0, ink, 12);
        });
      break;
  }
}
function proof() {
  rect(0, 0, W, H, '#15111a');
  let arr = g.shots.filter((p) =>
    g.day === 1 ? area(p) === 0 || p.id === 'bo' : p.id === 'march' || p.id === 'now' || p.id === 'mural',
  );
  let n = arr.length,
    start = Math.floor(selection / 9) * 9;
  pen('CONTACTS   /   ' + days[g.day], 52, 49, 32, yellow);
  arr.slice(start, start + 9).forEach((p, i) => {
    let x = 61 + (i % 3) * 393,
      y = 104 + Math.floor(i / 3) * 182;
    printPhoto(p, x, y, 363, 152, true);
    for (let j = 0; j < 17; j++) rect(x + j * 22, y - 17, 12, 8, cream);
    if (i + start === selection) circle(x + 180, y + 75, 191, 92);
    button(x, y, 364, 153, () => (selection = start + i));
  });
  hints(['↔', 'Look', 'right'], ['Enter', 'Take the prints', 'ok']);
  return n;
}
function scene() {
  let a = q();
  if (!a) return world(!topMenu());
  if (a.type === 'camera') return viewfinder(a);
  if (a.type === 'layout') return desk(selection);
  if (a.type === 'read') {
    wood();
    spread(selection);
    return hints(['‹', 'Back a page', 'left'], ['›', 'Next page', 'right'], ['Enter', 'Meeting', 'ok']);
  }
  if (a.type === 'proof') return proof();
  if (a.type === 'day') {
    dayFront();
    hints(['Enter', 'Start', 'ok']);
    return;
  }
  if (a.type === 'mail') {
    art('u25');
    if (a.opened) {
      wood();
      const slips = [
        [70, 78],
        [643, 94],
        [164, 334],
        [726, 296],
        [553, 498],
      ];
      slips.forEach(([x, y], i) =>
        turn(x, y, [-0.047, 0.06, -0.03, 0.031, -0.015][i], () => {
          panel(0, 0, 488, 143, [cream, '#f5d5d1', paper, '#e2d4c5', '#d6dfc2'][i]);
          wrap(label(427 + i), 432, 27, hand, 'bold italic').forEach((s, n) =>
            pen(s, 24, 43 + 38 * n, 27, [blue, ink, red, ink, green][i]),
          );
        }),
      );
    }
    hints(['Enter', a.opened ? 'Put them away' : 'Read the mail', 'ok']);
    return;
  }
  if (a.type === 'end') return finish(selection);
  if (a.type === 'sales') {
    wood();
    panel(294, 96, 694, 500);
    pen('Kit’s count', 349, 166, 44);
    [
      g.sold + ' copies at a Mark each',
      'Paper        − 10',
      'In the tin      + 80',
      'For Ma        ' + g.money + ' of 120 Marks',
    ].forEach((s, i) =>
      txt(s, 362, 265 + i * 74, 32, i === 3 ? green : ink, 'left', serif, i === 3 ? 'bold' : ''),
    );
    hints(['Enter', 'Step outside', 'ok']);
    return;
  }
  c.save();
  stillArt(a);
  c.restore();
  if (a.type === 'talk') dialogue(a);
  if (a.type === 'answer') answer(a);
  if (a.type === 'share') shareScreen(a);
  if (a.type === 'clicks') {
    shade(515);
    tag('E    ' + a.action + '     ' + (clicks ? '●  ○' : '○  ○'), 640, 625, () => press('ok'), cream, ink);
  }
  if (a.type === 'hold' || a.type === 'still') {
    if (a.type === 'still' && progress < 1 && a.time) return;
    shade(520, '#110d1dbf');
    if (a.effect === 'card') hints(['T', 'Turn it over', 't'], ['Enter', 'Keep it', 'ok']);
    else {
      let prompt =
        (a.type === 'hold' && !opts.toggle && !touch ? 'Hold   E      ' : touch ? 'Tap     ' : 'E     ') +
        a.action;
      tag(prompt, 640, 631, () => press('ok'), cream, '#161123ed', 22);
      if (a.type === 'hold') {
        rect(451, 665, 378, 5, '#ffffff44');
        rect(451, 665, 378 * progress, 5, yellow);
      }
    }
  }
}
function advanceTime() {
  let a = q();
  if (!a) {
    updateWalk();
    return;
  }
  if (a.type === 'hold') {
    if (pressed || latch) {
      progress = Math.min(1, progress + dt / a.time);
      if (progress >= 1) next();
    }
  } else if (a.type === 'still' && a.time) {
    progress = clamp((now - began) / a.time, 0, 1);
    if (
      progress === 1 &&
      ['jail', 'collapse', 'pink', 'car', 'gap', 'rain', 'mop', 'lower', 'wait', 'light'].includes(a.effect)
    )
      next();
  }
}
