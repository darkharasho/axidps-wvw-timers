// WvW timers: objectives under Righteous Indignation, and a live log of flips, from the public
// GW2 API's match (pure, tested with node). Loaded in a page it sets `wvwTimers`.
(function (root) {
  "use strict";

  const RI_MS = 5 * 60 * 1000;
  const TRACKED = ["Camp", "Tower", "Keep", "Castle"];
  const MAPS = {Center: "EBG", RedHome: "Red BL", BlueHome: "Blue BL", GreenHome: "Green BL"};

  const mapName = type => MAPS[type] || type;

  // Your team's colour in the match, from your account's world (team) id.
  function teamColour(match, world) {
    const all = match && match.all_worlds;
    if (!all) return null;
    for (const c of ["red", "blue", "green"]) if ((all[c] || []).includes(world)) return c;
    return null;
  }

  // Every tracked objective in the match as {id, name, type, map, mapId, owner, flipped (ms)}.
  function objectives(match, names) {
    const out = [];
    for (const m of (match && match.maps) || []) {
      for (const o of m.objectives || []) {
        const n = names[o.id] || {};
        const type = o.type || n.type;
        if (!TRACKED.includes(type)) continue;
        out.push({id: o.id, name: n.name || o.id, type, map: mapName(m.type), mapId: m.id, owner: o.owner,
          flipped: o.last_flipped ? Date.parse(o.last_flipped) : NaN});
      }
    }
    return out;
  }

  // Objectives still under Righteous Indignation at `now`, least time left first; `mapId` limits
  // them to one map.
  function protectedList(match, names, now, mapId) {
    return objectives(match, names)
      .filter(o => (mapId == null || o.mapId === mapId) && now - o.flipped < RI_MS && now >= o.flipped - 60000)
      .map(o => ({id: o.id, name: o.name, type: o.type, map: o.map, mapId: o.mapId, owner: o.owner,
        left: Math.min(RI_MS, RI_MS - (now - o.flipped))}))
      .sort((a, b) => a.left - b.left);
  }

  // What flipped between two polls of the match.
  function flips(prev, next, names) {
    const before = new Map(objectives(prev, names).map(o => [o.id, o]));
    const out = [];
    for (const o of objectives(next, names)) {
      const b = before.get(o.id);
      if (!b || (b.owner === o.owner && b.flipped === o.flipped)) continue;
      out.push({id: o.id, name: o.name, type: o.type, map: o.map, mapId: o.mapId, from: b.owner, to: o.owner, at: o.flipped});
    }
    return out.sort((a, b) => b.at - a.at);
  }

  // On the first poll: the flips of the last `within` ms (who held it before isn't known).
  function seed(match, names, now, within) {
    return objectives(match, names)
      .filter(o => now - o.flipped <= within)
      .map(o => ({id: o.id, name: o.name, type: o.type, map: o.map, mapId: o.mapId, from: null, to: o.owner, at: o.flipped}))
      .sort((a, b) => b.at - a.at);
  }

  // The log, newest first, at most `max` entries; a flip already listed (same objective and time)
  // is not added twice.
  function addToLog(log, entries, max) {
    const key = e => e.id + "@" + e.at;
    const seen = new Set(log.map(key));
    const fresh = entries.filter(e => !seen.has(key(e)));
    return fresh.concat(log).sort((a, b) => b.at - a.at).slice(0, max);
  }

  const clock = ms => {
    const s = Math.max(0, Math.round(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const ago = ms => (ms >= 3600000 ? `${Math.floor(ms / 60000)} min ago` : `${clock(ms)} ago`);

  // Your WvW team id from /v2/account (schema 2024-07-20 or later), or null when you have none.
  function teamOf(acct) {
    const id = acct && acct.wvw && acct.wvw.team_id;
    return typeof id === "number" && id > 0 ? id : null;
  }
  // A week's match: the tier id alone repeats every week.
  const matchKey = m => (m ? `${m.id}@${m.start_time}` : "");

  const api = {teamOf, matchKey, teamColour, mapName, objectives, protectedList, flips, seed, addToLog, clock, ago, RI_MS};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.wvwTimers = api;
})(typeof window !== "undefined" ? window : globalThis);
