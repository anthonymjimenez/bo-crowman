// Browser test of the offline release. Needs Playwright with a local Chrome installation.
const { chromium } = require('playwright'),
  { pathToFileURL } = require('node:url');
const path = require('node:path'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
    let errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack?.slice(0, 420));
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const file = path.resolve(__dirname, '../Play Bo Crowman v0.7.0.html');
    const key = (k) => p.keyboard.press(k),
      ready = () => p.waitForSelector('#load', { state: 'detached', timeout: 15000 });
    const test = (fn) => p.evaluate(fn);
    const check = async (why) => {
      try {
        await p.waitForFunction(why, null, { timeout: 6000 });
      } catch (e) {
        console.log('stopped', await test(() => [q(), g.loc, g.x, modal]));
        throw e;
      }
    };
    await p.goto(pathToFileURL(file).href);
    await ready();
    await key('Enter');
    await key('Enter');
    await key('Enter');
    await key('Enter');
    await check(() => game && g.loc === 'row' && !q());
    await key('Tab');
    assert.equal(await test(() => topMenu().type), 'list');
    await key('Tab');
    await key('m');
    assert.equal(await test(() => topMenu().type), 'map');
    await key('Escape');
    await key('x');
    await check(() => q()?.id === 14);
    await key('e');
    if (await test(() => q()?.id === 14)) await key('Enter');
    await p.keyboard.down('e');
    await check(() => q()?.id === 16);
    await p.keyboard.up('e');
    await key('Escape');
    await key('ArrowUp');
    await key('Enter');
    await key('ArrowLeft');
    await key('Enter');
    await check(() => topMenu()?.type === 'main');
    await p.reload();
    await ready();
    for (let i = 0; i < 3; i++) await key('Enter');
    await check(() => q()?.id === 16 && !topMenu());
    await test(() => {
      opts.toggle = 1;
      opts.speed = 2;
      adjust();
    });
    // Advance the actual inputs and clock rather than setting any chapter flags.
    // Yield between groups so the browser can load assets and play real cues.
    for (let group = 0; group < 115; group++) {
      const report = await test(async () => {
        let wait = false;
        for (let n = 0; n < 9 && !wait; n++) {
          let a = q();
          if (a?.type === 'end') break;
          const tickTest = () => {
            now += 0.06;
            dt = 0.06;
            advanceTime();
          };
          if (!a) {
            if (g.day === 1 && f().kit && !g.shown.Len) {
              press('album');
              press('give');
              paint();
              if (topMenu().type !== 'neighbors') throw Error('No album picker');
              const all = readers(photo(topMenu().uid));
              for (let j = 0; j < all.findIndex((r) => r.who === 'Len'); j++) press('down');
              press('ok');
            } else follow();
            for (let i = 0; i < 700 && target; i++) tickTest();
            if (target) throw Error('Unable to reach ' + target.x);
          } else if (a.type === 'talk') press('ok');
          else if (a.type === 'layout') {
            press('auto');
            press('k');
          } else if (a.type === 'hold' || a.type === 'still') {
            if (a.type === 'hold') press('ok');
            for (let i = 0; i < 210 && q() === a && progress < 1 && a.time; i++) tickTest();
            if (a === q()) press('ok');
          } else if (a.type === 'answer') {
            let option = a.options[0][0];
            if (/^Stay a|^Keep looking|^Put the prints/.test(option)) press('down');
            press('ok');
          } else if (a.type === 'camera') {
            await cache.get(negativeKey(aim)).decode();
            press('zoom');
            paint();
            press('ok');
          } else if (a.type === 'share') {
            press('right');
            paint();
            press('ok');
          } else press('ok');
          if (q()?.type === 'day' || q()?.type === 'camera') wait = true;
        }
        paint();
        return {
          cue: q()?.type,
          day: g.day,
          where: g.loc,
          sold: g.sold,
          shots: g.shots.length,
          money: g.money,
          met: Object.keys(g.shown),
        };
      });
      if (report.cue === 'end') {
        console.log('End of chapter', report);
        assert.equal(report.money, 120);
        assert(report.met.includes('Mags'));
        break;
      }
      if (group === 114) throw Error('Did not finish. ' + JSON.stringify(report));
      await p.waitForTimeout(50);
    }
    await key('Enter');
    await key('ArrowRight');
    await key('ArrowRight');
    assert.equal(await test(() => topMenu()?.type), 'reader');
    await test(() =>
      Promise.all(
        g.shots.map((p) => {
          let k = negativeKey(p);
          pic(k);
          return cache.get(k).decode();
        }),
      ),
    );
    const item = p.waitForEvent('download', { timeout: 8000 });
    await key('b');
    const download = await item;
    assert.match(download.suggestedFilename(), /Crowbar Quarterly/);
    assert.equal(await download.failure(), null);
    await key('Escape');
    await key('ArrowDown');
    await key('Enter');
    assert.equal(await test(() => topMenu()?.type), 'credits');
    await key('v');
    await key('ArrowRight');
    assert.equal(await test(() => topMenu()?.type), 'gallery');
    await key('Escape');
    await key('Escape');
    await key('ArrowDown');
    await key('Enter');
    await key('Enter');
    await key('ArrowRight');
    await key('ArrowRight');
    await key('Enter');
    await key('Enter');
    await check(() => topMenu()?.type === 'one');
    await key('t');
    let print = p.waitForEvent('download', { timeout: 8000 });
    await key('b');
    assert.match((await print).suggestedFilename(), /Bo Crowman/);
    await key('Escape');
    await key('Escape');
    await key('ArrowRight');
    await key('Enter');
    for (let i = 0; i < 4; i++) {
      await key('Enter');
      await check(() => channel.record?.readyState >= 2 && !channel.record?.paused);
      await key('ArrowDown');
    }
    const fullSave = await test(() => JSON.stringify(get(1)));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../Try showing a photo v0.7.0.html')).href);
    await ready();
    await check(() => topMenu()?.type === 'neighbors');
    await key('Enter');
    await check(() => q()?.id === 'pe');
    await key('e');
    if (await test(() => q()?.id === 'pe')) await key('e');
    await key('Enter');
    await check(() => q()?.id === 'show.Mrs Pell.water');
    assert.equal(await test(() => photo(q().print).id), 'water');
    await p.goto(pathToFileURL(file).href);
    await ready();
    assert.equal(await test(() => JSON.stringify(get(1))), fullSave);
    assert.deepEqual(errors, []);
    console.log(
      'PASS — keyboard, save, reload, route, prints, magazine, credits, art book, four songs, isolated preview. No network requests.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
