function shiftIndex(delta) {
  if (!menu) return;
  const w = menu,
    n = w.options?.length || w.roll?.length;
  if (!n) return;
  w.index = (w.index + delta + n) % n;
  w.then = false;
  fx("tick");
}
function activate(index = menu?.index) {
  if (!menu) return;
  const w = menu;
  if (w.kind === "signal") return answerSignal(w);
  if (w.options) {
    let row = w.options[index];
    if (!row || row[2]) return;
    if (w.kind !== "encounter") close();
    fx("tick");
    row[1]();
    return;
  }
  if (
    w.kind === "moment" &&
    w.scene === "develop" &&
    !w.finished &&
    elapsedScene() < 2.35 &&
    !prefs.flashSafe
  ) {
    w.finished = true;
    return;
  }
  if (w.kind === "lens") return magnify();
  if (w.kind === "desk") {
    w.index = index;
    return choosePrint();
  }
  if (w.kind === "cover") return publish();
  if (w.kind === "album") {
    if (w.pick) {
      close();
      return w.pick(w.roll[index]);
    }
    return shiftIndex(1);
  }
  back();
}
function follow() {
  if (!focus || p.hidden || flight || go || menu || aim) return;
  navigateTo(focus, false);
}
function press(k) {
  if (menu) {
    if (menu.kind === "signal") {
      if (["enter", "e", " "].includes(k)) return answerSignal(menu);
      return;
    }
    if (bellCardVisible(menu) && k === "t") return turnCard(menu);
    if (menu.kind === "dissolve" && k === "t") {
      menu.since = t;
      return;
    }
    if (menu.kind === "title" && k === "m") return recordPlayer(title);
    const f = menu.kind === "encounter",
      grid = menu.kind === "desk";
    if (
      menu.kind === "lens" &&
      ["arrowup", "arrowdown", "arrowleft", "arrowright", "a", "s", "w", "d"].includes(k)
    )
      return;
    if (
      menu.kind === "album" &&
      !menu.pick &&
      (k === "z" || (menu.full && ["escape", "enter", "e", " "].includes(k)))
    ) {
      menu.full = !menu.full;
      return;
    }
    if (k === "g" && menu.kind === "album") return offerPrint(menu);
    if (k === "p" && menu.kind === "album" && !menu.pick) return downloadPortrait();
    if (k === "t" && menu.kind === "album" && menu.roll[menu.index].then) {
      menu.then = !menu.then;
      return;
    }
    if (k === "p" && menu.kind === "desk") return finishDesk();
    if (k === "p" && menu.kind === "bedroom") return activate(0);
    if (menu.kind === "moment" && k === "escape") return activate();
    if (k === "escape" && menu.kind === "title") return;
    if (k === "escape" || (k === "tab" && menu.kind === "journal")) back();
    else if (k === "p" && menu.kind === "spread") downloadIssue();
    else if (["e", "enter", " "].includes(k)) activate();
    else if (["arrowright", "d", "tab"].includes(k)) shiftIndex(1);
    else if (["arrowleft", "a"].includes(k)) shiftIndex(-1);
    else if (["arrowup", "w"].includes(k)) shiftIndex(grid ? -4 : f ? -3 : -1);
    else if (["arrowdown", "s"].includes(k)) shiftIndex(grid ? 4 : f ? 3 : 1);
    else if (+k >= 1 && +k <= 9 && menu.options) activate(+k - 1);
    return;
  }
  if (!p || go) return;
  if (aim) {
    if (aim.match) {
      if ([" ", "enter", "e"].includes(k) && aim.locked) finishMatch();
      else if (k === "t") steady();
      return;
    }
    if (["escape", "p"].includes(k)) {
      aim = null;
      keys.clear();
    } else if ([" ", "enter", "e"].includes(k)) {
      shoot();
      keys.clear();
    } else if (k === "z") cycleZoom();
    else if (k === "f") aim.flash = !aim.flash;
    else if (k === "tab") cycleSubject();
    return;
  }
  if (k === "i") return album();
  if (k === "x") return follow();
  if (k === "escape") return pause();
  if (k === "tab" || k === "j") return journal();
  if (k === "v") {
    cleanView = !cleanView;
    return;
  }
  if (k === "g") {
    prefs.trail = !prefs.trail;
    write(prefKey, prefs);
    return;
  }
  if (k === "e" || k === "enter") return interact();
  if (k === "f3") {
    debug = !debug;
    return;
  }
  if (p.hidden || flight) return;
  if (k === "p") raiseCamera();
  if (k === "c" || k === "control") {
    p.sneak = !p.sneak;
  }
  if (k === " ") {
    const v = motion();
    jump(v.x || v.y ? v : p.face);
  }
  if (k === "l") {
    p.torch = !p.torch;
    fx("click");
  }
  if (k === "q" || k === "f") distract(k === "q");
  if (k === "r") {
    if (!p.snacks || p.nerve >= 100)
      return message(!p.snacks ? "Out of rice cakes" : "Nerve is full");
    p.snacks--;
    heal(TUNE("nerve.gain.snack"));
    message("Rice cake • Nerve restored");
  }
}
function cursor(e) {
  const a = canvas.getBoundingClientRect();
  mouse = point(((e.clientX - a.left) * 320) / a.width, ((e.clientY - a.top) * 180) / a.height);
  return buttons.find(
    (b) => mouse.x >= b.x && mouse.y >= b.y && mouse.x < b.x + b.w && mouse.y < b.y + b.h
  );
}
function bind() {
  addEventListener("keydown", (e) => {
    if (e.metaKey || (e.ctrlKey && e.key !== "Control")) return;
    const k = e.key.toLowerCase();
    if (
      ["tab", " ", "arrowup", "arrowdown", "arrowleft", "arrowright", "alt", "f3"].includes(k)
    )
      e.preventDefault();
    if (e.repeat) return;
    startSound();
    keys.add(k);
    press(k);
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => {
    keys.clear();
    if (!menu && p && !go && !aim) pause();
  });
  addEventListener("pagehide", () => {
    if (p && !go && !menu) save();
  });
  document.addEventListener("visibilitychange", () => {
    if (!sound.ctx) return;
    if (document.hidden) sound.ctx.suspend().catch(() => {});
    else sound.ctx.resume().catch(() => {});
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointermove", (e) => {
    const b = cursor(e);
    if (menu?.kind === "lens") locate(mouse.x, mouse.y);
    if (menu && b?.i != null && menu.index !== b.i && e.pointerType !== "touch")
      menu.index = b.i;
    canvas.style.cursor = b ? "pointer" : aim ? "crosshair" : "default";
  });
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (aim) cycleZoom(Math.sign(e.deltaY));
      else if (menu?.roll && menu.kind !== "contact") shiftIndex(Math.sign(e.deltaY));
    },
    { passive: true }
  );
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startSound();
    const b = cursor(e);
    if (e.button === 2) {
      if (menu) back();
      else press("p");
      return;
    }
    if (b) {
      buttons = [];
      b.fn();
      return;
    }
    if (menu) {
      if (["help", "card", "credits", "letter"].includes(menu.kind)) back();
      return;
    }
    if (go) return;
    if (aim) {
      shoot();
      return;
    }
    const to = point((mouse.x + cam.x - 8) / 16, (mouse.y + cam.y - 10) / 16);
    if (p.hidden || dist(to, p) < 0.65) {
      interact();
      return;
    }
    const o = interactive().find(
      (a) =>
        dist(a, to) < 0.95 ||
        ("story,npc".includes(a.kind) &&
          Math.abs(a.x - to.x) < 0.75 &&
          a.y - to.y > 0 &&
          a.y - to.y < 2.2)
    );
    if (o && dist(p, o) < cfg.reach) return interact(o);
    const subject = candidates().find((a) => dist(a, to) < 1.4);
    if (subject && !o) return raiseCamera(subject);
    navigateTo(o || round(to), !!o);
  });
}
function resize() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  // Keep an artwork pixel on whole physical pixels, including on Retina
  // displays and at browser zoom levels with a fractional device scale.
  const density = window.devicePixelRatio || 1;
  const scale = k * density < 2 ? k : Math.floor(k * density + 1e-7) / density;
  canvas.style.width = W * scale + "px";
  canvas.style.height = H * scale + "px";
}
let prev;
function frame(now) {
  const elapsed = prev == null ? 0 : Math.min(0.09, (now - prev) / 1000);
  prev = now;
  let left = elapsed;
  while (left > 0) {
    let step = Math.min(1 / 60, left);
    update(step);
    left -= step;
  }
  render();
  requestAnimationFrame(frame);
}
async function boot() {
  resize();
  addEventListener("resize", resize);
  await Promise.all(
    Object.entries(DB.png).map(async ([name, src]) => {
      const im = new Image();
      im.src = src;
      await im.decode();
      images[name] = im;
    })
  );
  ctx.imageSmoothingEnabled = false;
  prepareChapterArt();
  document.querySelector("#loading").hidden = true;
  if (fridaySample) fridayPreview();
  else title();
  bind();
  requestAnimationFrame(frame);
}
boot().catch((e) => {
  document.querySelector("#loading").textContent = "Could not open the game. " + e.message;
  console.error(e);
});
