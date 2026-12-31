// Friday's deal, Sunday's single run and the last few Marks.
const clubHasTwelve = () => p.gift === "club";
const readers = ["Ma", "Pip", "Mrs Pell", "Kit", "Len", "Seller", "Tomas", "Dee"];
function unionGoal() {
  const go = (id, text) => ({ ...marker("ur." + id), text });
  if (p.stage === "club") {
    if (!flag("metKit")) return go("kit", "Kit • Bring the rags");
    if (!flag("metLen")) return go("len", "Len • At the far end");
    return go("kit", "Show Kit the hotel prints");
  }
  if (p.stage === "sunday")
    return flag("pressSlot")
      ? go("press", "Choose the last pages • The press")
      : go("kit", "Kit • Show her the two skylines");
  if (p.stage === "sales") return go("len", "Four o'clock • Join the meeting");
  return go(
    "exit",
    p.stage === "rent" ? "Downstairs • Take a copy to Ma's" : "Door on the left • Rookery Row"
  );
}
function unionAction(id) {
  switch (id) {
    case "ur.rack":
      return still("f15", "Side Door • Len's collection", () => {});
    case "ur.dues":
      return say("union.ledger");
    case "ur.board":
      if (clubHasTwelve()) return say("union.pinned");
      if (!flag("union"))
        return still("f14", "Sunday • Four o'clock at the Union Rooms", () => {});
      return album(
        readyPrints(),
        () => {},
        (a) => {
          p.clubPrint = a.id;
          fx("pin_print");
          done(null, "Pinned • " + caption[a.id]);
        }
      );
    case "ur.kit":
      if (!flag("metKit"))
        return wc("207 208 209", () =>
          still("f14", "Rent meeting • Sunday at four", () => {
            p.flags.metKit = true;
            done();
          })
        );
      if (p.stage === "club" && flag("metLen"))
        return wc("218 219 220 klook", () =>
          showTo(
            "Kit",
            (a) =>
              wc("222 223 224 225 227 228 229 230", () => {
                p.flags.union = true;
                p.clubPrint = a.id;
                done("layout", "Home • Make the hotel pages");
              }),
            { hotel: true, required: true, once: true }
          )
        );
      if (p.stage === "sunday" && !flag("pressSlot"))
        return wc("350", () => {
          wc("352 353", () =>
            wc("354 355", () =>
              wc("357 358 359 360 361 362", () => {
                p.flags.pressSlot = true;
                done(null, "Last pages • At the press");
              })
            )
          );
        });
      return visit("Kit", "klook");
    case "ur.len":
      if (!flag("metLen"))
        return wc(212, () =>
          still("f15", "One gap • Ashcombe", () =>
            wc("213 214 215", () => {
              p.flags.metLen = true;
              done(null, unionGoal().text);
            })
          )
        );
      if (p.stage === "sales") return meeting();
      return visit("Len", "lenlook");
    case "ur.press":
      if (booked()) return archive();
      if (p.stage === "sunday" && flag("pressSlot")) return desk();
      return message(unionGoal().text);
  }
}
function publish() {
  const w = menu;
  const issue = {
    n: 1,
    page: w.selection.slice(),
    cover: w.roll[w.index].id,
    paper: 10,
    sales: 0,
    earnings: 0
  };
  optionMenu(
    "Fifty copies • Ten for paper",
    [
      [
        "Run the press",
        () => {
          p.issues.push(issue);
          for (const id of issue.page) photo(id).issue = 1;
          p.stage = "sales";
          save();
          fx("publish");
          playMoment(
            "pages",
            () => spread(issue, () => done(null, "Len • Join the meeting"), true),
            2.2
          );
        }
      ],
      ["Back to the proof", () => show(w)]
    ],
    () => show(w)
  );
}
function recordSales(n) {
  const issue = lastIssue();
  issue.sales += n;
  issue.earnings = issue.sales - issue.paper;
  p.fund = 80 + issue.earnings;
}
function meeting() {
  const guests = ["Pip", "Mrs Pell", "Tomas", "Dee", "Seller", "Len", "Kit"];
  const words = [
    ...(remembers("Len", "frame12") ? ["earlier"] : [372, "clock"]),
    ...(inPrint("hooks") ? [remembers("Mrs Pell", "hooks") ? "seenhooks" : 373, 374] : []),
    inPrint("tannery_01") ? 375 : "shed",
    376,
    377,
    378,
    ...guests
      .filter(soldTo)
      .slice(0, 3)
      .map((who) => "mem" + who)
  ];
  const sell = (charge) => {
    const leads = readers.filter((who) => p.shown[who]?.length);
    const run = Math.min(
      49,
      41 +
        leads.length +
        leads.filter(soldTo).length +
        Number(flag("helped")) +
        Number(clubHasTwelve())
    );
    recordSales(run + Number(charge));
    p.flags.freeCopy = !charge;
    fx("coins");
    done("rent");
    notice(
      "Crowbar Quarterly",
      [
        lastIssue().sales + " copies sold • 1 Mark each",
        "Paper   -10 Marks",
        "From the press   +" + lastIssue().earnings,
        "Rent   " + p.fund + " / 120"
      ],
      () => message("Take Ma her copy • Downstairs")
    );
  };
  const stamp = () =>
    wc("stamp 382 383 385 387", () =>
      decide("Chief", [
        [21, () => wc("tell", () => sell(true))],
        [22, () => sell(false)]
      ])
    );
  const pin = () =>
    decide("One big print", [
      [
        19,
        () => {
          p.gift = "club";
          fx("pin_print");
          say("union.pinned", stamp);
        }
      ],
      [
        20,
        () => {
          p.gift = "ma";
          wc("spareprint", stamp);
        }
      ]
    ]);
  sceneMusic("orders");
  wc(366, () =>
    notice(
      "Raise your letter",
      ["The Nest • Rookery Row", "Old rent    80 Marks", "New rent   120 Marks"],
      () => wc("368 370", () => wc(words, pin))
    )
  );
}
function rentDay() {
  p.stage = "count";
  save();
  const wedding = (choice, ids) =>
    wc(ids, () => {
      p.wedding = choice;
      p.flags.receipt = true;
      done("glass", "Pawn & Loan • Look for Mags");
    });
  const count = (n) => {
    p.paid = p.fund + n >= 120;
    p.arrears = Math.max(0, 120 - p.fund - n);
    sceneMusic("tea");
    wc(
      [
        p.paid ? 392 : 394,
        ...(p.gift === "ma" ? ["momprint"] : []),
        ...(soldTo("Ma") ? ["memMa"] : []),
        396,
        397,
        398,
        400,
        401,
        402,
        403
      ],
      () =>
        sixTen(() =>
          wc(405, () => {
            p.fund += n;
            p.pocket = (p.pocket || 0) - n;
            decide("Bell's Wedding Studio", [
              [24, () => wedding("Yes", "ell")],
              [25, () => wedding("No", "another ell")],
              [26, () => wedding("Call", "food")]
            ]);
          })
        )
    );
  };
  const n = Math.min(p.pocket || 0, 120 - p.fund);
  if (n > 0)
    return optionMenu(
      "Short by " + (120 - p.fund) + " Marks",
      [
        [script("wc.answer.wage").replace("{n}", n), () => count(n)],
        [script(answer(23)), () => count(0)]
      ],
      null
    );
  count(0);
}
function pawnWindow() {
  if (p.stage === "portrait") return lastPortrait();
  if (p.stage !== "glass") {
    p.flags.windowSeen = true;
    return still("pawnClosed", "Pawn & Loan • 40 Marks", () => done());
  }
  const water = inPrint("hotel_08")
    ? "412 " + (remembers("Mrs Pell", "hotel_08") ? "413" : "puddle") + " 414"
    : "noPuddle noPuddle2 noPuddle3";
  const rent = p.paid ? "417 418" : "short later short2 short3";
  const bus = flag("bus") ? "busq busa busb" : "own1 own2 own3";
  say("pawn.pair", () =>
    wc(
      ["read", water, "415 416", rent, bus, "backbus backbus2 backbus3 419 421"].join(" "),
      () => {
        p.stage = "portrait";
        save();
        lastPortrait();
      }
    )
  );
}
function lastPortrait() {
  preparePlates();
  raiseCamera("lastThursday");
}
function mail(back) {
  still("u25", "Thursday • The first letters", () => wc("427 428 429 430 431", back));
}
function closeChapter() {
  wc(424, () =>
    mail(() => {
      p.finished = true;
      p.stage = "end";
      p.flags.camera = false;
      save();
      chapter(
        "Chapter One",
        "Crowman Tries to Cut It",
        "Crowbar Quarterly   •   Number one",
        finale
      );
    })
  );
}
function finale() {
  optionMenu(
    "Crowbar Quarterly",
    [
      ["Read Issue One", () => archive(finale)],
      ["All photographs", () => album(p.photos, finale)],
      ["Letters from readers", () => mail(finale)],
      [
        p.paid ? "Rent paid • " + p.fund + " Marks" : p.arrears + " short • One more week",
        () =>
          notice(
            "Sunday",
            [
              lastIssue().sales + " sold • 10 for paper",
              lastIssue().earnings + " Marks for rent",
              "Tea tin   80 Marks",
              "Rent   " + p.fund + " / 120"
            ],
            finale
          )
      ],
      ["Last March • Replay", () => memoryScene(0, true)],
      ["Title screen", title]
    ],
    title
  );
}
