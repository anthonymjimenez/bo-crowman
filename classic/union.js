// The paper can pay for itself, but the space along the bottom only fits one name.
const paperCost = 24;
const needsOrder = () => p.day === 3 && booked() && p.stage === "firstCopy";
function rentNotice() {
  sound.scene = null;
  say("op.02.tab op.02.tab2 op.02.ma think.mastrap", () =>
    notice(
      "Rent notice",
      ["The Nest • Rookery Row", "80 Marks → 120 Marks", "Due Sunday • Six o'clock"],
      () =>
        say("op.02.bo op.02.eat op.02.till", () => {
          sixTen(() =>
            reply("op.02", "op.02.till2", () =>
              say("bell.offer bell.no bell.agree bell.pause bell.rate bell.ma bell.card", () =>
                reply("op.03", "op.03.face", () =>
                  say(
                    "op.03.plan op.03.plan2 op.zine op.round pitch.risk pitch.money op.03.go op.03.go2",
                    () => done("west", "West • Meet Mags at the Perch")
                  )
                )
              )
            )
          );
        })
    )
  );
}
function hillCall() {
  if (flag("call")) return message("Hill Road • Pack at the bed");
  signal("phone", () =>
    say(
      "think.clicks " +
        (flag("longWait") ? "clk.wait " : "clk.10 ") +
        (p.biscuit === 0 ? "half.phone" : "clk.11") +
        " call.date call.ask call.deflect " +
        (p.marks >= 120 ? "call.enough" : flag("cardTurned") ? "call.gap" : "call.first") +
        " call.rate call.rem call.bad call.good call.market",
      () =>
        reply("call", "call.want", () =>
          say("call.extra", () => {
            p.flags.call = true;
            done(null, "Pack by the bed • Hill Road");
          })
        )
    )
  );
}
function clockTea(next) {
  sceneMusic("tower");
  const len = p.choices.includes("union.c1")
    ? "tower.promise tower.promags "
    : p.choices.includes("union.c3")
      ? "tower.pass tower.laugh "
      : "";
  const plan = p.choices.includes("call.c2")
    ? "tower.c2 "
    : p.choices.includes("call.c3")
      ? "tower.c3 "
      : "";
  const bell = () =>
    reply("face", "face.ask", () =>
      say(
        "face.bite face.own face.bo face.past face.silence face.back face.question face.poultry face.book",
        next
      )
    );
  say("ash.m1 ash.b1 ash.m2 " + plan + len, () => {
    if (!flag("proofRead")) return bell();
    say("desk.proof desk.reply", () =>
      reply("desk", "desk.ask", () => say("desk.reason desk.learn", bell))
    );
  });
}
function unionGoal() {
  const go = (id, text) => ({ ...marker("ur." + id), text });
  if (needsOrder()) return go("len", "Take the first copy to Len");
  if (p.day === 3 && !booked())
    return !flag("pressSlot")
      ? go("kit", "Find Kit by the press")
      : go("press", "Lay out Issue Two");
  if (!flag("union")) {
    if (!flag("metKit")) return go("kit", "Kit • By the press");
    if (!flag("metLen")) return go("len", "Len • Far end of the room");
    return go("board", "Pin one print on the club wall");
  }
  return go(
    "exit",
    p.day === 3 ? "Rookery Row • Take the paper to Ma's" : "Door on the left • Rookery Row"
  );
}
function unionAction(id) {
  if (id === "ur.rack")
    return flag("afterSix") ? afterSixPage("issue", () => {}) : say("union.rack");
  if (id === "ur.dues") return say("union.ledger");
  if (id === "ur.board") {
    if (p.day === 3 && seen("frame12"))
      return say(clubHasTwelve() ? "union.pinned" : "union.sunday");
    if (p.clubPrint)
      return still(photo(p.clubPrint).pic, caption[p.clubPrint] + " • Club orders", () => {});
    if (!flag("metKit") || !flag("metLen")) return message(unionGoal().text);
    return say("union.show", () =>
      album(
        p.issues[0].page.map(photo),
        () => {},
        (a) => {
          fx("pin_print");
          p.clubPrint = a.id;
          p.flags.union = true;
          done();
          say("union.proof union.wall", () => message("West • Ask Pip about the van"));
        }
      )
    );
  }
  if (id === "ur.press") {
    if (p.day === 3 && !booked()) {
      if (!flag("pressSlot")) return message("Talk to Kit first");
      return desk();
    }
    return archive();
  }
  if (id === "ur.len") {
    if (needsOrder()) return firstOrder();
    if (p.day === 3)
      return p.order != null ? orderStub(() => {}) : say(booked() ? "union.stock" : "union.wait");
    if (p.day === 2) return say("union.satlen");
    if (flag("metLen"))
      return say(flag("union") ? "union.book" : flag("metKit") ? "union.remind" : "union.out");
    return say(
      "union.len union.ask union.sell union.editor union.defend union.book union.favour club.dad",
      () =>
        reply("union", "union.choice", () =>
          say("union.end", () => {
            p.flags.metLen = true;
            done(null, flag("metKit") ? "Club wall • Just by the map" : "Kit • By the press");
          })
        )
    );
  }
  if (id === "ur.kit") {
    if (p.day === 3) {
      if (needsOrder()) return say("union.printed");
      if (booked()) return say("union.reprint");
      if (flag("pressSlot")) return say("union.pending");
      const quote = () =>
        say("union.night union.ad union.printer", () => {
          p.flags.pressSlot = true;
          done(null, "Big table • Lay out Issue Two");
        });
      return say("union.pin union.sunday", () => printSix(quote));
    }
    if (p.day === 2) return say("union.sat");
    if (flag("metKit"))
      return say(flag("union") ? "union.extra" : flag("metLen") ? "union.show" : "union.need");
    return say(
      "union.kit union.bo union.recv union.bet union.pint union.hello union.how union.how2 club.sundays club.job club.money union.first club.cost",
      () => {
        p.flags.metKit = true;
        done(null, flag("metLen") ? "Pin a print on the club wall" : "Len • Ask what he thinks");
      }
    );
  }
}
function printSix(next) {
  const promised = p.choices.find((k) => k.startsWith("desk.c"));
  const ask = { "desk.c1": "six.ally", "desk.c2": "six.coin", "desk.c3": "six.blunt" }[promised];
  say("six.drying six.copy", () =>
    afterSixPage("issue", () =>
      say(
        "six.return six.laugh six.next six.me six.told six.truth six.pencil six.hand" +
          (ask ? " " + ask + " six.yes" : ""),
        () => {
          p.flags.afterSix = true;
          next();
        }
      )
    )
  );
}
// Gross club receipts, paper and the credit offered by Bell stay on the saved issue.
// Older issues lack these fields and keep their original take.
function proofWithStrip(issue, ad) {
  const sponsor = ad ? issue.paper : 0;
  return { ...issue, ad, sponsor, earnings: issue.earnings + sponsor };
}
function offerStrip(issue, previous) {
  const options = [false, true].map((ad) => [
    script(ad ? "ad.bell" : "ad.free"),
    () => {
      if (booked()) return;
      p.flags.ad = ad;
      p.choices.push(ad ? "ad.bell" : "ad.free");
      commitIssue(proofWithStrip(issue, ad));
    }
  ]);
  show({ kind: "imprint", issue, options, back: () => show(previous) });
}
function drawImprint(w) {
  const issue = proofWithStrip(w.issue, !!w.index),
    total = p.marks + issue.earnings;
  grid();
  printedCover(issue, 12, 5, 112);
  sprite("tape_yellow", 38, 2);
  sheet(133, 6, 177, 150);
  const row = (y, label, amount, color = ink) => {
    textAt(label, 145, y, color);
    textAt(amount, 297, y, color, 0, "right");
  };
  textAt("FINAL PROOF", 145, 12, ink, 1);
  textAt("02", 297, 12, "#813342", 1, "right");
  row(26, "In your pocket", p.marks + " M");
  row(37, "Club sales", "+" + issue.sales);
  row(48, "Paper • 30 copies", "-" + issue.paper, "#902440");
  row(59, "Bell's advert", issue.ad ? "+" + issue.sponsor : "0", issue.ad ? "#145448" : ink);
  block(145, 71, 152, 1, "#9c624a");
  textAt("Rent", 145, 77, ink, 1);
  textAt(total + " / 120 M", 297, 77, ink, 1, "right");
  textAt(
    total === 120
      ? "Rent covered exactly"
      : total > 120
        ? total - 120 + " left after rent"
        : 120 - total + " short • Bakery at 4 am",
    145,
    92,
    total >= 120 ? "#145448" : "#992547"
  );
  option(141, 109, 160, 15, 0, true);
  option(141, 128, 160, 15, 1, true);
  footer("↑ ↓   Compare      Enter   Print      Esc   Cover");
}
function firstRun() {
  say((flag("ad") ? "ad.cash" : "ad.name") + " order.stack zine.2.done union.printed", () =>
    done("firstCopy", "Take the first copy to Len")
  );
}
function firstOrder() {
  const favor = p.choices.includes("union.c1")
    ? "union.sent union.sentbo"
    : p.choices.includes("union.c2")
      ? "union.sold union.soldbo"
      : "union.asklen union.askbo";
  say(
    favor +
      (flag("ad") ? " order.ad" : " order.name") +
      " order.read union.stock order.lamp order.small order.quiet order.frame",
    frameOrder
  );
}
function frameOrder() {
  const options = crops.map(([key], i) => [
    script(key),
    () => {
      say("order.r" + i + " order.cost order.free order.price order.sign", () => {
        p.order = i;
        done("signed");
        finishOrder();
      });
    }
  ]);
  show({ kind: "order", options });
}
function orderStub(next) {
  fx("paper");
  show({ kind: "order", index: p.order, back: next });
}
const clubHasTwelve = () => p.gift === "club" || (!p.gift && flag("buzz"));
function finishOrder() {
  const keep = (where) => {
    p.gift = where;
    fx(where === "club" ? "pin_print" : "paper");
    say(where === "club" ? "gift.club" : "gift.saved", () => {
      p.flags.buzz = true;
      done("sunday", "Ma's Tea • Bring her Issue Two");
    });
  };
  orderStub(() =>
    say("order.write order.club order.wait order.fold", () =>
      optionMenu(
        script("gift.spare"),
        [
          [script("gift.pin"), () => keep("club")],
          [script("gift.take"), () => keep("ma")]
        ],
        null
      )
    )
  );
}
function weddingOffer() {
  const sat = [1, 2, 3].find((i) => p.choices.includes("op.02.c" + i)) || 3;
  say(
    (p.paid
      ? "sun.paid1 sun.bo_paid ma.month "
      : "sun.bo_short " + (p.order != null ? "sun.short2" : "sun.old") + " ma.apron ") +
      (flag("ad") ? "ma.coverad ma.bell " : "ma.covername ma.number ") +
      "ma.sat" +
      sat,
    () =>
      reply("bell", "bell.final", () => {
        p.wedding = [1, 2, 3].find((i) => p.choices.includes("bell.c" + i));
        save();
        afterBell();
      })
  );
}
function afterBell() {
  const spare =
    p.gift === "ma"
      ? " gift.line gift.found gift.place"
      : p.gift === "club"
        ? " gift.clubma gift.time"
        : "";
  say("ma.staples ma.keep ma.hard" + spare, foldPaper);
}
function foldPaper() {
  if (p.gift === "ma") p.flags.framed = true;
  trainSound("far");
  say((p.trainChoice === 1 ? "ma.squeeze " : "ma.saucer ") + "ma.hand ma.pocket", () =>
    playMoment(
      "straighten",
      () => say(p.paid ? "ma.paper" : "ma.short", () => done("pawn", "East • Pawn & Loan")),
      2.2
    )
  );
}
