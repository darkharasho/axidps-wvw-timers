// Writes dev/preview.html: timers.html with a stand-in SDK and account (team 11005) against the
// live public GW2 API, for checking the look outside the game. `node dev/preview.js`.
const fs = require("fs"), path = require("path");
let html = fs.readFileSync(path.join(__dirname, "..", "timers.html"), "utf8");
const stub = `<script>
const H = {};
const realFetch = window.fetch.bind(window);
window.fetch = u => String(u).includes("/v2/account") ? Promise.resolve({ok: true, json: () => ({world: 1005, wvw: {team_id: 11005}})}) : realFetch(u);
window.axidps = {on(t, f) { (H[t] = H[t] || []).push(f); }, ready(f) { setTimeout(() => { emit("settings", {show: "All maps"}); f(); }, 0); },
  gw2api: {token: () => Promise.resolve({token: "preview"})}, window: {setStatus(t) { document.title = t; }},
  esc: s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c])};
const emit = (t, v) => (H[t] || []).forEach(f => f(v));
</script>`;
html = html.replace('<script src="/_sdk/axidps.js"></script>', stub).replace('src="timers.js"', 'src="../timers.js"');
html = html.replace("<style>", `<style>:root{--bg:#1b1f27;--raise:#2a303b;--line:#3a4150;--text:#d8dde6;--title:#fff;--dim:#8b93a3;--bad:#e05a5a;--fs:13px;--rh:24px} body{background:var(--bg);color:var(--text);font:13px sans-serif}`);
fs.writeFileSync(path.join(__dirname, "preview.html"), html);
console.log("wrote dev/preview.html");
