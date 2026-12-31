if (process.argv.includes("--classic")) return require("./classic-offline.cjs");
// Node 20+ smoke test, using the packaged data and game code with no browser.
const fs = require("node:fs"),
  path = require("node:path");
const file = fs.readFileSync(path.join(__dirname, "../Play Bo Crowman.html"), "utf8");
const source = file.split("<script>")[1].split("boot().catch")[0];
const tests = fs.readFileSync(path.join(__dirname, "routes.js"), "utf8");
const noop = () => {};
const noopCtx = new Proxy({}, { get: (t, k) => t[k] || noop });
noopCtx.createLinearGradient = noopCtx.createRadialGradient = () => ({ addColorStop: noop });
const canvas = {
  getContext: () => noopCtx,
  toDataURL: () => "data:image/jpeg;base64," + "x".repeat(201)
};
const store = new Map();
new Function(
  "document",
  "Audio",
  "Image",
  "localStorage",
  source +
    `
 for(let k of Object.keys(DB.png))images[k]={width:48,height:48}
 ` +
    tests +
    `
 console.log(playtest())
 })();`
)({ querySelector: () => canvas, createElement: () => canvas }, class {}, class {}, {
  getItem: (k) => store.get(k) || null,
  setItem: (k, v) => store.set(k, v)
});
