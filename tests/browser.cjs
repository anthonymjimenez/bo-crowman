if (process.argv.includes("--classic")) return require("./classic-browser.cjs");
// Requires Playwright and a local Chrome installation. No app dependencies.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
async function test() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    let errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.stack?.slice(0, 450));
    });
    const file = path.resolve(__dirname, "../Play Bo Crowman.html");
    const url = pathToFileURL(file).href;
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error(msg.text().slice(0, 260));
    });
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => document.querySelector("#loading").hidden);
    for (const k of ["Enter", "Enter", "Enter"]) await page.keyboard.press(k);
    await page.keyboard.down("w");
    await page.waitForTimeout(900);
    await page.keyboard.up("w");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#loading").hidden);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    const y = await page.evaluate(
      () => JSON.parse(localStorage.getItem("bo-crowman.chapter-one.8")).y
    );
    if (y >= 16) throw Error("Real keyboard or save did not work");
    // Simulate a player who had pinned the sneak record in v0.1.1.
    await page.evaluate(() =>
      localStorage.setItem(
        "bo-crowman.prefs.1",
        JSON.stringify({ score: "old", sneakMusic: true, music: 50, effects: 25 })
      )
    );
    // Instrument a second copy only. No test commands are exposed by the distributed file.
    const tests = ["routes.js", "chapter-music.js"]
      .map((file) => fs.readFileSync(path.join(__dirname, file), "utf8"))
      .join("\n");
    const src = fs
      .readFileSync(file, "utf8")
      .replace(
        "boot().catch",
        () =>
          tests +
          "\nwindow.scenes={};window.playtest=collect=>playtest(k=>{if(collect)window.scenes[k]=canvas.toDataURL()});window.testMusic=testMusic;window.openAlbum=()=>{album();render()};boot().catch"
      );
    await page.route("**/*.html", (a) => a.fulfill({ body: src, contentType: "text/html" }));
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#loading").hidden);
    const prefs = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("bo-crowman.prefs.1"))
    );
    if ("score" in prefs || "sneakMusic" in prefs || prefs.effects !== 25)
      throw Error("Old music settings");
    console.log(
      await page.evaluate((collect) => window.playtest(collect), !!process.env.STILLS)
    );
    if (process.env.STILLS) {
      fs.mkdirSync(process.env.STILLS, { recursive: true });
      for (const [n, png] of Object.entries(await page.evaluate(() => window.scenes)))
        fs.writeFileSync(
          path.join(process.env.STILLS, n + ".png"),
          Buffer.from(png.split(",")[1], "base64")
        );
    }
    await page.waitForTimeout(150);
    const download = page.waitForEvent("download", { timeout: 4000 });
    await page.mouse.click(173, 670);
    const png = await download;
    if (!png.suggestedFilename().endsWith(".png") || fs.statSync(await png.path()).size < 1000)
      throw Error("PNG export failed");
    if (process.env.PREVIEW) await png.saveAs(process.env.PREVIEW);
    await page.evaluate(() => window.openAlbum());
    const portrait = page.waitForEvent("download", { timeout: 4000 });
    await page.keyboard.press("p");
    const copy = await portrait,
      data = fs.readFileSync(await copy.path());
    if (
      copy.suggestedFilename() !== "Thursday - Photo by Mags.png" ||
      data.readUInt32BE(16) !== 1280 ||
      data.readUInt32BE(20) !== 720
    )
      throw Error("Bad Thursday PNG");
    if (process.env.PREVIEW)
      await copy.saveAs(path.join(path.dirname(process.env.PREVIEW), "thursday-proof.png"));
    console.log("Both the newspaper and Thursday PNG downloaded");
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#loading").hidden);
    await page.keyboard.press("ArrowDown");
    console.log(await page.evaluate(() => window.testMusic()));
    if (errors.length) throw Error(errors.join("; "));
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
