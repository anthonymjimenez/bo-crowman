function shiftBy(key, cols = 1) {
  return { left: -1, right: 1, up: -cols, down: cols }[key] || 0;
}
function album() {
  let first = areas.findIndex((_, i) => allIn(i).length);
  push('album', { area: Math.max(0, first) });
}
function map() {
  let s = stops();
  if (s.length)
    push('map', {
      i: Math.max(
        0,
        s.findIndex((x) => x.x === objective()?.x),
      ),
    });
}
function beginSlot(n) {
  game = true;
  modal = [];
  g = fresh(n);
  run(arrival(0));
}
function layoutInput(k) {
  let m = topMenu(),
    i = m ? m.i : selection;
  if (k === 'ok') {
    let arr = candidates(i);
    if (arr.length)
      push('pick', {
        slot: i,
        i: Math.max(
          0,
          arr.findIndex((p) => p.uid === g.layout[i]),
        ),
      });
    else note('That picture still needs taking.');
  } else if (k === 'r') {
    g.layout[i] = null;
    save();
  } else if (k === 'auto') {
    fillLayout();
    sound('paper');
    save();
  } else if (k === 'k' && !m) {
    let err = validate();
    if (err) {
      selection = emptySlot();
      return note(err);
    }
    sound('stapler');
    if (g.day === 1) next(hold('Mark the gaps', 'prints', 1));
    else next();
  } else {
    const nxt = loop(i + shiftBy(k), 9);
    if (m) m.i = nxt;
    else selection = nxt;
  }
}
function menuKey(k) {
  let m = topMenu(),
    type = m.type,
    i = m.i,
    delta = shiftBy(k),
    ok = k === 'ok';
  const cycle = (len, d = delta) => (m.i = loop(i + d, Math.max(1, len)));
  if (type === 'title') {
    openMain();
    return;
  }
  if (k === 'back') {
    if (type === 'main') title();
    else if (type === 'keys' && m.capture) m.capture = false;
    else {
      if (type === 'vinyl') song();
      if (type === 'one' && modal.at(-2)?.type === 'album') modal.at(-2).i = m.i;
      pop();
    }
    return;
  }
  switch (type) {
    case 'main':
      cycle(6, shiftBy(k, 3));
      if (!ok) break;
      if (i === 0 || i === 1) {
        let last = recent();
        push('saves', {
          create: i === 1,
          i:
            i === 0
              ? (last?.slot || 1) - 1
              : Math.max(
                  0,
                  [1, 2, 3].findIndex((j) => !get(j)),
                ),
        });
      } else if (i === 2) album();
      else if (i === 3) push('vinyl');
      else if (i === 4) push('options');
      else title();
      break;
    case 'saves': {
      cycle(3);
      let slot = i + 1,
        v = get(slot);
      if (k === 'delete' && v) push('confirm', { why: 'delete', slot, i: 1 });
      if (ok) {
        if (!m.create && v) enterGame(v);
        else if (v) push('confirm', { why: 'replace', slot, i: 1 });
        else beginSlot(slot);
      }
      break;
    }
    case 'confirm':
      cycle(2);
      if (ok) {
        pop();
        if (!i) {
          if (m.why === 'exit') {
            title();
            openMain();
          } else if (m.why === 'delete') {
            put(m.slot, null);
            g = recent() || fresh(1);
          } else beginSlot(m.slot);
        }
      }
      break;
    case 'pause':
      cycle(pauseNames().length);
      if (ok)
        switch (pauseNames()[i]) {
          case 'Back to it':
            pop();
            break;
          case 'Map':
            map();
            break;
          case 'Pictures':
            album();
            break;
          case 'The magazine':
            push(f().bound ? 'reader' : 'desk');
            break;
          case 'Settings':
            push('options');
            break;
          case 'Save and quit':
            push('confirm', { i: 1, why: 'exit' });
            break;
        }
      break;
    case 'list':
      if (ok || k === 'list' || k === 'follow') {
        pop();
        if (k === 'follow' && !q()) follow();
      }
      break;
    case 'map':
      cycle(stops().length);
      if (ok) {
        modal = [];
        if (!q()) follow(stops()[i]);
      }
      break;
    case 'desk':
      layoutInput(k);
      break;
    case 'neighbors':
      cycle(readers(photo(m.uid)).length);
      if (ok) sendPrint(m);
      break;
    case 'album':
    case 'pick':
    case 'one': {
      const pick = type === 'pick',
        arr = pick ? candidates(m.slot) : allIn(m.area);
      cycle(arr.length, shiftBy(k, type === 'one' ? 1 : 3));
      if (k === 'list' && type === 'album') {
        m.area = loop(m.area + 1, 4);
        m.i = 0;
      }
      if (!arr.length) break;
      if (k === 'give' && !pick && readers(arr[i]).length) {
        push('neighbors', { uid: arr[i].uid });
        break;
      }
      if (ok) {
        if (pick) {
          putIn(m.slot, arr[i]);
          pop();
        } else if (type === 'one') pop();
        else push('one', { area: m.area, i, words: true });
      }
      if (type === 'one' && k === 't') m.words = !m.words;
      if (type === 'one' && k === 'save') download(arr[i]);
      break;
    }
    case 'reader':
      cycle(3, ok ? 1 : delta);
      if (k === 'save') download(null, true);
      break;
    case 'options':
      if (k === 'up' || k === 'down') cycle(9);
      else if (i === 8 && ok) push('keys');
      else if (i < 8 && (ok || delta)) {
        let [, name, ...vals] = settings[i];
        opts[name] = loop(opts[name] + (ok ? 1 : delta), vals.length);
        adjust();
      }
      break;
    case 'keys':
      cycle(bindings.length);
      if (k === 'r') {
        opts.keys = {};
        adjust();
      }
      if (ok) m.capture = true;
      break;
    case 'vinyl':
      cycle(4);
      if (ok) song(channel.record && !channel.record.ended && musicName === records[i] ? null : records[i]);
      break;
    case 'credits':
      if (k === 'hide') push('gallery');
      else if (ok) pop();
      break;
    case 'gallery':
      cycle(Object.keys(bank.catalogue).length, ok ? 1 : shiftBy(k, 10));
      if (k === 't') m.clean = !m.clean;
      break;
  }
}
function press(k) {
  if (!k) return;
  if (topMenu()) {
    menuKey(k);
    return;
  }
  let a = q(),
    ok = k === 'ok',
    d = shiftBy(k);
  if (k === 'back') {
    if ((a?.type === 'camera' && !a.required) || (a?.type === 'share' && !a.required)) next();
    else {
      save();
      push('pause');
    }
    return;
  }
  if (!a) {
    if (ok) useSpot();
    if (k === 'photo') raise();
    if (k === 'list') push('list');
    if (k === 'map') map();
    if (k === 'follow') follow();
    if (k === 'album') album();
    if (k === 'hide') hidden = !hidden;
    if (k === 'hop' && now - hop > 0.54) hop = now;
    return;
  }
  switch (a.type) {
    case 'talk':
      if (ok) {
        if (lineTime() < shownText.length) letterTime = -999;
        else next();
      }
      break;
    case 'hold':
      if (ok) {
        pressed = true;
        latch = !!opts.toggle || !!pointer;
      }
      break;
    case 'clicks':
      if (ok) {
        sound('VOX_bo_clicks_01', 0.3);
        if (++clicks === 2) next();
      }
      break;
    case 'day':
    case 'sales':
      if (ok) next();
      break;
    case 'mail':
      if (ok) {
        if (!a.opened) {
          a.opened = true;
          sound('paper');
        } else next();
      }
      break;
    case 'still':
      if (k === 't' && a.effect === 'card') a.turned = !a.turned;
      if (ok && (!a.time || progress >= 1)) next();
      break;
    case 'camera':
      if (ok || k === 'photo') take(a);
      else if (k === 'zoom') {
        aim.z >= 2.29 ? adjustLens(0, 0, -2) : adjustLens(0, 0, 0.32);
        sound('camera_zoom', 0.13);
      } else if (k === 'minus') adjustLens(0, 0, -0.24);
      else if (d) adjustLens(axis('right', 'left') * 0.015, axis('down', 'up') * 0.015);
      break;
    case 'proof': {
      let n = g.shots.filter((p) =>
        g.day === 1 ? area(p) === 0 || p.id === 'bo' : ['march', 'now', 'mural'].includes(p.id),
      ).length;
      selection = loop(selection + shiftBy(k, 3), n);
      if (ok) next();
      break;
    }
    case 'answer':
      selection = loop(selection + d, a.options.length);
      if (ok) commitChoice(a);
      break;
    case 'share':
      selection = loop(selection + d, printsFor(a).length);
      if (ok) choosePrint(a);
      break;
    case 'layout':
      layoutInput(k);
      break;
    case 'read':
      selection = loop(selection + d, 3);
      if (ok) next();
      break;
    case 'end':
      selection = loop(selection + d, 3);
      if (ok) finishAction(selection);
      break;
  }
}
const keymap = {
  arrowleft: 'left',
  arrowright: 'right',
  arrowup: 'up',
  arrowdown: 'down',
  a: 'left',
  d: 'right',
  w: 'up',
  s: 'down',
  e: 'ok',
  enter: 'ok',
  escape: 'back',
  tab: 'list',
  p: 'photo',
  x: 'follow',
  m: 'map',
  c: 'sneak',
  shift: 'run',
  ' ': 'hop',
  z: 'zoom',
  '+': 'zoom',
  '=': 'zoom',
  '-': 'minus',
  t: 't',
  r: 'r',
  k: 'k',
  v: 'hide',
  delete: 'delete',
  backspace: 'back',
  i: 'album',
  b: 'save',
  g: 'give',
};
function resolve(raw) {
  let code = raw.toLowerCase(),
    override = Object.entries(opts.keys).find(([, v]) => v.toLowerCase() === code);
  if (override) return override[0];
  if (code === 'a' && ((q()?.type === 'layout' && !topMenu()) || topMenu()?.type === 'desk')) return 'auto';
  if (code === ' ' && (topMenu() || q())) return 'ok';
  return keymap[code];
}
function axis(p, n) {
  return (keyDown[p] ? 1 : 0) - (keyDown[n] ? 1 : 0);
}
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const m = topMenu();
  if (m?.capture) {
    e.preventDefault();
    if (e.repeat) return;
    m.capture = false;
    if (e.key === 'Escape') return;
    if (['Enter', 'Tab'].includes(e.key)) return note('Enter and Tab stay available in menus.');
    const action = bindings[m.i][1];
    for (const [name, v] of Object.entries(opts.keys))
      if (v.toLowerCase() === e.key.toLowerCase()) delete opts.keys[name];
    opts.keys[action] = e.key;
    adjust();
    return;
  }
  let k = resolve(e.key);
  if (!k && m?.type === 'title') k = 'ok';
  if (!k) return;
  e.preventDefault();
  if (e.repeat) return;
  keyDown[k] = true;
  press(k);
});
addEventListener('keyup', (e) => {
  let k = resolve(e.key);
  delete keyDown[k];
  if (k === 'ok') pressed = false;
});
addEventListener('blur', () => {
  resetInput();
  save();
});
addEventListener('pagehide', () => save());
function point(e) {
  let r = screenCanvas.getBoundingClientRect();
  return { x: ((e.clientX - r.x) * W) / r.width, y: ((e.clientY - r.y) * H) / r.height };
}
function hit(x, y) {
  return buttons.findLast((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}
screenCanvas.addEventListener('pointerdown', (e) => {
  touch = e.pointerType === 'touch';
  const { x, y } = point(e);
  pointer = { x, y };
  const h = hit(x, y);
  if (h) {
    h.fn();
    return;
  }
  if (topMenu()) {
    if (['title', 'list', 'credits'].includes(topMenu().type)) press('ok');
    return;
  }
  if (q()) {
    if (q().type === 'camera') {
      adjustLens(((x - 640) / W) * 0.42, ((y - 360) / H) * 0.42);
      return;
    }
    if (q().type !== 'answer') press('ok');
    return;
  }
  let px = clamp(x + scrollX, 55, (widths[g.loc] || W) - 55),
    s = near(stops(), px);
  if (s && Math.abs(px - s.x) < 104) follow(s);
  else target = { x: px, arrive: false };
});
screenCanvas.addEventListener('pointermove', (e) => {
  const { x, y } = point(e);
  screenCanvas.style.cursor = hit(x, y) ? 'pointer' : 'default';
  if (pointer && q()?.type === 'camera' && !topMenu()) {
    adjustLens((x - pointer.x) / 1800, (y - pointer.y) / 1200);
    pointer = { x, y };
  }
});
addEventListener('pointerup', () => {
  pointer = null;
  pressed = false;
});
let padKeys = {};
function pollController() {
  let pad = navigator.getGamepads?.()?.[0];
  if (!pad && !Object.keys(padKeys).length) return;
  const b = (i) => pad?.buttons[i]?.pressed;
  let k = {
    left: pad?.axes[0] < -0.4 || b(14),
    right: pad?.axes[0] > 0.4 || b(15),
    up: pad?.axes[1] < -0.4 || b(12),
    down: pad?.axes[1] > 0.4 || b(13),
    ok: b(0),
    run: b(1),
    list: b(2),
    photo: b(3),
    sneak: b(4),
    zoom: b(5),
    follow: b(7),
    back: b(9),
  };
  if (q()?.type === 'layout' && !topMenu()) {
    k.k = k.follow;
    k.auto = k.list;
    k.follow = k.list = false;
  }
  if (topMenu() && b(1)) {
    k.back = true;
    k.run = false;
  }
  for (let i in k) {
    if (k[i] && !padKeys[i]) {
      keyDown[i] = true;
      press(i);
    }
    if (!k[i] && padKeys[i]) {
      delete keyDown[i];
      if (i === 'ok') pressed = false;
    }
  }
  padKeys = k;
}
let frame = 0,
  previous = 0;
function paint() {
  buttons = [];
  c.save();
  rect(0, 0, W, H, '#17101d');
  let m = topMenu();
  if (!m) scene();
  else {
    if (['pause', 'list'].includes(m.type)) {
      scene();
      buttons = [];
    }
    menu(m);
  }
  if (PREVIEW && !q() && !m) tag('Friday preview   •   I   Pictures', 193, 46, album, cream, ink, 17);
  if (!PREVIEW && stamp > now && !q() && !m && stored) crop('m21', 1093, 17, 171, 87, 1080, 17, 171, 87);
  if (!stored) tag('Browser storage unavailable • session only', 640, 45, null, cream, ink, 18);
  if (until > now && !m) tag(toast, 640, 91, null, cream, ink, 19);
  if (flash > now && !opts.flashes) fade((flash - now) * 3.3, () => rect(0, 0, W, H, '#fff4d8'));
  c.restore();
}
function tick(ms) {
  dt = clamp((ms - previous) / 1000, 0, 0.067);
  previous = ms;
  let m = topMenu();
  if (!m || !game) now += dt;
  pollController();
  if (game && !topMenu()) advanceTime();
  paint();
  if (++frame % 180 === 0) {
    for (let [k, a] of cache)
      if (
        (now - a.last > 14 || (cache.size > 38 && frame - a.lastFrame > 80)) &&
        cache.size > 15 &&
        !['city/social_320x180', 'm02'].includes(k)
      )
        cache.delete(k);
  }
  requestAnimationFrame(tick);
}
title();
vintage('social_320x180');
pic('m02');
vintage('street_thursday_empty');
cache
  .get('city/social_320x180')
  .decode()
  .then(() => {
    document.querySelector('#load').remove();
    if (PREVIEW) fridayPreview();
    requestAnimationFrame(tick);
  });
