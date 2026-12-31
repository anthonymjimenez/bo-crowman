// Firefox checks on a temporary loopback server. Only the test document is served.
const fs = require('node:fs'),
  { spawn } = require('node:child_process'),
  os = require('node:os'),
  path = require('node:path'),
  http = require('node:http');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bo-print-'));
const page = fs.readFileSync(path.join(__dirname, '../Play Bo Crowman v0.7.0.html'), 'utf8').replace(
  '</script>',
  () => `
(async()=>{
 const result=(ok,what)=>fetch(ok?'/pass':'/fail',{method:'POST',body:what});
 try{
  await cache.get('city/social_320x180').decode();
  for(let i=0;i<4;i++)press('ok');
  opts.speed=2;
  press('follow');
  for(let i=0;i<200&&!q();i++){now+=.05;dt=.05;advanceTime()}
  if(q()?.id!==14)throw Error('Route failed');
  const load=get(1);
  title();enterGame(load);
  if(q().id!==14)throw Error('Reload failed');
  for(let name of ['city/thursday_pose0','city/thursday_pose1','city/thursday_pose2','s04','city/tannery_09','s33','city/hotel_01_mags','u22','city/street_thursday_empty']){
    pic(name);await cache.get(name).decode()
  }
  for(let id of ['bo','vats','bat','room','mags','row'])renderNegative({id,x:.5,y:.5,z:1},false);
  if(!screenCanvas.toDataURL().startsWith('data:image/png;base64,'))throw Error('No print');
  for(let track of records){
    song(track);await channel.record.play()
  }
  await result(true,'Firefox — route, reload, high-resolution photos, PNG and four songs passed.')
 }catch(e){await result(false,String(e)+' '+e.stack)}
})();
</script>`,
);
// Allow audio in the temporary headless profile, which receives no physical keypress.
fs.writeFileSync(
  path.join(folder, 'user.js'),
  'user_pref("media.autoplay.default", 0);\nuser_pref("media.autoplay.blocking_policy", 0);\n',
);
let ff;
const timeout = setTimeout(() => finish(false, 'Timeout'), 30000);
const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
  } else if (req.method === 'POST' && ['/pass', '/fail'].includes(req.url)) {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      res.end('received');
      finish(req.url === '/pass', data);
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
server.listen(0, '127.0.0.1', () => {
  ff = spawn(
    process.env.FIREFOX || '/Applications/Firefox.app/Contents/MacOS/firefox',
    ['--no-remote', '--headless', '--profile', folder, 'http://127.0.0.1:' + server.address().port + '/'],
    { stdio: 'ignore' },
  );
  ff.on('error', (e) => finish(false, e.message));
});
