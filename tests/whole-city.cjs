// Run the packaged JS with a virtual clock. No external packages needed.
// Only the test supplies a fake canvas, fake sound device and an in-memory storage.
const fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const page = fs
  .readFileSync(path.join(__dirname, '../Play Bo Crowman v0.7.0.html'), 'utf8')
  .split('<script>')[1]
  .split('</script>')[0];
const context = new Proxy(
  {
    measureText: (s) => ({ width: s.length * 14 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  },
  { get: (t, k) => t[k] || (() => {}) },
);
const storage = new Map(),
  written = [];
const globals = {
  console,
  structuredClone,
  assert,
  document: {
    querySelector: () => ({ getContext: () => context, addEventListener() {}, remove() {} }),
    getElementById: () => ({ remove() {} }),
  },
  Image: class {
    complete = true;
    naturalWidth = 1920;
    width = 1920;
    height = 1080;
    async decode() {}
  },
  Audio: class {
    async play() {}
    pause() {}
  },
  addEventListener() {},
  requestAnimationFrame() {},
  setInterval() {},
  localStorage: {
    getItem(k) {
      return storage.get(k);
    },
    setItem(k, v) {
      storage.set(k, v);
    },
  },
  snap: (key, v) => written.push([key, v]),
};
vm.createContext(globals);
vm.runInContext(page, globals);
vm.runInContext(
  '(' +
    String(function () {
      const snapshots = new Set();
      function capture(key) {
        if (!snapshots.has(key)) {
          snapshots.add(key);
          snap(key, JSON.stringify({ state: g, selection }));
        }
      }
      const visited = new Set();
      for (const path of ['short', 'paid', 'van']) {
        const full = path === 'paid',
          van = path === 'van';
        title();
        press('ok');
        topMenu().i = 1;
        press('ok');
        topMenu().i = full ? 1 : van ? 2 : 0;
        press('ok');
        opts.speed = 2;
        opts.toggle = 1;
        let count = 0,
          stopCounts = {},
          seenPlace = new Set(),
          log = [],
          saw = [],
          loaded = false;
        const tick = () => {
          now += 0.06;
          dt = 0.06;
          advanceTime();
        };
        try {
          while (q()?.type !== 'end' && count++ < 950) {
            let a = q(),
              desc = a?.id || a?.effect || a?.type || g.loc;
            log.push(desc);
            paint();
            if (a?.type === 'talk') {
              visited.add(a.id);
              saw.push(a.id);
            }
            if (!a) capture(g.loc + g.day);
            else if (
              a.type === 'talk' &&
              [
                6,
                14,
                18,
                21,
                24,
                34,
                53,
                67,
                104,
                113,
                135,
                180,
                236,
                244,
                302,
                315,
                323,
                350,
                360,
                370,
                394,
                416,
                'back6',
              ].includes(a.id)
            )
              capture(String(a.id));
            else if (a.type !== 'talk')
              capture(
                (a.type === 'camera' ? a.id : a.type === 'share' ? a.who : a.effect || a.type) + g.day,
              );
            if (!a) {
              let candidates = stops(),
                s = objective();
              if (full) {
                if (g.loc === 'flat' && !f().wall) s = candidates[0];
                else if (g.loc === 'flat' && !f().bus) s = candidates.find((s) => s.x === 863);
                else if (g.loc === 'hotel' && has('room') && !f().dance) s = candidates[0];
                else if (g.loc === 'hotel' && has('room'))
                  s = candidates.find((a) => a.pic && !has(a.pic)) || s;
                else if (g.loc === 'row' && g.day === 1 && f().kit) {
                  if (!seenPlace.has('from album')) {
                    seenPlace.add('from album');
                    press('album');
                    press('give');
                    assert.equal(topMenu().type, 'neighbors');
                    capture('give');
                    topMenu().i = readers(photo(topMenu().uid)).findIndex((v) => v.who === 'Len');
                    press('ok');
                    while (target) tick();
                    continue;
                  }
                  s = candidates.find((a) => a.name.includes('Show') && !seenPlace.has(a.name)) || s;
                } else if (g.loc === 'mill' && !has('hooks')) s = candidates.find((a) => a.pic === 'hooks');
                else if (g.loc === 'paint' && !has('mural')) s = candidates.find((a) => a.pic === 'mural');
                else if (g.loc === 'row' && g.day === 2 && f().works && !f().night)
                  s = candidates.find((a) => a.name.includes('Dee') && !seenPlace.has(a.name)) || s;
              }
              assert(s, 'no destination at ' + g.loc);
              seenPlace.add(s.name);
              log.push(s.name);
              const k = g.day + g.loc + s.name;
              stopCounts[k] = (stopCounts[k] || 0) + 1;
              if (stopCounts[k] > 4)
                throw Error('Repeated ' + k + ' at ' + g.x + ' ' + JSON.stringify(g.flags));
              follow(s);
              for (let n = 0; n < 480 && target; n++) tick();
              continue;
            }
            if (a.type === 'camera') {
              press('zoom');
              press('ok');
              continue;
            }
            if (a.type === 'layout') {
              press('auto');
              if (full) {
                selection = 5;
                press('ok');
                let i = candidates(5).findIndex((x) => x.id === 'hooks');
                if (i >= 0) topMenu().i = i;
                press('ok');
              }
              capture('desk' + g.day);
              assert.equal(validate(), '');
              press('k');
              continue;
            }
            if (a.type === 'answer') {
              let s = a.options[0][0];
              selection = 0;
              if (s.startsWith('Stay a') || s.startsWith('Keep looking')) selection = 1;
              if (s.startsWith('Take the other') && !full && !van) selection = 1;
              if (s.startsWith('“A Mark') && !full) selection = 1;
              if (s.startsWith('Pin') && !full) selection = 1;
              if (s.startsWith('Slip')) selection = full ? 1 : van ? 2 : 0;
              if (s.startsWith('Hold her') && !full) selection = 1;
              if (s.startsWith('Tell them')) selection = full ? 2 : van ? 1 : 0;
              if (s.startsWith('Click') && !full) selection = 1;
              if (s.startsWith('Put the prints') && full) selection = 1;
              if (s.startsWith('I didn') && !full) selection = 1;
              if (s.startsWith('Hold the light') && !full) selection = 1;
              if (s.startsWith('Stand') && full) selection = 1;
              press('ok');
              continue;
            }
            if (a.type === 'share') {
              assert(printsFor(a).length > 0);
              if (full && a.who === 'Mags') selection = printsFor(a).findIndex((p) => p.id === 'bo');
              if (full && a.who === 'Mrs Pell') selection = printsFor(a).findIndex((p) => p.id === 'water');
              if (full && a.who === 'Tomas') selection = printsFor(a).findIndex((p) => p.id === 'bat');
              press('ok');
              continue;
            }
            if (a.type === 'hold' || a.type === 'still') {
              if (a.type === 'hold') press('ok');
              for (let n = 0; n < 180 && a === q() && a.time && progress < 1; n++) tick();
              if (a === q()) press('ok');
              continue;
            }
            if (!loaded && a.id === 315) {
              save();
              let state = get(g.slot);
              title();
              enterGame(state);
              assert.equal(q().id, 315);
              loaded = true;
            }
            press('ok');
          }
          assert.equal(q()?.type, 'end');
          capture('end');
          assert(f().done);
          assert.equal(f().paid, full || van);
          assert.equal(g.layout.slice(1, 4).length, 3);
          assert(printed('room'));
          assert(g.shots.at(-1).id === 'mags');
          assert(saw.includes(303) && saw.includes(305) && saw.includes(403));
          assert.equal(saw.includes(373) || saw.includes('seenhooks'), printed('hooks'));
          assert(!saw.includes(414) || printed('water'));
          console.log(
            path,
            count,
            'beats',
            g.shots.length,
            'photos',
            g.sold,
            'sold',
            g.money,
            'in tin',
            f().route,
            g.flags.bell,
          );
        } catch (e) {
          console.error(path, log.slice(-23), q());
          throw e;
        }
      }
      console.log('Tested', visited.size, 'unique spoken lines');
    }) +
    ')()',
  globals,
);
if (process.env.BO_STILLS)
  fs.writeFileSync(process.env.BO_STILLS, JSON.stringify(Object.fromEntries(written)));
