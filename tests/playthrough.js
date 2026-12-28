// Run inside the test copy only. Exercise actual paths, collisions, menus and saves.
function playtest() {
  const results = [];
  let book;
  function check(test, msg) {
    if (!test)
      throw Error(
        msg +
          " at " +
          JSON.stringify([
            m?.id,
            p?.x,
            p?.y,
            menu?.kind,
            menu?.line,
            focus?.text,
            nearby().map((o) => o.id)
          ])
      );
  }
  function skip() {
    for (let i = 0; i < 12 && menu; i++) {
      render();
      if (menu.kind === "encounter") activate(0);
      else if (menu.kind === "develop" || menu.kind === "card" || menu.kind === "spread") back();
      else if (menu.kind === "talk") activate(0);
      else break;
    }
  }
  function visit(dest) {
    const goal = typeof dest === "string" ? interactive().find((a) => a.id === dest) : dest;
    check(goal, "No marker " + dest);
    for (
      let tries = 0;
      tries < 8 && dist(p, goal) > (typeof dest === "string" ? 1.4 : 0.26);
      tries++
    ) {
      skip();
      navigateTo(goal, false);
      for (let i = 0; i < 60 * 52 && (walk.length || flight); i++) {
        if (menu) break;
        update(1 / 60);
      }
    }
    skip();
    check(dist(p, goal) < 1.7, "Could not reach " + JSON.stringify(goal));
    render();
    if (typeof dest === "string") interact(goal);
  }
  function pass(id, room) {
    visit(id);
    skip();
    check(m.id === room, id + " did not lead to " + room);
    results.push(id);
  }
  function shootAt(x, y, id) {
    visit(point(x, y));
    raiseCamera();
    render();
    check(aim, "No camera");
    if (id && targetInFrame()?.id !== id) {
      press("tab");
      render();
    }
    if (id) check(targetInFrame()?.id === id, "Expected " + id + " got " + targetInFrame()?.id);
    shoot();
    skip();
    render();
  }
  function issue(n) {
    visit("nest.obj.01");
    skip();
    visit("nest.obj.03");
    check(menu?.kind === "desk", "Can't open desk");
    for (let i = 0; i < issueSlots(); i++) {
      render();
      activate();
    }
    render();
    activate();
    skip();
    check(p.issues.length === n, "Issue not published");
    results.push("Issue " + (n - 1) + " paid " + p.issues.at(-1).pay);
  }
  title();
  check(scoreName() === "Marrowgate", "Title music");
  press("m");
  check(menu?.listening, "Title record player");
  back();
  check(menu?.kind === "title", "Back to title");
  newGame();
  skip();
  check(scoreName() === "Marrowgate", "Hotel music");
  press("c");
  check(p.sneak && scoreName() === "Marrowgate", "Unguarded lobby");
  press("c");
  visit(point(18, 17));
  visit(point(15, 12));
  visit(point(15, 8));
  check(p.y < 10, "No hop");
  pass("l.doors", "hotel.ballroom");
  shootAt(24, 21, "hotel.sub.01");
  check(scoreName() === "Marrowgate", "Walking in the ballroom");
  press("c");
  check(scoreName() === "Bojack Crowman", "Sneaking past the dog");
  press("p");
  check(aim && scoreName() === "Marrowgate", "Viewfinder");
  press("p");
  press("escape");
  check(scoreName() === "Marrowgate", "Pause during sneak");
  back();
  check(scoreName() === "Bojack Crowman", "Resume sneaking");
  visit(point(7, 9));
  visit(point(2, 9));
  visit(point(2, 20));
  pass("b.stairs", "hotel.subbasement");
  check(p.sneak && scoreName() === "Marrowgate", "Sneak cue leaked out of the ballroom");
  p.film = 0;
  shootAt(25, 3, hDoor);
  check(seen(hDoor), "Free iron door shot");
  pass("s.shaft", "hotel.upper");
  visit("u.glide");
  for (let i = 0; i < 100; i++) update(1 / 60);
  skip();
  check(m.id === "nest_loft" && p.photos.length === 3 && seen(van), "Missing van frame");
  check(scoreName() === "Marrowgate", "Nest music");
  visit("nest.obj.11");
  check(menu?.listening, "Cannot open record player");
  activate(0);
  check(!prefs.sneakMusic && scoreName() === "Marrowgate", "Sneak music switch");
  const volume = prefs.music;
  activate(1);
  check(!prefs.music, "Needle lifted");
  activate(1);
  check(prefs.music === volume, "Record volume restored");
  activate(0);
  back();
  check(scoreName() === "Marrowgate", "Return to automatic music");
  results.push("Record player");
  issue(1);
  save();
  resume();
  check(p.issues.length === 1 && p.photos[2].src.length > 200, "Continue failed");
  pass("n.door", "rookery_row");
  pass("r.lint", "lint_trap");
  visit("npc.pip");
  render();
  activate(2);
  skip();
  check(p.gear.length === 1, "Gear not bought");
  pass("lt.door", "rookery_row");
  shootAt(21, 8);
  shootAt(9, 8);
  pass("r.east", "tannery_lane");
  visit("npc.tomas");
  skip();
  check(flag("staff"), "Staff not open");
  pass("t.wicket", "tannery.yard");
  check(scoreName() === "Marrowgate", "Walking in the tannery");
  press("c");
  check(scoreName() === "Bojack Crowman", "Sneaking in the tannery");
  pass("y.staff", "tannery.vathall");
  shootAt(5, 21);
  pass("v.stairs_down", "tannery.basement");
  check(scoreName() === "Marrowgate", "Unguarded basement");
  shootAt(13, 20, "tannery.sub.04");
  shootAt(20, 3, tDoor);
  check(flag("shift"), "Shift change");
  shootAt(20, 4, tDoor);
  pass("b.culvert", "tannery.yard");
  pass("y.tow", "tannery_lane");
  pass("t.west", "rookery_row");
  pass("r.nest", "nest_loft");
  issue(2);
  visit("nest.obj.05");
  skip();
  check(p.variant === "neutral", "Wrong variant");
  visit("nest.obj.05");
  skip();
  check(p.finished && menu.kind === "letter", "No ending");
  results.push("Finished");
  book = structuredClone(p);
  const reset = () => {
    title();
    newGame();
    skip();
  };
  reset();
  pass("l.pipe", "hotel.upper");
  pass("u.shaft", "hotel.lobby");
  pass("l.doors", "hotel.ballroom");
  // A noise close to the hotel dog wakes him. A rice cake ends the Standoff.
  p.x = 4;
  p.y = 14;
  distract(true);
  update(1 / 60);
  render();
  check(menu?.kind === "encounter", "Dog didn't wake");
  activate(3);
  activate(0);
  skip();
  check(guards[0].dismissed && p.snacks === 0, "Dog refused snack");
  press("c");
  check(p.sneak && scoreName() === "Marrowgate", "Calmed dog");
  const yard = () => {
    enter("tannery_lane", 6, 9);
    skip();
    p.sneak = true;
  };
  yard();
  visit("t.wicket");
  check(m.id === "tannery_lane", "Unlatched too early");
  pass("t.race", "tannery.yard");
  pass("y.culvert", "tannery.basement");
  pass("b.up", "tannery.vathall");
  pass("v.stairs_up", "tannery.catwalks");
  // Independent routes, from the playable side of the fence.
  yard();
  pass("t.gate", "tannery.yard");
  pass("y.flue", "tannery.catwalks");
  pass("c.stairs", "tannery.vathall");
  pass("v.drain", "tannery.basement");
  yard();
  pass("t.hole", "tannery.yard");
  check(flag("metDee"), "No Dee resolution");
  pass("y.load", "tannery.vathall");
  pass("v.stairs_down", "tannery.basement");
  results.push("All entrances");
  reset();
  enter("tannery.vathall", 11, 11);
  skip();
  let guard = guards[0];
  guard.bearing = 0;
  check(visible(guard), "Line of sight missing");
  noise(p, 4);
  update(1 / 60);
  check(guard.alert >= 35, "No guard reaction");
  startEncounter(guard);
  skip();
  check(guard.grace > 0 && p.nerve > 0, "Talk-only loss");
  enter("tannery.catwalks", 32, 25);
  skip();
  shootAt(32, 25, "tannery.sub.06");
  enter("tannery.vathall", 11, 11);
  skip();
  guard = guards[0];
  startEncounter(guard);
  render();
  activate(2);
  activate(0);
  skip();
  check(guard.grace > 0 && log.at(-1)[2] === "Standoff ended", "Evidence loss");
  results.push("Watch and evidence");
  reset();
  enter("hotel.lobby", 27, 7);
  skip();
  visit("hotel.item.01");
  activate(1);
  check(p.hoard === 2 && p.items["hotel.item.01"] === "take", "Taking a keepsake");
  damage(100);
  check(!p.hoard && !p.items["hotel.item.01"], "Bail did not roll back inventory");
  p.cred = 10;
  p.hoard = 10;
  check(variant() === "neutral", "Tie");
  p.cred++;
  check(variant() === "cred", "Cred");
  p.hoard += 2;
  check(variant() === "hoard", "Hoard");
  results.push("Bail and variants");
  p = book;
  return results;
}
