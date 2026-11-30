const test = require("node:test");
const assert = require("node:assert");
const T = require("./timers.js");

const NAMES = {"38-6": {name: "Speldan Clearcut", type: "Camp", map_id: 38, map_type: "Center"},
  "38-9": {name: "Stonemist Castle", type: "Castle", map_id: 38, map_type: "Center"},
  "1099-99": {name: "Bay", type: "Keep", map_id: 1099, map_type: "RedHome"},
  "38-131": {name: "Hill", type: "Spawn", map_id: 38, map_type: "Center"}};
const obj = (id, owner, flipped) => ({id, owner, last_flipped: flipped, type: (NAMES[id] || {}).type});
const match = objs => ({id: "1-1", all_worlds: {red: [1020, 11005], blue: [11012], green: [11011]},
  maps: [{id: 38, type: "Center", objectives: objs.filter(o => o.id.startsWith("38-"))},
    {id: 1099, type: "RedHome", objectives: objs.filter(o => o.id.startsWith("1099-"))}]});
const at = s => Date.parse("2026-11-30T20:00:00Z") + s * 1000;
const iso = s => new Date(at(s)).toISOString().replace(".000", "");

test("team_colour", () => {
  assert.strictEqual(T.teamColour(match([]), 11005), "red");
  assert.strictEqual(T.teamColour(match([]), 11011), "green");
  assert.strictEqual(T.teamColour(match([]), 9), null);
});

test("map_names", () => {
  assert.deepStrictEqual(["Center", "RedHome", "BlueHome", "GreenHome", "Other"].map(T.mapName),
    ["EBG", "Red BL", "Blue BL", "Green BL", "Other"]);
});

test("protected_under_ri", () => {
  const m = match([obj("38-6", "Red", iso(-60)), obj("38-9", "Blue", iso(-400)), obj("1099-99", "Green", iso(-10)),
    obj("38-131", "Green", iso(-5))]);
  const p = T.protectedList(m, NAMES, at(0));
  assert.deepStrictEqual(p.map(x => [x.name, x.owner, x.left]), [["Speldan Clearcut", "Red", 240000], ["Bay", "Green", 290000]]
    .sort((a, b) => a[2] - b[2]), "camps, towers, keeps and castle only, least time left first");
  assert.deepStrictEqual(T.protectedList(m, NAMES, at(0), 38).map(x => x.name), ["Speldan Clearcut"], "this map only");
});

test("flips_between_polls", () => {
  const a = match([obj("38-6", "Red", iso(-600)), obj("38-9", "Blue", iso(-900)), obj("38-131", "Green", iso(-900))]);
  const b = match([obj("38-6", "Green", iso(-20)), obj("38-9", "Blue", iso(-900)), obj("38-131", "Red", iso(-3))]);
  const f = T.flips(a, b, NAMES);
  assert.deepStrictEqual(f, [{id: "38-6", name: "Speldan Clearcut", type: "Camp", map: "EBG", mapId: 38,
    from: "Red", to: "Green", at: at(-20)}]);
  assert.deepStrictEqual(T.flips(b, b, NAMES), []);
});

test("seed_recent_flips_on_first_load", () => {
  const m = match([obj("38-6", "Green", iso(-120)), obj("38-9", "Blue", iso(-3000)), obj("1099-99", "Red", iso(-30))]);
  const s = T.seed(m, NAMES, at(0), 600000);
  assert.deepStrictEqual(s.map(x => [x.name, x.from, x.to]), [["Bay", null, "Red"], ["Speldan Clearcut", null, "Green"]]);
});

test("log_keeps_newest_first_and_caps", () => {
  let log = [];
  for (let i = 0; i < 40; i++) log = T.addToLog(log, [{id: "x" + i, at: i, name: "n"}], 25);
  assert.strictEqual(log.length, 25);
  assert.strictEqual(log[0].id, "x39");
  // The same flip seen twice is listed once.
  log = T.addToLog(log, [{id: "x39", at: 39, name: "n"}], 25);
  assert.strictEqual(log.filter(x => x.id === "x39").length, 1);
});

test("clock", () => {
  assert.strictEqual(T.clock(65000), "1:05");
  assert.strictEqual(T.clock(0), "0:00");
  assert.strictEqual(T.ago(42000), "0:42 ago");
  assert.strictEqual(T.ago(3700000), "61 min ago");
});

test("team_from_account", () => {
  assert.strictEqual(T.teamOf({world: 1005, wvw: {team_id: 11005, rank: 3}}), 11005);
  assert.strictEqual(T.teamOf({world: 1005, wvw: {team_id: 0}}), null, "no team yet");
  assert.strictEqual(T.teamOf({world: 1005}), null, "the old home world is not a team");
});

test("match_key_changes_at_reset", () => {
  assert.notStrictEqual(T.matchKey({id: "1-1", start_time: "2026-11-28T02:00:00Z"}),
    T.matchKey({id: "1-1", start_time: "2026-12-05T02:00:00Z"}));
});
