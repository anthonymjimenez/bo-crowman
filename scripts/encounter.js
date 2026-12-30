// Standoffs are driven by the same rows as the balance sheet.
function response(f, key) {
  if (f.opp.id === "opp.nightwatch" && key === "evidence_win" && m.spot === "ashcombe")
    return script("evidence.hill");
  const row = DB.opponent_lines.find((o) => o.opponent_id === f.opp.id && o.situation === key);
  return (row?.text || "…")
    .replace("[PLACEHOLDER] ", "")
    .replace(/ \(.+\)$/, "")
    .replaceAll("*", "");
}
function startEncounter(guard, success) {
  aim = null;
  walk = [];
  const opp = DB.opponents.find((o) => o.id === guard.opponent);
  const f = {
    kind: "encounter",
    opp,
    guard,
    patience: +opp.patience,
    resolve: +opp.resolve,
    turn: 0,
    traits: opp.traits.split(";").map((key) => DB.standoff_traits.find((a) => a.trait === key)),
    success
  };
  f.portrait = opp.portrait.slice(9, -4);
  f.line = response(f, "opening");
  f.flee = Math.min(
    cfg.standFleeMax,
    cfg.standFleeMin +
      cfg.standFleeBonus * m.connections.filter((a) => dist(a, p) < cfg.standFleeRange).length
  );
  show(f);
  voice(f.portrait, f.line);
}
function endEncounter(f, outcome, special) {
  let won = outcome === "win",
    guard = f.guard;
  event("Standoff ended", [guard.id, outcome]);
  menu = null;
  if (guard.id !== "dee") {
    guard.alert = 0;
    guard.woke = false;
    guard.heard = 0;
    guard.grace = won ? 17 : 5;
    guard.state = won ? "Patrol" : "Lost";
    guard.lost = TUNE("stealth.lost.duration");
    if (won && guard.id === "guard.hoteldog") guard.dismissed = true;
  }
  if (outcome === "flee") {
    message("A narrow escape");
    return;
  }
  if (!won && m.spot !== "hubs" && guard.id !== "dee") bail(true);
  talk(
    guard.id.startsWith("guard.surveyor") ? "surveyor" : f.portrait,
    response(f, special || outcome),
    null,
    won ? 2 : 3,
    () => {
      if (won && guard.id === "guard.hoteldog") meetChief();
      else if (won) f.success?.();
      save();
    }
  );
}
function attempt(f, action, evidence) {
  const rule = DB.standoff_actions.find((o) => o.action === action);
  let accepted = true,
    special = "",
    feedback = "",
    skip = false;
  if (action === "evidence") {
    if (!evidence) {
      const choices = p.photos
        .filter((a, i, arr) => arr.findIndex((b) => a.id === b.id) === i)
        .sort(
          (a, b) =>
            +!!subjects[b.id.replace("_", ".sub.")]?.evidence_tag -
            +!!subjects[a.id.replace("_", ".sub.")]?.evidence_tag
        );
      return optionMenu(
        "Show evidence",
        choices.map((a) => [caption[a.id], () => attempt(f, action, a)]),
        () => show(f)
      );
    }
    accepted =
      !!f.opp.weakness_tags &&
      subjects[evidence.id.replace("_", ".sub.")]?.evidence_tag === f.opp.weakness_tags;
    if (accepted) special = "evidence_win";
    else feedback = script("st.evidence");
  }
  if (action === "offer") {
    if (!evidence) {
      let picks = [];
      if (p.snacks) picks.push(["Rice cake", () => attempt(f, action, { type: "snack" })]);
      if (p.marks >= TUNE("economy.offer_marks_amount"))
        picks.push(["20 Marks", () => attempt(f, action, { type: "marks" })]);
      for (let [id, v] of Object.entries(p.items)) {
        if (
          v === "take" &&
          !p.sold.includes(id) &&
          (id.startsWith("shiny") || items[id].category === "Salvage")
        )
          picks.push([
            items[id].name,
            () => attempt(f, action, { id, type: id.startsWith("shiny") ? "shiny" : "salvage" })
          ]);
      }
      if (!picks.length) {
        f.line = script("st.empty");
        return;
      }
      return optionMenu("Make an offer", picks, () => show(f));
    }
    accepted = f.opp.accepted_offers.split(";").includes(evidence.type);
    if (accepted) {
      if (evidence.type === "snack") p.snacks--;
      else if (evidence.type === "marks") p.marks -= TUNE("economy.offer_marks_amount");
      else p.sold.push(evidence.id);
      if (f.traits.some((a) => a.offer_rule === "resolve_to_zero")) f.resolve = 0;
      special = "offer_accepted";
    } else {
      f.patience -= 10;
      feedback = response(f, "offer_refused");
    }
  }
  if (action === "bluff") {
    accepted = Math.random() * 100 < cfg.bluffMin + p.nerve / 2;
    feedback = accepted ? script("st.bluff") : response(f, "bluff_fail");
  }
  if (action === "distract") {
    if (f.used) return;
    f.used = true;
    skip = true;
    feedback = script("st.distract");
  }
  if (action === "flee") {
    if (Math.random() * 100 < f.flee) return endEncounter(f, "flee");
    accepted = false;
    feedback = script("st.flee");
  }
  let amount = 0;
  if (accepted) {
    amount = Math.round(
      f.traits.reduce((v, a) => v * (Number(a[action + "_mult"]) || 1), +rule.base_resolve_loss)
    );
    f.resolve = Math.max(0, f.resolve - amount);
  } else {
    f.patience = Math.max(0, f.patience - Number(rule.fail_patience_loss));
    if (damage(TUNE("nerve.loss.standoff_round"))) return;
  }
  if (f.resolve <= 0) return endEncounter(f, "win", special);
  const pattern = f.opp.response_pattern.split(";");
  let cost = skip ? "" : pattern[f.turn++ % pattern.length];
  if (cost.startsWith("P")) f.patience -= Number(cost.slice(1));
  if (cost.startsWith("N") && damage(Number(cost.slice(1)))) return;
  if (f.patience <= 0) return endEncounter(f, "lose");
  if (action === "talk") f.talks = (f.talks || 0) + 1;
  const lineID = "stand." + f.opp.id.split(".").at(-1) + "." + ((f.talks - 1) % 6);
  f.line =
    feedback || (action === "talk" && DB.script[lineID] ? script(lineID) : response(f, "hit_talk"));
  f.report = amount ? "Resolve -" + amount : "No effect";
  show(f);
}
