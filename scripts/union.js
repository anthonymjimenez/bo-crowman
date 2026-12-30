// The paper can pay for itself, but the space along the bottom only fits one name.
const bellFee = 15;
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
  say("ash.m1 ash.b1 ash.m2 " + plan + len, () =>
    reply("face", "face.ask", () =>
      say(
        "face.bite face.own face.bo face.past face.silence face.back face.question face.poultry face.book",
        next
      )
    )
  );
}
function unionGoal() {
  const go = (id, text) => ({ ...marker("ur." + id), text });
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
  if (id === "ur.rack") return say("union.rack");
  if (id === "ur.dues") return say("union.ledger");
  if (id === "ur.board") {
    if (p.day === 3 && seen("frame12")) return say("union.sunday");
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
    if (p.day === 3) return say(booked() ? "union.stock" : "union.wait");
    if (p.day === 2) return say("union.satlen");
    if (flag("metLen"))
      return say(flag("union") ? "union.book" : flag("metKit") ? "union.remind" : "union.out");
    return say(
      "union.len union.ask union.sell union.editor union.defend union.book union.favour",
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
      if (booked()) return say("union.reprint");
      if (flag("pressSlot")) return say("union.pending");
      return say("union.pin union.sunday union.night union.ad union.printer", () => {
        p.flags.pressSlot = true;
        done(null, "Big table • Lay out Issue Two");
      });
    }
    if (p.day === 2) return say("union.sat");
    if (flag("metKit"))
      return say(flag("union") ? "union.extra" : flag("metLen") ? "union.show" : "union.need");
    return say(
      "union.kit union.bo union.recv union.bet union.pint union.hello union.how union.how2 union.first",
      () => {
        p.flags.metKit = true;
        done(null, flag("metLen") ? "Pin a print on the club wall" : "Len • Ask what he thinks");
      }
    );
  }
}
function offerStrip(issue, previous) {
  const options = [false, true].map((ad) => [
    script(ad ? "ad.bell" : "ad.free"),
    () => {
      if (booked()) return;
      p.flags.ad = ad;
      p.choices.push(ad ? "ad.bell" : "ad.free");
      commitIssue({ ...issue, ad, earnings: issue.earnings + (ad ? bellFee : 0) });
    }
  ]);
  show({ kind: "imprint", issue, options, back: () => show(previous) });
}
function drawImprint(w) {
  const ad = !!w.index,
    total = p.marks + w.issue.earnings + (ad ? bellFee : 0);
  grid();
  printedCover({ ...w.issue, ad }, 12, 5, 112);
  sprite("tape_yellow", 38, 2);
  sheet(133, 10, 177, 143);
  textAt("FINAL PROOF", 145, 18, ink, 1);
  textAt("COVER STRIP  •  ISSUE 02", 145, 33, "#813342");
  textAt("Sales", 145, 49, ink);
  textAt("+" + w.issue.earnings, 296, 49, ink, 0, "right");
  textAt("Bell's Weddings", 145, 61, ink);
  textAt(ad ? "+" + bellFee : "0", 296, 61, ink, 0, "right");
  block(145, 73, 152, 1, "#9c624a");
  textAt("Rent", 145, 79, ink, 1);
  textAt(total + " / 120 M", 296, 79, ink, 1, "right");
  textAt(
    total >= 120 ? total - 120 + " left after rent" : 120 - total + " short on Sunday",
    145,
    94,
    total >= 120 ? "#145448" : "#992547"
  );
  option(141, 111, 160, 14, 0, true);
  option(141, 128, 160, 14, 1, true);
  footer("↑ ↓   Compare      Enter   Print      Esc   Cover");
}
function firstRun() {
  const favor = p.choices.includes("union.c1")
    ? "union.sent union.sentbo"
    : p.choices.includes("union.c2")
      ? "union.sold union.soldbo"
      : "union.asklen union.askbo";
  say((flag("ad") ? "ad.cash" : "ad.name") + " zine.2.done buzz.before buzz.thirty", () => {
    fx("paper");
    show({
      kind: "wall",
      issue: lastIssue(),
      heading: "On the order form",
      line: script("buzz.write"),
      back: () =>
        say(
          "buzz.former buzz.kit buzz.sig union.stock " + favor + " buzz.mag buzz.bo union.printed",
          () => {
            p.flags.buzz = true;
            done("sunday", "Ma's Tea • There's a queue");
          }
        )
    });
  });
}
function weddingOffer() {
  const sat = [1, 2, 3].find((i) => p.choices.includes("op.02.c" + i)) || 3;
  say(
    (p.paid ? "sun.paid1 sun.bo_paid ma.month " : "sun.bo_short sun.short2 ma.apron ") +
      (flag("ad") ? "ma.coverad " : "ma.covername ") +
      "ma.staples ma.keep ma.hard ma.sat" +
      sat,
    () =>
      reply("bell", "bell.final", () => {
        p.wedding = [1, 2, 3].find((i) => p.choices.includes("bell.c" + i));
        save();
        foldPaper();
      })
  );
}
function foldPaper() {
  trainSound("far");
  say((p.trainChoice === 1 ? "ma.squeeze " : "ma.saucer ") + "ma.hand ma.pocket", () =>
    playMoment(
      "straighten",
      () => say(p.paid ? "ma.paper" : "ma.short", () => done("pawn", "East • Pawn & Loan")),
      2.2
    )
  );
}
