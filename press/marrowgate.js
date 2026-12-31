// Original painted assets use a 320 × 180 stage. A separate 1920 × 1080
// surface keeps the selection marks, glass, type, and print borders sharp.
const vintage = (name) => pic('city/' + name);
const mint = '#78f2cf',
  rose = '#ff87af',
  plum = '#251e40',
  nightInk = '#100c26';
function crisp(fn) {
  c.save();
  c.imageSmoothingEnabled = false;
  try {
    fn();
  } finally {
    c.restore();
  }
}
function sheet(name, x = 0, y = 0, w, h) {
  const im = vintage(name);
  if (!im) return;
  c.drawImage(im, Math.round(x), Math.round(y), w || im.width, h || im.height);
}
function cut(name, sx, sy, sw, sh, x, y, w = sw, h = sh) {
  const im = vintage(name);
  if (im) c.drawImage(im, sx, sy, sw, sh, Math.round(x), Math.round(y), w, h);
}
function fullBleed(name, x = 0, y = 0, w = W, h = H) {
  crisp(() => sheet(name, x, y, w, h));
}
let stageLayer;
function stage(draw) {
  // Draw the world on whole pixels, then composite once. Never shrink the UI.
  if (!document.createElement) {
    c.save();
    c.scale(4, 4);
    draw();
    c.restore();
    return;
  }
  if (!stageLayer) {
    stageLayer = document.createElement('canvas');
    stageLayer.width = 320;
    stageLayer.height = 180;
  }
  const outer = c;
  try {
    c = stageLayer.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    rect(0, 0, 320, 180, nightInk);
    c.save();
    draw();
  } finally {
    c.restore();
    c = outer;
  }
  crisp(() => c.drawImage(stageLayer, 0, 0, W, H));
}
function worldGlow(x, y, r, col, power = 0.26) {
  const grad = c.createRadialGradient(x, y, 0.5, x, y, r);
  grad.addColorStop(0, col);
  grad.addColorStop(1, col + '00');
  fade(power, () => {
    c.globalCompositeOperation = 'screen';
    rect(x - r, y - r, 2 * r, 2 * r, grad);
  });
}
function vignette(k = 0.48) {
  const grad = c.createRadialGradient(640, 327, 239, 640, 337, 798);
  grad.addColorStop(0, '#0a062400');
  grad.addColorStop(0.68, '#1009221a');
  grad.addColorStop(1, '#09051fcc');
  fade(k, () => rect(0, 0, W, H, grad));
}
function tiles(x, y, w, h, c0, c1) {
  rect(x, y, w, h, '#160e26');
  clip(x, y, w, h, () => {
    for (let j = 0; j < h / 7; j++)
      for (let i = -1; i < w / 17; i++) {
        let u = x + i * 17 + 8 * (j % 2),
          v = y + j * 7;
        rect(u, v, 16, 6, (i + 3 * j) % 4 ? c0 : c1);
        rect(u, v, 15, 1, '#e4999325');
        rect(u + ((i * 13 + j * 17) % 12), v + 3, 2, 1, '#120d2333');
      }
  });
}
function motes(x, y, w, h, count, col, offset = 0) {
  for (let i = 0; i < count; i++)
    rect(
      Math.floor(x + loop(i * 103.41 + offset * 2, w)),
      Math.floor(y + loop(i * 29.93 - offset, h)),
      1 + (i % 2),
      1,
      col,
    );
}
function sign(x, y, w, s, color, sz = 8) {
  rect(x - 2, y - 2, w + 4, 16, '#09081e');
  rect(x, y, w, 12, '#29213d');
  rect(x, y, w, 1, color + '8a');
  txt(s, x + w / 2, y + 6.5, sz, color, 'center', 'monospace', 'bold', w - 4);
}
function walkSprite(name, x, y, d = 1, frameIndex = null, scale = 1, row = 2, reflect = false) {
  let im = vintage(name);
  if (!im) return;
  const sw = name.startsWith('critter') ? 16 : 48,
    sh = im.height > 105 ? im.height / 3 : im.height;
  const idx = (frameIndex ?? Math.floor(now * 3)) % Math.max(1, Math.floor(im.width / sw));
  const sx = idx * sw,
    sy = sh * (im.height > 105 ? row : 0);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  oval(0, -1, Math.round(12 * scale), 3, '#0a081b8a');
  c.scale(d < 0 && row === 2 ? -scale : scale, scale);
  if (reflect)
    fade(0.23, () => {
      c.save();
      c.scale(1, -0.62);
      c.translate(0, -2);
      c.drawImage(im, sx, sy, sw, sh, -sw / 2, -sh, sw, sh);
      c.restore();
    });
  c.drawImage(im, sx, sy, sw, sh, -sw / 2, -sh + 2, sw, sh);
  c.restore();
}
function crow(x, y, walking = moving, facing = g.facing, wet = false) {
  let age = now - hop,
    anim =
      age < 0.52
        ? 'hop'
        : walking
          ? keyDown.sneak || slow || (target && patrolling())
            ? 'sneak'
            : keyDown.run
              ? 'scurry'
              : 'walk'
          : 'idle';
  let parcel = !g.day && g.job < 8 && ['idle', 'walk'].includes(anim);
  const id = 'bo_' + anim + (parcel ? '_parcel' : !f().gear ? '_nocamera' : '');
  let z = anim === 'hop' ? Math.sin(age * 6.04) * 17 : 0;
  let idx =
    anim === 'hop'
      ? Math.min(2, Math.floor(age * 7))
      : walking
        ? Math.floor(stride / 30)
        : Math.floor(now * 3);
  walkSprite(id, x, y - z, facing, idx, 1, verticalMove ? (verticalMove < 0 ? 1 : 0) : 2, wet);
}
function barnOwl(x, y, d = -1, walking = !!moving, wet = false) {
  walkSprite(
    walking ? 'mags_walk' : 'mags_idle',
    x,
    y,
    d,
    walking ? Math.floor(stride / 32) : null,
    1,
    2,
    wet,
  );
}
function waterLight(x, y, w, col, clock = now) {
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(x - w * 0.5 + loop(i * 23.43, w) + Math.sin(i + clock * 2.1) * 3);
    rect(a, y + ((i * 7) % 29), 2 + (i % 7), 1, col + (i % 3 ? '42' : '6c'));
  }
}
function traffic(v) {
  const time = now + 2.7;
  // Same hand-painted cars and taxis as the previous edition. The tyres
  // sit in the road, below the kerb, with a broken reflection underneath.
  for (let i = 0; i < 3; i++) {
    let name = ['taxi', 'car_red', 'car_blue'][i];
    let x = loop(1430 + time * 68 + i * 486, 1460) - 220;
    if (x < v - 110 || x > v + 326) continue;
    let y = i === 0 ? 137 : 139;
    oval(x + 41, y + 32, 43, 5, '#10091e99');
    fade(0.28, () => {
      c.translate(x, y + 68);
      c.scale(1, -0.55);
      sheet(name, 0, 25);
    });
    sheet(name, x, y);
    worldGlow(x + 80, y + 20, 18, '#ffcc60', 0.46);
    worldGlow(x + 4, y + 21, 14, '#ff283c', 0.57);
  }
}
function shopRow(v, npcs = true, lightOverride = null, top = 126) {
  let night = g.day === 0 || (g.day === 2 && f().night) || (g.day === 3 && (f().outside || f().paidVisit));
  const day = g.day === 3 ? 'sunday' : 'thursday',
    x0 = 129;
  const pinkWindow = lightOverride ?? (g.day === 0 || (g.day === 3 && !f().outside));
  // The street is continuous. Keep the registered storefront, pavement and
  // reflected-sign plates together, then extend the block at its two ends.
  c.save();
  c.translate(-Math.round(v), -top);
  for (let u of [-575, 129, 833]) {
    sheet(day + '_1_sky', u, 0);
    sheet(day + '_2_far', u, 0);
  }
  cut('thursday_3_street', 294, 84, 129, 236, 0, 84);
  cut('thursday_3_street', 296, 84, 187, 236, 833, 84);
  sheet(day + '_3_street', x0, 0);
  sheet(day + '_4_signs', x0, 0);
  // In this chapter the upstairs flat stays occupied through Sunday.
  if (g.day === 3) {
    cut('thursday_3_street', 446, 99, 258, 153, 575, 99);
    cut('thursday_4_signs', 446, 99, 258, 153, 575, 99);
  }
  // Pillars, a climbing ladder, the vendor's pitch, newsstand and jazz posters.
  sheet('thursday_7_el', x0, 0);
  sheet('fire_escape', 133, 164);
  sheet('washing', 14, 143);
  sheet('posters', 77, 196);
  sheet('stall', 21, 187);
  sheet('drumfire', 99, 215);
  sheet('bags', 406, 223);
  sheet('news', 429, 222);
  sheet('phone', 795, 199, 31, 56);
  rect(798, 202, 24, 4, '#93e2de');
  // Keep the painted blade sign at its original anchor.
  rect(703, 91, 17, 83, '#261330');
  sheet('neon_pawn', 703, 98);
  rect(429, 173, 138, 19, '#1d1430');
  worldGlow(487, 183, 60, '#e73883', 0.32);
  worldGlow(528, 183, 60, '#f83484', 0.29);
  sheet('ac', 818, 144);
  sheet('vending', 974, 193);
  sheet('signal', 999, 191);
  // Hardware occupies the same narrow frontage as the pink window upstairs.
  sheet('posters', 731, 205, 29, 34);
  rect(730, 107, 26, 40, '#290f2c');
  rect(732, 110, 22, 34, pinkWindow ? '#ff9dce' : '#302643');
  for (let j = 0; j < 8; j++) rect(732, 111 + j * 4, 22, 1, pinkWindow ? '#fff3bd' : '#1b1435');
  if (pinkWindow) {
    worldGlow(744, 128, 46, '#ff559b', 0.7);
    waterLight(740, 265, 59, '#ff659f');
  }
  // The union hall picks up the brickwork from the former print shop.
  for (let i = 0; i < 4; i++) cut('thursday_3_street', 294, 105, 27, 45, 833 + i * 27, 153, 27, 95);
  tiles(833, 153, 108, 11, '#512442', '#391930');
  rect(833, 161, 107, 4, '#2a152f');
  rect(833, 165, 108, 83, '#491f3c77');
  rect(849, 185, 60, 63, '#1b122b');
  rect(851, 187, 56, 59, '#884231');
  for (let j = 0; j < 2; j++) {
    let x = 854 + 26 * j;
    rect(x, 189, 23, 52, '#391c37');
    rect(x + 2, 191, 19, 36, g.day ? '#ffc667' : '#433253');
    for (let i = 0; i < 4; i++) rect(x + 2, 195 + i * 8, 19, 1, '#855144');
    rect(x + 10, 191, 1, 36, '#502d3a');
    rect(x + 9, 230, 3, 2, yellow);
  }
  for (let x of [837, 911]) {
    rect(x, 206, 10, 24, cream);
    rect(x + 1, 209, 8, 3, '#ad302a');
    rect(x + 1, 215, 8, 1, ink);
    rect(x + 1, 218, 6, 1, ink);
  }
  if (g.day) {
    worldGlow(879, 212, 61, '#ffaf55', 0.44);
    waterLight(876, 267, 46, '#ffd26d');
  }
  sheet('bags', 917, 224);
  sheet('ac', 908, 129);
  rect(843, 164, 75, 19, nightInk);
  rect(844, 165, 73, 17, g.day ? '#ec984c' : '#9d5462');
  rect(845, 166, 71, 15, '#251638');
  for (let x = 846; x < 917; x += 5) rect(x, 165, 2, 1, g.day ? cream : '#ce757a');
  if (g.day) worldGlow(879, 172, 36, '#ffc358', 0.18);
  for (let x of [129, 933]) sheet('prop_rookery_row_streetlamp', x, 169);
  if (!night) rect(0, 100, 1020, 220, g.day === 1 ? '#ad98a436' : '#ffc68117');
  else rect(0, 115, 1020, 210, '#17093420');
  for (let [x, y, col] of [
    [63, 218, '#fe8f63'],
    [278, 218, '#ffa346'],
    [479, 216, '#5fddff'],
    [620, 214, '#af76ff'],
    [768, 222, '#ffa052'],
  ]) {
    worldGlow(x, y, 68, col, 0.24 + 0.026 * Math.sin(now * 2 + x));
    waterLight(x, 263, 60, col);
  }
  if (g.loc === 'stroll' && v < 175) {
    // Set the Perch doorway into the same brick wall as the pavement.
    cut('hotel_06', 35, 0, 242, 180, 0, 123, 170, 126);
    sheet('neon_hotel', 14, 137);
    rect(0, 244, 170, 5, '#1a142e');
    sheet('prop_rookery_row_streetlamp', 138, 169);
    worldGlow(77, 205, 66, '#ffc671', 0.25);
  }
  if (npcs) {
    const locals = [
      ['ambient_hare_idle', 88, 251, -1],
      ['ambient_cat_idle', 327, 253, -1],
      ['ambient_rabbit_idle', 443, 250, 1],
      ['ambient_courier_idle', 584, 253, -1],
      ['picker_raccoon_idle', 683, 249, -1],
    ];
    if (g.day && !f().night) locals.push(['pip_idle', 509, 248, 1]);
    if (f().works && !(f().night && g.day === 2))
      locals.push(['dee_idle', 933, 257, -1], ['tomas_mop', 980, 251, -1]);
    if (f().kit && !(g.day === 2 && f().night) && !f().outside)
      locals.push(['len_idle', 824, 253, -1], ['kit_idle', 893, 252, -1]);
    for (const [id, x, y, d] of locals)
      if (
        x > v - 45 &&
        x < v + 355 &&
        (g.loc !== 'stroll' || x > 170) &&
        Math.abs(x - g.x / 4) > 16 &&
        !(g.loc === 'stroll' && Math.abs(x - g.x / 4 - 34) < 18)
      )
        walkSprite(id, x, y, d, null, 1, 2, true);
  }
  if (g.day === 3 && f().bound) {
    for (let x of [415, 832]) {
      rect(x, 199, 12, 18, yellow);
      rect(x + 1, 204, 10, 11, plum);
      rect(x + 4, 209, 5, 6, cream);
    }
  }
  if (game && !q() && g.loc === 'row') {
    for (let s of stops()) {
      if (s.x / 4 < v || s.x / 4 > v + 320 || Math.abs(g.x - s.x) < 105) continue;
      const x = Math.round(s.x / 4),
        y = Math.round(195 + Math.sin(now * 2 + x) * 1.5);
      rect(x - 2, y - 2, 5, 5, nightInk);
      rect(x - 1, y - 1, 3, 3, s.goal ? yellow : mint);
    }
  }
  c.restore();
}
function cityWalk() {
  let v = Math.round(scrollX / 4),
    floor = 132 + (g.depth || 0);
  stage(() => {
    shopRow(v);
    let x = g.x / 4 - v;
    if (g.loc === 'stroll') barnOwl(x + 34, floor - 1, -1, !!moving, true);
    crow(x, floor, moving, g.facing, true);
    c.save();
    c.translate(-v, 0);
    traffic(v);
    c.restore();
    if (g.day === 1) motes(0, 0, 320, 180, 50, '#fbdcc242', -now * 3);
  });
  streetLetters(v);
  if (!g.day || f().paidVisit) rain(0, W, 0, H, 106);
  vignette(0.75);
  return floor * 4;
}

// Matching exposure across walking scenes and prints. Use the original lenses
// where their subject agrees with the new script. New compositions, documents
// and the paired skylines remain the chapter artist's work.
const lenses = {
  room: 'hotel_01_mags',
  water: 'hotel_08',
  lamp: 'hotel_02',
  clock: 'hotel_03',
  bell: 'hotel_04',
  piano: 'hotel_05',
  window: 'hotel_07',
  bed: 'hotel_10',
  porter: 'hotel_11',
  card: 'hotel_13',
  sleep: 'tannery_06',
  bat: 'tannery_09',
  mural: 'ashcombe_06',
};
const portraits = {
  Bo: 'bo',
  Mags: 'mags',
  Ma: 'ma',
  Pip: 'pip',
  'Mrs Pell': 'pell',
  Tomas: 'tomas',
  Dee: 'dee',
  Seller: 'stall',
  Len: 'len',
  Kit: 'kit',
  Chief: 'nightwatch',
};
const indexByMood = { plain: 0, listening: 0, warm: 1, 'looking away': 3, worried: 2, tired: 3 };
function face(who, x, y, h, mood = 'plain') {
  const name = portraits[who];
  if (!name) return false;
  const idx = mood === 'listening' && loop(now, 3.6) < 0.14 ? 3 : indexByMood[mood] || 0;
  crisp(() => {
    c.translate(x, y);
    if (x > W / 2) c.scale(-1, 1);
    cut('portrait_' + name, 48 * idx, 0, 48, 48, -h / 2, -h, h, h);
  });
  return true;
}
// A two-pixel dot screen for the new full-length illustrations, with a restrained
// plum shadow ramp. Separately composited lettering stays at full resolution.
const halfTones = new Map();
function board(key) {
  const im = pic(key);
  if (!im || !document.createElement) return im;
  if (halfTones.has(key)) return halfTones.get(key);
  const field = document.createElement('canvas');
  field.width = 640;
  field.height = 360;
  const dc = field.getContext('2d');
  dc.imageSmoothingQuality = 'high';
  dc.drawImage(im, 0, 0, 640, 360);
  const data = dc.getImageData(0, 0, 640, 360),
    buf = data.data;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0, i = 0; y < 360; y++)
    for (let x = 0; x < 640; x++, i += 4) {
      const r = buf[i],
        g = buf[i + 1],
        b = buf[i + 2],
        l = (r * 2 + g * 5 + b) / 8;
      const strength = 1 - Math.abs(l - 126) / 165;
      const grain = (bayer[((y & 3) << 2) | (x & 3)] - 7.5) * 1.27 * strength;
      const tone = Math.min(1, l / 156),
        s = 0.13 * strength;
      buf[i] = Math.max(8, Math.round((r * (1 + s) - l * s + grain + tone * 13 - 5) / 10) * 10);
      buf[i + 1] = Math.max(6, Math.round((g * (1 + s) - l * s + grain - 4) / 10) * 10);
      buf[i + 2] = Math.max(
        20,
        Math.round((b * (1 + s) - l * s + grain + (1 - tone) * 16 - tone * 6) / 10) * 10,
      );
    }
  dc.putImageData(data, 0, 0);
  halfTones.set(key, field);
  if (halfTones.size > 24) halfTones.delete(halfTones.keys().next().value);
  return field;
}
function boardShot(key, x = 0, y = 0, w = W, h = H) {
  const im = board(key);
  if (im) crisp(() => c.drawImage(im, x, y, w, h));
}
function labelEdge(s, x, y, w, col = cream, h = 39, size = 23) {
  rect(x - 3, y - 3, w + 6, h + 6, '#120e27');
  rect(x, y, w, h, '#251936');
  rect(x, y, w, 2, col + '92');
  txt(s, x + w / 2, y + h * 0.53, size, col, 'center', '"Courier New",monospace', 'bold', w - 12);
}
function streetLetters(v, top = 126) {
  const signAt = (x, y, w, s, color, size = 23) => {
    if (x + w >= v && x <= v + 320) labelEdge(s, (x - v) * 4, (y - top) * 4, w * 4, color, 46, size);
  };
  if (g.loc !== 'stroll') signAt(5, 174, 93, 'ANY COLOUR  •  4 M', yellow, 26);
  // Replace just the damaged strokes in the shop fascia. The neon rails,
  // painted awnings, shadow and window light come from the original street.

  if (v >= 106 && v <= 569) {
    const x = (497 - v) * 4,
      y = (182 - top) * 4;
    c.save();
    c.shadowColor = '#ff3a9b';
    c.shadowBlur = 12;
    txt(
      'The Lint Trap',
      x,
      y + 4,
      65,
      '#ffd7e6',
      'center',
      '"Brush Script MT","Snell Roundhand",Georgia,serif',
      'bold italic',
      508,
    );
    c.restore();
  }
  if (v >= 405) {
    const x = (727 - v) * 4,
      y = (179 - top) * 4;
    rect(x, y, 94 * 4, 14 * 4, '#582d3d');
    txt('HARDWARE', x + 188, y + 31, 50, '#fac783', 'center', '"Courier New",monospace', 'bold', 353);
  }
  if (v >= 522)
    txt(
      'UNION ROOMS',
      (881 - v) * 4,
      (174 - top) * 4,
      29,
      g.day ? mint : '#dbabb2',
      'center',
      '"Courier New",monospace',
      'bold',
      261,
    );
  signAt(948, 172, 71, g.day === 2 && f().night ? 'HILL ROAD →' : 'TANNERY →', yellow, 28);
}
function flooring(y, w = 320, stone = false) {
  let step = stone ? 13 : 8;
  for (let j = 0; j < 10; j++) {
    const yy = y + j * step;
    if (yy >= 180) break;
    for (let i = -1; i <= w / (stone ? 22 : 46); i++) {
      let x = i * (stone ? 22 : 46) - (j % 2) * (stone ? 0 : 23);
      rect(
        x,
        yy,
        stone ? 22 : 45,
        step - 1,
        stone
          ? (i + j) % 2
            ? '#343051'
            : '#24203e'
          : ['#361e32', '#46253a', '#382035', '#3d2237'][loop(i + 5 * j, 4)],
      );
      if (!stone) rect(x + 2, yy + 2, 14 + loop(i * 31 + j * 13, 26), 1, '#f0826614');
    }
  }
  motes(0, y, w, 180 - y, 267, '#ffb77915');
}
function ballroomSurface() {
  sheet('hotel_01', 0, 0, 320, 180);
  for (let i = 0; i < 9; i++) {
    let y = 153 + ((i * 7) % 26),
      t = loop(i * 0.139 + now * 0.74, 1);
    c.beginPath();
    c.ellipse(93 + ((i * 23) % 117), y, 2 + t * 12, 1 + t * 3, 0, 0, 7);
    c.strokeStyle = 'rgba(217,238,255,' + (1 - t) * 0.7 + ')';
    c.lineWidth = 0.78;
    c.stroke();
  }
  worldGlow(146, 120, 74, '#80a8ff', 0.27);
  for (let i = 0; i < 37; i++) {
    let y = loop(i * 83 + now * 143, 160);
    rect(118 + ((i * 13) % 85), y, 1, 4 + (i % 4), '#edfbff9f');
  }
}
function ballroomDance(t) {
  stage(() => {
    ballroomSurface();
    sheet('ballroom_floor', 0, 112);
    c.save();
    c.beginPath();
    c.ellipse(160, 148, 74, 23, 0, 0, 2 * Math.PI);
    c.clip();
    cut('hotel_08', 0, 0, 320, 180, 86, 122, 151, 52);
    c.restore();
    worldGlow(150, 130, 94, '#c8dbff', 0.29);
    const beat = 6 * t,
      theta = 2 * Math.PI * t - Math.sin(2 * Math.PI * beat) / 6;
    const dx = Math.cos(theta) * 15,
      dy = Math.sin(theta) * 10;
    const center = 156 + Math.sin(theta * 2) * 6;
    const step = Math.abs(Math.sin(beat * Math.PI)) * 2.4;
    const bo = () =>
      walkSprite('bo_walk', center - dx, 149 - dy - step, dx > 0 ? 1 : -1, Math.floor(24 * t), 1, 2, true);
    const mags = () =>
      walkSprite(
        'mags_walk',
        center + dx,
        149 + dy - step,
        dx > 0 ? -1 : 1,
        Math.floor(24 * t + 2),
        1,
        2,
        true,
      );
    if (dy > 0) {
      bo();
      mags();
    } else {
      mags();
      bo();
    }
  });
  vignette();
}
function hotelRooms(v) {
  c.save();
  c.translate(-v, 0);
  if (v < 320) {
    ballroomSurface();
    barnOwl(185, 158, -1, false, true);
  }
  if (v > 0) {
    c.save();
    c.translate(320, 0);
    tiles(0, 0, 595, 134, '#251830', '#351733');
    for (let j = 0; j < 9; j++) cut('hotel_03', 237, 0, 77, 150, 76 * j, 13, 76, 110);
    rect(0, 0, 596, 8, '#130b23');
    rect(0, 8, 596, 2, '#a06430');
    rect(0, 119, 594, 5, '#290d25');
    flooring(124, 600);
    rect(0, 145, 597, 22, '#6d1e41');
    rect(0, 146, 597, 1, '#dba242');
    rect(0, 164, 597, 1, '#e7b955');
    for (let i = 0; i < 53; i++) rect(i * 12, 148, 2, 2, '#ffa446');
    cut('hotel_03', 69, 5, 179, 146, 14, 32, 65, 57);
    sheet('prop_hotel_key_rack', 91, 46, 65, 51);
    sheet('prop_hotel_reception_desk', 75, 91, 83, 41);
    sheet('prop_hotel_potted_dead_palm', 171, 58);
    for (let [x, label] of [
      [207, 'PORTER'],
      [412, '312'],
      [540, 'ROOF ↑'],
    ]) {
      rect(x - 30, 17, 60, 112, '#190d20');
      rect(x - 28, 21, 56, 107, '#946044');
      rect(x - 25, 24, 50, 102, '#35192c');
      rect(x - 22, 29, 44, 60, '#562438');
      rect(x - 21, 32, 42, 3, '#8c5432');
      rect(x - 20, 95, 41, 24, '#512239');
      sign(x - 20, 52, 40, label, yellow, 7);
      oval(x + 16, 79, 2.5, 2, '#ffd997');
      worldGlow(x, 57, 56, '#ed8c46', 0.29);
      sheet('prop_nest_bedside_lamp', x - 47, 57);
    }
    sheet('suitcase', 216, 109);
    sheet('radio_table', 256, 100);
    cut('hotel_13', 76, 15, 164, 129, 274, 38, 74, 61);
    cut('hotel_10', 209, 0, 103, 133, 353, 26, 33, 76);
    sheet('prop_hotel_armchair', 466, 93);
    sheet('prop_hotel_rubble', 564, 102);
    c.restore();
  }
  c.restore();
}
function drips() {
  const x = guardX() / 4;
  worldGlow(x, 149, 47, '#ffe2ab', 0.37);
  for (let j = 0; j < 5; j++) rect(x - 10 + j * 4, 144 + j * 2, 3, 1, '#ffffcc4f');
}
function artHome(flat) {
  if (!flat) {
    sheet('nest_night', -56, 0, 432, 162);
    flooring(143);
    sheet('prop_nest_darkroom_table', 0, 87);
    sheet('prop_nest_drying_line', 0, 41);
    sheet('prop_nest_crate_small', 78, 113);
    sheet('prop_nest_mail_letter', 161, 119);
    sheet('prop_nest_gear_shelf', 220, 67);
    sheet('prop_nest_door', 278, 64);
    worldGlow(43, 100, 80, '#f75044', 0.28);
    worldGlow(251, 78, 76, '#ff9541', 0.18);
  } else {
    // Save the photographer's new striped light and desk. Rebuild the walkable
    // floor and use her original animated sprite in place of the staged figures.
    let flat = board('t18');
    if (flat) c.drawImage(flat, 0, 0, 640, 206, 0, 0, 320, 103);
    flooring(103);
    const paint = (x, y, w, h, clr) => rect(x, y, w, h, clr);
    paint(183, 93, 118, 29, '#622330');
    for (let j = 0; j < 3; j++) {
      paint(266, 98 + j * 13, 32, 12, '#9f5135');
      paint(279, 101 + j * 13, 6, 2, '#f8976b');
    }
    paint(179, 93, 6, 44, '#371933');
    rect(180, 95, 2, 41, '#a15739');
    sheet('prop_nest_coat_hook', 7, 62);
    sheet('prop_nest_bed_made', 79, 88);
    sheet('prop_nest_record_crate', 115, 101);
    sheet('prop_nest_pinboard_s1', 25, 25, 54, 37);
    sheet('prop_nest_mail_letter', 103, 98);
    sheet('prop_nest_answering_machine_idle', 193, 84);
    for (let j = 0; j < 5; j++) {
      c.fillStyle = '#ff4f9f23';
      c.beginPath();
      c.moveTo(50 + j * 31, 100);
      c.lineTo(64 + j * 31, 100);
      c.lineTo(140 + j * 36, 180);
      c.lineTo(115 + j * 36, 180);
      c.fill();
    }
    worldGlow(277, 68, 73, '#ffaf55', 0.48);
    barnOwl(222, 135, -1, false);
  }
}
function rooms() {
  const v = Math.round(scrollX / 4);
  let y = 151 + (g.depth || 0);
  stage(() => {
    switch (g.loc) {
      case 'flat':
      case 'nest':
        artHome(g.loc === 'flat');
        break;
      case 'hotel':
        hotelRooms(v);
        y = 156 + (g.depth || 0);
        break;
      case 'dye':
        sheet('tannery_01', 0, 0, 320, 181);
        rect(0, 130, 320, 43, '#0d0e24');
        for (let i = 0; i < 321; i += 4) rect(i, 132, 1, 38, '#5a5570');
        for (let i = 0; i < 42; i += 4) rect(0, 132 + i, 320, 1, '#4a4564');
        rect(0, 130, 320, 2, '#b47943');
        rect(0, 172, 320, 2, '#ecb25e');
        rect(0, 116, 320, 2, '#141125');
        for (let x = 1; x < 320; x += 42) {
          rect(x, 116, 2, 17, nightInk);
          rect(x, 115, 3, 2, '#67516a');
        }
        worldGlow(71, 70, 62, '#ff2c80', 0.23);
        worldGlow(209, 112, 56, '#4c84ff', 0.28);
        break;
      case 'mill': {
        tiles(0, 0, 320, 125, '#251c37', '#30233a');
        flooring(125, 320, true);
        let im = board('s05');
        if (im) c.drawImage(im, 0, 0, 640, 262, 0, 0, 320, 123);
        sheet('prop_tannery_punch_clock', 123, 56);
        sheet('prop_tannery_lockers_closed', 10, 93);
        sheet('prop_tannery_barrel_rust', 277, 113);
        sheet('prop_tannery_chain_hook', 201, 0);
        rect(138, 58, 38, 75, '#1c1120');
        rect(141, 62, 32, 67, '#684133');
        rect(144, 66, 26, 21, '#e6a05b');
        rect(155, 65, 2, 25, '#693637');
        sign(133, 50, 49, 'NURSERY', paper, 7);
        worldGlow(160, 77, 73, '#f2a15b', 0.37);
        break;
      }
      case 'office':
        tiles(0, 0, 320, 125, '#221632', '#321d3d');
        flooring(125);
        cut('tannery_06', 0, 0, 320, 169, 46, 4, 228, 120);
        rect(46, 120, 228, 8, '#421e36');
        rect(49, 128, 8, 12, '#2d1221');
        rect(261, 128, 8, 12, '#2d1221');
        sheet('drums', 1, 94);
        sheet('pallets', 269, 95);
        worldGlow(109, 81, 70, '#ffb368', 0.36);
        break;
      case 'loft':
        tiles(0, 0, 320, 145, '#1c1831', '#1c1639');
        cut('tannery_09', 0, 0, 320, 30, 0, 0, 320, 30);
        for (let x of [23, 189]) {
          for (let i = 0; i < 56; i++) rect(x + i, 26 + i, 5, 3, '#401e37');
          rect(x, 21, 4, 104, '#33122a');
        }
        cut('critter_bat_hang', (Math.floor(now * 2) % 2) * 16, 0, 16, 16, 148, 26, 24, 24);
        sheet('prop_tannery_chain_hook', 230, 0);
        sheet('prop_tannery_chain_hook', 62, -13);
        flooring(125);
        sheet('prop_tannery_crate', 40, 94);
        sheet('pallets', 266, 91);
        motes(113, 20, 145, 102, 36, '#fffac987', now * 3);
        worldGlow(220, 57, 95, '#898cff', 0.44);
        break;
      case 'boiler':
        sheet('ashcombe_09', 0, 0);
        worldGlow(69, 85, 82, '#575daf', 0.46);
        break;
      case 'ward': {
        let im = board('s16');
        if (im) c.drawImage(im, 0, 0, 640, 267, 0, 0, 320, 129);
        flooring(129, 320, true);
        sheet('barrier', 224, 114);
        sheet('pallets', 265, 109);
        worldGlow(255, 110, 70, '#fc9543', 0.43);
        break;
      }
      case 'hall':
        sheet('ashcombe_03');
        worldGlow(189, 100, 70, '#5a72ad', 0.21);
        break;
      case 'paint':
        sheet('ashcombe_05');
        cut('ashcombe_06', 0, 4, 320, 141, 164, 41, 155, 82);
        worldGlow(234, 79, 57, '#ffe7ad', 0.29);
        break;
    }
    if (patrolling()) drips();
    const bx = g.x / 4 - v;
    if (['hall', 'paint', 'boiler', 'ward'].includes(g.loc)) {
      const lamp = bx + g.facing * 39;
      worldGlow(lamp, 119, 76, '#ffe2ad', 0.51);
      c.fillStyle = '#fceaaf14';
      c.beginPath();
      c.moveTo(bx, y - 23);
      c.lineTo(lamp + 30 * g.facing, y - 55);
      c.lineTo(lamp + 30 * g.facing, y - 3);
      c.fill();
    }
    crow(bx, y, moving, g.facing, g.loc === 'hotel' && bx + v < 320);
  });
  vignette(0.85);
  return y * 4;
}

function cutLetters(s, cx, y, h, limit = W) {
  let glyphs = Array.from(s.toUpperCase(), (a, i) =>
    a === ' ' ? null : vintage(a + '_' + (1 + ((i * 3 + a.charCodeAt(0)) % 4))),
  );
  const proportions = glyphs.map((im) => (im ? im.width / im.height : 0.39));
  const total = proportions.reduce((a, b) => a + b);
  let size = Math.min(h, limit / total);
  let x = cx - (size * total) / 2;
  glyphs.forEach((im, j) => {
    const width = proportions[j] * size;
    if (im)
      crisp(() => {
        c.drawImage(im, Math.round(x), y + ((j % 3) - 1) * 3, width + 1, size);
      });
    x += width;
  });
}
function titleFront() {
  fullBleed('social_320x180');
  rain(0, W, 0, 604, 90);
  rect(35, 203, 710, 65, nightInk);
  rect(35, 203, 11, 65, rose);
  rect(734, 203, 11, 65, mint);
  txt('CROWMAN TRIES TO CUT IT', 391, 237, 39, yellow, 'center', '"Courier New",monospace', 'bold', 661);
  signpost('ENTER', 'Start', 81, 455, () => press('ok'));
  txt('CHAPTER ONE', 91, 420, 28, cream, 'left', 'monospace', 'bold');
  txt('ROOKERY ROW    •    MARROWGATE', 63, 661, 21, mint, 'left', 'monospace', 'bold');
  txt('v' + VERSION, 1214, 661, 21, cream, 'right', 'monospace', 'bold');
}
function dayFront() {
  const v = [134, 325, 583, 700][g.day];
  stage(() => {
    shopRow(v, false);
    c.save();
    c.translate(-v, 0);
    traffic(v);
    c.restore();
  });
  if (!g.day) rain();
  rect(0, 0, W, H, '#07041973');
  vignette();
  txt(
    'CHAPTER ONE   /   ' + String(g.day + 1).padStart(2, '0'),
    640,
    187,
    27,
    cream,
    'center',
    'monospace',
    'bold',
  );
  cutLetters(days[g.day], 640, 237, 137, 853);
  tin(498, 459);
  const when = ['Sunday', 'Sunday', 'tomorrow', 'today'][g.day];
  txt('Rent due ' + when + ' at six', 640, 574, 26, cream, 'center', 'monospace', 'bold');
}
function signpost(key, s, x, y, action) {
  const w = width(s, 24) + 149;
  rect(x + 7, y + 7, w, 59, '#090715bd');
  rect(x, y, w, 59, paper);
  rect(x + 7, y + 7, 99, 45, rose);
  txt(key, x + 57, y + 31, 22, ink, 'center', 'monospace', 'bold');
  txt(s, x + 124, y + 31, 24, nightInk, 'left', sans, 'bold');
  button(x, y, w, 66, action);
}
function softPaper(x, y, w, h) {
  rect(x + 7, y + 9, w, h, '#080718b8');
  rect(x - 3, y - 3, w + 6, h + 6, '#251530');
  rect(x, y, w, h, '#fff1c7');
  for (let j = 0; j < w; j += 9) {
    rect(x + j, y, 5, (j * 3) % 5, nightInk);
    rect(x + j, y + h - 3, 5, 1 + ((j * 7) % 5), '#251530');
  }
  motes(x + 3, y + 4, w - 8, h - 10, Math.round((w * h) / 312), '#a04d3726');
}
function talkNote(who, lines, sz, amount, pose, finished) {
  const dh = Math.floor(sz * 1.22);
  const height = Math.max(143, lines.length * dh + 59);
  const y = 682 - height;
  softPaper(246, y, 986, height);
  rect(40, y + height - 181, 186, 185, nightInk);
  rect(44, y + height - 177, 178, 174, '#eadffa');
  face(who, 133, y + height - 3, 173, pose);
  crisp(() => {
    sheet('tape_pink', 63, y + height - 195, 85, 26);
    sheet('tape_mint', 1115, y - 11, 92, 24);
  });
  const name = who.toUpperCase(),
    n = Math.max(104, width(name, 24, 'monospace') + 50);
  rect(273, y - 23, n, 43, nightInk);
  txt(name, 273 + n / 2, y, 24, yellow, 'center', 'monospace', 'bold');
  lines.forEach((l, i) => {
    txt(l.slice(0, Math.max(0, amount)), 282, y + 48 + i * dh, sz, nightInk, 'left', sans, '', 909);
    amount -= l.length + 1;
  });
  if (finished) txt('▸', 1190, y + height - 27 + 2 * Math.sin(now * 4), 30, '#a93950');
}

// Painted inserts from Bo's older roll sit alongside the new close-ups.
const oldScenes = {
  t02: 'row_04_stall',
  t26: 'hotel_01_mags',
  t30: 'hotel_08',
  t32: 'hotel_05',
  s01: 'lane_01_tomas',
  s07: 'tannery_06',
  s14: 'ashcombe_01',
  s17: 'ashcombe_03',
};
const blockViews = {
  t01: 215,
  t07: 585,
  t17: 585,
  t21: 226,
  f02: 187,
  f11: 585,
  f12: 700,
  s35: 585,
  u23: 585,
  u24: 585,
};
function outside(key) {
  const v = blockViews[key],
    windowOn = ['t17', 't07', 's35', 'u24'].includes(key);
  const top = v === 585 ? 96 : 126;
  stage(() => {
    shopRow(v, false, windowOn, top);
    const y = 258 - top;
    if (key === 't21') barnOwl(194, y, -1, false, true);
    crow(160, y, false, key === 'f12' ? 1 : -1, true);
    if (top === 126) {
      c.save();
      c.translate(-v, 0);
      traffic(v);
      c.restore();
    }
    if (top === 96) {
      // Leave the third-floor window in the shot as the light comes up.
      rect(0, 0, 320, 180, windowOn ? '#08072834' : '#08072880');
      if (windowOn) worldGlow(158, 32, 63, '#ff62ac', 0.5);
    }
  });
  streetLetters(v, top);
  vignette();
}
function lintTrap() {
  stage(() => {
    // A row of drums, a fluorescent strip and a single occupied counter.
    for (let y = 0; y < 180; y += 16)
      for (let x = 0; x < 320; x += 16)
        cut('tiles_lint_trap', 16 * (y < 96 ? (x < 224 ? 1 : 8) : 0), 0, 16, 16, x, y);
    for (let j = 0; j < 7; j++) {
      sheet('prop_lint_trap_dryer' + (j % 3 === 1 ? '_running' : ''), 6 + j * 30, 25);
      sheet('prop_lint_trap_washer' + (j % 3 === 2 ? '_running' : ''), 6 + j * 30, 54);
    }
    rect(0, 87, 222, 4, '#1d2236');
    rect(0, 87, 222, 1, '#b1e0bb');
    rect(37, 5, 147, 7, plum);
    rect(40, 6, 141, 3, '#defffc');
    rect(39, 10, 144, 1, '#70bcb8');
    sheet('neon_open', 249, 10);
    sheet('prop_lint_trap_workbench', 223, 43);
    sheet('prop_lint_trap_counter', 202, 91);
    walkSprite('pip_talk', 232, 91, -1);
    walkSprite(g.day ? 'bo_idle' : 'bo_idle_nocamera', 173, 124, 1);
    for (let j = 0; j < 5; j++) sheet('prop_lint_trap_plastic_chair', 4 + 19 * j, 116);
    sheet('prop_lint_trap_folding_table', 93, 136);
    sheet('prop_lint_trap_folding_table', 264, 144);
    worldGlow(263, 31, 52, '#ff559b', 0.3);
    worldGlow(110, 7, 120, '#b3ffff', 0.35);
    worldGlow(107, 54, 116, '#61ffe4', 0.14);
    worldGlow(224, 114, 54, '#ff9940', 0.29);
  });
  vignette();
}
function shape(color, ...pts) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fill();
}
// A long-wheelbase saloon. The lamp, tyres, chrome strips and reflections move
// with the body on the same pixel grid as the passing traffic outside Ma's.
function motor(x, y, van = false) {
  c.save();
  c.translate(Math.round(x), y);
  const trim = '#130e24',
    tire = '#0a0a1d',
    body = van ? '#b96132' : '#242357',
    creamPaint = van ? '#f7b947' : '#e9e1db';
  oval(72, 49, 78, 6, '#0b091ebe');
  shape(trim, 0, 19, 8, 16, 31, 14, 50, -6, 88, -6, 110, 13, 141, 17, 147, 22, 147, 43, 0, 43);
  shape(body, 2, 21, 8, 18, 32, 16, 51, -4, 88, -4, 109, 15, 140, 19, 145, 22, 145, 40, 2, 40);
  shape('#3a3d6d', 36, 15, 52, -2, 85, -2, 102, 14);
  shape('#171932', 39, 14, 52, -1, 67, -1, 67, 14);
  shape('#94603d', 71, 0, 86, 0, 102, 14, 71, 14);
  if (!van) {
    rect(61, -8, 19, 3, trim);
    rect(63, -11, 15, 4, trim);
    rect(64, -10, 6, 3, '#be3858');
    rect(71, -10, 6, 3, '#6059b9');
    rect(65, -10, 3, 1, '#ffa977');
    let chief = pic('face-chief');
    if (chief) c.drawImage(chief, 73, -3, 19, 20);
    rect(70, -4, 22, 2, body);
    shape('#c9dbff47', 55, 0, 60, 0, 50, 14, 45, 14);
    shape('#ffe2a329', 85, 0, 88, 0, 100, 14, 94, 14);
  } else {
    rect(0, -19, 76, 57, trim);
    rect(2, -16, 72, 54, body);
    rect(3, -15, 70, 34, '#d78b34');
    rect(3, -15, 70, 2, '#f4c967');
    rect(9, -10, 57, 24, '#bf652b');
    rect(10, -9, 55, 22, '#d57f32');
    for (let i = 0; i < 7; i++) rect(12 + i * 8, -8, 2, 20, '#ca732f');
    rect(10, 0, 54, 2, '#a74124');
    rect(12, 2, 52, 1, '#f0ad4f');
  }
  shape(creamPaint, 3, 21, 12, 18, 109, 15, 141, 20, 144, 23, 144, 32, 3, 33);
  rect(2, 17, 106, 1, van ? '#ffdd8f' : '#b4cefe');
  rect(82, 34, 54, 1, '#807e9b');
  for (let z of [35, 68, 105]) rect(z, 18, 1, 22, van ? '#a95e30' : '#7b7190');
  for (let z of [40, 73]) rect(z, 20, 6, 2, '#595871');
  rect(0, 39, 147, 2, '#79658a');
  rect(0, 39, 145, 1, '#eee5d6');
  if (!van) {
    oval(86, 27, 6, 6, '#575779');
    oval(86, 27, 5, 5, '#dab575');
    oval(86, 27, 3, 4, '#fbe5ae');
    rect(85, 24, 2, 4, '#a17541');
  }
  for (let z of [24, 119]) {
    oval(z, 41, 13, 12, trim);
    oval(z, 42, 10, 10, tire);
    oval(z, 42, 7, 7, '#545276');
    oval(z, 42, 5, 5, '#a4abc4');
    oval(z, 43, 4, 3, '#494468');
    rect(z - 3, 38, 4, 1, cream);
  }
  rect(-2, 36, 11, 4, '#74698c');
  rect(136, 36, 12, 4, '#74698c');
  rect(136, 36, 11, 1, cream);
  rect(1, 21, 3, 8, '#fa3445');
  rect(142, 23, 5, 6, '#ffeda2');
  worldGlow(3, 25, 22, '#ec2952', 0.58);
  worldGlow(145, 26, 24, '#ffe786', 0.42);
  c.restore();
}
function perchGate(key) {
  const pulling = key === 't24',
    t = pulling ? (q().effect === 'car' ? progress : 1) : 0;
  const x = 15 + Math.round(330 * t * t);
  stage(() => {
    cut('nest_01_c', 0, 10, 320, 147, 0, 0, 320, 114);
    rect(0, 0, 320, 116, '#14153669');
    cut('thursday_3_street', 127, 248, 320, 68, 0, 112, 320, 68);
    rect(0, 112, 320, 68, '#0a0a2896');
    for (let i = 0; i < 7; i++) sheet('prop_tannery_lane_chainlink_section', i * 49, 67, 50, 49);
    sheet('prop_tannery_lane_streetlamp', 299, 22, 28, 96);
    sheet('neon_hotel', 15, 10);
    worldGlow(29, 48, 26, '#ff3478', 0.46);
    worldGlow(317, 30, 70, '#ffc16c', 0.49);
    crow(211, 137, false, -1, true);
    barnOwl(260, 135, -1, false, true);
    if (x < 320) {
      waterLight(x + 16, 141, 37, '#ec3040');
      waterLight(x + 143, 140, 36, '#ffefa7');
      motor(x, 91);
      if (!pulling) {
        const lift = q().effect === 'light' ? Math.sin(progress * Math.PI) * 19 : 0;
        shape('#ffebae36', x + 94, 99, 230, 95 - lift, 234, 135 - lift);
        worldGlow(208, 115 - lift, 48, '#ffe29a', 0.51);
      }
    }
  });
  rect(919, 243, 248, 100, '#1b102a');
  rect(925, 249, 236, 88, cream);
  txt('STERLING-HOLT', 1044, 275, 27, '#b43248', 'center', sans, 'bold', 222);
  txt('6 AM  FRIDAY', 1044, 312, 23, ink, 'center', 'monospace', 'bold');
  vignette();
}
function yardVan() {
  stage(() => {
    sheet('works_yard');
    sheet('drums', 268, 95);
    sheet('pallets', 39, 100);
    motor(4, 78, true);
    worldGlow(105, 64, 98, '#ffb848', 0.24);
    let weight = q()?.effect === 'carry' ? Math.round(42 * progress) : 0;
    crow(171 - weight, 143, false, 1);
    walkSprite('dee_idle', 255 - weight, 143, -1);
    rect(181 - weight, 118, 64, 23, nightInk);
    for (let x = 183; x < 244; x += 6) {
      rect(x - weight, 119, 4, 20, '#736f92');
      rect(x - weight, 120, 1, 17, '#c1c3ce');
    }
    rect(181 - weight, 119, 64, 2, '#c7c2d3');
    rect(181 - weight, 137, 64, 2, '#787da0');
  });
  labelEdge('HALVORSEN & DAUGHTERS', 370, 67, 608, '#eeb091', 63, 38);
  vignette(0.6);
}
function sceneBoard(k) {
  if (oldScenes[k]) return fullBleed(oldScenes[k]);
  if (k in blockViews) return outside(k);
  if (k === 't05' || k === 'f06') return lintTrap();
  if (k === 'f13' || k === 'u04') return printClub(k === 'u04');
  if (k === 't14' || k === 't18') {
    stage(() => {
      artHome(k === 't18');
      crow(k === 't18' ? 75 : 185, k === 't18' ? 121 : 142, false, k === 't18' ? 1 : -1);
    });
    return vignette();
  }
  if (k === 't23' || k === 't24') return perchGate(k);
  if (['t09', 't12', 'u14', 'u17', 'f05', 's11'].includes(k)) {
    stage(() => {
      const background = board(k);
      if (!background) return;
      c.drawImage(background, 0, 0, 320, 180);
      // She stands just behind the letterbox, clear of the envelope and the coins.
      cut('ma_idle', 48 * (Math.floor(now * 2) % 3), 0, 48, 48, 181, 40, 74, 74);
      c.drawImage(background, 0, 190, 640, 170, 0, 95, 320, 85);
      if (k === 's11') rect(0, 0, 320, 180, '#12082266');
      worldGlow(208, 70, 66, '#ffac5e', 0.26);
    });
    return vignette();
  }
  if (k === 's02') return yardVan();
  // Keep fine print, pencil lettering, paired skylines and the reflected portraits
  // at the resolution supplied for the new edition.
  if (
    [
      't06',
      't08',
      't10',
      't13',
      't15',
      't16',
      't19',
      't20',
      'f14',
      'f15',
      's23',
      's33',
      'u03',
      'u11',
      'u15',
      'u19',
      'u20',
      'u21',
      'u22',
      'u25',
    ].includes(k)
  )
    return art(k);
  boardShot(k);
  vignette(0.56);
}
function printClub(morning) {
  stage(() => {
    sheet(morning ? 'union_morning' : 'union_evening', -46, 0);
    for (let j = 0; j < 6; j++) {
      const a = (morning ? now * 1.7 : 0) + (j * Math.PI) / 3;
      line(43, 65, Math.round(43 + Math.cos(a) * 13), Math.round(65 + Math.sin(a) * 13), '#dbab73', 1.5);
    }
    walkSprite('kit_idle', 100, 116, 1);
    walkSprite('len_idle', 220, 105, -1);
    crow(165, 134, false, -1);
    motes(53, 26, 230, 80, 26, '#ffebb967', now);
  });
  vignette();
}
