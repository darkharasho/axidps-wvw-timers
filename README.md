# WvW Timers

An [axidps](https://github.com/darkharasho/axidps) plugin for World vs. World. It shows which
objectives can't be captured yet because of Righteous Indignation, and a live log of what just
flipped.

![WvW Timers: three objectives under Righteous Indignation with time left, and a live log of recent flips](media/window.png)

## What it does

- **Protected** lists the camps, towers, keeps and Stonemist Castle still under Righteous
  Indignation (5 minutes after a capture). Each row has the owner's colour and the time left,
  least time first. The last 30 seconds show in red.
- **Live log** lists the latest flips, newest first: which objective, who held it before and who
  holds it now, and how long ago. Flips by or against your team are marked "you". The log starts
  with the last 10 minutes of flips and follows the match from then on, checking every 15 seconds.

In WvW it shows the map you're on; outside WvW, every map. Your team's colour shows in the title
bar.

### Settings

In the plugin's cog in the hub:
- **Show:** this map, or all maps.
- **Live log:** all flips, or only your team's (taken by you or from you).
- **Flips in the log:** 5 to 25. Default 12.

## Why it needs `gw2api`

The match data is public, but the GW2 API only finds a match by team, and your team comes from
your account. The plugin asks axidps for a limited token with the GW2 API's `account` permission
and reads `/v2/account` once, for your team id. It never sees your API key. The token is only
sent to `api.guildwars2.com`, the one host the plugin talks to. Save your key in the hub
(Options → GW2 API key) first.

`game` (basic) tells the plugin which map you're on.

The plugin stores nothing but its settings.

## License

MIT
