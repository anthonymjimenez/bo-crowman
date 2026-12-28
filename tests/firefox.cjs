// Launch an isolated local Firefox. The server only serves the test copy to loopback.
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const os = require("node:os"),
  http = require("node:http"),
  path = require("node:path");
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "bo-test-"));
const check = fs.readFileSync(path.join(__dirname, "playthrough.js"), "utf8");
const page = fs.readFileSync(path.join(__dirname, "../Play Bo Crowman.html"), "utf8").replace(
  /boot\(\)\.catch[\s\S]*?(?=\n\}\)\(\);)/,
  () =>
    check +
    `
 boot().then(()=>{
   const report=playtest()
   return fetch("/pass",{method:"POST",body:JSON.stringify(report)})
 }).catch(e=>fetch("/fail",{method:"POST",body:String(e)+" "+e.stack}))
 `
);
let ff;
const timeout = setTimeout(() => finish(false, "Timeout"), 30000);
const server = http.createServer((req, res) => {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(page);
  } else if (req.method === "POST" && ["/pass", "/fail"].includes(req.url)) {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      res.end("received");
      finish(req.url === "/pass", data);
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});
function finish(ok, msg) {
  clearTimeout(timeout);
  console.log(msg);
  process.exitCode = ok ? 0 : 1;
  if (ff) ff.kill();
  server.close();
}
server.listen(0, "127.0.0.1", () => {
  ff = spawn(
    process.env.FIREFOX || "/Applications/Firefox.app/Contents/MacOS/firefox",
    [
      "--no-remote",
      "--headless",
      "--profile",
      folder,
      "http://127.0.0.1:" + server.address().port + "/"
    ],
    { stdio: "ignore" }
  );
  ff.on("error", (e) => finish(false, e.message));
});
