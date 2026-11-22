// Points allowed by each NFL defense, position by position, week by week: every QB, RB, WR, TE and kicker's
// regular-season stat line, tagged with the defense he played against. From nflverse's weekly player stats
// (https://github.com/nflverse/nflverse-data, CC BY 4.0: pages that show this data credit nflverse), which
// is usually refreshed the day after games. Players are linked to ESPN IDs (for league scoring and player
// cards) with nflverse's player list. Netlify's shared CDN cache keeps the result for a few hours, so GitHub
// is only called a few times a day however many people visit.

const RELEASES = "https://github.com/nflverse/nflverse-data/releases/download";
const POS_FIX = { HB: "RB", FB: "RB" };
const KEEP = new Set(["QB", "RB", "WR", "TE", "K"]);
const TEAM_FIX = { LA: "LAR", WAS: "WSH" }; // nflverse → ESPN abbreviations

function defaultSeason() {
  const now = new Date();
  return now.getUTCMonth() < 2 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}
function json(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...extraHeaders } });
}
// Minimal CSV reader (quoted fields may contain commas; no embedded newlines in these files).
function splitLine(line) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function* rows(text, cols) {
  const lines = text.split(/\r?\n/);
  const head = splitLine(lines[0]);
  const idx = cols.map((c) => head.indexOf(c));
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const f = lines[i].indexOf('"') < 0 ? lines[i].split(",") : splitLine(lines[i]);
    yield idx.map((j) => (j < 0 ? "" : f[j] ?? ""));
  }
}
async function getText(url, allow404 = false) {
  const res = await fetch(url, { headers: { "user-agent": "brownleague.netlify.app (private fantasy league site)" } });
  if (allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.text();
}

const STAT_COLS = [
  "completions", "attempts", "passing_yards", "passing_tds", "passing_interceptions", "sacks_suffered",
  "carries", "rushing_yards", "rushing_tds", "targets", "receptions", "receiving_yards", "receiving_tds",
  "sack_fumbles_lost", "rushing_fumbles_lost", "receiving_fumbles_lost", "passing_2pt_conversions", "rushing_2pt_conversions", "receiving_2pt_conversions",
  "fg_made", "fg_att", "fg_long", "fg_made_0_19", "fg_made_20_29", "fg_made_30_39", "fg_made_40_49", "fg_made_50_59", "fg_made_60_", "fg_missed", "pat_made", "pat_att", "pat_missed",
  "fantasy_points", "fantasy_points_ppr",
];

export default async (req) => {
  const season = new URL(req.url).searchParams.get("season") || String(defaultSeason());
  if (!/^\d{4}$/.test(season)) return json(400, { error: "bad_request", message: "Invalid season." });

  let statsCsv, playersCsv;
  try {
    [statsCsv, playersCsv] = await Promise.all([
      getText(`${RELEASES}/stats_player/stats_player_week_${season}.csv`, true),
      getText(`${RELEASES}/players/players.csv`),
    ]);
  } catch {
    return json(502, { error: "upstream", message: "Couldn't load weekly stats from nflverse." }, { "cache-control": "no-store" });
  }
  if (!statsCsv) return json(200, { season: Number(season), updated: Date.now(), weeks: [], games: {}, rows: [] }, { "cache-control": "public, max-age=1800" });

  const fix = (t) => TEAM_FIX[t] || t;
  const games = {}; // defense -> week -> the offense it played
  const raw = [];
  const n = (v) => Number(v) || 0;
  for (const r of rows(statsCsv, ["season_type", "week", "player_id", "player_display_name", "position", "team", "opponent_team", ...STAT_COLS])) {
    const [type, wk, gsis, name, rawPos, team, opp, ...s] = r;
    if (type !== "REG" || !team || !opp) continue;
    const off = fix(team), def = fix(opp);
    (games[def] ||= {})[wk] = off;
    const pos = POS_FIX[rawPos] || rawPos;
    if (!KEEP.has(pos)) continue;
    const v = s.map(n);
    const [cmp, att, pyd, ptd, int, sk, car, ryd, rtd, tgt, rec, recyd, rectd, fl1, fl2, fl3, tp1, tp2, tp3,
      fgm, fga, fgLong, m0, m20, m30, m40, m50, m60, fgMiss, patm, pata, patMiss, fpStd, fpPpr] = v;
    if (!att && !car && !tgt && !fga && !pata) continue; // on the field but nothing to count
    // nflverse's fantasy points leave kickers out: standard kicking (3 / 4 / 5 by distance, 1 per extra
    // point, -1 per miss) for them.
    const kStd = 3 * (m0 + m20 + m30) + 4 * m40 + 5 * (m50 + m60) + patm - fgMiss - patMiss;
    const std = pos === "K" ? kStd : fpStd, ppr = pos === "K" ? kStd : fpPpr;
    raw.push({ wk: Number(wk), def, off, gsis, name, pos,
      s: [cmp, att, pyd, ptd, int, sk, car, ryd, rtd, tgt, rec, recyd, rectd, fl1 + fl2 + fl3, tp1 + tp2 + tp3, fgm, fga, fgLong, patm, pata,
        Math.round(std * 10) / 10, Math.round(ppr * 10) / 10] });
  }

  // nflverse player list: GSIS ID → ESPN ID.
  const need = new Set(raw.map((r) => r.gsis)), espnOf = new Map();
  for (const [gsis, espn] of rows(playersCsv, ["gsis_id", "espn_id"])) {
    if (need.has(gsis) && /^\d+$/.test(espn || "")) espnOf.set(gsis, Number(espn));
  }

  // rows: [week, defense, offense, ESPN ID (or the nflverse ID when there's no ESPN match), name, position,
  //        [cmp, att, passYd, passTd, int, sacked, carries, rushYd, rushTd, targets, rec, recYd, recTd,
  //         fumblesLost, twoPoint, fgMade, fgAtt, fgLong, patMade, patAtt, standardPts, pprPts]]
  const out = raw.map((r) => [r.wk, r.def, r.off, espnOf.get(r.gsis) ?? r.gsis, r.name, r.pos, r.s]);
  const weeks = [...new Set(raw.map((r) => r.wk))].sort((a, b) => a - b);
  return json(200, { season: Number(season), updated: Date.now(), weeks, games, rows: out }, {
    "cache-control": "public, max-age=1800",
    "netlify-cdn-cache-control": "public, durable, max-age=14400, stale-while-revalidate=86400",
  });
};

export const config = { path: "/api/dvp" };
