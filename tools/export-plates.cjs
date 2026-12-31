// Optional export of the procedurally drawn scenery and Thursday poses from v0.6.
// Run python3 build.py --classic first. The normal build uses the checked-in PNGs.
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await b.newPage();
    const file = path.resolve(__dirname, '../Play Bo Crowman v0.6.0.html');
    // Expose a capture function in an isolated copy of the legacy page only.
    function exportPlates() {
      const results = {};
      const draw = (k, w, h, fn) => {
        results[k] = painted(w, h, fn).toDataURL();
      };
      for (const [i, pose] of [0, 2, 1].entries())
        draw('thursday_pose' + i, 320, 180, () => drawCourier(pose));
      for (let name of ['kit_idle', 'len_idle', 'portrait_kit', 'portrait_len'])
        results[name] = images[name].toDataURL();
      p = { day: 1 };
      draw('union_evening', 448, 180, paintUnion);
      p.day = 3;
      draw('union_morning', 448, 180, paintUnion);
      draw('works_yard', 320, 180, () => {
        wash(0, 0, 320, 180, '#995075', '#f5ad88');
        skyline(0, 0, 352, 78);
        wash(0, 106, 320, 74, '#645068', '#29233e');
        stipple(0, 110, 320, 70, 730, ['#140a2952', '#ffcd9a36'], 3);
        factoryWall(-12, 23, 390);
        festoon(5, 0, 226, 32, ink, true);
        glow(67, 28, 111, '#ff8866', 0.54);
        for (let j = 0; j < 25; j++) block(4 + 13 * j, 156, 7, 2, '#fdb96294');
      });
      draw('ballroom_floor', 320, 68, () => {
        bricks(0, 0, 320, 68, true);
        floorInlay(-7, -4, 336, 80);
        floorInlay(6, 5, 308, 62);
        sunburst(160, 30, 29, 24, '#cc83556f');
        mirrorStreak(155, 1, 31, 68, blue);
        stipple(0, 0, 320, 68, 120, ['#3211296f', '#fce2a63e', '#82344267'], 4);
      });
      return results;
    }
    const src = fs
      .readFileSync(file, 'utf8')
      .replace('boot().catch', () => 'window.exportPlates=' + exportPlates.toString() + ';boot().catch');
    await page.route('**/*.html', (a) => a.fulfill({ body: src, contentType: 'text/html' }));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.querySelector('#loading').hidden);
    const results = await page.evaluate(() => window.exportPlates());
    const dest = path.resolve(__dirname, '../art/prints');
    fs.mkdirSync(dest, { recursive: true });
    for (const [k, png] of Object.entries(results))
      fs.writeFileSync(path.join(dest, k + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
