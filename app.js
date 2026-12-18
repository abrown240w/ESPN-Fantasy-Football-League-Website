// ESPN Fantasy Football weekly breakdown.
// Talks to /api/espn (a Netlify function) which proxies ESPN's fantasy API.

// ---------- ESPN ID maps ----------
const SLOT = { 0: "QB", 1: "TQB", 2: "RB", 3: "RB/WR", 4: "WR", 5: "WR/TE", 6: "TE", 7: "OP", 8: "DT", 9: "DE", 10: "LB", 11: "DL", 12: "CB", 13: "S", 14: "DB", 15: "DP", 16: "D/ST", 17: "K", 18: "P", 19: "HC", 20: "BE", 21: "IR", 23: "FLEX", 24: "ER" };
const POS = { 1: "QB", 2: "RB", 3: "WR", 4: "TE", 5: "K", 7: "P", 9: "DT", 10: "DE", 11: "LB", 12: "CB", 13: "S", 14: "HC", 16: "D/ST" };
const PRO = { 0: "FA", 1: "ATL", 2: "BUF", 3: "CHI", 4: "CIN", 5: "CLE", 6: "DAL", 7: "DEN", 8: "DET", 9: "GB", 10: "TEN", 11: "IND", 12: "KC", 13: "LV", 14: "LAR", 15: "MIA", 16: "MIN", 17: "NE", 18: "NO", 19: "NYG", 20: "NYJ", 21: "PHI", 22: "ARI", 23: "PIT", 24: "LAC", 25: "SF", 26: "SEA", 27: "TB", 28: "WSH", 29: "CAR", 30: "JAX", 33: "BAL", 34: "HOU" };
// Order starters are displayed in; flex-type slots come after fixed positions.
const SLOT_DISPLAY = [0, 1, 2, 4, 6, 3, 5, 23, 7, 8, 9, 10, 11, 12, 13, 14, 15, 24, 16, 17, 18, 19];
const FLEX_SLOTS = new Set([3, 5, 23, 7, 11, 14, 15]);
const BENCH = 20, IR = 21;
const POS_ORDER = ["QB", "RB", "WR", "TE", "K", "D/ST"];

// Leagues in the header dropdown. The first one is the default.
const LEAGUES = [
  { id: "489824289", label: "Brown League" },
  { id: "253026401", label: "Church League" },
  { id: "1001176763", label: "Luxa League" },
  { id: "1107108600", label: "Singles" },
];

// ---------- Icons ----------
// Outline icons from Tabler Icons (MIT, https://tabler.io/icons), inlined so they work offline and look the
// same on every phone and computer. ic("bell") returns an <svg> sized to the text around it.
const ICONS = {
  "alert-triangle": '<path d="M12 9v4"/> <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"/> <path d="M12 16h.01"/>',
  "arrows-exchange": '<path d="M7 10h14l-4 -4"/> <path d="M17 14h-14l4 4"/>',
  "bell": '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/> <path d="M9 17v1a3 3 0 0 0 6 0v-1"/>',
  "broadcast": '<path d="M18.364 19.364a9 9 0 1 0 -12.728 0"/> <path d="M15.536 16.536a5 5 0 1 0 -7.072 0"/> <path d="M12 13m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>',
  "building-stadium": '<path d="M12 12m-8 0a8 2 0 1 0 16 0a8 2 0 1 0 -16 0"/> <path d="M4 12v7c0 .94 2.51 1.785 6 2v-3h4v3c3.435 -.225 6 -1.07 6 -2v-7"/> <path d="M15 6h4v-3h-4v7"/> <path d="M7 6h4v-3h-4v7"/>',
  "calendar": '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/> <path d="M16 3v4"/> <path d="M8 3v4"/> <path d="M4 11h16"/> <path d="M11 15h1"/> <path d="M12 15v3"/>',
  "chart-bar": '<path d="M3 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/> <path d="M15 9a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/> <path d="M9 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/> <path d="M4 20h14"/>',
  "chevron-down": '<path d="M6 9l6 6l6 -6"/>',
  "clipboard-list": '<path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/> <path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/> <path d="M9 12l.01 0"/> <path d="M13 12l2 0"/> <path d="M9 16l.01 0"/> <path d="M13 16l2 0"/>',
  "cloud": '<path d="M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878"/>',
  "cloud-fog": '<path d="M7 16a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-12"/> <path d="M5 20l14 0"/>',
  "cloud-rain": '<path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7"/> <path d="M11 13v2m0 3v2m4 -5v2m0 3v2"/>',
  "cloud-storm": '<path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"/> <path d="M13 14l-2 4l3 0l-2 4"/>',
  "external-link": '<path d="M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"/> <path d="M11 13l9 -9"/> <path d="M15 4h5v5"/>',
  "shield": '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/>',
  "tv": '<path d="M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -9"/> <path d="M16 3l-4 4l-4 -4"/>',
  "device-mobile": '<path d="M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14z"/> <path d="M11 4h2"/> <path d="M12 17v.01"/>',
  "eye": '<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/> <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"/>',
  "first-aid-kit": '<path d="M8 8v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2"/> <path d="M4 8m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"/> <path d="M10 14h4"/> <path d="M12 12v4"/>',
  "key": '<path d="M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z"/> <path d="M15 9h.01"/>',
  "list-details": '<path d="M13 5h8"/> <path d="M13 9h5"/> <path d="M13 15h8"/> <path d="M13 19h5"/> <path d="M3 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/> <path d="M3 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/>',
  "list-numbers": '<path d="M11 6h9"/> <path d="M11 12h9"/> <path d="M12 18h8"/> <path d="M4 16a2 2 0 1 1 4 0c0 .591 -.5 1 -1 1.5l-3 2.5h4"/> <path d="M6 10v-6l-2 2"/>',
  "lock": '<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z"/> <path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/> <path d="M8 11v-4a4 4 0 1 1 8 0v4"/>',
  "logout": '<path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2"/> <path d="M9 12h12l-3 -3"/> <path d="M18 15l3 -3"/>',
  "message-circle": '<path d="M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1"/>',
  "news": '<path d="M16 6h3a1 1 0 0 1 1 1v11a2 2 0 0 1 -4 0v-13a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1v12a3 3 0 0 0 3 3h11"/> <path d="M8 8l4 0"/> <path d="M8 12l4 0"/> <path d="M8 16l4 0"/>',
  "pencil": '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/> <path d="M13.5 6.5l4 4"/>',
  "plug-connected": '<path d="M7 12l5 5l-1.5 1.5a3.536 3.536 0 1 1 -5 -5l1.5 -1.5z"/> <path d="M17 12l-5 -5l1.5 -1.5a3.536 3.536 0 1 1 5 5l-1.5 1.5z"/> <path d="M3 21l2.5 -2.5"/> <path d="M18.5 5.5l2.5 -2.5"/> <path d="M10 11l-2 2"/> <path d="M13 14l-2 2"/>',
  "plus": '<path d="M12 5l0 14"/> <path d="M5 12l14 0"/>',
  "refresh": '<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4"/> <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>',
  "scale": '<path d="M7 20l10 0"/> <path d="M6 6l6 -1l6 1"/> <path d="M12 3l0 17"/> <path d="M9 12l-3 -6l-3 6a3 3 0 0 0 6 0"/> <path d="M21 12l-3 -6l-3 6a3 3 0 0 0 6 0"/>',
  "search": '<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/> <path d="M21 21l-6 -6"/>',
  "snowflake": '<path d="M10 4l2 1l2 -1"/> <path d="M12 2v6.5l3 1.72"/> <path d="M17.928 6.268l.134 2.232l1.866 1.232"/> <path d="M20.66 7l-5.629 3.25l.01 3.458"/> <path d="M19.928 14.268l-1.866 1.232l-.134 2.232"/> <path d="M20.66 17l-5.629 -3.25l-2.99 1.738"/> <path d="M14 20l-2 -1l-2 1"/> <path d="M12 22v-6.5l-3 -1.72"/> <path d="M6.072 17.732l-.134 -2.232l-1.866 -1.232"/> <path d="M3.34 17l5.629 -3.25l-.01 -3.458"/> <path d="M4.072 9.732l1.866 -1.232l.134 -2.232"/> <path d="M3.34 7l5.629 3.25l2.99 -1.738"/>',
  "star": '<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>',
  "sun": '<path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/> <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7"/>',
  "sun-high": '<path d="M14.828 14.828a4 4 0 1 0 -5.656 -5.656a4 4 0 0 0 5.656 5.656z"/> <path d="M6.343 17.657l-1.414 1.414"/> <path d="M6.343 6.343l-1.414 -1.414"/> <path d="M17.657 6.343l1.414 -1.414"/> <path d="M17.657 17.657l1.414 1.414"/> <path d="M4 12h-2"/> <path d="M12 4v-2"/> <path d="M20 12h2"/> <path d="M12 20v2"/>',
  "swords": '<path d="M21 3v5l-11 9l-4 4l-3 -3l4 -4l9 -11z"/> <path d="M5 13l6 6"/> <path d="M14.32 17.32l3.68 3.68l3 -3l-3.365 -3.365"/> <path d="M10 5.5l-2 -2.5h-5v5l3 2.5"/>',
  "trophy": '<path d="M8 21l8 0"/> <path d="M12 17l0 4"/> <path d="M7 4l10 0"/> <path d="M17 4v8a5 5 0 0 1 -10 0v-8"/> <path d="M5 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/> <path d="M19 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/>',
  "user": '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/> <path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/>',
  "users": '<path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/> <path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/> <path d="M16 3.13a4 4 0 0 1 0 7.75"/> <path d="M21 21v-2a4 4 0 0 0 -3 -3.85"/>',
  "wind": '<path d="M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24"/> <path d="M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24"/> <path d="M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24"/>',
};
const ic = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// ---------- State ----------
const params = new URLSearchParams(location.search);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
};
const state = {
  demo: params.has("demo"),
  // Only the leagues in LEAGUES can be opened; anything else falls back to the default.
  leagueId: [params.get("league"), store.get("ffb.league")].find((id) => LEAGUES.some((l) => l.id === id)) || "",
  season: params.get("season") || store.get("ffb.season") || "",
  tab: ({ usage: "players", injuries: "players", league: "season" })[[params.get("tab"), store.get("ffb.tab")].find((t) => ["roster", "matchups", "live", "players", "usage", "injuries", "trade", "transactions", "managers", "schedule", "playoffs", "whatif", "season", "history", "league"].includes(t))]
    || [params.get("tab"), store.get("ffb.tab")].find((t) => ["roster", "matchups", "live", "players", "trade", "transactions", "managers", "schedule", "playoffs", "whatif", "season", "history"].includes(t)) || "roster",
  base: null,
  week: null,
  weekCache: {},
  openMatchup: null,
  players: {
    mode: "avail", mine: false, q: "", pos: "ALL", sort: { key: "proj", dir: -1 }, utTeam: "", utMode: "snap",
  },
  managers: { sort: { key: "score", dir: -1 } },
  standings: { sort: { key: "rank", dir: 1 } },
  activity: null,
  txFilter: { team: "ALL", kind: "all" },
  live: null,
  liveFilter: { show: "rostered" },
  livePrev: {},
  liveBumps: {},
  liveTimer: null,
  history: null,
  historySel: "all",
  historySort: { key: "titles", dir: -1 },
  seasonSort: { key: "finish", dir: 1 },
};
const $ = (id) => document.getElementById(id);

// ---------- Helpers ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const f1 = (n) => (n == null || isNaN(n) ? "–" : Number(n).toFixed(1));
const f2 = (n) => (n == null || isNaN(n) ? "–" : Number(n).toFixed(2));
const signed = (n, d = 1) => (n == null || isNaN(n) ? "–" : (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(d));
const sum = (arr, fn = (x) => x) => arr.reduce((s, x) => s + (fn(x) || 0), 0);
const pct = (n) => `${Math.round(n * 100)}%`;
const clsSign = (n) => (n > 0.05 ? "pos" : n < -0.05 ? "neg" : "");

function normCdf(z) {
  // Abramowitz–Stegun approximation of the standard normal CDF.
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

class ApiError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

async function api(views, scoringPeriodId, season = state.season, fresh = false) {
  if (state.demo) return window.DemoLeague.response(views, scoringPeriodId, season);
  const q = new URLSearchParams();
  if (fresh) q.set("fresh", Date.now()); // straight from ESPN, skipping every cache (right after a roster move)
  views.forEach((v) => q.append("view", v));
  if (scoringPeriodId) q.set("scoringPeriodId", scoringPeriodId);
  // This week while NFL games are on: a much shorter cache, so scores keep up with the scoring feed.
  if (state.gameStatus?.anyLive && scoringPeriodId && scoringPeriodId === state.gameStatus.sp) q.set("live", "1");
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (season) q.set("season", season);
  let res, body;
  try {
    res = await fetch(`/api/espn?${q}`, fresh ? { cache: "no-store" } : undefined);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the data function. If you're opening the files directly, deploy to Netlify (or run `netlify dev`) so /api/espn exists.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// NFL opponents and opponent ranks for a scoring period. Optional: the site works without it.
async function loadNfl(sp) {
  if (state.demo) return window.DemoLeague.nfl(sp);
  const q = new URLSearchParams({ scoringPeriodId: sp });
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  try {
    const res = await fetch(`/api/nfl?${q}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// ---------- Data model ----------
function logoUrl(url) {
  if (!/^https:\/\//.test(url || "")) return "";
  // Custom uploads need an ESPN sign-in, so they go through our /api/logo proxy.
  const custom = url.match(/^https:\/\/mystique-api\.fantasy\.espn\.com\/apis\/v1\/domains\/lm\/images\/([0-9a-f-]{36})$/i);
  return custom && !state.demo ? `/api/logo?id=${custom[1]}` : url;
}

function buildBase(raw) {
  const members = Object.fromEntries((raw.members || []).map((m) => [m.id, m]));
  const teams = {};
  for (const t of raw.teams || []) {
    const m = members[t.primaryOwner || (t.owners || [])[0]];
    const owner = m ? ([m.firstName, m.lastName].filter(Boolean).join(" ") || m.displayName) : "";
    const rec = t.record?.overall || {};
    teams[t.id] = {
      id: t.id,
      name: (t.name || [t.location, t.nickname].filter(Boolean).join(" ")).trim() || `Team ${t.id}`,
      abbrev: t.abbrev || "",
      logo: logoUrl(t.logo),
      owner,
      seed: t.playoffSeed || 99,
      wins: rec.wins || 0, losses: rec.losses || 0, ties: rec.ties || 0,
      pf: rec.pointsFor || 0, pa: rec.pointsAgainst || 0,
    };
  }
  const settings = raw.settings || {};
  const schedule = raw.schedule || [];
  const regWeeks = settings.scheduleSettings?.matchupPeriodCount || 0;
  const periods = settings.scheduleSettings?.matchupPeriods || {};
  // Every week in the league's settings, the fantasy playoffs included: ESPN's schedule only lists the playoff
  // games once the bracket is set, but their weeks are known all season (for setting lineups ahead of time).
  const weeks = Math.max(regWeeks, ...schedule.map((m) => m.matchupPeriodId || 0), ...Object.keys(periods).map(Number).filter(Number.isFinite));
  const current = Math.min(Math.max(raw.status?.currentMatchupPeriod || 1, 1), weeks || 1);
  // League format for FantasyCalc values: nearest supported size and PPR, superflex if 2 QBs can start.
  const nearest = (n, opts) => opts.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
  const slots = settings.rosterSettings?.lineupSlotCounts || {};
  const recPts = (settings.scoringSettings?.scoringItems || []).find((i) => i.statId === 53)?.points ?? 1;
  const format = {
    numTeams: String(nearest(settings.size || Object.keys(teams).length || 12, [8, 10, 12, 14])),
    ppr: String(nearest(recPts, [0, 0.5, 1])),
    numQbs: (slots[7] || 0) > 0 || (slots[0] || 0) >= 2 ? "2" : "1",
  };
  return {
    format,
    raw, teams, schedule, weeks, current, regWeeks: regWeeks || weeks,
    name: settings.name || "ESPN League",
    season: raw.seasonId,
    previousSeasons: [...(raw.status?.previousSeasons || [])].sort((a, b) => b - a),
    slotCounts: settings.rosterSettings?.lineupSlotCounts || {},
    scoringPeriodFor: (wk) => { const p = periods[wk]; return p && p.length ? p[p.length - 1] : wk; },
  };
}

function statLine(posId, s) {
  if (!s) return "";
  const parts = [];
  const add = (id, label) => { if (s[id] != null && s[id] !== 0) parts.push(`${Math.round(s[id])} ${label}`); };
  if (posId === 1) { add(3, "pass yds"); add(4, "pass TD"); add(20, "INT"); add(24, "rush yds"); add(25, "rush TD"); }
  else if (posId === 2) { add(24, "rush yds"); add(25, "rush TD"); add(53, "rec"); add(42, "rec yds"); add(43, "rec TD"); }
  else if (posId === 3 || posId === 4) { add(53, "rec"); add(58, "tgt"); add(42, "yds"); add(43, "TD"); add(24, "rush yds"); }
  return parts.join(", ");
}

// This week's NFL opponent and how tough that defense is against the player's position.
function computeOpp(nfl, posId, proId, sp) {
  if (!nfl?.games || !proId) return null;
  const g = nfl.games[proId];
  if (g) {
    const [rank, avg] = nfl.oprk?.[posId]?.[g[0]] || [];
    return { team: PRO[g[0]] || "", home: g[1], rank, avg, date: g[2] || null };
  }
  return nfl.byes?.[proId] === sp ? { bye: true } : null;
}

// ESPN-app style stat line for tight spaces: "307 YDS, 2 TD", "3 REC, 27 YDS", "1/1 FG, 2/2 XP", "FR, 10 PA".
function compactLine(posId, s) {
  if (!s) return "";
  const n = (id) => Math.round(s[id] || 0);
  const count = (k, label) => (k > 1 ? `${k} ${label}` : k === 1 ? label : "");
  if (posId === 5) return `${n(83)}/${n(84)} FG, ${n(86)}/${n(87)} XP`;
  if (posId === 16) return [s[120] != null ? `${n(120)} PA` : "", s[127] != null ? `${n(127)} YA` : "", count(n(99), "SK"), count(n(95), "INT"), count(n(96), "FR"), count(n(106), "FF")].filter(Boolean).join(", ");
  if (posId === 1) return [`${n(3)} YDS`, count(n(4) + n(25), "TD"), count(n(20), "INT")].filter(Boolean).join(", ");
  if (posId === 2) return [`${n(24)} YDS`, count(n(25) + n(43), "TD"), n(53) ? `${n(53)} REC` : ""].filter(Boolean).join(", ");
  if (posId === 3 || posId === 4) return [`${n(53)} REC`, `${n(42) + n(24)} YDS`, count(n(43) + n(25), "TD")].filter(Boolean).join(", ");
  return "";
}

// This season's fantasy points and average, and last week's points, from a player's stat list.
function seasonNums(pl, sp, season) {
  const stats = pl.stats || [];
  const tot = stats.find((x) => x.scoringPeriodId === 0 && x.statSourceId === 0 && (x.statSplitTypeId ?? 0) === 0 && (!x.seasonId || x.seasonId === Number(season)));
  const last = stats.find((x) => x.scoringPeriodId === sp - 1 && x.statSourceId === 0 && (x.statSplitTypeId ?? 1) === 1);
  return { seasonPts: tot?.appliedTotal ?? null, seasonAvg: tot?.appliedAverage ?? null, lastPts: last?.appliedTotal ?? null };
}
function parsePlayer(entry, sp, teamId, rosterInfo = {}, nfl = null) {
  const pl = entry.playerPoolEntry?.player || entry.player || {};
  const stats = pl.stats || [];
  const forPeriod = (src) => stats.find((s) => s.scoringPeriodId === sp && s.statSourceId === src && (s.statSplitTypeId ?? 1) === 1);
  const act = forPeriod(0), prj = forPeriod(1);
  const actual = act ? act.appliedTotal : null;
  const proj = prj ? prj.appliedTotal : 0;
  const slotId = entry.lineupSlotId;
  // Box scores omit injury status and rankings, so fall back to the roster's copy.
  const info = rosterInfo[pl.id ?? entry.playerId] || {};
  const status = pl.injuryStatus ?? info.injury;
  const inj = status && status !== "ACTIVE" && status !== "NORMAL" ? status : "";
  const opp = computeOpp(nfl, pl.defaultPositionId, pl.proTeamId, sp);
  return {
    id: pl.id ?? entry.playerId,
    name: pl.fullName || "Unknown",
    posId: pl.defaultPositionId,
    pos: POS[pl.defaultPositionId] || "?",
    nfl: PRO[pl.proTeamId] || "",
    slotId, slot: SLOT[slotId] || String(slotId),
    proId: pl.proTeamId,
    starter: slotId !== BENCH && slotId !== IR,
    played: actual != null,
    actual: actual ?? 0,
    proj,
    diff: actual != null ? actual - proj : null,
    injury: inj,
    eligible: pl.eligibleSlots || [],
    locked: !!entry.playerPoolEntry?.lineupLocked,
    line: statLine(pl.defaultPositionId, act?.stats),
    short: compactLine(pl.defaultPositionId, act?.stats),
    tds: act?.stats ? TD_STATS.reduce((n, id) => n + (act.stats[id] || 0), 0) : 0, // touchdowns this week (passing TDs included)
    opp,
    pprRank: info.pprRank ?? null,
    own: pl.ownership?.percentOwned ?? info.own ?? null,
    start: pl.ownership?.percentStarted ?? info.start ?? null,
    ownChg: pl.ownership?.percentChange ?? info.ownChg ?? null,
    seasonPts: info.seasonPts ?? null, seasonAvg: info.seasonAvg ?? null, lastPts: info.lastPts ?? null,
    expertRanks: info.expertRanks || [],
    posRank: info.posRank ?? null,
    teamId,
  };
}

// Projected final score while the week is being played, starter by starter: what he scored once his game is
// over; while it's on, his points so far plus his projection for the share of the game left (a D/ST, which
// starts high and comes down, blends toward its projection instead); before kickoff his projection (0 if he's
// ruled out). ESPN's own live projected total only updates now and then, so it isn't used.
function gameLeft(detail) {
  const s = String(detail || "");
  if (/half/i.test(s)) return 0.5;
  const end = /end of (\d)/i.exec(s);
  if (end) return Math.max(0, (4 - Number(end[1])) / 4);
  const m = /(\d+):(\d+)\s*-\s*(\d)(?:st|nd|rd|th)/i.exec(s);
  if (m) return Math.max(0, ((4 - Number(m[3])) * 15 + Number(m[1]) + Number(m[2]) / 60) / 60);
  if (/OT/i.test(s)) return 0.03;
  return 0.5;
}
// The projection shown under a player's score: while his game is on, his projected finish (points so far plus
// his projection for the time left), highlighted; before kickoff and once it's over, his original projection.
function projHtml(p) {
  if (gameStatusOf(p)?.state !== "in" || p.proj == null) return f1(p.proj);
  return `<span class="proj-live" title="Projected finish, updating as he plays (pre-game projection ${f1(p.proj)})">${f1(liveProjFor([p]))}</span>`;
}
function liveProjFor(starters) {
  return sum(starters, (p) => {
    const g = gameStatusOf(p);
    if (!g) return p.played ? p.actual : p.proj; // no scoreboard yet
    if (g.state === "post" || g.state === "bye") return p.actual;
    if (g.state === "in") {
      const left = gameLeft(g.detail);
      return p.posId === 16 ? p.actual * (1 - left) + p.proj * left : p.actual + p.proj * left;
    }
    return WONT_PLAY.test(p.injury || "") ? 0 : p.proj;
  });
}
// Best lineup from a roster by `score` (this week's points by default; trade value in the Trade Analyzer).
function optimalLineup(players, slotCounts, score = (p) => p.actual) {
  const slots = [];
  const ids = Object.keys(slotCounts).map(Number).filter((id) => id !== BENCH && id !== IR && slotCounts[id] > 0);
  ids.sort((a, b) => (FLEX_SLOTS.has(a) - FLEX_SLOTS.has(b)) || (a === 7) - (b === 7));
  for (const id of ids) for (let i = 0; i < slotCounts[id]; i++) slots.push(id);
  const pool = players.filter((p) => p.slotId !== IR).sort((a, b) => score(b) - score(a));
  const used = new Set(), lineup = [];
  for (const slot of slots) {
    const p = pool.find((x) => !used.has(x.id) && x.eligible.includes(slot));
    if (p) { used.add(p.id); lineup.push({ slot, p }); }
  }
  return { points: sum(lineup, (x) => score(x.p)), lineup };
}

function buildSide(side, sp, rosterByTeam, slotCounts, rosterInfo, nfl) {
  if (!side) return null;
  const entries = side.rosterForCurrentScoringPeriod?.entries || rosterByTeam[side.teamId] || [];
  const players = entries.map((e) => parsePlayer(e, sp, side.teamId, rosterInfo, nfl));
  const starters = players.filter((p) => p.starter)
    .sort((a, b) => SLOT_DISPLAY.indexOf(a.slotId) - SLOT_DISPLAY.indexOf(b.slotId));
  const bench = players.filter((p) => !p.starter).sort((a, b) => b.actual - a.actual || b.proj - a.proj);
  const score = side.totalPointsLive ?? side.totalPoints ?? sum(starters, (p) => p.actual);
  const proj = sum(starters, (p) => p.proj);
  const hasRoster = players.length > 0;
  const opt = hasRoster ? optimalLineup(players, slotCounts) : { points: score, lineup: [] };
  const wp = side.winProbability;
  return {
    teamId: side.teamId, players, starters, bench, score, proj,
    get liveProj() { return liveProjFor(starters); }, // worked out when it's shown, from the latest game clocks
    espnWp: typeof wp === "number" ? (wp > 1 ? wp / 100 : wp) : null,
    optimal: Math.max(opt.points, score),
    benchLeft: Math.max(0, opt.points - score),
    efficiency: opt.points > 0 ? Math.min(1, score / opt.points) : null,
    mvp: [...starters].sort((a, b) => b.actual - a.actual)[0],
    bust: [...starters].filter((p) => p.played).sort((a, b) => a.diff - b.diff)[0],
    bestBench: bench.filter((p) => p.slotId === BENCH)[0],
    playedCount: starters.filter((p) => p.played).length,
  };
}

function buildWeek(raw, week, nfl = null) {
  const base = state.base;
  const sp = base.scoringPeriodFor(week);
  const rosterByTeam = Object.fromEntries((raw.teams || []).map((t) => [t.id, t.roster?.entries || []]));
  const rosterInfo = {};
  for (const e of Object.values(rosterByTeam).flat()) {
    const p = e.playerPoolEntry?.player;
    if (!p) continue;
    rosterInfo[p.id] = {
      // Roster injury status is today's status, so only apply it to the current and upcoming weeks.
      injury: week >= base.current ? p.injuryStatus : undefined,
      // ESPN experts' average PPR rank for this week, within the player's position.
      pprRank: (p.rankings?.[sp] || []).find((r) => r.rankType === "PPR" && r.rankSourceId === 0)?.averageRank ?? null,
      // Season rank by fantasy points, within the player's position.
      posRank: e.playerPoolEntry.ratings?.["0"]?.positionalRanking || null,
      own: p.ownership?.percentOwned ?? null,
      start: p.ownership?.percentStarted ?? null,
      ownChg: p.ownership?.percentChange ?? null,
      ...seasonNums(p, sp, base.season),
      // Each ESPN expert's PPR rank this week (the average is pprRank above).
      expertRanks: (p.rankings?.[sp] || []).filter((r) => r.rankType === "PPR" && r.rankSourceId > 0 && r.rank > 0).map((r) => r.rank),
    };
  }
  const matchups = (raw.schedule || []).filter((m) => m.matchupPeriodId === week).map((m) => ({
    id: m.id,
    winner: m.winner || "UNDECIDED",
    playoff: m.playoffTierType && m.playoffTierType !== "NONE",
    tier: m.playoffTierType,
    home: buildSide(m.home, sp, rosterByTeam, base.slotCounts, rosterInfo, nfl),
    away: buildSide(m.away, sp, rosterByTeam, base.slotCounts, rosterInfo, nfl),
  }));
  let sides = matchups.flatMap((m) => [m.home, m.away]).filter(Boolean);
  // A playoff week before the bracket is set: no games yet, but each team's roster (and lineup) for it.
  if (!matchups.length) sides = Object.keys(base.teams).map((id) => buildSide({ teamId: Number(id) }, sp, rosterByTeam, base.slotCounts, rosterInfo, nfl)).filter(Boolean);
  // A later week: nobody's game has started yet, whatever ESPN says about this week's locks.
  if (week > base.current) for (const s of sides) for (const p of s.players) p.locked = false;
  const anyPlayed = sides.some((s) => s.playedCount > 0 || s.score > 0);
  const final = matchups.length > 0 && matchups.every((m) => m.winner !== "UNDECIDED");
  const status = final ? "final" : anyPlayed ? "live" : "upcoming";

  for (const m of matchups) {
    const { home, away } = m;
    if (!away) { m.wp = null; continue; }
    if (status === "final") m.wp = m.winner === "HOME" ? 1 : m.winner === "AWAY" ? 0 : 0.5;
    else if (home.espnWp != null && away.espnWp != null && home.espnWp + away.espnWp > 0) {
      // ESPN's own win probability, so the site matches the ESPN app.
      m.wp = home.espnWp / (home.espnWp + away.espnWp);
    } else if (status === "live") {
      // Fallback estimate; uncertainty shrinks as more starters finish their games.
      const total = home.starters.length + away.starters.length || 1;
      const remaining = 1 - (home.playedCount + away.playedCount) / total;
      m.wp = normCdf((home.liveProj - away.liveProj) / (45 * Math.sqrt(remaining) + 3));
    }
    else m.wp = normCdf((home.proj - away.proj) / 45);
    for (const [me, opp] of [[home, away], [away, home]]) {
      me.opp = opp;
      me.won = status === "final" ? me.score > opp.score : null;
    }
  }
  // Weekly all-play: how many teams each side outscored this week.
  for (const s of sides) {
    s.allPlayW = sides.filter((o) => o !== s && s.score > o.score).length;
    s.allPlayL = sides.filter((o) => o !== s && s.score < o.score).length;
  }
  return { week, sp, status, matchups, sides };
}

function buildSeason() {
  const base = state.base;
  const done = base.schedule.filter((m) => m.winner && m.winner !== "UNDECIDED");
  const byWeek = {};
  for (const m of done) {
    for (const [me, opp] of [[m.home, m.away], [m.away, m.home]]) {
      if (!me) continue;
      (byWeek[m.matchupPeriodId] ||= []).push({
        teamId: me.teamId, score: me.totalPoints, oppId: opp?.teamId, oppScore: opp?.totalPoints,
        result: !opp ? "BYE" : me.totalPoints > opp.totalPoints ? "W" : me.totalPoints < opp.totalPoints ? "L" : "T",
        regular: m.matchupPeriodId <= base.regWeeks,
      });
    }
  }
  const rows = Object.values(base.teams).map((t) => ({ ...t, apW: 0, apL: 0, xW: 0, weeks: {} }));
  const row = Object.fromEntries(rows.map((r) => [r.id, r]));
  for (const [wk, list] of Object.entries(byWeek)) {
    for (const s of list) row[s.teamId] && (row[s.teamId].weeks[wk] = s);
    const reg = list.filter((s) => s.regular && s.result !== "BYE");
    for (const s of reg) {
      const r = row[s.teamId]; if (!r) continue;
      const w = reg.filter((o) => o !== s && s.score > o.score).length;
      const l = reg.filter((o) => o !== s && s.score < o.score).length;
      r.apW += w; r.apL += l;
      r.xW += reg.length > 1 ? (w + 0.5 * (reg.length - 1 - w - l)) / (reg.length - 1) : 0;
    }
  }
  const maxRecent = [];
  for (const r of rows) {
    const games = Object.entries(r.weeks).sort((a, b) => a[0] - b[0]).map(([, s]) => s).filter((s) => s.result !== "BYE");
    r.games = games.length;
    r.avg = games.length ? sum(games, (g) => g.score) / games.length : 0;
    const last3 = games.slice(-3);
    r.recent = last3.length ? sum(last3, (g) => g.score) / last3.length : 0;
    let streak = 0, kind = "";
    for (let i = games.length - 1; i >= 0; i--) {
      if (!kind) kind = games[i].result;
      if (games[i].result !== kind) break;
      streak++;
    }
    r.streak = kind ? `${kind}${streak}` : "–";
    const gp = r.wins + r.losses + r.ties;
    r.winPct = gp ? (r.wins + 0.5 * r.ties) / gp : 0;
    r.apPct = r.apW + r.apL ? r.apW / (r.apW + r.apL) : 0;
    r.luck = r.wins + 0.5 * r.ties - r.xW;
    maxRecent.push(r.recent);
  }
  // Power score: all-play strength, actual record, and recent form.
  const maxR = Math.max(...maxRecent, 1), maxAvg = Math.max(...rows.map((r) => r.avg), 1);
  for (const r of rows) r.power = 100 * (0.4 * r.apPct + 0.25 * r.winPct + 0.2 * (r.recent / maxR) + 0.15 * (r.avg / maxAvg));
  [...rows].sort((a, b) => b.power - a.power).forEach((r, i) => (r.powerRank = i + 1));
  rows.sort((a, b) => a.seed - b.seed || b.wins - a.wins || b.pf - a.pf).forEach((r, i) => (r.rank = i + 1));
  const weeks = Object.keys(byWeek).map(Number).sort((a, b) => a - b);
  return { rows, weeks };
}

// ---------- Generic sortable table ----------
// opts.rowClass(row) adds classes to each <tr>; opts.tableClass adds classes to the <table>.
function sortableTable(cols, rows, sortState, onSort, opts = {}) {
  const col = cols.find((c) => c.key === sortState.key) || cols[0];
  const val = col.sort || ((r) => r[col.key]);
  const sorted = [...rows].sort((a, b) => {
    const x = val(a), y = val(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    return (typeof x === "string" ? x.localeCompare(y) : x - y) * sortState.dir;
  });
  const head = cols.map((c) => `<th class="${c.num ? "num " : ""}${c.cls || ""} ${c.key ? "sortable" : ""} ${c.key === sortState.key ? "sorted" + (sortState.dir > 0 ? " asc" : "") : ""}" data-key="${c.key || ""}" ${c.title ? `title="${esc(c.title)}"` : ""}>${c.label}</th>`).join("");
  // opts.limit: draw only the first rows (after sorting), with a "Show more" row that calls opts.onMore.
  const cut = opts.limit && sorted.length > opts.limit ? opts.limit : null;
  const body = (cut ? sorted.slice(0, cut) : sorted).map((r) => `<tr class="${opts.rowClass ? opts.rowClass(r) : ""}">${cols.map((c) => `<td class="${c.num ? "num " : ""}${c.cls || ""}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join("")}</tr>`).join("");
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const more = cut ? `<tr class="tbl-more"><td colspan="${cols.length}"><button type="button" class="link-btn" data-more>Show ${Math.min(opts.step || cut, sorted.length - cut)} more <span class="muted">(${cut} of ${sorted.length} shown)</span></button></td></tr>` : "";
  wrap.innerHTML = `<table class="data ${opts.tableClass || ""}"><thead><tr>${head}</tr></thead><tbody>${body}${more}</tbody></table>`;
  wrap.querySelector("[data-more]")?.addEventListener("click", () => {
    const holder = wrap.parentElement, left = wrap.scrollLeft, top = wrap.scrollTop, y = pageY();
    opts.onMore();
    const next = holder?.querySelector(".table-wrap");
    if (next) { next.scrollLeft = left; next.scrollTop = top; }
    pageTo(y);
  });
  wrap.querySelectorAll("th.sortable").forEach((th) => th.addEventListener("click", () => {
    const key = th.dataset.key;
    const holder = wrap.parentElement, left = wrap.scrollLeft, top = wrap.scrollTop, y = pageY();
    const c = cols.find((x) => x.key === key);
    if (sortState.key === key) sortState.dir *= -1;
    else { sortState.key = key; sortState.dir = c.dir || (c.num ? -1 : 1); }
    onSort();
    const next = holder?.querySelector(".table-wrap");
    if (next) { next.scrollLeft = left; next.scrollTop = top; }
    pageTo(y);
  }));
  return wrap;
}

// ---------- Rendering helpers ----------
const team = (id) => state.base.teams[id] || { name: `Team ${id}`, owner: "", wins: 0, losses: 0, ties: 0 };
const recordStr = (t) => `${t.wins}-${t.losses}${t.ties ? "-" + t.ties : ""}`;
// ESPN injury designations: [short label, full name, severe?]
const INJURY = {
  QUESTIONABLE: ["Q", "Questionable", false],
  DOUBTFUL: ["D", "Doubtful", true],
  OUT: ["O", "Out", true],
  INJURY_RESERVE: ["IR", "Injured reserve", true],
  DAY_TO_DAY: ["DTD", "Day-to-day", false],
  PROBABLE: ["P", "Probable", false],
  SUSPENSION: ["SSPD", "Suspended", true],
};
const injuryInfo = (s) => INJURY[s] || [s.slice(0, 3), s.replace(/_/g, " ").toLowerCase().replace(/^./, (c) => c.toUpperCase()), false];
const ordinal = (n) => `${n}${["th", "st", "nd", "rd"][(n % 100 >= 11 && n % 100 <= 13) ? 0 : Math.min(n % 10, 4) % 4] || "th"}`;
// "@ DEN 29th": opponent plus ESPN's opponent rank (1 = toughest defense vs. this position, 32 = easiest).
// Just the colored rank chip ("22nd"), or "" when there's no rank.
function oprkChip(p) {
  const o = p.opp;
  if (!o?.rank) return "";
  const cls = o.rank <= 10 ? "tough" : o.rank >= 23 ? "easy" : "";
  const dvp = ["QB", "RB", "WR", "TE", "K"].includes(p.pos) && NFL_NAMES[o.team];
  const tip = `<b>${esc(o.team)} vs ${esc(p.pos)}s: ${ordinal(o.rank)}</b>Allows ${f1(o.avg)} fantasy pts per game to ${esc(p.pos)}s. 1st = toughest matchup, 32nd = easiest.${dvp ? "<br><i>Click for their week by week.</i>" : ""}`;
  return `<span class="oprk ${cls} ${dvp ? "dvp-link" : ""}" data-tip="${esc(tip)}" ${dvp ? `data-dvp-def="${esc(o.team)}" data-dvp-pos="${esc(p.pos)}" role="button" tabindex="0"` : ""}>${ordinal(o.rank)}</span>`;
}
function oppHtml(p) {
  const o = p.opp;
  if (!o) return `<span class="muted">–</span>`;
  if (o.bye) return `<span class="muted">BYE</span>`;
  const label = `${o.home ? "vs" : "@"} ${esc(o.team)}`;
  return o.rank ? `<span class="opp">${label} ${oprkChip(p)}</span>` : label;
}
const posRankHtml = (p, rank) => (rank ? `${esc(p.pos)}${Math.round(rank)}` : `<span class="muted">–</span>`);

const injBadge = (p) => {
  if (!p.injury) return "";
  const [short, full, severe] = injuryInfo(p.injury);
  return ` <span class="badge ${severe ? "out" : "inj"}" title="${esc(full)}" data-tip="${esc(full)}">${esc(short)}</span>`;
};
const statusBadge = (s) => (s === "final" ? `<span class="badge final">FINAL</span>` : s === "live" ? `<span class="badge live">LIVE</span>` : `<span class="badge">UPCOMING</span>`);
// "J. Love" for tight spaces on phones; defenses keep their full name.
const shortName = (name) => {
  const parts = String(name).split(" ");
  return /D\/ST$/.test(name) || parts.length < 2 ? name : `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
};
// Player link that shows the full name normally and the short name on phones (where CSS allows).
// A small NFL team logo, the way ESPN marks a player's team next to his name.
const proIc = (proId) => (PRO[proId] ? `<img class="nfl-ic" src="https://a.espncdn.com/combiner/i?img=/i/teamlogos/nfl/500/${PRO[proId].toLowerCase()}.png&w=48&h=48&cb=1" alt="${esc(PRO[proId])}" title="${esc(NFL_NAMES?.[PRO[proId]] || PRO[proId])}" width="15" height="15" loading="lazy">` : "");
// A player's name (full on wide screens, "J. Smith" on phones) that opens his card, plus his NFL team's
// logo unless the team is already shown nearby (logo = false).
const plinkNm = (p, logo = true) => `<button type="button" class="pl-link" data-pid="${esc(p.id)}"><span class="nm-full">${esc(p.name)}</span><span class="nm-short">${esc(shortName(p.name))}</span></button>${logo && p.proId && p.posId !== 16 ? proIc(p.proId) : ""}`;

// ---- NFL game status for the current week (final / in progress / offense on the field) ----
async function fetchScoreboard(sp) {
  if (state.demo) return window.DemoLeague.live(sp);
  const q = new URLSearchParams({ scoringPeriodId: sp, scoreboard: "1" });
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  const res = await fetch(`/api/live?${q}`, { signal: AbortSignal.timeout?.(20000) });
  if (!res.ok) throw new Error(`Scoreboard request failed (${res.status})`);
  return res.json();
}

// NFL game status and scores for the selected week. Loads once per week, and keeps
// refreshing in the background only while games are in progress.
// NFL-wide data, so it belongs to the week (scoring period), not the league: a refresh or league switch
// while it loads still uses it.
function ensureGameStatus() {
  const w = state.week;
  if (!w) return null;
  const s = state.gameStatus?.sp === w.sp ? state.gameStatus : null;
  if ((!s || ((s.anyLive || !s.at) && Date.now() - s.at > 25000)) && !state.gameStatusLoading) {
    state.gameStatusLoading = true;
    fetchScoreboard(w.sp)
      .then((d) => {
        if (state.week?.sp !== w.sp) return;
        const byPro = {};
        for (const g of d.games) {
          const sc = justScored(g);
          for (const [me, them] of [[g.home, g.away], [g.away, g.home]]) {
            const poss = g.state === "in" && g.possession === me.proId;
            const oppPoss = g.state === "in" && !!g.possession && g.possession === them.proId;
            byPro[me.proId] = {
              id: g.id, state: g.state, detail: g.detail, date: g.date, poss, redZone: poss && !sc && !!g.redZone,
              scored: poss && sc, oppPoss, oppScored: oppPoss && sc, oppRedZone: oppPoss && !sc && !!g.redZone,
              home: me === g.home, oppAbbr: them.abbr, score: me.score, oppScore: them.score,
            };
          }
        }
        const prev = state.gameStatus;
        state.gameStatus = { sp: w.sp, at: Date.now(), byPro, anyLive: d.games.some((g) => g.state === "in") };
        // Nothing new (same scores, clock and possession): skip the redraw.
        state.gameStatusSame = prev?.sp === w.sp && JSON.stringify(prev.byPro) === JSON.stringify(byPro);
      })
      .catch(() => { if (state.week?.sp === w.sp && !state.gameStatus) state.gameStatus = { sp: w.sp, at: Date.now(), byPro: {}, anyLive: false }; })
      .finally(() => {
        state.gameStatusLoading = false;
        if (state.gameStatusSame) { state.gameStatusSame = false; return; }
        // The week changed while this loaded: load the one now on screen.
        if (state.week && state.week.sp !== w.sp) { ensureGameStatus(); return; }
        if (state.tab === "matchups" || state.tab === "roster") render();
      });
  }
  return s;
}

// ESPN-style game line: "@IND 17-24 9:08 - 4th", "KC 27-30 Final", "@IND Sun 12:00 PM", "BYE".
function gameLineHtml(p) {
  const g = gameStatusOf(p);
  if (g && g.oppAbbr) {
    const opp = `${g.home ? "" : "@"}${esc(g.oppAbbr)}`;
    if (g.state === "pre") return `${opp} ${new Date(g.date).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}`;
    const score = g.score != null && g.oppScore != null ? ` ${g.score}-${g.oppScore}` : "";
    return `${opp}${score} ${g.state === "in" ? `<span class="mx-clock">${esc((g.detail || "").replace(" - ", " "))}</span>` : "Final"}`;
  }
  if (p.opp?.bye) return "BYE";
  return p.opp?.team ? `${p.opp.home ? "" : "@"}${esc(p.opp.team)}` : "";
}
// The last play was a score (touchdown or field goal): ESPN keeps the scoring team "in possession" (and in the
// red zone) through the extra point and the kickoff, so that team is marked as having just scored, not driving.
// A safety leaves the ball with the team scored on, so it doesn't count.
function justScored(g) {
  if (g.state !== "in" || !g.possession) return false;
  const lp = g.field?.lastPlay;
  if (!lp || /safety|kickoff/i.test(lp.type || "")) return false;
  return !!lp.scoring || /touchdown|field goal good/i.test(lp.type || "");
}
// Row state for the matchup breakdown: just scored > red zone > offense on the field > in progress > final.
function gsState(p) {
  const g = gameStatusOf(p);
  if (!g) return "";
  if (g.state === "in") {
    // A D/ST is "on the field" when the other team has the ball (red: backed up in its own red zone).
    const def = p.posId === 16, on = def ? g.oppPoss : g.poss, rz = def ? g.oppRedZone : g.redZone;
    if (!def && g.scored) return "is-live is-scored";
    if (def && g.oppScored) return "is-live";
    return on ? (rz ? "is-live is-rz" : "is-live is-poss") : "is-live";
  }
  return g.state === "post" ? "is-final" : "";
}

function gameStatusOf(p) {
  const s = state.gameStatus;
  if (!s || state.week?.sp !== s.sp || !p.proId) return null;
  return s.byPro[p.proId] || (p.opp?.bye ? { state: "bye" } : null);
}
// Compact icon next to a player's name.
function gsIcon(p) {
  const g = gameStatusOf(p);
  if (!g) return "";
  if (g.state === "in") return g.scored
    ? ` <span class="gs gs-scored" title="Just scored · ${esc(g.detail)}" aria-label="Just scored">🏈</span>`
    : g.poss
    ? ` <span class="gs gs-poss" title="Offense on the field · ${esc(g.detail)}" aria-label="Offense on the field">🏈</span>`
    : ` <span class="gs gs-live" title="Game in progress · ${esc(g.detail)}" aria-label="Game in progress"></span>`;
  if (g.state === "post") return ` <span class="gs gs-final" title="Game final" aria-label="Game final">✓</span>`;
  return "";
}
// Short text for the line under a name: "2nd 5:32", "Final", "Sun 1:00 PM".
function gsText(p) {
  const g = gameStatusOf(p);
  if (!g) return "";
  if (g.state === "in") return `<span class="gs-text live">${g.scored ? "Scored · " : g.poss ? "On field · " : ""}${esc(g.detail)}</span>`;
  if (g.state === "post") return `<span class="gs-text">Final</span>`;
  if (g.state === "pre" && g.date) return `<span class="gs-text">${new Date(g.date).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}</span>`;
  return "";
}
function gsClass(p) {
  const g = gameStatusOf(p);
  return !g ? "" : g.state === "in" ? (g.poss ? "gs-cell-poss" : "gs-cell-live") : g.state === "post" ? "gs-cell-final" : "";
}

const ptsCell = (p, status) => (p.played ? ptsLink(p.id, state.week.sp, f1(p.actual)) : status === "final" ? f1(p.actual) : `<span class="muted">–</span>`);

// Five tabs across the top. Players also holds the Injury Report; League holds Standings, the Weekly
// Snapshot, Transactions, the Trade Analyzer and History (as sub-tabs).
const TAB_GROUP = { injuries: "players", usage: "players", season: "league", managers: "league", schedule: "league", playoffs: "league", whatif: "league", transactions: "league", trade: "league", history: "league" };
const groupOf = (t) => TAB_GROUP[t] || t;
const homeOf = (t) => (t === "league" ? "season" : t);
const LEAGUE_SUBS = [["season", "Standings"], ["trade", "Trades"], ["schedule", "Schedule"], ["playoffs", "Playoffs"], ["whatif", "What if"], ["transactions", "Moves"], ["managers", "Weekly"], ["history", "History"]];
function showView(name) {
  setTimeout(updateFloatHeads, 0);
  for (const v of ["roster", "matchups", "live", "players", "usage", "injuries", "trade", "transactions", "managers", "schedule", "playoffs", "whatif", "season", "history"]) $(`view-${v}`).hidden = v !== name;
  // Computers have League's sub-tabs in the main row instead of a League tab.
  const desk = DESK.matches;
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b.classList.contains("desk-tab") ? b.dataset.tab === name : b.dataset.tab === groupOf(name)));
  const ln = $("league-nav");
  ln.hidden = desk || groupOf(name) !== "league";
  document.body.classList.toggle("in-league", !desk && groupOf(name) === "league");
  if (!ln.hidden) ln.innerHTML = LEAGUE_SUBS.map(([k, l]) => `<button type="button" data-sub="${k}" class="${k === name ? "active" : ""}">${l}</button>`).join("");
  paintLiveDot();
}
// The dot by "Live": red while an NFL game is being played, grey otherwise.
function paintLiveDot() {
  const d = $("live-dot");
  if (!d) return;
  const on = !!(state.live?.games?.some((g) => g.state === "in") || state.gameStatus?.anyLive);
  d.classList.toggle("on", on);
  d.title = on ? "Games are being played" : "No games right now";
}

// A search box with a clear (×) button on the right that shows once something is typed.
const searchBox = (id, placeholder, value = "") => `<span class="srch ${value ? "has" : ""}"><input id="${id}" type="search" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off"><button type="button" class="srch-x" aria-label="Clear search" tabindex="-1">×</button></span>`;
function bindSearch(id, onChange) {
  const input = $(id), wrap = input.closest(".srch");
  const set = () => { wrap.classList.toggle("has", !!input.value); onChange(input.value); };
  input.addEventListener("input", set);
  wrap.querySelector(".srch-x").addEventListener("click", () => { input.value = ""; set(); input.focus(); });
}

// Phones: the tab bar is fixed to the bottom of the screen. Kept as a direct child of the page (not inside
// the sticky header), because iPhone can leave a fixed bar stuck mid-screen inside a sticky parent after
// the app comes back from the background. Computers put it back in the header row.
const PHONE_BAR = matchMedia("(max-width: 999px)");
// Phones: the page itself never scrolls; <body> is the scrolling box inside it (html.shell). On an iPhone, the
// home-screen app shifts position: fixed elements while the page scrolls or bounces, so the bottom tab bar
// would ride up off the bottom edge; with nothing scrolling the page, there's nothing to shift it against.
// Everything that reads or sets the scroll position goes through pageY() / pageTo().
const SHELL = () => document.documentElement.classList.contains("shell");
const pageEl = () => (SHELL() ? document.body : document.scrollingElement || document.documentElement);
const pageY = () => pageEl().scrollTop;
function pageTo(y, smooth = false) { const el = pageEl(); if (el.scrollTo) el.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" }); else el.scrollTop = y; }
function applyShell() {
  const on = PHONE_BAR.matches, was = SHELL();
  if (on === was) return;
  const y = pageY();
  document.documentElement.classList.toggle("shell", on);
  pageTo(y);
}
applyShell();
PHONE_BAR.addEventListener?.("change", applyShell);
// The phone layout pads the page by the top bar's height (--top-h); keep it right whenever the bar changes size
// (the league sub-tabs showing or hiding, rotation, text size).
{
  const tb = document.querySelector(".topbar");
  const setTop = () => document.documentElement.style.setProperty("--top-h", `${Math.round(tb?.getBoundingClientRect().height || 0)}px`);
  if (tb && window.ResizeObserver) new ResizeObserver(setTop).observe(tb);
  setTop();
}
// Scroll listeners on the window still hear the page scrolling when <body> is what scrolls.
document.body.addEventListener("scroll", () => { if (SHELL()) window.dispatchEvent(new Event("scroll")); }, { passive: true });
let tabsHome = null;
function placeTabs() {
  const t = $("tabs");
  if (!t) return;
  tabsHome ||= { parent: t.parentNode, next: t.nextSibling };
  if (PHONE_BAR.matches) { if (t.parentNode !== document.body) document.body.appendChild(t); }
  else if (t.parentNode !== tabsHome.parent) tabsHome.parent.insertBefore(t, tabsHome.next);
}
placeTabs();
PHONE_BAR.addEventListener?.("change", placeTabs);
// Phones: keep the bar on the bottom edge of what's actually on screen. A fixed bar is pinned to the page's
// layout viewport, and iPhone (the home-screen app especially) can leave that out of line with the visible
// area: after the keyboard closes, after coming back from another app, or after the toolbar resizes. Measure
// the gap between the two (visualViewport) and shift the bar by it. While typing, the bar is hidden instead
// of riding on top of the keyboard.
const typing = () => !!document.activeElement?.matches?.("input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea, select, [contenteditable]");
let pinQueued = false;
function pinTabs() {
  pinQueued = false;
  const t = $("tabs"), vv = window.visualViewport;
  if (!t) return;
  if (!PHONE_BAR.matches || !vv || Math.abs(vv.scale - 1) > 0.01) { t.style.transform = ""; document.body.classList.remove("kb-open"); return; }
  const kb = typing() && innerHeight - vv.height > 120;
  document.body.classList.toggle("kb-open", kb);
  if (kb) return;
  const gap = Math.round(innerHeight - vv.height - vv.offsetTop); // > 0: the bar sits below the visible bottom; < 0: floating above it
  t.style.transform = Math.abs(gap) > 1 ? `translateY(${-gap}px)` : "";
}
const queuePin = () => { if (!pinQueued) { pinQueued = true; requestAnimationFrame(pinTabs); } };
window.visualViewport?.addEventListener("resize", queuePin);
window.visualViewport?.addEventListener("scroll", queuePin);
addEventListener("scroll", queuePin, { passive: true });
addEventListener("resize", queuePin);
addEventListener("orientationchange", () => setTimeout(pinTabs, 300));
addEventListener("pageshow", queuePin);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { queuePin(); setTimeout(pinTabs, 400); } });
document.addEventListener("focusin", queuePin);
// Keyboard closed: iPhone can leave the page shifted until the next scroll, so nudge the scroll position (no
// visible move) to make it settle, then re-measure once its animation has finished.
document.addEventListener("focusout", () => setTimeout(() => {
  if (typing()) return;
  if (PHONE_BAR.matches && !SHELL()) scrollTo(scrollX, scrollY);
  pinTabs();
  setTimeout(pinTabs, 350);
}, 60));

// ---------- Matchups ----------
function renderMatchups() {
  const w = state.week, el = $("view-matchups");
  if (!w.matchups.length) {
    el.innerHTML = w.week > state.base.regWeeks
      ? `<div class="section-head"><h2>Week ${w.week} · playoffs</h2></div><p class="muted">The playoff matchups are set once the regular season ends. Until then you can set lineups for this week on the Roster tab, and see the projected bracket on League › Playoffs.</p>`
      : `<p class="muted">No matchups scheduled for week ${w.week}.</p>`;
    return;
  }
  const label = w.status === "final" ? "Final scores" : w.status === "live" ? "Live scores · win chance from ESPN" : "Projected · win chance from ESPN";
  // Every matchup as a small tile up top (phones: a grid; desktop: a column on the left); the selected
  // one fills the rest of the screen. Starts on your own matchup.
  const mine = w.matchups.find((m) => [m.home?.teamId, m.away?.teamId].map(String).includes(String(myTeamId())));
  const split = MU_SPLIT.matches;
  // Phones can also be on the league summary ("league"); otherwise default to your own matchup.
  if (!(state.openMatchup === "league" && !split) && !w.matchups.some((m) => m.id === state.openMatchup && m.away)) state.openMatchup = (mine?.away ? mine : w.matchups.find((m) => m.away))?.id ?? null;
  if (!split) return renderMatchupsPhone(el, label);
  // A game picked from another league's card opens once that league has loaded.
  if (state.pendingOpen != null) { if (w.matchups.some((m) => m.id === state.pendingOpen && m.away)) state.openMatchup = state.pendingOpen; state.pendingOpen = null; }
  const scope = LEAGUES.length > 1 ? (state.muScope ||= store.get("ffb.muScope") || "league") : "league";
  if (scope !== "league") ensureOtherLeagues();
  const setScope = () => el.querySelectorAll("[data-scope]").forEach((b) => b.addEventListener("click", () => {
    state.muScope = b.dataset.scope;
    store.set("ffb.muScope", state.muScope);
    renderMatchups();
  }));
  const crossClick = () => el.querySelectorAll(".lg-card[data-lg]").forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.pickin) { if (state.demo) return; switchLeague(c.dataset.lg, "").then(() => openPickTeam()); return; }
    openOtherLeagueGame(c.dataset.lg, +c.dataset.mb, scope === "all" ? "league" : scope);
  }));
  // Multiview: your game in each league you pick, as the full breakdown, side by side (as many as fit),
  // so you can follow them all at once. No scoring feed here.
  if (scope === "all") {
    const on = multiLeagues();
    el.innerHTML = `<div class="section-head"><h2>Week ${w.week} · my matchups</h2>${scopeSeg(scope)}</div>
      <div class="mv-pick" role="group" aria-label="Leagues to show">${LEAGUES.map((l) => `<button type="button" class="pl-tool ${on.includes(l.id) ? "active" : ""}" aria-pressed="${on.includes(l.id)}" data-mvlg="${esc(l.id)}">${esc(state.demo && l.id === curLeague() ? "Demo" : lgShort(l))}</button>`).join("")}
        <button type="button" class="pl-tool mv-feed-tg ${store.get("ffb.mvFeed") === "1" ? "active" : ""}" aria-pressed="${store.get("ffb.mvFeed") === "1"}" id="mv-feed-tg">${ic("list-details")} Scoring feed</button></div>
      <div class="mv-grid ${store.get("ffb.mvFeed") === "1" ? "with-feed" : ""}">${LEAGUES.filter((l) => on.includes(l.id)).map((l) => `<section class="mv-panel">${multiPanel(l)}</section>`).join("") || `<p class="muted">Pick at least one league above.</p>`}</div>`;
    setScope();
    el.querySelectorAll("[data-mvlg]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.mvlg, cur = multiLeagues();
      store.set("ffb.mvLeagues", JSON.stringify(cur.includes(id) ? cur.filter((x) => x !== id) : LEAGUES.map((l) => l.id).filter((x) => x === id || cur.includes(x))));
      renderMatchups();
    }));
    el.querySelectorAll("[data-mvopen]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.mvopen === curLeague()) { state.openMatchup = +b.dataset.mb; state.muScope = "league"; store.set("ffb.muScope", "league"); renderMatchups(); pageTo(0); }
      else openOtherLeagueGame(b.dataset.mvopen, +b.dataset.mb, "league");
    }));
    $("mv-feed-tg").addEventListener("click", () => { store.set("ffb.mvFeed", store.get("ffb.mvFeed") === "1" ? null : "1"); renderMatchups(); });
    el.querySelectorAll("[data-mvfeed]").forEach((f) => f.addEventListener("click", (e) => {
      if (!e.target.closest(".mf-more")) return;
      const all = (state.mvFeedMax ||= {});
      all[f.dataset.mvfeed] = (all[f.dataset.mvfeed] || 10) + 20;
      keepState(el, renderMatchups);
    }));
    el.querySelectorAll("[data-mvteam]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.mvteam === curLeague()) openPickTeam();
      else if (!state.demo) switchLeague(b.dataset.mvteam, "").then(() => openPickTeam());
    }));
    fitNames(el);
    updateStickies();
    return;
  }
  const sel = w.matchups.find((m) => m.id === state.openMatchup);
  const list = scope === "mine" ? LEAGUES.map((l) => leagueBlock(l, true)).join("") : leagueCards();
  el.innerHTML = `<div class="section-head"><h2>Week ${w.week} matchups ${statusBadge(w.status)}</h2><span class="muted small hide-phone">${label}</span></div>
    <div class="${split ? "mu-split" : "mu-stack"}">
      <div class="mu-list mu-cards">${LEAGUES.length > 1 ? scopeSeg(scope) : ""}${list}</div>
      <div class="${split ? "mu-pane" : "mu-detail"}" id="mu-pane">${sel ? matchupDetail(sel, true) : `<p class="muted">Pick a matchup.</p>`}</div>
      <aside class="card mu-feed" id="mu-feed">${sel ? scoringFeed(sel) : ""}</aside>
    </div>
    <p class="muted small show-phone mu-note">${label}</p>`;
  fitNames(el);
  setScope();
  crossClick();
  $("mu-feed")?.addEventListener("click", (e) => {
    if (!e.target.closest("#mf-more")) return;
    state.feedMax = (state.feedMax || 60) + 60;
    $("mu-feed").innerHTML = scoringFeed(w.matchups.find((x) => x.id === state.openMatchup));
  });
  el.querySelectorAll(".mini-tile[data-mu], .lg-card[data-mb]:not([data-lg])").forEach((c) => c.addEventListener("click", () => {
    const m = w.matchups.find((x) => x.id === +(c.dataset.mu || c.dataset.mb));
    if (!m?.away || state.openMatchup === m.id) return;
    state.openMatchup = m.id;
    el.querySelectorAll(".mini-tile[data-mu], .lg-card[data-mb]:not([data-lg])").forEach((b) => b.classList.toggle("selected", b === c));
    const pane = $("mu-pane");
    pane.innerHTML = matchupDetail(m, true);
    state.feedMax = 0;
    $("mu-feed").innerHTML = scoringFeed(m);
    pane.scrollTop = 0;
    pane.classList.remove("swap");
    void pane.offsetWidth; // restart the fade
    pane.classList.add("swap");
    fitNames(pane);
    updateStickies();
  }));
  updateStickies();
}
// ---------- Matchups on phones (laid out like the ESPN app) ----------
// A bar of every game that slides sideways (League Scores first), and under it either the league
// summary (all matchups as stacked cards) or one matchup. Swipe the matchup header to go to the next game.
const shortOwner = (n = "") => { const p = String(n).trim().split(/\s+/); return p.length > 1 ? `${p[0][0]}. ${p.slice(1).join(" ")}` : n; };
function streakHtml(id) {
  const r = state.base.raw.teams?.find((t) => String(t.id) === String(id))?.record?.overall;
  if (!r?.streakLength || !r.streakType) return "";
  const k = r.streakType === "WIN" ? "W" : r.streakType === "LOSS" ? "L" : "T";
  return ` <span class="${k === "W" ? "pos" : k === "L" ? "neg" : ""}">(${k}${r.streakLength})</span>`;
}
// Swipe (and game bar) order: your game first, then the rest in order, and League Scores always last.
const muOrder = () => {
  const ids = state.week.matchups.filter((m) => m.away).map((m) => m.id), me = String(myTeamId() || "");
  const i = Math.max(0, state.week.matchups.filter((m) => m.away).findIndex((m) => [m.home.teamId, m.away.teamId].map(String).includes(me)));
  return [...ids.slice(i), ...ids.slice(0, i), "league"];
};
function renderMatchupsPhone(el, label) {
  const w = state.week, st = w.status, cur = state.openMatchup;
  const pre = (m) => st === "upcoming" || (!m.home.score && !m.away.score);
  const val = (sd, m) => (pre(m) ? f1(sd.proj) : f2(sd.score));
  const games = w.matchups.filter((m) => m.away);
  // A score with its win chance underneath (none once the week is final).
  const sc = (v, wp) => (st === "final" || wp == null ? `<b>${v}</b>` : `<span class="mb-sc"><b>${v}</b><i>${pct(wp)}</i></span>`);
  const chip = (m) => (m.id === cur
    ? `<button type="button" class="mb-chip on" data-mb="${m.id}">${logoImg(team(m.home.teamId), 22)}<span class="vs">vs</span>${logoImg(team(m.away.teamId), 22)}</button>`
    : `<button type="button" class="mb-chip ${pre(m) ? "proj" : ""}" data-mb="${m.id}" ${pre(m) ? `title="Projected"` : ""}>${logoImg(team(m.home.teamId), 20)}${sc(val(m.home, m), m.wp)}<span class="vs">vs</span>${sc(val(m.away, m), 1 - m.wp)}${logoImg(team(m.away.teamId), 20)}</button>`);
  const bar = `<div class="mu-bar" id="mu-bar">${muOrder().map((id) => (id === "league" ? `<button type="button" class="mb-chip lg ${cur === "league" ? "on" : ""}" data-mb="league">${ic("calendar")} League scores</button>` : chip(games.find((m) => m.id === id)))).join("")}</div>`;
  const sel = games.find((m) => m.id === cur);
  el.innerHTML = `${bar}<div class="mu-detail" id="mu-body">${sel ? matchupDetail(sel, true) : leagueSummary()}</div>
    <p class="muted small mu-note">${label}</p>`;
  el.querySelectorAll("[data-mb]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.mb === "league" ? "league" : +b.dataset.mb;
    if (id !== state.openMatchup) pickMatchup(id, muOrder().indexOf(id) > muOrder().indexOf(state.openMatchup) ? 1 : -1);
  }));
  // Keep the chosen chip in view (gliding there after a change).
  const bx = $("mu-bar"), on = bx.querySelector(".on");
  if (state.muBarSmooth) bx.scrollLeft = state.muBarPrev ?? 0;
  if (on) bx.scrollTo({ left: Math.max(0, on.offsetLeft - (bx.clientWidth - on.offsetWidth) / 2), behavior: state.muBarSmooth ? "smooth" : "auto" });
  state.muBarSmooth = false;
  fitNames(el);
  updateStickies();
  preloadMatchups();
}
// Team names stay on one line: shrink the text until it fits (down to a floor), then trim with "…".
function fitNames(root) {
  requestAnimationFrame(() => root.querySelectorAll(".mx-team-id strong, .lg-id strong, .er-pick strong, .er-id > strong").forEach((n) => {
    n.style.fontSize = "";
    let size = parseFloat(getComputedStyle(n).fontSize);
    const floor = size * 0.72;
    while (n.scrollWidth > n.clientWidth + 1 && size > floor) { size -= 0.5; n.style.fontSize = `${size}px`; }
  }));
}
addEventListener("resize", () => { if (state.tab === "matchups") fitNames($("view-matchups")); });
// The stacked cards on their own (the Matchup list on computers), the open game highlighted.
function leagueCards() {
  const html = leagueSummary().replace(/^[\s\S]*?<div class="lg-list">/, "").replace(/<\/div>\s*$/, "");
  return html.replace(new RegExp(`class="lg-card ([^"]*)" data-mb="${state.openMatchup}"`), `class="lg-card $1 selected" data-mb="${state.openMatchup}"`);
}
// One matchup as a score card (home over away; side by side on computers, with a small win-chance bar
// until the week is final). `lg` tags cards from another league (the Matchup tab's My teams / All leagues).
function scoreCard(m, w, lg = "", selected = false) {
  const st = w.status, me = String(myTeamId());
  const row = (sd, lead) => {
    const t = team(sd.teamId);
    return `<div class="lg-row ${lead === false ? "trail" : ""}">${logoImg(t, 40)}<div class="lg-id"><strong>${esc(t.name)}</strong><span>${esc(shortOwner(t.owner))} <i>|</i> ${recordStr(t)}${streakHtml(sd.teamId)}</span></div>
      <div class="lg-pts"><strong>${st === "upcoming" ? f1(sd.proj) : f2(sd.score)}</strong><small>${st === "upcoming" ? "proj" : f1(st === "live" ? sd.liveProj : sd.proj)}</small></div></div>`;
  };
  if (!m.away) return `<div class="lg-card bye">${row(m.home, null)}<div class="muted small lg-bye">Bye</div></div>`;
  const lead = st === "upcoming" || m.home.score === m.away.score ? null : m.home.score > m.away.score;
  const mine = [m.home.teamId, m.away.teamId].map(String).includes(me);
  const wp = st !== "final" && m.wp != null ? `<div class="lg-wp"><span>${pct(m.wp)}</span><span class="mt-wp"><i style="width:${m.wp * 100}%"></i></span><span>${pct(1 - m.wp)}</span></div>` : "";
  return `<button type="button" class="lg-card ${mine ? "mine" : ""} ${selected ? "selected" : ""}" data-mb="${m.id}" ${lg ? `data-lg="${esc(lg)}"` : ""}>${row(m.home, lead == null ? null : lead)}${row(m.away, lead == null ? null : !lead)}${wp}</button>`;
}
// All matchups as stacked cards; tap one to open it.
function leagueSummary() {
  const w = state.week;
  return `<div class="mu-swipe mu-lghead"><strong>Week ${w.week} scoreboard</strong> ${statusBadge(w.status)}</div><div class="lg-list">${w.matchups.map((m) => scoreCard(m, w)).join("")}</div>`;
}

// ---------- Matchups across your leagues (computers and tablets) ----------
// The Matchup tab can list just this league's games, your game in every league ("My teams"), or every
// league's games side by side ("All leagues"). Other leagues load in the background (this week's
// scores and your team there) and refresh about once a minute while games are on.
const curLeague = () => (state.demo ? LEAGUES[0].id : String(state.leagueId || LEAGUES[0].id));
const lgShort = (l) => l.label.replace(/\s*League\s*$/i, "");
// Run `fn` as if `x` were the league on screen (team names, records, "my team").
function inLeague(x, fn) {
  if (!x || x.id === curLeague()) return fn();
  const keep = { leagueId: state.leagueId, base: state.base, owner: state.owner, week: state.week };
  Object.assign(state, { leagueId: x.id, base: x.base, owner: x.owner, week: x.week || state.week });
  try { return fn(); } finally { Object.assign(state, keep); }
}
// `prev`: what's already loaded for this week. A refresh during games only re-reads the scores.
async function loadOtherLeague(id, wk, prev) {
  const get = async (views, sp, live) => {
    if (state.demo) return window.DemoLeague.response(views, sp);
    const q = new URLSearchParams({ leagueId: id });
    views.forEach((v) => q.append("view", v));
    if (sp) q.set("scoringPeriodId", sp);
    if (live) q.set("live", "1"); // the short cache used while games are on
    const res = await fetch(`/api/espn?${q}`);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.message || "Couldn't load this league.");
    return body;
  };
  if (prev?.base && prev.week && prev.wk === wk) {
    const x = { ...prev, at: Date.now() };
    const raw = await get(["mBoxscore", "mMatchupScore", "mRoster"], prev.week.sp, prev.week.status === "live");
    x.week = inLeague(x, () => buildWeek(raw, prev.week.week));
    return x;
  }
  const base = buildBase(await get(["mTeam", "mSettings", "mStatus", "mMatchupScore"]));
  if (state.demo) base.raw.siteOwnerTeamIds = [String(Object.keys(base.teams)[LEAGUES.findIndex((l) => l.id === id) * 2] || "")]; // a different "your team" in each pretend league
  const week = Math.min(wk, base.weeks);
  const x = { id, base, at: Date.now(), wk };
  // Signed in with ESPN: which team is yours there.
  if (!state.demo && signedInHere()) {
    const d = await fetch(`/api/roster/session?${new URLSearchParams({ leagueId: id, season: base.season })}`).then((r) => r.json()).catch(() => null);
    if (d) x.owner = { key: `${base.raw?.id || id}:${base.season}`, data: d };
  }
  const raw = await get(["mBoxscore", "mMatchupScore", "mRoster"], base.scoringPeriodFor(week));
  x.week = inLeague(x, () => buildWeek(raw, week));
  return x;
}
function ensureOtherLeagues() {
  const wk = state.week.week, all = (state.xl ||= {});
  for (const l of LEAGUES) {
    if (l.id === curLeague()) continue;
    const x = all[l.id];
    // While games are on: every 20 seconds, like the league on screen.
    const stale = !x || (x.wk !== wk && !x.loading) || (!x.loading && x.week?.status === "live" && Date.now() - x.at > 20e3) || (x.error && Date.now() - x.at > 60e3);
    if (!stale || x?.loading) continue;
    all[l.id] = { ...(x?.wk === wk ? x : {}), loading: true };
    const base = state.base;
    loadOtherLeague(l.id, wk, x?.wk === wk && !x.error ? x : null)
      .then((d) => { all[l.id] = d; })
      .catch((e) => { all[l.id] = { id: l.id, error: e.message, at: Date.now(), wk }; })
      .finally(() => { if (state.base === base && state.tab === "matchups" && (state.muScope || "league") !== "league") keepState($("view-matchups"), renderMatchups); });
  }
  return all;
}
// One league's block: its name, then your game (My teams) or every game (All leagues).
function leagueBlock(l, onlyMine) {
  const cur = l.id === curLeague();
  const x = cur ? { id: l.id, base: state.base, week: state.week } : state.xl?.[l.id];
  const head = `<div class="mu-lg-head"><strong>${esc(state.demo && cur ? "Demo League" : l.label)}</strong>${x?.week ? statusBadge(x.week.status) : ""}</div>`;
  if (!x?.week) return `${head}${x?.error ? `<p class="muted small">${esc(x.error)}</p>` : `<div class="loading small"><span class="spinner"></span> Loading…</div>`}`;
  return inLeague(x, () => {
    const w = x.week, me = String(myTeamId() || "");
    const list = onlyMine ? w.matchups.filter((m) => [m.home?.teamId, m.away?.teamId].map(String).includes(me)) : w.matchups;
    if (onlyMine && !list.length) return `${head}<button type="button" class="lg-card lg-pick-team" data-lg="${esc(l.id)}" data-pickin="1">Select your team in ${esc(lgShort(l))} ›</button>`;
    return head + list.map((m) => scoreCard(m, w, cur ? "" : l.id, cur && m.id === state.openMatchup)).join("");
  });
}
const scopeSeg = (scope) => `<div class="seg mu-scope" role="tablist">${[["mine", "My teams"], ["league", state.demo ? "Demo" : lgShort(LEAGUES.find((l) => l.id === curLeague()) || { label: "This league" })], ["all", "Multiview"]]
  .map(([k, l]) => `<button type="button" role="tab" data-scope="${k}" class="${scope === k ? "active" : ""}">${esc(l)}</button>`).join("")}</div>`;
// Multiview: which leagues to show (saved on this device; all of them to start).
function multiLeagues() {
  let ids = null;
  try { ids = JSON.parse(store.get("ffb.mvLeagues") || "null"); } catch { /* use all */ }
  return Array.isArray(ids) ? ids.filter((id) => LEAGUES.some((l) => l.id === id)) : LEAGUES.map((l) => l.id);
}
// One league in Multiview: its name, then your matchup there as the full breakdown.
function multiPanel(l) {
  const cur = l.id === curLeague();
  const x = cur ? { id: l.id, base: state.base, week: state.week } : state.xl?.[l.id];
  const name = esc(state.demo && cur ? "Demo League" : l.label);
  if (!x?.week) return `<div class="mv-head"><strong>${name}</strong></div>${x?.error ? `<p class="muted small">${esc(x.error)}</p>` : `<div class="loading small"><span class="spinner"></span> Loading…</div>`}`;
  return inLeague(x, () => {
    const me = String(myTeamId() || ""), m = x.week.matchups.find((mm) => [mm.home?.teamId, mm.away?.teamId].map(String).includes(me));
    const head = (extra = "") => `<div class="mv-head"><strong>${name}</strong>${statusBadge(x.week.status)}${extra}</div>`;
    if (!m) return `${head()}<button type="button" class="lg-card lg-pick-team" data-mvteam="${esc(l.id)}">Select your team in ${esc(lgShort(l))} ›</button>`;
    if (!m.away) return `${head()}<p class="muted">${esc(team(m.home.teamId).name)} has a bye this week.</p>`;
    // With the feed switched on: its newest plays beside the breakdown (10 to start, more on request).
    const feed = store.get("ffb.mvFeed") === "1" ? `<div class="card mv-feed" data-mvfeed="${esc(l.id)}">${scoringFeed(m, state.mvFeedMax?.[l.id] || 10)}</div>` : "";
    return `${head(`<button type="button" class="linkish mv-open" data-mvopen="${esc(l.id)}" data-mb="${m.id}">Open ›</button>`)}${feed ? `<div class="mv-body">${matchupDetail(m, true)}${feed}</div>` : matchupDetail(m, true)}`;
  });
}
// A card from another league: switch to it and open that game.
function openOtherLeagueGame(lg, mb, scope) {
  state.muScope = scope;
  store.set("ffb.muScope", scope);
  if (state.demo) { state.openMatchup = mb; renderMatchups(); return; } // the demo's "other leagues" are the demo again
  const go = switchLeague(lg, "");
  state.pendingOpen = mb;
  pageTo(0);
  return go;
}
// Open a game (or the league summary) and slide it in from the side it came from.
function pickMatchup(id, dir) {
  state.muBarPrev = $("mu-bar")?.scrollLeft ?? 0;
  state.muBarSmooth = true;
  state.openMatchup = id;
  renderMatchups();
  const body = $("mu-body");
  if (body && dir) { body.classList.remove("slide-left", "slide-right"); void body.offsetWidth; body.classList.add(dir > 0 ? "slide-left" : "slide-right"); }
  const bar = $("mu-bar"), top = document.querySelector(".topbar")?.getBoundingClientRect().height || 0;
  if (bar && bar.getBoundingClientRect().top < top) pageTo(pageY() + bar.getBoundingClientRect().top - top - 8);
}
const muHtml = (id) => { const m = state.week.matchups.find((x) => x.id === id); return id === "league" ? leagueSummary() : m ? matchupDetail(m, true) : ""; };
function muNeighbor(dir) {
  const o = muOrder(), i = Math.max(0, o.indexOf(state.openMatchup));
  return o[(i + dir + o.length) % o.length];
}
const muCached = (id) => { const c = state.muPre?.[id]; return c && c.week === state.week && Date.now() - c.at < 20e3 ? c.html : muHtml(id); };
function preloadMatchups() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  idle(() => {
    if (state.tab !== "matchups" || !state.week || MU_SPLIT.matches) return;
    state.muPre = {};
    for (const d of [1, -1]) { const id = muNeighbor(d); state.muPre[id] = { html: muHtml(id), at: Date.now(), week: state.week }; }
  });
}
function stepMatchup(dir) {
  const order = muOrder(), i = Math.max(0, order.indexOf(state.openMatchup));
  pickMatchup(order[(i + dir + order.length) % order.length], dir);
}

// Small matchup tile: both fantasy teams with their scores (projections before kickoff) and the win chance.
function matchupTile(m) {
  const st = state.week.status;
  if (!m.away) return `<button type="button" class="mini-tile bye" disabled><div class="mt-row"><span class="mt-team">${logoImg(team(m.home.teamId), 18)}${esc(team(m.home.teamId).abbrev)}</span><span class="mt-score">Bye</span></div></button>`;
  const pre = st === "upcoming" || (!m.home.score && !m.away.score); // nobody's played yet: projections
  const val = (sd) => (pre ? f1(sd.proj) : f2(sd.score));
  const lead = pre ? null : m.home.score > m.away.score ? "home" : m.away.score > m.home.score ? "away" : null;
  const row = (sd, key) => `<div class="mt-row ${lead === key ? "lead" : lead ? "trail" : ""}"><span class="mt-team">${logoImg(team(sd.teamId), 18)}<span>${esc(team(sd.teamId).abbrev)}</span></span><span class="mt-score">${val(sd)}</span></div>`;
  const foot = st === "final" ? "Final" : `<span class="mt-wp"><i style="width:${m.wp * 100}%"></i></span>${pct(m.wp)}–${pct(1 - m.wp)}`;
  return `<button type="button" class="mini-tile ${state.openMatchup === m.id ? "selected" : ""} ${pre ? "proj" : ""}" data-mu="${m.id}">${row(m.home, "home")}${row(m.away, "away")}<div class="mt-foot">${foot}</div></button>`;
}
// ---------- Sticky condensed score bar (phones) ----------
// While you scroll down an open matchup or live game, a slim score bar sticks under the top bar until
// that matchup/game has scrolled past. The bar sits in a zero-height sticky holder right after the
// full header; it shows once that header is out of view.
const stickBar = (html) => `<div class="stick-anchor"><div class="stick-bar">${html}</div></div>`;
let stickyRaf = 0;
function updateStickies() {
  cancelAnimationFrame(stickyRaf);
  stickyRaf = requestAnimationFrame(() => {
    const topH = document.querySelector(".topbar")?.getBoundingClientRect().height || 0;
    document.documentElement.style.setProperty("--top-h", `${Math.round(topH)}px`);
    if (MU_SPLIT.matches) return;
    document.querySelectorAll(".view:not([hidden]) .stick-anchor").forEach((a) => {
      const src = a.previousElementSibling, box = a.parentElement;
      if (!src || !box) return;
      const open = !box.classList.contains("game") || box.classList.contains("open");
      const show = open && src.getBoundingClientRect().bottom < topH && box.getBoundingClientRect().bottom > topH + 48;
      a.classList.toggle("show", show);
    });
  });
}
addEventListener("scroll", updateStickies, { passive: true });
addEventListener("resize", updateStickies);

// ---------- Long tables scroll with the page ----------
// Player tables are no longer a box you scroll inside: the page scrolls, and while a table's header row
// is out of view a copy of it floats under the top bar (lined up with the columns, following sideways
// scrolling, and clickable to sort). Wide tables still scroll sideways on their own.
const floatHeads = new Map(); // table frame -> { el, thead, sig, src, dst }
let floatRaf = 0;
function updateFloatHeads() {
  cancelAnimationFrame(floatRaf);
  floatRaf = requestAnimationFrame(() => {
    const topH = document.querySelector(".topbar")?.getBoundingClientRect().height || 0;
    const wraps = [...document.querySelectorAll("main .view:not([hidden]) .table-wrap")].filter((w) => w.querySelector(":scope > table.pt-table > thead"));
    for (const [w, f] of floatHeads) if (!wraps.includes(w) || !w.isConnected) { f.el.remove(); floatHeads.delete(w); }
    for (const w of wraps) {
      const table = w.querySelector(":scope > table"), thead = table.tHead, r = w.getBoundingClientRect(), hh = thead.getBoundingClientRect().height;
      let f = floatHeads.get(w);
      if (!(r.top < topH && r.bottom > topH + hh + 12)) { if (f) f.el.hidden = true; continue; }
      const sig = `${table.offsetWidth}:${w.clientWidth}:${thead.textContent}`;
      if (!f || f.thead !== thead || f.sig !== sig) {
        f?.el.remove();
        const el = document.createElement("div");
        el.className = "float-head";
        const t = table.cloneNode(false), h = thead.cloneNode(true);
        t.style.width = `${table.offsetWidth}px`;
        t.style.tableLayout = "fixed";
        t.appendChild(h);
        el.appendChild(t);
        document.body.appendChild(el);
        const src = [...thead.querySelectorAll("th")], dst = [...h.querySelectorAll("th")];
        dst.forEach((th, i) => { th.style.width = `${src[i].getBoundingClientRect().width}px`; th.style.top = "auto"; });
        el.addEventListener("click", (e) => { const th = e.target.closest("th"); if (th) src[dst.indexOf(th)]?.click(); });
        f = { el, thead, sig };
        floatHeads.set(w, f);
      }
      f.el.hidden = false;
      Object.assign(f.el.style, { top: `${topH}px`, left: `${r.left + w.clientLeft}px`, width: `${w.clientWidth}px` });
      f.el.scrollLeft = w.scrollLeft;
    }
  });
}
addEventListener("scroll", updateFloatHeads, { passive: true, capture: true }); // capture: tables' own sideways scrolling too
addEventListener("resize", updateFloatHeads);

// Computers (1000px and wider): player cards and chat dock on the right, sidebars on Players and League,
// a side rail on Roster and Live. Phones keep their own layout. Redraw when crossing the line.
const DESK = matchMedia("(min-width: 1000px)");
DESK.addEventListener?.("change", () => { if (state.week) render(); if (state.base) renderLeagueSelect(); });
// Three columns on Live (games | the game | your players) need 1300px; below that it's two.
const WIDE = matchMedia("(min-width: 1300px)");
WIDE.addEventListener?.("change", () => { if (state.week && state.tab === "live") render(); });
// Wide screens get the side-by-side Matchups layout; redraw when crossing the breakpoint.
const MU_SPLIT = matchMedia("(min-width: 900px)");
MU_SPLIT.addEventListener?.("change", () => { if ((state.tab === "matchups" || state.tab === "live") && state.week) render(); });

// Slide a .collapse panel open or closed; closed panels can't be tabbed into.
function setOpen(panel, open) {
  panel.classList.toggle("open", open);
  panel.toggleAttribute("inert", !open);
}

// One team's half of a matchup card. The home team sits on the left (over the left end of
// the win-chance bar) and the away team on the right, mirrored.
function cardSide(s, color, status, isWinner, right) {
  const t = team(s.teamId);
  const sub = status === "final" ? `proj ${f1(s.proj)}` : status === "live" ? `proj ${f1(s.liveProj)}` : "projected";
  const big = status === "upcoming" ? f1(s.proj) : f2(s.score);
  return `<div class="mc-side ${right ? "right" : ""} ${isWinner === true ? "winner" : isWinner === false ? "loser" : ""}">
    <div class="mc-id">${logoImg(t, 34)}<span class="mc-swatch" style="background:${color}"></span></div>
    <strong class="mc-name">${esc(t.name)}</strong>
    <span class="mc-owner">${esc(t.owner)} · ${recordStr(t)}</span>
    <span class="mc-score">${big}</span><small class="mc-proj">${sub}</small>
  </div>`;
}

// Live matchup breakdown: under each team, how many starters are playing now and how many have yet to play.
// (Players on bye or ruled out don't count as "yet to play".)
function onFieldLine(m) {
  const counts = (s) => {
    let now = 0, left = 0;
    for (const p of s.starters) {
      const g = gameStatusOf(p);
      if (g?.state === "in") now++;
      else if (g?.state === "pre" && !WONT_PLAY.test(p.injury || "")) left++;
    }
    return `<span><strong>${now}</strong> playing</span><span><strong>${left}</strong> yet to play</span>`;
  };
  return `<div class="mc-onfield"><div>${counts(m.home)}</div><div class="right">${counts(m.away)}</div></div>`;
}


// withHead = false when the breakdown opens under its matchup card, which already shows the teams,
// scores and win chance.
// ---------- Play-by-play fantasy points ----------
// Each play of a game turned into fantasy points for the starters in it, under the league's scoring:
// the yards and catch on a 6-yard reception, the sack a QB takes, a missed extra point, a D/ST sack, and
// the D/ST tier changes when the other team scores or gains yards. Read from ESPN's play text
// ("(Shotgun) D.Maye pass short right to R.Stevenson to CHI 31 for 19 yards (J.Johnson).").
const PA_TIER_IDS = [[0, 89], [6, 90], [13, 91], [17, 92], [21, 121], [27, 122], [34, 123], [45, 124], [Infinity, 125]];
const YA_TIER_IDS = [[99, 128], [199, 129], [299, 130], [349, 131], [399, 132], [449, 133], [499, 134], [549, 135], [Infinity, 136]];
const YD_BONUS = { pass: [[400, 18], [300, 17]], rush: [[200, 38], [100, 37]], rec: [[200, 57], [100, 56]] };
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// "Amon-Ra St. Brown" -> matches "A.St. Brown"; "A.J. Brown" -> "A.Brown"; "Kenneth Walker III" -> "K.Walker".
// When a teammate shares the initial and last name (Bijan and Brian Robinson), ESPN writes one of them
// with more letters ("Bi.Robinson"): `mates` are the names on the player's team that game, `text` all its plays.
function playName(name, mates = [], text = "") {
  const key = (n) => { const ps = String(n).replace(/\s+(Jr\.?|Sr\.?|II|III|IV|V)$/i, "").trim().split(/\s+/); return ps.length < 2 ? null : { first: ps[0], last: ps.slice(1).join(" ") }; };
  const me = key(name);
  if (!me) return null;
  const last = reEsc(me.last).replace(/\\\.\s*/g, "\\.\\s?");
  const exact = (pre) => `(?<![A-Za-z.])${reEsc(pre)}\\.\\s?${last}(?![A-Za-z])`;
  const twin = mates.some((n) => { const k = key(n); return k && n !== name && k.last === me.last && k.first[0] === me.first[0]; });
  if (!twin) return `(?<![A-Za-z.])${reEsc(me.first[0])}[A-Za-z']*\\.(?:[A-Z]\\.)?\\s?${last}(?![A-Za-z])`;
  for (let k = me.first.length; k >= 2; k--) if (new RegExp(exact(me.first.slice(0, k))).test(text)) return exact(me.first.slice(0, k));
  return exact(me.first[0]);
}
// ESPN sometimes swaps a scoring play's play-by-play text for its scoring-summary line, with full names:
// "Darren Waller 50 Yd pass from Bryce Young (Ryan Fitzgerald PAT blocked)". Rewritten in play-by-play form
// so the reader below handles it: "B.Young pass to D.Waller for 50 yards, TOUCHDOWN. R.Fitzgerald extra point is BLOCKED."
const abbrName = (n) => { const ps = n.trim().split(/\s+/); return ps.length < 2 ? n.trim() : `${ps[0][0]}.${ps.slice(1).join(" ")}`; };
function fromSummary(text) {
  const m = /^(.+?) (\d+) Yds? (pass from (.+?)|Run|Field Goal)(?: \((.*)\))?\.?$/i.exec(String(text || "").trim());
  if (!m) return text;
  const [, who, n, kind, qb, after = ""] = m;
  let out = /^pass/i.test(kind) ? `${abbrName(qb)} pass to ${abbrName(who)} for ${n} yards, TOUCHDOWN.`
    : /^run/i.test(kind) ? `${abbrName(who)} rush for ${n} yards, TOUCHDOWN.`
    : `${abbrName(who)} ${n} yard field goal is GOOD.`;
  const k = /^(.+?) (Kick|PAT blocked|PAT failed)$/i.exec(after);
  if (k) out += ` ${abbrName(k[1])} extra point is ${/kick/i.test(k[2]) ? "GOOD" : /blocked/i.test(k[2]) ? "BLOCKED" : "No Good"}.`;
  const tp = /^(.+?) Pass to (.+?) for Two-Point Conversion$/i.exec(after), tr = /^(.+?) (?:Run|Rush) for Two-Point Conversion$/i.exec(after);
  if (tp) out += ` TWO-POINT CONVERSION ATTEMPT. ${abbrName(tp[1])} pass to ${abbrName(tp[2])}. ATTEMPT SUCCEEDS.`;
  else if (tr) out += ` TWO-POINT CONVERSION ATTEMPT. ${abbrName(tr[1])} rushes. ATTEMPT SUCCEEDS.`;
  return out;
}
function playPoints(box, starters, items) {
  const T = box?.teams || {}, home = T.home?.proId, away = T.away?.proId;
  if (!box?.plays?.length || home == null) return [];
  const byId = new Map(items.map((i) => [i.statId, i]));
  const val = (id, p) => { const it = byId.get(id); return it ? Number(it.pointsOverrides?.[p.posId === 16 ? 16 : p.slotId] ?? it.points) || 0 : 0; };
  // Play text spells a few teams its own way ("HST 35", "RECOVERED by CLV-").
  const TXT = { HOU: "HST", CLE: "CLV", BAL: "BLT", LAR: "LA", ARI: "ARZ", WSH: "WAS" };
  const abbr = { [home]: TXT[T.home.abbr] || T.home.abbr, [away]: TXT[T.away.abbr] || T.away.abbr };
  const fgId = (d) => (d >= 60 && byId.has(201) ? 201 : d >= 50 ? (byId.has(198) ? 198 : 74) : d >= 40 ? 77 : 80);
  const tierOf = (tiers, n) => tiers.find(([max]) => n <= max)[1];
  const bonusOf = (tiers, n) => tiers.find(([at]) => n >= at)?.[1] ?? null;
  const yds = (s) => { const m = s.match(/for (-?\d+) yards?|for no gain/); return m ? Number(m[1] || 0) : 0; };
  const allText = box.plays.map((x) => x.text).join("\n");
  const mates = (proId) => (box.players?.[proId === home ? "home" : "away"] || []).flatMap((c) => c.rows.map((r) => r.name));
  const who = starters.filter(({ p }) => p.proId === home || p.proId === away)
    .map((s) => ({ ...s, re: s.p.posId === 16 ? null : playName(s.p.name, mates(s.p.proId), allText), run: { pass: 0, rush: 0, rec: 0, kr: 0, pr: 0, pa: 0, ya: 0 } }));
  const out = [];
  for (const pl of box.plays) {
    // Drop formation notes, "L.Newman reported in as eligible." (or "L.Borom and S.Gill-Howard reported in as
    // eligible.") and "Direct snap to R.Harvey." from the front.
    const lead = (s) => s.trim().replace(/^((\([^)]*\)|\S+(?:,? (?:and )?\S+)*? reported in as eligible\.|Direct snap to \S+?\.(?=\s))\s*)+/, "");
    let t = lead(fromSummary(pl.text));
    const rev = t.lastIndexOf("REVERSED.");
    if (rev >= 0) t = lead(t.slice(rev + 9));
    const noPlay = /No Play/i.test(t);
    const [main, two = ""] = t.split(/TWO-POINT CONVERSION ATTEMPT\.?/i);
    const twoOk = /ATTEMPT SUCCEEDS/i.test(two);
    const kick = /^\S+ (kicks|punts)\b/.test(main) ? (/^\S+ punts/.test(main) ? "punt" : "kick") : null;
    const hasBall = kick ? (pl.off === home ? away : home) : pl.off; // who runs the play (receives a kick)
    const turnAt = main.search(/INTERCEPTED|FUMBLES/), tdAt = main.search(/TOUCHDOWN(?! NULLIFIED)/);
    const lostTo = main.match(/FUMBLES[^]*?recovered by ([A-Z]{2,3})-/i)?.[1];
    const fumLost = /FUMBLES/.test(main) && lostTo && lostTo !== abbr[hasBall];
    const turnover = /INTERCEPTED/.test(main) || fumLost;
    const offTD = tdAt >= 0 && (turnAt < 0 || tdAt < turnAt || !turnover);
    const defTD = tdAt >= 0 && turnover && tdAt > turnAt;
    const scrimmage = !kick && !/^\S+ (\d+ yard field goal|extra point)/i.test(main);
    // A holding call on the offense during the play: the yards only count up to the spot of the foul.
    // A botched snap the offense falls on and then runs a play from: score the play that followed.
    const act = main.match(/FUMBLES, (?:and recovers|recovered by ([A-Z]{2,3})-\S+) at [^.]*?\d+\.\s+(\S+ (?:pass|sacked|scrambles|left|right|up|to)\b.*)$/);
    const play = act && (!act[1] || act[1] === abbr[hasBall]) ? act[2] : main;
    const playYds = (() => {
      const y = yds(play), own = abbr[hasBall];
      // "for 44 yards, TOUCHDOWN NULLIFIED by Penalty ... Offensive Holding ... enforced at CIN 39": the run
      // started 44 yards from the goal line, so he's credited with the yards up to the foul (5 here).
      const nul = play.match(/for (\d+) yards?, TOUCHDOWN NULLIFIED[^]*?PENALTY on ([A-Z]{2,3})-[^]*?enforced at (?:([A-Z]{2,3}) )?(\d+)/);
      if (nul && nul[2] === own) { const toGoal = nul[3] === own ? 100 - Number(nul[4]) : Number(nul[4]); return Math.max(0, Number(nul[1]) - toGoal); }
      const pen = play.match(/PENALTY on ([A-Z]{2,3})-.*?enforced at (?:([A-Z]{2,3}) )?(\d+)/);
      const end = play.match(/(?:to|at) (?:([A-Z]{2,3}) )?(\d+) for (-?\d+) yards?/);
      if (!pen || pen[1] !== own || !end) return y;
      const pos = (tm, n) => (!tm || tm === own ? Number(n) : 100 - Number(n)); // yards from the offense's goal line
      const e = pos(end[1], end[2]), f = pos(pen[2], pen[3]);
      return f < e ? f - (e - Number(end[3])) : y;
    })();
    const gained = [];
    for (const s of who) {
      const { p, re, run } = s, adds = [], what = [];
      let pts = 0;
      const add = (id, n = 1) => { pts += val(id, p) * n; };
      const bonus = (k, before, after) => { const a = bonusOf(YD_BONUS[k], before), b = bonusOf(YD_BONUS[k], after); if (a !== b) { pts += (b ? val(b, p) : 0) - (a ? val(a, p) : 0); what.push(b ? `${YD_BONUS[k].find(([, id]) => id === b)[0]}-yd bonus` : "Yardage bonus lost"); } };
      if (p.posId === 16) {
        // D/ST: plays against the other team's offense, its own kick returns, and the tiers.
        const D = p.proId, opp = D === home ? away : home;
        if (!run.started) {
          // ESPN starts a D/ST at its best tiers (no points, no yards allowed) and takes points away as they're given up.
          run.started = true;
          const b = val(tierOf(PA_TIER_IDS, 0), p) + val(tierOf(YA_TIER_IDS, 0), p);
          if (b) { pts += b; what.push("Kickoff: no points or yards allowed yet"); }
        }
        if (!noPlay) {
          if (hasBall === opp && !kick) {
            if (/ sacked /.test(main)) { add(99); what.push("Sack"); }
            if (/INTERCEPTED/.test(main)) { add(95); what.push("Interception"); if (defTD) { add(103); what.push("Return TD"); } }
            if (/SAFETY/.test(main)) { add(98); what.push("Safety"); }
          }
          if (hasBall === opp) {
            if (/FUMBLES \((?!Aborted)/.test(main)) { add(106); what.push("Forced fumble"); }
            if (fumLost && lostTo === abbr[D]) { add(96); what.push("Fumble recovery"); if (defTD) { add(104); what.push("Return TD"); } }
          }
          // A return TD only if it comes after the block (not the touchdown before a blocked extra point).
          if (pl.off === opp && /BLOCKED/i.test(main)) { add(97); what.push("Blocked kick"); if (tdAt > main.search(/BLOCKED/i)) { add(93); what.push("Return TD"); } }
          if (kick && hasBall === D && !/BLOCKED/i.test(main)) {
            const k = kick === "punt" ? "pr" : "kr", y = playYds, per = (n) => Math.floor(n / 25);
            const before = run[k]; run[k] += y;
            const steps = per(run[k]) - per(before);
            if (steps) { add(kick === "punt" ? 119 : 117, steps); what.push(`${kick === "punt" ? "Punt" : "Kick"} return yards: ${run[k]}`); }
            if (tdAt >= 0 && !fumLost) { add(kick === "punt" ? 102 : 101); what.push(`${kick === "punt" ? "Punt" : "Kick"} return TD`); }
          }
          // Yards allowed: the other team's runs, completions and sacks (as ESPN's total yards counts them).
          if (hasBall === opp && scrimmage && !/incomplete|INTERCEPTED|spiked/.test(main) && /for (-?\d+ yards?|no gain)/.test(main)) {
            const a = tierOf(YA_TIER_IDS, run.ya); run.ya += playYds;
            const b = tierOf(YA_TIER_IDS, run.ya);
            if (a !== b) { pts += val(b, p) - val(a, p); what.push(`Yards allowed: ${run.ya}`); }
          }
        }
        const allowed = D === home ? pl.away : pl.home;
        if (allowed != null && allowed !== run.pa) {
          const a = tierOf(PA_TIER_IDS, run.pa), b = tierOf(PA_TIER_IDS, allowed);
          run.pa = allowed;
          if (a !== b) { pts += val(b, p) - val(a, p); what.push(`Points allowed: ${allowed}`); }
        }
      } else if (re && !noPlay) {
        const N = re, has = (x) => new RegExp(x).test(play);
        // Yards after a lateral count for the passer, and as receiving yards for whoever took the lateral.
        const lat = play.match(/Lateral to (\S+) .*?for (-?\d+) yards?/i), latY = lat ? Number(lat[2]) : 0;
        const y = playYds;
        if (has(`^${N} pass`) && !/spiked/.test(main)) {
          if (/INTERCEPTED/.test(main)) { add(20); what.push("Interception thrown"); }
          else if (!/incomplete/.test(main) && / to /.test(main)) {
            add(3, y + latY); const b = run.pass; run.pass += y + latY; bonus("pass", b, run.pass);
            if (offTD) { add(4); if (y + latY >= 40) add(15); if (y + latY >= 50) add(16); }
            what.unshift(`${offTD ? "TD pass" : "Completion"}, ${y + latY} yds`);
          }
        }
        if (has(`pass [^.]*?to ${N}`) && !/incomplete|INTERCEPTED/.test(main)) {
          add(53); add(42, y); const b = run.rec; run.rec += y; bonus("rec", b, run.rec);
          if (offTD && !lat) { add(43); if (y >= 40) add(45); if (y >= 50) add(46); }
          what.unshift(`${offTD && !lat ? "TD catch" : "Catch"}, ${y} yds`);
        }
        if (lat && new RegExp(N).test(lat[1]) && !/incomplete|INTERCEPTED/.test(play)) {
          add(42, latY); const b = run.rec; run.rec += latY; bonus("rec", b, run.rec);
          if (offTD) { add(43); if (latY >= 40) add(45); if (latY >= 50) add(46); }
          what.push(`${offTD ? "TD on a lateral" : "Lateral"}, ${latY} yds`);
        }
        if (scrimmage && has(`^${N} (?!pass|sacked|spiked)`)) {
          add(24, y); const b = run.rush; run.rush += y; bonus("rush", b, run.rush);
          if (offTD) { add(25); if (y >= 40) add(35); if (y >= 50) add(36); }
          what.unshift(`${offTD ? "TD run" : /kneels/.test(main) ? "Kneel" : "Run"}, ${y} yds`);
        }
        if (has(`^${N} sacked`)) { add(64); what.push("Sacked"); }
        // The ball carrier fumbles ("...for 5 yards (C.Schwesinger). FUMBLES (C.Schwesinger), RECOVERED by CLV-T.Campbell"),
        // or someone named does ("J.Majors FUMBLES at PHI 43").
        const carrier = (has(`pass [^.]*?to ${N}`) && !/incomplete|INTERCEPTED/.test(main)) || (scrimmage && has(`^${N} (?!pass|spiked)`));
        if (has(`${N} FUMBLES`) || (carrier && /[).] FUMBLES/.test(main))) { add(68); if (fumLost) { add(72); what.push("Fumble lost"); } }
        const fg = main.match(new RegExp(`${N} (\\d+) yard field goal is (GOOD|No Good|BLOCKED)`, "i"));
        if (fg) { const d = Number(fg[1]); if (/GOOD/i.test(fg[2]) && !/no good/i.test(fg[2])) { add(fgId(d)); what.push(`${d}-yd field goal`); } else { add(85); what.push(`Missed ${d}-yd field goal`); } }
        const xp = main.match(new RegExp(`${N} extra point is (GOOD|No Good|BLOCKED|Aborted)`, "i"));
        if (xp) { if (/^good$/i.test(xp[1])) { add(86); what.push("Extra point"); } else { add(88); what.push("Missed extra point"); } }
        // The returner is the one who goes "for 86 yards, TOUCHDOWN" (not the kicker in the extra point after it).
        if (kick && hasBall === p.proId && tdAt >= 0 && has(`\\. ${N} [^.]*?for \\d+ yards?, TOUCHDOWN`)) { add(kick === "punt" ? 102 : 101); what.push("Return TD"); }
        if (twoOk) {
          if (new RegExp(`^\\s*${N} pass`).test(two)) { add(19); what.push("Two-point pass"); }
          else if (new RegExp(`to ${N}`).test(two)) { add(44); what.push("Two-point catch"); }
          else if (new RegExp(`^\\s*${N} `).test(two)) { add(26); what.push("Two-point run"); }
        }
      }
      if (Math.abs(pts) >= 0.005) gained.push({ p, t: s.t, pts, what: what.join(" · ") });
    }
    if (gained.length) out.push({ pl, who: gained });
  }
  // D/ST yards allowed: the play-by-play tally drifts a little from ESPN's official total (penalties, laterals,
  // aborted snaps) and the tier is scored on the official number, so settle up against the box score's total.
  const ty = (box.teamStats || []).find((x) => x.label === "Total yards"), lastPl = box.plays[box.plays.length - 1];
  for (const s of who) {
    if (s.p.posId !== 16 || !ty || !s.run.started) continue;
    const official = Number(ty[s.p.proId === home ? "away" : "home"]);
    if (!Number.isFinite(official)) continue;
    const a = tierOf(YA_TIER_IDS, s.run.ya), b = tierOf(YA_TIER_IDS, official);
    if (a !== b) out.push({ pl: lastPl, who: [{ p: s.p, t: s.t, pts: val(b, s.p) - val(a, s.p), what: `Yards allowed: ${official} (official total)` }] });
  }
  // Kick and punt return yards the same way (a holding call during a return, a muff), from the box score's
  // return totals for the D/ST's team: a point per 25 yards.
  for (const s of who) {
    if (s.p.posId !== 16 || !s.run.started) continue;
    for (const [key, statId, k, label] of [["kickReturns", 117, "kr", "Kick"], ["puntReturns", 119, "pr", "Punt"]]) {
      const cat = (box.players?.[s.p.proId === home ? "home" : "away"] || []).find((c) => c.key === key);
      const yi = cat?.labels?.indexOf("YDS") ?? -1;
      if (!cat || yi < 0) continue;
      const official = cat.rows.reduce((n, x) => n + (Number(x.stats?.[yi]) || 0), 0);
      const steps = Math.floor(official / 25) - Math.floor(s.run[k] / 25);
      if (steps) out.push({ pl: lastPl, who: [{ p: s.p, t: s.t, pts: val(statId, s.p) * steps, what: `${label} return yards: ${official} (official total)` }] });
    }
  }
  return out;
}

// Computers, Matchup tab: every play that changed a starter's points in the selected matchup (both
// teams, D/ST included), newest first.
function scoringFeed(m, maxRows) {
  if (!m?.away) return "";
  const head = `<h3>Scoring feed</h3>`, { rows, loading, started } = feedRows(m);
  if (!started) return `${head}<p class="muted small">No starters have played yet this week.</p>`;
  if (!rows.length) return `${head}${loading ? `<div class="loading small"><span class="spinner"></span> Loading plays…</div>` : `<p class="muted small">No points scored by these starters yet.</p>`}`;
  const max = maxRows || state.feedMax || 60;
  return `${head}<div class="mf-list">${rows.slice(0, max).map(feedItem).join("")}</div>${rows.length > max ? `<button type="button" class="linkish mf-more" id="mf-more">Show more</button>` : ""}`;
}
// One play in a scoring feed: when, the score, each starter's points from it and why, and ESPN's play text.
function feedItem({ pl, who, d }) {
  const A = d.teams.away, H = d.teams.home;
  const pts = (n) => `<span class="mf-pts ${n < 0 ? "neg" : "pos"}">${n < 0 ? "−" : "+"}${f2(Math.abs(n))}</span>`;
  return `<div class="mf-item ${who.some((x) => myRow(x.t.id)) ? "my-row" : ""}">
    <div class="mf-top muted">${qtr(pl.period)} ${esc(pl.clock)} · ${esc(A.abbr)} ${pl.away ?? ""} @ ${esc(H.abbr)} ${pl.home ?? ""}</div>
    ${who.map(({ p, t, pts: n, what }) => `<div class="mf-who">${logoImg(t, 18)}${plinkNm(p)}${pts(n)}</div><div class="mf-what">${esc(what)}</div>`).join("")}
    <div class="mf-text small muted">${esc(pl.text)}</div></div>`;
}
// Live games: every play that changed points for a fantasy starter in this game (any team in the league),
// newest first. It refreshes with the box score while the game is on; once it's over, anything the plays
// don't account for shows as one adjustment line per player, as on the Matchup tab.
function liveFeedPanel(g, L) {
  const wrap = (html) => `<div class="bx-panel lf-panel">${html}</div>`;
  ensureBox(g);
  const d = state.boxes?.[g.id];
  if (!d || d === "loading") return wrap(`<div class="loading small"><span class="spinner"></span> Loading plays…</div>`);
  if (d.error) return wrap(`<p class="small muted">${esc(d.error)}</p>`);
  const pros = [g.home.proId, g.away.proId];
  const starters = L.players.filter((p) => p.teamId && p.slotId != null && p.slotId !== BENCH && p.slotId !== IR && pros.includes(p.proId)).map((p) => ({ p, t: team(p.teamId) }));
  if (!starters.length) return wrap(`<p class="small muted">No fantasy starters in this game.</p>`);
  const found = playPoints(d, starters, state.base.raw.settings?.scoringSettings?.scoringItems || []);
  const rows = found.map((x) => ({ ...x, d })).reverse();
  if (g.state === "post") {
    const last = d.plays?.[d.plays.length - 1] || { period: 4, clock: "0:00" }, adj = [];
    for (const { p, t } of starters) {
      if (p.pts == null) continue;
      const rest = Math.round((p.pts - sum(found.flatMap((x) => x.who.filter((w) => w.p.id === p.id)), (w) => w.pts)) * 100) / 100;
      if (Math.abs(rest) >= 0.05) adj.push({ p, t, pts: rest, what: "Official scoring adjustment" });
    }
    if (adj.length) rows.unshift({ pl: { ...last, text: "After the game: ESPN's official points differ from the plays below (a stat correction, or a play the feed couldn't read)." }, who: adj, d });
  }
  if (!rows.length) return wrap(`<p class="small muted">No fantasy points scored by starters in this game yet.</p>`);
  return wrap(`<p class="small muted lf-note">Every play that changed a fantasy starter's points in this game, newest first.</p><div class="mf-list lf-list">${rows.map(feedItem).join("")}</div>`);
}
const qtr = (n) => (n > 4 ? "OT" : `Q${n}`);
// Every play that changed a starter's points in matchup `m`, newest first (the box scores load in the
// background; the feed and its popups redraw when they arrive).
function feedRows(m, byPro) {
  const gs = byPro || ensureGameStatus()?.byPro || {}, items = state.base.raw.settings?.scoringSettings?.scoringItems || [];
  const games = new Map(); // game id -> { g, starters: [{ p, t }] }
  for (const s of [m.home, m.away]) for (const p of s.starters) {
    const g = gs[p.proId];
    if (!g || g.state === "pre") continue;
    if (!games.has(g.id)) games.set(g.id, { g, starters: [] });
    games.get(g.id).starters.push({ p, t: team(s.teamId) });
  }
  const rows = [], lg = curLeague();
  let loading = false;
  for (const { g, starters } of games.values()) {
    ensureBox(g, () => refreshFeeds(m, lg));
    const d = state.boxes?.[g.id];
    if (!d || d === "loading") { loading = true; continue; }
    // Opponent and score from this player's side, as on the game line ("@DAL 21-17").
    const side = (proId) => (d.teams?.home?.proId === proId ? "home" : "away");
    const found = playPoints(d, starters, items);
    let lastAt = 0;
    found.forEach((x, i) => {
      const [mm, ss] = (x.pl.clock || "0:00").split(":").map(Number);
      const at = Date.parse(x.pl.wall) || Date.parse(g.date) + ((x.pl.period - 1) * 15 + (15 - (mm || 0) - (ss || 0) / 60)) * 3 * 60e3;
      lastAt = Math.max(lastAt, at);
      rows.push({ ...x, at, i, d, side });
    });
    // Once the game is over, anything the plays above don't account for (a stat correction, a play the reader
    // couldn't follow) shows as one line per player, so the feed adds up to ESPN's official score.
    if (g.state === "post") for (const { p, t } of starters) {
      if (p.actual == null) continue;
      const rest = Math.round((p.actual - sum(found.flatMap((x) => x.who.filter((w) => w.p.id === p.id)), (w) => w.pts)) * 100) / 100;
      if (Math.abs(rest) < 0.05) continue;
      const last = d.plays?.[d.plays.length - 1] || { period: 4, clock: "0:00" };
      rows.push({ pl: { ...last, text: "After the game: ESPN's official points for this player differ from the plays above (a stat correction, or a play the feed couldn't read)." },
        who: [{ p, t, pts: rest, what: "Official scoring adjustment" }], at: lastAt + 1, i: 1e6, d, side });
    }
  }
  rows.sort((a, b) => b.at - a.at || b.i - a.i);
  return { rows, loading, started: games.size > 0 };
}
// A game's plays arrived: redraw the feed column and any feed/TD popup open for this matchup.
function refreshFeeds(m, lg) {
  // The Weekly recap replays finished games: redraw it once their plays are in.
  if (state.tab === "managers" && !state.recapRedraw) {
    state.recapRedraw = setTimeout(() => { state.recapRedraw = 0; if (state.tab === "managers") keepState($("view-managers"), renderManagers); }, 300);
  }
  // Multiview with feeds: redraw the panels (once, however many games' plays arrive together).
  if (state.tab === "matchups" && state.muScope === "all" && store.get("ffb.mvFeed") === "1" && !state.mvFeedRedraw) {
    state.mvFeedRedraw = setTimeout(() => { state.mvFeedRedraw = 0; if (state.tab === "matchups" && state.muScope === "all") keepState($("view-matchups"), renderMatchups); }, 300);
  }
  if (lg === curLeague() && state.tab === "matchups" && state.openMatchup === m.id && $("mu-feed")) $("mu-feed").innerHTML = scoringFeed(m);
  const pop = state.mxPop;
  if (pop && pop.m.id === m.id && pop.lg === lg && !$("pts-modal").hidden && !$("pts-body").querySelector(".tn-pop")) { // not while writing a taunt
    $("pts-body").innerHTML = inLeague(lg === curLeague() ? null : state.xl?.[lg], () => (pop.kind === "td" ? tdPopHtml(m) : scoringFeed(m)));
    placePts();
  }
}
// Who scored the touchdowns, each team on its own side: the brief detail from the scoring feed.
function tdPopHtml(m) {
  const { rows, loading } = feedRows(m);
  // Taunts: on your own team's touchdowns, when you're signed in (they go out as you, in ESPN chat).
  const own = ensureOwner(), mine = own?.signedIn && !state.demo ? [m.home, m.away].find((s) => s && (own.teams || []).map(String).includes(String(s.teamId))) : null;
  const col = (s, right) => {
    const ids = new Set(s.starters.map((p) => String(p.id))), t = team(s.teamId), list = [];
    for (const x of [...rows].reverse()) for (const w of x.who) {
      if (!ids.has(String(w.p.id))) continue;
      const td = w.what.split(" · ").filter((z) => /TD/.test(z));
      if (!td.length) continue;
      const key = `${curLid()}|${m.id}|${w.p.id}|${x.pl.period}|${x.pl.clock}`;
      const taunt = mine === s && m.away ? (tauntSent(key) ? `<span class="td-taunt done">Taunted ✓</span>`
        : `<button type="button" class="td-taunt" data-taunt="${esc(key)}" data-tp="${esc(shortName(w.p.name))}" data-tw="${esc(td.join(", "))}">🔥 Taunt</button>`) : "";
      list.push(`<div class="td-it"><strong>${esc(shortName(w.p.name))}</strong><span>${esc(td.join(", "))}</span><small class="muted">${qtr(x.pl.period)} ${esc(x.pl.clock)}</small>${taunt}</div>`);
    }
    return `<div class="td-col ${right ? "right" : ""}"><div class="td-h">${right ? "" : logoImg(t, 20)}<strong>${sum(s.starters, (p) => p.tds || 0)} TD</strong>${right ? logoImg(t, 20) : ""}</div>
      ${list.join("") || (loading ? `<span class="spinner"></span>` : `<p class="muted small">None</p>`)}</div>`;
  };
  return `<div class="td-pop">${col(m.home, false)}${col(m.away, true)}</div>`;
}
// The TD counter and the feed button (phones, and Multiview panels) open popups just under them.
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tdpop], [data-feedpop]");
  if (!b) return;
  const lg = b.dataset.lg, x = lg === curLeague() ? null : state.xl?.[lg];
  const w = x ? x.week : state.week, m = w?.matchups.find((mm) => mm.id === +b.dataset.mu);
  if (!m) return;
  const kind = b.dataset.tdpop != null ? "td" : "feed";
  if (state.mxPop?.anchor === b && !$("pts-modal").hidden) { closePts(); return; } // tap again to close
  state.feedMax = 0;
  showPop(b, "down");
  state.mxPop = { kind, m, lg, anchor: b };
  $("pts-body").innerHTML = inLeague(x, () => (kind === "td" ? tdPopHtml(m) : scoringFeed(m)));
  $("pts-modal").querySelector(".pts-card").classList.toggle("wide", kind === "feed");
  placePts();
});

// ---------- Taunts (like ESPN's) ----------
// After one of your players scores, the 🔥 Taunt button in the TD popup opens a few ready-made lines (filled in
// with the player, the play and your opponent), editable, sent as an ESPN chat direct message to your opponent
// (reusing your DM with them, or starting one), or posted in league chat. Each touchdown can be taunted once.
const tauntSent = (key) => { try { return !!JSON.parse(localStorage.getItem("ffb.taunts") || "{}")[key]; } catch { return false; } };
const markTaunt = (key) => { try { const o = JSON.parse(localStorage.getItem("ffb.taunts") || "{}"); o[key] = Date.now(); const keep = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 200); localStorage.setItem("ffb.taunts", JSON.stringify(Object.fromEntries(keep))); } catch { /* private mode */ } };
async function tauntReq(route, body) {
  const lid = curLid(), season = state.base.season;
  const r = body ? await fetch(`/api/roster/${route}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ leagueId: lid, season, ...body }) })
    : await fetch(`/api/roster/${route}?${new URLSearchParams({ leagueId: lid, season })}`);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`);
  return d;
}
function tauntLines(player, play, oppTeam, oppFirst, myScore, oppScore) {
  const who = oppFirst || oppTeam;
  const lead = myScore > oppScore ? `${f2(myScore)}–${f2(oppScore)}, by the way.` : `Coming for you: ${f2(myScore)}–${f2(oppScore)}.`;
  return [
    `🔥 ${player} just took it to the house. ${lead}`,
    `🏈 TOUCHDOWN ${player}! Might want to check on your lineup, ${who}.`,
    `😂 ${player} says hi. Your defense is more of a suggestion, ${who}.`,
    `🧹 ${play} for ${player}. Start warming up the broom.`,
    `📈 Six more for me. Thoughts and prayers, ${who}.`,
    `🍿 Just sitting here watching ${player} cook. Enjoy the show, ${who}.`,
  ];
}
function openTaunt(btn) {
  const pop = state.mxPop, m = pop?.m;
  if (!m) return;
  const own = ensureOwner(), mine = [m.home, m.away].find((s) => s && (own?.teams || []).map(String).includes(String(s.teamId)));
  const opp = mine === m.home ? m.away : m.home;
  if (!mine || !opp) return;
  const key = btn.dataset.taunt, player = btn.dataset.tp, play = btn.dataset.tw, oppTeam = team(opp.teamId).name;
  const body = $("pts-body");
  let first = "", where = "dm";
  const draw = () => {
    const lines = tauntLines(player, play, oppTeam, first, mine.score ?? 0, opp.score ?? 0);
    body.innerHTML = `<div class="tn-pop">
      <div class="tn-head"><button type="button" class="linkish tn-back">‹ Back</button><strong>🔥 Taunt ${esc(first || oppTeam)}</strong></div>
      <p class="small muted tn-what">${esc(player)} · ${esc(play)}</p>
      <div class="tn-lines">${lines.map((l, i) => `<button type="button" class="tn-line" data-i="${i}">${esc(l)}</button>`).join("")}</div>
      <textarea class="tn-text" rows="3" maxlength="500" placeholder="Pick one above or write your own">${esc(lines[0])}</textarea>
      <div class="seg tn-where" role="group" aria-label="Send to"><button type="button" data-w="dm" class="${where === "dm" ? "active" : ""}">To ${esc(first || "your opponent")}</button><button type="button" data-w="league" class="${where === "league" ? "active" : ""}">League chat</button></div>
      <button type="button" class="tn-send">Send taunt</button>
      <p class="small muted tn-note">${where === "dm" ? `Goes to ${esc(first || oppTeam)} as an ESPN chat message, from you.` : "Posted in your league's ESPN chat, from you."}</p>
    </div>`;
    const ta = body.querySelector(".tn-text");
    body.querySelector(".tn-back").addEventListener("click", () => { body.innerHTML = tdPopHtml(m); placePts(); });
    body.querySelectorAll(".tn-line").forEach((b) => b.addEventListener("click", () => { ta.value = lines[+b.dataset.i]; body.querySelectorAll(".tn-line").forEach((x) => x.classList.toggle("on", x === b)); }));
    body.querySelectorAll(".tn-where button").forEach((b) => b.addEventListener("click", () => { const keep = ta.value; where = b.dataset.w; draw(); body.querySelector(".tn-text").value = keep; }));
    body.querySelector(".tn-send").addEventListener("click", async (e) => {
      const text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      const send = e.currentTarget;
      send.disabled = true; send.textContent = "Sending…";
      try {
        const d = await tauntReq("chat");
        if (where === "league") {
          const lc = (d.topics || []).find((x) => x.type === "CHAT_ALL_MEMBERS");
          if (!lc) throw new Error("Couldn't find your league chat.");
          await tauntReq("chatsend", { topic: lc.id, text });
        } else {
          const mem = (d.members || []).find((x) => String(x.teamId) === String(opp.teamId));
          if (!mem) throw new Error(`Couldn't find ${oppTeam}'s manager in ESPN chat.`);
          const dm = (d.topics || []).find((x) => x.type === "CHAT_DIRECT_MESSAGE" && x.members?.length === 1 && String(x.members[0].teamId) === String(opp.teamId));
          if (dm) await tauntReq("chatsend", { topic: dm.id, text });
          else await tauntReq("chatnew", { members: [mem.id], text });
        }
        markTaunt(key);
        body.innerHTML = `<div class="tn-pop tn-done"><div class="tn-big">🔥</div><strong>Taunt sent${where === "dm" ? ` to ${esc(first || oppTeam)}` : " to league chat"}</strong><button type="button" class="linkish tn-back">‹ Back to touchdowns</button></div>`;
        body.querySelector(".tn-back").addEventListener("click", () => { body.innerHTML = tdPopHtml(m); placePts(); });
        placePts();
      } catch (err) {
        send.disabled = false; send.textContent = "Send taunt";
        flash(`Couldn't send the taunt: ${esc(err.message)}`, "err", 5000);
      }
    });
    placePts();
  };
  draw();
  // Your opponent's first name, from ESPN chat's member list, to make it personal.
  tauntReq("chat").then((d) => { const mem = (d.members || []).find((x) => String(x.teamId) === String(opp.teamId)); if (mem?.first && body.querySelector(".tn-pop:not(.tn-done)")) { const keep = body.querySelector(".tn-text")?.value; const wasDefault = keep === tauntLines(player, play, oppTeam, "", mine.score ?? 0, opp.score ?? 0)[0]; first = mem.first; draw(); if (!wasDefault && keep != null) body.querySelector(".tn-text").value = keep; } }).catch(() => {});
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("#pts-body [data-taunt]");
  if (!b) return;
  e.stopPropagation();
  openTaunt(b);
});

function matchupDetail(m, withHead = true) {
  const { home, away } = m, st = state.week.status;
  if (!away) return "";
  const H = team(home.teamId), A = team(away.teamId);
  // Pair starters by lineup slot.
  const slots = [...new Set([...home.starters, ...away.starters].map((p) => p.slotId))].sort((a, b) => SLOT_DISPLAY.indexOf(a) - SLOT_DISPLAY.indexOf(b));
  const rows = [];
  for (const slot of slots) {
    const h = home.starters.filter((p) => p.slotId === slot), a = away.starters.filter((p) => p.slotId === slot);
    for (let i = 0; i < Math.max(h.length, a.length); i++) rows.push([h[i], SLOT[slot], a[i]]);
  }
  ensureGameStatus(); // NFL scores, clocks, possession and red zone for this week
  // One player's half of a row, ESPN-style: name / game line / stat line, with points and projection
  // on the inside edge. The right-hand team is mirrored.
  const side = (p, right, bench = false) => {
    if (!p) return `<div class="mx-side ${right ? "right" : ""} empty"><span class="muted small">Empty</span></div>`;
    const pts = p.played ? ptsLink(p.id, state.week.sp, f1(p.actual)) : st === "final" ? f1(p.actual) : "–";
    const oprk = p.opp?.rank ? ` <span class="mx-oprk">${oprkChip(p)}</span>` : "";
    return `<div class="mx-side ${right ? "right" : ""} ${gsState(p)}">
      <div class="mx-info">
        <div class="mx-name">${plinkNm(p)}${(bench || FLEX_SLOTS.has(p.slotId) || p.slotId === 7) && p.pos ? `<span class="mx-bpos">${esc(p.pos)}</span>` : ""}${injBadge(p)}</div>
        <div class="mx-game">${gameLineHtml(p)}${oprk}</div>
        <div class="mx-stats" ${p.short ? `title="${esc(p.line)}"` : ""}>${p.short ? esc(p.short) : "&nbsp;"}</div>
      </div>
      <div class="mx-pts"><div class="mx-score">${pts}</div><div class="mx-proj">${projHtml(p)}</div></div>
    </div>`;
  };
  const row = ([h, slot, a], bench) => `<div class="mx-row ${bench ? "bench" : ""}">${side(h, false, bench)}<div class="mx-slot">${slot || ""}</div>${side(a, true, bench)}</div>`;
  // Bench and IR paired separately (bench with bench, IR with IR), each labeled for what it is.
  const pairUp = (pick, label) => {
    const h = home.bench.filter(pick), a = away.bench.filter(pick);
    return Array.from({ length: Math.max(h.length, a.length) }, (_, i) => [h[i], label, a[i]]);
  };
  const benchRows = pairUp((p) => p.slotId !== IR, "BE"), irRows = pairUp((p) => p.slotId === IR, "IR");
  const bn = benchRows.length;

  // Header: each team on its own side, scores, then each side's win probability.
  const wpH = m.wp, wpA = 1 - m.wp;
  const headSide = (s, t, right) => `<div class="mx-team ${right ? "right" : ""}">
      ${logoImg(t, 44)}
      <div class="mx-team-id"><strong>${esc(t.name)}${poSeed(t.id)}</strong><span class="muted small">${esc(t.owner)} · ${recordStr(t)}${streakHtml(t.id)}</span></div>
      <div class="mx-total">${st === "upcoming" ? f1(s.proj) : f2(s.score)}<small>${st === "upcoming" ? "projected" : `proj ${f1(st === "live" ? s.liveProj : s.proj)}`}</small></div>
    </div>`;
  const wpBar = (v, color, right) => `<div class="mx-wp ${right ? "right" : ""}"><span class="mx-wp-pct">${pct(v)}</span><div class="mx-wp-track"><div style="width:${v * 100}%;background:${color}"></div></div></div>`;

  return `<div class="card detail mx ${withHead ? "" : "attached"}">
    ${withHead ? `<div class="mx-top"><div class="mx-head">${headSide(home, H, false)}${headSide(away, A, true)}</div>
    <div class="mx-wps">${wpBar(wpH, "var(--home)", false)}<span class="mx-mid"><button type="button" class="mx-tds" data-tdpop data-mu="${m.id}" data-lg="${esc(curLeague())}" title="Who scored the touchdowns (passing TDs count)"><b>${sum(home.starters, (p) => p.tds || 0)}</b><span>TD</span><b>${sum(away.starters, (p) => p.tds || 0)}</b></button><button type="button" class="mx-feedbtn" data-feedpop data-mu="${m.id}" data-lg="${esc(curLeague())}" aria-label="Scoring feed" title="Scoring feed">${ic("list-details")}</button></span>${wpBar(wpA, "var(--away)", true)}</div>
    ${st === "live" ? onFieldLine(m) : ""}</div>
    ${stickBar(`<span class="sb-team">${logoImg(H, 18)}${esc(H.abbrev)}</span><strong>${st === "upcoming" ? f1(home.proj) : f2(home.score)}</strong><span class="sb-mid">${st === "final" ? "Final" : `${pct(wpH)}–${pct(wpA)}`}</span><strong>${st === "upcoming" ? f1(away.proj) : f2(away.score)}</strong><span class="sb-team">${esc(A.abbrev)}${logoImg(A, 18)}</span>`)}` : ""}
    ${m.playoff && m.tier && m.tier !== "WINNERS_BRACKET" ? `<div class="po-consol">${m.tier === "LOSERS_CONSOLATION_LADDER" ? "Consolation" : "Placement game"}</div>` : ""}
    <div class="mx-rows">${rows.map((r) => row(r, false)).join("")}</div>
    ${bn ? `<div class="mx-bench-head">Bench</div><div class="mx-rows">${benchRows.map((r) => row(r, true)).join("")}</div>` : ""}
    ${irRows.length ? `<div class="mx-bench-head">IR</div><div class="mx-rows">${irRows.map((r) => row(r, true)).join("")}</div>` : ""}
  </div>`;
}

// ---------- Players ----------
// Available players by default (free agents and waivers together), or everyone with "All players".
// "My team" slots your own players into the available list for easy comparison.
function renderPlayers() {
  ensureValues(); // trade values fill in when they arrive
  ensureUsage(); // snap counts and targets fill in when they arrive
  ensureGameStatus(); // game lines and live highlighting
  const el = $("view-players"), f = state.players, w = state.week;
  f.mode ||= "avail";
  f.sort ||= { key: "proj", dir: -1 };
  f.view ||= store.get("ffb.plview") === "sched" ? "sched" : "stats";
  const WK = f.view === "sched" ? ensureWeekly() : null;
  const d = faData();
  if (!d) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading players…</div>`; return; }
  if (d.error) { el.innerHTML = `<div class="banner">${esc(d.error)}</div>`; return; }
  const rostered = w.sides.flatMap((x) => x.players).map(rosteredRow);
  const onRoster = new Set(rostered.map((p) => String(p.id)));
  const avail = d.players.filter((p) => !onRoster.has(String(p.id))).map((p) => faRow(p, w));
  const me = String(myTeamId() || "");
  const W = ensureWatch();
  const pool = f.watch && W ? [...rostered, ...avail].filter((p) => W.has(String(p.id)))
    : f.mode === "all" ? [...rostered, ...avail]
    : f.mine && me ? [...avail, ...rostered.filter((p) => String(p.teamId) === me)] : avail;
  // Computers: the injury report is part of the table (its columns, and All / Injured / Healthy buttons).
  const desk = DESK.matches, D = desk ? ensureInjuries() : null;
  f.inj ||= "all";
  const K = D && !D.error ? injuryKit(D, w) : null, injMemo = new Map();
  const injOf = (p) => {
    const id = String(p.id);
    if (!K?.byId.has(id)) return null;
    if (!injMemo.has(id)) injMemo.set(id, K.enrich(K.byId.get(id)));
    return injMemo.get(id);
  };
  const hurt = (p) => (K ? K.byId.has(String(p.id)) : false) || (!!p.injury && !/^(ACTIVE|NORMAL)$/i.test(p.injury));
  const injCols = K ? K.cols.slice(1).map((c) => ({ ...c, key: `inj_${c.key}`,
    sort: (r) => { const x = injOf(r); return x ? (c.sort ? c.sort(x) : x[c.key]) : null; },
    render: (r) => { const x = injOf(r); return x ? (c.render ? c.render(x) : esc(x[c.key])) : `<span class="muted">–</span>`; } })) : [];
  // Search and NFL team on one line; Available / All / watch list / injuries; then the positions.
  const nick = (t) => NFL_NAMES[t].split(" ").pop();
  el.innerHTML = `<div class="pl-top"><div class="filters pl-search">${searchBox("pl-q", "Search players…", f.q)}
      <select id="pl-nfl" aria-label="NFL team"><option value="ALL">All teams</option>${Object.keys(NFL_NAMES).sort((a, b) => nick(a).localeCompare(nick(b))).map((t) => `<option value="${t}" ${f.nfl === t ? "selected" : ""}>${esc(nick(t))}</option>`).join("")}</select></div>
    ${playersNav(f.mode, me && !DESK.matches ? { on: !!f.mine && f.mode !== "all", off: f.mode === "all" } : null)}
    <div class="filters pl-filters">
      <div class="seg pl-view" id="pl-view" role="group" aria-label="Table" ${desk ? "" : "hidden"}>${[["stats", "Stats"], ["sched", "Schedule"]].map(([k, l]) => `<button type="button" data-v="${k}" class="${f.view === k ? "active" : ""}">${l}</button>`).join("")}</div>
      ${posSeg("pl-pos", f.pos, true)}
      ${desk ? `<div class="seg" id="pl-inj" role="group" aria-label="Injuries">${[["all", "All"], ["injured", "Injured"], ["healthy", "Healthy"]].map(([k, l]) => `<button type="button" data-i="${k}" class="${f.inj === k ? "active" : ""}">${l}</button>`).join("")}</div>` : ""}
    </div>
    ${me && DESK.matches ? `<label class="pl-mine ${f.mode === "all" ? "off" : ""}"><input type="checkbox" id="pl-mine" ${f.mine ? "checked" : ""} ${f.mode === "all" ? "disabled" : ""}> Include my team</label>` : ""}</div>
    <div class="pl-main"><div id="pl-list"></div>${fcCredit()}${nvCredit()}</div>`;
  const draw = () => {
    const q = f.q.toLowerCase();
    const inj = desk ? f.inj : "all";
    const rows = pool.filter((p) => posMatch(p.pos, f.pos) && (!f.nfl || f.nfl === "ALL" || PRO[p.proId] === f.nfl) && (!q || p.name.toLowerCase().includes(q))
      && (inj === "all" || (inj === "injured") === hurt(p)));
    if (inj === "healthy" && f.sort.key.startsWith("inj_")) f.sort = { key: "proj", dir: -1 };
    if (f.view === "sched") {
      // Week by week: opponent (colored by how tough that defense is on the position) and points, scored in
      // past weeks, projected from now on. This week's column is highlighted and scrolled into view.
      const cols = weekCols(WK);
      if (!cols.some((c) => c.key === f.sort.key) && !["name", "pos", "posRank"].includes(f.sort.key)) f.sort = { key: `wk${state.base.current}`, dir: -1 };
      drawPlayerTable($("pl-list"), ["player", ...(actTeam() ? ["act"] : []), ...(W ? ["watch"] : []), "pos", "posRank", ...cols], rows, f.sort, w.sp, "No players match those filters.");
      const wrap = $("pl-list").querySelector(".table-wrap"), th = wrap?.querySelector("th.wk-cur"), name = wrap?.querySelector("th.pt-player");
      if (wrap && th) wrap.scrollLeft = Math.max(0, th.offsetLeft - (name?.offsetWidth || 0) - th.offsetWidth * 2);
      return;
    }
    if (f.sort.key.startsWith("wk")) f.sort = { key: "proj", dir: -1 };
    drawPlayerTable($("pl-list"), ["player", ...(actTeam() ? ["act"] : []), ...(W ? ["watch"] : []), "pos", "opp", "proj", "pts", "ppg", "seasonPts", "own", "snap", "tgt", "rush", "rz", "pprRank", "posRank", "value", ...(inj === "healthy" ? [] : injCols)], rows, f.sort, w.sp,
      desk && inj !== "all" && !D ? "Loading the injury report…" : "No players match those filters.");
  };
  bindSearch("pl-q", (v) => { f.q = v; draw(); });
  $("pl-nfl").addEventListener("change", (e) => { f.nfl = e.target.value; draw(); });
  bindPosSeg("pl-pos", (v) => (f.pos = v), draw);
  $("pl-view").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    if (f.view === b.dataset.v) return;
    f.view = b.dataset.v; store.set("ffb.plview", f.view);
    renderPlayers();
  }));
  $("pl-inj")?.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    f.inj = b.dataset.i;
    $("pl-inj").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
    draw();
  }));
  $("pl-mine")?.addEventListener("change", (e) => { f.mine = e.target.checked; renderPlayers(); });
  draw();
}

// ---------- Watch list (your ESPN watch list, owner only) ----------
const watchTeam = () => (state.demo ? ensureOwner()?.teams?.[0] : ownerTeam());
function ensureWatch() {
  if (!watchTeam()) return null;
  const k = ownerKey(), c = state.watch;
  if (c?.key === k) return c.ids;
  if (state.demo) { state.watch = { key: k, ids: new Set() }; return state.watch.ids; }
  if (c?.loading !== k) {
    state.watch = { loading: k };
    fetch(`/api/roster/watchlist?${new URLSearchParams({ leagueId: String(state.base.raw?.id || state.leagueId || ""), season: state.base.season })}`)
      .then((r) => r.json()).then((d) => { state.watch = { key: k, ids: new Set((d.watchList || []).map(String)) }; })
      .catch(() => { state.watch = { key: k, ids: new Set() }; })
      .finally(() => { if (state.tab === "players") renderPlayers(); });
  }
  return null;
}
// How many on the list are available (not on anyone's roster), and how many there are in all.
function watchCounts() {
  const ids = ensureWatch();
  if (!ids) return null;
  const owned = new Set((state.week?.sides || []).flatMap((s) => s.players.map((p) => String(p.id))));
  return { avail: [...ids].filter((id) => !owned.has(id)).length, total: ids.size };
}
async function toggleWatch(id, on) {
  const ids = ensureWatch();
  if (!ids) return;
  id = String(id);
  on ? ids.add(id) : ids.delete(id);
  for (const b of document.querySelectorAll(`input[data-watch="${CSS.escape(id)}"]`)) b.checked = on;
  paintWatchCount();
  if (state.players.watch && state.tab === "players") renderPlayers();
  if (state.demo) return;
  try { await sendMove("watch", { teamId: Number(watchTeam()), playerId: Number(id), on }); }
  catch (err) {
    on ? ids.delete(id) : ids.add(id);
    for (const b of document.querySelectorAll(`input[data-watch="${CSS.escape(id)}"]`)) b.checked = !on;
    paintWatchCount();
    alert(err.message);
  }
}
document.addEventListener("change", (e) => { const b = e.target.closest("input[data-watch]"); if (b) toggleWatch(b.dataset.watch, b.checked); });
const watchBox = (id, label = "") => {
  const ids = ensureWatch();
  return ids ? `<label class="watch-box" title="Watch list"><input type="checkbox" data-watch="${esc(id)}" ${ids.has(String(id)) ? "checked" : ""}>${label}</label>` : "";
};
function paintWatchCount() {
  const c = watchCounts(), el = document.querySelector("[data-watchf] b");
  if (el && c) el.textContent = `${c.avail}/${c.total}`;
}

// The row at the top of Players and the Injury Report: Available | All players, and the Injury Report.
// Players: Available | All, then the watch list and (phones) the Injury Report as their own buttons, then
// (phones) a My team toggle that adds your own roster to the Available list.
const playersNav = (cur, mine) => {
  const c = watchCounts(), inj = !DESK.matches;
  return `<div class="pl-nav"><div class="seg pl-seg">${[["avail", "Available"], ["all", `<span class="nm-full">All players</span><span class="nm-short">All</span>`]].map(([k, l]) => `<button type="button" data-plm="${k}" class="${cur === k && !state.players.watch ? "active" : ""}">${l}</button>`).join("")}</div>
  ${`<div class="pl-tools">${c ? `<button type="button" data-watchf class="pl-tool ${state.players.watch ? "active" : ""}" title="Your watch list: available / total">${ic("eye")} <b>${c.avail}/${c.total}</b></button>` : ""}${inj ? `<button type="button" data-injr class="pl-tool" title="Injury Report" aria-label="Injury Report">${ic("first-aid-kit")}</button>` : ""}<button type="button" data-dvpopen class="pl-tool" title="Points allowed: what each defense gives up to each position" aria-label="Points allowed by defense">${ic("shield")}<span class="pt-lbl"> Vs defense</span></button>${inj && cur && state.tab === "players" ? `<button type="button" data-plsched class="pl-tool ${state.players.view === "sched" ? "active" : ""}" aria-pressed="${state.players.view === "sched"}" title="Week-by-week schedule and points" aria-label="Schedule view">${ic("calendar")}</button>` : ""}</div>`}
  ${mine ? `<button type="button" data-plmine class="pl-tool pl-mine-btn ${mine.on ? "active" : ""}" aria-pressed="${mine.on}" ${mine.off ? "disabled" : ""} title="Include your own team's players" aria-label="My team">${ic("user")}<span class="pt-lbl"> My team</span></button>` : ""}</div>`;
};
document.addEventListener("click", (e) => {
  const m = e.target.closest(".pl-nav [data-plm]"), inj = e.target.closest(".pl-nav [data-injr]");
  const wf = e.target.closest(".pl-nav [data-watchf]"), mb = e.target.closest(".pl-nav [data-plmine]");
  if (mb) { state.players.mine = !state.players.mine; renderPlayers(); return; }
  if (e.target.closest(".pl-nav [data-plsched]")) { state.players.view = state.players.view === "sched" ? "stats" : "sched"; store.set("ffb.plview", state.players.view); renderPlayers(); return; }
  if (wf) { state.players.watch = !state.players.watch; renderPlayers(); return; }
  if (m) { state.players.mode = m.dataset.plm; state.players.watch = false; if (state.tab === "players") renderPlayers(); else switchTab("players"); }
  else if (inj) openInjuryReport();
  else if (e.target.closest(".pl-nav [data-dvpopen]")) openDvp(state.players.pos, undefined);
});

// ---------- Players tab: Schedule view ----------
// Every week's points for the listed players (/api/weekly): scored in past weeks, ESPN's projection after.
function ensureWeekly(onReady) {
  const b = state.base, key = `${b.raw?.id || state.leagueId}:${b.season}:${b.current}`, c = state.weekly;
  if (c?.key === key) return c.data;
  if (onReady) (state.weeklyWaiters ||= []).push(onReady);
  if (state.demo) { state.weekly = { key, data: { players: {} } }; return state.weekly.data; }
  if (c?.loading !== key) {
    state.weekly = { loading: key };
    const last = Math.max(b.scoringPeriodFor(b.weeks), ...playoffPeriods().map((x) => x.sp));
    fetch(`/api/weekly?${new URLSearchParams({ leagueId: String(b.raw?.id || state.leagueId || ""), season: String(b.season), last: String(Math.min(18, last)) })}`)
      .then((r) => r.json()).then((d) => { state.weekly = { key, data: d.players ? d : { players: {} } }; })
      .catch(() => { state.weekly = { key, data: { players: {} } }; })
      .finally(() => {
        const w = state.weeklyWaiters || [];
        state.weeklyWaiters = [];
        w.forEach((f) => { try { f(); } catch { /* a card that has closed */ } });
        if (state.tab === "players") renderPlayers();
      });
  }
  return null;
}
const weeklyReady = () => new Promise((res) => { const d = ensureWeekly(() => res(state.weekly?.data)); if (d) res(d); });

// ---------- Boom or bust ----------
// Judged against the league, week by week. At each position, N = the starters every team fields there (flex
// spots shared out). A boom is a week in the top half of those starters (top N/2); a bust is a week outside
// the top N, a score nobody would want in a lineup. The lines come from every listed player's real scores.
function bbLines(WK) {
  if (!WK?.players) return null;
  if (state.bbFor === WK) return state.bb;
  const b = state.base, teams = Object.keys(b.teams).length, n = (k) => b.slotCounts?.[k] || 0;
  const N = { 1: teams * (n(0) + n(7)), 2: teams * (n(2) + n(3) / 2 + n(23) * 0.45), 3: teams * (n(4) + n(3) / 2 + n(5) / 2 + n(23) * 0.45),
    4: teams * (n(6) + n(5) / 2 + n(23) * 0.1), 5: teams * n(17), 16: teams * n(16) };
  const curSp = b.scoringPeriodFor(b.current), by = {};
  for (const pl of Object.values(WK.players)) for (const [sp, pts] of Object.entries(pl.a || {})) if (Number(sp) < curSp) ((by[pl.p] ||= {})[sp] ||= []).push(pts);
  const lines = {};
  for (const [pos, weeks] of Object.entries(by)) {
    const k = Math.max(2, Math.round(N[pos] || teams));
    for (const [sp, list] of Object.entries(weeks)) {
      if (list.length < k) continue;
      list.sort((x, y) => y - x);
      (lines[pos] ||= {})[sp] = { boom: list[Math.ceil(k / 2) - 1], bust: list[k - 1] };
    }
  }
  state.bbFor = WK; state.bb = lines;
  return lines;
}
// One player's games (scoring period -> points), each called boom / ok / bust.
function boomBust(posId, byWeek, WK) {
  const L = bbLines(WK)?.[posId];
  if (!L) return null;
  const list = Object.entries(byWeek || {}).map(([sp, pts]) => ({ sp: Number(sp), pts, line: L[sp] })).filter((w) => w.line && w.pts != null)
    .map((w) => ({ ...w, k: w.pts >= w.line.boom ? "boom" : w.pts < w.line.bust ? "bust" : "ok" })).sort((a, b) => a.sp - b.sp);
  if (!list.length) return null;
  const c = (k) => list.filter((w) => w.k === k).length;
  return { n: list.length, boom: c("boom") / list.length, bust: c("bust") / list.length, list };
}
// One square per week so far: boom / solid / bust for games he played, a hollow X for a game his team
// played without him (injured, inactive, benched), and a "B" for his team's bye.
const bbWeeks = (bb, proId, played) => {
  const b = state.base, last = b.scoringPeriodFor(b.current) - 1, sched = state.week?.nfl?.sched?.[proId];
  const byWk = new Map(bb.list.map((w) => [w.sp, w])), on = new Set(played.map(Number)), out = [];
  for (let sp = 1; sp <= last; sp++) {
    const w = byWk.get(sp);
    if (w) out.push({ sp, k: w.k, w });
    else if (on.has(sp)) out.push({ sp, k: "ok" });
    else if (sched && !sched[sp]) out.push({ sp, k: "bye" });
    else out.push({ sp, k: "dnp" });
  }
  return out;
};
const bbStrip = (bb, proId, played) => `<div class="bb-strip">${bbWeeks(bb, proId, played).map(({ sp, k, w }) =>
  k === "bye" ? `<i class="bye" title="Week ${sp}: bye">B</i>`
  : k === "dnp" ? `<i class="dnp" title="Week ${sp}: didn't play">✕</i>`
  : `<i class="${k}" title="Week ${sp}: ${w ? `${f1(w.pts)} (${k === "boom" ? "boom" : k === "bust" ? "bust" : "solid"}; boom ${f1(w.line.boom)}+, bust under ${f1(w.line.bust)})` : "played"}"></i>`).join("")}</div>`;
// One column per fantasy week. Past weeks: points scored; this week: points so far once his game has
// started, else the projection; later weeks: ESPN's projection.
function weekCols(WK) {
  const b = state.base, cur = b.current, nfl = state.week?.nfl || {};
  const cell = (p, wk) => {
    const sp = b.scoringPeriodFor(wk), sched = nfl.sched?.[p.proId], g = sched?.[sp];
    const bye = !!sched && !g;
    const opp = g ? g[0] : null, rank = opp != null ? nfl.oprk?.[p.posId]?.[opp]?.[0] : null;
    const data = WK?.players?.[p.id];
    let pts = null, kind = "proj";
    if (wk < cur) { pts = data?.a?.[sp] ?? null; kind = "done"; }
    else if (wk === cur && p.pts != null && (p.played || ["in", "post"].includes(gameStatusOf(p)?.state))) { pts = p.pts; kind = "done"; }
    else pts = wk === cur ? p.proj ?? data?.j?.[sp] ?? null : data?.j?.[sp] ?? null;
    return { bye, opp, home: g?.[1], rank, pts: bye ? null : pts, kind };
  };
  const lastWk = Math.max(b.weeks, ...playoffPeriods().map((x) => x.wk)); // through the fantasy playoffs
  return Array.from({ length: lastWk }, (_, i) => i + 1).map((wk) => ({
    key: `wk${wk}`, label: `Wk ${wk}`, num: true, cls: `wk-col ${wk === cur ? "wk-cur" : wk < cur ? "wk-past" : ""}`,
    title: wk < cur ? "Opponent and points scored" : wk === cur ? "This week: opponent, and points (projected until his game starts)" : "Opponent and ESPN's projection",
    sort: (p) => cell(p, wk).pts,
    render: (p) => {
      const x = cell(p, wk);
      if (x.bye) return `<span class="wc bye"><span>BYE</span><b>–</b></span>`;
      if (x.opp == null) return `<span class="wc"><span class="muted">–</span><b class="muted">${x.pts == null ? "–" : f1(x.pts)}</b></span>`;
      return `<span class="wc"><span class="rk ${rkCls(x.rank)}" title="${x.rank ? `${ordinal(x.rank)} toughest vs ${esc(p.pos)}s` : ""}">${x.home ? "" : "@"}${esc(PRO[x.opp] || "")}</span><b class="${x.kind === "proj" ? "wc-proj" : ""}">${x.pts == null ? "–" : f1(x.pts)}</b></span>`;
    },
  }));
}

// ---------- Team strength (playoff odds, projected bracket, final standings) ----------
// What a team is expected to score in a given week, from two views blended together:
//  - results: its scoring in games finished by `cutoff`, pulled toward the league average early on;
//  - roster: the best lineup its current roster can field that week (players' points per game, with byes,
//    IR and players ruled out, as on the Schedule tab), scaled to the league's real scoring level.
// Until this week's rosters have loaded, results alone are used (and everything redraws once they arrive).
//
// How sure to be: each game is a normal draw around those expectations. The settings below were fitted by
// replaying the 2024 and 2025 Brown League and 2025 Luxa League seasons week by week (only what was known at
// the time) and scoring the predictions against what happened:
//  - roster weight 0.5 (anywhere from 0.3 to 0.6 did about as well);
//  - the spread starts at 0.85x the league's weekly scoring SD for the next game and grows 60% for each week
//    further out: next week's games are fairly predictable, a month out they're close to coin flips;
//  - part of that spread (12 points) is a team-strength error shared by all of a team's games in a simulated
//    season, so a team that's better or worse than expected stays that way.
// Before this, the model was more confident than a coin flip warranted on single games, and these settings
// predicted who made the playoffs about 13% better (Brier 0.144 -> 0.125).
const MODEL = { rosterWeight: 0.5, spread: 0.85, growth: 0.6, tau: 12 };
const ROSTER_WEIGHT = MODEL.rosterWeight;
function strengthModel(cutoff = Infinity) {
  const b = state.base, cur = ensureCurrentRosters();
  const done = (m) => m.matchupPeriodId <= cutoff && m.winner && m.winner !== "UNDECIDED";
  const reg = b.schedule.filter((m) => m.matchupPeriodId <= b.regWeeks && m.away && done(m));
  const key = `${b.season}:${cutoff}:${reg.length}`;
  const cache = (state.strength ||= {}), hit = cache[cutoff];
  if (hit && hit.key === key && hit.cur === cur && hit.b === b && hit.wkd === state.weekly?.data && hit.inj === state.injuries) return hit;
  const ids = Object.keys(b.teams);
  const sc = Object.fromEntries(ids.map((id) => [id, []]));
  for (const m of reg) for (const s of [m.home, m.away]) sc[s.teamId]?.push(s.totalPoints);
  const all = Object.values(sc).flat(), lg = all.length ? sum(all) / all.length : 100;
  const sd = all.length > 2 ? Math.sqrt(sum(all, (x) => (x - lg) ** 2) / (all.length - 1)) : 25;
  const res = (id) => (sum(sc[id] || []) + 3 * lg) / ((sc[id] || []).length + 3);
  let roster = null;
  if (cur) {
    const healthy = (p) => (p.slotId === IR || /INJURY_RESERVE|SUSPENSION/.test(p.injury || "") ? 0 : p.seasonAvg ?? p.proj ?? 0);
    const full = Object.fromEntries(cur.sides.map((s) => [String(s.teamId), optimalLineup(s.players, b.slotCounts, healthy).points]));
    const vals = Object.values(full).filter((x) => x > 0);
    const k = all.length && vals.length ? lg / (sum(vals) / vals.length) : 1; // projections run high: match the league's real level
    // Any week, playoffs included, the Schedule tab's way (ESPN's weekly numbers, byes, injury returns),
    // worked out once per team and week: the simulations ask thousands of times.
    const O = schedOutlook(), memo = new Map();
    roster = (id, wk) => {
      if (wk == null || !O) return full[id] == null ? null : k * full[id];
      const key2 = `${id}:${wk}`;
      if (!memo.has(key2)) memo.set(key2, O.teamWeek(id, wk).pts);
      return k * memo.get(key2);
    };
  }
  const exp = (id, wk) => {
    const r = roster?.(String(id), wk);
    if (r == null) return res(id);
    return all.length ? ROSTER_WEIGHT * r + (1 - ROSTER_WEIGHT) * res(id) : r;
  };
  // The first week not yet played (as of the cutoff); spreads grow with the distance from it.
  const open = b.schedule.filter((m) => m.matchupPeriodId > (cutoff === Infinity ? 0 : cutoff) && !(m.winner && m.winner !== "UNDECIDED")).map((m) => m.matchupPeriodId);
  const nextWk = open.length ? Math.min(...open) : b.current;
  const spread = (wk) => MODEL.spread * sd * (1 + MODEL.growth * Math.max(0, (wk ?? nextWk) - nextWk)); // a team's total spread that week
  const tau = Math.min(MODEL.tau, MODEL.spread * sd * 0.9);
  const noise = (wk) => Math.sqrt(Math.max(1, spread(wk) ** 2 - tau ** 2)); // the part that's fresh each game
  return (cache[cutoff] = { key, cur, b, exp, sd, spread, noise, tau, rosters: !!roster, wkd: state.weekly?.data, inj: state.injuries });
}

// ---------- Playoff odds (Standings) ----------
// Simulates the rest of the regular season 5,000 times. Each team's weekly score is drawn around its
// season average (pulled a little toward the league average early on) with the league's typical
// week-to-week spread. Standings are ordered by wins, then points for. Seeded, so numbers stay steady.
// This week's matchups while they're being played: each team's projected finish from the live scores (points
// so far plus the time left on its starters' games), and a spread that shrinks as those games finish. The
// playoff odds, the projected bracket and the final-standings outlook use these for this week's games, so they
// move as the week plays out. `stamp` changes whenever the live numbers do (it's part of their cache keys).
function liveWeekGames(M) {
  const b = state.base, w = state.weekCache?.[b.current];
  if (!w || w.status !== "live") return { games: {}, stamp: "" };
  const leftShare = (s) => {
    const tot = sum(s.starters, (p) => p.proj || 0) || 1;
    return sum(s.starters, (p) => { const g = gameStatusOf(p); return g?.state === "post" || g?.state === "bye" ? 0 : g?.state === "in" ? (p.proj || 0) * gameLeft(g.detail) : p.proj || 0; }) / tot;
  };
  const games = {};
  for (const m of w.matchups) {
    if (!m.away || m.winner !== "UNDECIDED") continue;
    games[m.id] = { h: m.home.liveProj, a: m.away.liveProj, sh: M.spread(b.current) * Math.sqrt(leftShare(m.home)), sa: M.spread(b.current) * Math.sqrt(leftShare(m.away)) };
  }
  return { games, stamp: Object.values(games).map((g) => `${g.h.toFixed(1)}/${g.a.toFixed(1)}`).join(",") };
}
function playoffOdds() {
  const b = state.base, spots = b.raw.settings?.scheduleSettings?.playoffTeamCount || 0;
  if (!spots) return null;
  const reg = b.schedule.filter((m) => m.matchupPeriodId <= b.regWeeks && m.away);
  const isDone = (m) => m.winner && m.winner !== "UNDECIDED";
  const M = strengthModel(), LW = liveWeekGames(M);
  const key = `${b.season}:${reg.filter(isDone).length}:${LW.stamp}`;
  if (state.odds?.key === key && state.odds.M === M) return state.odds;
  const ids = Object.keys(b.teams);
  const left = reg.filter((m) => !isDone(m));
  const bracket = 2 ** Math.ceil(Math.log2(spots)), byes = Math.min(spots, bracket - spots);
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const normal = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
  const N = left.length ? 5000 : 1;
  const tally = Object.fromEntries(ids.map((id) => [id, { playoffs: 0, bye: 0, seedSum: 0, winsSum: 0 }]));
  for (let n = 0; n < N; n++) {
    const w = {}, pf = {};
    for (const id of ids) { const t = b.teams[id]; w[id] = t.wins + 0.5 * t.ties; pf[id] = t.pf; }
    const off = Object.fromEntries(ids.map((id) => [id, M.tau * normal()])); // this season's "really better/worse than expected"
    for (const m of left) {
      const wk = m.matchupPeriodId, L = LW.games[m.id];
      const h = L ? L.h + L.sh * normal() : M.exp(m.home.teamId, wk) + off[m.home.teamId] + M.noise(wk) * normal();
      const a = L ? L.a + L.sa * normal() : M.exp(m.away.teamId, wk) + off[m.away.teamId] + M.noise(wk) * normal();
      pf[m.home.teamId] += h; pf[m.away.teamId] += a;
      if (h > a) w[m.home.teamId]++; else w[m.away.teamId]++;
    }
    const order = [...ids].sort((x, y) => w[y] - w[x] || pf[y] - pf[x]);
    order.forEach((id, i) => {
      const t = tally[id];
      if (i < spots) t.playoffs++;
      if (i < byes) t.bye++;
      t.seedSum += i + 1;
      t.winsSum += w[id];
    });
  }
  const teams = Object.fromEntries(ids.map((id) => [id, { playoffs: tally[id].playoffs / N, bye: tally[id].bye / N, seed: tally[id].seedSum / N, wins: tally[id].winsSum / N }]));
  state.odds = { key, M, spots, byes, weeksLeft: new Set(left.map((m) => m.matchupPeriodId)).size, teams };
  return state.odds;
}
const oddsPct = (x) => (x >= 0.995 && x < 1 ? ">99%" : x > 0 && x < 0.005 ? "<1%" : `${Math.round(x * 100)}%`);
const oddsCell = (x) => `<span class="odds ${x >= 0.999 ? "in" : x <= 0.001 ? "out" : x >= 0.75 ? "hi" : x <= 0.25 ? "lo" : ""}">${x >= 0.999 ? "✓ In" : x <= 0.001 ? "Out" : oddsPct(x)}</span>`;

// ---------- Fantasy playoff schedule (Roster tab) ----------
// Each player's NFL opponents in the fantasy playoff weeks, with how many fantasy points those defenses
// allow to the position this season (rank 1 = toughest, 32 = easiest).
// The schedule only lists playoff games once the bracket is set, so the playoff weeks come from the
// league settings: one round per bracket level, each lasting playoffMatchupPeriodLength NFL weeks.
function playoffPeriods() {
  const b = state.base, ss = b.raw.settings?.scheduleSettings || {}, mp = ss.matchupPeriods || {};
  const listed = Object.keys(mp).map(Number).filter((k) => k > b.regWeeks).sort((x, y) => x - y);
  const out = [];
  if (listed.length) {
    for (const wk of listed) for (const sp of mp[wk]) out.push({ wk, sp });
  } else {
    const rounds = Math.ceil(Math.log2(Math.max(2, ss.playoffTeamCount || 4)));
    const len = Math.max(1, ss.playoffMatchupPeriodLength || 1);
    let sp = Math.max(b.regWeeks, ...(mp[b.regWeeks] || [])) + 1;
    for (let r = 1; r <= rounds; r++) for (let i = 0; i < len; i++) out.push({ wk: b.regWeeks + r, sp: sp++ });
  }
  return out.filter((p) => p.sp <= 18);
}
function ensurePlayoffNfl() {
  const periods = playoffPeriods();
  if (!periods.length) return null;
  const key = `${state.base.season}`;
  if (state.poNfl?.key === key && state.poNfl.data) return state.poNfl;
  if (state.poNfl?.key !== key) {
    state.poNfl = { key, data: null };
    const base = state.base;
    Promise.all(periods.map((p) => loadNfl(p.sp)))
      .then((list) => { if (state.base === base) state.poNfl.data = Object.fromEntries(periods.map((p, i) => [p.sp, list[i]])); })
      .finally(() => { if (state.base === base && state.tab === "roster") render(); });
  }
  return null;
}
function playoffSchedule(side) {
  const periods = playoffPeriods();
  if (!side || !periods.length) return "";
  const po = ensurePlayoffNfl();
  const head = `<div class="section-head"><h2>Fantasy playoff schedule</h2><span class="muted small">Weeks ${periods[0].wk}–${periods[periods.length - 1].wk} · opponent's rank vs the position (32 = easiest)</span></div>`;
  if (!po) return `${head}<div class="loading small"><span class="spinner"></span> Loading playoff matchups…</div>`;
  const players = side.players.filter((p) => p.slotId !== IR);
  const rows = players.map((p) => {
    const opps = periods.map(({ sp }) => computeOpp(po.data[sp], p.posId, p.proId, sp));
    const ranks = opps.filter((o) => o?.rank).map((o) => o.rank);
    const avg = ranks.length ? sum(ranks) / ranks.length : null;
    const byeWk = periods.find((x, i) => opps[i]?.bye)?.wk;
    return { p, opps, avg, byeWk };
  });
  const cell = (o) => !o ? `<span class="muted">–</span>` : o.bye ? `<span class="badge">BYE</span>`
    : `${o.home ? "" : "@"}${esc(o.team)}${o.rank ? ` <span class="oprk ${o.rank <= 10 ? "tough" : o.rank >= 23 ? "easy" : ""}">${ordinal(o.rank)}</span>` : ""}`;
  const grade = (a) => a == null ? `<span class="muted">–</span>` : a >= 21 ? `<span class="pos"><strong>Easy</strong></span>` : a <= 12 ? `<span class="neg"><strong>Tough</strong></span>` : "Neutral";
  return `${head}<div class="table-wrap"><table class="data pt-table po-table"><thead><tr><th class="pt-player">Player</th>${periods.map(({ wk, sp }) => `<th>Wk ${wk}${periods.filter((x) => x.wk === wk).length > 1 ? ` <span class="muted">(${sp})</span>` : ""}</th>`).join("")}<th class="num">Avg rank</th><th>Outlook</th></tr></thead>
    <tbody>${rows.map(({ p, opps, avg, byeWk }) => `<tr><td class="pt-player"><div class="pt-name">${plinkNm(p)} <span class="muted small">${esc(p.pos)}</span></div></td>${opps.map((o) => `<td>${cell(o)}</td>`).join("")}<td class="num">${avg == null ? "–" : f1(avg)}</td><td>${byeWk ? `<span class="neg"><strong>${ic("alert-triangle")} Bye wk ${byeWk}</strong></span>` : grade(avg)}</td></tr>`).join("")}</tbody></table></div>`;
}

// ---------- Player news (Roster tab and player popup) ----------
// Short player updates from ESPN (RotoWire notes), via /api/news. Cached per set of players.
async function fetchNews(ids) {
  if (state.demo) return window.DemoLeague.news(ids);
  const res = await fetch(`/api/news?ids=${ids.join(",")}`);
  if (!res.ok) throw new Error("news");
  return res.json();
}
// News for these players, or null while loading (`onReady` runs when it arrives).
function ensureNews(ids, onReady) {
  const key = [...ids].map(String).sort().join(",");
  if (!key) return { players: {} };
  const cache = (state.news ||= {}), d = cache[key];
  if (d && d !== "loading" && Date.now() - d.at < 20 * 60e3) return d;
  if (d !== "loading") {
    cache[key] = d && d !== "loading" ? d : "loading";
    const base = state.base;
    fetchNews(key.split(","))
      .then((x) => { if (state.base === base) cache[key] = { ...x, at: Date.now() }; })
      .catch(() => { if (state.base === base) cache[key] = { players: {}, at: Date.now() }; })
      .finally(() => { if (state.base === base) onReady?.(); });
  }
  return d && d !== "loading" ? d : null;
}
const NEWS_ALERT = /\b(out|ruled out|questionable|doubtful|injur|IR\b|injured reserve|did not practice|limited|DNP|concussion|hamstring|ankle|knee|suspend|inactive|game-time)/i;
const ago = (iso) => {
  const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};
const newsItem = (n, who = "") => `<details class="news-item ${NEWS_ALERT.test(n.headline) ? "alert" : ""}"><summary>${who}<span class="news-head">${esc(n.headline)}</span> <span class="muted small">${ago(n.published)}</span></summary>${n.story ? `<p class="small">${esc(n.story)}</p>` : ""}</details>`;
// Unread news: per device, the newest update you've seen for each player. Anything newer (from the
// last 3 days, so a fresh device isn't flooded) counts as unread.
const NEWS_FRESH_MS = 3 * 864e5;
const seenNews = () => { try { return JSON.parse(store.get("ffb.newsSeen") || "{}"); } catch { return {}; } };
const unreadNews = (pid, items = []) => {
  const since = Math.max(seenNews()[pid] || 0, Date.now() - NEWS_FRESH_MS);
  return items.filter((n) => Date.parse(n.published) > since);
};
function markNewsRead(pid, items = []) {
  const newest = Math.max(0, ...items.map((n) => Date.parse(n.published) || 0));
  const seen = seenNews();
  if (!newest || (seen[pid] || 0) >= newest) return;
  seen[pid] = newest;
  for (const [k, v] of Object.entries(seen)) if (Date.now() - v > 30 * 864e5) delete seen[k]; // keep it small
  store.set("ffb.newsSeen", JSON.stringify(seen));
  state.newsReadChanged = true;
}
// Small red newspaper next to a name on the Roster tab: opens the player card.
const newsDot = (p) => `<button type="button" class="pl-link news-dot" data-pid="${esc(p.id)}" title="Unread news" aria-label="Unread news for ${esc(p.name)}"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M3 4h11v11a2 2 0 0 0 2 2H5a2 2 0 0 1-2-2V4zm12 3h2v8a1 1 0 0 1-2 0V7zM5 6v3h4V6H5zm5 0v1h3V6h-3zm0 2v1h3V8h-3zm-5 3v1h8v-1H5zm0 2v1h8v-1H5z"/></svg></button>`;
const newsCredit = () => `<p class="fc-credit small muted">Data: ESPN · RotoWire</p>`;
// Roster tab: the most recent updates (last 4 days) for everyone on the roster.
function rosterNews(side) {
  if (!side) return "";
  const players = side.players;
  const d = ensureNews(players.map((p) => p.id), () => { if (state.tab === "roster") render(); });
  const head = `<div class="section-head"><h2>Latest news</h2><span class="muted small">Tap an update for details</span></div>`;
  if (!d) return `${head}<div class="loading small"><span class="spinner"></span> Loading news…</div>`;
  const items = players.flatMap((p) => (d.players[p.id] || []).map((n) => ({ p, n })))
    .filter(({ n }) => Date.now() - Date.parse(n.published) < 4 * 864e5)
    .sort((a, b) => Date.parse(b.n.published) - Date.parse(a.n.published)).slice(0, 8);
  if (!items.length) return `${head}<p class="muted small">No player updates in the last few days.</p>`;
  return `${head}<div class="card news">${items.map(({ p, n }) => newsItem(n, `<span class="news-who">${plinkNm(p)}${injBadge(p)}</span>`)).join("")}</div>${newsCredit()}`;
}

// ---------- Lineup check (Roster tab) ----------
// Compares the lineup with the best one by ESPN projection and flags starters who won't play.
// Players whose game has started or finished are locked in place, like on ESPN.
const WONT_PLAY = /^(OUT|INJURY_RESERVE|SUSPENSION)$/;
const LINEUP_OK = "ok";
function lineupCheck(side, w, editable = false) {
  if (!side || w.status === "final") return "";
  const locked = (p) => { const g = gameStatusOf(p); return !!g && (g.state === "in" || g.state === "post"); };
  const out = (p) => WONT_PLAY.test(p.injury || "") || !!p.opp?.bye;
  const val = (p) => (out(p) ? 0 : p.proj || 0);
  // Locked starters keep their slots; the rest of the roster competes for what's left.
  const counts = { ...state.base.slotCounts };
  for (const p of side.starters) if (locked(p)) counts[p.slotId] = Math.max(0, (counts[p.slotId] || 0) - 1);
  const pool = side.players.filter((p) => !locked(p) && p.slotId !== IR);
  const best = optimalLineup(pool, counts, val);
  const current = pool.filter((p) => p.starter);
  const gain = best.points - sum(current, val);
  const bestIds = new Set(best.lineup.map((x) => x.p.id));
  // Every change needed to get from the current lineup to the best one (for "Set best lineup").
  const bestSlot = new Map(best.lineup.map((x) => [String(x.p.id), x.slot]));
  const toBest = pool.map((p) => [p, bestSlot.get(String(p.id)) ?? BENCH]).filter(([p, to]) => to !== p.slotId);
  state.lcMoves = editable ? toBest : null;
  const ins = best.lineup.map((x) => x.p).filter((p) => !p.starter).sort((a, b) => val(b) - val(a));
  const outs = current.filter((p) => !bestIds.has(p.id)).sort((a, b) => val(a) - val(b));
  const why = (p) => (p.opp?.bye ? "on bye" : WONT_PLAY.test(p.injury || "") ? injuryInfo(p.injury)[1].toLowerCase() : "");
  const nm = (p) => `${plinkNm(p)}${injBadge(p)}`;
  const items = [];
  if (gain >= 0.5) {
    ins.forEach((p, i) => {
      const o = outs[i];
      if (!o) return;
      const btn = editable && canSwap(p, o) ? `<button type="button" class="lc-do" data-swap="${esc(p.id)},${esc(o.id)}">Swap</button>` : "";
      items.push(`<div class="lc-item lc-swap"><span class="lc-ico">⇅</span><span>Start ${nm(p)} <span class="muted small">${f1(p.proj)}</span> over ${nm(o)} <span class="muted small">${why(o) || f1(o.proj)}</span></span><strong class="pos">+${f1(val(p) - val(o))}</strong>${btn}</div>`);
    });
  }
  // Starters who won't play but have no better replacement on the roster still get a warning.
  for (const p of side.starters) {
    if (!locked(p) && out(p) && !outs.includes(p)) items.push(`<div class="lc-item lc-warn"><span class="lc-ico">${ic("alert-triangle")}</span><span>${nm(p)} is ${why(p)}. No bench player can fill in, so check free agents.</span>${editable ? `<button type="button" class="lc-do upg-btn" data-pid="${esc(p.id)}">Find one</button>` : ""}</div>`);
  }
  for (const p of side.starters) {
    if (!locked(p) && !out(p) && !outs.includes(p) && /QUESTIONABLE|DOUBTFUL/.test(p.injury || "")) items.push(`<div class="lc-item lc-note"><span class="lc-ico">⏳</span><span>${nm(p)} is ${injuryInfo(p.injury)[1].toLowerCase()}. Check the status before kickoff.</span></div>`);
  }
  if (!items.length) return LINEUP_OK; // shown as a green check next to "Starters"
  // One line until tapped; the moves slide open underneath. "Set best lineup" works either way.
  const open = !!state.lcOpen;
  return `<div class="card lc ${open ? "open" : ""}"><div class="lc-head" data-lc-toggle role="button" tabindex="0" aria-expanded="${open}">
      <span class="caret lc-caret">▸</span><strong>Lineup check</strong>${gain >= 0.5 ? ` <span class="muted small lc-sum"><span class="hide-phone">Best lineup projects </span><strong class="pos">+${f1(gain)}</strong> pts</span>` : ` <span class="muted small lc-sum">${items.length} note${items.length > 1 ? "s" : ""}</span>`}
      ${editable && gain >= 0.5 && toBest.length ? `<button type="button" class="lc-do lc-best" data-best>Set best lineup</button>` : ""}</div>
    <div class="collapse ${open ? "open" : ""}" ${open ? "" : "inert"}><div class="collapse-inner">${items.join("")}</div></div></div>`;
}

// ---------- Player rows (shared by the Players and Roster tabs) ----------
// Free agents for the selected week, or null while they load (the Players or Roster tab re-renders when they arrive).
function faData() {
  const sp = state.week.sp, cache = (state.fa ||= {}), d = cache[sp];
  if (d && d !== "loading") return d;
  if (!d) {
    cache[sp] = "loading";
    const base = state.base;
    fetchFreeAgents(sp)
      .then((x) => { if (state.base === base) cache[sp] = x; })
      .catch((e) => { if (state.base === base) cache[sp] = { error: e.message }; })
      .finally(() => { if (state.base === base && ["players", "roster", "usage", "transactions"].includes(state.tab)) render(); });
  }
  return null;
}
// Same, but shows loading/error messages in `el`.
function ensureFreeAgents(el) {
  const d = faData();
  if (!d) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading free agents…</div>`; return null; }
  if (d.error) { el.innerHTML = `<div class="banner">${esc(d.error)}</div>`; return null; }
  return d;
}

async function fetchFreeAgents(sp) {
  if (state.demo) return window.DemoLeague.freeAgents(sp);
  const q = new URLSearchParams({ scoringPeriodId: sp });
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  let res, body;
  try {
    res = await fetch(`/api/freeagents?${q}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the free agents function. Make sure netlify/functions/fa.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// Rostered players and free agents shaped the same way for playerRow().
const rosteredRow = (p) => ({ ...p, pts: p.played ? p.actual : null, owner: p.teamId });
const faRow = (p, w) => ({ ...p, pos: POS[p.posId] || "?", nfl: PRO[p.proId] || "", opp: computeOpp(w.nfl, p.posId, p.proId, w.sp), owner: 0 });
const waiverTip = (p) => (p.waiverDate ? `<b>On waivers</b>Clears ${new Date(p.waiverDate).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` : "<b>On waivers</b>");

// One player row in the matchup style: label | name / game line / stats / details | points & projection | optional action.
// Rows get the same highlighting as the matchup screen (bold = playing, gold = on the field, red = red zone).
// Roster rows: "@DET 32nd" on one line and "Sun 3:25 PM ☀️" (or the live clock / Final) under it.
function gameLines(p) {
  const g = gameStatusOf(p), chip = p.opp?.rank ? ` ${oprkChip(p)}` : "";
  const wx = wxChip(p.proId, g?.state, true);
  const kick = (d) => new Date(d).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
  if (g?.oppAbbr) {
    const opp = `${g.home ? "" : "@"}${esc(g.oppAbbr)}`;
    const score = g.state !== "pre" && g.score != null && g.oppScore != null ? ` ${g.score}-${g.oppScore}` : "";
    const when = g.state === "pre" ? kick(g.date) : g.state === "in" ? `<span class="mx-clock">${esc((g.detail || "").replace(" - ", " "))}</span>` : "Final";
    return [`${opp}${chip}`, `${when}${score}${wx ? ` ${wx}` : ""}`];
  }
  if (p.opp?.bye) return ["BYE", ""];
  if (!p.opp?.team) return ["", ""];
  return [`${p.opp.home ? "" : "@"}${esc(p.opp.team)}${chip}`, `${p.opp.date ? kick(p.opp.date) : ""}${wx ? ` ${wx}` : ""}`];
}
// The Roster tab's right-hand columns: Ranks, Usage, Research or Schedule (buttons above Starters).
const ROSTER_VIEWS = [["ranks", "Ranks"], ["usage", "Usage"], ["research", "Research"], ["schedule", "Schedule"]];
const rosterView = () => (ROSTER_VIEWS.some(([k]) => k === state.rosterView) ? state.rosterView : (state.rosterView = store.get("ffb.rview") || "usage"));
function rosterCols(p) {
  const cell = (v, lbl, tip) => `<div class="pu" title="${tip}"><b>${v}</b><span>${lbl}</span></div>`;
  const v = rosterView();
  if (v === "ranks") return `<div class="pr-use n2">${cell(p.pprRank ? `${esc(p.pos)}${Math.round(p.pprRank)}` : "–", "PPR", "ESPN experts' average PPR rank this week, at the position")}${cell(p.posRank ? `${esc(p.pos)}${p.posRank}` : "–", "Pos", "Season rank by fantasy points, at the position")}</div>`;
  if (v === "research") {
    const val = valueOf(p.id);
    return `<div class="pr-use n3">${cell(p.own != null ? `${Math.round(p.own)}%` : "–", "Rost", "% of ESPN leagues that roster him")}${cell(p.start != null ? `${Math.round(p.start)}%` : "–", "Start", "% of ESPN leagues that start him")}${cell(val ? fmtVal(val) : "–", "Value", "FantasyCalc trade value")}</div>`;
  }
  if (v === "schedule") return schedStrip(p);
  return usageCols(p.id);
}
// This week's matchup and the rest of the season: opponent and how tough that defense is vs. his position.
function schedStrip(p) {
  const nfl = state.week?.nfl, sched = nfl?.sched?.[p.proId];
  if (!sched) return `<div class="pr-sched"><div class="ps muted">–</div></div>`;
  const cells = [];
  for (let wk = state.week.week; wk <= state.base.weeks; wk++) {
    const sp = state.base.scoringPeriodFor(wk), g = sched[sp];
    if (!g) { cells.push(`<div class="ps bye"><span>W${wk}</span><b>BYE</b><i></i></div>`); continue; }
    const [opp, home] = g, rank = nfl.oprk?.[p.posId]?.[opp]?.[0];
    const cls = rank ? (rank <= 10 ? "tough" : rank >= 23 ? "easy" : "") : "";
    cells.push(`<div class="ps ${wk === state.week.week ? "cur" : ""}" title="Week ${wk}: ${home ? "vs" : "@"} ${esc(PRO[opp] || "")}${rank ? ` · ${ordinal(rank)} vs ${esc(p.pos)}s (1st = toughest)` : ""}"><span>W${wk}</span><b>${home ? "" : "@"}${esc(PRO[opp] || "")}</b><i class="oprk ${cls}">${rank ? ordinal(rank) : ""}</i></div>`);
  }
  return `<div class="pr-sched">${cells.join("")}</div>`;
}
// Three usage columns (season average): share of snaps, targets and carries.
function usageCols(id) {
  const u = usageOf(id), avg = (k) => (u ? u.avg?.[k] ?? u.last[k] : null);
  const cell = (v, lbl, tip) => `<div class="pu" title="${tip}"><b>${v == null ? "–" : pctTxt(v)}</b><span>${lbl}</span></div>`;
  return `<div class="pr-use" ${u ? `data-tip="${usageTip(u)}"` : ""}>${cell(avg("pct"), "Snap", "Season share of the team's offensive snaps")}${cell(u && u.pos !== "QB" ? avg("share") : null, "Tgt", "Season share of the team's targets")}${cell(avg("rush"), "Rush", "Season share of the team's rushing attempts")}</div>`;
}
function playerRow(p, { label, sp, action = "", owner = true, unread = false, cols = false, faStats = false } = {}) {
  const pts = p.pts == null ? "–" : ptsLink(p.id, sp, f1(p.pts));
  let who = "";
  if (owner && p.owner) {
    const t = team(p.owner);
    who = `${logoImg(t, 16)}<span class="nm-full">${esc(t.name)}</span><span class="nm-short">${esc(t.abbrev)}</span>`
      + (p.slot ? ` <span class="role ${p.starter ? "start" : "bench"}">${p.starter ? esc(p.slot) : p.slotId === IR ? "IR" : "BN"}</span>` : "");
  } else if (owner && p.status) {
    who = p.status === "W" ? `<span class="badge wv" data-tip="${esc(waiverTip(p))}">W</span> Waivers` : "Free agent";
  }
  const v = state.values?.byId?.get(p.id);
  // Most useful first; the two rank items come last and are hidden on phones (they're on the Players tab).
  const details = [
    who && `<span class="pr-owner">${who}</span>`,
    p.own != null && `${f1(p.own)}% rost${Math.abs(p.ownChg || 0) >= 0.5 ? ` <span class="trend ${p.ownChg > 0 ? "pos" : "neg"}">${p.ownChg > 0 ? "▲" : "▼"}${f1(Math.abs(p.ownChg))}</span>` : ""}`,
    p.seasonPts != null && `${f1(p.seasonPts)} season pts`,
    v && `Val ${valueCell(p.id)}`,
    !cols && usageBrief(p.id),
    p.pprRank && `<span class="pd-rank">PPR ${posRankHtml(p, p.pprRank)}</span>`,
    p.posRank && `<span class="pd-rank">Rk ${posRankHtml(p, p.posRank)}</span>`,
  ].filter(Boolean);
  // Free agents in the upgrade list: position rank, points per game and % rostered instead.
  if (faStats) details.splice(0, details.length,
    `<span class="pd-k">Rank</span> ${p.posRank ? `${esc(p.pos)}${Math.round(p.posRank)}` : "–"}`,
    `<span class="pd-k">Avg</span> ${p.seasonAvg != null ? f1(p.seasonAvg) : "–"}`,
    `<span class="pd-k">Rost</span> ${p.own != null ? `${Math.round(p.own)}%` : "–"}`);
  return `<div class="pr-row ${gsState(p)} ${cols ? `has-use rv-${rosterView()}` : ""} ${faStats ? "fa-stats" : ""}">
    <div class="pr-label">${esc(label ?? p.pos)}</div>
    <div class="pr-info pr-has-hs">${headshot(p, 38)}<div class="pr-text">
      <div class="mx-name">${plinkNm(p)}${injBadge(p)}${unread ? newsDot(p) : ""}</div>
      ${cols ? (() => { const [opp, when] = gameLines(p); return `<div class="mx-game pr-opp">${opp || "&nbsp;"}</div><div class="mx-game pr-when">${when || "&nbsp;"}</div>`; })()
        : `<div class="mx-game">${gameLineHtml(p)}${p.opp?.rank ? `<span class="pr-oprk"> ${oprkChip(p)}</span>` : ""}${wxChip(p.proId, gameStatusOf(p)?.state)}</div>`}
      <div class="mx-stats" ${p.short ? `title="${esc(p.line)}"` : ""}>${p.short ? esc(p.short) : "&nbsp;"}</div>
      ${cols ? "" : `<div class="pr-details">${details.length ? details.map((d) => `<span class="pd">${d}</span>`).join("") : "&nbsp;"}</div>`}
    </div></div>
    ${cols ? rosterCols(p) : ""}
    <div class="mx-pts"><div class="mx-score">${pts}</div><div class="mx-proj">${projHtml(p)}</div></div>
    ${action}
  </div>`;
}

// ---------- Player tables (Players tab) ----------
// Sortable columns. The Player cell keeps the matchup-style name, game line and stats,
// and rows get the same highlighting (bold = playing, gold = on the field, red = red zone).
// Two lines for every player (name, then game · stats) so the table's rows are all the same height.
function playerCell(p) {
  return `<div class="pt-name">${plinkNm(p)}${injBadge(p)}</div>
    <div class="mx-game pt-line" ${p.short ? `title="${esc(p.line)}"` : ""}>${gameLineHtml(p)}${p.short ? ` <span class="pt-stats">· ${esc(p.short)}</span>` : ""}</div>`;
}
function ownerCell(p) {
  if (p.owner) {
    const t = team(p.owner);
    return `<span class="pt-owner">${logoImg(t, 18)}<span class="nm-full">${esc(t.name)}</span><span class="nm-short">${esc(t.abbrev)}</span></span>`
      + (p.slot ? ` <span class="role ${p.starter ? "start" : "bench"}">${p.starter ? esc(p.slot) : p.slotId === IR ? "IR" : "BN"}</span>` : "");
  }
  return p.status === "W" ? `<span class="badge wv" data-tip="${esc(waiverTip(p))}">W</span> Waivers` : `<span class="muted">Free agent</span>`;
}
const DASH = `<span class="muted">–</span>`;
const ownHtml = (p) => (p.own == null ? DASH
  : `${f1(p.own)}%${Math.abs(p.ownChg || 0) >= 0.5 ? ` <span class="trend ${p.ownChg > 0 ? "pos" : "neg"}">${p.ownChg > 0 ? "▲" : "▼"}${f1(Math.abs(p.ownChg))}</span>` : ""}`);

// Column definitions, picked per view. `dir` is the first-click sort direction (1 = low to high).
const PCOLS = {
  player: { key: "name", label: "Player", cls: "pt-player", dir: 1, render: playerCell },
  pos: { key: "pos", label: "Pos", dir: 1, sort: (p) => POS_ORDER.indexOf(p.pos) },
  owner: { key: "owner", label: "Team", cls: "pt-team", dir: 1, render: ownerCell, sort: (p) => (p.owner ? team(p.owner).name : p.status === "W" ? "~W" : "~~FA") },
  opp: { key: "opp", label: "Opp", title: "Opponent and its rank against the position (1 = toughest)", dir: -1, render: oppHtml, sort: (p) => p.opp?.rank ?? null },
  own: { key: "own", label: "% Rost", num: true, render: ownHtml },
  proj: { key: "proj", label: "Proj", num: true, render: (p) => (p.proj == null ? DASH : f1(p.proj)) },
  pts: { key: "pts", label: "Pts", num: true, cls: "pt-pts", render: (p, sp) => (p.pts == null ? DASH : ptsLink(p.id, sp, f1(p.pts))) },
  diff: { key: "diff", label: "+/−", title: "Points vs projection", num: true, render: (p) => (p.played && p.diff != null ? `<span class="${clsSign(p.diff)}">${signed(p.diff)}</span>` : DASH), sort: (p) => (p.played ? p.diff : null) },
  seasonPts: { key: "seasonPts", label: "Tot", title: "Total fantasy points this season", num: true, render: (p) => (p.seasonPts == null ? DASH : f1(p.seasonPts)) },
  ppg: { key: "seasonAvg", label: "PPG", title: "Fantasy points per game this season", num: true, render: (p) => (p.seasonAvg == null ? DASH : f1(p.seasonAvg)) },
  pprRank: { key: "pprRank", label: "PPR rk", title: "ESPN PPR rank at the position", num: true, dir: 1, render: (p) => posRankHtml(p, p.pprRank) },
  posRank: { key: "posRank", label: "Score rk", title: "Scoring rank at the position this season", num: true, dir: 1, render: (p) => posRankHtml(p, p.posRank) },
  snap: { key: "snap", label: "Snap %", title: "Season share of the team's offensive snaps (last game underneath)", num: true, render: snapCell, sort: (p) => { const u = usageOf(p.id); return u ? u.avg?.pct ?? u.last.pct : null; } },
  tgt: { key: "tgt", label: "Tgt %", title: "Season share of the team's targets (last game underneath)", num: true, render: tgtCell, sort: (p) => { const u = usageOf(p.id); return u && u.pos !== "QB" ? u.avg?.share ?? u.last.share : null; } },
  rush: { key: "rush", label: "Rush %", title: "Season share of the team's carries (last game underneath)", num: true, render: rushCell, sort: (p) => { const u = usageOf(p.id); return u ? u.avg?.rush ?? u.last.rush : null; } },
  rz: { key: "rz", label: "RZ %", title: "Season share of the team's red-zone targets and carries, inside the opponent's 20 (last game underneath)", num: true, render: rzCell, sort: (p) => { const u = usageOf(p.id); return u && u.pos !== "QB" ? u.avg?.rz ?? u.last.rz : null; } },
  value: { key: "value", label: "Value", title: "FantasyCalc trade value", num: true, render: (p) => valueCell(p.id), sort: (p) => valueOf(p.id) },
  act: { key: "", label: "", cls: "pt-act", render: (p) => moveBtns(p) },
  watch: { key: "", label: ic("eye"), cls: "pt-watch", title: "Your ESPN watch list", render: (p) => watchBox(p.id) },
};
// Draws a player table into `el`; header clicks re-sort it in place.
// The free-agent pool is every available player ESPN lists (900 or so), so the table draws the top 150 for the
// current sort and adds 150 more at a time; search and the filters still look through all of them.
const PT_STEP = 150;
function drawPlayerTable(el, keys, rows, sortState, sp, empty, shown = PT_STEP) {
  if (!rows.length) { el.innerHTML = `<p class="muted pr-empty">${empty}</p>`; return; }
  const cols = keys.map((k) => { const c = typeof k === "object" ? k : PCOLS[k]; return c.render ? { ...c, render: (r) => c.render(r, sp) } : c; });
  const redraw = () => drawPlayerTable(el, keys, rows, sortState, sp, empty, shown);
  el.replaceChildren(sortableTable(cols, rows, sortState, redraw, { rowClass: (p) => `${gsState(p)} ${myRow(p.teamId)}`, tableClass: "pt-table",
    limit: shown, step: PT_STEP, onMore: () => drawPlayerTable(el, keys, rows, sortState, sp, empty, shown + PT_STEP) }));
}

// Position filter as a row of buttons (same feel as the injury report).
const FLEX_POS = ["RB", "WR", "TE"];
const posMatch = (pos, want) => want === "ALL" || pos === want || (want === "FLEX" && FLEX_POS.includes(pos));
const posSeg = (id, current, flex = false) => `<div class="seg pos-seg" id="${id}" role="group" aria-label="Position">${["ALL", ...POS_ORDER.flatMap((p) => (flex && p === "TE" ? [p, "FLEX"] : [p]))].map((p) => `<button type="button" data-p="${esc(p)}" class="${current === p ? "active" : ""}">${p === "ALL" ? "All" : esc(p)}</button>`).join("")}</div>`;
function bindPosSeg(id, set, draw) {
  $(id).querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    set(b.dataset.p);
    $(id).querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
    draw();
  }));
}
const tableHint = () => `<p class="muted small pt-hint">Tap a column header to sort. Swipe sideways for more columns.</p>`;

// ---------- Logos & award icons ----------
function logoImg(t, size = 28) {
  const clean = (s) => (s || "").replace(/[^A-Za-z0-9]/g, "");
  const initials = (clean(t.abbrev).slice(0, 3) ||
    (t.name || "").split(/\s+/).map((w) => clean(w)[0] || "").join("").slice(0, 3) || "?").toUpperCase();
  if (!t.logo) return `<span class="logo logo-fb" style="--s:${size}px">${esc(initials)}</span>`;
  return `<img class="logo" style="--s:${size}px;background-image:${logoPlaceholder(initials)}" src="${esc(t.logo)}" width="${size}" height="${size}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fb="${esc(initials)}">`;
}
const teamName = (id, size = 22) => `<span class="tname" data-tpop="${esc(id)}">${logoImg(team(id), size)}<span>${esc(team(id).name)}</span></span>`;

// Until a team logo has loaded (uploaded ones are large), its initials show in its place, drawn as the img's
// background; the background is dropped once the picture is in (logos with transparent edges stay clean).
const logoPlaceholder = (initials) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><circle cx='20' cy='20' r='20' fill='#e3e8f0'/><text x='20' y='25.5' font-family='Arial,sans-serif' font-weight='700' font-size='${initials.length > 2 ? 12 : 15}' text-anchor='middle' fill='#41506b'>${initials}</text></svg>`)}")`;
document.addEventListener("load", (e) => { if (e.target?.classList?.contains("logo") && e.target.tagName === "IMG") e.target.style.backgroundImage = "none"; }, true);
// Swap a logo that fails to load for the team's initials.
// Player photo from ESPN's image service, resized (about 10 KB each); team logo for D/ST.
// Players without a photo (and everyone in the demo) get their initials instead.
function headshot(p, size = 36) {
  const initials = (p.name || "?").replace(/ D\/ST$/, "").split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
  const fb = `<span class="hs hs-fb" style="--s:${size}px" aria-hidden="true">${esc(initials)}</span>`;
  if (state.demo || !p.id) return fb;
  const team = p.posId === 16 || Number(p.id) < 0;
  const img = team ? `/i/teamlogos/nfl/500/${(PRO[p.proId] || "").toLowerCase()}.png` : `/i/headshots/nfl/players/full/${p.id}.png`;
  if (team && !PRO[p.proId]) return fb;
  const w = size * 3, h = team ? w : Math.round(w * 0.73);
  return `<img class="hs ${team ? "hs-team" : ""}" style="--s:${size}px" src="https://a.espncdn.com/combiner/i?img=${img}&w=${w}&h=${h}&cb=1" alt="" width="${size}" height="${size}" loading="lazy" data-fb="${esc(initials)}">`;
}

document.addEventListener("error", (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && img.classList.contains("hs")) {
    const span = document.createElement("span");
    span.className = "hs hs-fb";
    span.style.cssText = img.style.cssText;
    span.textContent = img.dataset.fb || "?";
    img.replaceWith(span);
    return;
  }
  if (!(img instanceof HTMLImageElement) || !img.classList.contains("logo")) return;
  const span = document.createElement("span");
  span.className = "logo logo-fb";
  span.style.cssText = img.style.cssText;
  span.textContent = img.dataset.fb || "?";
  img.replaceWith(span);
}, true);

const AWARD_ICONS = {
  top: `<path d="M6 4h12v4.5a6 6 0 0 1-12 0z" fill="#f2b705"/><path d="M6 5.5H3.5V7a3.5 3.5 0 0 0 3.2 3.5M18 5.5h2.5V7a3.5 3.5 0 0 1-3.2 3.5" fill="none" stroke="#f2b705" stroke-width="1.6"/><path d="M10.8 14h2.4v3.6h-2.4z" fill="#d49a00"/><rect x="7.5" y="17.5" width="9" height="3.5" rx="1" fill="#a87600"/><path d="M9 6v2.5a3 3 0 0 0 1.5 2.6" stroke="#fff6c9" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`,
  low: `<path d="M4 8.5c-1-1 1-2 0-3.5M20 8.5c1-1-1-2 0-3.5M12 4.2c-1-1 1-1.6 0-3" stroke="#8bb33a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path class="edge" d="M9.2 9.5C5.5 11 4.5 14.5 4.8 17.2c.4 3.2 3.2 4.3 7.2 4.3s6.8-1.1 7.2-4.3c.3-2.7-.7-6.2-4.4-7.7l-1.2-2h-3.2z" fill="#2f3b2f"/><path d="M10.2 7.4c-1.2-.4-2.2-1.3-2.1-2.4M13.8 7.4c1.2-.4 2.2-1.3 2.1-2.4" stroke="#2f3b2f" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M8.6 13c-.8 1.5-1 3-.6 4.5" stroke="#6b7b6b" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
  bench: `<rect x="2" y="10.5" width="20" height="1.8" rx=".9" fill="#8a5a2b"/><circle cx="6" cy="6.3" r="2" fill="#e0a77a"/><rect x="3.5" y="8.8" width="5" height="6.6" rx="2.2" fill="#2a78d6"/><circle cx="12" cy="6.3" r="2" fill="#c68a5e"/><rect x="9.5" y="8.8" width="5" height="6.6" rx="2.2" fill="#eb6834"/><circle cx="18" cy="6.3" r="2" fill="#8d5a3b"/><rect x="15.5" y="8.8" width="5" height="6.6" rx="2.2" fill="#1baf7a"/><rect x="2" y="15" width="20" height="2.2" rx="1" fill="#8a5a2b"/><rect x="3.5" y="17" width="1.8" height="4" fill="#6b4420"/><rect x="18.7" y="17" width="1.8" height="4" fill="#6b4420"/>`,
  lineup: `<rect x="4" y="8.8" width="1.4" height="6.5" fill="#6b4420"/><rect x="18.6" y="8.8" width="1.4" height="6.5" fill="#6b4420"/><rect x="2" y="7" width="20" height="1.8" rx=".9" fill="#a06a35"/><rect x="2" y="10.3" width="20" height="1.8" rx=".9" fill="#a06a35"/><rect x="2" y="15" width="20" height="2.2" rx="1" fill="#8a5a2b"/><rect x="3.5" y="17" width="1.8" height="4" fill="#6b4420"/><rect x="18.7" y="17" width="1.8" height="4" fill="#6b4420"/>`,
  blowout: `<path d="M6 17.5a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 15.6 8.8a4.3 4.3 0 0 1-.6 8.7z" fill="#dfe6ee" stroke="#7d8da1" stroke-width="1"/><circle cx="8" cy="12.3" r=".8" fill="#44505e"/><circle cx="11" cy="12.3" r=".8" fill="#44505e"/><circle cx="14.4" cy="14" r="1" fill="none" stroke="#44505e" stroke-width=".9"/><path d="M17 13h5M17.5 15.8h3.5a1.5 1.5 0 1 1-1.5 1.5M17 10.3h2.5a1.5 1.5 0 1 0-1.5-1.5" stroke="#5f86b5" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  lucky: `<path d="M12 13.5c0 3 1 5.5 3.2 7.5" stroke="#17802e" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M12 10C10 7.5 8.5 6.6 8.5 5a1.9 1.9 0 0 1 3.5-1 1.9 1.9 0 0 1 3.5 1c0 1.6-1.5 2.5-3.5 5z" fill="#1f9d3a"/><path d="M12 10c-2.5 2-3.4 3.5-5 3.5a1.9 1.9 0 0 1-1-3.5 1.9 1.9 0 0 1 1-3.5c1.6 0 2.5 1.5 5 3.5z" fill="#1f9d3a"/><path d="M12 10c2.5 2 3.4 3.5 5 3.5a1.9 1.9 0 0 0 1-3.5 1.9 1.9 0 0 0-1-3.5c-1.6 0-2.5 1.5-5 3.5z" fill="#1f9d3a"/><path d="M12 10c-2 2.5-3.5 3.4-3.5 5a1.9 1.9 0 0 0 3.5 1 1.9 1.9 0 0 0 3.5-1c0-1.6-1.5-2.5-3.5-5z" fill="#1f9d3a"/><circle cx="12" cy="10" r="1" fill="#17802e"/>`,
  unlucky: `<path d="M16.4 20.6c2.6 0 4.1-1.6 3.5-4.3" stroke="#151515" stroke-width="1.8" fill="none" stroke-linecap="round" class="edge-stroke"/><path class="edge" d="M7 21c-.6-3 .2-6.2 2.2-8.2-1-1.2-1.4-2.6-1.2-4l-.7-3.6 2.6 1.9a5 5 0 0 1 2.8 0l2.6-1.9-.7 3.6c.2 1.4-.2 2.8-1.2 4 2 2 2.8 5.2 2.2 8.2z" fill="#151515"/><circle cx="10" cy="9.8" r=".75" fill="#f2d33a"/><circle cx="12.6" cy="9.8" r=".75" fill="#f2d33a"/>`,
};
const AWARD_ORDER = ["top", "low", "bench", "lineup", "blowout", "lucky", "unlucky"];
const AWARD_NAMES = { top: "Top score", low: "Lowest score", bench: "Most bench points wasted", lineup: "Optimal lineup", blowout: "Biggest blowout", lucky: "Luckiest win", unlucky: "Unluckiest loss" };
const awardIcon = (key, size = 16) => `<svg class="aw-icon" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${AWARD_ICONS[key]}</svg>`;

// Weekly awards; shared by the Managers tab and the season tally.
function weekAwards(w) {
  const sides = w.sides, out = [];
  if (!sides.length || w.status === "upcoming") return out;
  const final = w.status === "final";
  const best = (fn) => [...sides].sort((a, b) => fn(b) - fn(a))[0];
  const games = w.matchups.filter((m) => m.away);
  const margin = (m) => Math.abs(m.home.score - m.away.score);
  const lead = (m) => (m.home.score >= m.away.score ? m.home : m.away);
  const add = (key, label, value, side, why) => side && out.push({ key, label, value, side, why });

  const top = best((s) => s.score), low = best((s) => -s.score);
  add("top", "Top score", f2(top.score), top, `${top.allPlayW}-${top.allPlayL} vs the whole league`);
  add("low", "Lowest score", f2(low.score), low, "Better luck next week");
  const lazy = best((s) => s.benchLeft);
  add("bench", "Most bench points wasted", f1(lazy.benchLeft), lazy, lazy.bestBench ? `${esc(lazy.bestBench.name)} scored ${f1(lazy.bestBench.actual)} on the bench` : "");
  // Lineup, margin and luck awards only mean something once the week is over.
  if (final) {
    const eff = best((s) => s.efficiency ?? 0);
    add("lineup", "Optimal lineup", pct(eff.efficiency ?? 0), eff, `Only ${f1(eff.benchLeft)} pts left on the bench`);
    if (games.length) {
      const blow = [...games].sort((a, b) => margin(b) - margin(a))[0];
      const close = [...games].sort((a, b) => margin(a) - margin(b))[0];
      add("blowout", "Biggest blowout", f1(margin(blow)), lead(blow), `over ${esc(team(lead(blow).opp.teamId).name)}`);
      add("close", "Closest game", f2(margin(close)), lead(close), `edging ${esc(team(lead(close).opp.teamId).name)}`);
    }
    const losers = sides.filter((s) => s.won === false), winners = sides.filter((s) => s.won === true);
    const u = [...losers].sort((a, b) => b.score - a.score)[0];
    if (u) add("unlucky", "Unluckiest loss", f2(u.score), u, `Would've beaten ${u.allPlayW} of ${sides.length - 1} teams`);
    const l = [...winners].sort((a, b) => a.score - b.score)[0];
    if (l) add("lucky", "Luckiest win", f2(l.score), l, `Would've lost to ${l.allPlayL} of ${sides.length - 1} teams`);
  }
  const mvp = sides.filter((s) => s.mvp).sort((a, b) => b.mvp.actual - a.mvp.actual)[0];
  if (mvp) add("potw", "Player of the week", f1(mvp.mvp.actual), mvp, `${esc(mvp.mvp.name)} (${mvp.mvp.pos})`);
  return out;
}

// The weekly award tally, loaded once per league; onReady runs when it arrives.
function ensureAwardTally(onReady) {
  if (state.awardTally && state.awardTally !== "loading") return state.awardTally;
  if (!state.awardTally) {
    state.awardTally = "loading";
    const base = state.base;
    loadAwardTally().then((t) => { if (state.base === base) state.awardTally = t; })
      .catch(() => { if (state.base === base) state.awardTally = {}; })
      .finally(() => { if (state.base === base) onReady?.(); });
  }
  return null;
}
// Fetch every finished regular-season week and count awards per team.
async function loadAwardTally() {
  const b = state.base;
  const weeks = [...new Set(b.schedule.map((m) => m.matchupPeriodId))]
    .filter((wk) => wk <= b.regWeeks && b.schedule.filter((m) => m.matchupPeriodId === wk).every((m) => m.winner && m.winner !== "UNDECIDED"))
    .sort((a, c) => a - c);
  await Promise.all(weeks.filter((wk) => state.weekCache[wk]?.status !== "final").map(async (wk) => {
    const raw = await api(["mBoxscore", "mMatchupScore", "mRoster"], b.scoringPeriodFor(wk));
    state.weekCache[wk] = buildWeek(raw, wk);
  }));
  const tally = {};
  for (const wk of weeks) {
    for (const a of weekAwards(state.weekCache[wk])) {
      if (!AWARD_ICONS[a.key]) continue;
      ((tally[a.side.teamId] ||= {})[a.key] ||= []).push(wk);
    }
  }
  return tally;
}

function awardChips(teamId) {
  const t = state.awardTally?.[teamId];
  if (!t) return "";
  const chips = AWARD_ORDER.filter((k) => t[k]).map((k) => {
    const wks = t[k];
    const tip = `<b>${AWARD_NAMES[k]}</b>${wks.length} time${wks.length > 1 ? "s" : ""} · week${wks.length > 1 ? "s" : ""} ${wks.join(", ")}`;
    return `<span class="aw-chip" data-tip="${esc(tip)}" aria-label="${AWARD_NAMES[k]}: ${wks.length}">${awardIcon(k)}${wks.length}</span>`;
  });
  return chips.length ? `<div class="aw-chips">${chips.join("")}</div>` : "";
}

// ---------- Managers ----------
function renderManagers() {
  const el = $("view-managers");
  // A review of a finished week (ESPN has a winner for every game): the week on screen once it's over,
  // otherwise the latest finished week before it.
  let w = state.week, note = "";
  if (w.status !== "final") {
    const done = (wk) => { const ms = state.base.schedule.filter((m) => m.matchupPeriodId === wk); return ms.length > 0 && ms.every((m) => m.winner && m.winner !== "UNDECIDED"); };
    let prev = w.week - 1;
    while (prev >= 1 && !done(prev)) prev--;
    if (prev < 1) { el.innerHTML = `<div class="section-head"><h2>Weekly recap</h2></div><p class="muted">The first recap appears once week 1 is over.</p>`; return; }
    const c = state.weekCache[prev];
    if (!c) {
      el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading week ${prev}…</div>`;
      const base = state.base;
      getWeek(prev).catch(() => {}).finally(() => { if (state.base === base && state.tab === "managers") renderManagers(); });
      return;
    }
    w = c;
    note = `<p class="muted small rc-note">Week ${state.week.week} ${state.week.status === "live" ? "is still being played" : "hasn't been played yet"}, so this is the week ${prev} review.</p>`;
  }
  const sides = w.sides;
  const awards = weekAwards(w);
  const byPro = weekGames(w.sp);
  const me = String(myTeamId() || ""), mine = w.matchups.find((m) => m.away && [m.home.teamId, m.away.teamId].map(String).includes(me));
  const impact = impactGames(w, mine);
  const stand = { before: standingsThrough(w.week - 1), after: standingsThrough(w.week) };

  el.innerHTML = `<div class="section-head"><h2>Week ${w.week} recap</h2></div>${note}
    ${mine ? recapMine(mine, byPro, stand) : `<div class="card rc-card"><p class="muted">Pick your team (Sign in › My team) to get your matchup's recap here.</p></div>`}
    ${impact.length ? `<div class="section-head"><h2>Games that shaped the standings</h2></div><div class="rc-grid">${impact.map((x) => recapImpact(x, byPro, stand)).join("")}</div>` : ""}
    <div class="section-head"><h2>Week ${w.week} awards ${statusBadge(w.status)}</h2></div>
    <div class="grid grid-awards wk-awards" style="--n:${awards.length}">${awards.map((a) => `<div class="card award"><div class="label">${AWARD_ICONS[a.key] ? awardIcon(a.key) + " " : ""}${a.label}</div><div class="value">${a.value}</div><div class="who">${teamName(a.side.teamId, 20)}</div><div class="why">${esc(team(a.side.teamId).owner)}${a.why ? " · " + a.why : ""}</div></div>`).join("")}</div>
    <div class="section-head"><h2>Manager report card</h2><span class="muted small">Optimal = the highest-scoring lineup possible from that roster this week</span></div>
    <div id="mg-table"></div>`;
  const cols = [
    { key: "name", label: "Team", sort: (s) => team(s.teamId).name, render: (s) => `<div class="team-cell" data-tpop="${s.teamId}">${logoImg(team(s.teamId), 30)}<div><strong>${esc(team(s.teamId).name)}</strong><div class="small muted">${esc(team(s.teamId).owner)}</div></div></div>` },
    { key: "score", label: "Score", num: true, render: (s) => `${f2(s.score)}${s.won === true ? ` <span class="badge">W</span>` : s.won === false ? ` <span class="badge">L</span>` : ""}` },
    { key: "vsProj", label: "vs Proj", num: true, sort: (s) => s.score - s.proj, render: (s) => `<span class="${clsSign(s.score - s.proj)}">${signed(s.score - s.proj)}</span>` },
    { key: "optimal", label: "Optimal", num: true, render: (s) => f1(s.optimal) },
    { key: "benchLeft", label: "Bench pts left", num: true, render: (s) => f1(s.benchLeft) },
    { key: "efficiency", label: "Lineup efficiency", sort: (s) => s.efficiency, render: (s) => s.efficiency == null ? "–" : `<div class="bar-cell"><span class="track"><span class="fill" style="display:block;width:${s.efficiency * 100}%"></span></span>${pct(s.efficiency)}</div>` },
    { key: "allPlayW", label: "All-play", num: true, title: "Record if this team played every other team this week", render: (s) => `${s.allPlayW}-${s.allPlayL}` },
    { key: "mvp", label: "MVP", cls: "hide-sm", sort: (s) => s.mvp?.actual, render: (s) => (s.mvp ? `${plink(s.mvp.id, s.mvp.name)} <span class="muted">${f1(s.mvp.actual)}</span>` : "–") },
    { key: "bust", label: "Biggest bust", cls: "hide-sm", sort: (s) => s.bust?.diff, render: (s) => (s.bust ? `${plink(s.bust.id, s.bust.name)} <span class="neg">${signed(s.bust.diff)}</span>` : "–") },
  ];
  const draw = () => $("mg-table").replaceChildren(sortableTable(cols, sides, state.managers.sort, draw, { rowClass: (r) => myRow(r.teamId), tableClass: "mg-table" }));
  draw();
}

// ---------- Weekly recap ----------
// The Weekly tab reviews a finished week: your matchup told as a story (who led, when it flipped, the play
// that decided it, who carried each side), then the two games that moved the standings most. Built from
// the same play-by-play as the scoring feed, so it follows the real order the points came in.

// NFL game status (ids, kickoff, final or not) for any week, by pro team. The Matchup tab's copy only
// covers the week on screen; a recap may be of the week before.
function weekGames(sp) {
  const all = (state.sbCache ||= {});
  if (all[sp] && all[sp] !== "loading") return all[sp];
  if (!all[sp]) {
    all[sp] = "loading";
    const base = state.base;
    fetchScoreboard(sp)
      .then((d) => {
        const byPro = {};
        for (const g of d.games || []) for (const [me, them] of [[g.home, g.away], [g.away, g.home]]) {
          byPro[me.proId] = { id: g.id, state: g.state, date: g.date, home: me === g.home, oppAbbr: them.abbr };
        }
        all[sp] = byPro;
      })
      .catch(() => { all[sp] = {}; })
      .finally(() => { if (state.base === base && state.tab === "managers") keepState($("view-managers"), renderManagers); });
  }
  return null;
}

// Standings after a week: record, then points for (the leagues' tiebreaker). Regular season only.
function standingsThrough(wk) {
  const b = state.base, rec = Object.fromEntries(Object.keys(b.teams).map((id) => [id, { id, w: 0, l: 0, t: 0, pf: 0 }]));
  for (const m of b.schedule) {
    if (m.matchupPeriodId > Math.min(wk, b.regWeeks) || !m.away || !m.winner || m.winner === "UNDECIDED") continue;
    const h = rec[m.home.teamId], a = rec[m.away.teamId];
    if (!h || !a) continue;
    h.pf += m.home.totalPoints || 0; a.pf += m.away.totalPoints || 0;
    if (m.winner === "HOME") { h.w++; a.l++; } else if (m.winner === "AWAY") { a.w++; h.l++; } else { h.t++; a.t++; }
  }
  const list = Object.values(rec).sort((x, y) => (y.w + y.t / 2) - (x.w + x.t / 2) || y.pf - x.pf);
  list.forEach((r, i) => { r.rank = i + 1; });
  return Object.fromEntries(list.map((r) => [r.id, r]));
}

// One matchup replayed play by play: [{ at, ph, pa, row }] in time order, with each side's projected
// finish after every scoring play. A D/ST's "starts at +50 and loses points as it gives them up" is
// folded in at the end of its game, so it doesn't look like a 50-point swing at kickoff.
function matchupRace(m, byPro) {
  const { rows, loading } = feedRows(m, byPro);
  const homeIds = new Set(m.home.starters.map((p) => String(p.id)));
  // Each scoring play's points per player; a D/ST's tier points wait for the end of its game.
  const ev = [], deferred = new Map(); // game id -> { at, pts: Map(player id -> pts) }
  for (const row of [...rows].reverse()) {
    const gains = [];
    for (const w of row.who) {
      if (w.p.posId === 16 && /Kickoff:|allowed/.test(w.what)) {
        const d = deferred.get(row.d.event) || { at: 0, pts: new Map() };
        d.pts.set(String(w.p.id), (d.pts.get(String(w.p.id)) || 0) + w.pts);
        deferred.set(row.d.event, d);
      } else gains.push([String(w.p.id), w.pts]);
    }
    const d = deferred.get(row.d.event);
    if (d) d.at = Math.max(d.at, row.at);
    if (gains.length) ev.push({ at: row.at, gains, row });
  }
  for (const [, d] of deferred) ev.push({ at: d.at + 1, gains: [...d.pts], row: null });
  ev.sort((x, y) => x.at - y.at);
  // Projected finish after each play: points so far, plus what each starter is still expected to add
  // (all of his projection before kickoff, a shrinking share as his game goes on).
  const GAME = 3.2 * 3600e3, sofar = new Map();
  const kick = (p) => Date.parse(byPro?.[p.proId]?.date) || null;
  const projAt = (side, t) => sum(side.starters, (p) => {
    const k = kick(p), got = sofar.get(String(p.id)) || 0;
    if (!k || t < k) return got + (p.proj || 0);
    return got + (p.proj || 0) * Math.max(0, 1 - (t - k) / GAME);
  });
  const start = { at: (ev[0]?.at || 0) - 1, ph: projAt(m.home, -Infinity), pa: projAt(m.away, -Infinity), row: null };
  for (const e of ev) {
    for (const [id, pts] of e.gains) sofar.set(id, (sofar.get(id) || 0) + pts);
    e.home = e.gains.filter(([id]) => homeIds.has(id)).reduce((s, [, x]) => s + x, 0);
    e.away = e.gains.filter(([id]) => !homeIds.has(id)).reduce((s, [, x]) => s + x, 0);
    e.ph = projAt(m.home, e.at); e.pa = projAt(m.away, e.at);
  }
  // It ends where it ended.
  if (ev.length && !loading) { const last = ev[ev.length - 1]; last.ph = m.home.score; last.pa = m.away.score; }
  return { ev, start, loading };
}

const dayPart = (at) => {
  const d = new Date(at), day = d.getDay(), hr = d.getHours();
  return day === 4 ? "Thursday night" : day === 1 ? "Monday night" : day === 0 ? (hr < 15 ? "early Sunday" : hr < 19 ? "Sunday afternoon" : "Sunday night") : d.toLocaleDateString(undefined, { weekday: "long" });
};
// "A. Brown's 14-yd catch (Q4, NE @ CHI)"
function playPhrase(e) {
  const r = e.row;
  if (!r) return "a defense's final tally";
  const best = [...r.who].sort((x, y) => Math.abs(y.pts) - Math.abs(x.pts))[0];
  const first = best.what.split(" · ")[0] || "";
  const m = /^(.*?), (-?\d+) yds$/.exec(first);
  let what = m ? `${m[2]}-yd ${m[1]}` : first;
  what = what.replace(/\b(Catch|Run|Completion|Field goal|Sacked|Interception|Fumble|Kick|Punt|Return|Two-point|Extra|Missed|Kneel|Sack|Safety|Blocked|Forced)\b/g, (w) => w.toLowerCase());
  const A = r.d.teams.away, H = r.d.teams.home;
  const nm = shortName(best.p.name);
  return `${esc(nm)}${/s$/i.test(nm) ? "'" : "'s"} ${esc(what)} (${qtr(r.pl.period)}, ${esc(A.abbr)} @ ${esc(H.abbr)})`;
}

// A few sentences on how a matchup went, told by the projected finish: who was expected to win going in,
// who looked in control along the way, and the play after which the winner was ahead for good.
function raceStory(m, race) {
  const H = team(m.home.teamId), A = team(m.away.teamId);
  const hs = m.home.score, as = m.away.score, margin = Math.abs(hs - as);
  if (hs === as) return `${esc(H.name)} and ${esc(A.name)} finished tied at ${f2(hs)}.`;
  const homeWon = hs > as, W = homeWon ? H : A, L = homeWon ? A : H;
  const out = [], ev = race.ev;
  const lead = (e) => (homeWon ? e.ph - e.pa : e.pa - e.ph); // the winner's projected margin
  const pre = race.start ? lead(race.start) : null;
  if (ev.length) {
    let changes = 0, prev = Math.sign(pre || 0), forGood = null, maxDef = Math.max(0, -(pre || 0)), defAt = pre < 0 ? race.start : null, swing = null;
    for (const e of ev) {
      const x = lead(e), s = Math.sign(Math.round(x * 10));
      if (s && prev && s !== prev) changes++;
      if (s > 0 && prev <= 0) forGood = e;
      if (s) prev = s;
      if (-x > maxDef) { maxDef = -x; defAt = e; }
      // A play's own weight: the fantasy points it put up, for the winner (+) or the loser (−).
      e.swing = homeWon ? e.home - e.away : e.away - e.home;
      if (e.row && (!swing || Math.abs(e.swing) > Math.abs(swing.d))) swing = { e, d: e.swing };
    }
    if (pre >= 0 && maxDef < 1) out.push(`${esc(W.name)} went in projected to win by ${f1(pre)} and never really trailed.`);
    // The moment the loser looked safest; the play is named only if it was a big one.
    else if (maxDef >= 10 && defAt?.row) out.push(`${esc(L.name)} looked in control ${dayPart(defAt.at)}${Math.abs(defAt.swing || 0) >= 5 ? ` after ${playPhrase(defAt)}` : ""}, on track to win by ${f1(maxDef)}, but ${esc(W.name)} turned it around${forGood?.row ? ` and went ahead for good ${dayPart(forGood.at)} on ${playPhrase(forGood)}` : ""}.`);
    else out.push(`${pre < 0 ? `${esc(L.name)} was projected to win by ${f1(-pre)} going in. ` : ""}The projected winner changed ${changes === 1 ? "once" : `${changes} times`}${forGood?.row ? `; ${esc(W.name)} pulled ahead for good ${dayPart(forGood.at)} on ${playPhrase(forGood)}` : ""}.`);
    if (swing && Math.abs(swing.d) >= 6) out.push(`Biggest play: ${playPhrase(swing.e)}, ${swing.d > 0 ? "+" : "−"}${f1(Math.abs(swing.d))} for ${esc((swing.d > 0 ? W : L).name)}.`);
  } else if (pre != null && pre < -3) out.push(`${esc(W.name)} was projected to lose by ${f1(-pre)}.`);
  out.push(margin < 5 ? `It came down to ${f2(margin)} points.` : margin > 40 ? `It ended a ${f1(margin)}-point blowout.` : `Final margin: ${f1(margin)}.`);
  return out.join(" ");
}

// Who carried each side, who let it down, and a bench call that would have flipped it.
function keyPlayers(side, opp, won) {
  const st = [...side.starters].filter((p) => p.played || p.actual);
  const tops = [...st].sort((a, b) => b.actual - a.actual).slice(0, 2);
  const bust = [...st].filter((p) => p.proj - p.actual >= 5).sort((a, b) => (a.actual - a.proj) - (b.actual - b.proj))[0];
  const items = tops.map((p) => `<li>⭐ ${plink(p.id, shortName(p.name))} <strong>${f1(p.actual)}</strong> <span class="muted">proj ${f1(p.proj)}</span></li>`);
  if (bust && !tops.includes(bust)) items.push(`<li>🧊 ${plink(bust.id, shortName(bust.name))} <strong>${f1(bust.actual)}</strong> <span class="muted">proj ${f1(bust.proj)}</span></li>`);
  if (!won) {
    // The best swap from the bench into a slot he could play.
    let swap = null;
    for (const b of side.bench) for (const s of side.starters) {
      if (!b.eligible.includes(s.slotId) || b.actual <= s.actual) continue;
      const gain = b.actual - s.actual;
      if (!swap || gain > swap.gain) swap = { b, s, gain };
    }
    const short = opp.score - side.score;
    if (swap && swap.gain > short) items.push(`<li>🪑 Starting ${plink(swap.b.id, shortName(swap.b.name))} (${f1(swap.b.actual)}) over ${plink(swap.s.id, shortName(swap.s.name))} (${f1(swap.s.actual)}) would have won it.</li>`);
  }
  return `<ul class="rc-keys">${items.join("")}</ul>`;
}

// The projected margin over the week as a small chart: above the line, the left team is on track to win.
function raceChart(m, race) {
  const ev = [race.start, ...race.ev].filter(Boolean);
  if (ev.length < 3) return "";
  const W = 600, Hh = 90, pad = 6, diffs = ev.map((e) => e.ph - e.pa), mx = Math.max(10, ...diffs.map(Math.abs));
  const X = (i) => pad + (i / (ev.length - 1)) * (W - 2 * pad), Y = (d) => Hh / 2 - (d / mx) * (Hh / 2 - pad);
  const pts = diffs.map((d, i) => `${X(i).toFixed(1)},${Y(d).toFixed(1)}`).join(" ");
  // Day dividers (Thursday | Sunday | Monday) where the scoring moves to another day.
  const days = [];
  const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  ev.forEach((e, i) => { const d = new Date(Math.max(e.at, ev[1]?.at || 0)).getDay(); if (i === 0 || d !== new Date(Math.max(ev[i - 1].at, ev[1]?.at || 0)).getDay()) days.push([X(i), DAY[d]]); });
  const id = `rc-${m.id}`;
  return `<svg class="rc-chart" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Lead over the week">
    <defs><clipPath id="${id}-t"><rect x="0" y="0" width="${W}" height="${Hh / 2}"/></clipPath><clipPath id="${id}-b"><rect x="0" y="${Hh / 2}" width="${W}" height="${Hh / 2}"/></clipPath></defs>
    ${days.map(([x, l]) => `<line x1="${x}" y1="0" x2="${x}" y2="${Hh}" class="rc-day"/><text x="${x + 3}" y="11" class="rc-dayl">${l}</text>`).join("")}
    <line x1="0" y1="${Hh / 2}" x2="${W}" y2="${Hh / 2}" class="rc-zero"/>
    <polygon points="${X(0)},${Hh / 2} ${pts} ${X(ev.length - 1)},${Hh / 2}" class="rc-home" clip-path="url(#${id}-t)"/>
    <polygon points="${X(0)},${Hh / 2} ${pts} ${X(ev.length - 1)},${Hh / 2}" class="rc-away" clip-path="url(#${id}-b)"/>
    <polyline points="${pts}" class="rc-line"/></svg>
    <div class="rc-legend"><span><i class="rc-sw home"></i>${esc(team(m.home.teamId).name)} ahead</span><span><i class="rc-sw away"></i>${esc(team(m.away.teamId).name)} ahead</span></div>`;
}

// `st`: the standings before and after that week, for each team's record and place ("4-3 · 5th ▲2").
function recapHead(m, st) {
  const H = team(m.home.teamId), A = team(m.away.teamId), hw = m.home.score > m.away.score, aw = m.away.score > m.home.score;
  const place = (id) => {
    const a = st?.after?.[id], b = st?.before?.[id];
    if (!a) return "";
    const move = b && b.w + b.l + b.t ? b.rank - a.rank : 0;
    return `<span class="rc-place">${a.w}-${a.l}${a.t ? `-${a.t}` : ""} · ${ordinal(a.rank)}${move ? ` <b class="${move > 0 ? "pos" : "neg"}">${move > 0 ? "▲" : "▼"}${Math.abs(move)}</b>` : ""}</span>`;
  };
  const side = (t, s, won, right) => `<div class="rc-team ${right ? "right" : ""} ${won ? "won" : ""}">${logoImg(t, 34)}<div class="rc-id"><strong data-tpop="${t.id}">${esc(t.name)}</strong><span class="muted small">${esc(t.owner)}</span>${place(t.id)}</div><div class="rc-score">${f2(s.score)}</div></div>`;
  return `<div class="rc-head">${side(H, m.home, hw, false)}<span class="rc-vs">${hw || aw ? "Final" : "Tie"}</span>${side(A, m.away, aw, true)}</div>`;
}

// Your matchup: the story, the lead chart, and each manager's key players.
function recapMine(m, byPro, st) {
  const race = byPro ? matchupRace(m, byPro) : { ev: [], loading: true };
  const hw = m.home.score > m.away.score;
  return `<div class="card rc-card rc-mine">${recapHead(m, st)}
    ${race.ev.length ? raceChart(m, race) : race.loading ? `<div class="loading small"><span class="spinner"></span> Replaying the week…</div>` : ""}
    <p class="rc-story">${raceStory(m, race)}</p>
    <div class="rc-cols"><div><h4>${esc(team(m.home.teamId).owner || team(m.home.teamId).name)}</h4>${keyPlayers(m.home, m.away, hw)}</div>
      <div><h4>${esc(team(m.away.teamId).owner || team(m.away.teamId).name)}</h4>${keyPlayers(m.away, m.home, !hw)}</div></div></div>`;
}

// The two other games that moved the standings most: places gained or lost, crossing the playoff line,
// and teams fighting near it count most; a close finish adds a little.
function impactGames(w, skip) {
  const b = state.base, spots = b.raw.settings?.scheduleSettings?.playoffTeamCount || 4;
  if (w.week > b.regWeeks) {
    return w.matchups.filter((m) => m.away && m.playoff && m.id !== skip?.id).slice(0, 2).map((m) => ({ m, note: "" }));
  }
  const before = standingsThrough(w.week - 1), after = standingsThrough(w.week);
  return w.matchups.filter((m) => m.away && m.id !== skip?.id).map((m) => {
    let score = 0;
    for (const s of [m.home, m.away]) {
      const x = before[s.teamId], y = after[s.teamId];
      score += Math.abs(x.rank - y.rank) + ((x.rank <= spots) !== (y.rank <= spots) ? 4 : 0) + Math.max(0, 2 - Math.abs(y.rank - spots - 0.5) / 2);
    }
    if (Math.abs(m.home.score - m.away.score) < 8) score += 1;
    return { m, score, before, after, spots };
  }).sort((x, y) => y.score - x.score).slice(0, 2);
}
function standingsLine(x) {
  const { m, before, after, spots } = x;
  if (!before) return "";
  const won = m.home.score >= m.away.score ? m.home : m.away, lost = won === m.home ? m.away : m.home;
  const ord = (n) => ordinal(n), rec = (r) => `${r.w}-${r.l}${r.t ? `-${r.t}` : ""}`;
  const say = (s, verb) => {
    const p = before[s.teamId].rank, q = after[s.teamId].rank, t = team(s.teamId), r = after[s.teamId];
    const line = p === q ? `stays ${ord(q)}` : `${verb(q < p)} from ${ord(p)} to ${ord(q)}`;
    const cut = (p <= spots) !== (q <= spots) ? (q <= spots ? ", into a playoff spot" : ", out of a playoff spot") : "";
    return `${esc(t.name)} (${rec(r)}) ${line}${cut}`;
  };
  return `${say(won, (up) => (up ? "climbs" : "slips"))}; ${say(lost, (up) => (up ? "climbs" : "drops"))}.`;
}
function recapImpact(x, byPro, st) {
  const { m } = x;
  const race = byPro ? matchupRace(m, byPro) : { ev: [], loading: true };
  const won = m.home.score >= m.away.score ? m.home : m.away;
  const star = [...won.starters].sort((a, b) => b.actual - a.actual)[0];
  return `<div class="card rc-card">${recapHead(m, st)}
    <p class="rc-story">${raceStory(m, race)}${star ? ` ${plink(star.id, shortName(star.name))} led the way with ${f1(star.actual)}.` : ""}</p>
    <p class="rc-stand small">${standingsLine(x)}</p></div>`;
}

// ---------- Schedule (League tab) ----------
// The rest of the regular season, matchup by matchup. Each team's expected score in a week comes from its
// current roster: points per game this season, nudged by how that week's NFL opponent defends the position,
// with players on bye or on IR counted as zero, and the best lineup the rest can field. The win chance is
// colored like the roster's matchup difficulty (green = favorable, red = tough).
function schedOutlook() {
  const b = state.base, cur = ensureCurrentRosters();
  if (!cur) return null;
  const nfl = cur.nfl || state.week?.nfl || {}, oprk = nfl.oprk || {};
  const posAvg = {};
  for (const [pos, m] of Object.entries(oprk)) { const v = Object.values(m).map((x) => x?.[1]).filter(Number.isFinite); posAvg[pos] = v.length ? sum(v) / v.length : null; }
  const weeks = [];
  const decided = (m) => m.winner && m.winner !== "UNDECIDED";
  // The league's weekly scoring spread so far (how sure to be about each game; see MODEL).
  const played = b.schedule.filter((m) => m.matchupPeriodId <= b.regWeeks && m.away && decided(m)).flatMap((m) => [m.home.totalPoints, m.away.totalPoints]);
  const lgAvg = played.length ? sum(played) / played.length : 100;
  const lgSd = played.length > 2 ? Math.sqrt(sum(played.map((x) => (x - lgAvg) ** 2)) / (played.length - 1)) : 25;
  for (let wk = b.current; wk <= b.regWeeks; wk++) {
    const ms = b.schedule.filter((m) => m.matchupPeriodId === wk && m.away);
    if (ms.length && !ms.every(decided)) weeks.push(wk);
  }
  // ESPN's week-by-week projections and the Injury Report's return estimates, both loaded in the background
  // (everything that uses this redraws when they arrive).
  const WK = ensureWeekly(() => { if (["schedule", "playoffs", "season"].includes(state.tab)) render(); });
  const D = ensureInjuries();
  ensureUsage(); // games missed so far, for the IR estimate
  const K = D && !D.error ? injuryKit(D, cur) : null, retMemo = new Map();
  // The fantasy week an injured player should be back (a number), "season", null if there's no estimate,
  // undefined if he isn't on the injury report.
  const back = (p) => {
    const id = String(p.id);
    if (!K?.byId.has(id)) return undefined;
    if (!retMemo.has(id)) retMemo.set(id, K.enrich(K.byId.get(id)).ret ?? null);
    return retMemo.get(id);
  };
  // One player's expected points in a week, and why it's zero when it is.
  //  - Injured: zero until his estimated return week, then full value. On IR with no estimate: zero.
  //  - Healthy: 70% ESPN's projection for that week, 30% his points per game adjusted for the opponent
  //    (how many points that defense allows to his position, within ±20%). Without an ESPN number, all his own.
  const expect = (p, wk) => {
    const sp = b.scoringPeriodFor(wk), sched = nfl.sched?.[p.proId], g = sched?.[sp];
    if (sched && !g) return { pts: 0, why: "bye" };
    const r = back(p), onIR = p.slotId === IR || /INJURY_RESERVE/.test(p.injury || "");
    const backBy = typeof r === "number" && r <= wk;
    const e = WK?.players?.[p.id]?.j?.[sp];
    if (r === "season") return { pts: 0, why: "IR" };
    if (typeof r === "number" && wk < r) return { pts: 0, why: onIR ? "IR" : "out", back: r };
    // On IR with no return estimate: out, unless ESPN projects him to play that week.
    if (r == null && (onIR || /SUSPENSION/.test(p.injury || "")) && !(e > 0)) return { pts: 0, why: "IR" };
    if (wk === b.current && WONT_PLAY.test(p.injury || "") && !backBy) return { pts: 0, why: "out" };
    const ppg = p.seasonAvg ?? p.proj ?? 0, o = g ? oprk[p.posId]?.[g[0]] : null, avg = posAvg[p.posId];
    const own = ppg * (o && avg ? Math.max(0.8, Math.min(1.2, o[1] / avg)) : 1);
    if (e == null) return { pts: own };
    // ESPN projecting zero on a game week means it expects him out: trusted for the next two weeks only.
    // (It projects zero for the rest of the season for anyone on IR, so a return estimate overrides it.)
    if (e === 0) return wk <= b.current + 1 && !backBy ? { pts: 0, why: "out" } : { pts: own };
    return { pts: 0.7 * e + 0.3 * own };
  };
  const sides = Object.fromEntries(cur.sides.map((s) => [String(s.teamId), s]));
  // Who'd normally start (season points per game): the ones whose absence is worth pointing out.
  const regulars = Object.fromEntries(cur.sides.map((s) => [String(s.teamId), new Set(optimalLineup(s.players, b.slotCounts, (p) => (p.slotId === IR ? 0 : p.seasonAvg ?? p.proj ?? 0)).lineup.map((x) => String(x.p.id)))]));
  const teamWeek = (id, wk) => {
    const s = sides[id];
    if (!s) return { pts: 0, missing: [] };
    const exp = new Map(s.players.map((p) => [String(p.id), expect(p, wk)]));
    const pts = optimalLineup(s.players, b.slotCounts, (p) => exp.get(String(p.id)).pts).points;
    const missing = s.players.filter((p) => regulars[id].has(String(p.id)) && exp.get(String(p.id)).why).map((p) => ({ p, why: exp.get(String(p.id)).why }));
    return { pts, missing };
  };
  const out = weeks.map((wk) => ({
    wk,
    games: b.schedule.filter((m) => m.matchupPeriodId === wk && m.away).map((m) => {
      const h = teamWeek(String(m.home.teamId), wk), a = teamWeek(String(m.away.teamId), wk);
      // Less certain the further out it is (rosters change), and never a sure thing.
      const wp = Math.max(0.03, Math.min(0.97, normCdf((h.pts - a.pts) / (Math.SQRT2 * MODEL.spread * lgSd * (1 + MODEL.growth * (wk - weeks[0]))))));
      return { home: String(m.home.teamId), away: String(m.away.teamId), h, a, wp };
    }),
  }));
  // The win chance for any two expected scores in week wk (playoff pairings on the Schedule tab).
  const wpOf = (hp, ap, wk) => Math.max(0.03, Math.min(0.97, normCdf((hp - ap) / (Math.SQRT2 * MODEL.spread * lgSd * (1 + MODEL.growth * Math.max(0, wk - (weeks[0] ?? b.current)))))));
  return { weeks: out, teamWeek, wpOf };
}
const schCls = (wp) => (wp >= 0.6 ? "easy" : wp <= 0.4 ? "tough" : "");
function renderSchedule() {
  const el = $("view-schedule"), b = state.base;
  const O = schedOutlook();
  if (!O) { el.innerHTML = `<div class="section-head"><h2>Schedule</h2></div><div class="loading small"><span class="spinner"></span> Loading rosters…</div>`; return; }
  const ids = Object.keys(b.teams).sort((x, y) => team(x).name.localeCompare(team(y).name));
  const sel = state.schedTeam && b.teams[state.schedTeam] ? state.schedTeam : String(myTeamId() || ids[0]);
  state.schedTeam = sel;
  // This team's side of each remaining week.
  const mine = (id) => O.weeks.map(({ wk, games }) => {
    const g = games.find((x) => x.home === id || x.away === id);
    if (!g) return { wk, bye: true };
    const home = g.home === id;
    return { wk, opp: home ? g.away : g.home, me: home ? g.h : g.a, them: home ? g.a : g.h, wp: home ? g.wp : 1 - g.wp };
  });
  // This team's finished regular-season games: opponent, both scores, the result.
  const firstLeft = O.weeks[0]?.wk ?? b.regWeeks + 1;
  const pastWeeks = [...new Set(b.schedule.filter((m) => m.matchupPeriodId < firstLeft && m.matchupPeriodId <= b.regWeeks).map((m) => m.matchupPeriodId))].sort((x, y) => x - y);
  const past = (id) => pastWeeks.map((wk) => {
    const m = b.schedule.find((x) => x.matchupPeriodId === wk && (String(x.home.teamId) === id || String(x.away?.teamId) === id));
    if (!m || !m.away) return { wk, bye: true };
    const home = String(m.home.teamId) === id, me = home ? m.home : m.away, them = home ? m.away : m.home;
    const res = m.winner === "TIE" ? "T" : m.winner === (home ? "HOME" : "AWAY") ? "W" : "L";
    return { wk, mid: m.id, opp: String(them.teamId), ms: me.totalPoints || 0, os: them.totalPoints || 0, res };
  });
  const rows = ids.map((id) => ({ id, list: mine(id), done: past(id) }));
  const resCls = (r) => (r === "W" ? "easy" : r === "L" ? "tough" : "");
  const missTxt = (list) => list.map(({ p, why }) => `${esc(shortName(p.name))} <span class="sch-why">${why === "bye" ? "bye" : why === "IR" ? "IR" : "out"}</span>`).join(", ");
  const pastRows = past(sel).map((x) => {
    if (x.bye) return `<div class="sch-row past"><span class="sch-wk">Wk ${x.wk}</span><span class="muted">No game</span></div>`;
    const o = team(x.opp);
    return `<div class="sch-row past" data-schgame="${x.wk}:${x.mid}" title="Open this matchup">
      <span class="sch-wk">Wk ${x.wk}</span>
      <span class="sch-opp" data-tpop="${x.opp}">${logoImg(o, 26)}<span><strong>${esc(o.name)}</strong><span class="muted small">${recordStr(o)}</span></span></span>
      <span class="sch-proj"><strong>${f2(x.ms)}</strong> – ${f2(x.os)}</span>
      <span class="sch-wp ${resCls(x.res)}">${x.res}</span>
      <span class="sch-miss small muted">${x.res === "T" ? "Tie" : `${x.res === "W" ? "Won" : "Lost"} by ${f1(Math.abs(x.ms - x.os))}`}</span>
    </div>`;
  }).join("");
  const detail = mine(sel).map((x) => {
    if (x.bye) return `<div class="sch-row"><span class="sch-wk">Wk ${x.wk}</span><span class="muted">No game</span></div>`;
    const o = team(x.opp);
    return `<div class="sch-row sch-open" data-schfut="${x.wk}|${x.opp}" title="Open this matchup">
      <span class="sch-wk">Wk ${x.wk}</span>
      <span class="sch-opp" data-tpop="${x.opp}">${logoImg(o, 26)}<span><strong>${esc(o.name)}</strong><span class="muted small">${recordStr(o)}</span></span></span>
      <span class="sch-proj"><strong>${f1(x.me.pts)}</strong> – ${f1(x.them.pts)}</span>
      <span class="sch-wp ${schCls(x.wp)}">${pct(x.wp)}</span>
      <span class="sch-miss small">${x.me.missing.length ? `<span class="neg">Without:</span> ${missTxt(x.me.missing)}` : ""}${x.me.missing.length && x.them.missing.length ? "<br>" : ""}${x.them.missing.length ? `<span class="pos">They're without:</span> ${missTxt(x.them.missing)}` : ""}</span>
    </div>`;
  }).join("");
  const expW = (list) => sum(list.filter((x) => !x.bye), (x) => x.wp);
  const t = team(sel), left = mine(sel).filter((x) => !x.bye);
  // The playoff weeks: who this team could face (each opponent's chance, from the simulated seasons that also
  // give the final standings), or the real pairing once ESPN has set it.
  const tierName = { W: "Playoffs", P: "Placement", C: "Consolation" }, tierOf = { WINNERS_BRACKET: "W", WINNERS_CONSOLATION_LADDER: "P", LOSERS_CONSOLATION_LADDER: "C" };
  const OP = finishOutlook()?.now?.[sel]?.opps || [];
  const realPo = (wk) => b.schedule.find((m) => m.matchupPeriodId === wk && m.playoffTierType && m.playoffTierType !== "NONE" && (String(m.home.teamId) === sel || String(m.away?.teamId) === sel));
  // Tap an opponent to see that game broken down like the weeks above (the likeliest one to start with).
  const pick = (state.schedPo ||= {});
  const poRows = OP.map(({ wk, list }) => {
    const real = realPo(wk);
    const items = real ? [{ tier: tierOf[real.playoffTierType] || "W", opp: real.away ? String(String(real.home.teamId) === sel ? real.away.teamId : real.home.teamId) : "bye", p: 1, set: true }] : list.slice(0, 4);
    const key = `${sel}|${wk}`, chosen = items.find((x) => x.opp === pick[key]) || items[0];
    const chip = (x) => `<button type="button" class="po-opp ${x.opp === "bye" ? "bye" : ""} ${x === chosen ? "on" : ""}" data-poopp="${wk}|${x.opp}">${x.opp === "bye" ? "" : logoImg(team(x.opp), 22)}<b>${x.opp === "bye" ? "Bye" : esc(team(x.opp).name)}</b><span>${tierName[x.tier]}</span><i>${x.set ? "Set" : oddsPct(x.p)}</i></button>`;
    let detail = "";
    if (chosen && chosen.opp === "bye") detail = `<div class="sch-row po-detail"><span class="sch-wk"></span><span class="muted small">A bye that week: nothing to play.</span></div>`;
    else if (chosen) {
      const me = O.teamWeek(sel, wk), them = O.teamWeek(chosen.opp, wk), wp = O.wpOf(me.pts, them.pts, wk), o = team(chosen.opp);
      detail = `<div class="sch-row po-detail sch-open" data-schfut="${wk}|${chosen.opp}" title="Open this matchup">
        <span class="sch-wk"></span>
        <span class="sch-opp" data-tpop="${chosen.opp}">${logoImg(o, 26)}<span><strong>${esc(o.name)}</strong><span class="muted small">${recordStr(o)} · ${tierName[chosen.tier]}</span></span></span>
        <span class="sch-proj"><strong>${f1(me.pts)}</strong> – ${f1(them.pts)}</span>
        <span class="sch-wp ${schCls(wp)}">${pct(wp)}</span>
        <span class="sch-miss small">${me.missing.length ? `<span class="neg">Without:</span> ${missTxt(me.missing)}` : ""}${me.missing.length && them.missing.length ? "<br>" : ""}${them.missing.length ? `<span class="pos">They're without:</span> ${missTxt(them.missing)}` : ""}${!me.missing.length && !them.missing.length ? `<span class="muted">Everyone expected to play</span>` : ""}</span>
      </div>`;
    }
    return `<div class="sch-row po-row"><span class="sch-wk">Wk ${wk}</span><span class="po-opps">${items.map(chip).join("") || `<span class="muted small">–</span>`}</span></div>${detail}`;
  }).join("");
  const poSection = poRows ? `<div class="sch-sub">Playoff weeks <span class="muted">· possible opponents and the chance of each</span></div>${poRows}` : "";
  el.innerHTML = `<div class="section-head"><h2>Schedule</h2><label class="small muted sch-pick">Team <select id="sch-team">${ids.map((id) => `<option value="${id}" ${id === sel ? "selected" : ""}>${esc(team(id).name)}</option>`).join("")}</select></label></div>
    <div class="card sch-card"><div class="sch-head">${logoImg(t, 34)}<div><strong>${esc(t.name)}</strong><div class="muted small">${recordStr(t)} · about ${f1(expW(left))} more wins expected in ${left.length} game${left.length === 1 ? "" : "s"}</div></div></div>
      <div class="sch-list">${pastRows ? `<div class="sch-sub">Played</div>${pastRows}` : ""}${detail ? `<div class="sch-sub">Still to play <span class="muted">· projected</span></div>${detail}` : `<p class="muted small">The regular season is over.</p>`}${poSection}</div></div>
    <div class="section-head"><h2>Every team, week by week</h2></div>
    <div class="table-wrap sch-grid-wrap"><table class="data sch-grid"><thead><tr><th>Team</th>${pastWeeks.map((wk) => `<th class="num sch-done-h">Wk ${wk}</th>`).join("")}${O.weeks.map(({ wk }) => `<th class="num">Wk ${wk}</th>`).join("")}<th class="num" title="Expected wins over the rest of the regular season">Exp. W</th></tr></thead>
      <tbody>${rows.sort((x, y) => (team(y.id).wins + expW(y.list)) - (team(x.id).wins + expW(x.list))).map(({ id, list, done }) => `<tr class="${myRow(id)} ${id === sel ? "sch-sel" : ""}" data-schteam="${id}"><td><div class="team-cell">${logoImg(team(id), 24)}<strong>${esc(team(id).name)}</strong></div></td>
        ${done.map((x) => (x.bye ? `<td class="num muted">–</td>` : `<td class="num"><span class="sch-cell done ${resCls(x.res)}" title="Week ${x.wk} vs ${esc(team(x.opp).name)}: ${f2(x.ms)}–${f2(x.os)}">${esc(team(x.opp).abbrev || team(x.opp).name.slice(0, 4))}<small>${x.res} ${Math.round(x.ms)}–${Math.round(x.os)}</small></span></td>`)).join("")}
        ${list.map((x) => (x.bye ? `<td class="num muted">–</td>` : `<td class="num"><span class="sch-cell ${schCls(x.wp)}" title="Week ${x.wk} vs ${esc(team(x.opp).name)}: ${f1(x.me.pts)}–${f1(x.them.pts)}${x.me.missing.length ? ` · without ${x.me.missing.map((m) => shortName(m.p.name)).join(", ")}` : ""}">${esc(team(x.opp).abbrev || team(x.opp).name.slice(0, 4))}<small>${pct(x.wp)}</small></span></td>`)).join("")}
        <td class="num"><strong>${f1(expW(list))}</strong></td></tr>`).join("")}</tbody></table></div>
    <p class="muted small">Expected scores come from the best lineup each team can field that week: each player counts 70% ESPN's projection for that week and 30% his points per game this season, adjusted for how that NFL opponent defends his position. Players on bye count zero, and injured players count zero until the week the Injury Report expects them back.</p>`;
  $("sch-team").addEventListener("change", (e) => { state.schedTeam = e.target.value; renderSchedule(); });
  el.querySelectorAll("[data-schfut]").forEach((row) => row.addEventListener("click", (e) => {
    if (e.target.closest("[data-tpop], button, a")) return;
    const [wk, opp] = row.dataset.schfut.split("|");
    openPoGame(Number(wk), sel, opp);
  }));
  el.querySelectorAll("[data-poopp]").forEach((btn) => btn.addEventListener("click", () => {
    const [wk, opp] = btn.dataset.poopp.split("|");
    state.schedPo[`${sel}|${wk}`] = opp;
    keepState(el, renderSchedule);
  }));
  el.querySelectorAll("[data-schgame]").forEach((r) => r.addEventListener("click", async (e) => {
    if (e.target.closest("[data-tpop]")) return;
    const [wk, mid] = r.dataset.schgame.split(":").map(Number);
    state.pendingOpen = mid;
    await loadWeek(wk);
    switchTab("matchups"); setUrl(); pageTo(0);
  }));
  el.querySelectorAll("[data-schteam]").forEach((r) => r.addEventListener("click", (e) => {
    if (e.target.closest("[data-tpop], a, button")) return;
    state.schedTeam = r.dataset.schteam; renderSchedule(); pageTo(0, true);
  }));
}

// ---------- Playoffs (League tab) ----------
// Before the playoffs: an estimated bracket. Seeds come from the standings simulation (expected wins, then
// points for), and each game shows the favorite's chance from the teams' strength (strengthModel). Once ESPN sets the
// bracket, the real seeds, matchups and scores take over; later rounds are projected until they're played.
// Standard bracket order: 1 v 8 and 4 v 5 on top, 2 v 7 and 3 v 6 below; top seeds get any byes.
// Everyone else plays ESPN's consolation "ladders" for final placement (see ladder() below).
const bracketOrder = (n) => (n === 1 ? [1] : bracketOrder(n / 2).flatMap((s) => [s, n + 1 - s]));
function playoffBracket() {
  const b = state.base, ss = b.raw.settings?.scheduleSettings || {}, spots = ss.playoffTeamCount || 0;
  if (spots < 2) return null;
  const done = (m) => m.winner && m.winner !== "UNDECIDED";
  const po = b.schedule.filter((m) => m.matchupPeriodId > b.regWeeks && m.playoffTierType && m.playoffTierType !== "NONE");
  const real = po.some((m) => m.playoffTierType === "WINNERS_BRACKET");
  // Each game's favorite: season scoring blended with current rosters (strengthModel, as in the playoff odds).
  const M = strengthModel();
  const winP = (a, c, wk) => normCdf((M.exp(a, wk) - M.exp(c, wk)) / (M.spread(wk) * Math.SQRT2));
  // Every team in seed order: ESPN's once the bracket is set, otherwise the projected finish.
  let order, chance = {};
  if (real) order = Object.values(b.teams).sort((x, y) => (x.seed || 99) - (y.seed || 99)).map((t) => String(t.id));
  else {
    const odds = playoffOdds();
    if (!odds) return null;
    // By average seed across the simulations (wins, with total points breaking ties, as ESPN seeds), the same order
    // as the Seeding odds table; average wins only breaks an exact tie. Ordering by wins alone put a team with a
    // few more projected wins ahead of one that, on points, usually finishes above it.
    order = Object.keys(b.teams).sort((x, y) => odds.teams[x].seed - odds.teams[y].seed || odds.teams[y].wins - odds.teams[x].wins);
    chance = Object.fromEntries(Object.entries(odds.teams).map(([id, o]) => [id, o.playoffs]));
  }
  const seedOf = Object.fromEntries(order.map((id, i) => [id, i + 1]));
  const seeds = order.slice(0, spots);
  const size = 2 ** Math.ceil(Math.log2(spots)), rounds = Math.log2(size);
  const listed = [...new Set(playoffPeriods().map((p) => p.wk))];
  const weekAt = (r) => listed[r] ?? b.regWeeks + r + 1;
  const weeks = Array.from({ length: Math.max(rounds, listed.length) }, (_, r) => weekAt(r));
  // One game between a and c in week wk of a tier: ESPN's result or score if there is one, else the favorite.
  const game = (tier, wk, a, c) => {
    const g = po.find((m) => m.playoffTierType === tier && m.matchupPeriodId === wk && m.away && [m.home.teamId, m.away.teamId].map(String).sort().join() === [a, c].sort().join());
    const side = (id) => (g ? (String(g.home.teamId) === id ? g.home : g.away) : null);
    const sa = side(a), scc = side(c), final = !!g && done(g);
    const live = !!g && !final && ((sa.totalPointsLive ?? sa.totalPoints ?? 0) + (scc.totalPointsLive ?? scc.totalPoints ?? 0)) > 0;
    const p = winP(a, c, wk);
    const winner = final ? (g.winner === "HOME" ? String(g.home.teamId) : String(g.away.teamId)) : p >= 0.5 ? a : c;
    return { a, c, p, winner, loser: winner === a ? c : a, final, live, projected: !g,
      scoreA: sa ? sa.totalPointsLive ?? sa.totalPoints : null, scoreC: scc ? scc.totalPointsLive ?? scc.totalPoints : null };
  };
  // Championship bracket, round by round.
  let slots = bracketOrder(size).map((s) => (s <= spots ? seeds[s - 1] : null));
  const champ = [], knocked = []; // knocked[r] = teams eliminated in round r
  for (let r = 0; r < rounds; r++) {
    const wk = weekAt(r), games = [], next = [];
    knocked[r] = [];
    for (let i = 0; i < slots.length; i += 2) {
      const a = slots[i], c = slots[i + 1];
      if (!a || !c) { games.push({ a, c, bye: true }); next.push(a || c); continue; }
      const g = game("WINNERS_BRACKET", wk, a, c);
      games.push(g); next.push(g.winner); knocked[r].push(g.loser);
    }
    champ.push({ wk, games });
    slots = next;
  }
  // ESPN's consolation ladders: each week the group is sorted by wins in the ladder (a bye counts as a win),
  // then seed, and neighbors play, but not two teams who met the week before (the next team down steps
  // in); an odd team out gets a bye. Real pairings are used once ESPN posts them.
  const ladder = (tier, pool, fromRound) => {
    const wins = Object.fromEntries(pool.map((id) => [id, 0]));
    let lastOpp = {};
    const out = [];
    for (let r = fromRound; r < weeks.length; r++) {
      const wk = weeks[r], real = po.filter((m) => m.playoffTierType === tier && m.matchupPeriodId === wk && pool.includes(String(m.home.teamId)));
      let pairs;
      if (real.length) pairs = real.map((m) => [String(m.home.teamId), m.away ? String(m.away.teamId) : null]);
      else {
        const o = [...pool].sort((x, y) => wins[y] - wins[x] || seedOf[x] - seedOf[y]);
        pairs = [];
        for (let i = 0; i < o.length; i += 2) {
          if (i + 1 < o.length && lastOpp[o[i]] === o[i + 1]) {
            const j = o.findIndex((x, k) => k > i + 1 && lastOpp[o[i]] !== x);
            if (j > 0) [o[i + 1], o[j]] = [o[j], o[i + 1]];
          }
          pairs.push([o[i], o[i + 1] || null]);
        }
      }
      lastOpp = Object.fromEntries(pairs.flatMap(([a, c]) => (c ? [[a, c], [c, a]] : [])));
      const games = pairs.map(([a, c]) => {
        if (!c) { wins[a]++; return { a, c: null, bye: true }; }
        const g = game(tier, wk, a, c);
        wins[g.winner]++;
        return g;
      });
      out.push({ wk, games });
    }
    return out;
  };
  const consolation = ladder("LOSERS_CONSOLATION_LADDER", order.slice(spots), 0);
  // Placement games: teams knocked out of the championship bracket play from the next week, each round's
  // losers in their own group (the semifinal losers meet for 3rd).
  const placement = weeks.map((wk) => ({ wk, games: [] }));
  knocked.forEach((group, r) => { if (group.length > 1 || r < rounds - 1) ladder("WINNERS_CONSOLATION_LADDER", group, r + 1).forEach((rd) => placement.find((x) => x.wk === rd.wk)?.games.push(...rd.games)); });
  return { real, champ, champion: slots[0], seedOf, chance, bubble: real ? [] : order.slice(spots, spots + 2), spots,
    consolation, placement: placement.filter((x) => x.games.length) };
}

function renderPlayoffs() {
  const el = $("view-playoffs");
  const B = playoffBracket();
  if (!B) { el.innerHTML = `<div class="section-head"><h2>Playoffs</h2></div><p class="muted">This league's playoff settings aren't available.</p>`; return; }
  const P = bracketParts(B);
  el.innerHTML = `<div class="section-head"><h2>Championship bracket</h2>${B.real ? "" : `<span class="badge">PROJECTED</span>`}</div>
    ${B.real ? "" : `<p class="muted small bk-note">Seeds by expected finish, the favorite advancing in each game. Favorites come from each team's scoring so far and its current roster, and this week's live scores while games are on. ESPN's real bracket replaces this once the regular season ends.</p>`}
    ${P.champ}${P.bubble}
    ${B.consolation.length ? `<div class="section-head"><h2>Consolation bracket</h2><span class="muted small">Teams that missed the playoffs, playing for final place</span></div>${P.ladder(B.consolation)}` : ""}
    ${B.placement.length ? `<div class="section-head"><h2>Placement games</h2><span class="muted small">Teams knocked out of the playoffs, playing for 3rd, 5th and on</span></div>${P.ladder(B.placement)}` : ""}
    ${finishHtml()}`;
}
// The bracket's pieces: the championship bracket, the bubble line, and a renderer for the ladders.
function bracketParts(B) {
  const n = B.champ.length;
  const label = (r) => (r === n - 1 ? "Championship" : r === n - 2 ? "Semifinals" : r === n - 3 ? "Quarterfinals" : `Round ${r + 1}`);
  const line = (id, g, side) => {
    if (!id) return `<div class="bk-team bye"><span class="bk-seed"></span><span class="muted">Bye</span></div>`;
    const t = team(id), won = g && !g.bye && g.final && g.winner === id, lost = g && !g.bye && g.final && g.winner !== id;
    const right = g?.bye ? `<span class="bk-r muted small">bye</span>`
      : g.scoreA != null && (g.final || g.live) ? `<span class="bk-r"><strong>${f2(side === "a" ? g.scoreA : g.scoreC)}</strong></span>`
      : `<span class="bk-r small ${g.winner === id ? "bk-fav" : "muted"}">${pct(side === "a" ? g.p : 1 - g.p)}</span>`;
    return `<div class="bk-team ${myRow(id)} ${won ? "won" : ""} ${lost ? "lost" : ""}" data-tpop="${id}"><span class="bk-seed">${B.seedOf[id] || ""}</span>${logoImg(t, 20)}<span class="bk-nm">${esc(t.name)}</span>${right}</div>`;
  };
  const box = (g, wk) => `<div class="bk-game ${g.bye ? "is-bye" : ""} ${g.projected && !g.bye ? "proj" : ""} ${!g.bye && g.a && g.c && wk ? "pg-open" : ""}" ${!g.bye && g.a && g.c && wk ? `data-pogame="${wk}|${g.a}|${g.c}" title="Open this matchup"` : ""}>${line(g.a, g, "a")}${g.bye ? "" : line(g.c, g, "c")}${g.live ? `<span class="badge live bk-live">LIVE</span>` : ""}</div>`;
  const cols = B.champ.map((rd, r) => `<div class="bk-col"><div class="bk-h">${label(r)}<span class="muted small"> · Wk ${rd.wk}</span></div><div class="bk-games">${rd.games.map((g) => box(g, rd.wk)).join("")}</div></div>`).join("");
  const done = B.champ.at(-1).games[0]?.final;
  const champ = B.champion ? `<div class="bk-col bk-champ"><div class="bk-h">${done ? "Champion" : "Projected champion"}</div><div class="bk-games"><div class="bk-trophy">${done || poPreview ? confetti() : ""}${ic("trophy")}${logoImg(team(B.champion), 40)}<strong>${esc(team(B.champion).name)}</strong><span class="muted small">${esc(team(B.champion).owner)}</span></div></div></div>` : "";
  // Ladders: one column per week, games stacked.
  const ladderCols = (rounds) => `<div class="bk-wrap"><div class="bk bk-ladder">${rounds.map((rd) => `<div class="bk-col"><div class="bk-h">Week ${rd.wk}</div><div class="bk-games top">${rd.games.map((g) => box(g, rd.wk)).join("")}</div></div>`).join("")}</div></div>`;
  const bubble = B.bubble.length ? `<p class="small bk-bubble"><span class="muted">On the bubble:</span> ${B.bubble.map((id) => `<span data-tpop="${id}">${esc(team(id).name)} <span class="muted">${oddsPct(B.chance[id] || 0)}</span></span>`).join(" · ")}</p>` : "";
  return { champ: `<div class="bk-wrap"><div class="bk">${cols}${champ}</div></div>`, bubble, ladder: ladderCols };
}

// ---------- What if: draft-day rosters, current rosters, and undoing moves ----------
// Draft day / Current rosters: every team plays one fixed roster all season (its draft picks, or the roster it has
// now). Each week it starts its best lineup by ESPN's projections for that week (so hurt, benched and bye-week
// players sit) and scores what those players really scored. Undo moves: any mix of trades, waiver claims, free-agent
// pickups and drops is walked back. Every move is players changing hands, so a later move of the same player is
// undone with it. Teams keep the lineups they really set; a returning player fills the spot left open. The real
// schedule decides every game; weeks still to come use projections. Seeds: wins, then total points.
const POS_ELIG = { 1: [0, 7], 2: [2, 3, 23, 7], 3: [4, 3, 5, 23, 7], 4: [6, 5, 23, 7], 5: [17], 16: [16] };
const wiGames = (wk) => state.base.schedule.filter((m) => m.matchupPeriodId === wk && m.away);
const wiDone = (wk) => { const g = wiGames(wk); return g.length > 0 && g.every((m) => m.winner && m.winner !== "UNDECIDED"); };
function wiWeeks() {
  const b = state.base;
  return [...Array.from({ length: b.regWeeks }, (_, i) => i + 1), ...new Set(playoffPeriods().map((x) => x.wk))];
}
function wiSps(wk) {
  const b = state.base, mp = b.raw.settings?.scheduleSettings?.matchupPeriods || {};
  if (mp[wk]?.length) return mp[wk].map(Number);
  const po = playoffPeriods().filter((x) => x.wk === wk).map((x) => x.sp);
  return po.length ? po : [b.scoringPeriodFor(wk)];
}
// A player's week: points from the weekly list (else from that week's box score), ESPN's projection for it; for a
// week still to come with no projection yet, the player's season average.
function wiPlayer(WK, id, sp, base, done) {
  const w = WK.players?.[id], a = w?.a?.[sp], j = w?.j?.[sp];
  let proj = j;
  if (proj == null) {
    const vals = w ? Object.values(w.a || {}) : [];
    proj = done ? base?.proj ?? 0 : vals.length ? sum(vals, (x) => x) / vals.length : base?.proj ?? 0;
  }
  return { id, eligible: base?.eligible?.length ? base.eligible : POS_ELIG[w?.p] || [], slotId: base?.slotId ?? BENCH, starter: !!base?.starter, actual: a ?? base?.actual ?? 0, proj };
}
// The lineup a team would start (by projection, plus any priority), and what it scores: real points in a finished
// week, projected points otherwise.
function wiLineup(players, done, prio) {
  const L = optimalLineup(players, state.base.slotCounts, (p) => p.proj + (prio ? prio(p) : 0)).lineup;
  return sum(L, (x) => (done ? x.p.actual : x.p.proj));
}
function wiNowRosters() {
  const b = state.base, w = state.weekCache[b.current] || (state.week?.week === b.current ? state.week : null);
  return w ? Object.fromEntries(w.sides.map((s) => [String(s.teamId), s.players])) : null;
}
const wiProjected = (WK, wk, players) => sum(wiSps(wk), (sp) => wiLineup(players.map((p) => wiPlayer(WK, p.id, sp, p, false)), false));
// What really happened (finished weeks), and each current roster's best projected lineup for the weeks to come.
function wiRealScores(WK) {
  const b = state.base, ids = Object.keys(b.teams), now = wiNowRosters() || {}, out = Object.fromEntries(ids.map((id) => [id, {}]));
  for (const wk of wiWeeks()) {
    const done = wiDone(wk);
    for (const id of ids) {
      let pts;
      if (done) {
        const g = state.base.schedule.find((m) => m.matchupPeriodId === wk && (String(m.home?.teamId) === id || String(m.away?.teamId) === id));
        const side = g ? (String(g.home.teamId) === id ? g.home : g.away) : null;
        if (side && g.away) pts = side.totalPoints ?? 0;
        else { const s = state.weekCache[wk]?.sides.find((x) => String(x.teamId) === id); pts = s ? sum(s.players.filter((p) => p.starter), (p) => p.actual) : 0; }
      } else pts = wiProjected(WK, wk, now[id] || []);
      out[id][wk] = { pts, done };
    }
  }
  return out;
}
// Each team plays one fixed roster all season: lists of { id, eligible }.
function wiFixedScores(WK, byTeam) {
  const out = {};
  for (const wk of wiWeeks()) {
    const done = wiDone(wk);
    for (const [id, list] of Object.entries(byTeam)) {
      const pts = sum(wiSps(wk), (sp) => wiLineup(list.map((x) => wiPlayer(WK, x.id, sp, { eligible: x.eligible }, done)), done));
      (out[id] ||= {})[wk] = { pts, done };
    }
  }
  return out;
}
// Every completed move as players changing hands: { pid, from, to } (null = free agent), oldest first.
function wiMoves(A) {
  return (A?.moves || []).map((m) => {
    let mv;
    if (m.kind === "trade") {
      if (m.sides?.length !== 2) return null;
      mv = m.sides.flatMap((S) => S.gets.map((pid) => ({ pid: String(pid), from: String(m.sides.find((x) => x !== S).teamId), to: String(S.teamId) })));
    } else mv = [...(m.adds || []).map((pid) => ({ pid: String(pid), from: null, to: String(m.teamId) })), ...(m.drops || []).map((pid) => ({ pid: String(pid), from: String(m.teamId), to: null }))];
    return mv.length ? { ...m, id: String(m.id), mv } : null;
  }).filter(Boolean).sort((x, y) => x.date - y.date);
}
// ESPN only shows the players in a trade to the two teams in it, so trades between other teams are found from the
// weekly rosters: a player on one team one week and another the next, with no pickup or drop in between, was
// traded. Players changing hands between the same two teams in the same week are one trade.
function wiFoundTrades(known, picks) {
  const b = state.base, weeks = wiWeeks().filter((wk) => state.weekCache[wk]?.sides?.length);
  const spOf = (wk) => (wk ? wiSps(wk).at(-1) : 0);
  const explained = (pid, to, lo, hi) => known.some((M) => M.week > lo && M.week <= hi && M.mv.some((x) => x.pid === pid && x.to === to));
  const groups = new Map();
  // The draft is the first snapshot, so trades between the draft and week 1 show up too.
  let prev = picks?.length ? Object.fromEntries(picks.map((pk) => [String(pk.playerId), String(pk.teamId)])) : null, prevWk = 0;
  for (const wk of weeks) {
    const cur = {};
    for (const s of state.weekCache[wk].sides) for (const pl of s.players) cur[String(pl.id)] = String(s.teamId);
    if (prev) {
      for (const [pid, to] of Object.entries(cur)) {
        const from = prev[pid];
        if (!from || from === to || explained(pid, to, spOf(prevWk) - 1, spOf(wk))) continue;
        const pair = [from, to].sort().join("-"), k = `${wk}|${pair}`;
        if (!groups.has(k)) groups.set(k, { wk, pair: pair.split("-"), mv: [] });
        groups.get(k).mv.push({ pid, from, to });
      }
    }
    prev = cur; prevWk = wk;
  }
  return [...groups.values()].map((g) => {
    const sp = spOf(g.wk), same = known.filter((M) => M.week === sp).map((M) => M.date);
    const before = known.filter((M) => M.week < sp).map((M) => M.date);
    const date = same.length ? Math.min(...same) - 1 : before.length ? Math.max(...before) + 1 : 0;
    return { id: `found-${g.wk}-${g.pair.join("-")}`, kind: "trade", found: true, week: sp, date, mv: g.mv,
      sides: g.pair.map((tid) => ({ teamId: Number(tid), gets: g.mv.filter((x) => x.to === tid).map((x) => x.pid) })) };
  });
}
// The moves to undo, and what that does to later moves of the same players: a later trade that sends one of them
// couldn't have happened (undone whole); in a later pickup or drop, just that player's part goes (the rest stands).
// Returns the moves undone whole, the ones undone automatically, the parts undone (move id -> players), and every
// undone player movement.
function wiClosure(moves, picked) {
  const set = new Set([...picked].filter((id) => moves.some((m) => m.id === id))), auto = new Set(), parts = new Set();
  for (let grew = true; grew;) {
    grew = false;
    for (const M of moves) if (set.has(M.id)) M.mv.forEach((_, i) => parts.add(`${M.id}|${i}`));
    const first = new Map();
    for (const M of moves) M.mv.forEach((x, i) => { if (parts.has(`${M.id}|${i}`) && (!first.has(x.pid) || M.date < first.get(x.pid))) first.set(x.pid, M.date); });
    for (const M of moves) {
      if (set.has(M.id)) continue;
      M.mv.forEach((x, i) => {
        const k = `${M.id}|${i}`;
        if (parts.has(k) || !(first.has(x.pid) && first.get(x.pid) < M.date)) return;
        if (M.kind === "trade") { if (!set.has(M.id)) { set.add(M.id); auto.add(M.id); } } else parts.add(k);
        grew = true;
      });
    }
  }
  const partial = new Map(), mv = [];
  for (const M of moves) M.mv.forEach((x, i) => {
    if (!parts.has(`${M.id}|${i}`)) return;
    mv.push({ ...x, date: M.date, week: M.week });
    if (!set.has(M.id)) (partial.get(M.id) || partial.set(M.id, []).get(M.id)).push(x.pid);
  });
  return { set, auto, partial, mv };
}
// One week's rosters with player movements walked back, latest first: a player goes back where he came from (a
// team, or the free-agent pool) if he's still where the move put him.
function wiMove(rosters, mvs, sp, WK) {
  const owner = {};
  for (const [tid, ps] of Object.entries(rosters)) for (const p of ps) owner[String(p.id)] = tid;
  const changed = new Set(), movedIn = new Set();
  for (const { pid, from, to, week } of [...mvs].sort((x, y) => y.date - x.date)) {
    if (week > sp) continue;
    const cur = owner[pid] ?? null;
    if (cur !== to) continue;
    let pl = null;
    if (cur != null) {
      const i = (rosters[cur] || []).findIndex((x) => String(x.id) === pid);
      if (i < 0) continue;
      pl = rosters[cur].splice(i, 1)[0]; changed.add(cur);
    }
    if (from != null) {
      pl ||= wiPlayer(WK, pid, sp, null, false);
      (rosters[from] ||= []).push({ ...pl, id: pl.id ?? pid, slotId: pl.slotId === IR ? IR : BENCH, starter: false });
      owner[pid] = from; changed.add(from); movedIn.add(pid);
    } else delete owner[pid];
  }
  return { changed, movedIn };
}
function wiUndoScores(WK, real, undone) {
  const out = Object.fromEntries(Object.entries(real).map(([id, w]) => [id, { ...w }])), hit = new Set();
  const now = wiNowRosters();
  for (const wk of wiWeeks()) {
    const done = wiDone(wk), src = done ? state.weekCache[wk] : null;
    const rosters = done ? (src ? Object.fromEntries(src.sides.map((s) => [String(s.teamId), s.players.map((p) => ({ ...p }))])) : null)
      : now ? Object.fromEntries(Object.entries(now).map(([id, ps]) => [id, ps.map((p) => ({ ...p }))])) : null;
    if (!rosters) continue;
    const orig = {};
    for (const [tid, ps] of Object.entries(rosters)) for (const p of ps) orig[String(p.id)] = tid;
    const sps = wiSps(wk), { changed, movedIn } = wiMove(rosters, undone, done ? sps.at(-1) : 99, WK);
    for (const tid of changed) {
      if (!out[tid]) continue;
      hit.add(tid);
      // A finished week: every starter the team really used (and still has) stays in; a returning player gets first
      // call on a spot left open, then the bench by projection.
      const prio = done ? (p) => (p.starter && orig[String(p.id)] === tid ? 2000 : movedIn.has(String(p.id)) ? 1000 : 0) : null;
      const pts = sum(sps, (sp) => wiLineup(rosters[tid].map((p) => ({ ...wiPlayer(WK, p.id, sp, p, done), starter: p.starter })), done, prio));
      out[tid][wk] = { pts, done };
    }
  }
  return { scores: out, hit };
}
function wiStandings(S) {
  const b = state.base, ids = Object.keys(b.teams), r = Object.fromEntries(ids.map((id) => [id, { w: 0, l: 0, t: 0, pf: 0, proj: false }]));
  for (let wk = 1; wk <= b.regWeeks; wk++) {
    for (const m of wiGames(wk)) {
      const h = String(m.home.teamId), a = String(m.away.teamId), sh = S[h]?.[wk], sa = S[a]?.[wk];
      if (!sh || !sa || !r[h] || !r[a]) continue;
      r[h].pf += sh.pts; r[a].pf += sa.pts;
      if (!sh.done || !sa.done) r[h].proj = r[a].proj = true;
      if (Math.abs(sh.pts - sa.pts) < 0.005) { r[h].t++; r[a].t++; } else if (sh.pts > sa.pts) { r[h].w++; r[a].l++; } else { r[a].w++; r[h].l++; }
    }
  }
  const order = [...ids].sort((x, y) => r[y].w + r[y].t / 2 - (r[x].w + r[x].t / 2) || r[y].pf - r[x].pf);
  return { rec: r, order };
}
function wiBracket(order, S) {
  const b = state.base, spots = b.raw.settings?.scheduleSettings?.playoffTeamCount || 0;
  if (spots < 2) return null;
  const M = strengthModel(), size = 2 ** Math.ceil(Math.log2(spots)), rounds = Math.log2(size);
  const listed = [...new Set(playoffPeriods().map((x) => x.wk))];
  const seedOf = Object.fromEntries(order.map((id, i) => [id, i + 1]));
  let slots = bracketOrder(size).map((s) => (s <= spots ? order[s - 1] : null));
  const champ = [], out = {};
  for (let r = 0; r < rounds; r++) {
    const wk = listed[r] ?? b.regWeeks + r + 1, games = [], next = [];
    for (let i = 0; i < slots.length; i += 2) {
      const a = slots[i], c = slots[i + 1];
      if (!a || !c) { games.push({ a, c, bye: true }); next.push(a || c); continue; }
      const A = S[a]?.[wk], C = S[c]?.[wk], final = !!(A?.done && C?.done), sa = A?.pts ?? 0, sc = C?.pts ?? 0;
      const winner = sa >= sc ? a : c, loser = winner === a ? c : a;
      games.push({ a, c, winner, loser, final, live: false, projected: !final, p: final ? (sa >= sc ? 1 : 0) : normCdf((sa - sc) / (M.spread(wk) * Math.SQRT2)), scoreA: final ? sa : null, scoreC: final ? sc : null });
      next.push(winner); out[loser] = { r, final };
    }
    champ.push({ wk, games });
    slots = next;
  }
  return { champ, champion: slots[0], seedOf, out, spots, rounds, bubble: [], chance: {}, consolation: [], placement: [], real: false };
}
function wiResult(B, id) {
  if (!B) return "";
  if (!(B.seedOf[id] <= B.spots)) return `<span class="muted">Missed playoffs</span>`;
  const n = B.rounds, lab = (r) => (r === n - 1 ? "Lost the final" : r === n - 2 ? "Lost in semis" : r === n - 3 ? "Lost in quarters" : `Lost in round ${r + 1}`);
  const o = B.out[id];
  if (o) return o.final ? lab(o.r) : `${lab(o.r)} <span class="muted">(proj.)</span>`;
  if (B.champion === id) return B.champ.at(-1).games[0]?.final ? `<strong>${ic("trophy")} Champion</strong>` : `${ic("trophy")} Champion <span class="muted">(proj.)</span>`;
  return "";
}
const wiRec = (x) => `${x.w}-${x.l}${x.t ? `-${x.t}` : ""}`;
function wiTable(R, W, BR, BW, hit) {
  const rows = W.order.map((id, i) => {
    const t = team(id), ri = R.order.indexOf(id) + 1, d = ri - (i + 1);
    return `<tr class="${myRow(id)} ${hit?.has(id) ? "wi-hit" : ""}"><td class="num">${i + 1}</td>
      <td><span class="wi-team" data-tpop="${id}">${logoImg(t, 20)}<span class="wi-nm">${esc(t.name)}</span></span><div class="small wi-po-sm">${wiResult(BW, id)}</div></td>
      <td class="num"><strong>${wiRec(W.rec[id])}</strong><div class="muted small">${f1(W.rec[id].pf)}</div></td>
      <td class="num muted">${wiRec(R.rec[id])}<div class="small">${ordinal(ri)}</div></td>
      <td class="num"><span class="${d > 0 ? "pos" : d < 0 ? "neg" : "muted"}">${d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : "–"}</span></td>
      <td class="small wi-po">${wiResult(BW, id)}<div class="muted">Real: ${wiResult(BR, id).replace(/<[^>]+>/g, "") || "–"}</div></td></tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="data wi-table"><thead><tr><th class="num">#</th><th>Team</th><th class="num" title="Record and total points">What if</th><th class="num" title="Real record and place">Real</th><th class="num" title="Places up or down from the real standings">±</th><th>Playoffs</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function wiBracketHtml(B, title) {
  if (!B) return "";
  const html = bracketParts(B).champ.replace(/ data-pogame="[^"]*" title="Open this matchup"/g, "").replace(/ pg-open/g, "");
  return `<div class="section-head"><h2>${title}</h2></div>${html}`;
}
// One line per team the change touched: record, place and how far it went.
function wiChanges(R, W, BR, BW, ids) {
  const strip = (s) => s.replace(/<[^>]+>/g, "").trim();
  const lines = ids.map((id) => {
    const t = team(id), ri = R.order.indexOf(id) + 1, wi = W.order.indexOf(id) + 1;
    return `<li class="${myRow(id)}">${logoImg(t, 18)}<span><strong>${esc(t.name)}</strong>: ${wiRec(W.rec[id])}, ${ordinal(wi)} <span class="muted">(really ${wiRec(R.rec[id])}, ${ordinal(ri)})</span> · ${strip(wiResult(BW, id))}${strip(wiResult(BW, id)) !== strip(wiResult(BR, id)) ? ` <span class="muted">(really ${strip(wiResult(BR, id))})</span>` : ""}</span></li>`;
  });
  return lines.length ? `<ul class="wi-changes">${lines.join("")}</ul>` : "";
}
// ---- data ----
function wiDraft(cb) {
  const b = state.base, key = `${state.leagueId}:${b.season}`;
  if (state.wiDraft?.key === key) return state.wiDraft;
  if (state.wiDraftLoading !== key) {
    state.wiDraftLoading = key;
    api(["mDraftDetail"]).then((raw) => { state.wiDraft = { key, picks: raw?.draftDetail?.picks || [] }; })
      .catch((e) => { state.wiDraft = { key, picks: [], error: e.message }; })
      .finally(() => { state.wiDraftLoading = null; cb(); });
  }
  return null;
}
// Every finished week's lineups (and this week's rosters), for walking trades back.
function wiAllWeeks(cb) {
  const b = state.base, need = wiWeeks().filter((wk) => wk <= b.current && !state.weekCache[wk]);
  if (!need.length || state.wiTried === b) return true;
  if (state.wiWeeksLoading !== b) {
    state.wiWeeksLoading = b;
    Promise.all(need.map((wk) => api(["mBoxscore", "mMatchupScore", "mRoster"], b.scoringPeriodFor(wk))
      .then((raw) => { if (state.base === b && !state.weekCache[wk]) state.weekCache[wk] = buildWeek(raw, wk); }).catch(() => {})))
      .finally(() => { state.wiWeeksLoading = null; state.wiTried = b; cb(); });
  }
  return false;
}
// Every team's record and place in the real season and in each scenario, side by side. A column opens that scenario.
function wiCompare(R, cols, mode) {
  const head = cols.map((c) => `<th class="num ${c.key === mode ? "on" : ""}"><button type="button" class="linkish" data-wi="${c.key}">${c.label}</button></th>`).join("");
  const rows = R.order.map((id, i) => {
    const t = team(id);
    const cells = cols.map((c) => {
      const S = c.S, k = S.order.indexOf(id) + 1, d = i + 1 - k;
      return `<td class="num ${c.key === mode ? "on" : ""}">${wiRec(S.rec[id])}<div class="small ${d > 0 ? "pos" : d < 0 ? "neg" : "muted"}">${ordinal(k)}${d > 0 ? ` ▲${d}` : d < 0 ? ` ▼${-d}` : ""}</div></td>`;
    }).join("");
    return `<tr class="${myRow(id)}"><td><span class="wi-team" data-tpop="${id}">${logoImg(t, 18)}<span class="wi-nm">${esc(t.name)}</span></span></td><td class="num">${wiRec(R.rec[id])}<div class="small muted">${ordinal(i + 1)}</div></td>${cells}</tr>`;
  }).join("");
  return `<div class="section-head"><h2>Side by side</h2><span class="muted small">Tap a column to open it</span></div>
    <div class="table-wrap"><table class="data wi-table wi-cmp"><thead><tr><th>Team</th><th class="num">Real</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
// Week by week: one team's games (its score and result, really and in the scenario), or every team's scores.
function wiWeekly(real, s, BR, sel) {
  const b = state.base, ids = Object.keys(b.teams), S = s.scores;
  const opts = `<option value="ALL" ${sel === "ALL" ? "selected" : ""}>All teams</option>${ids.map((id) => `<option value="${id}" ${sel === id ? "selected" : ""}>${esc(team(id).name)}</option>`).join("")}`;
  const head = `<div class="section-head wi-wk-head"><h2>Week by week</h2><select class="wi-wk-team" aria-label="Team">${opts}</select></div>`;
  const oppOf = (id, wk, B) => {
    if (wk <= b.regWeeks) {
      const m = wiGames(wk).find((g) => String(g.home.teamId) === id || String(g.away.teamId) === id);
      return m ? (String(m.home.teamId) === id ? String(m.away.teamId) : String(m.home.teamId)) : null;
    }
    const g = B?.champ.find((rd) => rd.wk === wk)?.games.find((x) => !x.bye && (x.a === id || x.c === id));
    return g ? (g.a === id ? g.c : g.a) : null;
  };
  const res = (a, o) => (a == null || o == null ? "" : Math.abs(a - o) < 0.005 ? "T" : a > o ? "W" : "L");
  const badge = (x) => (x ? `<span class="wi-res r-${x}">${x}</span>` : "");
  const weeks = wiWeeks();
  if (sel === "ALL") {
    const rows = s.W.order.map((id) => `<tr class="${myRow(id)}"><td class="wi-grid-team"><span class="wi-team" data-tpop="${id}">${logoImg(team(id), 18)}<span class="wi-nm">${esc(team(id).name)}</span></span></td>${weeks.map((wk) => {
      const w = S[id]?.[wk], r0 = real[id]?.[wk];
      if (!w || !r0) return `<td class="num muted">–</td>`;
      const d = w.pts - r0.pts, po = wk > b.regWeeks;
      const oR = po ? null : oppOf(id, wk, BR), flip = oR && res(w.pts, S[oR]?.[wk]?.pts) !== res(r0.pts, real[oR]?.[wk]?.pts);
      return `<td class="num ${flip ? (res(w.pts, S[oR][wk].pts) === "W" ? "wi-flip-w" : "wi-flip-l") : ""} ${w.done ? "" : "wi-proj"}">${f1(w.pts)}${Math.abs(d) >= 0.05 ? `<div class="small ${d > 0 ? "pos" : "neg"}">${signed(d)}</div>` : ""}</td>`;
    }).join("")}</tr>`).join("");
    return `${head}<p class="muted small wi-note">Each team's score in this scenario, with the change from its real score. Green or red: a regular-season game that flips to a win or a loss. Faded: projected.</p>
      <div class="table-wrap"><table class="data wi-grid"><thead><tr><th>Team</th>${weeks.map((wk) => `<th class="num">${wk > b.regWeeks ? `PO ${wk}` : `Wk ${wk}`}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const id = sel;
  const rows = weeks.map((wk) => {
    const w = S[id]?.[wk], r0 = real[id]?.[wk];
    if (!w || !r0) return "";
    const po = wk > b.regWeeks, oR = oppOf(id, wk, BR), oW = po ? oppOf(id, wk, s.B) : oR;
    if (po && !oR && !oW) return "";
    const rr = res(r0.pts, oR ? real[oR]?.[wk]?.pts : null), rw = res(w.pts, oW ? S[oW]?.[wk]?.pts : null), d = w.pts - r0.pts;
    const opp = (o) => (o ? `<span class="wi-opp">${logoImg(team(o), 16)}<span class="wi-nm">${esc(team(o).name)}</span></span>` : `<span class="muted">–</span>`);
    return `<tr class="${rr && rw && rr !== rw ? (rw === "W" ? "wi-flip-w" : "wi-flip-l") : ""} ${w.done ? "" : "wi-proj"}"><td class="wi-wk">${po ? `PO<br>Wk ${wk}` : `Wk ${wk}`}</td>
      <td>${po && oR !== oW ? `${opp(oW)}<div class="small muted">really ${oR ? esc(team(oR).name) : "no game"}</div>` : opp(oW)}</td>
      <td class="num muted">${f1(r0.pts)} ${badge(rr)}</td>
      <td class="num"><strong>${f1(w.pts)}</strong> ${badge(rw)}${w.done ? "" : `<div class="small muted">proj.</div>`}</td>
      <td class="num ${clsSign(d)}">${Math.abs(d) >= 0.05 ? signed(d) : "–"}</td></tr>`;
  }).join("");
  const RR = wiStandings(real).rec[id], WW = s.W.rec[id];
  return `${head}<div class="table-wrap"><table class="data wi-wk-table"><thead><tr><th>Wk</th><th>Opponent</th><th class="num">Real</th><th class="num">What if</th><th class="num">±</th></tr></thead>
    <tbody>${rows}</tbody><tfoot><tr><td colspan="2"><strong>Regular season</strong></td><td class="num muted">${wiRec(RR)}<div class="small">${f1(RR.pf)}</div></td><td class="num"><strong>${wiRec(WW)}</strong><div class="small">${f1(WW.pf)}</div></td><td class="num ${clsSign(WW.pf - RR.pf)}">${signed(WW.pf - RR.pf)}</td></tr></tfoot></table></div>`;
}
const WI_KIND = { trade: "Trade", waiver: "Waiver", freeagent: "Free agent", drop: "Drop" };
function renderWhatIf() {
  const el = $("view-whatif"), b = state.base;
  if (state.wiMode === "trades") state.wiMode = "moves";
  const mode = state.wiMode || "draft";
  const redraw = () => { if (state.tab === "whatif" && state.base === b) keepState(el, renderWhatIf); };
  const wait = (msg) => `<div class="loading small"><span class="spinner"></span> ${msg}</div>`;
  const key = `${state.leagueId}:${b.season}`;
  if (state.wiUndoKey !== key) { state.wiUndoKey = key; state.wiUndo = new Set(); state.wiF = null; }
  // Load everything up front, so switching scenarios is instant.
  const WK = ensureWeekly(redraw);
  if (!wiNowRosters() && state.wiNowLoading !== b) { state.wiNowLoading = b; getWeek(b.current).catch(() => {}).finally(redraw); }
  const D = wiDraft(redraw);
  const A = state.activity;
  if (!A) { state.activity = "loading"; loadActivity().then((d) => { state.activity = d; }).catch((e) => { state.activity = { error: e.message }; }).finally(redraw); }
  const actReady = A && A !== "loading" && !A.error, weeksReady = wiAllWeeks(redraw);
  const moves = actReady ? wiMoves(A) : [];
  if (actReady && weeksReady && D) { moves.push(...wiFoundTrades(moves, D.picks)); moves.sort((x, y) => x.date - y.date); }
  const { set, auto, partial, mv: undoneMv } = wiClosure(moves, state.wiUndo);
  const tabs = [["draft", "Draft day"], ["current", "Current rosters"], ["moves", `Undo moves${set.size ? ` (${set.size})` : ""}`]];
  const seg = `<div class="seg wi-seg" role="group" aria-label="What if">${tabs.map(([k, l]) => `<button type="button" data-wi="${k}" class="${mode === k ? "active" : ""}">${l}</button>`).join("")}</div>`;
  let body = "";
  if (!WK || !wiNowRosters()) body = wait("Loading every week's scores…");
  else {
    const real = wiRealScores(WK), R = wiStandings(real), BR = wiBracket(R.order, real);
    const now = wiNowRosters();
    // The three scenarios (each only once its data is in).
    const S = {};
    if (D?.picks.length) {
      const byTeam = {};
      for (const pk of D.picks) (byTeam[String(pk.teamId)] ||= []).push({ id: pk.playerId, eligible: null });
      const sc = wiFixedScores(WK, byTeam);
      S.draft = { scores: sc, W: wiStandings(sc) };
    }
    {
      const byTeam = Object.fromEntries(Object.entries(now).map(([id, ps]) => [id, ps.map((p) => ({ id: p.id, eligible: p.eligible }))]));
      const sc = wiFixedScores(WK, byTeam);
      S.current = { scores: sc, W: wiStandings(sc) };
    }
    if (undoneMv.length && actReady && weeksReady) {
      const { scores, hit } = wiUndoScores(WK, real, undoneMv);
      S.moves = { scores, W: wiStandings(scores), hit };
    }
    for (const s of Object.values(S)) s.B = wiBracket(s.W.order, s.scores);
    const me = myTeamId() != null ? String(myTeamId()) : null;
    const results = (k, title) => {
      const s = S[k];
      const ids = k === "moves" ? s.W.order.filter((id) => s.hit.has(id)) : me && s.W.rec[me] ? [me] : [];
      // Week by week: your team (or the first team a move touched), any team, or all of them.
      let sel = state.wiWeekTeam;
      if (!sel || (sel !== "ALL" && !b.teams[sel])) sel = k === "moves" && ids.length && !(me && ids.includes(me)) ? ids[0] : me && b.teams[me] ? me : "ALL";
      return `${wiChanges(R, s.W, BR, s.B, ids)}
        <div class="section-head"><h2>Standings ${title}</h2></div>${wiTable(R, s.W, BR, s.B, s.hit)}
        ${wiWeekly(real, s, BR, sel)}
        ${wiBracketHtml(s.B, `Playoffs ${title}`)}`;
    };
    if (mode === "draft") {
      if (!D) body = wait("Loading the draft…");
      else if (!S.draft) body = `<p class="muted">${D.error ? esc(D.error) : "This league's draft isn't available."}</p>`;
      else {
        const per = Math.round(D.picks.length / Math.max(1, new Set(D.picks.map((pk) => pk.teamId)).size));
        const kept = me ? D.picks.filter((pk) => String(pk.teamId) === me && (now[me] || []).some((p) => String(p.id) === String(pk.playerId))).length : 0;
        body = `<p class="muted small wi-note">Every team keeps the ${per} players it drafted all season: no pickups, drops or trades. Each week it starts its best lineup by ESPN's projections for that week (so injured, benched and bye-week players sit) and scores what those players really scored.${me ? ` ${kept} of your ${per} draft picks are still on your roster.` : ""}</p>
          ${results("draft", "with draft-day rosters")}`;
      }
    } else if (mode === "current") {
      body = `<p class="muted small wi-note">Every team plays the roster it has right now, all season long. Each week it starts its best lineup by ESPN's projections for that week (so injured, benched and bye-week players sit) and scores what those players really scored.</p>
        ${results("current", "with today's rosters")}`;
    } else {
      if (!A || A === "loading") body = wait("Loading moves…");
      else if (A.error) body = `<p class="muted">${esc(A.error)}</p>`;
      else if (!moves.length) body = `<p class="muted">No completed moves in this league this season.</p>`;
      else {
        // Filters: what kind of move, and whose. Opens on the whole league.
        const F = (state.wiF ||= { kind: "all", team: "ALL" });
        const involves = (M, tid) => M.mv.some((x) => x.from === tid || x.to === tid);
        const shown = moves.filter((M) => (F.kind === "all" || M.kind === F.kind) && (F.team === "ALL" || involves(M, F.team))).reverse();
        const nmIdx = {};
        for (const wk of wiWeeks()) for (const s of state.weekCache[wk]?.sides || []) for (const pl of s.players) nmIdx[String(pl.id)] ||= pl.name;
        const nm = (pid) => esc(A.players?.[pid]?.[0] || nmIdx[String(pid)] || `Player ${pid}`);
        const wkOf = (sp) => { for (let wk = 1; wk <= b.weeks; wk++) if (wiSps(wk).includes(sp)) return wk; return sp; };
        const row = (M) => {
          const on = set.has(M.id), forced = auto.has(M.id), part = partial.get(M.id);
          const when = M.week ? `Wk ${wkOf(M.week)}` : "Preseason";
          const date = M.found ? "found from weekly rosters" : new Date(M.date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
          const what = M.kind === "trade"
            ? M.sides.map((Sd) => `<span class="wi-tr-side">${logoImg(team(Sd.teamId), 16)} <strong>${esc(team(Sd.teamId).name)}</strong> got ${Sd.gets.map(nm).join(", ") || `<span class="muted">players who were gone again by the next week</span>`}</span>`).join("")
            : `<span class="wi-tr-side">${logoImg(team(M.teamId), 16)} <strong>${esc(team(M.teamId).name)}</strong>${M.adds?.length ? ` added ${M.adds.map(nm).join(", ")}` : ""}${M.adds?.length && M.drops?.length ? "," : ""}${M.drops?.length ? ` dropped ${M.drops.map(nm).join(", ")}` : ""}</span>`;
          return `<label class="wi-trade ${on ? "on" : ""} ${forced ? "forced" : ""} ${part && !on ? "partly" : ""}"><input type="checkbox" data-wtr="${esc(M.id)}" ${on ? "checked" : ""} ${forced ? "disabled" : ""}>
            <span class="wi-tr-body"><span class="wi-tr-when"><span class="wi-kind k-${M.kind}">${WI_KIND[M.kind] || M.kind}</span> ${when} · ${date}${M.bid ? ` · $${M.bid}` : ""}${forced ? ` · <em>undone too: it traded a player from a move you undid</em>` : part ? ` · <em>${part.map(nm).join(", ")} part undone too</em>` : ""}</span>${what}</span></label>`;
        };
        const kinds = [["all", "All"], ["trade", "Trades"], ["waiver", "Waivers"], ["freeagent", "Free agents"], ["drop", "Drops"]];
        const picker = `<div class="wi-filters">
            <div class="seg wi-kinds" role="group" aria-label="Kind of move">${kinds.map(([k, l]) => `<button type="button" data-wk="${k}" class="${F.kind === k ? "active" : ""}">${l}</button>`).join("")}</div>
            ${me && b.teams[me] ? `<button type="button" class="linkish wi-mine-f" data-wme="1">${F.team === me ? "Show all teams" : "Just my team"}</button>` : ""}
            <select class="wi-team-f" aria-label="Team"><option value="ALL">All teams</option>${Object.values(b.teams).map((tm) => `<option value="${tm.id}" ${String(tm.id) === F.team ? "selected" : ""}>${esc(tm.name)}</option>`).join("")}</select>
          </div>
          <div class="wi-bar"><span class="small muted">${shown.length} move${shown.length === 1 ? "" : "s"} shown · <strong>${set.size}</strong> undone${auto.size ? ` (${auto.size} automatically)` : ""}${partial.size ? ` · ${partial.size} other${partial.size === 1 ? "" : "s"} adjusted` : ""}</span>
            <span class="wi-acts">${shown.length ? `<button type="button" class="linkish" data-wall="1">Undo all shown</button>` : ""}${state.wiUndo.size ? `<button type="button" class="linkish" data-wclr="1">Clear</button>` : ""}</span></div>
          <div class="wi-trades wi-scroll">${shown.map(row).join("") || `<p class="muted small">No moves match.</p>`}</div>`;
        body = `<p class="muted small wi-note">Check any trades, waiver claims, pickups or drops to see the season without them. Players go back where they came from (a team, or free agency) from that week on. Each team keeps the lineups it really set, and a returning player fills the spot left open. A later move of the same player is undone too.</p>
          ${picker}
          ${!set.size ? `<p class="muted small">Check a move to see the season without it.</p>` : !weeksReady ? wait("Loading every week's lineups…") : results("moves", `without ${set.size === 1 ? "that move" : "those moves"}`)}`;
      }
    }
    // Side by side: every scenario that's ready.
    const cols = [["draft", "Draft day"], ["current", "Current"], ["moves", "Undo moves"]].filter(([k]) => S[k]).map(([k, l]) => ({ key: k, label: l, S: S[k].W }));
    if (cols.length) body += wiCompare(R, cols, mode);
  }
  el.innerHTML = `<div class="section-head"><h2>What if…</h2></div>${seg}${body}`;
  const listEl = el.querySelector(".wi-scroll");
  if (listEl && state.wiListTop) listEl.scrollTop = state.wiListTop;
  const keepList = () => { state.wiListTop = el.querySelector(".wi-scroll")?.scrollTop || 0; };
  el.querySelectorAll("[data-wi]").forEach((btn) => btn.addEventListener("click", () => { state.wiMode = btn.dataset.wi; keepState(el, renderWhatIf); }));
  el.querySelectorAll("[data-wk]").forEach((btn) => btn.addEventListener("click", () => { state.wiF.kind = btn.dataset.wk; state.wiListTop = 0; keepState(el, renderWhatIf); }));
  el.querySelector(".wi-team-f")?.addEventListener("change", (e) => { state.wiF.team = e.target.value; state.wiListTop = 0; keepState(el, renderWhatIf); });
  el.querySelector("[data-wme]")?.addEventListener("click", () => { const me = String(myTeamId()); state.wiF.team = state.wiF.team === me ? "ALL" : me; state.wiListTop = 0; keepState(el, renderWhatIf); });
  el.querySelector(".wi-wk-team")?.addEventListener("change", (e) => { state.wiWeekTeam = e.target.value; keepState(el, renderWhatIf); });
  el.querySelectorAll("[data-wtr]").forEach((cb) => cb.addEventListener("change", () => {
    keepList();
    const s = new Set(state.wiUndo);
    if (cb.checked) s.add(cb.dataset.wtr); else s.delete(cb.dataset.wtr);
    state.wiUndo = s;
    keepState(el, renderWhatIf);
  }));
  el.querySelector("[data-wall]")?.addEventListener("click", () => {
    keepList();
    state.wiUndo = new Set([...state.wiUndo, ...[...el.querySelectorAll("[data-wtr]")].map((x) => x.dataset.wtr)]);
    keepState(el, renderWhatIf);
  });
  el.querySelector("[data-wclr]")?.addEventListener("click", () => { keepList(); state.wiUndo = new Set(); keepState(el, renderWhatIf); });
}

// ---------- A playoff game: the matchup, and both teams' best possible lineups ----------
// Opened from a game on the Playoffs tab (or the Bracket popup). "Matchup" is the real matchup this week, or for a
// later week the lineups as they're set now; "Best possible" puts each team's highest-projected eligible players
// in every spot (ESPN's projections for that week), with how much that would add and the win chance.
// Player names in lineup rows come first: where one is cut off, drop the small team logo (the team is on the
// line below), then the position tag. The injury badge always stays.
function fitNames(root) {
  if (!root) return;
  const cut = (n) => { const l = n.querySelector(".pl-link"); return l && l.scrollWidth > l.clientWidth; };
  root.querySelectorAll(".mx-rows .mx-name").forEach((n) => {
    n.classList.remove("nm-tight1", "nm-tight2");
    if (!cut(n)) return;
    n.classList.add("nm-tight1");
    if (cut(n) && n.querySelector(".mx-bpos")) { n.classList.remove("nm-tight1"); n.classList.add("nm-tight2"); }
  });
}
// Run it whenever lineup rows are drawn or redrawn anywhere (Matchup tab, live updates, popups) and on resize.
{
  let queued = false;
  const fitAll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (document.querySelector(".mx-rows")) fitNames(document); }); };
  new MutationObserver(fitAll).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("resize", fitAll);
}
// NFL data (games, opponent ranks, byes) for any scoring period, loaded once.
function ensureNflFor(sp, cb) {
  const c = (state.nflSp ||= {});
  if (c[sp]?.data) return c[sp].data;
  if (!c[sp]) {
    c[sp] = {};
    loadNfl(sp).then((d) => { c[sp].data = d || {}; }).catch(() => { c[sp].data = {}; }).finally(() => cb?.());
  }
  return null;
}
function openPoGame(wk, a, c) {
  const b = state.base, cur = state.weekCache?.[b.current] || state.week;
  const isNow = state.week?.week === wk;
  const real = isNow ? state.week.matchups.find((m) => m.away && [String(m.home.teamId), String(m.away.teamId)].sort().join() === [String(a), String(c)].sort().join()) : null;
  const sps = playoffPeriods().filter((x) => x.wk === wk).map((x) => x.sp);
  if (!sps.length) sps.push(b.scoringPeriodFor(wk));
  const sp = sps.at(-1), M = strengthModel();
  let view = "now";
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("trophy")} Week ${wk}</h2></div>
    <div class="seg pg-tabs" role="group"><button type="button" data-v="now" class="active">${real ? "Matchup" : "Lineups as set"}</button><button type="button" data-v="best">Best possible lineups</button></div><div class="pg-body"></div>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full");
  const body = $("pl-modal-body").querySelector(".pg-body");
  const draw = () => {
    if (!body.isConnected) return;
    if (view === "now" && real) { body.innerHTML = matchupDetail(real, true); fitNames(body); return; }
    const WK = isNow ? null : ensureWeekly(() => draw());
    const nfl = isNow ? null : ensureNflFor(sp, () => draw());
    if (!isNow && (!WK || !nfl)) { body.innerHTML = `<div class="loading small"><span class="spinner"></span> Loading projections…</div>`; return; }
    // Each player's projection for that week (both NFL weeks if a round lasts two).
    const projOf = (p) => (isNow ? p.proj ?? 0 : sum(sps, (x) => WK.players?.[p.id]?.j?.[x] ?? 0));
    const players = (id) => ((isNow ? state.week : cur).sides.find((s) => String(s.teamId) === String(id))?.players || []);
    // A player as he'd be in that week: in a later week, that week's projection and opponent, nothing played.
    const asOf = (p, slotId) => (isNow ? { ...p, slotId } : { ...p, slotId, proj: projOf(p), played: false, actual: 0, short: "", line: "", opp: computeOpp(nfl, p.posId, p.proId, sp) });
    const build = (id) => {
      const ps = players(id);
      if (view === "best") {
        const L = optimalLineup(ps, b.slotCounts, projOf).lineup, on = new Set(L.map((x) => String(x.p.id)));
        return { starters: L.map((x) => asOf(x.p, x.slot)), bench: ps.filter((pl) => !on.has(String(pl.id))).map((pl) => asOf(pl, pl.slotId === IR ? IR : BENCH)).sort((x, y) => y.proj - x.proj) };
      }
      return { starters: ps.filter((pl) => pl.slotId !== BENCH && pl.slotId !== IR).map((pl) => asOf(pl, pl.slotId)), bench: ps.filter((pl) => pl.slotId === BENCH || pl.slotId === IR).map((pl) => asOf(pl, pl.slotId)) };
    };
    const side = (id) => {
      const X = build(id), st = X.starters.sort((x, y) => SLOT_DISPLAY.indexOf(x.slotId) - SLOT_DISPLAY.indexOf(y.slotId));
      return { teamId: Number(id), starters: st, bench: X.bench, score: sum(st, (pl) => pl.actual || 0), proj: sum(st, (pl) => pl.proj || 0), get liveProj() { return liveProjFor(st); } };
    };
    const H = side(a), A = side(c);
    const fake = { id: `pg-${wk}-${a}-${c}`, home: H, away: A, wp: normCdf((H.proj - A.proj) / (M.spread(wk) * Math.SQRT2)), playoff: wk > b.regWeeks };
    let html;
    if (isNow) html = matchupDetail(fake, true);
    else {
      // A later week is drawn as not started: no live game lines (and no scoreboard loaded for that week).
      const sw = state.week, sg = state.gameStatus, sl = state.gameStatusLoading;
      state.week = { ...sw, status: "upcoming", sp, week: wk }; state.gameStatus = null; state.gameStatusLoading = true;
      try { html = matchupDetail(fake, true); } finally { state.week = sw; state.gameStatus = sg; state.gameStatusLoading = sl; }
    }
    // How the best lineups compare with the ones set now.
    const setTotal = (id) => sum(players(id).filter((pl) => pl.slotId !== BENCH && pl.slotId !== IR), projOf);
    const sg = (v) => `${v > 0 ? "+" : ""}${f1(v)}`;
    const note = view === "best"
      ? `<p class="small muted pg-gain">Each team's highest-projected eligible players in every spot. Over the lineups as set now: ${esc(team(a).abbrev || team(a).name)} ${sg(H.proj - setTotal(a))}, ${esc(team(c).abbrev || team(c).name)} ${sg(A.proj - setTotal(c))}. <span class="pg-newbar"></span> green edge = not in the lineup as set now.</p>`
      : `<p class="small muted pg-gain">The lineups each team has set right now, with ESPN's projections for week ${wk}.</p>`;
    body.innerHTML = note + html;
    if (view === "best") {
      const setIds = new Set([...players(a), ...players(c)].filter((pl) => pl.slotId !== BENCH && pl.slotId !== IR).map((pl) => String(pl.id)));
      body.querySelector(".mx-rows")?.querySelectorAll(".mx-name").forEach((n) => {
        const id = n.querySelector(".pl-link[data-pid]")?.dataset.pid;
        if (id && !setIds.has(id)) { const s = n.closest(".mx-side"); s?.classList.add("pg-isnew"); s?.setAttribute("title", "Not in the lineup as set now"); }
      });
    }
    fitNames(body);
  };
  $("pl-modal-body").querySelectorAll(".pg-tabs button").forEach((btn) => btn.addEventListener("click", () => {
    view = btn.dataset.v;
    $("pl-modal-body").querySelectorAll(".pg-tabs button").forEach((x) => x.classList.toggle("active", x === btn));
    draw();
  }));
  draw();
}
document.addEventListener("click", (e) => {
  const g = e.target.closest?.("[data-pogame]");
  if (!g || e.target.closest("a, [data-gotab]")) return;
  e.stopPropagation();
  const [wk, a, c] = g.dataset.pogame.split("|");
  openPoGame(Number(wk), a, c);
}, true);

// ---------- Final standings outlook (Playoffs tab) ----------
// Plays out the rest of the season many times: the regular season, the playoff bracket and both consolation
// ladders (ESPN's pairing rule), with each game's scores drawn from the teams' strength (strengthModel). Every run
// gives each team a final place (1st = champion, 2nd = runner-up, then the knocked-out teams by their
// placement games, then the consolation ladder). Run again as of a week earlier to show who moved.
function simulateFinish(cutoff, runs = 2000) {
  const b = state.base, ss = b.raw.settings?.scheduleSettings || {}, spots = ss.playoffTeamCount || 0;
  if (spots < 2) return null;
  const ids = Object.keys(b.teams), N = ids.length;
  const known = (m) => m.matchupPeriodId <= cutoff && m.winner && m.winner !== "UNDECIDED";
  // Strength: results up to the cutoff blended with today's rosters (strengthModel).
  const M = strengthModel(cutoff), LWf = liveWeekGames(M);
  let off = {}; // per simulated season: each team's shared strength error
  let seed = 98765 + cutoff;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const normal = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
  const po = b.schedule.filter((m) => m.matchupPeriodId > b.regWeeks && m.playoffTierType && m.playoffTierType !== "NONE");
  const realGame = (tier, wk, a, c) => po.find((m) => m.playoffTierType === tier && m.matchupPeriodId === wk && m.away && known(m) && [m.home.teamId, m.away.teamId].map(String).sort().join() === [a, c].sort().join());
  // One game: the real result if it's known by the cutoff, otherwise drawn.
  const play = (tier, wk, a, c) => {
    const g = tier && realGame(tier, wk, a, c);
    if (g) return g.winner === "HOME" ? String(g.home.teamId) : String(g.away.teamId);
    return M.exp(a, wk) + off[a] + M.noise(wk) * normal() >= M.exp(c, wk) + off[c] + M.noise(wk) * normal() ? a : c;
  };
  const size = 2 ** Math.ceil(Math.log2(spots)), rounds = Math.log2(size);
  const listed = [...new Set(playoffPeriods().map((p) => p.wk))];
  const weeks = Array.from({ length: Math.max(rounds, listed.length) }, (_, r) => listed[r] ?? b.regWeeks + r + 1);
  const reg = b.schedule.filter((m) => m.matchupPeriodId <= b.regWeeks && m.away);
  const counts = Object.fromEntries(ids.map((id) => [id, new Array(N).fill(0)]));
  // Who each team plays in each playoff week (W = championship bracket, P = placement games, C = consolation).
  const opps = Object.fromEntries(ids.map((id) => [id, weeks.map(() => ({}))]));
  const rec = (id, r, k) => { if (opps[id]?.[r]) opps[id][r][k] = (opps[id][r][k] || 0) + 1; };
  for (let n = 0; n < runs; n++) {
    // Regular season: record, then points for (the leagues' tiebreaker).
    const w = Object.fromEntries(ids.map((id) => [id, 0])), pf = Object.fromEntries(ids.map((id) => [id, 0]));
    off = Object.fromEntries(ids.map((id) => [id, M.tau * normal()]));
    for (const m of reg) {
      const h = String(m.home.teamId), a = String(m.away.teamId);
      if (known(m)) { pf[h] += m.home.totalPoints || 0; pf[a] += m.away.totalPoints || 0; if (m.winner === "HOME") w[h]++; else if (m.winner === "AWAY") w[a]++; else { w[h] += 0.5; w[a] += 0.5; } continue; }
      const wk = m.matchupPeriodId, L = cutoff === Infinity || cutoff >= state.base.current - 1 ? LWf.games[m.id] : null;
      const hs = L ? L.h + L.sh * normal() : M.exp(h, wk) + off[h] + M.noise(wk) * normal();
      const as = L ? L.a + L.sa * normal() : M.exp(a, wk) + off[a] + M.noise(wk) * normal();
      pf[h] += hs; pf[a] += as; w[hs >= as ? h : a]++;
    }
    const order = [...ids].sort((x, y) => w[y] - w[x] || pf[y] - pf[x]);
    const seedOf = Object.fromEntries(order.map((id, i) => [id, i + 1]));
    // Championship bracket.
    let slots = bracketOrder(size).map((s) => (s <= spots ? order[s - 1] : null));
    const knocked = [];
    for (let r = 0; r < rounds; r++) {
      const next = [];
      knocked[r] = [];
      for (let i = 0; i < slots.length; i += 2) {
        const a = slots[i], c = slots[i + 1];
        if (!a || !c) { if (a || c) rec(a || c, r, "W:bye"); next.push(a || c); continue; }
        rec(a, r, `W:${c}`); rec(c, r, `W:${a}`);
        const win = play("WINNERS_BRACKET", weeks[r], a, c);
        next.push(win); knocked[r].push(win === a ? c : a);
      }
      slots = next;
    }
    // A ladder: returns its teams best-first. Places come from the last week's games in ladder order (the
    // top game is for the highest place left, and so on down; the team with the bye finishes last), as ESPN
    // does.
    const ladder = (tier, pool, from) => {
      const wins = Object.fromEntries(pool.map((id) => [id, 0]));
      let places = [...pool].sort((x, y) => seedOf[x] - seedOf[y]);
      let last = {};
      for (let r = from; r < weeks.length; r++) {
        const o = [...pool].sort((x, y) => wins[y] - wins[x] || seedOf[x] - seedOf[y]);
        const pairs = [];
        for (let i = 0; i < o.length; i += 2) {
          if (i + 1 < o.length && last[o[i]] === o[i + 1]) { const j = o.findIndex((x, k) => k > i + 1 && last[o[i]] !== x); if (j > 0) [o[i + 1], o[j]] = [o[j], o[i + 1]]; }
          pairs.push([o[i], o[i + 1] || null]);
        }
        last = {};
        places = [];
        const T = tier === "WINNERS_CONSOLATION_LADDER" ? "P" : "C";
        for (const [a, c] of pairs) {
          if (!c) { rec(a, r, `${T}:bye`); wins[a]++; places.push(a); continue; }
          rec(a, r, `${T}:${c}`); rec(c, r, `${T}:${a}`);
          const win = play(tier, weeks[r], a, c);
          wins[win]++;
          places.push(win, win === a ? c : a);
          last[a] = c; last[c] = a;
        }
      }
      return places;
    };
    // Final places: champion, runner-up, then each round's knocked-out teams (latest round first), then the rest.
    const finish = [slots[0], ...knocked[rounds - 1]];
    for (let r = rounds - 2; r >= 0; r--) finish.push(...(knocked[r].length > 1 ? ladder("WINNERS_CONSOLATION_LADDER", knocked[r], r + 1) : knocked[r]));
    finish.push(...ladder("LOSERS_CONSOLATION_LADDER", order.slice(spots), 0));
    finish.forEach((id, i) => { if (counts[id]) counts[id][i]++; });
  }
  return Object.fromEntries(ids.map((id) => {
    const c = counts[id].map((x) => x / runs), exp = c.reduce((s, p, i) => s + p * (i + 1), 0);
    let acc = 0, lo = N, hi = 1;
    c.forEach((p, i) => { acc += p; if (acc >= 0.1 && lo === N) lo = i + 1; if (acc >= 0.9 && hi === 1) hi = i + 1; }); // 10th–90th percentile
    const po = weeks.map((wk, r) => ({ wk, list: Object.entries(opps[id][r]).map(([k, n]) => ({ tier: k.split(":")[0], opp: k.split(":")[1], p: n / runs })).sort((x, y) => y.p - x.p) }));
    return [id, { dist: c, exp, best: Math.min(lo, hi), worst: Math.max(lo, hi), likely: c.indexOf(Math.max(...c)) + 1, title: c[0], opps: po }];
  }));
}
function finishOutlook() {
  const b = state.base;
  const done = [...new Set(b.schedule.filter((m) => m.winner && m.winner !== "UNDECIDED").map((m) => m.matchupPeriodId))].sort((x, y) => x - y);
  const last = done.at(-1) || 0;
  const key = `${b.season}:${last}:${b.schedule.filter((m) => m.winner && m.winner !== "UNDECIDED").length}`;
  const M = strengthModel(last), live = liveWeekGames(M).stamp;
  if (state.finishOut?.key === key && state.finishOut.M === M && state.finishOut.live === live) return state.finishOut;
  const now = simulateFinish(last), before = last > 0 ? simulateFinish(done.at(-2) || 0) : null;
  state.finishOut = { key, M, live, now, before, last };
  return state.finishOut;
}
function finishHtml() {
  const F = finishOutlook();
  if (!F?.now) return "";
  const ids = Object.keys(F.now).sort((x, y) => F.now[x].exp - F.now[y].exp), N = ids.length;
  const settled = ids.every((id) => Math.max(...F.now[id].dist) > 0.999); // every place decided
  const rows = ids.map((id, i) => {
    const o = F.now[id], prev = F.before?.[id], t = team(id);
    // Movement over the last week: change in expected finish, shown as places up or down (rounded).
    const move = prev ? Math.round((prev.exp - o.exp) * 10) / 10 : 0;
    const mv = !prev || Math.abs(move) < 0.3 ? `<span class="muted">–</span>` : `<span class="${move > 0 ? "pos" : "neg"}">${move > 0 ? "▲" : "▼"} ${f1(Math.abs(move))}</span>`;
    const strip = o.dist.map((p, k) => `<i style="--p:${Math.min(1, p * 2.2).toFixed(2)}" title="${ordinal(k + 1)}: ${oddsPct(p)}"></i>`).join("");
    return `<tr class="${myRow(id)}"><td class="num fo-rk">${i + 1}</td>
      <td><div class="team-cell" data-tpop="${id}">${logoImg(t, 26)}<div><strong>${esc(t.name)}</strong><div class="small muted">${recordStr(t)}</div></div></div></td>
      <td class="num"><strong>${f1(o.exp)}</strong></td>
      <td class="num">${mv}</td>
      <td class="num fo-range">${o.best === o.worst ? ordinal(o.best) : `${ordinal(o.best)}–${ordinal(o.worst)}`}</td>
      <td class="fo-strip-td"><span class="fo-strip" style="--n:${N}">${strip}</span></td>
      <td class="num">${oddsPct(o.title)}</td></tr>`;
  }).join("");
  return `<div class="section-head"><h2>${settled ? "Final standings" : "Projected final standings"}</h2>${F.before ? `<span class="muted small">Change since before week ${F.last}</span>` : ""}</div>
    <div class="table-wrap"><table class="data fo-table"><thead><tr><th class="num">#</th><th>Team</th><th class="num" title="Average final place across the simulations">Avg finish</th><th class="num" title="Places gained or lost in the projected finish since a week ago">Week</th><th class="num" title="80% of the simulated seasons end in this range">Range</th><th title="Chance of each final place, 1st on the left">Odds by place (1st → ${ordinal(N)})</th><th class="num" title="Chance to win the championship">Title</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="muted small">From 2,000 simulations of the rest of the season, the playoffs and the consolation games, using each team's scoring this season and its current roster. Darker squares are likelier places.</p>`;
}

// ---------- Season ----------
function renderSeason() {
  const el = $("view-season");
  const season = buildSeason();
  if (!season.weeks.length) {
    el.innerHTML = `<div class="section-head"><h2>Season overview</h2></div><p class="muted">Season stats appear after the first week is final.</p>`;
    return;
  }
  // Computers split the page into three sub-tabs; phones scroll through all of it.
  const desk = DESK.matches, sub = desk ? (state.standings.sub ||= "standings") : null;
  const show = (k) => (!desk || sub === (k === "awards" ? "standings" : k) ? "" : "hidden");
  const SUBS = [["standings", "Standings & Awards"], ["pos", "Position Rankings"], ["luck", "Luck & Weekly Scoring"]];
  el.innerHTML = `${desk ? `<div class="seg st-subs" role="tablist">${SUBS.map(([k, l]) => `<button type="button" role="tab" data-stsub="${k}" class="${sub === k ? "active" : ""}">${l}</button>`).join("")}</div>` : ""}
    <section class="st-sec" ${show("standings")}><div class="section-head"><h2>Standings & power rankings</h2><span class="muted small">Through week ${season.weeks[season.weeks.length - 1]}</span></div>
    ${desk ? `<div class="st-top"><div class="st-main"><div id="st-table"></div></div><aside class="st-rail" id="st-rail"></aside></div>` : `<div id="st-table"></div>`}</section>
    <section class="st-sec" ${show("pos")}><div class="section-head"><h2>Position rankings</h2><span class="muted small">Each team's current roster, by points per game this season</span></div><div id="pr-table"></div></section>
    <section class="st-sec st-luck" ${show("luck")}><div><div class="section-head"><h2>Luck meter</h2><span class="muted small">Actual wins minus expected wins (based on weekly scores vs. the whole league)</span></div>
    <div class="card chart-card" id="luck-chart"></div></div>
    <div><div class="section-head"><h2>Weekly scores</h2><span class="muted small">Darker = higher score relative to the league</span></div>
    <div class="card chart-card" id="heatmap"></div></div></section>
    <section class="st-sec" id="aw-sec" ${show("awards")}></section>`;
  el.querySelectorAll("[data-stsub]").forEach((b) => b.addEventListener("click", () => { state.standings.sub = b.dataset.stsub; renderSeason(); }));
  const odds = playoffOdds();
  const cols = [
    { key: "rank", label: "#", num: true },
    { key: "name", label: "Team", render: (r) => `<div class="team-cell" data-tpop="${r.id}">${logoImg(r, 34)}<div><strong>${esc(r.name)}${poSeed(r.id)}</strong><div class="small muted">${esc(r.owner)}</div></div></div>` },
    { key: "wins", label: "Record", sort: (r) => r.winPct * 1000 + r.pf / 1e4, render: (r) => recordStr(r) },
    { key: "pf", label: "PF", num: true, render: (r) => f1(r.pf) },
    { key: "pa", label: "PA", num: true, cls: "st-x", render: (r) => f1(r.pa) },
    { key: "avg", label: "Avg", num: true, cls: "st-x", render: (r) => f1(r.avg) },
    { key: "recent", label: "Last 3", num: true, cls: "hide-sm", title: "Average score over the last 3 games", render: (r) => f1(r.recent) },
    { key: "apPct", label: "All-play", num: true, cls: "st-x", title: "Record if every team played every other team each week", render: (r) => `${r.apW}-${r.apL}` },
    { key: "luck", label: "Luck", num: true, cls: "st-x", title: "Wins above/below expectation", render: (r) => `<span class="${clsSign(r.luck)}">${signed(r.luck)}</span>` },
    { key: "streak", label: "Streak", cls: "hide-sm", sort: (r) => (r.streak[0] === "W" ? 1 : -1) * parseInt(r.streak.slice(1) || 0) },
    { key: "powerRank", label: "Power", num: true, cls: "st-x", title: "Power ranking: blends all-play record, actual record and recent scoring", sort: (r) => r.powerRank, render: (r) => `<strong>${r.powerRank}</strong>` },
    ...(odds ? [
      { key: "po", label: "Playoffs", num: true, title: `Chance to make the playoffs (top ${odds.spots}), from 5,000 simulations of the rest of the season`, sort: (r) => odds.teams[r.id]?.playoffs ?? 0, render: (r) => oddsCell(odds.teams[r.id]?.playoffs ?? 0) },
      ...(odds.byes ? [{ key: "bye", label: "Bye", num: true, cls: "hide-sm", title: `Chance to finish top ${odds.byes} and earn a first-round bye`, sort: (r) => odds.teams[r.id]?.bye ?? 0, render: (r) => oddsCell(odds.teams[r.id]?.bye ?? 0) }] : []),
      { key: "seed", label: "Proj. seed", num: true, cls: "hide-sm", dir: 1, title: "Average finishing position across the simulations", sort: (r) => odds.teams[r.id]?.seed ?? 99, render: (r) => f1(odds.teams[r.id]?.seed ?? 0) },
    ] : []),
    { key: "rosterValue", label: "Roster value", num: true, cls: "st-x", title: "Total FantasyCalc trade value of the team's current roster", render: (r) => (r.rosterValue == null ? `<span class="muted">–</span>` : fmtVal(r.rosterValue)) },
  ];
  // Roster value needs this week's rosters and FantasyCalc values; both load in the background.
  const values = ensureValues(), rosterWeek = ensureCurrentRosters();
  if (values?.byId?.size && rosterWeek) {
    const rosters = rostersWithValues();
    for (const r of season.rows) r.rosterValue = rosters[r.id] ? sum(rosters[r.id], (p) => p.value) : null;
  }
  const draw = () => $("st-table").replaceChildren(sortableTable(cols, season.rows, state.standings.sort, draw, { rowClass: (r) => `${myRow(r.id)} ${poOut(r.id) ? "po-out" : ""}` }));

  draw();
  // Computers: a column beside the standings with the playoff race (and the award leaders, below).
  if ($("st-rail")) {
    const race = odds ? [...season.rows].sort((a, b) => (odds.teams[b.id]?.playoffs ?? 0) - (odds.teams[a.id]?.playoffs ?? 0)) : [];
    $("st-rail").innerHTML = race.length ? `<div class="card st-race"><h3>Playoff race</h3><p class="muted small">Chance to make the top ${odds.spots}</p>
      ${race.map((r, i) => { const x = odds.teams[r.id]?.playoffs ?? 0; return `<div class="race-row ${myRow(r.id)} ${i === odds.spots - 1 ? "cutline" : ""}" data-tpop="${r.id}">${logoImg(r, 22)}<span class="race-nm">${esc(r.name)}</span><span class="race-bar"><i style="width:${Math.round(x * 100)}%" class="${x >= 0.75 ? "hi" : x <= 0.25 ? "lo" : ""}"></i></span>${oddsCell(x)}</div>`; }).join("")}</div>` : "";
  }
  // Position rankings: each team's current roster, group by group, and overall.
  const PR = positionRanks();
  if (!PR) $("pr-table").innerHTML = `<div class="loading small"><span class="spinner"></span> Loading rosters…</div>`;
  else {
    // tier 0 (best) … 4 (worst) shades the cell on computers.
    const rk = (r, n) => `<span class="rk ${r <= Math.ceil(n / 3) ? "easy" : r > n - Math.ceil(n / 3) ? "tough" : ""} rkh t${Math.min(4, Math.floor(((r - 1) / Math.max(1, n - 1)) * 5))}">${ordinal(r)}</span>`;
    const prCols = [
      { key: "name", label: "Team", sort: (r) => team(r.id).name, render: (r) => `<div class="team-cell" data-tpop="${r.id}">${logoImg(team(r.id), 28)}<div><strong>${esc(team(r.id).name)}</strong></div></div>` },
      ...PR.groups.map((g) => ({ key: g, label: g, num: true, dir: 1, title: `Rank by points per game of the team's top ${g === "FLEX" ? "flex options" : g + "s"} this season`, sort: (r) => r.rank[g], render: (r) => `${rk(r.rank[g], PR.rows.length)}<div class="pt-sub">${f1(r.val[g])}</div>` })),
      { key: "overall", label: "Overall", num: true, dir: 1, title: "Rank by the whole starting lineup's points per game", sort: (r) => r.rank.overall, render: (r) => `<strong>${rk(r.rank.overall, PR.rows.length)}</strong><div class="pt-sub">${f1(r.val.overall)}</div>` },
    ];
    const prSort = (state.posRankSort ||= { key: "overall", dir: 1 });
    const drawPr = () => $("pr-table").replaceChildren(sortableTable(prCols, PR.rows, prSort, drawPr, { rowClass: (r) => myRow(r.id), tableClass: "pr-rank-table" }));
    drawPr();
  }
  // Wide screens without the sub-tabs: Standings and Position rankings next to each other.
  if (!desk) { const g = document.createElement("div"); g.className = "st-grid"; const prHead = $("pr-table").previousElementSibling, a = document.createElement("div"), b = document.createElement("div");
    $("st-table").before(g); a.append($("st-table")); b.append(prHead, $("pr-table")); g.append(a, b); }
  if (desk) $("st-table").after($("aw-sec")); // computers: the awards sit right under the standings
  else $("st-table").insertAdjacentHTML("afterend", fcCredit());
  $("luck-chart").innerHTML = luckChart(season.rows);
  $("heatmap").innerHTML = heatmap(season);
  // Season awards: how many of each weekly award every team has won (regular season).
  $("aw-sec").insertAdjacentHTML("beforeend", `<div class="section-head"><h2>Season awards</h2><button type="button" class="aw-key" id="aw-key">Icon key</button></div><div id="aw-table"></div>`);
  $("aw-key").addEventListener("click", () => showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("trophy")} Award icons</h2></div>
    <ul class="aw-keylist">${AWARD_ORDER.map((k) => `<li>${awardIcon(k, 22)}<span>${esc(AWARD_NAMES[k])}</span></li>`).join("")}</ul>
    <p class="muted small">Weekly awards, counted over the regular season.</p>`));
  const tally = ensureAwardTally(() => { if (state.tab === "season" && state.week) renderSeason(); });
  if (!tally || tally === "loading") { $("aw-table").innerHTML = `<div class="loading small"><span class="spinner"></span> Counting weekly awards…</div>`; return; }
  const awRows = season.rows.map((r) => { const aw = Object.fromEntries(AWARD_ORDER.map((k) => [k, (tally[r.id]?.[k] || []).length])); return { ...r, aw, total: sum(Object.values(aw)) }; });
  const awCols = [
    { key: "name", label: "Team", render: (r) => `<div class="team-cell" data-tpop="${r.id}">${logoImg(r, 28)}<div><strong>${esc(r.name)}</strong></div></div>` },
    ...AWARD_ORDER.map((k) => ({ key: k, label: awardIcon(k, 18), title: AWARD_NAMES[k], num: true, sort: (r) => r.aw[k], render: (r) => (r.aw[k] ? String(r.aw[k]) : `<span class="muted">–</span>`) })),
    { key: "total", label: "Total", num: true, render: (r) => `<strong>${r.total}</strong>` },
  ];
  const awSort = (state.awardSort ||= { key: "total", dir: -1 });
  const drawAw = () => $("aw-table").replaceChildren(sortableTable(awCols, awRows, awSort, drawAw, { rowClass: (r) => myRow(r.id), tableClass: "aw-table" }));
  drawAw();
  if ($("st-rail")) {
    const lead = AWARD_ORDER.map((k) => { const best = Math.max(0, ...awRows.map((r) => r.aw[k])); return [k, best, awRows.filter((r) => best && r.aw[k] === best)]; });
    $("st-rail").insertAdjacentHTML("beforeend", `<div class="card st-leaders"><h3>Award leaders</h3>
      ${lead.map(([k, n, who]) => `<div class="lead-row">${awardIcon(k, 20)}<span class="lead-what">${esc(AWARD_NAMES[k])}</span><span class="lead-who">${n ? `${who.slice(0, 2).map((r) => `<span data-tpop="${r.id}">${esc(r.name)}</span>`).join(", ")}${who.length > 2 ? ` +${who.length - 2}` : ""} <b>${n}</b>` : `<span class="muted">–</span>`}</span></div>`).join("")}</div>`);
  }
}

// How strong each team's current roster is at each spot: points per game this season of the players
// who'd start there (as many as the lineup holds), the flex spots filled from what's left, and overall.
// Ranked 1st (best) down. Null while this week's rosters load.
function positionRanks() {
  const wk = ensureCurrentRosters();
  if (!wk) return null;
  const sc = state.base.slotCounts || {};
  const groups = [["QB", 0, 1], ["RB", 2, 2], ["WR", 4, 3], ["TE", 6, 4], ["K", 17, 5], ["D/ST", 16, 16]].filter(([, slot]) => sc[slot]);
  const flexN = (sc[23] || 0) + (sc[3] || 0) + (sc[5] || 0);
  const ppg = (p) => p.seasonAvg ?? p.proj ?? 0;
  const rows = wk.sides.map((side) => {
    const val = {}, left = [];
    for (const [g, slot, posId] of groups) {
      const best = side.players.filter((p) => p.posId === posId && p.slotId !== IR).sort((a, b) => ppg(b) - ppg(a));
      val[g] = sum(best.slice(0, sc[slot]), ppg);
      if ([2, 3, 4].includes(posId)) left.push(...best.slice(sc[slot]));
    }
    if (flexN) val.FLEX = sum(left.sort((a, b) => ppg(b) - ppg(a)).slice(0, flexN), ppg);
    val.overall = sum(Object.values(val));
    return { id: String(side.teamId), val, rank: {} };
  });
  const names = [...groups.map(([g]) => g), ...(flexN ? ["FLEX"] : [])];
  for (const g of [...names, "overall"]) [...rows].sort((a, b) => b.val[g] - a.val[g]).forEach((r, i) => { r.rank[g] = i + 1; });
  const order = ["QB", "RB", "WR", "TE", "FLEX", "K", "D/ST"].filter((g) => names.includes(g));
  return { groups: order, rows };
}

function luckChart(rows) {
  const data = [...rows].sort((a, b) => b.luck - a.luck);
  const labelW = 170, plotW = 380, rowH = 28, padT = 8, valW = 48;
  const W = labelW + plotW + valW, H = padT * 2 + data.length * rowH;
  const max = Math.max(1, ...data.map((r) => Math.abs(r.luck)));
  const x0 = labelW + plotW / 2, scale = (plotW / 2 - 44) / max;
  const bars = data.map((r, i) => {
    const y = padT + i * rowH, w = Math.abs(r.luck) * scale, pos = r.luck >= 0;
    const x = pos ? x0 : x0 - w;
    const tip = `<b>${esc(r.name)}</b>${r.wins} actual wins vs ${r.xW.toFixed(1)} expected<br>${pos ? "Lucky" : "Unlucky"} by ${Math.abs(r.luck).toFixed(1)} win${Math.abs(r.luck) >= 1.05 ? "s" : ""}`;
    return `<g data-tip="${esc(tip)}">
      <rect x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent"/>
      <text x="${labelW - 10}" y="${y + rowH / 2 + 4}" text-anchor="end">${esc(r.name.length > 22 ? r.name.slice(0, 21) + "…" : r.name)}</text>
      <rect x="${x}" y="${y + 6}" width="${Math.max(w, 1)}" height="${rowH - 12}" rx="3" style="fill:var(${pos ? "--div-pos" : "--div-neg"})"/>
      <text x="${pos ? x0 + w + 6 : x0 - w - 6}" y="${y + rowH / 2 + 4}" text-anchor="${pos ? "start" : "end"}">${signed(r.luck)}</text></g>`;
  }).join("");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Luck by team">
    <line x1="${x0}" x2="${x0}" y1="0" y2="${H}" style="stroke:var(--axis)" stroke-width="1"/>${bars}</svg>
    <div class="legend"><span><i style="background:var(--div-pos)"></i>Lucky (more wins than scores deserve)</span><span><i style="background:var(--div-neg)"></i>Unlucky</span></div>`;
}

function heatmap(season) {
  const { rows, weeks } = season;
  const labelW = 170, cw = 46, ch = 30, top = 24;
  const W = labelW + weeks.length * cw, H = top + rows.length * ch;
  const scores = rows.flatMap((r) => weeks.map((w) => r.weeks[w]?.score).filter((s) => s != null)).sort((a, b) => a - b);
  const bucket = (s) => Math.min(6, Math.floor((scores.findIndex((x) => x >= s) / scores.length) * 7));
  const cells = rows.map((r, i) => {
    const y = top + i * ch;
    const label = `<text x="${labelW - 10}" y="${y + ch / 2 + 4}" text-anchor="end">${esc(r.name.length > 22 ? r.name.slice(0, 21) + "…" : r.name)}</text>`;
    return label + weeks.map((w, j) => {
      const g = r.weeks[w], x = labelW + j * cw;
      if (!g || g.result === "BYE") return `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" class="heat-cell" style="fill:var(--surface-2)"/>`;
      const b = bucket(g.score);
      const tip = `<b>${esc(r.name)} · Week ${w}</b>${f2(g.score)} pts — ${g.result === "W" ? "Won" : g.result === "L" ? "Lost" : "Tied"} vs ${esc(team(g.oppId).name)} (${f2(g.oppScore)})`;
      return `<g data-tip="${esc(tip)}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="4" class="heat-cell" style="fill:var(--seq-${b})"/>
        <text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle" style="fill:${b >= 3 ? "#fff" : "#0b0b0b"};font-size:11px;pointer-events:none">${Math.round(g.score)}</text></g>`;
    }).join("");
  }).join("");
  const head = weeks.map((w, j) => `<text x="${labelW + j * cw + cw / 2}" y="16" text-anchor="middle" class="muted-text">W${w}</text>`).join("");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weekly scores by team">${head}${cells}</svg>
    <div class="legend">Low<span class="ramp">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i style="background:var(--seq-${i})"></i>`).join("")}</span>High · numbers are each week's score</div>`;
}

// ---------- Last play: what kind it was ----------
// ESPN's play type alone isn't enough: a run or catch with an accepted penalty is still typed "Rush" or
// "Pass Reception" (with a misleading yardage), and timeouts replace the real last play. Classify by
// type and text, and keep showing the last real play through stoppages.
const STOPPAGE = /timeout|two-minute|end (of )?(period|half|quarter|game|regulation)|official|injury|coin toss/i;
const hasFlag = (x) => /PENALTY/.test(x || "") && !/declined/i.test((x || "").split("PENALTY").slice(-1)[0] || "");
const flagName = (x) => {
  const pen = /PENALTY on [^,]*?,\s*([^,]+?),\s*(\d+)\s*yards?/i.exec(x || "");
  return pen ? pen[1].replace(/^(Offensive|Defensive)\s+/i, (m) => m[0] + ". ") : "Penalty";
};
function playKind(type, text) {
  const t = type || "", x = text || "";
  if (STOPPAGE.test(t)) return "stoppage";
  // ESPN types lost fumbles "Fumble Recovery (Opponent)"; "(Own)" fumbles play out like a normal snap.
  if (/interception|fumble recovery \(opp|fumble return|muffed punt recovery \(opp/i.test(t) || /INTERCEPTED/.test(x)) return /fumble|muffed/i.test(t) ? "fumble" : "turnover";
  // A kick with a flag is still drawn as the kick (the penalty is added to its label).
  if (/kickoff|punt|field goal|extra point|on-?side/i.test(t)) return "kick";
  if (t === "Penalty" || hasFlag(x)) return "penalty";
  if (/safety/i.test(t)) return "safety";
  if (/sack/i.test(t)) return "sack";
  if (/incomplet/i.test(t) || /pass incomplete/i.test(x)) return "incomplete";
  if (/pass|reception/i.test(t)) return "pass";
  return "rush";
}
// A touchdown that counted (not one wiped out by a penalty).
const isTdPlay = (lp, text) => !!lp && (/touchdown/i.test(lp.type || "") || /TOUCHDOWN/.test(text || "")) && !/NULLIFIED|REVERSED/i.test(text || "");
const TD_HOLD_MS = 15000, TD_CELEBRATE_MS = 45000;
// The play to draw for a game: the latest one, or the last real one if play is stopped. A touchdown stays
// up for 15 seconds after the next play (the extra point, the kickoff) comes in, so it isn't missed.
function shownPlay(g) {
  const mem = (state.lastRealPlay ||= {}), holds = (state.tdHold ||= {});
  const lp = g.field?.lastPlay;
  const hold = holds[g.id];
  if (lp && isTdPlay(lp, g.lastPlay)) {
    // ESPN adds the extra point (or two-point try) to the touchdown play's own text once it happens
    // ("... TOUCHDOWN. T.Bass extra point is GOOD ..."): the same touchdown, so it keeps its start time.
    const sameTd = hold && String(hold.text || "").split("TOUCHDOWN")[0] === String(g.lastPlay || "").split("TOUCHDOWN")[0];
    if (!hold || hold.text !== g.lastPlay) holds[g.id] = { lp, text: g.lastPlay, at: sameTd ? hold.at : Date.now(), gone: 0 };
    return { lp, text: g.lastPlay, earlier: false, td: holds[g.id] };
  }
  if (hold) {
    if (!hold.gone) hold.gone = Date.now();
    if (Date.now() - hold.gone < TD_HOLD_MS) return { lp: hold.lp, text: hold.text, earlier: true, td: hold };
    delete holds[g.id];
  }
  if (lp && lp.start != null && playKind(lp.type, g.lastPlay) !== "stoppage") {
    mem[g.id] = { lp, text: g.lastPlay };
    return { lp, text: g.lastPlay, earlier: false };
  }
  return mem[g.id] ? { ...mem[g.id], earlier: true } : null;
}

// A spot named in the play text ("... at HST 27") as a 0–100 yard line (0 = home goal line).
// Play-by-play uses a few different team codes than the scoreboard.
const PBP_TEAM = { HST: "HOU", ARZ: "ARI", BLT: "BAL", CLV: "CLE", LA: "LAR", WAS: "WSH", JAC: "JAX" };
function textSpot(text, re, home, away) {
  const m = re.exec(text || "");
  if (!m) return null;
  const code = PBP_TEAM[m[1]] || m[1], n = Math.max(0, Math.min(50, +m[2]));
  return code === home.abbr ? n : code === away.abbr ? 100 - n : null;
}

// ---------- On-field graphic for live games ----------
// ESPN yard lines run 0 (home team's goal line) to 100 (away team's goal line). The away end zone
// is drawn on the left and the home end zone on the right, matching the scoreboard above it.
// ---------- Keep the field's labels on the field ----------
// Labels ("TOUCHDOWN · J. Smith-Njigba · 3 yds") are placed from an estimate of how wide the text is; phones'
// own fonts (an iPhone's especially) can run wider, pushing a label past the edge. Once a field is on screen,
// each label is measured, slid back inside if it overhangs, and squeezed to fit if it's wider than the field.
function fitFieldTags(scope = document) {
  for (const svg of scope.querySelectorAll("svg.field")) {
    const vb = svg.viewBox?.baseVal;
    if (!vb?.width || !svg.getBoundingClientRect().width) continue; // not on screen (a closed game card)
    const M = 6, max = vb.width - 2 * M;
    for (const el of svg.querySelectorAll("text.lp-yds")) {
      if (el.dataset.fit) continue;
      let b;
      try { b = el.getBBox(); } catch { continue; }
      if (!b.width) continue;
      el.dataset.fit = "1";
      if (b.width > max) {
        el.setAttribute("textLength", String(max));
        el.setAttribute("lengthAdjust", "spacingAndGlyphs");
        el.setAttribute("x", String(vb.x + vb.width / 2));
        continue;
      }
      const x = Number(el.getAttribute("x")) || 0;
      const shift = b.x < vb.x + M ? vb.x + M - b.x : b.x + b.width > vb.x + vb.width - M ? vb.x + vb.width - M - (b.x + b.width) : 0;
      if (shift) el.setAttribute("x", (x + shift).toFixed(1));
      if (b.y < vb.y + 1) el.setAttribute("y", String(Number(el.getAttribute("y")) + (vb.y + 1 - b.y)));
    }
  }
}
{
  // Fields are drawn into the Live and Matchup screens and the player card; fit them after each redraw, and
  // after a tap (a game card opening shows a field that was hidden).
  let raf = 0;
  const go = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; fitFieldTags(); }); };
  const mo = new MutationObserver(go);
  for (const id of ["view-live", "view-matchups", "pl-modal-body"]) { const el = document.getElementById(id); if (el) mo.observe(el, { childList: true, subtree: true }); }
  document.addEventListener("click", () => setTimeout(go, 60), true);
  addEventListener("resize", go);
}

// ---------- Touchdown card: the scorer's photo over the field ----------
// While the touchdown celebration runs, a card springs up beside the end zone it was scored in: the scorer's
// headshot in a ring of his team's color, his name and the play ("12-yd TD run"), the fantasy team he's on,
// and on a passing touchdown the quarterback's photo tucked into the corner. Names come from ESPN's play text
// ("M.Rudolph pass short right to J.Warren for 20 yards, TOUCHDOWN") and are matched to this week's players.
const TD_NAME = "([A-Z][a-z]{0,2}\\.\\s?(?:St\\.\\s?)?[A-Z][\\w'.-]+)";
function tdPeople(text) {
  const t = String(text || "").replace(/\([^)]*\)\s*/g, ""); // drop "(Shotgun)", "(J.Bates kick)"
  const pass = new RegExp(`${TD_NAME} pass\\b[^.]*?\\bto ${TD_NAME}`).exec(t);
  if (pass) return { scorer: pass[2], passer: pass[1] };
  const ret = new RegExp(`(?:intercepted|recovered|returned)[^.]*?\\bby ${TD_NAME}`, "i").exec(t)
    || new RegExp(`${TD_NAME} (?:\\d+ yds? )?(?:interception|fumble|punt|kickoff|kick) return`, "i").exec(t);
  if (ret) return { scorer: ret[1], passer: null, ret: true };
  // A run: the ball carrier in the sentence that ends in the touchdown, skipping lead-ins such as "W.Milum
  // reported in as eligible." and "Direct snap to B.Tuten." ("St. Brown" isn't a sentence break).
  const pre = t.split("TOUCHDOWN")[0].replace(/St\. /g, "St.~");
  const sentences = pre.split(/\.\s+/).map((s) => s.replace(/St\.~/g, "St. ").trim()).filter((s) => s && !/reported in as eligible|^direct snap to|^(?:shotgun|no huddle|pistol)$/i.test(s));
  const run = new RegExp(TD_NAME).exec(sentences.at(-1) || "") || new RegExp(TD_NAME).exec(t);
  return { scorer: run?.[1] || null, passer: null };
}
// "J.Warren" → this week's player on one of the two teams (first initial and last name).
function tdMatch(abbr, proIds) {
  if (!abbr) return null;
  const m = /^([A-Z])[a-z]{0,2}\.\s?(.+)$/.exec(abbr.trim());
  if (!m) return null;
  const norm = (s) => s.toLowerCase().replace(/\b(jr|sr|ii|iii|iv|v)\b\.?/g, "").replace(/[^a-z]/g, "");
  const last = norm(m[2]);
  const pool = [...(state.live?.players || []), ...(state.week?.sides || []).flatMap((s) => s.players.map((p) => ({ ...p, teamId: s.teamId })))];
  return pool.find((p) => proIds.includes(p.proId) && p.posId !== 16 && p.name && p.name[0] === m[1] && norm(p.name.split(" ").slice(1).join(" ")) === last) || null;
}
// Which touchdown (if any) a game's card shows: from the touchdown until a kickoff is logged. The extra point
// or two-point try, timeouts, TV breaks, reviews, penalties on the try and the end of a quarter or half keep it;
// a kickoff (or, if a refresh missed the kickoff, the next drive's first play) clears it.
const TD_KEEP = /extra point|two-point|2-pt|conversion|timeout|two-minute|end (of )?(quarter|half|period|regulation)|halftime|penalty|review|challenge|official|injury/i;
function tdCardFor(g, shown, tdHeld) {
  const cards = (state.tdCards ||= {}), done = (state.tdCardsDone ||= {});
  const cur = g.field?.lastPlay;
  // The newest play ends it (even while the field is still holding the touchdown on screen).
  if (cur && !isTdPlay(cur, g.lastPlay)) {
    const t = `${cur.type || ""} ${g.lastPlay || ""}`;
    if (/kick ?off/i.test(t) || !(TD_KEEP.test(t) || playKind(cur.type, g.lastPlay) === "stoppage")) {
      if (cards[g.id]) done[g.id] = cards[g.id].text;
      if (tdHeld) done[g.id] = shown.text;
      delete cards[g.id];
      return null;
    }
  }
  if (tdHeld && done[g.id] !== shown.text && cards[g.id]?.text !== shown.text) cards[g.id] = { lp: shown.lp, text: shown.text, at: tdHeld.at };
  return cards[g.id] || null;
}
// Fantasy points a player got from the touchdown play itself, under this league's scoring: yards, the TD, a
// catch, and the long-TD bonuses ESPN pays (40+ and 50+ both count on a 50-yard score).
function tdPlayPts(role, yds, slotId) {
  const items = state.base.raw?.settings?.scoringSettings?.scoringItems || [];
  const pt = (id) => { const it = items.find((i) => i.statId === id); return it ? it.pointsOverrides?.[slotId] ?? it.points : 0; };
  const y = yds || 0, long = (a, b) => (y >= 40 ? pt(a) : 0) + (y >= 50 ? pt(b) : 0);
  const v = role === "pass" ? y * pt(3) + pt(4) + long(15, 16)
    : role === "rec" ? y * pt(42) + pt(43) + pt(53) + long(45, 46)
    : role === "rush" ? y * pt(24) + pt(25) + long(35, 36) : null;
  return v == null ? null : Math.round(v * 100) / 100;
}
function tdCard(g, shown, tdEz, tdAgo, home, away, calm = tdAgo > TD_CELEBRATE_MS) {
  const lp = shown.lp, who = tdPeople(shown.text);
  const ids = [home.proId, away.proId];
  const scorer = tdMatch(who.scorer, ids), passer0 = who.passer ? tdMatch(who.passer, ids) : null;
  const passer = passer0 && passer0.id !== scorer?.id ? passer0 : null;
  // The scoring team: the scorer's; otherwise the team attacking that end zone (the right one is the home goal line).
  const scoringPro = scorer?.proId ?? (tdEz === "h" ? away.proId : home.proId);
  const side = scoringPro === home.proId ? home : away;
  const color = side.color || "#16a34a";
  const yds = lp.yards != null && lp.yards > 0 ? Math.round(lp.yards) : lp.start != null && lp.end != null ? Math.round(Math.abs(lp.end - lp.start)) : null;
  const isRet = who.ret || /return|interception|fumble/i.test(lp.type || "");
  const isPass = !isRet && (!!who.passer || /pass/i.test(lp.type || ""));
  const playTxt = `${yds && !isRet ? `${yds}-yd ` : ""}${isRet ? "return TD" : isPass ? "TD pass" : "TD run"}`;
  const photo = (p, w) => (p ? `https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/${p.id}.png&w=${w}&h=${Math.round(w * 0.73)}&cb=1`
    : `https://a.espncdn.com/combiner/i?img=/i/teamlogos/nfl/500/${(PRO[side.proId] || "").toLowerCase()}.png&w=${w}&h=${w}&cb=1`);
  const logoSrc = photo(null, 160);
  // One line per player: name, the points this play gave him, and the fantasy team he's on.
  const line = (p, fallback, role) => {
    const nm = p ? shortName(p.name) : fallback;
    const pts = p && !isRet ? tdPlayPts(role, yds, p.slotId) : null;
    const owner = p?.teamId ? team(p.teamId) : null;
    return `<div class="tdc-p"><b>${esc(nm)}</b>${pts != null ? `<em>+${f1(pts)}</em>` : ""}${owner ? `<i>${logoImg(owner, 14)}${esc(owner.abbrev)}</i>` : ""}</div>`;
  };
  const scorerName = who.scorer ? who.scorer.replace(".", ". ") : `${side.abbr} touchdown`;
  return `<div class="td-card ${tdEz === "h" ? "right" : "left"} ${calm ? "calm" : ""}" style="--tdc:${esc(color)};--td-ago:${-tdAgo}ms" aria-hidden="true"><div class="tdc-in">
      <div class="tdc-photos">
        <div class="tdc-photo ${scorer ? "" : "logo"}"><img src="${scorer ? photo(scorer, 240) : logoSrc}" alt="" data-logo="${logoSrc}"></div>
        ${passer ? `<div class="tdc-photo tdc-qb"><img src="${photo(passer, 240)}" alt="" data-logo="${logoSrc}"></div>` : ""}
      </div>
      <div class="tdc-plate">${line(scorer, scorerName, isPass ? "rec" : "rush")}${passer ? line(passer, "", "pass") : ""}<span>${esc(playTxt)}</span></div>
    </div></div>`;
}
// A headshot that won't load: the team logo instead (the quarterback's corner photo is just dropped).
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.closest?.(".td-card")) return;
  if (img.dataset.logo && img.src !== img.dataset.logo) { img.parentNode.classList.add("logo"); img.src = img.dataset.logo; }
}, true);
function fieldGraphic(g) {
  try { return fieldGraphicRaw(g); } catch (e) { console.error("Field graphic failed", g?.id, e); return ""; }
}
function fieldGraphicRaw(g) {
  const f = g.field;
  if (!f) return "";
  const { home, away } = g;
  // Ball spot from ESPN's text ("CIN 34"), which can't be mirrored; fall back to the raw yard line.
  let spot = null;
  const m = /^([A-Z]{2,4})\s+(\d{1,2})$/.exec(f.possText || "");
  if (m) spot = m[1] === home.abbr ? +m[2] : m[1] === away.abbr ? 100 - +m[2] : null;
  else if (/^50$/.test(f.possText || "")) spot = 50;
  if (spot == null && f.yardLine != null) spot = f.yardLine;
  if (spot == null) return "";
  // If the raw yard lines look mirrored relative to the spot, flip them (only for the newest play;
  // an earlier one shown during a stoppage won't line up with the current spot). Never for a kick, score
  // or turnover: the ball has changed hands, so the spot is the next possession's, not this play's.
  const shown = shownPlay(g);
  let lp = shown?.lp, driveStart = f.driveStart;
  const handover = lp && (lp.scoring || ["kick", "turnover", "fumble"].includes(playKind(lp.type, shown.text)) || /touchdown|safety/i.test(lp.type || ""));
  if (lp?.end != null && !shown.earlier && !handover && Math.abs(100 - lp.end - spot) + 1 < Math.abs(lp.end - spot)) {
    lp = { ...lp, start: lp.start == null ? null : 100 - lp.start, end: 100 - lp.end };
    driveStart = driveStart == null ? null : 100 - driveStart;
  }
  const homeBall = g.possession === home.proId, awayBall = g.possession === away.proId;
  const dir = homeBall ? 1 : awayBall ? -1 : 0; // +1 drives toward the away goal (left)
  const poss = homeBall ? home : awayBall ? away : null;
  // S = drawing units per yard. Phones get a shorter field so it isn't a thin strip.
  const narrow = window.innerWidth < 640;
  const S = narrow ? 5 : 10, EZ = 10 * S, W = 120 * S;
  const x = (a) => EZ + (100 - Math.min(100, Math.max(0, a))) * S;
  const goal = /goal/i.test(g.downDistance || "");
  const fd = dir && f.distance && !goal ? spot + dir * f.distance : null;
  const possColor = poss?.color || "#ffffff";

  // Faux 3D: the field is laid out flat (x across, depth 30 far … 150 near) and drawn tilted back —
  // squashed in depth, with the far sideline narrower. Plays and labels are drawn upright on top.
  const TOP = narrow ? 36 : 50, C = narrow ? 0.58 : 0.6, FAR = 0.84, VH = TOP + 120 * C + 4;
  const P = (xu, d) => { const t = (d - 30) / 120, s = FAR + (1 - FAR) * t; return [+(W / 2 + (xu - W / 2) * s).toFixed(1), +(TOP + (d - 30) * C).toFixed(1)]; };
  const quad = (x1, x2, attrs) => `<polygon points="${[P(x1, 30), P(x2, 30), P(x2, 150), P(x1, 150)].map((p) => p.join(",")).join(" ")}" ${attrs}/>`;
  const vline = (xu, attrs) => { const [a, b] = P(xu, 30), [c, d] = P(xu, 150); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" ${attrs}/>`; };
  const X = (a) => P(x(a), 96)[0]; // a yard line's screen x at mid-field depth, where plays are drawn

  const parts = [];
  // Grass with 10-yard stripes, end zones in team colors.
  parts.push(quad(EZ, W - EZ, `fill="#2e7d32"`));
  for (let a = 0; a < 100; a += 20) parts.push(quad(x(a + 10), x(a + 10) + 10 * S, `fill="#348a39"`));
  parts.push(quad(0, EZ, `fill="${away.color || "#555"}"`), quad(W - EZ, W, `fill="${home.color || "#555"}"`));
  // Team names painted in each end zone, in the same perspective as the field: the text is laid out
  // flat (running up the left end zone, down the right one, tops toward the outside) and mapped onto the
  // tilted field at that spot.
  // Sized to fit (about 100 of the end zone's 120 units long, 60% of its width) and clipped to it.
  // A touchdown: which end zone it was scored in (0 = home goal line, drawn on the right), and how long ago
  // it first showed, so the animation carries on where it was when the graphic redraws.
  // The celebration runs for 45 seconds from when the touchdown first showed. ESPN often keeps a touchdown as
  // the last play for minutes (the TV break, the extra point, halftime), and the screen only redraws when new
  // data comes in, so a redraw is set for when it ends; after that it's drawn as a plain (gold) touchdown.
  const tdHeld = shown?.td && isTdPlay(shown.lp, shown.text) ? shown.td : null;
  const tdAgo = tdHeld ? Date.now() - tdHeld.at : 0;
  // The celebration runs until the extra point / two-point try is logged (written onto the touchdown play, or as
  // the next play), and for at least 45 seconds; 8 minutes at the most (a long break, halftime).
  const tryDone = !!shown?.earlier || /extra point|two-point|2-pt|conversion|kick is (no )?good/i.test(String(shown?.text || "").split("TOUCHDOWN").slice(1).join(" "));
  const tdShown = tdHeld && (tdAgo < TD_CELEBRATE_MS || (!tryDone && tdAgo < 8 * 60000)) ? tdHeld : null;
  const tdEz = tdShown ? (shown.lp.end <= 50 ? "h" : "a") : null;
  if (tdShown && tdAgo < TD_CELEBRATE_MS && !(state.tdRedraw ||= {})[g.id]) {
    state.tdRedraw[g.id] = setTimeout(() => {
      delete state.tdRedraw[g.id];
      if (state.tab === "live") keepState($("view-live"), renderLive);
    }, TD_CELEBRATE_MS - tdAgo + 250);
  }
  const ezText = (cx, abbr, flip, x0) => {
    const [mx, my] = P(cx, 90), s = flip ? -1 : 1;
    const [ax, ay] = P(cx, 90 - s), [bx, by] = P(cx + s, 90); // one unit along the text, one unit "down" the letters
    const m = [ax - mx, ay - my, bx - mx, by - my, mx, my].map((v) => +v.toFixed(3)).join(" ");
    const side = flip ? "h" : "a", word = tdEz === side ? "TOUCHDOWN" : abbr;
    const fs = Math.min(EZ * 0.6, 100 / (0.72 * Math.max(2, String(word).length))).toFixed(1);
    const id = `ez-${esc(g.id)}-${side}`;
    // The scoring team's color, flashing, under the word (the end zone belongs to the team scored on).
    const glow = tdEz === side ? quad(x0, x0 + EZ, `class="td-ez" fill="${esc((flip ? away : home).color || "#16a34a")}"`) : "";
    return `<clipPath id="${id}">${quad(x0, x0 + EZ, "")}</clipPath><g clip-path="url(#${id})">${glow}<g transform="matrix(${m})"><text class="ez ${tdEz === side ? "td-word" : ""}" style="font-size:${fs}px">${esc(word)}</text></g></g>`;
  };
  parts.push(ezText(EZ / 2, away.abbr, false, 0), ezText(W - EZ / 2, home.abbr, true, W - EZ));
  // A break since the last play, as a strip just above the field: a team timeout in that team's color
  // ("TIMEOUT · CAR · 2 left"), or the two-minute warning / end of a quarter / halftime in dark gray.
  const brk = f.timeout || "", to = /Timeout #?\d* by ([A-Z]{2,4})/i.exec(brk)?.[1], qEnd = /END QUARTER (\d)/i.exec(brk)?.[1];
  let band = null;
  if (to) {
    const TXT = { HST: "HOU", CLV: "CLE", BLT: "BAL", LA: "LAR", ARZ: "ARI", WAS: "WSH" };
    const tm = [home, away].find((t) => t.abbr === to || t.abbr === TXT[to]);
    band = { color: tm?.color || "#222", text: `⏱ TIMEOUT · ${tm?.abbr || to}${tm?.timeouts != null ? ` · ${tm.timeouts} left` : ""}` };
  } else if (/two-minute/i.test(brk)) band = { color: "#1f2937", text: "⏱ TWO-MINUTE WARNING" };
  else if (qEnd) band = { color: "#1f2937", text: { 1: "END OF 1ST QUARTER", 2: "HALFTIME", 3: "END OF 3RD QUARTER", 4: "END OF REGULATION" }[qEnd] || "END OF OVERTIME PERIOD" };
  // Red zone and the current drive.
  if (g.redZone && dir) { const gl = dir > 0 ? 100 : 0; parts.push(quad(Math.min(x(gl), x(gl - dir * 20)), Math.min(x(gl), x(gl - dir * 20)) + 20 * S, `fill="#e53935" opacity=".22"`)); }
  if (driveStart != null && poss) parts.push(quad(Math.min(x(driveStart), x(spot)), Math.max(x(driveStart), x(spot)), `fill="${possColor}" opacity=".3"`));
  // Yard lines and numbers (numbers along the near sideline).
  for (let a = 5; a < 100; a += 5) parts.push(vline(x(a), `stroke="#fff" stroke-opacity="${a % 10 ? 0.25 : 0.6}" stroke-width="2"`));
  for (let a = 10; a < 100; a += 10) { const [px, py] = P(x(a), 145); parts.push(`<text class="yd" transform="translate(${px} ${py}) scale(1 ${C + 0.2})">${a <= 50 ? a : 100 - a}</text>`); }
  parts.push(vline(EZ, `stroke="#fff" stroke-width="4"`), vline(W - EZ, `stroke="#fff" stroke-width="4"`));
  // First-down line (yellow) and line of scrimmage (blue).
  if (fd != null && fd > 0 && fd < 100) parts.push(vline(x(fd), `stroke="#fdd835" stroke-width="5"`));
  parts.push(vline(x(spot), `stroke="#42a5f5" stroke-width="5"`));
  // Last play, drawn from where the ball actually started to where it ended:
  //   pass: arc + arrowhead · incomplete: dotted arc ending in an X · run: straight arrow
  //   sack: straight arrow back, red · kick/punt/FG: high arc · penalty: yellow flag + dashed line
  //   interception/fumble lost: red line + label. Yardage comes from the spots, not ESPN's stat line.
  const playFrom = parts.length; // everything after this is the last play, drawn with a dark outline
  if (lp && lp.start != null && lp.end != null) {
    const text = shown.text || "";
    const kind = playKind(lp.type, text);
    const offDir = lp.teamId === home.proId ? 1 : lp.teamId === away.proId ? -1 : dir || 1; // direction the snapping team moves
    let endA = lp.end, startA = lp.start;
    // Extra points are always snapped from the 15 of the goal the team just scored in; ESPN's spots for
    // them are often left over from the touchdown or the next kickoff, so they aren't used.
    const isXp = /extra point/i.test(lp.type), isFg = /field goal/i.test(lp.type);
    const goalA = offDir > 0 ? 100 : 0;
    if (isXp) startA = endA = goalA - offDir * 15;
    // Field goals: the line of scrimmage is the kick's length minus 17 (the end zone plus the hold).
    const fgLen = isFg ? Number(/(\d+) yard field goal/i.exec(text)?.[1]) : 0;
    if (fgLen > 17) startA = goalA - offDir * (fgLen - 17);
    if (kind === "incomplete") endA = lp.start + offDir * (/deep/i.test(text) ? 20 : 8); // no target spot recorded
    // A touchdown ends on the goal line in ESPN's data; draw it into the middle of the end zone.
    const td = (/touchdown/i.test(lp.type || "") || /TOUCHDOWN/.test(text)) && !/NULLIFIED/i.test(text);
    const xs = X(startA), xe = td && (endA <= 0 || endA >= 100) ? P(x(endA) + (endA >= 100 ? -5 : 5) * S, 96)[0] : X(endA), Y = P(0, 96)[1], mid = (xs + xe) / 2;
    const gained = Math.round((lp.end - lp.start) * offDir);
    const ydsTxt = (n) => `${n > 0 ? "+" : ""}${n} yds`;
    // Who scored: the last name before "for N yards, TOUCHDOWN" ("J.Taylor right end", "... to S.Diggs"),
    // or the one in front of "12 yd pass from" in ESPN's scoring-summary wording.
    const scorer = !td ? "" : (/\b([A-Z][a-z]{0,2}\.\s?(?:St\.\s?)?[A-Z][\w'-]+) \d+ (?:yd|yard)s? (?:pass|run|reception)/.exec(text)?.[1]
      || [...(text.split(/TOUCHDOWN/)[0] || "").matchAll(/\b([A-Z][a-z]{0,2}\.\s?(?:St\.\s?)?[A-Z][\w'-]+)/g)].pop()?.[1] || "").replace(/\.(?=[A-Z])/, ". ");
    const tdTag = (rest) => `TOUCHDOWN${scorer ? ` · ${scorer}` : ""}${rest ? ` · ${rest}` : ""}`;
    // Centered over the play, but slid inward so a long label ("TOUCHDOWN · S. Diggs · 34 yds") stays on screen.
    const tag = (txt, y, cls = "lp-yds") => {
      const half = Math.min(W / 2 - 6, (String(txt).length * (narrow ? 22 : 24) * 0.6) / 2);
      const cx = Math.min(W - Math.max(EZ + 30, half + 6), Math.max(Math.max(EZ + 30, half + 6), mid));
      parts.push(`<text x="${cx.toFixed(1)}" y="${y}" class="${cls}">${esc(txt)}</text>`);
    };
    const far = Math.abs(xe - xs) >= 4;
    if (kind === "penalty") {
      // Yellow flag at the spot of the foul; dashed line to where the ball was placed.
      const pen = /PENALTY on [^,]*?,\s*([^,]+?),\s*(\d+)\s*yards?/i.exec(text);
      const what = flagName(text);
      const noPlay = /no play|nullified/i.test(text);
      if (far) parts.push(`<path d="M${xs} ${Y} L${xe} ${Y}" stroke="#fdd835" stroke-width="4" stroke-dasharray="10 7" marker-end="url(#arrowy-${esc(g.id)})"/>`);
      parts.push(`<path d="M${xs} ${Y + 14} L${xs} ${Y - 26}" stroke="#fff" stroke-width="3"/><path d="M${xs} ${Y - 26} L${xs + 22} ${Y - 20} L${xs} ${Y - 12} z" fill="#fdd835" stroke="#c9a400" stroke-width="1.5"/>`);
      tag(`🚩 ${what}${pen ? ` · ${gained === 0 ? "offsetting" : ydsTxt(gained)}` : ""}${noPlay ? " · no play" : ""}`, Y - 34, "lp-yds lp-pen");
    } else if (kind === "turnover" || kind === "fumble") {
      // Turnover: the play up to where the ball changed hands (from the play text), a red X there,
      // then a red arrow back the other way for the return.
      const isInt = /INTERCEPT/i.test(text) || /interception/i.test(lp.type);
      const flip = textSpot(text, isInt ? /INTERCEPTED by .*? at ([A-Z]{2,3}) (-?\d+)/ : /RECOVERED by .*? at ([A-Z]{2,3}) (-?\d+)/, home, away);
      const xt = flip != null ? X(flip) : xs;
      if (flip != null && Math.abs(xt - xs) >= 4) {
        parts.push(isInt ? `<path d="M${xs} ${Y} Q${(xs + xt) / 2} ${Y - 2 * Math.min(38, 14 + Math.abs(xt - xs) / 8)} ${xt} ${Y}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/>`
          : `<path d="M${xs} ${Y} L${xt} ${Y}" stroke="#fff" stroke-width="4"/>`);
      }
      if (Math.abs(xe - xt) >= 4) parts.push(`<path d="M${xt} ${Y + 6} L${xe} ${Y + 6}" stroke="#ef5350" stroke-width="4" marker-end="url(#arrowr-${esc(g.id)})"/>`);
      parts.push(`<path d="M${xt - 9} ${Y - 9} L${xt + 9} ${Y + 9} M${xt + 9} ${Y - 9} L${xt - 9} ${Y + 9}" stroke="#ef5350" stroke-width="5" stroke-linecap="round"/>`);
      const ret = Math.round(Math.abs(lp.end - (flip ?? lp.start)));
      if (td) tag(tdTag(`${isInt ? "INT" : "fumble"} return${ret >= 2 ? ` ${ret} yds` : ""}`), Y - 16, "lp-yds lp-td");
      else tag(`${isInt ? "Interception" : "Fumble lost"}${ret >= 2 ? ` · ${ret} yd return` : ""}`, Y - 16, "lp-yds lp-to");
    } else if (kind === "kick") {
      // Kicks: a high arc to where the ball came down, then (if returned) an arrow back the other way.
      const kd = /(?:kicks|punts) (\d+) yards?/i.exec(text)?.[1], fgd = /(\d+) yard field goal/i.exec(text)?.[1];
      // Into the end zone: the one the kicking team is kicking toward. A touchback has no return.
      const ez = /to (?:the )?end zone|touchback/i.test(text), tb = /touchback/i.test(text);
      let land = ez ? goalA
        : textSpot(text, /(?:kicks|punts) \d+ yards? (?:from [A-Z]{2,3} -?\d+ )?to ([A-Z]{2,3}) (-?\d+)/, home, away);
      if (land == null) land = lp.end;
      // Field goals and extra points fly to the posts at the back of the end zone.
      const xl = isXp || isFg ? P(x(goalA) - offDir * 10 * S, 96)[0] : X(land), lift = Math.min(52, 22 + Math.abs(xl - xs) / 6);
      if (Math.abs(xl - xs) >= 4) parts.push(`<path d="M${xs} ${Y} Q${(xs + xl) / 2} ${Y - lift * 2} ${xl} ${Y}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 6" ${isXp || isFg || tb || Math.abs(xe - xl) < 4 ? `marker-end="url(#arrow-${esc(g.id)})"` : ""}/>`);
      const ret = isXp || isFg || tb ? 0 : Math.round(Math.abs(lp.end - land));
      if (ret >= 1) parts.push(`<path d="M${xl} ${Y + 6} L${xe} ${Y + 6}" stroke="#fff" stroke-width="4" marker-end="url(#arrow-${esc(g.id)})"/>`);
      const good = /good/i.test(lp.type) || /is GOOD/.test(text);
      const what = /punt/i.test(lp.type) ? `Punt${kd ? ` ${kd} yds` : ""}${/fair catch/i.test(text) ? " · fair catch" : /touchback/i.test(text) ? " · touchback" : ret >= 1 ? ` · ${ret} yd return` : ""}`
        : /field goal/i.test(lp.type) ? `FG${fgd ? ` ${fgd} yds` : ""} ${good ? "✓" : "✗"}`
        : /extra point/i.test(lp.type) ? `XP ${good ? "✓" : "✗"}`
        : `Kickoff${kd ? ` ${kd} yds` : ""}${/touchback/i.test(text) ? " · touchback" : ret >= 1 ? ` · ${ret} yd return` : ""}`;
      if (td && !isXp && !isFg) tag(tdTag(`${/punt/i.test(lp.type) ? "punt" : "kick"} return${ret >= 1 ? ` ${ret} yds` : ""}`), Math.max(16, Y - lift - 8), "lp-yds lp-td");
      else tag(`${what}${hasFlag(text) ? ` · 🚩 ${flagName(text)}` : ""}`, Math.max(16, Y - lift - 8));
    } else if (far) {
      const aerial = kind === "pass" || kind === "incomplete";
      const lift = aerial ? Math.min(38, 14 + Math.abs(xe - xs) / 8) : 0;
      const path = aerial ? `M${xs} ${Y} Q${mid} ${Y - lift * 2} ${xe} ${Y}` : `M${xs} ${Y} L${xe} ${Y}`;
      const color = kind === "sack" || kind === "safety" ? "#ef5350" : "#fff";
      const tagY = aerial ? Math.max(16, Y - lift - 8) : Y - 12;
      if (kind === "incomplete") {
        parts.push(`<path d="${path}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>`);
        parts.push(`<path d="M${xe - 9} ${Y - 9} L${xe + 9} ${Y + 9} M${xe + 9} ${Y - 9} L${xe - 9} ${Y + 9}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
        tag("Incomplete", tagY);
      } else {
        if (td && color === "#fff") {
          // Touchdown: a gold arrow with a streak of light running along it.
          parts.push(`<path d="${path}" fill="none" stroke="#ffc928" stroke-width="5" marker-end="url(#arrowg-${esc(g.id)})"/>`,
            `<path d="${path}" fill="none" stroke="#fffbe6" stroke-width="3" stroke-linecap="round" pathLength="100" class="td-streak"/>`);
          tag(tdTag(`${Math.abs(gained)} yds`), tagY, "lp-yds lp-td");
        } else {
          parts.push(`<path d="${path}" fill="none" stroke="${color}" stroke-width="4" marker-end="url(#${color === "#fff" ? "arrow" : "arrowr"}-${esc(g.id)})"/>`);
          tag(kind === "sack" ? `Sack · ${ydsTxt(gained)}` : kind === "safety" ? "Safety" : ydsTxt(gained), tagY, kind === "sack" || kind === "safety" ? "lp-yds lp-to" : "lp-yds");
        }
      }
    } else if (["rush", "pass", "sack"].includes(kind)) {
      // Too short for an arrow (no gain, or a yard either way): a ball at the spot, stopped by a bar.
      const red = kind === "sack" || gained < 0, c = red ? "#ef5350" : "#fff";
      parts.push(`<ellipse cx="${xe}" cy="${Y}" rx="9" ry="6" fill="#8d5524" stroke="${c}" stroke-width="2.5"/>`,
        `<path d="M${xe + (offDir > 0 ? -1 : 1) * 14} ${Y - 13} L${xe + (offDir > 0 ? -1 : 1) * 14} ${Y + 13}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`);
      const what = gained === 0 ? "No gain" : ydsTxt(gained);
      tag(kind === "sack" ? `Sack · ${what}` : kind === "pass" && gained === 0 ? "Catch · no gain" : what, Y - 16, red ? "lp-yds lp-to" : "lp-yds");
    }
  }
  // Turnover on downs: a 4th-down snap that ends with the other team's ball. The play is drawn as usual,
  // then a red arrow from where the ball was given up, pointing the way the new offense is going.
  if (lp && lp.end != null && lp.teamId && !lp.scoring) {
    const kind = playKind(lp.type, shown.text);
    const otherBall = lp.endTeamId ? lp.endTeamId !== lp.teamId : !shown.earlier && g.possession && g.possession !== lp.teamId;
    if (lp.down === 4 && otherBall && ["pass", "incomplete", "rush", "sack"].includes(kind)) {
      const back = lp.teamId === home.proId ? -1 : 1; // the new offense's direction (toward higher yard lines = toward the away goal)
      // Drawn nearer the front sideline than the play, so the two don't overlap.
      const XN = (a) => P(x(a), 128)[0], Y = P(0, 128)[1], xa = XN(lp.end), xb = XN(Math.max(0, Math.min(100, lp.end + back * 12)));
      parts.push(`<path d="M${xa} ${Y} L${xb} ${Y}" stroke="#ef5350" stroke-width="4" marker-end="url(#arrowr-${esc(g.id)})"/>`,
        `<path d="M${xa} ${Y - 9} L${xa} ${Y + 9}" stroke="#ef5350" stroke-width="3"/>`,
        (() => {
          // The words beside the arrowhead (or past the other end if that side runs out of field).
          const tw = (narrow ? 22 : 24) * 0.56 * 17, s = Math.sign(xb - xa) || 1;
          const fits = (x0, sg) => (sg > 0 ? x0 + tw <= W - 4 : x0 - tw >= 4);
          const [x0, sg] = fits(xb + s * 10, s) ? [xb + s * 10, s] : [xa - s * 10, -s];
          return `<text x="${x0}" y="${Y + 8}" class="lp-yds lp-to" style="text-anchor:${sg > 0 ? "start" : "end"}">Turnover on downs</text>`;
        })());
    }
  }
  // White lines get a solid dark track behind them, so a high pass or kick that rises above the field
  // stays visible against a white page (dashed ones included).
  const underlay = (s) => {
    if (!/^<path /.test(s) || !/stroke="#fff"/.test(s)) return s;
    const w = Number(/stroke-width="([\d.]+)"/.exec(s)?.[1] || 4);
    return s.replace(/stroke="#fff"/, 'stroke="rgba(0,0,0,.5)"').replace(/stroke-width="[\d.]+"/, `stroke-width="${w + 3}"`)
      .replace(/ stroke-dasharray="[^"]*"/, "").replace(/ marker-end="[^"]*"/, "").replace(/ stroke-linecap="round"/, "") + s;
  };
  const arrowWord = dir > 0 ? "←" : dir < 0 ? "→" : "";
  const label = `${poss ? `${poss.abbr} ball ` : ""}${g.downDistance || ""}`.trim();
  let card = "";
  try {
    const tc = tdCardFor(g, shown, tdHeld);
    if (tc) card = tdCard(g, tc, tc.lp.end <= 50 ? "h" : "a", Date.now() - tc.at, home, away, !tdShown);
  } catch (e) { console.error("Touchdown card failed", e); }
  return `<div class="field-wrap ${card ? "has-td-card" : ""}">
    ${band ? `<div class="fw-band" style="background:${esc(band.color)}">${esc(band.text)}</div>` : ""}
    <div class="fw-stage">${card}<svg class="field ${narrow ? "narrow" : ""} ${tdShown ? "is-td" : ""}" ${tdShown ? `style="--td-ago:${-tdAgo}ms"` : ""} viewBox="0 0 ${W} ${VH}" role="img" aria-label="${esc(tdShown ? "Touchdown" : label || "Field position")}">
      <defs>${[["arrow", "#fff"], ["arrowy", "#fdd835"], ["arrowr", "#ef5350"], ["arrowg", "#ffc928"]].map(([id, fill]) => `<marker id="${id}-${esc(g.id)}" viewBox="-1 -1 12 12" refX="6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${fill}" stroke="rgba(0,0,0,.6)" stroke-width="1.2" stroke-linejoin="round"/></marker>`).join("")}</defs>
      ${parts.slice(0, playFrom).join("")}<g class="play">${parts.slice(playFrom).map(underlay).join("")}</g>
    </svg></div>
    <div class="field-caption">${poss ? `<strong>${esc(poss.abbr)}</strong> ball ${arrowWord} · ` : ""}${esc(g.downDistance || f.possText || "")}${f.driveDesc ? ` <span class="muted">· Drive: ${esc(f.driveDesc)}</span>` : ""}</div>
  </div>`;
}

// ---------- Live games ----------
const LIVE_POLL_MS = 20000, IDLE_POLL_MS = 120000;

// The week the Live games tab shows: whichever week is selected (current week until one is picked).
const liveSp = () => state.week?.sp || state.base.scoringPeriodFor(state.base.current);
const isCurrentSp = (sp) => sp === state.base.scoringPeriodFor(state.base.current);

async function fetchLive() {
  const sp = liveSp();
  if (state.demo) return window.DemoLeague.live(sp);
  const q = new URLSearchParams({ scoringPeriodId: sp });
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  if (state.liveFresh) { q.set("fresh", String(Date.now())); state.liveFresh = false; } // past the shared cache, once
  let res, body;
  try {
    res = await fetch(`/api/live?${q}`, { signal: AbortSignal.timeout?.(20000) });
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the live games function. Make sure netlify/functions/live.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// Refresh live data, note which players just scored, and schedule the next refresh.
// Nothing here may stop the loop: a request that hangs is cut off (fetchLive's time limit), a redraw that
// throws is caught, and the next refresh is always scheduled. A watchdog below restarts it if it stalls anyway.
async function refreshLive() {
  clearTimeout(state.liveTimer);
  if (state.liveBusy && Date.now() - state.liveBusy < 30000) return; // one at a time
  state.liveBusy = Date.now();
  try {
    const base = state.base;
    const data = await fetchLive();
    if (state.base !== base) return; // league changed while loading
    if (data.sp != null && data.sp !== liveSp()) return; // week changed while loading
    // Same week as the last load: compare for score bumps and scoring alerts. New week: start fresh.
    const old = state.live && !state.live.error && state.live.sp === data.sp ? state.live : null;
    if (!old) state.livePrev = {};
    else if (isCurrentSp(data.sp)) { noteTouchdowns(old, data); if (SHOW_BANNERS) liveAlerts(old, data); }
    const prev = state.livePrev;
    const same = state.live && !state.live.error && JSON.stringify({ ...state.live, updated: 0 }) === JSON.stringify({ ...data, updated: 0 });
    state.liveBumps = {};
    for (const p of data.players) {
      if (p.pts != null && prev[p.id] != null && p.pts !== prev[p.id]) state.liveBumps[p.id] = p.pts - prev[p.id];
      prev[p.id] = p.pts;
    }
    // Points moved for a player whose game still shows the same last play: ESPN's scoreboard hasn't caught up
    // with the fantasy points yet. Check again in 8 seconds (past the shared cache) rather than waiting for the
    // next regular refresh; at most once every 30 seconds.
    if (old && Object.keys(state.liveBumps).length && Date.now() - (state.liveQuickAt || 0) > 30000) {
      const proOf = new Map(data.players.map((p) => [String(p.id), p.proId]));
      const lagging = Object.keys(state.liveBumps).some((id) => {
        const pro = proOf.get(id), gNew = data.games.find((x) => x.home.proId === pro || x.away.proId === pro), gOld = gNew && old.games.find((x) => x.id === gNew.id);
        return gNew && gOld && gNew.state === "in" && gNew.lastPlay === gOld.lastPlay && gNew.home.score === gOld.home.score && gNew.away.score === gOld.away.score;
      });
      if (lagging) { state.liveQuickAt = Date.now(); state.liveQuick = true; }
    }
    state.live = data;
    state.liveSame = same;
    paintLiveDot();
  } catch (e) {
    if (!state.live || state.live.error) state.live = { error: e.message };
    state.liveSame = false;
  }
  state.liveBusy = 0;
  state.liveAt = Date.now();
  try { if (state.tab === "live" && !state.liveSame) keepState($("view-live"), renderLive); }
  catch (e) { console.error("Live tab redraw failed", e); }
  // While games are on, keep polling from any tab so scoring alerts still pop up.
  const anyLive = state.live?.games?.some((g) => g.state === "in") && isCurrentSp(state.live.sp);
  const quick = state.liveQuick;
  state.liveQuick = false;
  if (quick) state.liveFresh = true;
  state.liveTimer = setTimeout(() => {
    if (document.visibilityState === "visible" && (state.tab === "live" || anyLive)) refreshLive();
    else state.liveStale = true;
  }, quick ? 8000 : anyLive ? LIVE_POLL_MS : IDLE_POLL_MS);
}
// Watchdog: while games are on and the page is in view, a refresh overdue by a minute or more is restarted.
setInterval(() => {
  if (document.visibilityState !== "visible" || !state.liveAt || !state.live?.games?.some((g) => g.state === "in")) return;
  if (state.tab !== "live" && !isCurrentSp(state.live.sp)) return;
  if (Date.now() - state.liveAt > LIVE_POLL_MS + 60000) { state.liveBusy = 0; refreshLive(); }
}, 20000);

// ---------- Touchdown flash (Matchup, Live and Multiview) ----------
// When a player's touchdown count goes up between two live refreshes, his row flashes green with
// TOUCHDOWN sweeping across it. Rows get redrawn often, so the effect is laid back on after every redraw
// for as long as it runs, picking up where it was (a negative animation delay).
const TD_FLASH_MS = 3600;
function noteTouchdowns(old, data) {
  const before = new Map(old.players.map((p) => [String(p.id), p]));
  const n = (p, id) => Number(p.stats?.[id] || 0);
  for (const p of data.players) {
    const o = before.get(String(p.id));
    if (o && TD_STATS.some((id) => n(p, id) > n(o, id))) (state.tdFlash ||= {})[String(p.id)] = Date.now();
  }
  paintTouchdowns();
}
function paintTouchdowns() {
  const F = state.tdFlash;
  if (!F) return;
  const now = Date.now();
  for (const [id, at] of Object.entries(F)) {
    const left = TD_FLASH_MS - (now - at);
    if (left <= 0) { delete F[id]; continue; }
    document.querySelectorAll(`.view:not([hidden]) .mx-side .pl-link[data-pid="${CSS.escape(id)}"]`).forEach((a) => {
      const row = a.closest(".mx-side");
      if (!row || row.querySelector(".td-fx")) return;
      row.classList.add("td-flash");
      row.style.setProperty("--td-delay", `${-(now - at)}ms`);
      row.insertAdjacentHTML("beforeend", `<span class="td-fx" aria-hidden="true"><b>TOUCHDOWN</b></span>`);
      setTimeout(() => { row.classList.remove("td-flash"); row.querySelector(".td-fx")?.remove(); }, left);
    });
  }
}
// Lay the flash back on whenever the Matchup or Live screen redraws while one is running.
{
  let raf = 0;
  const watch = new MutationObserver(() => { if (!state.tdFlash || !Object.keys(state.tdFlash).length || raf) return; raf = requestAnimationFrame(() => { raf = 0; paintTouchdowns(); }); });
  for (const v of ["view-matchups", "view-live"]) { const el = document.getElementById(v); if (el) watch.observe(el, { childList: true, subtree: true }); }
}

// ---------- Scoring alerts ----------
// A banner drops in at the top for 7 seconds when a starter in your matchup (your team or this week's
// opponent, D/ST included) scores a
// touchdown, crosses a yardage bonus the league pays for, or gains 15+ points between two refreshes.
const TD_STATS = [4, 25, 43, 63, 93, 101, 102, 103, 104];
const BONUSES = [[17, 3, 300, "300-yd passing bonus"], [18, 3, 400, "400-yd passing bonus"], [37, 24, 100, "100-yd rushing bonus"],
  [38, 24, 200, "200-yd rushing bonus"], [56, 42, 100, "100-yd receiving bonus"], [57, 42, 200, "200-yd receiving bonus"]];
// What a touchdown was: "11-yd receiving TD", "Interception return TD".
const TD_KIND = { 4: [3, "passing TD"], 25: [24, "rushing TD"], 43: [42, "receiving TD"], 63: [null, "Fumble recovery TD"],
  93: [null, "Blocked kick return TD"], 101: [null, "Kickoff return TD"], 102: [null, "Punt return TD"], 103: [null, "Interception return TD"], 104: [null, "Fumble return TD"] };
// The in-app scoring banners are switched off for now; push notifications cover scoring. Set to true to bring them back.
const SHOW_BANNERS = false;
function liveAlerts(old, data) {
  const before = new Map(old.players.map((p) => [String(p.id), p]));
  const items = state.base.raw.settings?.scoringSettings?.scoringItems || [];
  const paid = new Set(items.map((i) => i.statId));
  const n = (p, id) => Number(p.stats?.[id] || 0);
  const events = [];
  // Only your matchup: your team and whoever you play this week.
  const me = String(myTeamId() || "");
  const wk = state.weekCache?.[state.base.current];
  const mu = me && wk?.matchups?.find((m) => [m.home?.teamId, m.away?.teamId].map(String).includes(me));
  const inMatchup = new Set(mu ? [mu.home?.teamId, mu.away?.teamId].filter((x) => x != null).map(String) : me ? [me] : []);
  // Fantasy points for a stat change under this league's scoring (D/ST overrides included).
  const ptsFor = (statId, delta, p) => {
    const it = items.find((i) => i.statId === statId);
    if (!it) return 0;
    const v = it.pointsOverrides?.[p.posId === 16 ? 16 : p.slotId] ?? it.points;
    return delta * v;
  };
  for (const p of data.players) {
    if (!p.teamId || p.slotId == null || p.slotId === BENCH || p.slotId === IR || !inMatchup.has(String(p.teamId))) continue;
    const o = before.get(String(p.id));
    if (!o) continue;
    const why = [], tds = [];
    for (const id of TD_STATS) {
      const k = n(p, id) - n(o, id);
      if (k <= 0) continue;
      const [ydStat, label] = TD_KIND[id], yds = ydStat != null ? n(p, ydStat) - n(o, ydStat) : 0;
      tds.push(id);
      why.push(["🏈", `${k > 1 ? `${k} ` : ""}${ydStat != null && k === 1 && yds > 0 ? `${yds}-yd ${label}` : ydStat != null ? label[0].toUpperCase() + label.slice(1) + (k > 1 ? "s" : "") : label}`]);
    }
    for (const [sid, stat, at, label] of BONUSES) if (paid.has(sid) && n(o, stat) < at && n(p, stat) >= at) why.push(["💰", label]);
    // Points from everything that changed since the last refresh (the catch, the yards, the TD, any
    // bonus), using the league's scoring. ESPN's own running total is the fallback.
    const statIds = new Set([...Object.keys(p.stats || {}), ...Object.keys(o.stats || {})].map(Number));
    let gain = items.length ? 0 : (p.pts ?? 0) - (o.pts ?? 0);
    if (items.length) {
      for (const id of statIds) if (![120, 127].includes(id)) gain += ptsFor(id, n(p, id) - n(o, id), p);
      for (const [sid, stat, at] of BONUSES) if (paid.has(sid) && n(o, stat) < at && n(p, stat) >= at) gain += ptsFor(sid, 1, p);
      if (Math.abs(gain - ((p.pts ?? 0) - (o.pts ?? 0))) > 0.05 && p.posId === 16) gain = (p.pts ?? 0) - (o.pts ?? 0); // D/ST tiers: trust ESPN
    }
    gain = Math.round(gain * 10) / 10;
    if (gain >= 15 && !why.length) why.push(["⚡", "Big play"]);
    if (why.length) events.push({ p, why, gain, pass: tds.includes(4), catch: tds.includes(43) });
  }
  // One play, one banner: a passing TD and the catch that scored it (same NFL team) share a banner.
  for (const qb of events.filter((e) => e.pass)) {
    const rec = events.find((e) => e.catch && !e.merged && e !== qb && e.p.proId === qb.p.proId);
    if (rec) { rec.merged = true; qb.with = rec; }
  }
  for (const e of events.filter((x) => !x.merged)) queueAlert(e.with ? [e, e.with] : [e]);
}
function queueAlert(group) {
  (state.alerts ||= []).push(group);
  if (!state.alertShowing) nextAlert();
}
function nextAlert() {
  const g = state.alerts?.shift();
  state.alertShowing = !!g;
  if (!g) return;
  const mine = g.some((e) => String(e.p.teamId) === String(myTeamId()));
  // Headline: every reason once ("25-yd passing TD · 100-yd receiving bonus"); then one line per player.
  // (A TD pass and its catch are the same play: the receiver's "receiving TD" is left out.)
  const reasons = [...new Map(g.flatMap((e, i) => e.why.filter(([, w]) => !(i > 0 && /receiving TD/.test(w)))).map(([icon, w]) => [w, icon]))];
  const line = (e) => {
    const t = team(e.p.teamId);
    return `<div class="fx-who"><strong>${esc(g.length > 1 ? shortName(e.p.name) : e.p.name)}</strong> <span>${esc(POS[e.p.posId] || "")} · ${logoImg(t, 14)} ${esc(t.abbrev)}</span>${g.length > 1 ? ` <b class="fx-mini">${e.gain > 0 ? `+${f1(e.gain)} → ` : ""}${f2(e.p.pts ?? 0)}</b>` : ""}</div>`;
  };
  // Combined points only when they all count for the same fantasy team.
  const total = new Set(g.map((e) => String(e.p.teamId))).size === 1 ? sum(g, (e) => e.gain) : 0;
  const el = document.createElement("div");
  el.className = `fx-alert ${mine ? "mine" : ""}`;
  el.setAttribute("role", "status");
  // Right side: points from the play, and the player's new total (two-player banners show both per line).
  const right = g.length === 1 ? `<div class="fx-pts">${total > 0 ? `+${f1(total)}` : ""}<small>${f2(g[0].p.pts ?? 0)} pts</small></div>`
    : total > 0 ? `<div class="fx-pts">+${f1(total)}</div>` : "";
  el.innerHTML = `${headshot(g[0].p, 40)}
    <div class="fx-body"><div class="fx-what">${reasons.map(([w]) => esc(w)).join(" · ")}</div>${g.map(line).join("")}</div>${right}`;
  let timer, gone = false;
  const finish = (ms) => { gone = true; clearTimeout(timer); setTimeout(() => { el.remove(); nextAlert(); }, ms); };
  const dismiss = () => {
    if (gone) return;
    el.style.transform = el.style.opacity = "";
    el.classList.remove("show");
    finish(300);
  };
  // Swipe it away (sideways or up); a tap opens the player. Holding it pauses the 7-second timer.
  let sx = 0, sy = 0, dragging = false, moved = false;
  const offset = (e) => [e.clientX - sx, Math.min(0, e.clientY - sy)];
  el.addEventListener("pointerdown", (e) => {
    if (gone) return;
    sx = e.clientX; sy = e.clientY; dragging = true; moved = false;
    clearTimeout(timer);
    el.setPointerCapture(e.pointerId);
    el.style.transition = "none";
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const [dx, dy] = offset(e);
    if (Math.abs(dx) > 6 || dy < -6) moved = true;
    el.style.transform = `translate(calc(-50% + ${dx}px), ${dy}px)`;
    el.style.opacity = String(1 - Math.min(0.8, Math.max(Math.abs(dx) / 300, -dy / 150)));
  });
  const release = (e) => {
    if (!dragging) return;
    dragging = false;
    const [dx, dy] = offset(e);
    el.style.transition = "transform .22s ease-out, opacity .22s ease-out";
    if (Math.abs(dx) > 70 || dy < -30) {
      el.style.transform = Math.abs(dx) > 70 ? `translate(calc(-50% + ${Math.sign(dx) * innerWidth}px), ${dy}px)` : "translate(-50%, -160%)";
      el.style.opacity = "0";
      finish(230);
      return;
    }
    el.style.transform = el.style.opacity = "";
    setTimeout(() => { el.style.transition = ""; }, 230);
    if (!moved && e.type === "pointerup") { dismiss(); openPlayer(g[0].p.id); return; }
    timer = setTimeout(dismiss, 2500); // let go without swiping: it stays a little longer
  };
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);
  document.body.append(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("show")));
  timer = setTimeout(dismiss, 7000);
}

// Live rail (computers): your players this week, live ones first, with their points so far.
function liveRail(L, games, my) {
  if (!my) return `<aside class="lv-rail card"><div class="rr-head">Your players</div><p class="muted small">Pick your team to follow your players here as the games play.</p><button type="button" class="pg-go" data-pickteam>Select my team ›</button></aside>`;
  const gOf = (p) => games.find((g) => g.home.proId === p.proId || g.away.proId === p.proId);
  const rank = { in: 0, post: 1, pre: 2 };
  const mine = L.players.filter((p) => String(p.teamId) === my).map((p) => ({ p, g: gOf(p) }))
    .sort((a, b) => (rank[a.g?.state] ?? 3) - (rank[b.g?.state] ?? 3) || (b.p.pts ?? 0) - (a.p.pts ?? 0));
  const status = (g) => (!g ? "BYE" : g.state === "in" ? `<span class="badge live">LIVE</span> ${esc(g.detail || "")}` : g.state === "post" ? "Final" : new Date(g.date).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" }));
  return `<aside class="lv-rail card"><div class="rr-head">Your players</div>${mine.map(({ p, g }) => `<div class="lr-row ${g?.state === "in" ? "on" : ""}">
      <div class="lr-name">${plinkNm(p)}<div class="muted small">${status(g)}</div></div><strong class="${state.liveBumps?.[p.id] ? "bump" : ""}">${p.pts != null ? f1(p.pts) : "–"}</strong></div>`).join("") || `<p class="muted small">None of your players this week.</p>`}</aside>`;
}
function renderLive() {
  const el = $("view-live");
  if (state.live?.sp != null && state.live.sp !== liveSp()) state.live = null; // a different week was picked
  ensureWeather(state.live?.sp || state.week?.sp); // game-day forecasts fill in when they arrive
  const L = state.live;
  if (!L || state.liveStale) {
    state.liveStale = false;
    if (!L) el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading NFL games…</div>`;
    refreshLive();
    if (!L) return;
  }
  if (L.error) { el.innerHTML = `<div class="banner">${esc(L.error)}</div>`; return; }

  const f = state.liveFilter;
  const order = { in: 0, pre: 1, post: 2 };
  // Your players' games come first within live / upcoming / final (starters count more than bench).
  const my = String(myTeamId() || "");
  const myWeight = {};
  for (const p of L.players) if (my && String(p.teamId) === my) myWeight[p.proId] = (myWeight[p.proId] || 0) + (p.slotId === BENCH || p.slotId === IR ? 1 : 10);
  const mineIn = (g) => (myWeight[g.home.proId] || 0) + (myWeight[g.away.proId] || 0);
  const games = [...L.games].sort((a, b) => order[a.state] - order[b.state] || (a.state === "pre" ? new Date(a.date) - new Date(b.date) : 0) || mineIn(b) - mineIn(a) || new Date(a.date) - new Date(b.date));
  const counts = { in: 0, pre: 0, post: 0 };
  for (const g of games) counts[g.state]++;
  const byPro = {};
  for (const p of L.players) (byPro[p.proId] ||= []).push(p);
  // Fantasy owners of players in the box scores.
  const rosteredBy = new Map(L.players.filter((p) => p.teamId).map((p) => [String(p.id), p.teamId]));
  state.boxUi ||= {};

  const kickoff = (g) => new Date(g.date).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
  // Fantasy owner and lineup slot: full on desktop ("Gridiron Gurus · Starting · QB"), short on phones ("GG · QB").
  const role = (p) => {
    if (!p.teamId) return `<span class="role fa"><span class="nm-full">Free agent</span><span class="nm-short">FA</span></span>`;
    const t = team(p.teamId);
    const slot = p.slotId === BENCH ? `<span class="role bench"><span class="nm-full">Bench</span><span class="nm-short">BN</span></span>`
      : p.slotId === IR ? `<span class="role bench">IR</span>`
      : p.slotId != null ? `<span class="role start"><span class="nm-full">Starting · </span>${esc(SLOT[p.slotId] || "")}</span>` : "";
    return `${logoImg(t, 16)}<span class="nm-full">${esc(t.name)}</span><span class="nm-short">${esc(t.abbrev)}</span> ${slot}`;
  };
  // One player's half of a row, styled like the matchup breakdown. The right-hand team is mirrored.
  const side = (p, g, right) => {
    if (!p) return `<div class="mx-side ${right ? "right" : ""} empty"></div>`;
    const bump = state.liveBumps[p.id];
    const pts = g.state === "pre" ? "–" : ptsLink(p.id, L.sp, f2(p.pts ?? 0));
    // Offense: their team has the ball. D/ST: the other team has the ball.
    const sc = justScored(g), def = p.posId === 16;
    const onField = g.state === "in" && !!g.possession && (def ? g.possession !== p.proId : g.possession === p.proId);
    const cls = g.state === "in" ? `is-live ${!onField ? "" : sc ? (def ? "" : "is-scored") : g.redZone ? "is-rz" : "is-poss"}` : g.state === "post" ? "is-final" : "";
    const line = compactLine(p.posId, p.stats);
    return `<div class="mx-side ${right ? "right" : ""} ${cls} ${bump ? "bump" : ""}">
      <div class="mx-info">
        <div class="mx-name">${plinkNm(p, false)} <span class="muted small">${POS[p.posId] || ""}</span>${injBadge({ injury: p.injury })}</div>
        <div class="mx-game lv-owner">${role(p)}</div>
        <div class="mx-stats" ${line && g.state !== "pre" ? `title="${esc(statLine(p.posId, p.stats))}"` : ""}>${line && g.state !== "pre" ? esc(line) : "&nbsp;"}</div>
      </div>
      <div class="mx-pts"><div class="mx-score">${pts}</div>${bump ? `<div class="lp-delta ${bump > 0 ? "pos" : "neg"}">${signed(bump)}</div>` : ""}<div class="mx-proj">${projHtml(p)}</div></div>
    </div>`;
  };
  const teamList = (proId, g) => {
    let list = byPro[proId] || [];
    if (f.show === "rostered") list = list.filter((p) => p.teamId);
    return [...list].sort((a, b) => (g.state === "pre" ? b.proj - a.proj : (b.pts ?? 0) - (a.pts ?? 0) || b.proj - a.proj));
  };
  // Both teams side by side: away on the left (matching the scoreboard and field), home on the right.
  const playerRows = (g) => {
    const left = teamList(g.away.proId, g), right = teamList(g.home.proId, g);
    if (!left.length && !right.length) return `<p class="muted small lv-none">No ${f.show === "rostered" ? "rostered " : ""}players in this game.</p>`;
    const rows = Array.from({ length: Math.max(left.length, right.length) }, (_, i) =>
      `<div class="mx-row lv-row">${side(left[i], g, false)}<div class="mx-slot"></div>${side(right[i], g, true)}</div>`);
    return `<div class="mx-row lv-head"><div>${esc(g.away.name || g.away.abbr)}</div><div class="mx-slot"></div><div class="right">@ ${esc(g.home.name || g.home.abbr)}</div></div>
      <div class="mx-rows">${rows.join("")}</div>`;
  };
  const scoreSide = (s, g, right) => {
    const won = g.state === "post" && s.score > (s === g.home ? g.away.score : g.home.score);
    return `<div class="g-team ${right ? "right" : ""} ${won ? "won" : ""}">
      <img class="g-logo" src="${esc(s.logo)}" alt="" width="36" height="36" loading="lazy">
      <div class="g-name"><strong>${right ? `<span class="g-at">@</span>` : ""}${esc(s.abbr)}</strong>${g.possession === s.proId ? ` <span class="poss" title="Has the ball">🏈</span>` : ""}<span class="muted small">${esc(s.record)}</span></div>
      <div class="g-score">${g.state === "pre" ? "" : s.score ?? ""}${g.state === "in" && s.timeouts != null ? `<div class="g-to" title="${s.timeouts} timeout${s.timeouts === 1 ? "" : "s"} left">${[0, 1, 2].map((i) => `<i class="${i < s.timeouts ? "on" : ""}"></i>`).join("")}</div>` : ""}</div>
    </div>`;
  };
  // Down & distance and where the ball is, under the clock: "3rd & 4 at TEN 15".
  const ddLine = (g) => {
    if (g.state !== "in") return "";
    const m = /^(.*?)\s+at\s+(.+)$/.exec(g.downDistance || "");
    const dd = m ? m[1] : g.downDistance || "", spot = m ? m[2] : g.field?.possText || "";
    return dd || spot ? `<div class="g-dd">${dd ? `<strong>${esc(dd)}</strong>` : ""}${spot ? ` <span>at ${esc(spot)}</span>` : ""}</div>` : "";
  };
  // pinned = shown in the desktop side pane (always open, nothing to toggle).
  const gameCard = (g, pinned = false) => {
    const status = g.state === "in" ? `<span class="badge live">LIVE</span> <strong>${esc(g.detail)}</strong>`
      : g.state === "post" ? `<span class="badge final">FINAL</span>` : `<strong>${esc(kickoff(g))}</strong>`;
    // The field graphic shows down & distance itself; fall back to text when ESPN sends no field position.
    const graphic = g.state === "in" ? fieldGraphic(g) : "";
    const sit = g.state === "in" && (g.downDistance || g.redZone)
      ? `<div class="g-sit">${graphic ? "" : g.downDistance ? esc(g.downDistance) : ""}${g.redZone ? ` <span class="badge out">RED ZONE</span>` : ""}</div>` : "";
    const open = pinned || !!state.liveOpen?.[g.id];
    const lastPlay = `${(() => {
        if (g.state !== "in") return "";
        const sp = shownPlay(g), stop = g.field?.lastPlay && playKind(g.field.lastPlay.type, g.lastPlay) === "stoppage";
        return `${stop ? `<div class="g-last small"><strong>${esc(g.lastPlay)}</strong></div>` : ""}${sp?.text ? `<div class="g-last small muted">${sp.earlier ? "Last snap" : "Last play"}: ${esc(sp.text)}</div>` : !stop && g.lastPlay ? `<div class="g-last small muted">Last play: ${esc(g.lastPlay)}</div>` : ""}`;
      })()}`;
    const sbScore = (sd) => (g.state === "pre" ? "" : sd.score ?? "");
    return `<div class="card game state-${g.state} ${open ? "open" : ""} ${pinned ? "pinned" : ""}" data-game="${esc(g.id)}">
      <div class="g-top" ${pinned ? "" : `data-gtoggle role="button" tabindex="0" aria-expanded="${open}" title="${open ? "Tap to close" : "Tap for players, stats & weather"}"`}>
      <div class="g-head">
        ${scoreSide(g.away, g, false)}
        <div class="g-status">${status}${ddLine(g)}${g.broadcast && g.state !== "in" ? `<div class="muted small">${esc(g.broadcast)}</div>` : ""}</div>
        ${scoreSide(g.home, g, true)}
      </div>
      ${pinned ? `${graphic}${sit}${lastPlay}` : ""}
      </div>
      ${pinned ? "" : stickBar(`<span class="sb-team"><img src="${esc(g.away.logo)}" alt="" width="18" height="18">${esc(g.away.abbr)}</span><strong>${sbScore(g.away)}</strong><span class="sb-mid">${g.state === "in" ? esc(g.detail) : g.state === "post" ? "Final" : esc(kickoff(g))}${g.state === "in" && g.downDistance ? ` · ${esc(g.downDistance.replace(/ at .*/, ""))}` : ""}</span><strong>${sbScore(g.home)}</strong><span class="sb-team">${esc(g.home.abbr)}<img src="${esc(g.home.logo)}" alt="" width="18" height="18"></span>`)}
      <div class="collapse ${open ? "open" : ""}" ${open ? "" : "inert"}><div class="collapse-inner">
      ${pinned ? "" : `${graphic}${sit}${lastPlay}`}
      ${g.state === "pre" ? "" : `<div class="bx-btns"><button type="button" class="bx-toggle ${state.boxUi[g.id]?.open ? "open" : ""}" data-bx="${esc(g.id)}" data-toggle="1" aria-expanded="${!!state.boxUi[g.id]?.open}">${ic("chart-bar")} Player stats <span class="caret">▾</span></button><button type="button" class="bx-toggle ${state.liveFeedOpen?.[g.id] ? "open" : ""}" data-lfeed="${esc(g.id)}" aria-expanded="${!!state.liveFeedOpen?.[g.id]}">${ic("clipboard-list")} Scoring feed <span class="caret">▾</span></button></div>`}
      ${state.liveFeedOpen?.[g.id] ? liveFeedPanel(g, L) : ""}
      ${state.boxUi[g.id]?.open ? boxPanel(g, rosteredBy) : ""}
      ${g.state === "post" ? "" : wxLine(wxGame(g.home.proId, L.sp))}
      <div class="lv-players mx">${playerRows(g)}</div>
      </div></div>
    </div>`;
  };

  // Desktop list: each game as the same condensed score header used on phones.
  const gameTile = (g) => {
    const status = g.state === "in" ? `<span class="badge live">LIVE</span> <strong>${esc(g.detail)}</strong>`
      : g.state === "post" ? `<span class="badge final">FINAL</span>` : `<strong>${esc(kickoff(g))}</strong>`;
    return `<div class="card game game-tile state-${g.state} ${state.liveSel === g.id ? "selected" : ""}" data-gsel="${esc(g.id)}" role="button" tabindex="0">
      <div class="g-head">${scoreSide(g.away, g, false)}<div class="g-status">${status}</div>${scoreSide(g.home, g, true)}</div>${g.state === "in" && (ddLine(g) || g.redZone) ? `<div class="g-dd-bar">${ddLine(g)}${g.redZone ? ` <span class="badge out">RED ZONE</span>` : ""}</div>` : ""}</div>`;
  };
  const split = MU_SPLIT.matches;
  if (split && !games.some((g) => g.id === state.liveSel)) state.liveSel = (games.find((g) => g.state === "in") || games[0])?.id;
  const selGame = games.find((g) => g.id === state.liveSel);
  const summary = [counts.in && `${counts.in} live`, counts.pre && `${counts.pre} upcoming`, counts.post && `${counts.post} final`].filter(Boolean).join(" · ");

  el.innerHTML = `<div class="section-head"><h2>NFL week ${L.sp} ${counts.in ? `<span class="badge live">LIVE</span>` : ""}</h2></div>
    <div class="filters">
      <div class="seg" id="lv-show"><button data-s="rostered" class="${f.show === "rostered" ? "active" : ""}">Rostered players</button><button data-s="all" class="${f.show === "all" ? "active" : ""}">All players</button></div>
      <span class="lv-tools"><button type="button" class="pl-tool" id="lv-watch" title="Where to watch this week's games">${ic("tv")}<span class="pt-lbl"> Where to watch</span></button><button type="button" class="pl-tool" id="lv-nflst" title="NFL division and conference standings">${ic("list-numbers")}<span class="pt-lbl"> NFL standings</span></button></span>
    </div>
    ${L.byes?.length ? `<p class="muted small">On bye: ${L.byes.map(esc).join(", ")}</p>` : ""}
    ${!games.length ? `<p class="muted">No NFL games found for this week.</p>`
      : split ? `<div class="mu-split lv-split ${WIDE.matches ? "lv-three" : ""}"><div class="mu-list">${games.map(gameTile).join("")}</div><div class="mu-pane" id="lv-pane">${selGame ? gameCard(selGame, true) : ""}</div>${WIDE.matches ? liveRail(L, games, my) : ""}</div>`
      : `<div class="games">${games.map((g) => gameCard(g)).join("")}</div>`}${games.some((g) => g.state !== "post") ? wxCredit() : ""}`;
  $("lv-show").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { f.show = b.dataset.s; renderLive(); }));
  $("lv-watch").addEventListener("click", openWatch);
  $("lv-nflst").addEventListener("click", openNflStandings);
  // Desktop: pick a game from the list.
  el.querySelectorAll("[data-gsel]").forEach((b) => b.addEventListener("click", () => {
    if (state.liveSel === b.dataset.gsel) return;
    state.liveSel = b.dataset.gsel;
    renderLive();
    const pane = $("lv-pane");
    if (pane) { pane.scrollTop = 0; pane.classList.add("swap"); }
  }));
  // Open/close a game (slides; no redraw). Games start collapsed: header and field only.
  state.liveOpen ||= {};
  el.querySelectorAll("[data-gtoggle]").forEach((b) => {
    const go = () => {
      const card = b.closest(".card.game"), id = card.dataset.game, open = !state.liveOpen[id];
      state.liveOpen[id] = open;
      card.classList.toggle("open", open);
      setOpen(card.querySelector(":scope > .collapse"), open);
      card.querySelectorAll("[data-gtoggle]").forEach((x) => { x.setAttribute("aria-expanded", open); x.title = open ? "Tap to close" : "Tap for players, stats & weather"; });
      setTimeout(updateStickies, 320);
    };
    b.addEventListener("click", go);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  el.querySelectorAll("[data-lfeed]").forEach((b) => b.addEventListener("click", () => {
    const open = (state.liveFeedOpen ||= {});
    open[b.dataset.lfeed] = !open[b.dataset.lfeed];
    keepState(el, renderLive);
  }));
  // Box score: open/close, Player/Team stats, and which team's players.
  el.querySelectorAll("[data-bx]").forEach((b) => b.addEventListener("click", () => {
    const ui = (state.boxUi[b.dataset.bx] ||= { open: false, view: "players", side: "away" });
    if (b.dataset.toggle) ui.open = !ui.open;
    if (b.dataset.view) ui.view = b.dataset.view;
    if (b.dataset.side) ui.side = b.dataset.side;
    keepState(el, renderLive);
  }));
  // Only flash a score change once.
  state.liveBumps = {};
  updateStickies();
}

// ---------- Game box score (Live games tab) ----------
// "Player stats" on a game card opens ESPN's box score: player stats by category for either team,
// or team stats side by side. While the game is live it refreshes along with the scores.
async function fetchBox(id) {
  if (state.demo) return window.DemoLeague.box(id, state.live?.sp);
  let res, body;
  try {
    res = await fetch(`/api/boxscore?event=${encodeURIComponent(id)}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the box score function. Make sure netlify/functions/boxscore.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}
// Load (or refresh, while the game is live) an open box score; the Live games tab redraws when it arrives.
function ensureBox(g, onReady) {
  const boxes = (state.boxes ||= {}), d = boxes[g.id];
  const stale = !d || d === "loading" ? !d : g.state === "in" && Date.now() - d.at > 25000;
  if (!stale || d === "loading" || state.boxLoading?.[g.id]) return;
  (state.boxLoading ||= {})[g.id] = true;
  if (!d) boxes[g.id] = "loading";
  const base = state.base;
  fetchBox(g.id)
    .then((x) => { if (state.base === base) boxes[g.id] = { ...x, at: Date.now() }; })
    .catch((e) => { if (state.base === base && (!d || d === "loading")) boxes[g.id] = { error: e.message, at: Date.now() }; })
    .finally(() => {
      state.boxLoading[g.id] = false;
      if (state.base !== base) return;
      if (state.tab === "live") keepState($("view-live"), renderLive);
      onReady?.();
    });
}

function boxPanel(g, rosteredBy) {
  const ui = state.boxUi[g.id];
  ensureBox(g);
  const d = state.boxes?.[g.id];
  const tab = (view, label) => `<button type="button" data-bx="${esc(g.id)}" data-view="${view}" class="${ui.view === view ? "active" : ""}">${label}</button>`;
  let body;
  if (!d || d === "loading") body = `<div class="loading small"><span class="spinner"></span> Loading box score…</div>`;
  else if (d.error) body = `<p class="small muted">${esc(d.error)}</p>`;
  else if (ui.view === "team") {
    const num = (v) => parseFloat(String(v).replace(/[^\d.-]/g, "")) || 0;
    body = `<div class="bx-team-head"><span><img src="${esc(g.away.logo)}" alt="" width="22" height="22"> ${esc(g.away.abbr)}</span><span class="muted small">Team stats</span><span>${esc(g.home.abbr)} <img src="${esc(g.home.logo)}" alt="" width="22" height="22"></span></div>
      ${d.teamStats.map((r) => {
        const a = num(r.away), h = num(r.home), tot = a + h;
        return `<div class="bx-stat ${r.bar ? "has-bar" : ""}"><span>${esc(r.away)}</span><span class="bx-stat-label">${esc(r.label)}</span><span>${esc(r.home)}</span>
          ${r.bar ? `<div class="bx-bar"><i style="width:${tot ? (a / tot) * 100 : 50}%;background:${esc(g.away.color || "#41506b")}"></i><i style="width:${tot ? (h / tot) * 100 : 50}%;background:${esc(g.home.color || "#2a78d6")}"></i></div>` : ""}</div>`;
      }).join("")}`;
  } else {
    const side = ui.side, cats = d.players[side] || [];
    const teamTab = (sd) => `<button type="button" data-bx="${esc(g.id)}" data-side="${sd}" class="${side === sd ? "active" : ""}">${esc(g[sd].name || g[sd].abbr)}</button>`;
    body = `<div class="bx-sides">${teamTab("away")}${teamTab("home")}</div>
      ${cats.length ? cats.map((c) => `<h4 class="bx-cat">${esc(c.title)}</h4>
        <div class="table-wrap bx-wrap"><table class="data bx-table"><thead><tr><th class="bx-player">Player</th>${c.labels.map((l) => `<th class="num">${esc(l)}</th>`).join("")}</tr></thead>
        <tbody>${c.rows.map((r) => {
          const owner = r.id && rosteredBy.get(String(r.id));
          const nm = `<span class="nm-full">${esc(r.name)}</span><span class="nm-short">${esc(r.short || shortName(r.name))}</span>`;
          return `<tr><td class="bx-player"><span class="bx-jersey">${esc(r.jersey)}</span>${r.headshot ? `<img class="bx-face" src="${esc(r.headshot)}" alt="" width="28" height="28" loading="lazy">` : ""}
            ${r.id ? `<button type="button" class="pl-link" data-pid="${r.id}">${nm}</button>` : nm}${owner ? ` <span class="bx-owner" title="${esc(team(owner).name)}">${esc(team(owner).abbrev)}</span>` : ""}</td>
            ${r.stats.map((v) => `<td class="num">${esc(v)}</td>`).join("")}</tr>`;
        }).join("")}</tbody></table></div>`).join("") : `<p class="small muted">No player stats yet.</p>`}`;
  }
  return `<div class="bx-panel"><div class="bx-tabs">${tab("players", "Player stats")}${tab("team", "Team stats")}</div>${body}</div>`;
}

// ---------- League history ----------
// One completed season: final standings, playoff results and weekly extremes.
function buildSeasonHistory(raw, year) {
  const members = Object.fromEntries((raw.members || []).map((m) => [m.id, m]));
  const s = raw.settings?.scheduleSettings || {};
  const regWeeks = s.matchupPeriodCount || 0, playoffTeams = s.playoffTeamCount || 0;
  const teams = {};
  for (const t of raw.teams || []) {
    const ownerId = t.primaryOwner || (t.owners || [])[0] || `team-${t.id}`;
    const m = members[ownerId];
    const rec = t.record?.overall || {};
    teams[t.id] = {
      id: t.id, year, ownerId,
      owner: m ? ([m.firstName, m.lastName].filter(Boolean).join(" ") || m.displayName) : "Unknown manager",
      name: (t.name || [t.location, t.nickname].filter(Boolean).join(" ")).trim() || `Team ${t.id}`,
      abbrev: t.abbrev || "", logo: logoUrl(t.logo),
      wins: rec.wins || 0, losses: rec.losses || 0, ties: rec.ties || 0,
      pf: rec.pointsFor || 0, pa: rec.pointsAgainst || 0,
      seed: t.playoffSeed || null,
      finish: t.rankCalculatedFinal || t.rankFinal || null,
      draftRank: t.draftDayProjectedRank || null,
      moves: t.transactionCounter?.acquisitions ?? null,
      trades: t.transactionCounter?.trades ?? null,
      poW: 0, poL: 0,
    };
    teams[t.id].madePlayoffs = !!(playoffTeams && teams[t.id].seed && teams[t.id].seed <= playoffTeams);
  }
  const done = (raw.schedule || []).filter((g) => g.winner && g.winner !== "UNDECIDED" && g.away);
  const games = [];
  const weekly = [];
  let final = null;
  for (const g of done) {
    const h = g.home, a = g.away;
    const bracket = g.playoffTierType === "WINNERS_BRACKET";
    if (bracket) {
      const [w, l] = h.totalPoints >= a.totalPoints ? [h, a] : [a, h];
      if (teams[w.teamId]) teams[w.teamId].poW++;
      if (teams[l.teamId]) teams[l.teamId].poL++;
      if (!final || g.matchupPeriodId > final.week) final = { week: g.matchupPeriodId, winner: w, loser: l };
    }
    // Every game, by manager, for rivalry records (team names change; managers don't).
    if (teams[h.teamId] && teams[a.teamId]) games.push({ year, week: g.matchupPeriodId, playoff: bracket, h: { owner: teams[h.teamId].ownerId, pts: h.totalPoints }, a: { owner: teams[a.teamId].ownerId, pts: a.totalPoints } });
    if (g.matchupPeriodId <= regWeeks) {
      for (const [me, opp] of [[h, a], [a, h]]) weekly.push({ teamId: me.teamId, score: me.totalPoints, opp: opp.teamId, oppScore: opp.totalPoints, week: g.matchupPeriodId, year });
    }
  }
  const list = Object.values(teams);
  const champ = list.find((t) => t.finish === 1) || (final && teams[final.winner.teamId]);
  return {
    year, name: raw.settings?.name || "", teams, list, weekly, games, regWeeks, playoffTeams, champ,
    final: final && { winner: teams[final.winner.teamId], loser: teams[final.loser.teamId], wScore: final.winner.totalPoints, lScore: final.loser.totalPoints },
  };
}

// Returns the seasons ESPN shared plus the years it refused, so the page can say so.
async function loadHistory() {
  const years = state.base.previousSeasons;
  const failed = [];
  const seasons = await Promise.all(years.map(async (y) => {
    try {
      return buildSeasonHistory(await api(["mTeam", "mSettings", "mStandings", "mMatchupScore"], null, String(y)), y);
    } catch {
      failed.push(y); // a season ESPN can't return shouldn't hide the others
      return null;
    }
  }));
  const list = seasons.filter(Boolean);
  list.failed = failed.sort((a, b) => b - a);
  return list;
}

// ---------- Rivalries (History tab) ----------
// Head-to-head between any two managers across every season ESPN shares, including this one.
function renderRivalry(seasons) {
  const box = $("rivalry");
  if (!box) return;
  const current = buildSeasonHistory(state.base.raw, state.base.season);
  const all = [current, ...seasons];
  const games = all.flatMap((s) => s.games || []);
  const names = {};
  for (const s of [...all].sort((a, b) => a.year - b.year)) for (const t of s.list) names[t.ownerId] = { owner: t.owner, team: t };
  const owners = Object.keys(names).sort((x, y) => names[x].owner.localeCompare(names[y].owner));
  if (owners.length < 2 || !games.length) { box.innerHTML = `<p class="muted">Rivalries appear once there are completed games.</p>`; return; }
  const r = (state.rivalry ||= {});
  const myOwner = String(state.base.raw.teams?.find((t) => String(t.id) === String(myTeamId()))?.primaryOwner || "");
  if (!names[r.a]) r.a = names[myOwner] ? myOwner : owners[0];
  const vs = (x) => games.filter((g) => (g.h.owner === r.a && g.a.owner === x) || (g.a.owner === r.a && g.h.owner === x));
  if (!names[r.b] || r.b === r.a) r.b = owners.filter((o) => o !== r.a).sort((x, y) => vs(y).length - vs(x).length)[0];
  const meet = vs(r.b).map((g) => {
    const [me, them] = g.h.owner === r.a ? [g.h, g.a] : [g.a, g.h];
    return { ...g, me: me.pts, them: them.pts, res: me.pts > them.pts ? "W" : me.pts < them.pts ? "L" : "T" };
  }).sort((x, y) => y.year - x.year || y.week - x.week);
  const W = meet.filter((m) => m.res === "W").length, Lo = meet.filter((m) => m.res === "L").length, T = meet.length - W - Lo;
  const po = meet.filter((m) => m.playoff), poW = po.filter((m) => m.res === "W").length;
  const big = (res) => meet.filter((m) => m.res === res).sort((x, y) => Math.abs(y.me - y.them) - Math.abs(x.me - x.them))[0];
  const bw = big("W"), bl = big("L");
  let streak = 0;
  for (const m of meet) { if (m.res !== meet[0].res) break; streak++; }
  const opt = (sel) => owners.map((o) => `<option value="${esc(o)}" ${o === sel ? "selected" : ""}>${esc(names[o].owner)}</option>`).join("");
  const A = names[r.a], B = names[r.b];
  const when = (m) => `${m.year} wk ${m.week}${m.playoff ? " (playoffs)" : ""}`;
  box.innerHTML = `<div class="filters riv-pick"><select id="riv-a" aria-label="Manager">${opt(r.a)}</select><span class="muted">vs</span><select id="riv-b" aria-label="Opponent">${opt(r.b)}</select></div>
    ${!meet.length ? `<p class="muted">${esc(A.owner)} and ${esc(B.owner)} haven't played each other yet.</p>` : `
    <div class="card riv">
      <div class="riv-score"><div>${logoImg(A.team, 36)}<strong>${esc(A.owner)}</strong></div><div class="riv-rec"><span class="${W > Lo ? "pos" : W < Lo ? "neg" : ""}">${W}</span>–<span class="${Lo > W ? "pos" : Lo < W ? "neg" : ""}">${Lo}</span>${T ? `–${T}` : ""}</div><div>${logoImg(B.team, 36)}<strong>${esc(B.owner)}</strong></div></div>
      <div class="rh-stats">
        <span><strong>${meet.length}</strong> games</span>
        <span><strong>${f1(sum(meet, (m) => m.me))}</strong>–<strong>${f1(sum(meet, (m) => m.them))}</strong> total points</span>
        <span><strong>${signed(sum(meet, (m) => m.me - m.them) / meet.length)}</strong> avg margin</span>
        ${po.length ? `<span><strong>${poW}–${po.length - poW}</strong> in the playoffs</span>` : ""}
        <span><strong>${meet[0].res}${streak}</strong> current streak</span>
      </div>
      ${bw ? `<p class="small"><span class="pos"><strong>Biggest win:</strong></span> ${f2(bw.me)}–${f2(bw.them)}, ${when(bw)}</p>` : ""}
      ${bl ? `<p class="small"><span class="neg"><strong>Worst loss:</strong></span> ${f2(bl.me)}–${f2(bl.them)}, ${when(bl)}</p>` : ""}
      <div class="riv-games">${meet.slice(0, 8).map((m) => `<div class="riv-game"><span class="badge ${m.res === "W" ? "live" : m.res === "L" ? "out" : ""}">${m.res}</span> ${f2(m.me)}–${f2(m.them)} <span class="muted small">${when(m)}</span></div>`).join("")}</div>
    </div>`}`;
  $("riv-a").addEventListener("change", (e) => { r.a = e.target.value; renderRivalry(seasons); });
  $("riv-b").addEventListener("change", (e) => { r.b = e.target.value; renderRivalry(seasons); });
}

// ---------- Player nemeses (History tab) ----------
// For one manager: the NFL players who beat them most often when starting against them, and the ones
// they usually beat. Built server-side from every finished week's lineups (/api/nemesis); the first
// time a league is opened it takes a few calls while the weeks are read.
async function loadNemesis(onProgress) {
  const q = new URLSearchParams({ leagueId: String(state.base.raw?.id || state.leagueId), season: String(state.base.season) });
  for (let i = 0; i < 12; i++) {
    const r = await fetch(`/api/nemesis?${q}`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.message || "Couldn't load past lineups.");
    if (!d.more) return d;
    onProgress?.(d);
  }
  throw new Error("Still reading past lineups. Try again in a minute.");
}
function renderNemesis() {
  const box = $("nemesis");
  if (!box) return;
  if (state.demo) { box.innerHTML = `<p class="muted small">Not available in the demo.</p>`; return; }
  const key = `${state.base.raw?.id}:${state.base.season}`, N = state.nemesis;
  if (!N || N.key !== key) {
    const base = state.base;
    state.nemesis = { key, loading: true };
    box.innerHTML = `<div class="loading"><span class="spinner"></span> Reading past lineups…</div>`;
    loadNemesis((d) => { if ($("nemesis") && state.base === base) $("nemesis").innerHTML = `<div class="loading"><span class="spinner"></span> Reading past lineups… ${d.weeks} of ${d.total} weeks</div>`; })
      .then((d) => { if (state.base === base) state.nemesis = { key, d }; })
      .catch((e) => { if (state.base === base) state.nemesis = { key, error: e.message }; })
      .finally(() => { if (state.base === base) renderNemesis(); });
    return;
  }
  if (N.loading) return;
  if (N.error) { box.innerHTML = `<p class="muted small">${esc(N.error)}</p>`; return; }
  const d = N.d, owners = Object.keys(d.rec || {}).filter((o) => d.owners[o]).sort((x, y) => d.owners[x].name.localeCompare(d.owners[y].name));
  if (!owners.length) { box.innerHTML = `<p class="muted">Nemeses appear once there are finished games.</p>`; return; }
  const myOwner = String(state.base.raw.teams?.find((t) => String(t.id) === String(myTeamId()))?.primaryOwner || "");
  if (!d.rec[state.nemOwner]) state.nemOwner = d.rec[myOwner] ? myOwner : owners[0];
  const who = state.nemOwner, rows = Object.entries(d.rec[who]).map(([id, r]) => ({ id, p: d.players[id] || ["Unknown player"], g: r[0], w: r[1], l: r[2], t: r[3], pts: r[4] }));
  const first = d.owners[who].name.split(" ")[0];
  const table = (list, kind) => `<div class="card nm-card"><h3>${kind === "l" ? `Beat ${esc(first)} most` : `${esc(first)} beat most`}</h3>
    ${list.length ? `<table class="data nm-table"><thead><tr><th class="num">#</th><th>Player</th><th class="num" title="${esc(d.owners[who].name)}'s record in games this player started against them">Record</th><th class="num" title="Points this player averaged in those games">Avg pts</th></tr></thead><tbody>
    ${list.map((x, i) => `<tr><td class="num muted">${i + 1}</td><td>${plink(x.id, x.p[0])}${x.p[1] === 16 ? "" : ` <span class="muted small">${POS[x.p[1]] || ""}</span>`}</td>
      <td class="num"><span class="${x.w > x.l ? "pos" : x.l > x.w ? "neg" : ""}"><strong>${x.w}–${x.l}${x.t ? `–${x.t}` : ""}</strong></span></td><td class="num">${f1(x.pts / x.g)}</td></tr>`).join("")}</tbody></table>`
    : `<p class="muted small">Nobody yet.</p>`}</div>`;
  const nemeses = rows.filter((x) => x.l > 0).sort((a, b) => b.l - a.l || a.w - b.w || b.pts / b.g - a.pts / a.g).slice(0, 20);
  const victims = rows.filter((x) => x.w > 0).sort((a, b) => b.w - a.w || a.l - b.l || a.pts / a.g - b.pts / b.g).slice(0, 20);
  box.innerHTML = `<div class="filters"><select id="nm-owner" aria-label="Manager">${owners.map((o) => `<option value="${esc(o)}" ${o === who ? "selected" : ""}>${esc(d.owners[o].name)}</option>`).join("")}</select>
      <span class="muted small">${d.years.length > 1 ? `${d.years[0]}–${d.years.at(-1)}` : d.years[0]} · playoffs included · ordered by most losses (or wins), then the best record</span></div>
    <div class="grid grid-2 nm-grid">${table(nemeses, "l")}${table(victims, "w")}</div>
    ${d.failed?.length ? `<p class="muted small">ESPN wouldn't share lineups from ${d.failed.join(" and ")}.</p>` : ""}`;
  $("nm-owner").addEventListener("change", (e) => { state.nemOwner = e.target.value; renderNemesis(); });
}

// Totals per manager across every completed season.
function allTimeManagers(seasons) {
  const byOwner = {};
  for (const s of [...seasons].sort((a, b) => a.year - b.year)) {
    for (const t of s.list) {
      const m = (byOwner[t.ownerId] ||= { ownerId: t.ownerId, seasons: 0, titles: [], runnerUps: 0, playoffs: 0, wins: 0, losses: 0, ties: 0, pf: 0, poW: 0, poL: 0, finishes: [] });
      Object.assign(m, { owner: t.owner, latest: t }); // newest season wins for name and logo
      m.seasons++;
      if (t.finish === 1) m.titles.push(s.year);
      if (t.finish === 2) m.runnerUps++;
      if (t.madePlayoffs) m.playoffs++;
      m.wins += t.wins; m.losses += t.losses; m.ties += t.ties; m.pf += t.pf; m.poW += t.poW; m.poL += t.poL;
      if (t.finish) m.finishes.push(t.finish);
    }
  }
  return Object.values(byOwner).map((m) => {
    const gp = m.wins + m.losses + m.ties;
    return { ...m, winPct: gp ? (m.wins + m.ties / 2) / gp : 0, best: m.finishes.length ? Math.min(...m.finishes) : null, avgFinish: m.finishes.length ? sum(m.finishes) / m.finishes.length : null, avgPf: m.seasons ? m.pf / m.seasons : 0 };
  });
}

function renderHistory() {
  const el = $("view-history");
  const H = state.history;
  if (!H || H === "loading") {
    el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading past seasons…</div>`;
    if (!H) {
      state.history = "loading";
      const base = state.base;
      loadHistory()
        .then((d) => { if (state.base === base) state.history = d; })
        .catch(() => { if (state.base === base) state.history = Object.assign([], { failed: base.previousSeasons }); })
        .finally(() => { if (state.tab === "history" && state.base === base) renderHistory(); });
    }
    return;
  }
  const refused = H.failed?.length
    ? `<p class="muted small">ESPN wouldn't share the ${H.failed.join(" and ")} season${H.failed.length > 1 ? "s" : ""} for this league. Past seasons can be private even when the current one isn't, and are only visible to people who were in the league that year.</p>`
    : "";
  if (!H.length) {
    el.innerHTML = `<div class="section-head"><h2>League history</h2></div>${refused || `<p class="muted">No completed seasons yet. History appears here once a season finishes.</p>`}`;
    return;
  }
  const seasons = [...H].sort((a, b) => b.year - a.year);
  if (state.historySel !== "all" && !seasons.some((s) => String(s.year) === String(state.historySel))) state.historySel = "all";
  const sel = state.historySel;
  const span = seasons.length > 1 ? `${seasons[seasons.length - 1].year}–${seasons[0].year}` : `${seasons[0].year}`;
  const trophy = awardIcon("top", 18);
  const medal = (n) => (n === 1 ? "🥇" : n === 2 ? "🥈" : n === 3 ? "🥉" : "");
  const who = (t, size = 22) => `<span class="tname">${logoImg(t, size)}<span>${esc(t.name)}</span></span>`;
  const rec = (t) => `${t.wins}-${t.losses}${t.ties ? "-" + t.ties : ""}`;
  const card = (label, value, t, why) => `<div class="card award"><div class="label">${label}</div><div class="value">${value}</div><div class="who">${who(t, 20)}</div><div class="why">${esc(t.owner)}${why ? " · " + why : ""}</div></div>`;

  const extremes = (ss) => {
    const weekly = ss.flatMap((s) => s.weekly.map((w) => ({ ...w, team: s.teams[w.teamId], oppTeam: s.teams[w.opp] })));
    const all = ss.flatMap((s) => s.list);
    if (!weekly.length) return [];
    const hi = weekly.reduce((a, b) => (b.score > a.score ? b : a));
    const lo = weekly.reduce((a, b) => (b.score < a.score ? b : a));
    const blow = weekly.reduce((a, b) => (b.score - b.oppScore > a.score - a.oppScore ? b : a));
    const mostPf = all.reduce((a, b) => (b.pf > a.pf ? b : a));
    const bestRec = all.reduce((a, b) => ((b.wins - b.losses) > (a.wins - a.losses) || ((b.wins - b.losses) === (a.wins - a.losses) && b.pf > a.pf) ? b : a));
    const multi = ss.length > 1;
    const when = (w) => `week ${w.week}${multi ? ", " + w.year : ""}`;
    return [
      card("Highest weekly score", f2(hi.score), hi.team, when(hi)),
      card("Lowest weekly score", f2(lo.score), lo.team, when(lo)),
      card("Biggest blowout", f2(blow.score - blow.oppScore), blow.team, `over ${esc(blow.oppTeam?.name || "")}, ${when(blow)}`),
      card("Most points in a season", f1(mostPf.pf), mostPf, multi ? String(mostPf.year) : ""),
      card("Best record", rec(bestRec), bestRec, multi ? String(bestRec.year) : ""),
    ];
  };

  let body;
  if (sel === "all") {
    const champs = seasons.map((s) => {
      const c = s.champ;
      if (!c) return `<div class="card champ"><div class="champ-year">${s.year}</div><p class="muted">Champion not recorded</p></div>`;
      const fin = s.final && s.final.winner === c ? `Beat ${esc(s.final.loser.name)} ${f2(s.final.wScore)}–${f2(s.final.lScore)} in the final` : "";
      return `<div class="card champ"><div class="champ-year">${trophy} ${s.year} champion</div><div class="champ-team">${who(c, 40)}</div><div class="why">${esc(c.owner)} · ${rec(c)} · ${f1(c.pf)} PF</div>${fin ? `<div class="why">${fin}</div>` : ""}</div>`;
    }).join("");
    // Computers: champions and league records side by side in one band.
    body = `<div class="hist-band"><div class="hist-champs"><div class="section-head"><h2>Champions</h2></div><div class="grid grid-2">${champs}</div></div>
      <div class="hist-recs"><div class="section-head"><h2>League records</h2><span class="muted small">Regular season, ${span}</span></div>
      <div class="grid grid-awards">${extremes(seasons).join("")}</div></div></div>
      <div class="section-head"><h2>All-time managers</h2><span class="muted small">Completed seasons only · click a column to sort</span></div>
      <div id="hist-table"></div>
      <div class="section-head"><h2>Rivalries</h2><span class="muted small">Head-to-head, every season including this one</span></div>
      <div id="rivalry"></div>
      <div class="section-head"><h2>Player nemeses</h2><span class="muted small">NFL players who started against a manager, every season including this one</span></div>
      <div id="nemesis"></div>`;
  } else {
    const s = seasons.find((x) => String(x.year) === String(sel));
    const c = s.champ;
    body = `${c ? `<div class="card champ champ-banner"><div class="champ-year">${trophy} ${s.year} champion</div><div class="champ-team">${who(c, 48)}</div>
        <div class="why">${esc(c.owner)} · ${rec(c)} · ${f1(c.pf)} PF${c.seed ? ` · ${ordinal(c.seed)} seed` : ""}</div>
        ${s.final && s.final.winner === c ? `<div class="why">Beat ${esc(s.final.loser.name)} ${f2(s.final.wScore)}–${f2(s.final.lScore)} in the final</div>` : ""}</div>` : ""}
      <div class="section-head"><h2>${s.year} highlights</h2><span class="muted small">Regular season</span></div>
      <div class="grid grid-awards">${extremes([s]).join("")}</div>
      <div class="section-head"><h2>${s.year} final standings</h2><span class="muted small">${s.playoffTeams ? `${s.playoffTeams} teams made the playoffs` : ""}</span></div>
      <div id="hist-table"></div>`;
  }

  el.innerHTML = `<div class="section-head"><h2>League history</h2><span class="muted small">${seasons.length} completed season${seasons.length > 1 ? "s" : ""}</span></div>
    ${refused}
    <div class="seg hist-seg ${DESK.matches ? "st-subs" : ""}" id="hist-seg"><button data-y="all" class="${sel === "all" ? "active" : ""}">All-time</button>${seasons.map((s) => `<button data-y="${s.year}" class="${String(sel) === String(s.year) ? "active" : ""}">${s.year}</button>`).join("")}</div>
    ${body}`;
  $("hist-seg").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { state.historySel = b.dataset.y; renderHistory(); }));
  if (sel === "all") { renderRivalry(seasons); renderNemesis(); }

  if (sel === "all") {
    const rows = allTimeManagers(seasons);
    const cols = [
      { key: "owner", label: "Manager", render: (m) => `<div class="team-cell">${logoImg(m.latest, 30)}<div><strong>${esc(m.owner)}</strong><div class="small muted">${esc(m.latest.name)}</div></div></div>` },
      { key: "titles", label: "Titles", num: true, sort: (m) => m.titles.length * 100 + m.runnerUps, render: (m) => (m.titles.length ? `<span class="titles" data-tip="${esc(`<b>Champion</b>${m.titles.join(", ")}`)}">${awardIcon("top", 16)} ${m.titles.length}</span>` : "0") },
      { key: "runnerUps", label: "Runner-up", num: true },
      { key: "playoffs", label: "Playoffs", num: true, title: "Playoff appearances", render: (m) => `${m.playoffs}/${m.seasons}` },
      { key: "winPct", label: "Record", num: true, render: (m) => `${m.wins}-${m.losses}${m.ties ? "-" + m.ties : ""} <span class="muted small">${pct(m.winPct)}</span>` },
      { key: "poW", label: "Playoff W-L", num: true, cls: "hide-sm", render: (m) => `${m.poW}-${m.poL}` },
      { key: "pf", label: "Total PF", num: true, render: (m) => f1(m.pf) },
      { key: "avgPf", label: "PF / season", num: true, cls: "hide-sm", render: (m) => f1(m.avgPf) },
      { key: "best", label: "Best finish", num: true, sort: (m) => (m.best == null ? null : -m.best), render: (m) => (m.best ? `${medal(m.best)} ${ordinal(m.best)}` : "–") },
      { key: "avgFinish", label: "Avg finish", num: true, cls: "hide-sm", sort: (m) => (m.avgFinish == null ? null : -m.avgFinish), render: (m) => (m.avgFinish ? f1(m.avgFinish) : "–") },
    ];
    const myOwner = String(state.base.raw.teams?.find((t) => String(t.id) === String(myTeamId()))?.primaryOwner || "");
    const draw = () => $("hist-table").replaceChildren(sortableTable(cols, rows, state.historySort, draw, { rowClass: (m) => (myOwner && m.ownerId === myOwner ? "my-row" : "") }));
    draw();
  } else {
    const s = seasons.find((x) => String(x.year) === String(sel));
    const cols = [
      { key: "finish", label: "Finish", num: true, sort: (t) => t.finish, render: (t) => (t.finish ? `${medal(t.finish)} ${ordinal(t.finish)}` : "–") },
      { key: "name", label: "Team", render: (t) => `<div class="team-cell">${logoImg(t, 30)}<div><strong>${esc(t.name)}</strong><div class="small muted">${esc(t.owner)}</div></div></div>` },
      { key: "wins", label: "Record", num: true, sort: (t) => t.wins - t.losses + t.pf / 1e5, render: rec },
      { key: "pf", label: "PF", num: true, render: (t) => f1(t.pf) },
      { key: "pa", label: "PA", num: true, cls: "hide-sm", render: (t) => f1(t.pa) },
      { key: "seed", label: "Seed", num: true, sort: (t) => t.seed, render: (t) => (t.seed ? `${t.seed}${t.madePlayoffs ? "" : ` <span class="muted small">(missed)</span>`}` : "–") },
      { key: "poW", label: "Playoff W-L", num: true, cls: "hide-sm", render: (t) => (t.madePlayoffs ? `${t.poW}-${t.poL}` : "–") },
      { key: "draftRank", label: "vs draft proj.", num: true, title: "ESPN's draft-day projected finish, and how the final finish compared", sort: (t) => (t.draftRank && t.finish ? t.draftRank - t.finish : null),
        render: (t) => (t.draftRank && t.finish ? `<span class="muted small">proj ${ordinal(t.draftRank)}</span> <span class="${clsSign(t.draftRank - t.finish)}">${signed(t.draftRank - t.finish, 0)}</span>` : "–") },
      { key: "moves", label: "Pickups", num: true, cls: "hide-sm", render: (t) => t.moves ?? "–" },
      { key: "trades", label: "Trades", num: true, cls: "hide-sm", render: (t) => t.trades ?? "–" },
    ];
    const myOwner = String(state.base.raw.teams?.find((t) => String(t.id) === String(myTeamId()))?.primaryOwner || "");
    const draw = () => $("hist-table").replaceChildren(sortableTable(cols, s.list, state.seasonSort, draw, { rowClass: (t) => (myOwner && t.ownerId === myOwner ? "my-row" : "") }));
    draw();
  }
}

// ---------- Roster ----------
// A "meaningful" upgrade is projected at least this many more points this week.
const UPGRADE_MIN_GAIN = 2;
// Available players (free agents or waivers) at the same position projected to clearly outscore `p` this week, best first.
function upgradesFor(p, fa) {
  return fa.players.filter((u) => u.posId === p.posId && (u.proj || 0) >= (p.proj || 0) + UPGRADE_MIN_GAIN).sort((a, b) => b.proj - a.proj);
}

// Roster columns: one view on phones; on computers the Matchup, Scoring and Usage views side by side.
// Roster columns on computers: every stat at once, grouped (this week | scoring | ownership | usage | value).
function erDeskCells(p) {
  const dash = `<span class="muted">–</span>`;
  const c = (val, sub = "", cls = "") => `<div class="erc ${cls}">${val}${sub ? `<small>${sub}</small>` : ""}</div>`;
  const u = usageOf(p.id), v = valueOf(p.id);
  const last = (k) => (u ? `last ${pctTxt(u.last[k])}` : "");
  return [
    c(p.played ? ptsLink(p.id, state.week.sp, f2(p.actual)) : dash, projHtml(p)),
    c(p.pprRank ? `${esc(p.pos)}${Math.round(p.pprRank)}` : dash, "", "erc-g"),
    c(p.posRank ? `${esc(p.pos)}${p.posRank}` : dash),
    c(p.seasonAvg != null ? f1(p.seasonAvg) : dash),
    c(p.seasonPts != null ? f1(p.seasonPts) : dash),
    c(p.lastPts != null ? f1(p.lastPts) : dash),
    c(p.own != null ? `${Math.round(p.own)}%` : dash, "", "erc-g"),
    c(p.start != null ? `${Math.round(p.start)}%` : dash),
    c(u ? pctTxt(u.avg?.pct ?? u.last.pct) : dash, last("pct"), "erc-g"),
    c(u && u.pos !== "QB" ? pctTxt(u.avg?.share ?? u.last.share) : dash, u && u.pos !== "QB" ? last("share") : ""),
    c(u ? pctTxt(u.avg?.rush ?? u.last.rush) : dash, last("rush")),
    c(u && u.pos !== "QB" ? `<span data-tip="${rzTip(u)}">${pctTxt(u.avg?.rz ?? u.last.rz)}</span>` : dash, u && u.pos !== "QB" ? last("rz") : ""),
    c(v != null ? fmtVal(v) : dash, "", "erc-g erc-x"),
  ].join("");
}
function erDeskHeadCells() {
  const h = (l, tip, cls = "") => `<div class="erc ${cls}" title="${tip}">${l}</div>`;
  return [h("Score", "Points this week over the projection"), h("PPR rk", "ESPN experts' average PPR rank this week, at the position", "erc-g"), h("Pos rk", "Season rank at the position"),
    h("PPG", "Fantasy points per game this season"), h("Tot", "Total fantasy points this season"), h("Last", "Last week's points"),
    h("%Rost", "Percent of leagues that roster him", "erc-g"), h("%Start", "Percent of leagues that start him"),
    h("Snap", "Season share of snaps (last game underneath)", "erc-g"), h("Tgt", "Season share of team targets"), h("Rush", "Season share of team carries"),
    h("RZ", "Season share of the team's red-zone targets and carries (inside the 20)"),
    h("Value", "FantasyCalc trade value", "erc-g erc-x")].join("");
}
// The Starters total row: this week's score and projection, and the lineup's PPG, season and last-week points,
// lined up under whichever stat columns are showing.
function erTotalCells(list) {
  const dash = `<span class="muted">–</span>`;
  const c = (val = "", sub = "", cls = "") => `<div class="erc ${cls}">${val}${sub ? `<small>${sub}</small>` : ""}</div>`;
  const tot = (k) => (list.some((p) => p[k] != null) ? f1(sum(list, (p) => p[k] || 0)) : dash);
  const score = c(list.some((p) => p.played) ? f2(sum(list, (p) => p.actual || 0)) : dash, f1(sum(list, (p) => p.proj || 0)));
  if (DESK.matches) {
    const cells = Array.from({ length: 13 }, () => null), cls = ["", "erc-g", "", "", "", "", "erc-g", "", "erc-g", "", "", "", "erc-g erc-x"];
    cells[0] = score; cells[3] = c(tot("seasonAvg")); cells[4] = c(tot("seasonPts")); cells[5] = c(tot("lastPts"));
    return cells.map((x, i) => x || c("", "", cls[i])).join("");
  }
  const v = erView(), cells = Array.from({ length: erHeads(v).length }, () => c());
  if (v === "matchup") cells[0] = score;
  else if (v === "scoring") { cells[1] = c(tot("seasonAvg")); cells[2] = c(tot("seasonPts")); cells[3] = c(tot("lastPts")); cells[4] = c(f1(sum(list, (p) => p.proj || 0))); }
  return cells.join("");
}
const erColsAll = (p) => (DESK.matches ? erDeskCells(p) : erCols(p).join(""));
const erHeadsAll = () => (DESK.matches ? erDeskHeadCells() : erHeads().join(""));
// Roster rail (computers): this week's matchup at a glance and the latest news for the team on screen.
function rosterRail(sel, side) {
  const w = state.week, m = w.matchups.find((x) => [x.home?.teamId, x.away?.teamId].map(String).includes(String(sel)));
  let mu = "";
  if (m?.away) {
    const st = w.status, val = (sd) => (st === "upcoming" ? f1(sd.proj) : f2(sd.score));
    const tds = (sd) => sum(sd.starters, (p) => p.tds || 0);
    const line = (sd) => `<div class="rr-team ${String(sd.teamId) === String(sel) ? "me" : ""}">${logoImg(team(sd.teamId), 28)}<span class="rr-name">${esc(team(sd.teamId).name)}</span><strong>${val(sd)}</strong></div>`;
    mu = `<div class="card rr-card"><div class="rr-head">Week ${w.week} matchup ${statusBadge(st)}</div><div class="rr-vs">${line(m.home)}${line(m.away)}</div>
      <div class="rr-wp"><span>${pct(m.wp)}</span><span class="mt-wp"><i style="width:${m.wp * 100}%"></i></span><span>${pct(1 - m.wp)}</span></div>
      <div class="rr-sub muted small">${tds(m.home)} TD – ${tds(m.away)} TD</div>
      <button type="button" class="pg-go" data-rr-mu="${m.id}">Open the matchup ›</button></div>`;
  }
  let news = "";
  if (side) {
    const d = ensureNews(side.players.map((p) => p.id), () => { if (state.tab === "roster") render(); });
    const items = !d ? null : side.players.flatMap((p) => (d.players[p.id] || []).map((n) => ({ p, n })))
      .filter(({ n }) => Date.now() - Date.parse(n.published) < 7 * 864e5).sort((a, b) => Date.parse(b.n.published) - Date.parse(a.n.published));
    news = `<div class="card rr-card rr-news-card"><div class="rr-head">${ic("news")} News <span class="muted small">last 7 days</span></div>
      ${!items ? `<div class="loading small"><span class="spinner"></span> Loading news…</div>` : items.length ? `<div class="rr-news">${items.slice(0, 6).map(({ p, n }) => newsItem(n, `<span class="news-who">${plinkNm(p)}</span>`)).join("")}</div>${items.length > 6 ? `<button type="button" class="link-btn" data-chip="news">All news (${items.length}) ›</button>` : ""}` : `<p class="muted small">No player updates this week.</p>`}</div>`;
  }
  return mu + news;
}

// ---------- A team's roster as a popup (from the League tab) ----------
// The same rows as the Roster tab, read only (plus + / ⇄ buttons when you're signed in as owner).
function openTeamRoster(teamId) {
  const w = state.week, t = team(teamId), side = w.sides.find((x) => String(x.teamId) === String(teamId));
  const row = (p) => `<div class="er-row ${gsState(p)}"><div class="er-l"><span class="sp ro">${p.slotId === BENCH ? "BE" : esc(SLOT[p.slotId] || p.slot)}</span>${headshot(p, 36)}<div class="er-info">
      <div class="er-name">${plink(p.id, shortName(p.name))} ${p.posId === 16 ? "" : proIc(p.proId)}<span class="er-pos">${esc(p.pos)}</span>${injBadge(p)} ${moveBtns(p)}</div>
      <div class="er-game">${erGameLine(p)}</div><div class="er-stats" ${p.short ? `title="${esc(p.line)}"` : ""}>${p.short ? esc(p.short) : "&nbsp;"}</div></div></div>
    <div class="er-r rs">${erCols(rosteredRow(p)).join("")}</div></div>`;
  const section = (title, list) => (list.length ? `<div class="er-sec"><div class="er-row er-hd"><div class="er-l">${title}</div><div class="er-r rs">${erHeads().join("")}</div></div>${list.map(row).join("")}</div>` : "");
  const body = !side ? `<p class="muted">No lineup for week ${w.week}.</p>`
    : section("Starters", side.starters) + section("Bench", side.bench.filter((p) => p.slotId !== IR)) + section("IR", side.bench.filter((p) => p.slotId === IR));
  showModal(`<div class="pm-head">${logoImg(t, 44)}<div><h2 id="pl-modal-title">${esc(t.name)}</h2><div class="muted small">${esc(t.owner)} · ${recordStr(t)}${side ? ` · week ${w.week}: ${w.status === "upcoming" ? `proj ${f1(side.proj)}` : f2(side.score)}` : ""}</div></div></div>
    <div class="card er-table tr-pop ev-${erView()}">${body}</div>
    <button type="button" class="pg-go" id="tr-go">Open on the Roster tab ›</button>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full");
  // The stat columns of every row scroll together.
  const strips = [...$("pl-modal-body").querySelectorAll(".rs")];
  let syncing = false;
  for (const stp of strips) stp.addEventListener("scroll", () => {
    if (syncing) return;
    syncing = true;
    for (const o of strips) if (o !== stp) o.scrollLeft = stp.scrollLeft;
    requestAnimationFrame(() => { syncing = false; });
  }, { passive: true });
  $("tr-go").addEventListener("click", () => { document.querySelector("#pl-modal .modal-close").click(); state.rosterTeam = String(teamId); switchTab("roster"); });
}
// Team names on the League tab open that team's roster.
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-tpop]");
  if (!c || e.target.closest("button, a") || !e.target.closest("#view-season, #view-managers, #view-transactions, #view-trade, #view-history")) return;
  openTeamRoster(c.dataset.tpop);
});

// ---------- Roster tab (laid out like the ESPN app) ----------
// Header card with quick chips, Quick Lineup and a Views menu, then Starters / Bench / IR. Each row is
// a slot pill, photo and three lines of info on the left, and the chosen view's columns on the right;
// the columns scroll sideways together. On your own team the slot pills are how you move players.
const ER_VIEWS = [["matchup", "Matchup stats"], ["scoring", "Scoring"], ["research", "Research"], ["usage", "Usage"], ["schedule", "Schedule"], ["rankings", "PPR rankings"]];
const erView = () => (ER_VIEWS.some(([k]) => k === state.erView) ? state.erView : (state.erView = store.get("ffb.erview") || "matchup"));
const irOK = (p) => /INJURY_RESERVE|OUT|SUSPENSION/.test(p.injury || "");
// Can a and b trade lineup spots? (IR only takes players listed out or on IR.)
function canMove(a, b) {
  if (String(a.id) === String(b.id) || a.locked || b.locked || a.slotId === b.slotId) return false;
  const fits = (p, slot) => slot === BENCH || (slot === IR ? irOK(p) : p.eligible.includes(slot));
  return fits(a, b.slotId) && fits(b, a.slotId);
}
const rosterSize = () => sum(Object.entries(state.base.slotCounts).filter(([k]) => Number(k) !== IR), ([, n]) => n);
// Difficulty colors for an opponent rank (1st = toughest).
const rkCls = (r) => (!r ? "" : r <= 10 ? "tough" : r >= 23 ? "easy" : "");
// Computers show these views side by side instead of one at a time.
const ER_DESK = ["matchup", "scoring", "usage"];
function erCols(p, v = erView()) {
  const dash = `<span class="muted">–</span>`;
  const c = (val, sub = "") => `<div class="erc">${val}${sub ? `<small>${sub}</small>` : ""}</div>`;
  if (v === "scoring") return [c(p.posRank ? `${esc(p.pos)}${p.posRank}` : dash), c(p.seasonAvg != null ? f1(p.seasonAvg) : dash), c(p.seasonPts != null ? f1(p.seasonPts) : dash), c(p.lastPts != null ? f1(p.lastPts) : dash), c(f1(p.proj))];
  if (v === "research") {
    const r = p.opp?.rank;
    return [c(r ? `<span class="rk ${rkCls(r)}">${ordinal(r)}</span>` : dash), c(p.own != null ? f1(p.own) : dash), c(p.start != null ? f1(p.start) : dash),
      c(p.ownChg != null ? `<span class="${p.ownChg > 0 ? "pos" : p.ownChg < 0 ? "neg" : ""}">${p.ownChg > 0 ? "+" : ""}${f1(p.ownChg)}</span>` : dash)];
  }
  if (v === "usage") {
    const u = usageOf(p.id);
    const avg = (k) => pctTxt(u.avg?.[k] ?? u.last[k]), last = (k) => `last ${pctTxt(u.last[k])}`;
    return [c(u ? avg("pct") : dash, u ? last("pct") : ""), c(u && u.pos !== "QB" ? avg("share") : dash, u && u.pos !== "QB" ? last("share") : ""), c(u ? avg("rush") : dash, u ? last("rush") : ""),
      c(u && u.pos !== "QB" ? avg("rz") : dash, u && u.pos !== "QB" ? last("rz") : "")];
  }
  if (v === "schedule") {
    const nfl = state.week?.nfl, sched = nfl?.sched?.[p.proId], out = [c(nfl?.byes?.[p.proId] || dash)];
    for (let wk = state.week.week; wk <= state.base.weeks; wk++) {
      const g = sched?.[state.base.scoringPeriodFor(wk)];
      if (!g) { out.push(c(sched ? `<span class="muted">BYE</span>` : dash)); continue; }
      const r = nfl.oprk?.[p.posId]?.[g[0]]?.[0];
      out.push(c(`<span class="rk ${rkCls(r)}" title="${r ? `${ordinal(r)} vs ${esc(p.pos)}s` : ""}">${g[1] ? "" : "@"}${esc(PRO[g[0]] || "")}</span>`, r ? ordinal(r) : ""));
    }
    return out;
  }
  if (v === "rankings") {
    const ex = p.expertRanks || [];
    return [c(p.pprRank ? `${esc(p.pos)}${Math.round(p.pprRank)}` : dash), c(ex.length ? `${Math.min(...ex)}–${Math.max(...ex)}` : dash, ex.length ? `${ex.length} experts` : ""),
      c(valueOf(p.id) ? fmtVal(valueOf(p.id)) : dash)];
  }
  // Matchup stats: points (or a dash) over the projection.
  return [c(p.played ? ptsLink(p.id, state.week.sp, f2(p.actual)) : dash, projHtml(p))];
}
function erHeads(v = erView()) {
  const h = (l, tip = "") => `<div class="erc" ${tip ? `title="${tip}"` : ""}>${l}</div>`;
  if (v === "scoring") return [h("Pos rk", "Season rank at the position"), h("Avg", "Points per game this season"), h("Pts", "Season points"), h("Last", "Last week"), h("Proj", "This week's projection")];
  if (v === "research") return [h("Opp rk", "Opponent's rank vs. the position (1st = toughest)"), h("%Rost"), h("%Start"), h("+/-", "Change in % rostered")];
  if (v === "usage") return [h("Snap", "Season average share of snaps, last game underneath"), h("Tgt", "Season share of team targets, last game underneath"), h("Rush", "Season share of team carries, last game underneath"), h("RZ", "Season share of the team's red-zone targets and carries (inside the 20), last game underneath")];
  if (v === "schedule") return [h("Bye"), ...Array.from({ length: state.base.weeks - state.week.week + 1 }, (_, i) => h(`Wk ${state.week.week + i}`))];
  if (v === "rankings") return [h("Avg", "ESPN experts' average PPR rank this week"), h("Range", "Best to worst expert rank"), h("Value", "FantasyCalc trade value")];
  return [h("Score", "Points this week over the projection")];
}
// "Sun 12:00 PM @ATL (19th)", or the live clock / final score, plus a small weather icon.
function erGameLine(p) {
  const g = gameStatusOf(p), r = p.opp?.rank, wx = ""; // weather left out to save room
  const opp = (abbr, home) => `<span class="rk ${rkCls(r)}">${home ? "" : "@"}${esc(abbr)}${r ? ` (${ordinal(r)})` : ""}</span>`;
  const kick = (d) => new Date(d).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
  if (g?.oppAbbr) {
    const when = g.state === "pre" ? kick(g.date) : g.state === "in" ? `<span class="mx-clock">${esc((g.detail || "").replace(" - ", " "))}</span> ${g.score ?? ""}-${g.oppScore ?? ""}` : `Final ${g.score ?? ""}-${g.oppScore ?? ""}`;
    return `${when} ${opp(g.oppAbbr, g.home)}${wx ? ` ${wx}` : ""}`;
  }
  if (p.opp?.bye) return `<span class="bye-tag">BYE</span>`;
  return p.opp?.team ? `${p.opp.date ? kick(p.opp.date) : ""} ${opp(p.opp.team, p.opp.home)}${wx ? ` ${wx}` : ""}` : "";
}

// Roster chips: each opens its own popup.
// "My team": anyone can say which team is theirs (saved on this device), so Live, Matchup and the rest open on it.
// Signed-in owners get theirs automatically.
function openPickTeam() {
  const mine = myTeamId(), owner = ownerTeam();
  const head = `<div class="pm-head"><div><h2 id="pl-modal-title">${ic("user")} My team</h2><div class="muted small">${owner ? "You're signed in, so your team is set automatically." : "Pick your team and Live, Matchup and the Roster open on it. Saved on this device."}</div></div></div>`;
  if (owner) return showModal(`${head}<div class="mt-list"><div class="mt-pick on">${logoImg(team(owner), 30)}<span class="mt-main"><strong>${esc(team(owner).name)}</strong><span class="muted small">${esc(team(owner).owner)} · ${recordStr(team(owner))}</span></span><span class="pos">✓</span></div></div>`);
  const ids = Object.keys(state.base.teams).sort((a, b) => team(a).name.localeCompare(team(b).name));
  showModal(`${head}<div class="mt-list">${ids.map((id) => `<button type="button" class="mt-pick ${String(id) === String(mine) ? "on" : ""}" data-mypick="${esc(id)}">${logoImg(team(id), 30)}<span class="mt-main"><strong>${esc(team(id).name)}</strong><span class="muted small">${esc(team(id).owner)} · ${recordStr(team(id))}</span></span>${String(id) === String(mine) ? `<span class="pos">✓</span>` : ""}</button>`).join("")}</div>`);
}
function chooseMyTeam(id) {
  setMyTeam(id);
  Object.assign(state, { rosterTeam: String(id), openMatchup: null, winWin: null, preDrawn: {} });
  document.querySelector("#pl-modal .modal-close")?.click();
  updateEspnLink();
  render();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mypick]");
  if (b) { chooseMyTeam(b.dataset.mypick); return; }
  if (e.target.closest("[data-pickteam]")) openPickTeam();
});
// ---------- Postseason look ----------
// Once every regular-season game has a result (or with ?playoffs=1 in the address, to preview it), the site
// switches to a navy and gold "postseason" look: header, active tabs, the bracket button, seed badges next to
// playoff teams, eliminated teams muted, consolation games labeled, and confetti for the champion.
const poPreview = params.get("playoffs") === "1";
const poMode = () => poPreview || (!!state.base && regSeasonDone());
function applyPoMode() {
  const on = poMode();
  document.documentElement.classList.toggle("po-mode", on);
  // The strip above the page (phone status bar, browser bar) takes the page's theme color: navy in the postseason.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? "#0b1a36" : "#c8102e");
  try { localStorage.setItem("ffb.po", on ? "1" : "0"); } catch {}
  const tag = $("po-tag");
  if (on && !tag) $("week-nav")?.insertAdjacentHTML("afterbegin", `<span class="po-tag" id="po-tag" title="Postseason">${ic("trophy")}<span>Playoffs</span></span>`);
  if (!on && tag) tag.remove();
}
// The bracket for this render (worked out once, not once per team).
function poBracket() {
  if (state.poBFor !== state.odds || state.poBBase !== state.base) { state.poB = playoffBracket(); state.poBFor = state.odds; state.poBBase = state.base; }
  return state.poB;
}
// "#2" next to a playoff team's name in the postseason look.
function poSeed(id) {
  if (!poMode()) return "";
  const B = poBracket(), s = B?.seedOf?.[String(id)];
  return s && s <= B.spots ? `<span class="po-seed" title="Playoff seed">#${s}</span>` : "";
}
const poOut = (id) => { if (!poMode()) return false; const B = poBracket(), s = B?.seedOf?.[String(id)]; return !!s && s > B.spots; };
// A burst of confetti (gold, navy, white) over the champion's card.
const confetti = () => `<span class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--r:${(i * 53) % 360}deg;--c:${["#d4a72c", "#f3cf63", "#16305e", "#ffffff"][i % 4]}"></i>`).join("")}</span>`;
// Every regular-season game has a result.
const regSeasonDone = () => { const b = state.base; const reg = b.schedule.filter((m) => m.matchupPeriodId <= b.regWeeks && m.away); return reg.length > 0 && reg.every((m) => m.winner && m.winner !== "UNDECIDED"); };
// The roster's bracket button: the bracket, and every team's seeding odds. While this week's games are on it
// redraws with each live refresh, so the seeds and odds move as the scores do.
function bracketModalHtml() {
  const B = playoffBracket();
  if (!B) return `<div class="pm-head"><h2 id="pl-modal-title">Playoff Bracket</h2></div><p class="muted">This league's playoff settings aren't available.</p>`;
  const done = regSeasonDone(), P = bracketParts(B), odds = done ? null : playoffOdds();
  const live = state.weekCache?.[state.base.current]?.status === "live";
  const rows = odds ? Object.keys(state.base.teams).sort((x, y) => odds.teams[x].seed - odds.teams[y].seed).map((id) => {
    const o = odds.teams[id], t = team(id);
    return `<tr class="${myRow(id)}"><td><div class="team-cell" data-tpop="${id}">${logoImg(t, 22)}<strong>${esc(t.name)}</strong></div></td><td class="num">${recordStr(t)}</td><td class="num">${f1(o.seed)}</td><td class="num">${oddsCell(o.playoffs)}</td>${odds.byes ? `<td class="num">${oddsCell(o.bye)}</td>` : ""}</tr>`;
  }).join("") : "";
  return `<div class="pm-head bk-modal-head"><h2 id="pl-modal-title">${ic("trophy")} ${done ? "Playoff Bracket" : "Estimated Playoff Bracket"}</h2>
      <div class="muted small">${done ? "Seeds are set. Later rounds show each game's favorite until they're played." : `Seeds by projected finish${live ? ` · <span class="badge live">LIVE</span> moving with this week's scores` : ""}`}</div></div>
    ${P.champ}${P.bubble}
    ${odds ? `<h3 class="pm-sub">Seeding odds</h3><div class="table-wrap"><table class="data bk-odds"><thead><tr><th>Team</th><th class="num">Record</th><th class="num" title="Average seed across the simulations">Avg seed</th><th class="num">Playoffs</th>${odds.byes ? `<th class="num">Bye</th>` : ""}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="muted small">From 5,000 simulations of the rest of the regular season${live ? ", with this week's games played out from the live scores" : ""}.</p>` : ""}
    <button type="button" class="linkish bk-full" data-gotab="playoffs">Consolation games and final standings on League › Playoffs ›</button>`;
}
function openBracket() {
  showModal(bracketModalHtml());
  state.bracketOpen = true;
  const card = $("pl-modal").querySelector(".modal-card");
  card.classList.add("pm-full");
  wireBracketModal();
}
function wireBracketModal() {
  $("pl-modal-body").querySelector("[data-gotab]")?.addEventListener("click", () => { document.querySelector("#pl-modal .modal-close").click(); state.tab = "playoffs"; switchTab("playoffs"); });
}
// Keep an open bracket current: redraw it (keeping its scroll) when the week's scores refresh.
function refreshBracketModal() {
  if (!state.bracketOpen || $("pl-modal").hidden) return;
  const card = $("pl-modal").querySelector(".modal-card"), y = card.scrollTop;
  const wrap = $("pl-modal-body").querySelector(".bk-wrap"), x = wrap?.scrollLeft || 0;
  $("pl-modal-body").innerHTML = bracketModalHtml();
  card.scrollTop = y;
  const w2 = $("pl-modal-body").querySelector(".bk-wrap"); if (w2) w2.scrollLeft = x;
  wireBracketModal();
}
function chipPopup(kind, teamId, side) {
  const t = team(teamId);
  const head = (icon, title, sub = "") => `<div class="pm-head">${logoImg(t, 40)}<div><h2 id="pl-modal-title">${icon} ${title}</h2><div class="muted small">${esc(t.name)}${sub ? ` · ${sub}` : ""}</div></div></div>`;
  const reopen = () => { if (!$("pl-modal").hidden && state.chipOpen === kind) chipPopup(kind, teamId, side); };
  state.chipOpen = kind;
  if (kind === "myteam") return openPickTeam();
  if (kind === "news") {
    const d = side ? ensureNews(side.players.map((p) => p.id), reopen) : null;
    if (!d) return showModal(`${head(ic("news"), "News")}<div class="loading small"><span class="spinner"></span> Loading news…</div>`);
    const items = side.players.flatMap((p) => (d.players[p.id] || []).map((n) => ({ p, n, isNew: unreadNews(String(p.id), d.players[p.id]).includes(n) })))
      .filter(({ n }) => Date.now() - Date.parse(n.published) < 7 * 864e5)
      .sort((a, b) => Date.parse(b.n.published) - Date.parse(a.n.published));
    showModal(`${head(ic("news"), "News", "last 7 days")}${items.length ? `<div class="news chip-news">${items.map(({ p, n, isNew }) => newsItem(n, `${isNew ? `<span class="badge live news-new">NEW</span>` : ""}<span class="news-who">${plinkNm(p)}${injBadge(p)}</span>`)).join("")}</div>${newsCredit()}` : `<p class="muted">No player updates in the last week.</p>`}`);
    for (const p of side.players) markNewsRead(String(p.id), d.players[p.id]); // the red icons clear when you close this
    return;
  }
  if (kind === "claims" || kind === "trades") {
    const P = ensurePending();
    const list = (P?.pending || []).filter((x) => (kind === "trades") === /TRADE/.test(x.type));
    const next = nextWaiverRun(), deadline = state.base.raw.settings?.tradeSettings?.deadlineDate;
    const sub = kind === "claims" ? (next ? `next waiver run ${fmtWhen(next)}` : "") : (deadline ? `trade deadline ${fmtWhen(deadline)}` : "");
    const body = !P ? `<div class="loading small"><span class="spinner"></span> Loading from ESPN…</div>`
      : list.length ? `<div class="pd-pop" data-pdk="${kind}">${sortPending(list).map((x) => pendingRow(x, (P.teams || [Number(teamId)]).map(Number))).join("")}${kind === "claims" ? claimHint(list) : ""}</div>`
      : `<p class="muted">${kind === "claims" ? "No pending waiver claims." : "No pending trade offers."}</p>`;
    showModal(`${head(ic(kind === "claims" ? "clipboard-list" : "arrows-exchange"), kind === "claims" ? "Claims" : "Trades", sub)}${body}
      ${kind === "trades" ? `<button type="button" class="pg-go" id="chip-ta">Build a trade in the Trade Analyzer ›</button>` : ""}`);
    $("chip-ta")?.addEventListener("click", () => { document.querySelector("#pl-modal .modal-close").click(); switchTab("trade"); });
    if (!P) setTimeout(reopen, 1500);
    return;
  }
  if (kind === "deadline") {
    const ts = state.base.raw.settings?.tradeSettings || {}, dl = ts.deadlineDate;
    const days = dl ? Math.ceil((dl - Date.now()) / 864e5) : null;
    return showModal(`${head(ic("calendar"), "Trade deadline")}
      <div class="chip-big">${dl ? fmtWhen(dl) : "No deadline set"}</div>
      ${days != null ? `<p class="muted">${days > 0 ? `${days} day${days === 1 ? "" : "s"} left to make trades.` : "The trade deadline has passed."}</p>` : ""}
      <ul class="chip-facts">${ts.revisionHours ? `<li>Accepted trades wait <strong>${ts.revisionHours} hours</strong> for league review before they go through.</li>` : ""}
        ${ts.vetoVotesRequired ? `<li><strong>${ts.vetoVotesRequired}</strong> veto votes cancel a trade.</li>` : ""}</ul>`);
  }
  if (kind === "waivers") {
    const teams = (state.base.raw.teams || []).filter((x) => x.waiverRank).sort((a, b) => a.waiverRank - b.waiverRank);
    const next = nextWaiverRun(), days = waiverDays();
    return showModal(`${head(ic("list-numbers"), "Waivers", waiverPlace(teamId) ? `${waiverPlace(teamId)}` : "")}
      <p class="muted small">${next ? `Next run ${fmtWhen(next)}` : "Waivers run overnight"}${days ? ` · runs ${days}` : ""}</p>
      <ol class="chip-order">${teams.map((x) => `<li class="${String(x.id) === String(teamId) ? "me" : ""}"><span class="wv-rk">${x.waiverRank}</span>${logoImg(team(x.id), 20)}<span>${esc(team(x.id).name)}</span></li>`).join("")}</ol>`);
  }
  if (kind === "awards") {
    const tally = ensureAwardTally(reopen);
    if (!tally) return showModal(`${head(ic("trophy"), "Awards")}<div class="loading small"><span class="spinner"></span> Counting weekly awards…</div>`);
    const mine = tally[teamId] || {};
    const won = AWARD_ORDER.filter((k) => mine[k]?.length);
    const total = sum(won, (k) => mine[k].length);
    const rank = 1 + Object.values(state.base.teams).filter((o) => o.seed < t.seed).length;
    const pfRank = 1 + Object.values(state.base.teams).filter((o) => o.pf > t.pf).length;
    return showModal(`${head(ic("trophy"), "Awards", `${total} weekly award${total === 1 ? "" : "s"} this season`)}
      <div class="pm-sheet"><div><span>Standing</span><strong>${ordinal(rank)}</strong></div><div><span>Record</span><strong>${recordStr(t)}</strong></div><div><span>Points for</span><strong>${f1(t.pf)}</strong><small>${ordinal(pfRank)}</small></div><div><span>Awards</span><strong>${total}</strong></div></div>
      ${won.length ? `<div class="chip-awards">${won.map((k) => `<div class="chip-award">${awardIcon(k, 26)}<div><strong>${AWARD_NAMES[k]}</strong><span class="muted small">Week${mine[k].length > 1 ? "s" : ""} ${mine[k].join(", ")}</span></div><b>×${mine[k].length}</b></div>`).join("")}</div>`
        : `<p class="muted">No weekly awards yet this season.</p>`}
      <p class="small muted">Weekly awards from the Standings tab, regular season.</p>`);
  }
}

function renderRoster() {
  ensureValues(); // trade values fill in when they arrive
  ensureWeather(); // game-day forecasts fill in when they arrive
  ensureUsage(); // snap counts and targets fill in when they arrive
  ensureGameStatus(); // game lines and live highlighting
  const w = state.week, el = $("view-roster");
  const ids = Object.keys(state.base.teams).sort((a, b) => team(a).name.localeCompare(team(b).name));
  const key = `ffb.rosterteam.${state.leagueId || "default"}`;
  let sel = state.rosterTeam || ownerTeam() || store.get(key) || myTeamId();
  if (!state.base.teams[sel]) sel = ids[0];
  state.rosterTeam = sel;
  const t = team(sel);
  const side = w.sides.find((x) => String(x.teamId) === String(sel));
  const standing = 1 + Object.values(state.base.teams).filter((o) => o.seed < t.seed).length;
  const fa = faData();
  const own = ensureOwner();
  const myTeam = !!own?.signedIn && own.teams?.map(String).includes(String(sel));
  // Commissioner mode: signed in as the site owner, on someone else's team, lineup changes go to ESPN as the
  // League Manager (with a confirmation). Pickups, claims and trades stay with each team's own manager.
  const lm = !myTeam && !!own?.signedIn && own.kind === "owner" && !state.demo;
  const canEdit = (myTeam || lm) && w.week >= state.base.current; // later weeks too: set them ahead of time
  const ed = !canEdit ? null : state.lineupEdit?.teamId === String(sel) ? state.lineupEdit : (state.lineupEdit = { teamId: String(sel), pick: null });
  // What's picked: a player (his id), or an empty starting spot ("slot:23") to fill from the bench.
  const pickedSlot = typeof ed?.pick === "string" && ed.pick.startsWith("slot:") ? Number(ed.pick.slice(5)) : null;
  const picked = ed?.pick && pickedSlot == null ? side?.players.find((x) => String(x.id) === String(ed.pick)) : null;
  // A bench player who can fill the picked empty spot.
  const fillsSlot = (p) => pickedSlot != null && !p.locked && p.slotId === BENCH && (p.eligible || []).includes(pickedSlot);
  const rn = side ? ensureNews(side.players.map((p) => p.id), () => { if (state.tab === "roster") render(); }) : null;
  const unread = (p) => !!rn && unreadNews(String(p.id), rn.players?.[p.id]).length > 0;
  // Only used for Quick Lineup's moves and the ✓ next to Starters (the card itself isn't shown here).
  const lc = side ? lineupCheck(side, w, canEdit) : "";

  // Slot pill: the label, and on your team the way to pick a player and where he can go.
  const pill = (p) => {
    const label = p.slotId === BENCH ? "BE" : esc(SLOT[p.slotId] || p.slot);
    if (!canEdit) return `<span class="sp ro">${label}</span>`;
    if (p.locked) return `<span class="sp locked" title="Locked: his game has started">${label}</span>`;
    if (pickedSlot != null) return fillsSlot(p) ? `<button type="button" class="sp tgt" data-sp="${esc(p.id)}" title="Move ${esc(p.name)} to ${esc(SLOT[pickedSlot] || "")}">${label}</button>` : `<span class="sp dim">${label}</span>`;
    if (!picked) return `<button type="button" class="sp" data-sp="${esc(p.id)}" title="Move ${esc(p.name)}">${label}</button>`;
    if (String(picked.id) === String(p.id)) return `<button type="button" class="sp on" data-sp="${esc(p.id)}" title="Cancel">${label}</button>`;
    return canMove(picked, p) ? `<button type="button" class="sp tgt" data-sp="${esc(p.id)}" title="Swap with ${esc(picked.name)}">${label}</button>` : `<span class="sp dim">${label}</span>`;
  };
  const row = (p) => {
    const n = fa && !fa.error ? upgradesFor(p, fa).length : 0;
    const upg = n ? ` <button type="button" class="upg-btn er-upg" data-pid="${esc(p.id)}" title="${n} available ${esc(p.pos)}${n > 1 ? "s" : ""} projected at least ${UPGRADE_MIN_GAIN} points higher">▲${n >= 10 ? "10+" : n}</button>` : "";
    const trade = actTeam() && String(sel) !== actTeam() ? ` ${moveBtns(p)}` : "";
    return `<div class="er-row ${gsState(p)} ${picked && String(picked.id) === String(p.id) ? "picked" : ""}">
      <div class="er-l">${pill(p)}${headshot(p, 40)}<div class="er-info">
        <div class="er-name">${plink(p.id, shortName(p.name))} ${p.posId === 16 ? "" : proIc(p.proId)}<span class="er-pos">${esc(p.pos)}</span>${injBadge(p)}${unread(p) ? newsDot(p) : ""}${trade}</div>
        <div class="er-sub ${upg ? "has-upg" : ""}"><span class="er-own">${p.own != null ? `${Math.round(p.own)}% Rost` : ""}${p.start != null ? ` <span class="er-bar">|</span> ${Math.round(p.start)}% Start` : ""}</span>${upg}</div>
        <div class="er-game">${erGameLine(p)}</div>
        <div class="er-stats" ${p.short ? `title="${esc(p.line)}"` : ""}>${p.short ? esc(p.short) : "&nbsp;"}</div>
      </div></div>
      <div class="er-r rs">${erColsAll(rosteredRow(p))}</div></div>`;
  };
  // Empty spots you can move a picked player into: the bench, or an open IR slot.
  const irCount = side ? side.players.filter((p) => p.slotId === IR).length : 0, irSlots = state.base.slotCounts[IR] || 0;
  const toBench = picked && picked.slotId !== BENCH && !picked.locked;
  const toIR = picked && picked.slotId !== IR && irOK(picked) && irCount < irSlots;
  const emptyRow = (slot, label) => `<div class="er-row empty"><div class="er-l"><button type="button" class="sp tgt" data-empty="${slot}">${slot === IR ? "IR" : "BE"}</button><div class="er-info"><div class="er-name muted">${label}</div></div></div><div class="er-r rs"></div></div>`;
  // An open starting spot (FLEX, say): its pill, and while a player is picked who can play there, a target to
  // move him into it.
  const openSlot = (slot) => {
    const label = esc(SLOT[slot] || "");
    const fits = canEdit && picked && !picked.locked && picked.slotId !== slot && (picked.eligible || []).includes(slot);
    const pillHtml = fits ? `<button type="button" class="sp tgt" data-empty="${slot}" title="Move ${esc(picked.name)} to ${label}">${label}</button>`
      : canEdit && pickedSlot === slot ? `<button type="button" class="sp on" data-pickslot="${slot}" title="Cancel">${label}</button>`
      : canEdit && !picked && pickedSlot == null ? `<button type="button" class="sp" data-pickslot="${slot}" title="Fill ${label} from the bench">${label}</button>`
      : `<span class="sp ${picked || pickedSlot != null ? "dim" : "ro"}">${label}</span>`;
    const note = "Empty";
    return `<div class="er-row empty open-slot ${pickedSlot === slot ? "picked" : ""}"><div class="er-l">${pillHtml}<div class="hs hs-fb er-empty-hs" aria-hidden="true"></div><div class="er-info"><div class="er-name muted">${note}</div></div></div><div class="er-r rs"></div></div>`;
  };
  // Starters in lineup order, every starting spot the league has, open ones included.
  const starterRows = (starters) => {
    const sc = state.base.slotCounts || {};
    const ids = [...new Set([...SLOT_DISPLAY, ...Object.keys(sc).map(Number)])].filter((id) => id !== BENCH && id !== IR && (sc[id] || 0) > 0);
    const out = [];
    for (const id of ids) {
      const here = starters.filter((x) => x.slotId === id);
      out.push(...here.map(row));
      for (let i = here.length; i < sc[id]; i++) out.push(openSlot(id));
    }
    // Anyone in a slot the settings don't list (shouldn't happen) still shows.
    out.push(...starters.filter((x) => !ids.includes(x.slotId)).map(row));
    return out.join("");
  };
  const section = (title, list, extra = "") => (list.length || extra) ? `<div class="er-sec">
      <div class="er-row er-hd"><div class="er-l">${title}</div><div class="er-r rs">${erHeadsAll()}</div></div>
      ${list.map(row).join("")}${extra}</div>` : "";

  let table = `<p class="muted">${esc(t.name)} has no lineup for week ${w.week}.</p>`;
  if (side) {
    const bench = side.bench.filter((p) => p.slotId !== IR), ir = side.bench.filter((p) => p.slotId === IR);
    const tick = lc === LINEUP_OK ? ` <span class="lc-tick" title="Lineup is optimal by ESPN's week ${w.week} projections">✓</span>` : "";
    table = `<div class="er-sec">
      <div class="er-row er-hd"><div class="er-l">${canEdit ? "Edit starters" : "Starters"}${tick}</div><div class="er-r rs">${erHeadsAll()}</div></div>
      ${starterRows(side.starters)}${side.starters.length ? `<div class="er-row er-total"><div class="er-l"><strong>Starters total</strong></div><div class="er-r rs">${erTotalCells(side.starters)}</div></div>` : ""}</div>`
      + section(canEdit ? "Edit bench" : "Bench", bench, toBench ? emptyRow(BENCH, picked.slotId === IR && side.players.filter((p) => p.slotId !== IR).length >= rosterSize() ? "Move to bench (needs a drop)" : "Move to bench") : "")
      + section("IR", ir, toIR ? emptyRow(IR, "Move to IR") : "");
  }

  // Header card, ESPN style, with quick chips underneath.
  const st = w.status;
  const isMine = String(myTeamId()) === String(sel);
  const P = canEdit ? ensurePending() : null;
  const claims = (P?.pending || []).filter((x) => !/TRADE/.test(x.type)).length, offers = (P?.pending || []).filter((x) => /TRADE/.test(x.type)).length;
  const anyNews = side && side.players.some(unread);
  const deadline = state.base.raw.settings?.tradeSettings?.deadlineDate;
  const chip = (k, icon, label, sub) => `<button type="button" class="er-chip" data-chip="${k}"><span class="er-chip-t">${icon} ${label}</span><span class="er-chip-s">${sub}</span></button>`;
  const tally = state.awardTally && state.awardTally !== "loading" ? state.awardTally[sel] : null;
  const nAwards = tally ? sum(Object.values(tally), (wks) => wks.length) : null;
  const chips = [
    (() => {
      // Estimated Playoff Bracket until the regular season is over, then the Playoff Bracket.
      const done = regSeasonDone(), odds = done ? null : playoffOdds(), o = odds?.teams?.[sel];
      const B = done ? playoffBracket() : null, sd = B?.seedOf?.[String(sel)];
      // Short label (the popup has the full "Estimated Playoff Bracket" / "Playoff Bracket" title).
      const sub = done ? (sd && sd <= (B.spots || 0) ? `${ordinal(sd)} seed` : "Out") : o ? `Est. · ${oddsPct(o.playoffs)} in` : "Estimated";
      return chip("bracket", ic("trophy"), "Bracket", sub);
    })(),
    chip("news", ic("news"), "News", anyNews ? `<i class="er-dot"></i> New` : "Latest"),
    waiverPlace(sel) ? chip("waivers", ic("list-numbers"), "Waivers", waiverPlace(sel)) : "",
    canEdit && !lm ? chip("claims", ic("clipboard-list"), "Claims", P ? `${claims} pending` : "…") : "",
    canEdit && !lm ? chip("trades", ic("arrows-exchange"), "Trades", P ? `${offers} offer${offers === 1 ? "" : "s"}` : "…") : "",
    deadline ? chip("deadline", ic("calendar"), "Trade deadline", new Date(deadline).toLocaleString(undefined, { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })) : "",
    chip("awards", ic("trophy"), "Awards", nAwards == null ? "View" : `${nAwards} award${nAwards === 1 ? "" : "s"}`),
  ].join("");
  const opts = ids.map((id) => `<option value="${id}" ${id === String(sel) ? "selected" : ""}>${esc(team(id).name)}</option>`).join("");
  const head = `<div class="card er-head">
      <div class="er-top">${logoImg(t, 48)}<div class="er-id">${ids.length > 1 ? `<label class="er-pick"><strong>${esc(t.name)} <span class="caret" aria-hidden="true">▾</span></strong><select id="roster-team" aria-label="Show team">${opts}</select></label>` : `<strong>${esc(t.name)}</strong>`}
          <span class="muted small">${esc(t.owner)} · ${recordStr(t)} · ${ordinal(standing)} <button type="button" class="my-star ${isMine ? "on" : ""}" id="my-star" title="${ownerTeam() ? "Your team is set by your ESPN sign-in" : isMine ? "This is your team" : "Make this my team"}">${isMine ? "★" : "☆"}</button></span></div>
        ${side ? `<div class="er-score"><strong>${st === "upcoming" ? "0.0" : f1(side.score)}</strong><small>${f1(st === "live" ? side.liveProj : side.proj)}</small></div>` : ""}</div>
      <div class="er-chips">${chips}</div></div>`;
  const viewLabel = ER_VIEWS.find(([k]) => k === erView())[1];
  const tools = side ? `<div class="er-tools">${canEdit ? `<button type="button" class="er-btn" id="er-quick">Quick Lineup</button>` : ""}<button type="button" class="er-btn" id="er-views">${viewLabel} <span class="caret">▾</span></button></div>` : "";
  const moving = pickedSlot != null ? `<div class="er-moving"><span>Filling <strong>${esc(SLOT[pickedSlot] || "")}</strong>: tap a highlighted player</span><span class="rh-edit-btns"><button type="button" class="mv-done" id="mv-done">Cancel</button></span></div>`
    : picked ? `<div class="er-moving"><span>Moving <strong>${esc(picked.name)}</strong>: tap a highlighted spot</span><span class="rh-edit-btns">${lm ? "" : `<button type="button" class="mv-cancel" id="mv-drop">Drop</button>`}<button type="button" class="mv-done" id="mv-done">Cancel</button></span></div>`
    : lm && canEdit ? `<div class="er-moving er-lm"><span>${ic("key")} Commissioner mode: changes to ${esc(team(sel).name)}'s lineup go to ESPN as the League Manager.</span></div>` : "";
  el.innerHTML = DESK.matches
    ? `<div class="er-layout"><div class="er-main">${moving}<div class="card er-table ev-desk">${table}</div>${side ? playoffSchedule(side) : ""}</div>
        <aside class="er-rail">${head}${canEdit && side ? `<button type="button" class="er-btn er-quick-btn" id="er-quick">Quick Lineup</button>` : ""}${rosterRail(sel, side)}</aside></div>${fcCredit()}${nvCredit()}${wxCredit()}`
    : `${head}${tools}${moving}
    <div class="card er-table ev-${erView()}">${table}</div>
    ${side ? playoffSchedule(side) : ""}
    ${fcCredit()}${nvCredit()}${wxCredit()}`;
  el.querySelector("[data-rr-mu]")?.addEventListener("click", (e) => { const id = +e.currentTarget.dataset.rrMu; switchTab("matchups"); state.openMatchup = id; renderMatchups(); });

  fitNames(el);
  $("roster-team")?.addEventListener("change", (e) => { state.rosterTeam = e.target.value; store.set(key, e.target.value); renderRoster(); });
  $("my-star").addEventListener("click", () => { if (ownerTeam()) return; setMyTeam(sel); state.winWin = null; updateEspnLink(); renderRoster(); });
  el.querySelectorAll("[data-chip]").forEach((b) => b.addEventListener("click", () => {
    state.modalReturn = b;
    if (b.dataset.chip === "alerts") return openNotifications();
    if (b.dataset.chip === "bracket") return openBracket();
    if (b.dataset.chip === "owner") return openOwnerSignIn();
    chipPopup(b.dataset.chip, sel, side);
  }));
  $("er-views")?.addEventListener("click", () => {
    showModal(`<div class="pm-head"><h2 id="pl-modal-title">Views</h2></div><div class="er-menu">${ER_VIEWS.map(([k, label]) => `<button type="button" data-ev="${k}" class="${erView() === k ? "on" : ""}">${label}${erView() === k ? " <span>✓</span>" : ""}</button>`).join("")}</div>`);
    $("pl-modal-body").querySelectorAll("[data-ev]").forEach((b) => b.addEventListener("click", () => {
      state.erView = b.dataset.ev; store.set("ffb.erview", b.dataset.ev); state.erScroll = 0;
      document.querySelector("#pl-modal .modal-close").click(); renderRoster();
    }));
  });
  $("er-quick")?.addEventListener("click", () => {
    if (state.lcMoves?.length) confirmLineup(sel, state.lcMoves, { lm });
    else showModal(`<div class="pm-head"><h2 id="pl-modal-title">Quick Lineup</h2></div><p>Your lineup is already the best one by ESPN's projections. ✓</p>`);
  });
  // The column area of every row scrolls together.
  const strips = [...el.querySelectorAll(".rs")];
  let syncing = false;
  for (const stp of strips) {
    stp.scrollLeft = state.erScroll || 0;
    stp.addEventListener("scroll", () => {
      if (syncing) return;
      syncing = true;
      state.erScroll = stp.scrollLeft;
      for (const o of strips) if (o !== stp) o.scrollLeft = stp.scrollLeft;
      requestAnimationFrame(() => { syncing = false; });
    }, { passive: true });
  }
  // Roster moves with the slot pills.
  el.querySelectorAll("[data-sp]").forEach((b) => b.addEventListener("click", () => {
    const p = side.players.find((x) => String(x.id) === b.dataset.sp);
    if (pickedSlot != null) {
      // Filling a picked empty spot with this player.
      if (!b.classList.contains("tgt")) return;
      if (lm) confirmLineup(sel, [[p, pickedSlot]], { lm });
      else sendLineup(sel, [[p, pickedSlot]]);
      return;
    }
    if (!picked || b.classList.contains("on")) { state.lineupEdit.pick = picked ? null : p.id; renderRoster(); return; }
    if (lm) confirmLineup(sel, [[picked, p.slotId], [p, picked.slotId]], { lm });
    else sendLineup(sel, [[picked, p.slotId], [p, picked.slotId]]);
  }));
  el.querySelectorAll("[data-pickslot]").forEach((b) => b.addEventListener("click", () => {
    const k = `slot:${b.dataset.pickslot}`;
    state.lineupEdit.pick = state.lineupEdit.pick === k ? null : k;
    renderRoster();
  }));
  el.querySelectorAll("[data-empty]").forEach((b) => b.addEventListener("click", () => {
    const slot = Number(b.dataset.empty);
    const needDrop = slot === BENCH && picked.slotId === IR && side.players.filter((p) => p.slotId !== IR).length >= rosterSize();
    // Coming off IR onto a full roster still asks who to drop; any other move goes straight to ESPN.
    if (needDrop && lm) { flash(`${esc(team(sel).name)}'s roster is full: a drop has to be made on ESPN first.`, "err", 5000); return; }
    if (needDrop) confirmLineup(sel, [[picked, slot]], { needDrop, side });
    else if (lm) confirmLineup(sel, [[picked, slot]], { lm });
    else sendLineup(sel, [[picked, slot]]);
  }));
  $("mv-done")?.addEventListener("click", () => { state.lineupEdit.pick = null; renderRoster(); });
  $("mv-drop")?.addEventListener("click", () => { const p = picked; state.lineupEdit.pick = null; confirmDrop(sel, p); });
  el.querySelectorAll(".upg-btn[data-pid]").forEach((b) => b.addEventListener("click", () => {
    const p = side.players.find((x) => String(x.id) === b.dataset.pid);
    if (p) { state.modalReturn = b; openUpgrades(p); }
  }));
}

// ---------- League chat (owner only) ----------
// ESPN's league chat, read and written through the owner sign-in (netlify/functions/roster.mjs).
// The 💬 button replaces the ESPN button when you're signed in as owner.
// The league whose chats are open (the chat popup can switch between your leagues).
const curLid = () => String(state.base.raw?.id || state.leagueId || "");
const chatLid = () => state.chatLeague || curLid();
const chatParams = (extra = {}) => new URLSearchParams({ leagueId: chatLid(), season: state.base.season, ...extra });
async function chatGet(route, extra) {
  const r = await fetch(`/api/roster/${route}?${chatParams(extra)}`);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`);
  return d;
}
async function chatPost(route, body) {
  const r = await fetch(`/api/roster/${route}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ leagueId: chatLid(), season: state.base.season, ...body }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`);
  return d;
}
// Unread count on the button, for all your leagues: checked when the site loads and every few minutes.
const unreadOf = (d) => sum(d?.topics || [], (t) => t.unread || 0);
function ensureChatBadge() {
  if (Date.now() - (state.chatBadgeAt || 0) < 3 * 60e3) return;
  state.chatBadgeAt = Date.now();
  for (const l of LEAGUES) {
    chatGet("chat", { leagueId: l.id }).then((d) => { (state.chatCounts ||= {})[l.id] = unreadOf(d); paintChatBadge(); }).catch(() => {});
  }
}
function paintChatBadge() {
  const n = sum(Object.values(state.chatCounts || {}));
  const dot = $("chat-dot");
  if (dot) { dot.hidden = !n; dot.textContent = n > 9 ? "9+" : String(n || ""); }
}
setInterval(() => { if (document.visibilityState === "visible" && !$("chat-open")?.hidden) { state.chatBadgeAt = 0; ensureChatBadge(); } }, 3 * 60e3);
const chatTime = (ms) => {
  const d = new Date(ms), today = new Date();
  return d.toDateString() === today.toDateString() ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString(undefined, { month: "numeric", day: "numeric" });
};
// On computers the chat is a window that slides up out of the bar at the bottom right (the page stays
// usable behind it); on phones it fills the screen.
function chatShell(inner) {
  const m = $("pl-modal"), was = !m.hidden && m.classList.contains("chat-pop");
  showModal(inner);
  m.querySelector(".modal-card").classList.add("pm-full", "chat-card");
  if (!DESK.matches) return setDock(true);
  m.classList.add("chat-pop");
  document.body.classList.remove("modal-open");
  document.body.classList.add("chat-up");
  if (!was) { m.classList.remove("rise"); void m.offsetWidth; }
  m.classList.add("rise"); // (redrawing an open window keeps it in place)
}
function dropChatPop() {
  $("pl-modal")?.classList.remove("chat-pop", "rise");
  document.body.classList.remove("chat-up");
}
// Computers: the chat button leaves the header for a bar along the bottom right of the screen.
let chatHome = null;
function placeChatBtn() {
  const b = $("chat-open");
  if (!b) return;
  chatHome ||= { parent: b.parentElement, next: b.nextElementSibling };
  if (DESK.matches) { if (b.parentElement !== document.body) document.body.appendChild(b); }
  else if (b.parentElement !== chatHome.parent) chatHome.parent.insertBefore(b, chatHome.next);
  b.classList.toggle("chat-bar", DESK.matches);
  updateEspnLink();
}
// Unread numbers on the league buttons at the top of the chat popup.
function paintLgCounts() {
  for (const b of $("pl-modal-body")?.querySelectorAll("[data-chatlg]") || []) {
    const n = state.chatCounts?.[b.dataset.chatlg] || 0;
    let i = b.querySelector(".ct-unread");
    if (n && !i) { b.insertAdjacentHTML("beforeend", `<i class="ct-unread"></i>`); i = b.querySelector(".ct-unread"); }
    if (i) { if (n) i.textContent = n > 9 ? "9+" : String(n); else i.remove(); }
  }
}
// The list: league chat, your matchup opponent, then everyone else. Buttons on top switch between your
// leagues, each with its unread count. Opened from the 💬 button it starts on the league you're viewing.
async function openChat(lid) {
  if (typeof lid !== "string") lid = curLid();
  state.chatLeague = lid;
  state.chatView = "list";
  const other = lid !== curLid(); // logos and matchups only exist for the league on screen
  const lgBtns = () => (LEAGUES.length > 1 ? `<div class="ct-leagues">${LEAGUES.map((l) => `<button type="button" data-chatlg="${l.id}" class="ct-lg ${l.id === lid ? "active" : ""}">${esc(l.label.replace(/\s*League\s*$/i, ""))}${state.chatCounts?.[l.id] ? `<i class="ct-unread">${state.chatCounts[l.id] > 9 ? "9+" : state.chatCounts[l.id]}</i>` : ""}</button>`).join("")}</div>` : "");
  const head = () => `<div class="pm-head"><h2 id="pl-modal-title">${ic("message-circle")} League chat</h2></div>${lgBtns()}`;
  const bindLg = () => $("pl-modal-body").querySelectorAll("[data-chatlg]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.chatlg !== state.chatLeague) openChat(b.dataset.chatlg); }));
  chatShell(`${head()}<div class="loading small"><span class="spinner"></span> Loading chats…</div>`);
  bindLg();
  // The other leagues' unread counts, so you can see which one has new messages without opening each.
  for (const l of LEAGUES) {
    if (l.id === lid) continue;
    chatGet("chat", { leagueId: l.id }).then((x) => { (state.chatCounts ||= {})[l.id] = unreadOf(x); paintChatBadge(); paintLgCounts(); }).catch(() => {});
  }
  let d;
  try { d = await chatGet("chat", { leagueId: lid }); state.chatList = { key: lid, data: d }; (state.chatCounts ||= {})[lid] = unreadOf(d); paintChatBadge(); }
  catch (e) { chatShell(`${head()}<div class="banner">${esc(e.message)}</div>`); bindLg(); return; }
  if (state.chatView !== "list" || state.chatLeague !== lid) return;
  const me = String(d.me.teamId ?? myTeamId());
  const wk = other ? null : state.weekCache?.[state.base.current];
  const mu = wk?.matchups?.find((m) => [m.home?.teamId, m.away?.teamId].map(String).includes(me));
  const opp = mu ? String(String(mu.home?.teamId) === me ? mu.away?.teamId : mu.home?.teamId) : null;
  const league = d.topics.filter((t) => t.type === "CHAT_ALL_MEMBERS");
  const vsOpp = d.topics.filter((t) => t.type !== "CHAT_ALL_MEMBERS" && t.members.length === 1 && String(t.members[0].teamId) === opp);
  const rest = d.topics.filter((t) => !league.includes(t) && !vsOpp.includes(t)).sort((a, b) => b.date - a.date);
  const row = (t, isLeague) => `<button type="button" class="ct-row" data-topic="${esc(t.id)}">
      ${isLeague ? `<span class="ct-ico">${ic("message-circle")}</span>` : `<span class="ct-ico">${other ? ic("user") : t.members.slice(0, 2).map((m) => (m.teamId != null ? logoImg(team(m.teamId), 26) : "")).join("")}</span>`}
      <span class="ct-main"><strong>${esc(t.title)}</strong>${!isLeague ? `<span class="muted small">${esc(t.members.map((m) => m.team).filter(Boolean).join(", "))}</span>` : ""}</span>
      <span class="ct-meta">${t.date ? `<span class="muted small">${chatTime(t.date)}</span>` : ""}${t.unread ? `<i class="ct-unread">${t.unread}</i>` : ""}</span></button>`;
  const group = (label, list, isLeague) => (list.length ? `<div class="ct-group">${label}</div>${list.map((t) => row(t, isLeague)).join("")}` : "");
  chatShell(`${head()}
    <div class="ct-list">${group("League chat", league, true)}${group("Matchup opponent", vsOpp)}${group("All chats", rest)}
      ${!d.topics.length ? `<p class="muted">No chats yet.</p>` : ""}</div>
    <button type="button" class="ct-new" id="ct-new" title="New chat" aria-label="New chat">${ic("pencil")}</button>`);
  $("pl-modal-body").querySelectorAll("[data-topic]").forEach((b) => b.addEventListener("click", () => {
    const t = d.topics.find((x) => x.id === b.dataset.topic);
    openChatTopic(t, d);
  }));
  $("ct-new").addEventListener("click", () => newChat(d));
  bindLg();
}
// One conversation, newest at the bottom, with a reply box. Refreshes every 15 seconds while open.
async function openChatTopic(t, list) {
  state.chatView = t.id;
  // Which messages are new: the ones unread when you opened it, plus anything that arrives while it's open.
  // The red dots go away once you leave (ESPN marks them read).
  const newN = t.unread || 0, openedAt = Date.now();
  const title = `<div class="ct-head"><button type="button" class="ct-back" id="ct-back" aria-label="Back to chats">‹</button><h2 id="pl-modal-title">${esc(t.title)}</h2></div>`;
  chatShell(`${title}<div class="ct-msgs" id="ct-msgs"><div class="loading small"><span class="spinner"></span> Loading messages…</div></div>
    <form class="ct-send" id="ct-send"><textarea id="ct-text" rows="1" maxlength="1000" placeholder="Message"></textarea><button type="submit">Send</button></form><p class="small" id="ct-msg"></p>`);
  $("ct-back").addEventListener("click", () => openChat(chatLid()));
  const box = $("ct-msgs");
  const load = async (stick) => {
    let c;
    try { c = await chatGet("chattopic", { topic: t.id }); } catch (e) { if (state.chatView === t.id) box.innerHTML = `<div class="banner">${esc(e.message)}</div>`; return; }
    if (state.chatView !== t.id || !$("ct-msgs")) return;
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    let lastDay = "";
    const others = c.messages.filter((m) => !m.mine);
    const fresh = new Set([...others.slice(Math.max(0, others.length - newN)), ...others.filter((m) => m.date > openedAt)].map((m) => m.id));
    const dot = (m) => (fresh.has(m.id) ? `<i class="ct-dot" title="New"></i>` : "");
    box.innerHTML = c.messages.map((m) => {
      const day = new Date(m.date).toDateString();
      const sep = day !== lastDay ? `<div class="ct-day">${new Date(m.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</div>` : "";
      lastDay = day;
      if (m.system) return `${sep}<div class="ct-sys"><strong>${dot(m)}${esc(m.title)}</strong>${m.week ? `<div>Week ${m.week} is in the books.</div>` : ""}${m.lines.map((l) => `<div>${esc(l)}</div>`).join("")}${m.text ? `<div>${esc(m.text)}</div>` : ""}
          ${m.week && chatLid() === curLid() ? `<button type="button" class="ct-wk" data-week="${m.week}">See week ${m.week} matchups ›</button>` : ""}${/^Waiver/.test(m.title) && chatLid() === curLid() ? `<button type="button" class="ct-wk" data-wrun="${m.date}">See every claim, in order ›</button>` : ""}<span class="muted small">${chatTime(m.date)}</span></div>`;
      const body = m.img ? `<img class="ct-img ${m.sticker ? "sticker" : ""}" src="${esc(m.img)}" alt="${m.sticker ? "Sticker" : "GIF"}" loading="lazy">` : `<div class="ct-bubble">${esc(m.text)}</div>`;
      return `${sep}<div class="ct-msg ${m.mine ? "mine" : ""}">${m.mine ? "" : `<div class="ct-who">${dot(m)}${esc(m.author)}${m.team ? ` <span class="muted">· ${esc(m.team)}</span>` : ""}</div>`}${body}<span class="muted small">${new Date(m.date).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span></div>`;
    }).join("") || `<p class="muted">No messages yet. Say something!</p>`;
    if (stick || atBottom) box.scrollTop = box.scrollHeight;
    // Mark it read on ESPN (and clear the count here) whenever something newer than last time shows up.
    const newest = Math.max(0, ...c.messages.map((m) => m.date));
    if (newest > (t.readTo || 0) && !document.hidden) {
      t.readTo = newest;
      chatPost("chatread", { topic: t.id }).then(() => {
        for (const x of [t, ...(state.chatList?.data?.topics || []).filter((x) => x.id === t.id)]) x.unread = 0;
        if (state.chatList?.key === chatLid()) (state.chatCounts ||= {})[chatLid()] = unreadOf(state.chatList.data);
        paintChatBadge();
      }).catch(() => {});
    }
    box.querySelectorAll("img.ct-img").forEach((im) => im.addEventListener("load", () => { if (stick) box.scrollTop = box.scrollHeight; }, { once: true }));
    box.querySelectorAll("[data-wrun]").forEach((b) => b.addEventListener("click", () => openWaiverRun(Number(b.dataset.wrun))));
    box.querySelectorAll("[data-week]").forEach((b) => b.addEventListener("click", async () => {
      document.querySelector("#pl-modal .modal-close").click();
      switchTab("matchups");
      await loadWeek(Number(b.dataset.week));
      setUrl(); render();
    }));
  };
  await load(true);
  clearInterval(state.chatTimer);
  state.chatTimer = setInterval(() => { if ($("pl-modal").hidden || state.chatView !== t.id) { clearInterval(state.chatTimer); return; } load(false); }, 15000);
  const text = $("ct-text");
  text.addEventListener("input", () => { text.style.height = "auto"; text.style.height = `${Math.min(120, text.scrollHeight)}px`; });
  text.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !/iPhone|iPad|Android/.test(navigator.userAgent)) { e.preventDefault(); $("ct-send").requestSubmit(); } });
  $("ct-send").addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = text.value.trim();
    if (!v) return;
    const btn = e.target.querySelector("button");
    btn.disabled = true; $("ct-msg").textContent = "";
    try { await chatPost("chatsend", { topic: t.id, text: v }); text.value = ""; text.style.height = "auto"; await load(true); }
    catch (err) { $("ct-msg").innerHTML = `<span class="neg">${esc(err.message)}</span>`; }
    btn.disabled = false;
  });
}
// Start a chat with one or more managers.
function newChat(list) {
  state.chatView = "new";
  chatShell(`<div class="ct-head"><button type="button" class="ct-back" id="ct-back" aria-label="Back to chats">‹</button><h2 id="pl-modal-title">New chat</h2></div>
    <div class="ct-pick">${list.members.map((m) => `<label class="dr-opt"><input type="checkbox" value="${esc(m.id)}"> ${m.teamId != null && chatLid() === curLid() ? logoImg(team(m.teamId), 22) : ""}<span><strong>${esc(m.name)}</strong> <span class="muted small">${esc(m.team)}</span></span></label>`).join("")}</div>
    <form class="ct-send" id="ct-send"><textarea id="ct-text" rows="2" maxlength="1000" placeholder="First message"></textarea><button type="submit">Start chat</button></form><p class="small" id="ct-msg"></p>`);
  $("ct-back").addEventListener("click", () => openChat(chatLid()));
  $("ct-send").addEventListener("submit", async (e) => {
    e.preventDefault();
    const members = [...document.querySelectorAll(".ct-pick input:checked")].map((x) => x.value);
    const btn = e.target.querySelector("button");
    btn.disabled = true;
    try { await chatPost("chatnew", { members, text: $("ct-text").value }); await openChat(); }
    catch (err) { $("ct-msg").innerHTML = `<span class="neg">${esc(err.message)}</span>`; btn.disabled = false; }
  });
}

// ---------- Push notifications ----------
// Each device signs up per league for its own team and picks which alerts it wants.
// The server side is netlify/functions/push.mjs (sign-up) and push-watch.mjs (sends them).
const NOTIFY_KINDS = [
  ["td", "Touchdowns", "One of your starters scores, with the points from the play"],
  ["big", "Big plays", "A starter gains 15+ points on one play"],
  ["bonus", "Bonuses", "A starter crosses a yardage bonus (100-yd rushing, 300-yd passing…)"],
  ["injury", "Injury alerts", "A player's status changes: Questionable, Out, back to Active…"],
  ["news", "Player news", "A new update on one of your players (the RotoWire notes ESPN shows)"],
  ["lineup", "Start/bench", "Sundays at 10:30 AM Central, if your bench is projected to outscore a starter"],
  ["trade", "Trades", "A trade involving your team is accepted"],
  ["waiver", "Waiver report", "One summary after each waiver run: who you got (and missed)"],
  ["adds", "Adds, drops & trades", "Another team in your league picks up, drops or trades players (waiver runs come as one summary)"],
  ["recap", "Weekly recap", "Tuesdays at 7:30 AM Central: how your week went, with a link to the recap"],
];
const pushPost = (action, body) => fetch(`/api/push/${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
  .then(async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`); return d; });
// A random id for this browser, so signing up again replaces its old sign-up instead of adding a second.
const deviceId = () => store.get("ffb.device") || (store.set("ffb.device", (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^\w-]/g, "")), store.get("ffb.device"));
const b64ToBytes = (b64) => { const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
async function openNotifications() {
  const lid = String(state.base.raw?.id || state.leagueId || ""), season = state.base.season;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const head = `<div class="pm-head"><h2 id="pl-modal-title">${ic("bell")} Notifications</h2></div>`;
  if (state.demo) return showModal(`${head}<p class="muted">Notifications work on the real leagues, not the demo.</p>`);
  if (ios && !standalone) return showModal(`${head}<p>On iPhone, notifications only work in the home-screen app.</p>
    <ol class="nt-steps"><li>In Safari, tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.</li><li>Open the site from the new icon.</li><li>Tap the <strong>bell</strong> at the top again.</li></ol><p class="muted small">Needs iOS 16.4 or later.</p>`);
  if (!supported) return showModal(`${head}<p class="muted">This browser doesn't support notifications.</p>`);
  showModal(`${head}<div class="loading small"><span class="spinner"></span> Checking…</div>`);
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  let status = { subscribed: false };
  if (sub) status = await pushPost("status", { endpoint: sub.endpoint, leagueId: lid, season }).catch(() => status);
  const teamSel = String(status.teamId || myTeamId() || "");
  const ids = Object.keys(state.base.teams).sort((a, b) => team(a).name.localeCompare(team(b).name));
  const denied = Notification.permission === "denied";
  showModal(`${head}
    <p class="small muted">${esc(state.base.raw.settings?.name || "This league")} · alerts are only about your own team.${status.subscribed ? ` <strong class="pos">On for this device.</strong>` : ""}</p>
    ${status.subscribed && status.others ? `<div class="banner small nt-dupe">Your team also gets alerts on ${status.others} other sign-up${status.others > 1 ? "s" : ""} (another device, or an old copy of this one), so the same alert can arrive more than once. <button type="button" class="linkish" id="nt-solo">Keep only this device</button></div>` : ""}
    ${denied ? `<div class="banner small">Notifications are blocked for this app. Turn them on in your phone's Settings → Notifications, then come back.</div>` : ""}
    <label class="nt-team small">Your team <select id="nt-team">${ids.map((id) => `<option value="${id}" ${id === teamSel ? "selected" : ""}>${esc(team(id).name)}</option>`).join("")}</select></label>
    <div class="nt-list">${NOTIFY_KINDS.map(([k, label, desc]) => `<label class="nt-row"><span><strong>${label}</strong><span class="muted small">${desc}</span></span>
      <input type="checkbox" class="nt-sw" data-k="${k}" ${status.prefs?.[k] === false ? "" : "checked"}></label>`).join("")}</div>
    <div class="mv-actions"><button type="button" class="mv-go" id="nt-save" ${denied ? "disabled" : ""}>${status.subscribed ? "Save" : "Turn on notifications"}</button>
      ${status.subscribed ? `<button type="button" class="mv-cancel" id="nt-test">Send a test</button><button type="button" class="mv-cancel" id="nt-off">Turn off</button>` : ""}</div>
    <p id="nt-msg" class="small"></p>`);
  const msg = (h) => { $("nt-msg").innerHTML = h; };
  $("nt-save").addEventListener("click", async (e) => {
    e.target.disabled = true;
    try {
      // iPhone only shows the permission prompt straight from a tap, so ask first.
      if (Notification.permission !== "granted" && (await Notification.requestPermission()) !== "granted") throw new Error("Notifications weren't allowed.");
      msg(`<span class="spinner"></span> Saving…`);
      if (!sub) {
        const { publicKey } = await fetch("/api/push/key").then((r) => r.json());
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(publicKey) });
      }
      const prefs = Object.fromEntries([...document.querySelectorAll(".nt-sw")].map((c) => [c.dataset.k, c.checked]));
      await pushPost("subscribe", { subscription: sub.toJSON(), leagueId: lid, season, teamId: Number($("nt-team").value), prefs, device: deviceId() });
      // Signed in as the owner: waiver reports can include your missed claims too.
      if (store.get("ffb.owner") === "1") await fetch("/api/roster/pushowner", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint, leagueId: lid, season }) }).catch(() => {});
      msg(`<span class="pos">✓ Saved. You'll get alerts for ${esc(team($("nt-team").value).name)}.</span>`);
      setTimeout(openNotifications, 1200);
    } catch (err) { msg(`<span class="neg">${esc(err.message)}</span>`); e.target.disabled = false; }
  });
  $("nt-solo")?.addEventListener("click", () => pushPost("solo", { endpoint: sub.endpoint, leagueId: lid, season })
    .then((d) => { msg(`<span class="pos">✓ Removed ${d.removed} other sign-up${d.removed === 1 ? "" : "s"}. Turn notifications on again on any other device you want.</span>`); setTimeout(openNotifications, 1600); })
    .catch((err) => msg(`<span class="neg">${esc(err.message)}</span>`)));
  $("nt-test")?.addEventListener("click", () => pushPost("test", { endpoint: sub.endpoint, leagueId: lid, season })
    .then(() => msg(`<span class="pos">Sent. It should arrive in a few seconds.</span>`)).catch((err) => msg(`<span class="neg">${esc(err.message)}</span>`)));
  $("nt-off")?.addEventListener("click", () => pushPost("unsubscribe", { endpoint: sub.endpoint, leagueId: lid, season })
    .then(() => { msg("Turned off for this league."); setTimeout(openNotifications, 900); }).catch((err) => msg(`<span class="neg">${esc(err.message)}</span>`)));
}

// ---------- Owner lineup editing ----------
// Changing your team needs a sign-in: your own connected ESPN account (or the site owner's passphrase),
// and the server checks every change. See netlify/functions/roster.mjs.
const slotOk = (p, slot) => slot === BENCH || (slot !== IR && p.eligible.includes(slot));
const canSwap = (a, b) => a.id !== b.id && !b.locked && !a.locked && b.slotId !== IR && a.slotId !== b.slotId && slotOk(b, a.slotId) && slotOk(a, b.slotId);
const slotName = (id) => (id === BENCH ? "Bench" : SLOT[id] || String(id));
const ownerKey = () => `${state.base.raw?.id || state.leagueId || ""}:${state.base.season}`;
function ensureOwner() {
  if (state.demo) return { signedIn: true, teams: [myTeamId() || state.rosterTeam || Object.keys(state.base.teams)[0]], demo: true }; // demo: your starred team, else the one on screen
  if (store.get("ffb.owner") !== "1") return null;
  const k = ownerKey(), o = state.owner;
  if (o?.key === k) return o.data;
  if (o?.loading === k) return null;
  state.owner = { loading: k };
  const q = new URLSearchParams({ leagueId: state.base.raw?.id || state.leagueId || "", season: state.base.season });
  fetch(`/api/roster/session?${q}`).then((r) => r.json()).then((d) => {
    state.owner = { key: k, data: d };
    if (!d.signedIn) store.set("ffb.owner", null);
    if (ownerTeam()) {
      state.rosterTeam = null; state.openMatchup = null; state.liveSel = null;
      if (state.ta && !state.ta.give.length && !state.ta.get.length) state.ta.my = ownerTeam();
    }
  }).catch(() => { state.owner = { key: k, data: { signedIn: false } }; })
    .finally(() => { updateOwnerLink(); updateEspnLink(); if (state.week && state.base) render(); });
  return null;
}
// ---------- Your ESPN account ----------
// Anyone in the leagues connects their own ESPN sign-in (two cookies copied from a computer browser) so
// their lineup, pickups, claims, trades and chat go to ESPN as them. Other devices sign in with a
// one-time code. The site owner can still use the passphrase. See netlify/functions/roster.mjs.
const signedInHere = () => store.get("ffb.owner") === "1";
function updateOwnerLink() {
  const b = $("owner-btn"), on = signedInHere();
  if ($("ft-acct")) $("ft-acct").textContent = on ? "Account" : "Sign in";
  if (b) { b.innerHTML = `${ic(on ? "user" : "key")}<span class="hb-l">${on ? "Account" : "Sign in"}</span>`; b.title = on ? "Your account: other devices, sign out" : "Connect your ESPN account"; b.setAttribute("aria-label", on ? "Account" : "Sign in"); }
}
function openOwnerSignIn() {
  if (signedInHere()) return openAccount();
  openConnect();
}
// Signed in on this device (after connecting, a code, or the passphrase): reload who you are.
function afterSignIn() {
  store.set("ffb.owner", "1"); state.owner = null; state.pending = null; state.watch = null;
  document.querySelector("#pl-modal .modal-close")?.click();
  updateOwnerLink(); render();
}
function signOutHere(disconnect) {
  fetch(`/api/roster/${disconnect ? "disconnect" : "logout"}`, { method: "POST" }).finally(() => {
    store.set("ffb.owner", null); state.owner = null; state.lineupEdit = null; state.pending = null; state.watch = null;
    document.querySelector("#pl-modal .modal-close")?.click();
    updateOwnerLink(); render();
  });
}
const CONNECT_STEPS = {
  chrome: ["Press <kbd>F12</kbd> to open the developer tools. On a Mac, press <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd>.",
    "Open the <strong>Application</strong> tab (it may be hidden under <kbd>»</kbd>), then go to <span class=\"cx-path\">Storage › Cookies › https://fantasy.espn.com</span>"],
  firefox: ["Press <kbd>F12</kbd> to open the developer tools. On a Mac, press <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd>.",
    "Open the <strong>Storage</strong> tab, then go to <span class=\"cx-path\">Cookies › https://fantasy.espn.com</span>"],
  safari: ["First turn on Safari › Settings › Advanced › <strong>Show features for web developers</strong>. Then press <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd>.",
    "Open the <strong>Storage</strong> tab, then go to <span class=\"cx-path\">Cookies › fantasy.espn.com</span>"],
};
function openConnect() {
  const ff = /Firefox\//.test(navigator.userAgent), sf = /Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent);
  let br = ff ? "firefox" : sf ? "safari" : "chrome";
  const touch = matchMedia("(pointer: coarse)").matches && !DESK.matches;
  const mine = myTeamId(), ids = Object.keys(state.base.teams).sort((a, b) => team(a).name.localeCompare(team(b).name));
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("key")} Sign in</h2></div>
    <div class="cx-mine"><label for="cx-team"><strong>My team</strong><span class="muted small">No sign-in needed. Live, Matchup and Roster open on it. Saved on this device.</span></label>
      <select id="cx-team"><option value="">Select my team</option>${ids.map((id) => `<option value="${esc(id)}" ${String(id) === String(mine) ? "selected" : ""}>${esc(team(id).name)}</option>`).join("")}</select></div>
    <h3 class="cx-h">Connect your ESPN account</h3>
    <div class="cx">
      ${touch ? `<div class="cx-code-first"><strong>On your phone?</strong> Connect on a computer first, then sign this phone in with a code.
        <form class="cx-code" id="cx-redeem"><input id="cx-code-in" autocomplete="one-time-code" autocapitalize="characters" placeholder="Code from your computer" maxlength="12"><button type="submit">Sign in</button></form><p class="cx-err" id="cx-code-err"></p></div>` : ""}
      <p class="cx-intro">Set your lineup, add and drop players, make waiver claims, send trades and chat for your own team from this site. ESPN doesn't offer a "sign in with ESPN" button, so you copy your sign-in from ESPN once. It takes about two minutes on a computer.</p>
      <div class="seg cx-br" role="group" aria-label="Browser">${[["chrome", "Chrome or Edge"], ["firefox", "Firefox"], ["safari", "Safari"]].map(([k, l]) => `<button type="button" data-br="${k}" class="${br === k ? "active" : ""}">${l}</button>`).join("")}</div>
      <ol class="cx-steps">
        <li>On a computer, open <kbd>fantasy.espn.com</kbd> and make sure you're signed in to ESPN.</li>
        <li id="cx-s2">${CONNECT_STEPS[br][0]}</li>
        <li id="cx-s3">${CONNECT_STEPS[br][1]}</li>
        <li>Type <kbd>espn_s2</kbd> in the filter box. Double-click its <strong>Value</strong>, copy it, and paste it below.<small>It's a long string of letters and symbols, about 300 characters.</small></li>
        <li>Do the same for <kbd>SWID</kbd>.<small>Include the curly braces, like {1A2B3C4D-…}.</small></li>
        <li>Press <strong>Connect</strong>. The site checks with ESPN and finds your team in each league.</li>
      </ol>
      <form id="cx-form" class="cx-form">
        <label>espn_s2<textarea id="cx-s2v" rows="2" spellcheck="false" autocomplete="off" placeholder="AEBx7f3k…%2B9Qz"></textarea></label><p class="cx-err" id="cx-e1"></p>
        <label>SWID<input id="cx-swv" spellcheck="false" autocomplete="off" placeholder="{1A2B3C4D-5E6F-7A8B-9C0D-1E2F3A4B5C6D}"></label><p class="cx-err" id="cx-e2"></p>
        <div class="cx-go"><button type="submit" class="mv-go" id="cx-btn">Connect</button><span id="cx-msg" class="small"></span></div>
      </form>
      ${touch ? "" : `<details class="cx-more"><summary>Have a code from another device?</summary><form class="cx-code" id="cx-redeem"><input id="cx-code-in" autocomplete="one-time-code" autocapitalize="characters" placeholder="8-letter code" maxlength="12"><button type="submit">Sign in</button></form><p class="cx-err" id="cx-code-err"></p></details>`}
      <p class="cx-safe">${ic("lock")} Your ESPN sign-in is stored encrypted and only used to make changes for your own team. Other managers can't see it. Disconnect any time from Account. Signing out of ESPN on all devices also cuts the site off. It stops working when ESPN signs you out (usually after several months); then you connect again.</p>
      <div class="cx-links"><a href="${esc($("espn-open")?.href || "https://fantasy.espn.com/football/")}" target="_blank" rel="noopener">${ic("external-link")} Open this league in ESPN</a>
        <button type="button" class="linkish cx-owner" id="cx-owner">Site owner? Sign in with the passphrase</button></div>
    </div>`);
  const body = $("pl-modal-body");
  body.querySelectorAll("[data-br]").forEach((b) => b.addEventListener("click", () => {
    br = b.dataset.br;
    body.querySelectorAll("[data-br]").forEach((x) => x.classList.toggle("active", x === b));
    $("cx-s2").innerHTML = CONNECT_STEPS[br][0]; $("cx-s3").innerHTML = CONNECT_STEPS[br][1];
  }));
  $("cx-owner").addEventListener("click", openPassphrase);
  $("cx-team").addEventListener("change", (e) => { if (e.target.value) chooseMyTeam(e.target.value); });
  $("cx-s2v").addEventListener("input", () => { $("cx-e1").textContent = ""; });
  $("cx-swv").addEventListener("input", () => { $("cx-e2").textContent = ""; });
  $("cx-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const s2 = $("cx-s2v").value.trim(), swid = $("cx-swv").value.trim(), msg = $("cx-msg");
    let bad = false;
    if (s2.length < 60) { $("cx-e1").textContent = s2 ? "That looks too short. Copy the whole espn_s2 value." : "Paste your espn_s2 value first."; bad = true; }
    if (!/^\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?$/i.test(swid)) { $("cx-e2").textContent = swid ? "That doesn't look like a SWID. It looks like {1A2B3C4D-…}." : "Paste your SWID value first."; bad = true; }
    if (bad) return;
    if (state.demo) { msg.textContent = "Connecting works on the real leagues, not the demo."; return; }
    const btn = $("cx-btn");
    btn.disabled = true; msg.className = "small muted"; msg.textContent = "Checking with ESPN…";
    try {
      const r = await fetch("/api/roster/connect", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ s2, swid, leagues: LEAGUES.map((l) => ({ id: l.id, season: state.base.season })) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || "Couldn't connect. Try again.");
      if (d.history) state.history = null; // seasons that couldn't be read before are saved now
      const n = Object.keys(d.teams || {}).length;
      msg.className = "small pos";
      msg.textContent = `Connected${d.name ? ` as ${d.name}` : ""}: your team in ${n} league${n === 1 ? "" : "s"}.`;
      setTimeout(afterSignIn, 900);
    } catch (err) { msg.className = "small neg"; msg.textContent = err.message; btn.disabled = false; }
  });
  bindRedeem();
}
function bindRedeem() {
  const f = $("cx-redeem");
  f?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("cx-code-err"), btn = f.querySelector("button");
    btn.disabled = true; err.textContent = "";
    try { await redeemCode($("cx-code-in").value); afterSignIn(); }
    catch (x) { err.textContent = x.message; btn.disabled = false; }
  });
}
async function redeemCode(code) {
  const r = await fetch("/api/roster/redeem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || "That code didn't work.");
}
// Account: who you're signed in as, sign another device in, sign out, disconnect.
function openAccount() {
  const o = ensureOwner(), mgr = o?.kind === "manager", t = ownerTeam();
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("user")} Your account</h2></div>
    <div class="cx">
      ${o?.expired ? `<div class="banner">Your ESPN connection has run out (ESPN signed you out). Connect again to keep making changes.</div><button type="button" class="mv-go" id="ac-reconnect">Connect again</button>` : ""}
      <p>${mgr ? `Signed in as <strong>${esc(o.name || "a league manager")}</strong>` : o?.kind === "owner" ? "Signed in as the <strong>site owner</strong> (passphrase)" : "Signed in"}${t ? ` · ${teamName(t, 20)}` : ""}</p>
      ${mgr ? `<div class="ac-block"><strong>Sign in on another device</strong><p class="small muted">Get a one-time code, then on your phone open the site, tap the key at the top (Sign in), and type it (or scan the QR code with the phone's camera).</p>
        <button type="button" id="ac-code">Get a code</button><div id="ac-code-out"></div></div>` : ""}
      ${o?.kind === "owner" && !state.demo ? `<div class="ac-block"><strong>${ic("key")} League Manager tools</strong><p class="small muted">Commissioner actions for ${esc(state.base.name || "this league")}: veto or approve pending trades, change any team's lineup.</p>
        <button type="button" id="ac-lm">Open LM tools</button></div>` : ""}
      ${mgr ? "" : `<div class="ac-block"><strong>Connect your own ESPN account</strong><p class="small muted">Changes then go to ESPN as you, and you can sign your phone in with a code instead of the passphrase.</p>
        <button type="button" id="ac-connect">Connect ESPN</button></div>`}
      <div class="ac-actions"><button type="button" id="ac-out">Sign out on this device</button>
        ${mgr ? `<button type="button" class="ac-danger" id="ac-disc">Disconnect ESPN</button>` : ""}</div>
      ${mgr ? `<p class="small muted">Disconnect deletes your saved ESPN sign-in from the site and signs out every device.</p>` : ""}
      <div class="cx-links"><a href="${esc($("espn-open")?.href || "https://fantasy.espn.com/football/")}" target="_blank" rel="noopener">${ic("external-link")} Open your team in ESPN</a></div>
    </div>`);
  $("ac-reconnect")?.addEventListener("click", openConnect);
  $("ac-lm")?.addEventListener("click", openLmTools);
  $("ac-connect")?.addEventListener("click", openConnect);
  $("ac-out").addEventListener("click", () => signOutHere(false));
  $("ac-disc")?.addEventListener("click", () => { if (confirm("Disconnect your ESPN account from this site? Every device you signed in will be signed out.")) signOutHere(true); });
  $("ac-code")?.addEventListener("click", async (e) => {
    const out = $("ac-code-out");
    e.target.disabled = true;
    try {
      const r = await fetch("/api/roster/handoff", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || "Couldn't make a code.");
      const nice = `${d.code.slice(0, 4)}-${d.code.slice(4)}`, link = `${location.origin}/?connect=${d.code}`;
      out.innerHTML = `<div class="ac-code"><span>${nice}</span><small>Works once, for 10 minutes</small></div><div id="ac-qr" class="ac-qr"></div>`;
      loadQr().then((QR) => { if ($("ac-qr")) new QR($("ac-qr"), { text: link, width: 168, height: 168, correctLevel: QR.CorrectLevel.M }); }).catch(() => {});
    } catch (x) { out.innerHTML = `<p class="small neg">${esc(x.message)}</p>`; }
    e.target.disabled = false;
  });
}
// League Manager tools (site owner): this league's pending trades with a veto, and a way into any
// team's lineup. ESPN refuses these if the saved account isn't the league's manager.
function openLmTools() {
  const a = state.activity;
  const head = `<div class="pm-head"><h2 id="pl-modal-title">${ic("key")} League Manager tools</h2><div class="muted">${esc(state.base.name || "")}</div></div>`;
  if (!a || a === "loading") {
    showModal(`${head}<div class="loading" id="lm-tools-wait"><span class="spinner"></span> Loading pending trades…</div>`);
    if (!a) {
      state.activity = "loading";
      loadActivity().then((d) => { state.activity = d; }).catch((e) => { state.activity = { error: e.message }; })
        .finally(() => { if (!$("pl-modal").hidden && $("lm-tools-wait")) openLmTools(); });
    }
    return;
  }
  const pname = (id) => esc(a.players?.[id]?.[0] || "Unknown player");
  const trades = a.error ? `<p class="small neg">${esc(a.error)}</p>` : (a.pendingTrades || []).length
    ? (a.pendingTrades || []).map((t) => `<div class="lm-trade">
        ${t.sides.map((s) => `<div class="lm-side">${teamName(s.teamId, 20)}<span class="small muted">gets ${s.gets.map(pname).join(", ") || "nothing"}</span></div>`).join("")}
        <div class="lm-trade-foot"><span class="small muted">Accepted ${new Date(t.acceptedDate).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
</div>${voteBtns(t, "lm")}</div>`).join("")
    : `<p class="small muted">No trades waiting on league review.</p>`;
  showModal(`${head}
    <div class="lm-sec"><h3>Pending trades</h3>${trades}</div>
    <div class="lm-sec"><h3>Lineups</h3><p class="small muted">Open any team on the Roster tab and move players: changes go to ESPN as the League Manager, with a confirmation.</p>
      <select id="lm-team" aria-label="Team">${Object.values(state.base.teams).sort((x, y) => x.name.localeCompare(y.name)).map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
      <button type="button" id="lm-roster">Open roster</button></div>`);
  if (!a.error) bindVotes($("pl-modal-body"), a, openLmTools);
  $("lm-roster").addEventListener("click", () => {
    state.rosterTeam = $("lm-team").value;
    document.querySelector("#pl-modal .modal-close").click();
    switchTab("roster");
  });
}
// QR codes: a small library, loaded only when a code is shown.
function loadQr() {
  if (window.QRCode) return Promise.resolve(window.QRCode);
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
    s.onload = () => ok(window.QRCode); s.onerror = no;
    document.head.appendChild(s);
  });
}
// A sign-in link from a QR code (?connect=CODE): use it, then tidy the address.
if (params.get("connect")) {
  const code = params.get("connect");
  params.delete("connect");
  history.replaceState(null, "", `${location.pathname}${params.toString() ? `?${params}` : ""}${location.hash}`);
  redeemCode(code).then(() => { store.set("ffb.owner", "1"); state.owner = null; updateOwnerLink(); if (state.week) render(); })
    .catch((e) => alert(e.message));
}
// The site owner's passphrase sign-in (acts with the ESPN sign-in saved in Netlify).
function openPassphrase() {
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">Site owner sign-in</h2></div>
    <p class="small muted">Unlocks changes on this device for 90 days. Only the passphrase saved in Netlify works.</p>
    <form id="owner-form" class="owner-form"><input id="owner-pass" type="password" autocomplete="current-password" placeholder="Passphrase" required>
      <button type="submit">Sign in</button></form><p id="owner-msg" class="small"></p>`);
  $("owner-pass").focus();
  $("owner-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("owner-msg"), btn = e.target.querySelector("button");
    btn.disabled = true; msg.textContent = "Checking…";
    try {
      const r = await fetch("/api/roster/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ passphrase: $("owner-pass").value }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || "Couldn't sign in.");
      afterSignIn();
    } catch (err) { msg.textContent = err.message; btn.disabled = false; }
  });
}
// ---------- Waivers ----------
const waiverRankOf = (teamId) => state.base.raw.teams?.find((t) => String(t.id) === String(teamId))?.waiverRank || null;
const waiverPlace = (teamId) => { const r = waiverRankOf(teamId); return r ? `${ordinal(r)} of ${Object.keys(state.base.teams).length}` : ""; };
const fmtWhen = (ms) => new Date(ms).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
// Next waiver run: the soonest clear time among players on waivers now.
function nextWaiverRun() {
  const fa = state.week ? faData() : null;
  const times = (fa && !fa.error ? fa.players : []).filter((p) => p.status === "W" && p.waiverDate > Date.now()).map((p) => p.waiverDate);
  return times.length ? Math.min(...times) : null;
}
const waiverDays = () => (state.base.raw.settings?.acquisitionSettings?.waiverProcessDays || []).map((d) => d[0] + d.slice(1, 3).toLowerCase()).join(", ");
// Your pending claims and trade offers (owner only; ESPN keeps claims private).
function ensurePending() {
  if (!actTeam()) return null;
  if (state.demo) return demoPending();
  const k = ownerKey(), c = state.pending;
  if (c?.key === k && c.data && Date.now() - c.at < 60e3) return c.data;
  if (c?.loading !== k) {
    state.pending = { ...(c?.key === k ? c : {}), loading: k };
    const q = new URLSearchParams({ leagueId: state.base.raw?.id || state.leagueId || "", season: state.base.season });
    fetch(`/api/roster/pending?${q}`).then((r) => r.json()).then((d) => { state.pending = { key: k, at: Date.now(), data: d.pending ? d : { pending: [], error: d.message } }; })
      .catch(() => { state.pending = { key: k, at: Date.now(), data: { pending: [], error: "Couldn't load pending moves." } }; })
      .finally(() => {
        if (["transactions", "roster"].includes(state.tab)) render();
        if (state.pdModal && !$("pl-modal").hidden && $("pl-modal-body").querySelector(".pd-pop")) openPendingModal();
      });
  }
  return c?.key === k ? c.data : null;
}
// Demo: a few made-up claims so the layout (and reordering) can be seen.
function demoPending() {
  if (state.demoPending) return state.demoPending;
  const fa = faData(), me = actTeam(), side = state.week.sides.find((x) => String(x.teamId) === me);
  const adds = (fa?.players || []).filter((p) => p.status === "W").slice(0, 3), drop = side?.bench.slice(-1)[0];
  if (!adds.length || !drop) return { pending: [] };
  return (state.demoPending = { pending: adds.map((add, i) => ({ id: `demo${i}`, type: "WAIVER", status: "PENDING", teamId: Number(me), bid: 0, subOrder: i + 1, process: add.waiverDate,
    items: [{ playerId: add.id, type: "ADD", to: Number(me), info: [add.name, add.posId, add.proId] }, { playerId: drop.id, type: "DROP", from: Number(me), info: [drop.name, drop.posId, drop.proId] }] })) });
}
// Your claims in the order ESPN will try them: higher bids first (budget leagues), then your order,
// then oldest first for claims you've never reordered. Trades keep their place after the claims.
const usesFaab = () => !!state.base.raw.settings?.acquisitionSettings?.isUsingAcquisitionBudget;
function claimSort(a, b) {
  return (usesFaab() ? (b.bid || 0) - (a.bid || 0) : 0) || (a.subOrder ?? 999) - (b.subOrder ?? 999) || (a.proposed || 0) - (b.proposed || 0);
}
const sortPending = (list) => [...list.filter((t) => t.type === "WAIVER").sort(claimSort), ...list.filter((t) => t.type !== "WAIVER")];
// Move a claim one place up (-1) or down (+1). Shown right away; ESPN gets the whole new order.
async function moveClaim(id, dir) {
  const P = ensurePending(), me = actTeam();
  const t = P?.pending?.find((x) => String(x.id) === id);
  if (!t) return;
  const list = P.pending.filter((x) => x.type === "WAIVER" && x.teamId === t.teamId).sort(claimSort);
  const i = list.indexOf(t), j = i + dir;
  if (j < 0 || j >= list.length || (usesFaab() && (list[j].bid || 0) !== (t.bid || 0))) return;
  [list[i], list[j]] = [list[j], list[i]];
  const before = list.map((x) => x.subOrder);
  list.forEach((x, k) => { x.subOrder = k + 1; });
  repaintPending();
  try { await sendMove("reorder", { teamId: Number(me), order: list.map((x) => String(x.id)) }); }
  catch (err) {
    list.forEach((x, k) => { x.subOrder = before[k]; });
    state.pending = null; repaintPending();
    showModal(`<div class="pm-head"><h2 id="pl-modal-title">Claim order</h2></div><p class="neg">${esc(err.message)}</p>`);
  }
}
// Redraw whatever is showing pending moves.
function repaintPending() {
  const body = $("pl-modal-body");
  if (!$("pl-modal").hidden && body.querySelector(".pd-pop")) {
    if (body.querySelector('[data-pdk="claims"]')) chipPopup("claims", state.rosterTeam || actTeam(), state.week.sides.find((x) => String(x.teamId) === String(state.rosterTeam || actTeam())));
    else if (state.pdModal) openPendingModal();
  }
  if (["transactions", "roster"].includes(state.tab)) render();
}
document.addEventListener("click", (e) => {
  const w = e.target.closest(".wr-last[data-wrun]");
  if (w) openWaiverRun(0);
  const b = e.target.closest("[data-claim-move]");
  if (b) moveClaim(b.dataset.claimMove, Number(b.dataset.dir));
});
// Cancel a pending claim, withdraw a trade offer you sent, or decline one you got.
function cancelPending(t, kind, label) {
  const me = actTeam();
  moveDialog(label, `<p class="small muted">${kind === "trade-in" ? "The other manager is told you declined." : "Nothing else on your roster changes."}</p>`, label,
    () => sendMove("cancel", { teamId: Number(me), txId: t.id, kind }), kind === "trade-in" ? "Declined on ESPN" : "Canceled on ESPN");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cancel]");
  if (!b) return;
  const P = ensurePending(), t = P?.pending?.find((x) => String(x.id) === b.dataset.cancel);
  if (t) cancelPending(t, b.dataset.kind, b.dataset.label);
});
// One pending move as a card row.
function pendingRow(t, mine) {
  const nm = (i) => (i.info ? `${plink(i.playerId, i.info[0])} <span class="muted small">${POS[i.info[1]] || ""}</span>` : `Player ${esc(i.playerId)}`);
  const fa = faData(), clears = (id) => fa?.players?.find((p) => String(p.id) === String(id))?.waiverDate;
  if (/TRADE/.test(t.type)) {
    const me = (t.items || []).some((i) => mine.includes(i.from)) ? mine.find((m) => t.items.some((i) => i.from === m)) : mine[0];
    const other = (t.items || []).map((i) => (i.from === me ? i.to : i.from)).find((x) => x != null && x !== me);
    const sent = t.items.filter((i) => i.from === me).map(nm).join(", "), got = t.items.filter((i) => i.to === me).map(nm).join(", ");
    const outgoing = mine.includes(t.teamId);
    const kind = outgoing ? "trade-out" : "trade-in", label = outgoing ? "Withdraw offer" : "Decline offer";
    return `<div class="pd-row"><span class="pd-kind trade">Trade</span><div class="pd-main">
      <div>${outgoing ? "Offer to" : "Offer from"} <strong>${esc(team(other).name)}</strong></div>
      <div class="small">You send ${sent || "–"} · you get ${got || "–"}</div>
      <div class="muted small">${t.expires ? `Expires ${fmtWhen(t.expires)}` : esc(t.status || "Pending")}</div></div>
      <button type="button" class="pd-cancel" data-cancel="${esc(t.id)}" data-kind="${kind}" data-label="${label}">${outgoing ? "Withdraw" : "Decline"}</button></div>`;
  }
  const adds = (t.items || []).filter((i) => i.type === "ADD"), drops = (t.items || []).filter((i) => i.type === "DROP");
  const when = t.process || (adds[0] && clears(adds[0].playerId)) || nextWaiverRun();
  const faab = usesFaab();
  // Claim order: number, and arrows when there's more than one.
  const queue = t.type === "WAIVER" ? (ensurePending()?.pending || []).filter((x) => x.type === "WAIVER" && x.teamId === t.teamId).sort(claimSort) : [];
  const qi = queue.indexOf(t), canSwap = (j) => queue[j] && (!faab || (queue[j].bid || 0) === (t.bid || 0));
  const order = queue.length > 1 && qi >= 0 ? `<span class="pd-order"><button type="button" data-claim-move="${esc(t.id)}" data-dir="-1" ${canSwap(qi - 1) ? "" : "disabled"} aria-label="Move up">▲</button><b>${qi + 1}</b><button type="button" data-claim-move="${esc(t.id)}" data-dir="1" ${canSwap(qi + 1) ? "" : "disabled"} aria-label="Move down">▼</button></span>` : "";
  return `<div class="pd-row">${order}<span class="pd-kind ${t.type === "WAIVER" ? "wv" : ""}">${t.type === "WAIVER" ? "Claim" : "Add"}</span><div class="pd-main">
    <div>${adds.length ? `<span class="pos">+</span> ${adds.map(nm).join(", ")}` : ""}${drops.length ? ` <span class="neg">−</span> ${drops.map(nm).join(", ")}` : ""}</div>
    <div class="muted small">${when ? `Processes ${fmtWhen(when)}` : "Processes at the next waiver run"}${faab && t.bid != null ? ` · bid $${t.bid}` : ""}</div></div>
    <button type="button" class="pd-cancel" data-cancel="${esc(t.id)}" data-kind="claim" data-label="Cancel claim">Cancel</button></div>`;
}
const claimHint = (list) => (list.filter((t) => t.type === "WAIVER").length > 1 ? `<p class="muted small pd-hint">Claims process top to bottom: #1 is tried first.${usesFaab() ? " Higher bids still go first; arrows reorder claims with the same bid." : ""}</p>` : "");
// Popup with your pending moves (Roster tab button). Fills in when the list arrives.
function openPendingModal() {
  const me = actTeam();
  if (!me) return;
  const P = ensurePending(), next = nextWaiverRun();
  state.pdModal = true;
  showModal(`<div class="pm-head">${logoImg(team(me), 44)}<div><h2 id="pl-modal-title">Pending moves</h2>
      <div class="muted small">${esc(team(me).name)}${waiverPlace(me) ? ` · ${waiverPlace(me)} in waiver order` : ""}${next ? ` · next waiver run ${fmtWhen(next)}` : ""}</div></div></div>
    <div class="pd-pop" data-pdk="all">${!P ? `<div class="loading small"><span class="spinner"></span> Loading from ESPN…</div>`
      : P.error && !P.pending.length ? `<p class="muted small">${esc(P.error)}</p>`
      : P.pending.length ? `${sortPending(P.pending).map((t) => pendingRow(t, (P.teams || [Number(me)]).map(Number))).join("")}${claimHint(P.pending)}`
      : `<p class="muted">No pending claims or trade offers.</p>`}</div>`);
}

// One waiver run: every claim in the order ESPN processed it, won or missed (misses only for the owner).
const WAIVER_FAIL = {
  FAILED_INVALIDPLAYERSOURCE: "Player already taken", FAILED_PLAYERALREADYDROPPED: "Drop player already gone", FAILED_ROSTERLIMIT: "Roster full",
  FAILED_AUCTIONBUDGETEXCEEDED: "Over budget", FAILED_ROSTERLOCK: "Roster locked", FAILED_POSITIONLIMIT: "Position limit", FAILED_TRADELOCK: "Player in a trade",
};
const failText = (s) => WAIVER_FAIL[s] || (s || "").replace(/^FAILED_?/, "").toLowerCase().replace(/^./, (x) => x.toUpperCase()) || "Not processed";
async function openWaiverRun(at) {
  const title = `<div class="pm-head"><h2 id="pl-modal-title">${ic("list-numbers")} Waiver results</h2></div>`;
  showModal(`${title}<div class="loading small"><span class="spinner"></span> Loading from ESPN…</div>`);
  let d;
  try {
    if (state.demo) d = demoWaiverRun();
    else {
      const r = await fetch(`/api/roster/waivers?${new URLSearchParams({ leagueId: String(state.base.raw?.id || state.leagueId || ""), season: state.base.season, at: String(at || "") })}`);
      d = await r.json();
      if (!r.ok) throw new Error(d.message || "Couldn't load the waiver results.");
    }
  } catch (e) { return showModal(`${title}<div class="banner">${esc(e.message)}</div>`); }
  const me = myTeamId();
  const nm = (i) => (i.info ? `${plink(i.playerId, i.info[0])} <span class="muted small">${POS[i.info[1]] || ""}</span>` : `Player ${esc(i.playerId)}`);
  const rows = d.claims.map((c, k) => {
    const add = c.items.filter((i) => i.type === "ADD"), drop = c.items.filter((i) => i.type === "DROP"), won = c.status === "EXECUTED";
    return `<div class="wr-row ${won ? "won" : "lost"} ${String(c.teamId) === String(me) ? "me" : ""}"><span class="wr-n">${k + 1}</span>${logoImg(team(c.teamId), 26)}
      <div class="pd-main"><div><strong>${esc(team(c.teamId).name)}</strong>${c.bid != null ? ` <span class="muted small">$${c.bid}</span>` : ""}</div>
        <div class="small">${add.length ? `<span class="pos">+</span> ${add.map(nm).join(", ")}` : ""}${drop.length ? ` <span class="neg">−</span> ${drop.map(nm).join(", ")}` : ""}</div></div>
      <span class="wr-st">${won ? `<span class="pos">✓ Won</span>` : `<span class="neg">✗ ${esc(failText(c.status))}</span>`}</span></div>`;
  }).join("");
  const won = d.claims.filter((c) => c.status === "EXECUTED").length;
  showModal(`<div class="pm-head"><div><h2 id="pl-modal-title">${ic("list-numbers")} Waiver results</h2><div class="muted small">${d.at ? fmtWhen(d.at) : ""}${d.claims.length ? ` · ${won} won${d.owner ? ` · ${d.claims.length - won} missed` : ""}` : ""}</div></div></div>
    ${d.claims.length ? `<p class="muted small">In the order ESPN processed them.</p><div class="wr-list">${rows}</div>` : `<p class="muted">No processed claims found for that run.</p>`}
    ${d.hidden ? `<p class="muted small">${d.hidden} claim${d.hidden === 1 ? "" : "s"} that didn't go through ${d.hidden === 1 ? "is" : "are"} hidden. Sign in to see yours.</p>` : ""}`);
}
// Demo: a made-up run from this week's waiver players.
function demoWaiverRun() {
  const fa = faData(), ids = Object.keys(state.base.teams);
  const pl = (fa?.players || []).slice(0, 6);
  const fails = ["FAILED_INVALIDPLAYERSOURCE", "FAILED_ROSTERLIMIT"];
  return { owner: true, at: Date.now() - 6 * 3600e3, hidden: 0, claims: pl.map((p, k) => ({ id: `w${k}`, teamId: Number(ids[(k * 3) % ids.length]), status: k === 2 || k === 4 ? fails[k % 2] : "EXECUTED", bid: null,
    items: [{ playerId: p.id, type: "ADD", info: [p.name, p.posId, p.proId] }] })) };
}

// Transactions tab: next waiver run, your pending moves (owner) and the waiver order.
function waiverSection() {
  const teams = (state.base.raw.teams || []).filter((t) => t.waiverRank).sort((a, b) => a.waiverRank - b.waiverRank);
  if (!teams.length) return "";
  const next = nextWaiverRun(), days = waiverDays(), me = actTeam();
  const P = me ? ensurePending() : null;
  const pending = !me ? "" : `<div class="card pd-card"><div class="pd-head"><strong>Your pending moves</strong></div>${
    !P ? `<div class="loading small"><span class="spinner"></span> Loading…</div>`
    : P.error && !P.pending.length ? `<p class="muted small">${esc(P.error)}</p>`
    : P.pending.length ? `${sortPending(P.pending).map((t) => pendingRow(t, (P.teams || [Number(me)]).map(Number))).join("")}${claimHint(P.pending)}`
    : `<p class="muted small">No pending claims or trade offers.</p>`}</div>`;
  return `<div class="section-head"><h2>Waivers</h2><span class="muted small">${next ? `Next run ${fmtWhen(next)}` : "Next run: overnight"}${days ? ` · runs ${days}` : ""}</span><button type="button" class="wr-last" data-wrun="">Last run results ›</button></div>
    ${pending}
    <div class="card wv-order"><div class="pd-head"><strong>Waiver order</strong>${me && waiverPlace(me) ? ` <span class="muted small">You're ${waiverPlace(me)}</span>` : ""}</div>
      <ol>${teams.map((t) => `<li class="${myRow(t.id)}"><span class="wv-rk">${t.waiverRank}</span>${logoImg(team(t.id), 20)}<span>${esc(team(t.id).name)}</span></li>`).join("")}</ol></div>`;
}

// The team you can make moves for right now: signed in as owner, current week (null otherwise).
function actTeam() {
  const own = ensureOwner();
  // Any week from this one on: a pickup or drop takes effect right away whichever week is on screen.
  if (!own?.signedIn || !state.week || state.week.week < state.base.current) return null;
  const t = state.demo ? myTeamId() || own.teams?.[0] : own.teams?.[0];
  return t != null ? String(t) : null;
}
// After any move: reload this week straight from ESPN (no caches) and redraw.
async function refreshAfterMove() {
  const wk = state.week.week;
  try { state.week = await getWeek(wk, true, true); } catch { /* keep what we have */ }
  state.fa = {}; state.live = null; state.lcMoves = null; state.pending = null;
  render();
}
async function sendMove(route, body) {
  if (state.demo) return;
  const r = await fetch(`/api/roster/${route}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ leagueId: state.base.raw?.id || state.leagueId, season: state.base.season, ...body }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`);
}
// Who has a player right now (this week's rosters): a team id, null if he's available, undefined
// while rosters are still loading.
function rosterOwnerOf(id) {
  const w = state.weekCache?.[state.base.current];
  if (!w?.sides) return undefined;
  if (state.ownerMapFor !== w) {
    state.ownerMap = new Map(w.sides.flatMap((sd) => sd.players.map((p) => [String(p.id), String(sd.teamId)])));
    state.ownerMapFor = w;
  }
  return state.ownerMap.get(String(id)) ?? null;
}
const posIdOf = (pos) => Number(Object.keys(POS).find((k) => POS[k] === pos)) || null;
const proIdOf = (abbr) => Number(Object.keys(PRO).find((k) => PRO[k] === abbr)) || null;
// Owner-only quick actions next to a player: + to add (yellow when he's on waivers) if he's available,
// ⇄ to put him in the mock trade if another team has him. Nothing for your own players.
function moveBtns(p, big = false) {
  const me = actTeam();
  if (!me || p?.id == null) return "";
  const own = rosterOwnerOf(p.id);
  if (own === undefined || own === me) return "";
  const nm = esc(p.name || "");
  if (own === null) {
    const wv = faData()?.players?.find((x) => String(x.id) === String(p.id))?.status === "W";
    return `<button type="button" class="add-btn ${big ? "" : "sm"} ${wv ? "wv" : ""}" data-add="${esc(p.id)}" data-nm="${nm}" data-pos="${esc(p.posId ?? "")}" data-pro="${esc(p.proId ?? "")}" title="${wv ? "Claim" : "Add"} ${nm}">${big ? `+ ${wv ? "Claim" : "Add"}` : "+"}</button>`;
  }
  return `<button type="button" class="trade-btn ${big ? "" : "sm"}" data-trade="${esc(p.id)}" title="Trade for ${nm} (${esc(team(own).abbrev || "")})">${big ? "⇄ Trade" : "⇄"}</button>`;
}
// ---------- Compare players (player card) ----------
// Compare from a card: with other cards already open it compares them; with just one open it asks which of
// your players to compare against, opens that card too, and shows the comparison: season and weekly
// numbers, how each would fit your lineup, who to drop to add him, or what to offer in a trade.
const hideCmp = () => { const c = $("cmp-modal"); if (c) { c.hidden = true; state.cmpIds = null; } };
function showCmp(html) {
  const c = $("cmp-modal");
  $("cmp-body").innerHTML = html;
  c.hidden = false;
  c.querySelector(".modal-card").scrollTop = 0;
}
function startCompare(baseId) {
  const open = (state.cards || []).filter((c) => c !== baseId);
  if (open.length) openCompare([baseId, ...open].slice(0, 3));
  else openComparePicker(baseId);
}
// "Compare other": the popups tuck away into a bar at the bottom ("Compare with Josh Allen · QB · BUF"). It stays
// through every screen until you tap a player (his name anywhere) or close it, then both cards and the comparison open.
function startPick(baseId) {
  baseId = String(baseId);
  const d = state.playerCache?.[baseId]?.data?.player || {};
  hideCmp();
  closeStage();
  document.querySelector("#pl-modal .modal-close")?.click(); // closes the cards; the bar keeps who we're comparing
  state.cmpPick = { id: baseId, name: d.name || "this player", pos: POS[d.posId] || "", team: PRO[d.proId] || "" };
  paintPickBar();
}
function endPick() { state.cmpPick = null; paintPickBar(); }
function paintPickBar(note) {
  const c = state.cmpPick;
  let bar = $("cmp-bar");
  document.body.classList.toggle("cmp-picking", !!c);
  if (!c) { bar?.remove(); return; }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "cmp-bar";
    bar.addEventListener("click", (e) => { if (e.target.closest("[data-pick-cancel]")) endPick(); });
    document.body.appendChild(bar);
  }
  bar.innerHTML = `<span class="cb-ico">${ic("scale")}</span><span class="cb-text"><strong>Compare with ${esc(c.name)}</strong><span class="cb-sub">${esc(note || [c.pos, c.team].filter(Boolean).join(" · ") + " · tap any player to compare")}</span></span><button type="button" class="cb-x" data-pick-cancel aria-label="Cancel comparing">×</button>`;
}
async function finishPick(pickId) {
  const c = state.cmpPick;
  if (!c) return;
  pickId = String(pickId);
  if (pickId === c.id) { paintPickBar("That's the same player: pick someone else"); return; }
  endPick();
  if (wideStage()) return openStage([c.id, pickId]);
  await openPlayer(c.id);
  await openPlayer(pickId);
  openCompare([c.id, pickId]);
}
const cmpMe = () => String(myTeamId() || state.rosterTeam || "");
const cmpWeek = () => ensureCurrentRosters() || state.weekCache?.[state.base.current] || state.week;
function openComparePicker(baseId) {
  const wk = cmpWeek(), me = cmpMe(), side = wk?.sides?.find((x) => String(x.teamId) === me);
  const name = state.playerCache?.[baseId]?.data?.player?.name || "this player";
  const head = `<div class="pm-head"><div><h2 id="cmp-title">${ic("scale")} Compare ${esc(name)}</h2><div class="muted small">Pick a player from your roster, or</div></div></div>
    <button type="button" class="cmp-other" data-cmp-other="${esc(baseId)}">${ic("search")} Compare other <span class="muted small">pick any player from another screen</span></button>`;
  if (!side) return showCmp(`${head}<p class="muted">Star your team (☆ on the Roster tab) or sign in so the site knows which roster is yours.</p>`);
  const row = (p) => `<button type="button" class="cmp-pick" data-cmp-pick="${esc(p.id)}"><span class="sp ro">${p.slotId === BENCH ? "BE" : esc(SLOT[p.slotId] || p.slot)}</span>${headshot(p, 32)}
      <span class="cp-main"><strong>${esc(p.name)}</strong><span class="muted small">${esc(p.pos)} · ${esc(PRO[p.proId] || "")}${injBadge(p)}</span></span>
      <span class="cp-nums"><b>${f1(p.proj)}</b><small>${p.seasonAvg != null ? `${f1(p.seasonAvg)} ppg` : "proj"}</small></span></button>`;
  const grp = (t, l) => (l.length ? `<div class="ct-group">${t}</div>${l.map(row).join("")}` : "");
  const others = side.players.filter((p) => String(p.id) !== String(baseId));
  showCmp(`${head}<div class="cmp-picks">${grp("Starters", others.filter((p) => p.starter))}${grp("Bench", others.filter((p) => !p.starter && p.slotId !== IR))}${grp("IR", others.filter((p) => p.slotId === IR))}</div>`);
  $("cmp-body").querySelectorAll("[data-cmp-pick]").forEach((b) => b.addEventListener("click", async () => {
    const id = b.dataset.cmpPick;
    if (wideStage()) return openStage([String(baseId), id]);
    await openPlayer(id);
    openCompare([String(baseId), id]);
  }));
}
// On wide screens (1300px+) two players compare with both cards on screen and the comparison between them.
const wideStage = () => DESK.matches && innerWidth >= 1300;
const stageOpen = () => !!$("cmp-stage") && !$("cmp-stage").hidden;
function closeStage() {
  const st = $("cmp-stage");
  if (!st || st.hidden) return;
  st.hidden = true;
  st.innerHTML = "";
  state.stageIds = null;
  document.body.classList.remove("modal-open");
}
async function openStage(ids) {
  ids = ids.slice(0, 2).map(String);
  hideCmp();
  if (!$("pl-modal").hidden) document.querySelector("#pl-modal .modal-close").click();
  let st = $("cmp-stage");
  if (!st) {
    st = document.createElement("div");
    st.id = "cmp-stage";
    st.hidden = true;
    st.addEventListener("click", (e) => {
      const other = e.target.closest("[data-cmp-other]");
      if (other) { startPick(other.dataset.cmpOther); return; }
      if (e.target === st || e.target.closest(".stg-x")) closeStage();
    });
    document.body.appendChild(st);
  }
  const load = `<div class="loading small"><span class="spinner"></span> Loading…</div>`;
  st.innerHTML = `<div class="stg-card" id="stg-a">${load}</div><div class="stg-cmp"><button type="button" class="stg-x" aria-label="Close comparison">×</button><div id="stg-body">${load}</div></div><div class="stg-card" id="stg-b">${load}</div>`;
  st.hidden = false;
  document.body.classList.add("modal-open");
  state.stageIds = ids;
  ensureValues(); ensureUsage();
  const cache = (state.playerCache ||= {});
  await Promise.all(ids.map(async (id) => {
    const hit = cache[id];
    if (hit && Date.now() - hit.at < 60000) return;
    try { cache[id] = { at: Date.now(), data: await fetchPlayer(id) }; } catch { /* that card shows an error */ }
  }).concat(weeklyReady()));
  if (!stageOpen() || state.stageIds !== ids) return;
  ids.forEach((id, i) => {
    const el = $(i ? "stg-b" : "stg-a");
    if (!cache[id]?.data) { el.innerHTML = `<div class="banner">Couldn't load that player.</div>`; return; }
    renderPlayerModal(cache[id].data, null, { body: el, st: { pmTab: "overview" }, stage: true, alive: () => stageOpen() && state.stageIds === ids });
  });
  renderCompare(ids, $("stg-body"));
}
async function openCompare(ids) {
  ids = [...new Set(ids.map(String))].slice(0, 3);
  if (wideStage() && ids.length === 2) return openStage(ids);
  state.cmpIds = ids;
  showCmp(`<div class="pm-head"><h2 id="cmp-title">${ic("scale")} Compare players</h2></div><div class="loading small"><span class="spinner"></span> Loading their seasons…</div>`);
  ensureValues(); ensureUsage();
  const cache = (state.playerCache ||= {});
  await Promise.all(ids.map(async (id) => {
    const hit = cache[id];
    if (hit && Date.now() - hit.at < 60000) return;
    try { cache[id] = { at: Date.now(), data: await fetchPlayer(id) }; } catch { /* that column shows what it can */ }
  }).concat(weeklyReady()));
  if (state.cmpIds !== ids || $("cmp-modal").hidden) return;
  renderCompare(ids);
}
function cmpRow(id, wk) {
  for (const sd of wk?.sides || []) { const p = sd.players.find((x) => String(x.id) === String(id)); if (p) return { ...p, ownerId: String(sd.teamId) }; }
  const f = faData()?.players?.find((x) => String(x.id) === String(id));
  return f ? { ...faRow(f, state.week), ownerId: null } : null;
}
// Everything the comparison needs about one player.
function cmpModel(id, wk) {
  const d = state.playerCache?.[id]?.data, pl = d?.player || {}, row = cmpRow(id, wk) || {};
  const posId = row.posId ?? pl.posId, weeks = d?.weeks || [], pts = weeks.map((w) => w.pts);
  const total = d?.seasonPts ?? (pts.length ? sum(pts) : row.seasonPts ?? null), gp = pts.length;
  const u = usageOf(Number(id)), cur = state.base.current, nfl = state.week?.nfl, proId = row.proId ?? pl.proId;
  const sched = nfl?.sched?.[proId], WK = state.weekly?.data, poWk = new Set(playoffPeriods().map((x) => x.wk));
  // This week through the fantasy playoffs: opponent, matchup and ESPN's projection (0 on a bye).
  const future = [], lastWk = Math.max(state.base.weeks, ...poWk);
  for (let w = cur; w <= lastWk; w++) {
    const sp = state.base.scoringPeriodFor(w), g = sched?.[sp];
    const proj = w === cur && row.proj != null ? row.proj : WK?.players?.[id]?.j?.[sp] ?? null;
    future.push(g ? { wk: w, sp, opp: g[0], home: g[1], rank: nfl.oprk?.[posId]?.[g[0]]?.[0], proj } : { wk: w, sp, bye: !!sched, proj: sched ? 0 : proj });
  }
  const next = future.slice(0, 3).map((f) => (f.opp != null ? f : { bye: true }));
  const byWeek = Object.fromEntries(weeks.map((w) => [w.sp, w.pts]));
  const projSum = (list) => { const v = list.map((f) => f.proj).filter((x) => x != null); return v.length ? sum(v) : null; };
  return {
    id: String(id), name: row.name || pl.name || "Player", posId, pos: POS[posId] || "", proId, nfl: PRO[proId] || "",
    ownerId: row.ownerId ?? null, status: row.status || "", waiverDate: row.waiverDate || null, row, byWeek,
    total, gp, ppg: total != null && gp ? total / gp : row.seasonAvg ?? null, best: pts.length ? Math.max(...pts) : null, floor: pts.length ? Math.min(...pts) : null,
    last3: pts.length ? sum(pts.slice(-3)) / Math.min(3, pts.length) : null,
    proj: row.proj ?? null, seasonProj: d?.seasonProj ?? row.seasonProj ?? null,
    snap: u ? u.avg?.pct ?? u.last.pct : null, tgt: u && u.pos !== "QB" ? u.avg?.share ?? u.last.share : null, rush: u ? u.avg?.rush ?? u.last.rush : null,
    rz: u && u.pos !== "QB" ? u.avg?.rz ?? u.last.rz : null,
    posRank: row.posRank ?? null, pprRank: row.pprRank ?? null, own: row.own ?? null, start: row.start ?? null, value: valueOf(Number(id)),
    injury: row.injury || pl.injury || "", bye: pl.bye ?? null, next, future,
    rosProj: projSum(future), poProj: poWk.size ? projSum(future.filter((f) => poWk.has(f.wk))) : null,
    bb: boomBust(posId, byWeek, WK),
  };
}
const CMP_ELIG = { 1: [0, 7], 2: [2, 3, 23, 7], 3: [4, 3, 5, 23, 7], 4: [6, 5, 23, 7], 5: [17], 16: [16] };
// How a player would fit your lineup: the points he adds, who he'd replace, who to drop, or what to offer.
function cmpFit(x, wk) {
  const side = wk?.sides?.find((sd) => String(sd.teamId) === cmpMe());
  if (!side) return null;
  const counts = { ...state.base.slotCounts };
  const gone = (p) => WONT_PLAY.test(p.injury || "") || !!p.opp?.bye;
  const val = (p) => (gone(p) ? 0 : p.proj || 0);
  const locked = (p) => { const g = gameStatusOf(p); return !!g && (g.state === "in" || g.state === "post"); };
  const active = side.players.filter((p) => p.slotId !== IR);
  const cand = { id: `cand-${x.id}`, name: x.name, posId: x.posId, pos: x.pos, proj: x.proj ?? 0, injury: x.injury, opp: x.row?.opp || { bye: x.bye === state.week.sp }, eligible: CMP_ELIG[x.posId] || [], slotId: BENCH };
  const base = optimalLineup(active, counts, val), withX = optimalLineup([...active, cand], counts, val);
  const gain = withX.points - base.points;
  const slot = withX.lineup.find((e) => e.p.id === cand.id)?.slot ?? null;
  const baseIds = new Set(base.lineup.map((e) => e.p.id)), newIds = new Set(withX.lineup.map((e) => e.p.id));
  const displaced = base.lineup.map((e) => e.p).filter((p) => !newIds.has(p.id)).sort((a, b) => val(a) - val(b))[0] || null;
  const need = (counts[{ 1: 0, 2: 2, 3: 4, 4: 6, 5: 17, 16: 16 }[x.posId]] || 0);
  const healthy = active.filter((p) => p.posId === x.posId && !gone(p)).length;
  const longTerm = (p) => (p.seasonAvg || 0) * 0.35 + (p.proj || 0) * 0.25 + (valueOf(Number(p.id)) || 0) / 2000;
  // Who to drop: the player whose loss hurts your best lineup (with him added) the least, then the weakest long-term.
  const size = rosterSize(), open = size - active.length;
  const drops = active.filter((p) => !locked(p)).map((p) => {
    const after = optimalLineup([...active.filter((q) => q.id !== p.id), cand], counts, val).points;
    const loss = Math.max(0, withX.points - after);
    return { p, loss, score: loss * 3 + longTerm(p) };
  }).sort((a, b) => a.score - b.score).slice(0, 2);
  // Trade: your players closest in value to him, with what each does to your lineup.
  let offers = [];
  if (x.ownerId && x.value) {
    offers = active.filter((p) => valueOf(Number(p.id)) != null && !locked(p)).map((p) => {
      const v = valueOf(Number(p.id)), after = optimalLineup([...active.filter((q) => q.id !== p.id), cand], counts, val).points;
      return { p, v, net: after - base.points, gap: (v - x.value) / x.value };
    }).filter((o) => o.v >= 0.6 * x.value && o.v <= 1.5 * x.value).sort((a, b) => (b.net - a.net) || (Math.abs(a.gap) - Math.abs(b.gap))).slice(0, 3);
  }
  // The rest of the season: the same comparison for every week left, with ESPN's weekly projections (byes
  // count as zero, players it has no numbers for use their points per game). Fantasy playoff weeks count 1.5x.
  const b = state.base, WK = state.weekly?.data, nfl = state.week?.nfl, poWk = new Set(playoffPeriods().map((q) => q.wk));
  const wkProj = (id, proId, avg, sp) => WK?.players?.[id]?.j?.[sp] ?? (nfl?.sched?.[proId] && !nfl.sched[proId][sp] ? 0 : avg ?? 0);
  const ros = [];
  for (let w = b.current; w <= Math.max(b.weeks, ...poWk); w++) {
    const sp = b.scoringPeriodFor(w);
    const v = w === b.current ? val : (p) => (p.id === cand.id ? wkProj(x.id, x.proId, x.ppg, sp) : wkProj(p.id, p.proId, p.seasonAvg, sp));
    ros.push({ w, po: poWk.has(w), g: optimalLineup([...active, cand], counts, v).points - optimalLineup(active, counts, v).points });
  }
  const wt = (q) => (q.po ? 1.5 : 1), po = ros.filter((q) => q.po);
  const rosGain = ros.length ? sum(ros.map((q) => q.g * wt(q))) / sum(ros.map(wt)) : gain;
  const poGain = po.length ? sum(po.map((q) => q.g)) / po.length : null;
  return { gain, rosGain, poGain, ros, slot, displaced, need, healthy, open, drops, offers, side, cand, startsNow: baseIds.has(x.id) };
}
function renderCompare(ids, target) {
  const put = (h) => { if (target) target.innerHTML = h; else showCmp(h); };
  const wk = cmpWeek(), M = ids.map((id) => cmpModel(id, wk)), me = cmpMe();
  const cols = M.length;
  const pct0 = (v) => `${Math.round(v)}%`;
  const ownerOf = (m) => (m.ownerId ? (String(m.ownerId) === me ? `<strong>Your team</strong>` : esc(team(m.ownerId).name)) : m.status === "W" ? "Waivers" : "Free agent");
  // [label, value, better (hi/lo/null), format]
  const spec = [
    ["Team", (m) => `${esc(m.nfl)} · ${esc(m.pos)}`, null, null], ["On", ownerOf, null, null],
    ["Status", (m) => (m.injury ? injuryInfo(m.injury)[1] : "Healthy"), null, null],
    ["Season pts", (m) => m.total, "hi", f1], ["Games", (m) => m.gp, null, String], ["PPG", (m) => m.ppg, "hi", f1],
    ["Best week", (m) => m.best, "hi", f1], ["Floor", (m) => m.floor, "hi", f1], ["Last 3 avg", (m) => m.last3, "hi", f1],
    ["Boom %", (m) => (m.bb ? m.bb.boom * 100 : null), "hi", pct0], ["Bust %", (m) => (m.bb ? m.bb.bust * 100 : null), "lo", pct0],
    ["Proj this week", (m) => m.proj, "hi", f1], ["Proj rest of season", (m) => m.rosProj, "hi", f1], ["Proj playoff weeks", (m) => m.poProj, "hi", f1],
    ["Season proj", (m) => m.seasonProj, "hi", f1],
    ["Snap %", (m) => m.snap, "hi", pct0], ["Target %", (m) => m.tgt, "hi", pct0], ["Rush %", (m) => m.rush, "hi", pct0], ["Red zone %", (m) => m.rz, "hi", pct0],
    ["Pos rank", (m) => m.posRank, "lo", (v) => `#${Math.round(v)}`], ["PPR rank", (m) => m.pprRank, "lo", (v) => `#${Math.round(v)}`],
    ["Rostered", (m) => m.own, "hi", pct0], ["Started", (m) => m.start, "hi", pct0], ["Trade value", (m) => m.value, "hi", fmtVal],
    ["Bye", (m) => m.bye, null, (v) => `Wk ${v}`],
    ["Next 3", (m) => m.next.map((n) => (n.bye ? "BYE" : `${n.home ? "" : "@"}${esc(PRO[n.opp] || "")}${n.rank ? ` <span class="rk ${rkCls(n.rank)}">${ordinal(n.rank)}</span>` : ""}`)).join(" · "), null, null],
  ];
  const cell = (m, [, get, better, fmt], vals) => {
    const v = get(m);
    if (v == null || v === "") return `<td class="muted">–</td>`;
    if (!fmt) return `<td>${v}</td>`;
    const nums = vals.filter((x) => typeof x === "number");
    const win = better && nums.length > 1 && new Set(nums).size > 1 && v === (better === "hi" ? Math.max(...nums) : Math.min(...nums));
    return `<td class="${win ? "best" : ""}">${fmt(v)}</td>`;
  };
  const head = `<tr><th></th>${M.map((m) => `<th class="cmp-p">${headshot({ id: m.id, name: m.name, posId: m.posId, proId: m.proId }, 44)}<strong>${esc(m.name)}</strong></th>`).join("")}</tr>`;
  const season = spec.map((sp) => { const vals = M.map((m) => sp[1](m)); return `<tr><td>${sp[0]}</td>${M.map((m) => cell(m, sp, vals)).join("")}</tr>`; }).join("");
  // Weekly: points each week, the best of the group highlighted.
  const wkRows = [], cur = state.base.current, poWk = new Set(playoffPeriods().map((x) => x.wk));
  const wins = M.map(() => 0);
  for (let w = 1; w < cur; w++) {
    const v = M.map((m) => m.byWeek[w]), nums = v.filter((x) => x != null), top = nums.length > 1 ? Math.max(...nums) : null;
    if (top != null && new Set(nums).size > 1) v.forEach((x, i) => { if (x === top) wins[i]++; });
    if (!nums.length) continue;
    wkRows.push(`<tr><td>Wk ${w}</td>${v.map((x) => (x == null ? `<td class="muted">–</td>` : `<td class="${top != null && x === top && new Set(nums).size > 1 ? "best" : ""}">${f1(x)}</td>`)).join("")}</tr>`);
  }
  // This week and the rest of the season: opponent (colored by matchup) and ESPN's projection, or his real
  // points once this week's game is done.
  const futRows = [], futTot = M.map(() => 0);
  (M[0]?.future || []).forEach((_, i) => {
    const xs = M.map((m) => m.future[i]), wk = xs[0].wk;
    const v = xs.map((f, j) => (f.wk === cur && M[j].byWeek[f.sp] != null ? M[j].byWeek[f.sp] : f.bye ? null : f.proj));
    v.forEach((x, j) => { if (x != null) futTot[j] += x; });
    const nums = v.filter((x) => x != null), top = nums.length > 1 && new Set(nums).size > 1 ? Math.max(...nums) : null;
    futRows.push(`<tr class="cmp-fut ${wk === cur ? "cmp-cur" : ""}"><td>Wk ${wk}${poWk.has(wk) ? ` <span class="cmp-po" title="Fantasy playoffs">PO</span>` : ""}</td>${xs.map((f, j) => (f.bye ? `<td class="muted">BYE</td>`
      : `<td class="${top != null && v[j] === top ? "best" : ""}">${f.opp != null ? `<span class="rk ${rkCls(f.rank)}" title="${f.rank ? `${ordinal(f.rank)} toughest vs ${esc(M[j].pos)}s` : ""}">${f.home ? "" : "@"}${esc(PRO[f.opp] || "")}</span> ` : ""}${v[j] == null ? "–" : `<i>${f1(v[j])}</i>`}</td>`)).join("")}</tr>`);
  });
  const weekly = wkRows.length || futRows.length ? `<table class="cmp-table cmp-weeks"><thead><tr><th>Week</th>${M.map((m) => `<th>${esc(shortName(m.name))}</th>`).join("")}</tr></thead><tbody>
    ${wkRows.join("")}${wkRows.length ? `<tr class="cmp-sum"><td>Weeks won</td>${wins.map((n) => `<td>${n}</td>`).join("")}</tr>` : ""}
    ${futRows.length ? `<tr class="cmp-split"><td colspan="${M.length + 1}">Projected by ESPN · this week highlighted</td></tr>${futRows.join("")}<tr class="cmp-sum"><td>Projected</td>${futTot.map((x) => `<td>${f1(x)}</td>`).join("")}</tr>` : ""}
    </tbody></table>` : `<p class="muted small">No weekly stats yet.</p>`;

  // The verdict on each player who isn't already yours.
  const fits = M.map((m) => (String(m.ownerId) === me ? null : cmpFit(m, wk)));
  const grade = (g) => (g >= 3 ? ["Strong add", "pos"] : g >= 1 ? ["Good add", "pos"] : g >= 0.25 ? ["Depth only", ""] : ["Pass", "neg"]);
  const verdicts = M.map((m, i) => {
    const f = fits[i], mine = String(m.ownerId) === me;
    if (mine) {
      const me2 = wk?.sides?.find((sd) => String(sd.teamId) === me)?.players.find((p) => String(p.id) === m.id);
      return `<div class="cmp-v"><div class="cmp-vh">${esc(m.name)} <span class="muted small">is on your team</span></div><p class="small">${me2 ? (me2.starter ? `Starting at ${esc(SLOT[me2.slotId] || me2.slot)}.` : me2.slotId === IR ? "On your IR." : "On your bench.") : ""}</p></div>`;
    }
    if (!f) return `<div class="cmp-v"><div class="cmp-vh">${esc(m.name)}</div><p class="muted small">Star your team (☆ on the Roster tab) or sign in to see how he'd fit your lineup.</p></div>`;
    const [label, cls] = grade(f.rosGain), x = m;
    const lines = [];
    const plus = (g) => `<strong class="${g >= 1 ? "pos" : g < 0.25 ? "neg" : ""}">+${f1(Math.max(0, g))} pts</strong>`;
    lines.push(f.slot != null && f.displaced ? `This week he'd start at <strong>${esc(SLOT[f.slot])}</strong> over ${plinkNm(f.displaced, false)} (${f1(f.displaced.proj)} proj): ${plus(f.gain)}.`
      : f.slot != null ? `This week he'd fill an open <strong>${esc(SLOT[f.slot])}</strong> spot: ${plus(f.gain)}.`
      : `This week he wouldn't crack your lineup; he'd be depth behind your ${esc(x.pos)}s.`);
    lines.push(`Rest of the season: ${plus(f.rosGain)} a week to your best lineup${f.poGain != null ? `, ${plus(f.poGain)} a week in the fantasy playoffs` : ""}.`);
    if (f.displaced && x.ppg != null && f.displaced.seasonAvg != null) lines.push(`${f1(x.ppg)} PPG this year vs ${f1(f.displaced.seasonAvg)} for ${esc(shortName(f.displaced.name))}.`);
    lines.push(f.healthy <= f.need ? `You're <strong>thin at ${esc(x.pos)}</strong>: ${f.healthy} healthy for ${f.need} lineup spot${f.need === 1 ? "" : "s"}.` : `You're set at ${esc(x.pos)} (${f.healthy} healthy for ${f.need} spot${f.need === 1 ? "" : "s"}).`);
    if (x.injury) lines.push(`Injury flag: ${esc(injuryInfo(x.injury)[1])}.`);
    const nb = x.next.findIndex((n) => n.bye);
    if (nb >= 0) lines.push(`Bye in ${nb === 0 ? "week " + state.base.current : "the next " + (nb + 1) + " weeks"}.`);
    let action = "";
    if (!x.ownerId) {
      const where = x.status === "W" ? `On waivers${x.waiverDate ? `, clears ${fmtWhen(x.waiverDate)}` : ""}${waiverPlace(me) ? `; you're ${waiverPlace(me)} in the order` : ""}.` : "Free agent: available now.";
      const drop = f.open > 0 ? `<p class="small">You have an open roster spot, so no drop needed.</p>` : `<div class="cmp-drops"><div class="small"><strong>Drop one of:</strong></div>${f.drops.map((d) => `<div class="cmp-drop"><span>${plinkNm(d.p, false)} <span class="muted small">${d.p.starter ? "starter" : "bench"} · ${f1(d.p.proj)} proj${d.p.seasonAvg != null ? ` · ${f1(d.p.seasonAvg)} ppg` : ""}</span><br><span class="small ${d.loss > 0.05 ? "neg" : "muted"}">${d.loss > 0.05 ? `costs ${f1(d.loss)} pts a week` : "doesn't change your lineup"}</span></span>${actTeam() ? `<button type="button" class="cmp-do" data-cmp-add="${esc(x.id)}" data-cmp-drop="${esc(d.p.id)}">Add & drop</button>` : ""}</div>`).join("")}</div>`;
      action = `<p class="small">${where}</p>${drop}`;
    } else {
      action = `<p class="small">Owned by ${esc(team(x.ownerId).name)}.${x.value ? ` Trade value ${fmtVal(x.value)}.` : ""}</p>${f.offers.length ? `<div class="cmp-drops"><div class="small"><strong>What to offer:</strong></div>${f.offers.map((o) => `<div class="cmp-drop"><span>${plinkNm(o.p, false)} <span class="muted small">${fmtVal(o.v)}</span><br><span class="small ${Math.abs(o.gap) <= 0.15 ? "pos" : "muted"}">${Math.abs(o.gap) <= 0.15 ? "even value" : o.gap > 0 ? `you'd overpay about ${Math.round(o.gap * 100)}%` : `he's worth about ${Math.round(-o.gap * 100)}% more, so expect to add something`} · your lineup ${o.net >= 0 ? "+" : "−"}${f1(Math.abs(o.net))}</span></span>${actTeam() ? `<button type="button" class="cmp-do" data-cmp-trade="${esc(x.id)}" data-cmp-give="${esc(o.p.id)}">Build trade</button>` : ""}</div>`).join("")}</div>` : `<p class="muted small">No players on your roster are close enough in trade value to match him.</p>`}`;
    }
    return `<div class="cmp-v"><div class="cmp-vh">${esc(x.name)} <span class="cmp-badge ${cls}">${label}</span></div>${lines.map((l) => `<p class="small">${l}</p>`).join("")}${action}</div>`;
  }).join("");
  // The bottom line.
  const best = M.map((m, i) => ({ m, f: fits[i] })).filter((o) => o.f).sort((a, b) => b.f.rosGain - a.f.rosGain);
  const rg = (o) => f1(Math.max(0, o.f.rosGain));
  const bottom = !best.length ? "" : best.length > 1 && best[0].f.rosGain - best[1].f.rosGain >= 0.25
    ? `${esc(best[0].m.name)} is the better fit for your lineup the rest of the way (+${rg(best[0])} vs +${rg(best[1])} pts a week).`
    : best.length > 1 ? `They'd help your lineup about the same the rest of the way (+${rg(best[0])} and +${rg(best[1])} pts a week).`
    : `${esc(best[0].m.name)}: ${grade(best[0].f.rosGain)[0].toLowerCase()} for your lineup (+${rg(best[0])} pts a week the rest of the way).`;
  put(`<div class="pm-head"><div><h2 id="cmp-title">${ic("scale")} Compare players</h2>${bottom ? `<div class="cmp-bottom">${bottom}</div>` : ""}<button type="button" class="cmp-other sm" data-cmp-other="${esc(ids[0])}">Compare other</button></div></div>
    <h3 class="pm-sub">Fit with your team</h3><div class="cmp-vs cols-${cols}">${verdicts}</div>
    <h3 class="pm-sub">Season</h3><div class="table-wrap"><table class="cmp-table"><thead>${head}</thead><tbody>${season}</tbody></table></div>
    <h3 class="pm-sub">Week by week</h3><div class="table-wrap">${weekly}</div>
    <p class="muted small">Fit uses ESPN's projections for this week and every week left, and the best lineup your roster can field each week; the grade is the rest-of-season gain, with the fantasy playoffs counting 1.5x. Boom: a top-half starter's week at his position; bust: outside the league's starters. It's an estimate, not a promise.</p>`);
  const body = target || $("cmp-body");
  body.querySelectorAll("[data-cmp-add]").forEach((b) => b.addEventListener("click", () => {
    const m = M.find((q) => q.id === b.dataset.cmpAdd);
    hideCmp();
    openAdd(b.dataset.cmpAdd, b.dataset.cmpDrop, { name: m?.name, posId: m?.posId, proId: m?.proId });
  }));
  body.querySelectorAll("[data-cmp-trade]").forEach((b) => b.addEventListener("click", () => {
    const x = M.find((q) => q.id === b.dataset.cmpTrade), mine = actTeam();
    if (!x?.ownerId || !mine) return;
    const ta = (state.ta ||= { my: mine, a: mine, b: x.ownerId, give: [], get: [] });
    ta.a = mine; ta.b = String(x.ownerId); ta.give = [b.dataset.cmpGive]; ta.get = [x.id];
    hideCmp();
    document.querySelector("#pl-modal .modal-close").click();
    switchTab("trade");
  }));
}

// ---------- Waiver claim odds (player card) ----------
// For a player on waivers: how likely each team is to put in a claim, in waiver order. It weighs how
// often each team has claimed or picked up players this season, whether they can field the position
// this week (byes, injuries), whether he'd start for them, and how their group at that spot compares
// with the rest of the league. An estimate, not a promise.
const claimOddsBtn = (p) => (faData()?.players?.find((x) => String(x.id) === String(p.id))?.status === "W"
  ? `<button type="button" class="odds-btn" data-wvodds="${esc(p.id)}">${ic("chart-bar")} Claim odds</button>` : "");
document.addEventListener("click", (e) => { const b = e.target.closest("[data-wvodds]"); if (b) openClaimOdds(b.dataset.wvodds); });
function claimOdds(p) {
  const pos = p.pos || POS[p.posId] || "";
  const wk = ensureCurrentRosters();
  if (!wk) return null;
  if (!state.activity) {
    state.activity = "loading";
    loadActivity().then((d) => { state.activity = d; }).catch((e) => { state.activity = { error: e.message }; })
      .finally(() => { if (state.oddsFor && !$("pl-modal").hidden && $("pl-modal-body").querySelector(".odds-pop")) openClaimOdds(state.oddsFor); });
  }
  const A = state.activity && state.activity !== "loading" && !state.activity.error ? state.activity : null;
  const sc = state.base.slotCounts || {}, slotOf = { 1: 0, 2: 2, 3: 4, 4: 6, 5: 17, 16: 16 };
  const flex = (sc[23] || 0) + (sc[3] || 0) + (sc[5] || 0);
  const need = Math.max(1, (sc[slotOf[p.posId]] || 0) + ([2, 3, 4].includes(p.posId) ? Math.round(flex / 2) : 0) + (p.posId === 1 ? sc[7] || 0 : 0));
  const canPlay = (x) => !x.opp?.bye && !WONT_PLAY.test(x.injury || "") && x.slotId !== IR;
  const weeks = Math.max(1, state.base.current - 1);
  const rows = (state.base.raw.teams || []).filter((t) => t.waiverRank).sort((a, b) => a.waiverRank - b.waiverRank).map((t) => {
    const side = wk.sides.find((x) => String(x.teamId) === String(t.id));
    const healthy = (side?.players || []).filter((x) => x.posId === p.posId && canPlay(x)).sort((a, b) => (b.proj || 0) - (a.proj || 0));
    const moves = A ? A.moves.filter((m) => String(m.teamId) === String(t.id) && (m.kind === "waiver" || m.kind === "freeagent")) : [];
    return { id: String(t.id), rank: t.waiverRank, healthy: healthy.length, kth: healthy[need - 1]?.proj ?? 0, strength: sum(healthy.slice(0, need), (x) => x.proj || 0),
      rate: sum(moves, (m) => (m.kind === "waiver" ? 1 : 0.5)) / weeks, claims: moves.filter((m) => m.kind === "waiver").length, adds: moves.filter((m) => m.kind === "freeagent").length };
  });
  const maxRate = Math.max(0.5, ...rows.map((r) => r.rate));
  const avg = sum(rows, (r) => r.strength) / Math.max(1, rows.length);
  const proj = p.proj || 0;
  // Trade value (FantasyCalc): how he ranks among every rostered player, and how he compares with the
  // least valuable bench player each team could drop for him. A valuable enough player gets claimed as a
  // stash whether or not he helps anyone this week.
  ensureValues();
  const v = valueOf(Number(p.id)) || 0;
  const rostered = wk.sides.flatMap((s) => s.players.map((x) => valueOf(Number(x.id)) || 0));
  const vRank = v ? rostered.filter((x) => x > v).length / Math.max(1, rostered.length) : 1; // 0 = most valuable rostered
  const stash = v ? Math.max(0, Math.min(1, (0.75 - vRank) / 0.45)) : 0; // 1 once he'd be in the top ~30% of rostered players
  for (const r of rows) {
    const side = wk.sides.find((x) => String(x.teamId) === r.id);
    const cut = Math.min(...(side?.players || []).filter((x) => !x.starter && x.slotId !== IR).map((x) => valueOf(Number(x.id)) || 0), Infinity);
    const better = v && Number.isFinite(cut) ? Math.max(0, Math.min(1, (v - cut) / Math.max(400, v * 0.5))) : 0; // worth more than their worst bench player?
    const act = A ? 0.25 + 0.75 * Math.min(1, r.rate / maxRate) : 0.6; // how busy they are on the wire
    const gap = r.healthy < need ? 1 : r.healthy === need ? 0.55 : 0.2; // can they field the spot this week?
    const upg = 1 / (1 + Math.exp(-(proj - r.kth) / 2.5)); // would he start for them?
    const weak = Math.max(0, Math.min(1, 0.5 + (avg - r.strength) / Math.max(5, avg))); // their group vs the league
    const now = 0.45 * upg + 0.3 * gap + 0.25 * weak; // this week's need
    const hold = stash * better; // worth stashing over someone on their bench
    // A high-value player gets claimed even by quieter teams.
    r.pct = Math.max(2, Math.min(95, Math.round(100 * (act + (1 - act) * hold * 0.7) * Math.max(now, hold))));
    r.why = [hold > 0.5 && hold >= now ? "worth a stash" : r.healthy < need ? `short at ${pos}` : upg > 0.6 ? `he'd start` : "", weak > 0.62 ? `thin ${pos} group` : weak < 0.35 ? `deep at ${pos}` : "",
      A ? `${r.claims} claim${r.claims === 1 ? "" : "s"} · ${r.adds} add${r.adds === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
  }
  return { rows, value: v, loadingActivity: !A && state.activity === "loading" };
}
function openClaimOdds(id) {
  state.oddsFor = String(id);
  const p = faData()?.players?.find((x) => String(x.id) === String(id));
  const pos = p ? p.pos || POS[p.posId] || "" : "";
  const head = `<div class="ct-head"><button type="button" class="ct-back" id="odds-back" aria-label="Back to the player">‹</button><div><h2 id="pl-modal-title">${ic("chart-bar")} Claim odds</h2>
    ${p ? `<div class="muted small">${esc(p.name)} · ${esc(pos)} · proj ${f1(p.proj)}${p.waiverDate ? ` · clears ${fmtWhen(p.waiverDate)}` : ""}</div>` : ""}</div></div>`;
  const back = () => $("odds-back")?.addEventListener("click", () => { state.oddsFor = null; openPlayer(id); });
  if (!p) { showModal(`${head}<p class="muted">He isn't on waivers anymore.</p>`); back(); return; }
  const O = claimOdds(p);
  if (!O) { showModal(`${head}<div class="odds-pop"><div class="loading small"><span class="spinner"></span> Loading rosters…</div></div>`); back(); setTimeout(() => { if (state.oddsFor === String(id) && !$("pl-modal").hidden) openClaimOdds(id); }, 800); return; }
  const me = String(myTeamId() || "");
  const mine = O.rows.findIndex((r) => r.id === me);
  const reach = mine > 0 ? O.rows.slice(0, mine).reduce((x, r) => x * (1 - r.pct / 100), 1) : null;
  showModal(`${head}<div class="odds-pop">
    ${reach != null ? `<p class="odds-reach">Chance nobody ahead of you claims him: <strong>${Math.round(reach * 100)}%</strong></p>` : mine === 0 ? `<p class="odds-reach">You're first in the waiver order. He's yours if you claim him.</p>` : ""}
    <ol class="odds-list">${O.rows.map((r) => `<li class="${r.id === me ? "me" : ""}"><span class="wv-rk">${r.rank}</span>${logoImg(team(r.id), 24)}
      <div class="odds-team"><strong>${esc(team(r.id).name)}</strong><span class="muted small">${esc(r.why)}</span></div>
      <div class="odds-pct"><strong>${r.pct}%</strong><span class="odds-bar"><i style="width:${r.pct}%"></i></span></div></li>`).join("")}</ol>
    ${O.loadingActivity ? `<p class="muted small"><span class="spinner"></span> Adding each team's claim history…</p>` : ""}
    <p class="muted small">Estimates from how often each team has claimed or picked up players this season, whether they can field a ${esc(pos)} this week (byes and injuries), whether he'd start for them, and how their ${esc(pos)} group compares with the league, and his trade value${O.value ? ` (${fmtVal(O.value)})` : ""}: a valuable enough player gets claimed as a stash even when he won't play this week.</p></div>`);
  back();
}

// Put a player from another team into the mock trade, on the side opposite your team.
function goTrade(id) {
  const me = actTeam(), own = rosterOwnerOf(id);
  if (!me || !own || own === me) return;
  const ta = (state.ta ||= { my: me, a: me, b: own, give: [], get: [] });
  if (String(ta.a) !== me) { ta.a = me; ta.give = []; }
  if (String(ta.b) !== own) { ta.b = own; ta.get = []; }
  if (!ta.get.map(String).includes(String(id)) && ta.get.length < 3) ta.get.push(String(id));
  if (!$("pl-modal").hidden) document.querySelector("#pl-modal .modal-close").click();
  switchTab("trade");
  setTimeout(() => $("mock-trade")?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
}

// Shared confirm dialog: run `send`, show the result, refresh, close.
function moveDialog(title, html, goLabel, send, done) {
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${title}</h2></div>${html}
    <div class="mv-actions"><button type="button" class="mv-go" id="mv-go">${state.demo ? "Try it (demo, not sent)" : goLabel}</button><button type="button" class="mv-cancel" id="mv-cancel">Cancel</button></div>
    <p id="mv-msg" class="small"></p>`);
  const close = () => document.querySelector("#pl-modal .modal-close").click();
  $("mv-cancel").addEventListener("click", close);
  $("mv-go").addEventListener("click", async (e) => {
    const msg = $("mv-msg");
    e.target.disabled = true;
    msg.innerHTML = `<span class="spinner"></span> Sending to ESPN…`;
    try {
      await send();
      msg.innerHTML = `<span class="pos">✓ ${state.demo ? "Looks good (demo: nothing was sent)" : done}.</span>`;
      await refreshAfterMove();
      setTimeout(() => { close(); if (state.tab === "roster" && /Cancel|Withdraw|Decline/.test(title)) { if (["claims", "trades"].includes(state.chipOpen)) chipPopup(state.chipOpen, state.rosterTeam, state.week.sides.find((x) => String(x.teamId) === String(state.rosterTeam))); else if (state.pdModal) openPendingModal(); } }, 900);
    } catch (err) { msg.innerHTML = `<span class="neg">${esc(err.message)}</span>`; e.target.disabled = false; }
  });
}
function confirmDrop(teamId, p) {
  moveDialog(`Drop ${esc(p.name)}?`, `<p class="small muted">${esc(team(teamId).name)} · he goes to waivers and other teams can claim him.</p>`, "Drop on ESPN",
    () => sendMove("transaction", { teamId: Number(teamId), drop: Number(p.id) }), "Dropped on ESPN");
}
// Short summary at the top of the add/claim dialog: when it happens and where you stand.
function addSummary(p, tid, waiver) {
  if (!waiver) return `<div class="wv-sum fa"><strong>Free agent</strong> · added to your roster right away.</div>`;
  const P = ensurePending();
  const others = (P?.pending || []).filter((t) => t.type === "WAIVER").length;
  const when = p.waiverDate || nextWaiverRun();
  return `<div class="wv-sum"><strong>Waiver claim</strong>
    <div>Processes ${when ? fmtWhen(when) : "at the next waiver run"}. Nothing changes until then.</div>
    ${waiverPlace(tid) ? `<div>You're <strong>${waiverPlace(tid)}</strong> in the waiver order. If a team ahead of you claims him, your claim fails.</div>` : ""}
    ${others ? `<div>You already have ${others} pending claim${others > 1 ? "s" : ""}.</div>` : ""}</div>`;
}

// Add a free agent or claim a player off waivers, picking who (if anyone) to drop.
function openAdd(id, dropId, info = {}) {
  const tid = actTeam(), fa = faData();
  const listed = fa?.players?.find((x) => String(x.id) === String(id));
  // Not in the free-agent list the site loads (it covers the top 200): build a minimal entry.
  const raw = listed || (info.name ? { id: Number(id), name: info.name, posId: Number(info.posId) || null, proId: Number(info.proId) || null, status: "FA", proj: 0 } : null);
  if (!tid || !raw || rosterOwnerOf(id)) return;
  const p = faRow(raw, state.week), waiver = p.status === "W";
  const side = state.week.sides.find((x) => String(x.teamId) === tid);
  const roster = side?.players || [];
  const size = sum(Object.entries(state.base.slotCounts).filter(([k]) => Number(k) !== IR), ([, n]) => n);
  const full = roster.filter((x) => x.slotId !== IR).length >= size;
  const faab = !!state.base.raw.settings?.acquisitionSettings?.isUsingAcquisitionBudget;
  const order = [...roster].sort((a, b) => (a.starter - b.starter) || (a.slotId === IR) - (b.slotId === IR) || (a.proj || 0) - (b.proj || 0));
  const opt = (x) => `<label class="dr-opt ${x.locked ? "off" : ""}"><input type="radio" name="dr" value="${esc(x.id)}" ${String(x.id) === String(dropId) ? "checked" : ""} ${x.locked ? "disabled" : ""}>
    <span><strong>${esc(x.name)}</strong> <span class="muted small">${esc(x.pos)} · ${x.starter ? esc(x.slot) : x.slotId === IR ? "IR" : "Bench"} · proj ${f1(x.proj)}${x.locked ? " · locked" : ""}</span></span></label>`;
  moveDialog(`${waiver ? "Claim" : "Add"} ${esc(p.name)}`, `
    <div class="add-head">${headshot(p, 44)}<div><strong>${esc(p.name)}</strong>${injBadge(p)}<div class="muted small">${esc(p.pos)}${p.nfl ? ` · ${esc(p.nfl)}` : ""} · proj ${f1(p.proj)} in week ${state.week.week}</div></div></div>
    ${addSummary(p, tid, waiver)}
    ${waiver && faab ? `<label class="bid small">FAAB bid $ <input id="add-bid" type="number" min="0" step="1" value="0" inputmode="numeric"></label>` : ""}
    <h3 class="pm-sub">Drop</h3>
    <div class="dr-list">${full ? "" : `<label class="dr-opt"><input type="radio" name="dr" value="" ${dropId ? "" : "checked"}><span>Nobody <span class="muted small">(you have an open roster spot)</span></span></label>`}${order.map(opt).join("")}</div>`,
    waiver ? "Claim on ESPN" : "Add on ESPN",
    () => {
      const drop = document.querySelector('input[name="dr"]:checked')?.value;
      if (full && !drop) return Promise.reject(new Error("Your roster is full. Pick someone to drop."));
      return sendMove("transaction", { teamId: Number(tid), add: Number(p.id), drop: drop ? Number(drop) : null, waiver, bid: Number($("add-bid")?.value || 0) });
    },
    waiver ? "Claim submitted on ESPN" : "Added on ESPN");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add], [data-trade]");
  if (!b) return;
  e.preventDefault();
  if (b.dataset.trade) goTrade(b.dataset.trade);
  else openAdd(b.dataset.add, b.dataset.drop, { name: b.dataset.nm, posId: b.dataset.pos, proId: b.dataset.pro });
});

// A move made with the slot pills: straight to ESPN, with a note at the bottom of the screen while it
// saves ("Saving…", then "✓ Saved on ESPN" or what went wrong). moves = [[player, toSlot], …]
async function sendLineup(teamId, moves) {
  state.lineupEdit = { teamId: String(teamId), pick: null };
  const what = moves.length === 2 ? `${shortName(moves[0][0].name)} ⇄ ${shortName(moves[1][0].name)}` : `${shortName(moves[0][0].name)} → ${slotName(moves[0][1])}`;
  flash(`<span class="spinner"></span> Saving ${esc(what)}…`, "busy");
  try {
    await sendMove("lineup", { teamId: Number(teamId), sp: state.week.sp, items: moves.map(([p, to]) => ({ playerId: Number(p.id), from: p.slotId, to })) });
    flash(`✓ ${state.demo ? "Demo: not sent" : "Saved on ESPN"} · ${esc(what)}`, "ok");
    await refreshAfterMove();
  } catch (err) {
    flash(esc(err.message), "err", 6000);
    renderRoster();
  }
}
// A short note pinned near the bottom of the screen.
function flash(html, kind = "", ms = 2600) {
  let f = $("flash");
  if (!f) { f = document.createElement("div"); f.id = "flash"; f.setAttribute("role", "status"); document.body.appendChild(f); }
  clearTimeout(flash.t);
  f.className = `flash ${kind}`;
  f.innerHTML = html;
  f.hidden = false;
  if (kind !== "busy") flash.t = setTimeout(() => { f.hidden = true; }, ms);
}

// Confirm, then send the moves to ESPN. moves = [[player, toSlot], …]
function confirmLineup(teamId, moves, opts = {}) {
  const rows = moves.map(([p, to]) => `<li><strong>${esc(p.name)}</strong> <span class="muted">${esc(p.pos)}</span>: ${esc(slotName(p.slotId))} → <strong>${esc(slotName(to))}</strong></li>`).join("");
  // Coming off IR onto a full roster: someone has to be dropped first.
  const moving = new Set(moves.map(([p]) => String(p.id)));
  const dropPick = !opts.needDrop ? "" : `<div class="wv-sum">Your roster is full, so bringing him off IR means dropping someone.</div>
    <div class="dr-list">${(opts.side?.players || []).filter((x) => x.slotId !== IR && !moving.has(String(x.id))).sort((x, y) => (x.starter - y.starter) || (x.proj || 0) - (y.proj || 0))
      .map((x) => `<label class="dr-opt ${x.locked ? "off" : ""}"><input type="radio" name="dr" value="${esc(x.id)}" ${x.locked ? "disabled" : ""}><span><strong>${esc(x.name)}</strong> <span class="muted small">${esc(x.pos)} · ${x.starter ? esc(x.slot) : "Bench"} · proj ${f1(x.proj)}</span></span></label>`).join("")}</div>`;
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${opts.lm ? `${ic("key")} Change lineup as League Manager` : "Change lineup"}</h2></div>
    <p class="small muted">${esc(team(teamId).name)} · week ${state.week.week}${state.week.week > state.base.current ? " (set ahead of time)" : ""}</p><ul class="mv-list">${rows}</ul>${dropPick}
    ${opts.lm ? `<p class="small muted">This changes another manager's lineup. ESPN records it as a League Manager change.</p>` : ""}
    <div class="mv-actions"><button type="button" class="mv-go" id="mv-go">${state.demo ? "Try it (demo, not sent)" : "Send to ESPN"}</button><button type="button" class="mv-cancel" id="mv-cancel">Cancel</button></div>
    <p id="mv-msg" class="small"></p>`);
  const close = () => document.querySelector("#pl-modal .modal-close").click();
  $("mv-cancel").addEventListener("click", close);
  $("mv-go").addEventListener("click", async (e) => {
    const msg = $("mv-msg");
    e.target.disabled = true; msg.innerHTML = `<span class="spinner"></span> Sending to ESPN…`;
    try {
      if (opts.needDrop) {
        const drop = document.querySelector('input[name="dr"]:checked')?.value;
        if (!drop) throw new Error("Pick someone to drop first.");
        await sendMove("transaction", { teamId: Number(teamId), drop: Number(drop) });
      }
      await sendMove("lineup", { teamId: Number(teamId), sp: state.week.sp, asLM: !!opts.lm, items: moves.map(([p, to]) => ({ playerId: Number(p.id), from: p.slotId, to })) });
      msg.innerHTML = `<span class="pos">✓ ${state.demo ? "Looks good (demo: nothing was sent)" : "Saved on ESPN"}.</span>`;
      state.lineupEdit = { teamId: String(teamId), pick: null };
      await refreshAfterMove();
      setTimeout(close, 900);
    } catch (err) { msg.innerHTML = `<span class="neg">${esc(err.message)}</span>`; e.target.disabled = false; }
  });
}

// Popup listing the available players who'd be an upgrade for `p` this week.
function openUpgrades(p) {
  const w = state.week, fa = faData();
  if (!fa || fa.error) return;
  const ups = upgradesFor(p, fa).slice(0, 20);
  const rows = ups.map((u) => {
    const row = faRow(u, w);
    const add = String(p.teamId) === actTeam() ? `<button type="button" class="add-btn ${u.status === "W" ? "wv" : ""}" data-add="${esc(u.id)}" data-drop="${esc(p.id)}" title="${u.status === "W" ? "Claim" : "Add"} ${esc(u.name)}, drop ${esc(p.name)}">+ ${u.status === "W" ? "Claim" : "Add"}</button>` : "";
    return playerRow(row, { sp: w.sp, faStats: true, action: `<div class="upg-act"><div class="upg-diff" title="Projected points more than ${esc(p.name)}">+${f1(u.proj - (p.proj || 0))}</div>${add}</div>` });
  }).join("");
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">Upgrades for ${esc(p.name)}</h2>
      <div class="muted">${esc(p.pos)} · projected ${f1(p.proj)} in week ${w.week}</div></div>
    <p class="small muted" style="margin:10px 0">${upgradesFor(p, fa).length} available ${esc(p.pos)}${upgradesFor(p, fa).length > 1 ? "s" : ""} projected at least ${UPGRADE_MIN_GAIN} points higher this week${ups.length < upgradesFor(p, fa).length ? ` (top ${ups.length} shown)` : ""}, best first. The green number is how many more points each is projected to score.</p>
    <div class="pr-list mx">${rows}</div>
    <p class="small muted" style="margin-top:10px">Free agents and players on waivers (<span class="badge wv">W</span>), using ESPN's week ${w.week} projections.</p>`);
}

// ---------- Open in ESPN ----------
// One button in the top bar that opens this league on ESPN (the ESPN Fantasy app on phones when it's
// installed): your team's page once you've picked "My team" in the Trade Analyzer, otherwise the league home.
const ESPN_FF = "https://fantasy.espn.com/football";
const espnLeague = () => String(state.base?.raw?.id || state.leagueId || LEAGUES[0].id);
// "My team": what you picked on this device, otherwise the team owned by the ESPN account the site
// signs in with (the league data function reports which team that is).
// Signed in as the site owner: the team you actually control in this league comes first.
const ownerTeam = () => {
  const o = state.owner;
  return !state.demo && state.base && o?.key === ownerKey() && o.data?.signedIn && o.data.teams?.length ? String(o.data.teams[0]) : null;
};
const myTeamId = () => ownerTeam() || store.get(`ffb.myteam.${state.leagueId || "default"}`) || state.base?.raw?.siteOwnerTeamIds?.[0] || null;
const myRow = (teamId) => (teamId != null && String(teamId) === String(myTeamId()) ? "my-row" : "");
const setMyTeam = (id) => { store.set(`ffb.myteam.${state.leagueId || "default"}`, String(id)); if (state.ta) state.ta.my = String(id); };
function updateEspnLink() {
  const a = $("espn-open");
  if (!a || !state.base) return;
  const chat = $("chat-open"), owner = !state.demo && !!ownerTeam();
  if (chat) { chat.hidden = !owner; a.hidden = owner; if (owner) ensureChatBadge(); }
  document.body.classList.toggle("has-chatbar", !!chat && !chat.hidden && DESK.matches);
  const my = myTeamId(), season = state.base.season;
  a.href = my && state.base.teams[my]
    ? `${ESPN_FF}/team?leagueId=${espnLeague()}&teamId=${my}&seasonId=${season}`
    : `${ESPN_FF}/league?leagueId=${espnLeague()}&seasonId=${season}`;
  a.title = my && state.base.teams[my] ? `Open ${team(my).name} in ESPN` : "Open this league in ESPN";
}

// ---------- Trade values (FantasyCalc) ----------
// FantasyCalc's terms require a visible credit and link wherever their values appear.
const fcCredit = () => `<p class="fc-credit small muted">Data: <a href="https://fantasycalc.com" target="_blank" rel="noopener">FantasyCalc</a></p>`;
const fmtVal = (n) => (n == null ? "–" : Math.round(n).toLocaleString());
const valDelta = (d) => `<span class="${clsSign(d)}">(${d > 0 ? "+" : d < 0 ? "−" : ""}${fmtVal(Math.abs(d))})</span>`;

async function fetchValues() {
  if (state.demo) return window.DemoLeague.values();
  let res, body;
  try {
    res = await fetch(`/api/values?${new URLSearchParams(state.base.format)}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the trade values function. Make sure netlify/functions/values.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// Returns loaded values, or null while loading (the current tab re-renders when they arrive).
function ensureValues() {
  if (state.values && state.values !== "loading") return state.values;
  if (!state.values) {
    state.values = "loading";
    const base = state.base;
    fetchValues()
      .then((d) => {
        if (state.base !== base) return;
        const byId = new Map(d.players.map(([espnId, name, pos, nfl, value, rank, posRank, trend]) => [espnId, { espnId, name, pos, nfl, value, rank, posRank, trend }]));
        state.values = { byId, updated: d.updated };
      })
      .catch((e) => { if (state.base === base) state.values = { error: e.message, byId: new Map() }; })
      .finally(() => { if (state.base === base && state.week) render(); });
  }
  return null;
}
const valueOf = (id) => (state.values?.byId ? state.values.byId.get(id)?.value ?? null : null);
function valueCell(id) {
  const v = state.values?.byId?.get(id);
  if (!v) return `<span class="muted">–</span>`;
  const t = v.trend;
  const trend = Math.abs(t) >= 50 ? ` <span class="trend ${t > 0 ? "pos" : "neg"}" data-tip="${esc(`<b>30-day trend</b>${t > 0 ? "Up" : "Down"} ${fmtVal(Math.abs(t))} in value`)}">${t > 0 ? "▲" : "▼"}${fmtVal(Math.abs(t))}</span>` : "";
  return `${fmtVal(v.value)}${trend}`;
}

// ---------- Snap counts & target share (nflverse) ----------
// nflverse's license (CC BY 4.0) asks for credit wherever the data appears.
const nvCredit = () => `<p class="fc-credit small muted">Data: <a href="https://github.com/nflverse/nflverse-data" target="_blank" rel="noopener">nflverse</a> (CC BY 4.0)</p>`;
const NFL_NAMES = { ARI: "Arizona Cardinals", ATL: "Atlanta Falcons", BAL: "Baltimore Ravens", BUF: "Buffalo Bills", CAR: "Carolina Panthers", CHI: "Chicago Bears", CIN: "Cincinnati Bengals", CLE: "Cleveland Browns", DAL: "Dallas Cowboys", DEN: "Denver Broncos", DET: "Detroit Lions", GB: "Green Bay Packers", HOU: "Houston Texans", IND: "Indianapolis Colts", JAX: "Jacksonville Jaguars", KC: "Kansas City Chiefs", LV: "Las Vegas Raiders", LAC: "Los Angeles Chargers", LAR: "Los Angeles Rams", MIA: "Miami Dolphins", MIN: "Minnesota Vikings", NE: "New England Patriots", NO: "New Orleans Saints", NYG: "New York Giants", NYJ: "New York Jets", PHI: "Philadelphia Eagles", PIT: "Pittsburgh Steelers", SF: "San Francisco 49ers", SEA: "Seattle Seahawks", TB: "Tampa Bay Buccaneers", TEN: "Tennessee Titans", WSH: "Washington Commanders" };

async function fetchUsage() {
  if (state.demo) return window.DemoLeague.usage();
  let res, body;
  try {
    res = await fetch(`/api/usage?season=${encodeURIComponent(state.base.season)}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the snap counts function. Make sure netlify/functions/usage.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// Returns loaded usage data, or null while loading (the current tab re-renders when it arrives).
function ensureUsage() {
  if (state.usage && state.usage !== "loading") return state.usage;
  if (!state.usage) {
    state.usage = "loading";
    const base = state.base;
    fetchUsage()
      .then((d) => {
        if (state.base !== base) return;
        const list = d.players.map(([id, name, pos, w]) => ({ id, name, pos, w }));
        state.usage = { list, byId: new Map(list.filter((p) => typeof p.id === "number").map((p) => [p.id, p])), teams: d.teams, weeks: d.weeks, updated: d.updated, memo: new Map() };
      })
      .catch((e) => { if (state.base === base) state.usage = { error: e.message, list: [], byId: new Map(), teams: {}, weeks: [], memo: new Map() }; })
      .finally(() => { if (state.base === base && state.week) render(); });
  }
  return null;
}

// A player's usage through week `sp`: their team's most recent game (0% if they didn't play in it),
// the season average over games they played, and the average before that game (for trend arrows).
function usageOf(id, sp = state.week?.sp) {
  const U = state.usage;
  if (!U?.byId || id == null) return null;
  const key = `${id}:${sp}`;
  if (!U.memo.has(key)) U.memo.set(key, usageCalc(U.byId.get(Number(id)), sp));
  return U.memo.get(key);
}
function usageCalc(pl, sp) {
  if (!pl) return null;
  const T = state.usage.teams;
  const wks = Object.keys(pl.w).map(Number).filter((w) => w <= sp).sort((a, b) => a - b);
  if (!wks.length) return null;
  const team = pl.w[wks.at(-1)][3];
  const lastWk = Math.max(wks.at(-1), ...Object.keys(T[team] || {}).map(Number).filter((w) => w <= sp));
  const teamOf = (wk, t) => T[t]?.[wk] || [0, 0];
  // Red zone (plays snapped inside the opponent's 20): his targets + carries vs. the team's.
  const rzOf = (wk) => pl.w[wk]?.[5] || [0, 0, 0, 0, 0];
  const teamRz = (wk, t) => (teamOf(wk, t)[3] || 0) + (teamOf(wk, t)[4] || 0);
  const e = pl.w[lastWk];
  const lastRz = rzOf(lastWk), lastTeamRz = teamRz(lastWk, e?.[3] || team);
  const last = e ? { wk: lastWk, snaps: e[0], pct: e[1], tgt: e[2], teamSnaps: teamOf(lastWk, e[3])[0], share: teamOf(lastWk, e[3])[1] ? (e[2] / teamOf(lastWk, e[3])[1]) * 100 : null,
      car: e[4] || 0, rush: teamOf(lastWk, e[3])[2] ? ((e[4] || 0) / teamOf(lastWk, e[3])[2]) * 100 : null,
      rzN: lastRz[0] + lastRz[1], rzTeam: lastTeamRz, rz: lastTeamRz ? ((lastRz[0] + lastRz[1]) / lastTeamRz) * 100 : null, rzTd: lastRz[3] }
    : { wk: lastWk, snaps: 0, pct: 0, tgt: 0, teamSnaps: teamOf(lastWk, team)[0], share: 0, car: 0, rush: 0, rzN: 0, rzTeam: lastTeamRz, rz: 0, rzTd: 0, out: true };
  const avgOf = (list) => {
    if (!list.length) return null;
    const tgt = sum(list, (w) => pl.w[w][2]), teamTgt = sum(list, (w) => teamOf(w, pl.w[w][3])[1]);
    const car = sum(list, (w) => pl.w[w][4] || 0), teamCar = sum(list, (w) => teamOf(w, pl.w[w][3])[2] || 0);
    const rz = (i) => sum(list, (w) => rzOf(w)[i]), rzTeam = sum(list, (w) => teamRz(w, pl.w[w][3]));
    const rzN = rz(0) + rz(1);
    const snapWks = list.filter((w) => pl.w[w][1] != null);
    return { pct: snapWks.length ? sum(snapWks, (w) => pl.w[w][1]) / snapWks.length : null, share: teamTgt ? (tgt / teamTgt) * 100 : null, tgt: tgt / list.length,
      rush: teamCar ? (car / teamCar) * 100 : null, car: car / list.length, games: list.length,
      rz: rzTeam ? (rzN / rzTeam) * 100 : null, rzN, rzTeam, rzTgt: rz(0), rzCar: rz(1), rz10: rz(2), rzTd: rz(3), rzPass: rz(4) };
  };
  const played = wks.filter((w) => pl.w[w][0] > 0 || pl.w[w][2] > 0 || (pl.w[w][4] || 0) > 0);
  return { pos: pl.pos, team, last, avg: avgOf(played), prior: avgOf(played.filter((w) => w < lastWk)) };
}
const pctTxt = (n) => (n == null ? "–" : `${Math.round(n)}%`);
const usageTrend = (now, before) => {
  const d = now - before;
  return before == null || Math.abs(d) < 12 ? "" : ` <span class="trend ${d > 0 ? "pos" : "neg"}">${d > 0 ? "▲" : "▼"}</span>`;
};
const usageTip = (u) => esc(`<b>Week ${u.last.wk}${u.last.out ? " · didn't play" : ""}</b>${u.last.snaps} of ${u.last.teamSnaps || "?"} offensive snaps · ${u.last.tgt} target${u.last.tgt === 1 ? "" : "s"}${u.last.share != null && u.pos !== "QB" ? ` (${pctTxt(u.last.share)} of team)` : ""}<br>Season: ${pctTxt(u.avg?.pct)} of snaps${u.pos !== "QB" ? `, ${pctTxt(u.avg?.share)} of targets` : ""} over ${u.avg?.games || 0} game${u.avg?.games === 1 ? "" : "s"}`);
function snapCell(p) {
  const u = usageOf(p.id);
  if (!u) return DASH;
  return `<span data-tip="${usageTip(u)}">${pctTxt(u.avg?.pct ?? u.last.pct)}${usageTrend(u.last.pct, u.prior?.pct)}</span><div class="pt-sub">last ${pctTxt(u.last.pct)}</div>`;
}
function tgtCell(p) {
  const u = usageOf(p.id);
  if (!u || u.pos === "QB") return DASH;
  return `<span data-tip="${usageTip(u)}">${pctTxt(u.avg?.share ?? u.last.share)}${usageTrend(u.last.share ?? 0, u.prior?.share)}</span><div class="pt-sub">last ${pctTxt(u.last.share)}</div>`;
}
// Red zone: share of the team's targets + carries snapped inside the opponent's 20 (QBs: not shown).
const rzTip = (u) => { const a = u.avg; return esc(`<b>Red zone (inside the 20)</b>${a ? `Season: ${a.rzTgt} target${a.rzTgt === 1 ? "" : "s"}, ${a.rzCar} carr${a.rzCar === 1 ? "y" : "ies"} (${pctTxt(a.rz)} of the team's ${a.rzTeam}), ${a.rz10} inside the 10, ${a.rzTd} TD${a.rzTd === 1 ? "" : "s"}<br>` : ""}Week ${u.last.wk}: ${u.last.rzN} of ${u.last.rzTeam}${u.last.rzTd ? `, ${u.last.rzTd} TD` : ""}`); };
function rzCell(p) {
  const u = usageOf(p.id);
  if (!u || u.pos === "QB") return DASH;
  return `<span data-tip="${rzTip(u)}">${pctTxt(u.avg?.rz ?? u.last.rz)}${usageTrend(u.last.rz ?? 0, u.prior?.rz)}</span><div class="pt-sub">last ${pctTxt(u.last.rz)}</div>`;
}
function rushCell(p) {
  const u = usageOf(p.id);
  if (!u) return DASH;
  return `<span data-tip="${usageTip(u)}">${pctTxt(u.avg?.rush ?? u.last.rush)}${usageTrend(u.last.rush ?? 0, u.prior?.rush)}</span><div class="pt-sub">last ${pctTxt(u.last.rush)}</div>`;
}
// One-line summary for player rows: season shares, "Snaps 84% · Tgt 22%".
function usageBrief(id) {
  const u = usageOf(id);
  if (!u) return "";
  const avg = (k) => u.avg?.[k] ?? u.last[k];
  return `<span data-tip="${usageTip(u)}">Snaps ${pctTxt(avg("pct"))}${usageTrend(u.last.pct, u.prior?.pct)}${u.pos !== "QB" && avg("share") != null ? ` · Tgt ${pctTxt(avg("share"))}` : ""}${u.pos === "RB" && avg("rush") != null ? ` · Rush ${pctTxt(avg("rush"))}` : ""}</span>`;
}

// ---------- Game-day weather (Open-Meteo) ----------
// Open-Meteo's license (CC BY 4.0) asks for credit wherever the forecast appears.
const wxCredit = () => `<p class="fc-credit small muted">Data: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0)</p>`;

async function fetchWeather(sp) {
  if (state.demo) return window.DemoLeague.weather(sp);
  const q = new URLSearchParams({ scoringPeriodId: sp });
  if (state.season) q.set("season", state.season);
  let res, body;
  try {
    res = await fetch(`/api/weather?${q}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the weather function. Make sure netlify/functions/weather.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

// Weather for the selected week, or null while it loads (the Roster / Live games tab re-renders when it arrives).
// Refetched after an hour so forecasts stay current.
function ensureWeather(sp = state.week?.sp) {
  if (!sp) return null;
  const cache = (state.weather ||= {}), d = cache[sp];
  if (d && d !== "loading" && Date.now() - d.at < 3600e3) return d;
  if (d !== "loading") {
    cache[sp] = d && d !== "loading" ? d : "loading";
    const base = state.base;
    fetchWeather(sp)
      .then((x) => { if (state.base === base) cache[sp] = { ...x, at: Date.now(), byPro: Object.fromEntries(x.games.flatMap((g) => [[g.home, g], [g.away, g]])) }; })
      .catch((e) => { if (state.base === base) cache[sp] = { error: e.message, at: Date.now(), byPro: {}, games: [] }; })
      .finally(() => { if (state.base === base && ["roster", "live"].includes(state.tab)) render(); });
  }
  return d && d !== "loading" ? d : null;
}
const wxGame = (proId, sp = state.week?.sp) => { const d = state.weather?.[sp]; return d && d !== "loading" ? d.byPro?.[proId] || null : null; };

const wxIcon = (code) => ic(code >= 95 ? "cloud-storm" : (code >= 71 && code <= 77) || code >= 85 ? "snowflake" : code >= 51 ? "cloud-rain" : code >= 45 ? "cloud-fog" : code >= 2 ? "cloud" : code >= 1 ? "sun-high" : "sun");
const deg = (n) => `${Math.round(n)}°`;
// Is the roof (fixed or a closed retractable one) keeping the weather out?
const wxIndoors = (g) => g.roof === "dome" || /closed/.test(g.roofCall?.call || "");
function wxTip(g) {
  const f = g.forecast;
  const where = `${esc(g.venue)}${g.city ? ` · ${esc(g.city)}` : ""}`;
  if (g.roof === "dome") return esc(`<b>Indoors</b>${where}<br>Fixed roof, so weather won't matter.`);
  const roof = g.roof === "retractable" ? `<br>Retractable roof: ${g.roofCall?.call ? `${g.roofCall.call} (${g.roofCall.why})` : "decided on game day"}` : "";
  if (!f) return esc(`<b>${g.roof === "retractable" ? "Retractable roof" : "Outdoors"}</b>${where}<br>Forecast shows up about two weeks before kickoff.${roof}`);
  return esc(`<b>${wxIcon(f.code)} ${f.desc} · ${deg(f.tempF)}</b>${where}<br>${f.precipProb}% chance of precipitation · wind ${Math.round(f.windMph)} mph (gusts ${Math.round(f.gustMph)})${roof}`);
}
// Small chip for player cards: rain chance with a condition icon, or a stadium icon when the roof is closed.
// liveState (from the scoreboard, which is fresher than the hourly forecast) hides it once the game ends.
function wxChip(proId, liveState, compact = false) {
  const g = wxGame(proId);
  if (!g || g.state === "post" || liveState === "post") return "";
  if (wxIndoors(g)) return `<span class="wx wx-in" data-tip="${wxTip(g)}">${ic("building-stadium")}</span>`;
  const f = g.forecast;
  if (!f) return "";
  if (compact) return `<span class="wx ${f.precipProb >= 50 ? "wx-wet" : ""}" data-tip="${wxTip(g)}">${wxIcon(f.code)}${f.windMph >= 15 ? ic("wind") : ""}</span>`;
  return `<span class="wx ${f.precipProb >= 50 ? "wx-wet" : ""}" data-tip="${wxTip(g)}">${wxIcon(f.code)} ${f.precipProb}%${f.windMph >= 15 ? ` ${ic("wind")}` : ""}</span>`;
}
// One-line summary for a game card on the Live games tab.
function wxLine(g) {
  if (!g || g.state === "post") return "";
  const f = g.forecast;
  if (g.roof === "dome") return `<div class="g-wx" data-tip="${wxTip(g)}">${ic("building-stadium")} <strong>Indoors</strong> <span class="muted">· ${esc(g.venue)}</span></div>`;
  const roof = g.roof === "retractable"
    ? `<span class="wx-roof ${wxIndoors(g) ? "closed" : ""}">Retractable roof${g.roofCall?.call ? `: ${esc(g.roofCall.call)}` : ""}</span>` : "";
  if (wxIndoors(g)) return `<div class="g-wx" data-tip="${wxTip(g)}">${ic("building-stadium")} ${roof} <span class="muted">· ${esc(g.roofCall?.why || "")}</span></div>`;
  if (!f) return `<div class="g-wx muted">${roof || "Outdoors"} · forecast closer to kickoff</div>`;
  return `<div class="g-wx" data-tip="${wxTip(g)}">${wxIcon(f.code)} <strong>${esc(f.desc)} ${deg(f.tempF)}</strong>
    <span class="${f.precipProb >= 50 ? "wx-wet" : ""}">· ${f.precipProb}% precip</span> · wind ${Math.round(f.windMph)} mph${f.gustMph >= 25 ? ` (gusts ${Math.round(f.gustMph)})` : ""}${roof ? ` · ${roof}` : ""}</div>`;
}
// ---------- Injury report tab ----------
// Every QB/RB/WR/TE/K who isn't fully active, rostered or not: injury, typical recovery time, weeks
// missed, expected return, the next man up on the depth chart and the likeliest fantasy fill-in.
async function fetchInjuries() {
  if (state.demo) return window.DemoLeague.injuries();
  const res = await fetch("/api/injuries");
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}
function ensureInjuries() {
  const d = state.injuries;
  if (d && d !== "loading" && Date.now() - d.at < 30 * 60e3) return d;
  if (d !== "loading") {
    state.injuries = d && d !== "loading" ? d : "loading";
    const base = state.base;
    fetchInjuries()
      .then((x) => { if (state.base === base) state.injuries = { ...x, at: Date.now() }; })
      .catch((e) => { if (state.base === base) state.injuries = { error: e.message, at: Date.now(), players: [], depth: {} }; })
      .finally(() => { if (state.base === base && ["injuries", "players", "schedule", "playoffs", "season"].includes(state.tab)) render(); });
  }
  return d && d !== "loading" ? d : null;
}
// Typical time missed by injury type (rough guides, not medical advice).
const RECOVERY = [
  [/acl|achilles/i, "Season (9–12 mo)"], [/high ankle/i, "4–6 wks"], [/lisfranc/i, "6–12 wks"], [/ankle/i, "1–3 wks"],
  [/hamstring/i, "2–4 wks"], [/groin|adductor/i, "1–3 wks"], [/quad/i, "1–3 wks"], [/calf/i, "1–3 wks"],
  [/concussion|head/i, "1–2 wks"], [/mcl/i, "2–6 wks"], [/meniscus/i, "3–6 wks"], [/knee/i, "1–4 wks"],
  [/collarbone|clavicle/i, "6–8 wks"], [/shoulder/i, "1–4 wks"], [/pectoral|chest/i, "1–3 wks (tear: season)"],
  [/rib/i, "1–3 wks"], [/oblique|abdomen|core/i, "2–4 wks"], [/back/i, "1–2 wks"], [/neck/i, "1–3 wks"],
  [/hip/i, "1–3 wks"], [/foot/i, "2–6 wks"], [/toe/i, "1–4 wks"], [/wrist|hand|finger|thumb/i, "1–4 wks"],
  [/elbow|forearm|arm/i, "1–4 wks"], [/fibula|tibia|leg/i, "Fracture: 6–10 wks"], [/illness/i, "Days"],
  [/suspension/i, "Set by the league"], [/personal|rest|not injury/i, "Varies"],
];
const INJ_CODE = { "Out": "OUT", "Injured Reserve": "INJURY_RESERVE", "Questionable": "QUESTIONABLE", "Doubtful": "DOUBTFUL", "Suspension": "SUSPENSION", "Day-To-Day": "DAY_TO_DAY" };
const INJ_ORDER = { "Injured Reserve": 0, "Suspension": 1, "Out": 2, "Doubtful": 3, "Questionable": 4, "Day-To-Day": 5 };

// Depth chart helpers: a position's spots (receivers have three), and whether a listed player is out.
const depthCols = (dep, pos) => (!dep ? [] : pos === "WR" ? [dep.WR1, dep.WR2, dep.WR3].filter(Boolean) : dep[pos] ? [dep[pos]] : []);
const depthOut = (x) => /out|reserve|suspen|doubtful|pup|physically/i.test(x?.[2] || "");

// The Injury Report, as a popup over the Players tab.
function openInjuryReport() {
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("first-aid-kit")} Injury Report</h2></div><div class="inj-pop"></div>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full");
  const el = $("pl-modal-body").querySelector(".inj-pop");
  const draw = () => { if (el.isConnected) renderInjuries(el, draw); };
  draw();
}
// ---------- Vs Defense: what each NFL defense allows to a position, week by week ----------
// From nflverse's weekly stats (/api/dvp): every QB, RB, WR, TE and kicker's line, tagged with the defense he
// played. A popup, opened from the shield button on the Players tab or by clicking an opponent-rank chip
// ("vs ARI 16th"), which opens on that position and defense.
// Row stats: [cmp, att, passYd, passTd, int, sacked, carries, rushYd, rushTd, targets, rec, recYd, recTd,
//             fumblesLost, twoPoint, fgMade, fgAtt, fgLong, patMade, patAtt, standardPts, pprPts]
const DVP_POS = ["QB", "RB", "WR", "TE", "K"];
const DVP_SCORING = [["league", "League scoring"], ["ppr", "PPR"], ["half", "Half PPR"], ["std", "Standard"]];
const ABBR_PRO = Object.fromEntries(Object.entries(PRO).map(([id, a]) => [a, Number(id)]));
const nflNick = (t) => (NFL_NAMES[t] || t).split(" ").pop();
async function fetchDvp() {
  if (state.demo) throw new Error("Points allowed isn't available in the demo league.");
  const res = await fetch(`/api/dvp?season=${encodeURIComponent(state.base.season)}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || "Couldn't load points allowed.");
  return body;
}
function ensureDvp() {
  const key = String(state.base.season);
  if (state.dvp?.key === key) return state.dvp;
  if (state.dvpLoading !== key) {
    state.dvpLoading = key;
    fetchDvp()
      .then((d) => { state.dvp = { key, ...d }; })
      .catch((e) => { state.dvp = { key, error: e.message }; })
      .finally(() => { state.dvpLoading = null; state.dvpDraw?.(); });
  }
  return null;
}
// One player-game's fantasy points. League scoring: ESPN's own points for that week (your league's exact
// rules); for the odd player ESPN doesn't list, standard plus your league's points per catch.
function dvpPts(r, mode, WK) {
  const s = r[6];
  if (mode === "league") {
    const a = typeof r[3] === "number" ? WK?.players?.[r[3]]?.a?.[r[0]] : null;
    if (a != null) return a;
    const rp = (state.base.raw?.settings?.scoringSettings?.scoringItems || []).find((i) => i.statId === 53)?.points ?? 1;
    return s[20] + rp * s[10];
  }
  return mode === "ppr" ? s[21] : mode === "half" ? s[20] + 0.5 * s[10] : s[20];
}
// Add up stat lines (longest field goal: the longest, not the sum).
function dvpSum(list, mode, WK) {
  const t = new Array(22).fill(0);
  let pts = 0;
  for (const r of list) { r[6].forEach((v, i) => { t[i] = i === 17 ? Math.max(t[i], v) : t[i] + v; }); pts += dvpPts(r, mode, WK); }
  return { s: t, pts };
}
// Columns per position: [group, label, value from a summed line, decimals (2 = an average), tooltip].
const dvpAvg = (a, b) => (b ? a / b : null);
const DVP_COLS = {
  QB: [["Passing", "Cmp", (s) => s[0]], ["Passing", "Att", (s) => s[1]], ["Passing", "Yd", (s) => s[2]], ["Passing", "TD", (s) => s[3]], ["Passing", "Int", (s) => s[4]],
    ["Rushing", "Att", (s) => s[6]], ["Rushing", "Yd", (s) => s[7]], ["Rushing", "TD", (s) => s[8]], ["", "FL", (s) => s[13], 0, "Fumbles lost"]],
  RB: [["Rushing", "Att", (s) => s[6]], ["Rushing", "Yd", (s) => s[7]], ["Rushing", "Avg", (s) => dvpAvg(s[7], s[6]), 2, "Yards per carry"], ["Rushing", "TD", (s) => s[8]],
    ["Receiving", "Tgt", (s) => s[9]], ["Receiving", "Rec", (s) => s[10]], ["Receiving", "Yd", (s) => s[11]], ["Receiving", "Avg", (s) => dvpAvg(s[11], s[10]), 2, "Yards per catch"], ["Receiving", "TD", (s) => s[12]],
    ["", "FL", (s) => s[13], 0, "Fumbles lost"]],
  WR: [["Receiving", "Tgt", (s) => s[9]], ["Receiving", "Rec", (s) => s[10]], ["Receiving", "Yd", (s) => s[11]], ["Receiving", "Avg", (s) => dvpAvg(s[11], s[10]), 2, "Yards per catch"], ["Receiving", "TD", (s) => s[12]],
    ["Rushing", "Att", (s) => s[6]], ["Rushing", "Yd", (s) => s[7]], ["Rushing", "TD", (s) => s[8]], ["", "FL", (s) => s[13], 0, "Fumbles lost"]],
  K: [["Kicking", "FGM", (s) => s[15], 0, "Field goals made"], ["Kicking", "FGA", (s) => s[16], 0, "Field goals tried"], ["Kicking", "Lng", (s) => s[17], 0, "Longest field goal"],
    ["Kicking", "XPM", (s) => s[18], 0, "Extra points made"], ["Kicking", "XPA", (s) => s[19], 0, "Extra points tried"]],
};
DVP_COLS.TE = DVP_COLS.WR;
const DVP_NAME = { QB: "Quarterbacks", RB: "Running backs", WR: "Wide receivers", TE: "Tight ends", K: "Kickers" };

// Every defense's season against the position: games, totals, points per game (and over its last 4 games).
function dvpTable(D, pos, mode, WK) {
  const out = {};
  for (const def of Object.keys(NFL_NAMES)) {
    const g = D.games[def] || {}, wks = D.weeks.filter((w) => g[w]);
    const mine = D.rows.filter((r) => r[1] === def && r[5] === pos);
    const tot = dvpSum(mine, mode, WK), last = wks.slice(-4);
    const lastPts = dvpSum(mine.filter((r) => last.includes(r[0])), mode, WK).pts;
    out[def] = { def, games: wks.length, s: tot.s, pts: tot.pts, ppg: dvpAvg(tot.pts, wks.length), last4: dvpAvg(lastPts, last.length) };
  }
  // Rank like ESPN's: 1st = fewest points allowed (toughest matchup), 32nd = most (easiest).
  Object.values(out).filter((x) => x.games).sort((a, b) => a.ppg - b.ppg).forEach((x, i) => { x.rank = i + 1; });
  return out;
}
const dvpRankChip = (x, pos) => (x?.rank ? `<span class="oprk ${x.rank <= 10 ? "tough" : x.rank >= 23 ? "easy" : ""}" title="${ordinal(x.rank)} vs ${pos}s: 1st = fewest points allowed (toughest), 32nd = most">${ordinal(x.rank)}</span>` : "");

function openDvp(pos, def) {
  const tip = $("tooltip"); if (tip) tip.hidden = true;
  const f = (state.dvpF ||= { pos: "RB", def: "ALL", mode: "league", open: new Set(), sort: { key: "ppg", dir: -1 } });
  if (DVP_POS.includes(pos)) f.pos = pos;
  if (def !== undefined) f.def = NFL_NAMES[def] ? def : "ALL";
  f.open = new Set();
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("shield")} Points Allowed</h2></div><div class="dvp-pop"></div>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full", "dvp-card");
  const el = $("pl-modal-body").querySelector(".dvp-pop");
  const draw = () => { if (!el.isConnected) { state.dvpDraw = null; return; } renderDvp(el, draw); };
  state.dvpDraw = draw;
  draw();
}
// f: the popup's settings (state.dvpF), or a player card's (fixed position, his upcoming opponents in f.upcoming).
function renderDvp(el, redraw, f = state.dvpF) {
  const D = ensureDvp(), WK = f.mode === "league" ? ensureWeekly(() => state.dvpDraw?.()) : null;
  if (!D || (f.mode === "league" && !WK)) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading points allowed…</div>`; return; }
  if (D.error) { el.innerHTML = `<div class="banner">${esc(D.error)}</div>`; return; }
  if (!D.weeks.length) { el.innerHTML = `<p class="muted">No games yet this season. nflverse posts the stats the day after games.</p>`; return; }
  const pos = f.pos, cols = DVP_COLS[pos], T = dvpTable(D, pos, f.mode, WK);
  const scoringName = DVP_SCORING.find(([k]) => k === f.mode)[1];
  const teams = Object.keys(NFL_NAMES).sort((a, b) => nflNick(a).localeCompare(nflNick(b)));
  const owners = new Map((state.week?.sides || []).flatMap((sd) => sd.players.map((p) => [String(p.id), sd.teamId])));
  const ownerTag = (id) => { const t = owners.get(String(id)); return t ? `<span class="inj-owner" title="${esc(team(t).name)}">${esc(team(t).abbrev)}</span>` : ""; };
  const starts = (i) => !!cols[i][0] && cols[i][0] !== cols[i - 1]?.[0];
  // Column headers: the group name ("Rushing") over the first column of each group.
  const heads = cols.map(([g, l, , , tip], i) => `<th class="num ${starts(i) ? "dvp-gs" : ""}" ${tip ? `title="${esc(tip)}"` : ""}>${starts(i) ? `<span class="dvp-g">${g}</span>` : ""}${l}</th>`).join("");
  // A row's stat cells: totals, or per game (perGame = the number of games) for the Average row.
  const cells = (s, perGame = 0) => cols.map(([, l, get, dec], i) => {
    const v = get(s);
    const txt = v == null ? "–" : dec === 2 ? v.toFixed(2) : perGame && l !== "Lng" ? (v / perGame).toFixed(1) : String(Math.round(v * 10) / 10);
    return `<td class="num ${starts(i) ? "dvp-gs" : ""}">${txt}</td>`;
  }).join("");

  // Player card: his remaining opponents as chips (ESPN's rank vs his position), tap one to see that defense.
  // The chips' ranks follow the position on screen: ESPN's for his own, this table's (same 1st = toughest scale) for another.
  const chipRank = (u) => (pos === f.ownPos ? u.rank : T[u.opp]?.rank);
  const upcoming = f.upcoming?.length ? `<div class="dvp-next" aria-label="Upcoming opponents">${f.upcoming.map((x) => ({ ...x, rank: x.opp ? chipRank(x) : null })).map((u) => u.opp
    ? `<button type="button" data-dvpchip="${u.opp}" class="dvp-chip ${u.opp === f.def ? "active" : ""} ${u.rank ? (u.rank <= 10 ? "tough" : u.rank >= 23 ? "easy" : "") : ""}" title="Week ${u.wk}: ${u.home ? "vs" : "at"} ${esc(NFL_NAMES[u.opp] || u.opp)}${u.rank ? ` · ${ordinal(u.rank)} vs ${pos}s (1st = toughest)` : ""}"><span>W${u.wk}</span><b>${u.home ? "" : "@"}${esc(u.opp)}</b>${u.rank ? `<i>${ordinal(u.rank)}</i>` : ""}</button>`
    : `<span class="dvp-chip bye"><span>W${u.wk}</span><b>BYE</b></span>`).join("")}</div>` : "";
  const controls = `${upcoming}<div class="filters dvp-filters">
      <div class="seg" id="dvp-pos">${DVP_POS.map((p) => `<button type="button" data-p="${p}" class="${p === pos ? "active" : ""}">${p}</button>`).join("")}</div>
      <select id="dvp-def" aria-label="Defense"><option value="ALL">All defenses</option>${teams.map((t) => `<option value="${t}" ${t === f.def ? "selected" : ""}>vs ${esc(nflNick(t))}</option>`).join("")}</select>
      <select id="dvp-mode" aria-label="Scoring">${DVP_SCORING.map(([k, l]) => `<option value="${k}" ${k === f.mode ? "selected" : ""}>${l}</option>`).join("")}</select>
    </div>`;

  if (f.def === "ALL") {
    // Every defense, most points allowed first; click one for its week by week.
    const list = Object.values(T).filter((x) => x.games);
    const rcols = [
      { key: "def", label: "Defense", cls: "pt-player", sort: (x) => nflNick(x.def), dir: 1, render: (x) => `<button type="button" class="linkish dvp-team" data-dvpdef="${x.def}">${proIc(ABBR_PRO[x.def])} ${esc(nflNick(x.def))}</button>` },
      { key: "rank", label: "Rank", num: true, dir: 1, title: "1st = fewest points allowed (toughest), 32nd = most (easiest)", render: (x) => dvpRankChip(x, pos) },
      { key: "ppg", label: "Pts/G", num: true, title: `Fantasy points per game allowed to ${pos}s (${scoringName})`, render: (x) => `<strong>${f1(x.ppg)}</strong>` },
      { key: "last4", label: "Last 4", num: true, title: "Points per game over its last 4 games (▲ more than its season average, ▼ fewer)",
        render: (x) => `${f1(x.last4)}${x.last4 != null && x.ppg && Math.abs(x.last4 - x.ppg) >= 0.5 ? ` <span class="trend ${x.last4 > x.ppg ? "pos" : "neg"}">${x.last4 > x.ppg ? "▲" : "▼"}</span>` : ""}` },
      { key: "games", label: "G", num: true, title: "Games played" },
      ...cols.filter(([, , , dec]) => dec !== 2).map(([g, l, get, , tip], i) => ({ key: `c${i}`, label: `${g ? `<span class="dvp-g">${g.slice(0, 4)}</span>` : ""}${l}`, num: true,
        title: l === "Lng" ? "Longest field goal" : `${tip || `${g} ${l}`.trim()} per game`,
        sort: (x) => (l === "Lng" ? get(x.s) : get(x.s) / x.games), render: (x) => (l === "Lng" ? String(get(x.s)) : (get(x.s) / x.games).toFixed(1)) })),
    ];
    if (!rcols.some((c) => c.key === f.sort.key)) f.sort = { key: "ppg", dir: -1 };
    el.innerHTML = `${controls}<p class="small muted dvp-note">${DVP_NAME[pos]} against every defense, per game. Click a defense for its week by week.</p><div class="dvp-tbl"></div>${nvCredit()}`;
    el.querySelector(".dvp-tbl").replaceChildren(sortableTable(rcols, list, f.sort, redraw, { tableClass: "pt-table dvp-table dvp-all" }));
  } else {
    const def = f.def, X = T[def], g = D.games[def] || {};
    const mine = D.rows.filter((r) => r[1] === def && r[5] === pos);
    const n = X?.games || 0;
    const most = X?.rank ? Object.values(T).filter((x) => x.games).length + 1 - X.rank : null;
    const summary = n ? `<div class="dvp-sum">${proIc(ABBR_PRO[def])} <strong>${esc(NFL_NAMES[def])}</strong> ${dvpRankChip(X, pos)}
        <span>Allow <b>${f1(X.ppg)}</b> pts a game to ${pos}s, the ${most <= 16 ? (most === 1 ? "most" : `${ordinal(most)} most`) : X.rank === 1 ? "fewest" : `${ordinal(X.rank)} fewest`} in the NFL${X.last4 != null ? ` · last 4 games: <b>${f1(X.last4)}</b>` : ""}</span></div>` : "";
    // A week only part of the way posted (nflverse adds each day's games the next day): a team missing from it
    // hasn't played yet, rather than being on a bye. A full week has 26 or more teams (at most 6 byes).
    const teamsIn = (wk) => Object.values(D.games).filter((x) => x[wk]).length;
    const rows = D.weeks.map((wk) => {
      const off = g[wk];
      if (!off) {
        const note = teamsIn(wk) >= 24 ? "Bye" : "Not played yet";
        return `<tr class="dvp-bye"><td class="pt-player"><span class="dvp-wk">Wk ${wk}</span> <span class="muted">${note}</span></td><td colspan="${cols.length + 1}"></td></tr>`;
      }
      const list = mine.filter((r) => r[0] === wk), S = dvpSum(list, f.mode, WK), open = f.open.has(wk);
      const head = `<tr class="dvp-week ${open ? "open" : ""}"><td class="pt-player"><button type="button" class="dvp-x" data-dvpwk="${wk}" aria-expanded="${open}" title="${open ? "Hide" : "Show"} each player">${open ? "−" : "+"}</button><span class="dvp-wk">Wk ${wk}</span> ${proIc(ABBR_PRO[off])} <span class="nm-full">${esc(nflNick(off))} ${pos}s</span><span class="nm-short">${esc(off)}</span></td><td class="num dvp-pts"><strong>${f1(S.pts)}</strong></td>${cells(S.s)}</tr>`;
      if (!open) return head;
      const subs = list.map((r) => ({ r, pts: dvpPts(r, f.mode, WK) })).sort((a, b) => b.pts - a.pts).map(({ r, pts }) => {
        const name = typeof r[3] === "number" ? plinkNm({ id: r[3], name: r[4] }, false) : `<span class="nm-full">${esc(r[4])}</span><span class="nm-short">${esc(shortName(r[4]))}</span>`;
        return `<tr class="dvp-sub"><td class="pt-player"><span class="dvp-pl">${name} ${ownerTag(r[3])}</span></td><td class="num dvp-pts">${f1(pts)}</td>${cells(r[6])}</tr>`;
      }).join("");
      return head + (subs || `<tr class="dvp-sub"><td class="pt-player muted">No ${pos}s recorded</td><td colspan="${cols.length + 1}"></td></tr>`);
    }).join("");
    const foot = n ? `<tr class="dvp-foot"><td class="pt-player">Average</td><td class="num dvp-pts"><strong>${f1(X.ppg)}</strong></td>${cells(X.s, n)}</tr>
      <tr class="dvp-foot"><td class="pt-player">Season <span class="muted small">(${n} game${n === 1 ? "" : "s"})</span></td><td class="num dvp-pts"><strong>${f1(X.pts)}</strong></td>${cells(X.s)}</tr>` : "";
    el.innerHTML = `${controls}${summary}<div class="table-wrap"><table class="data pt-table dvp-table"><thead><tr><th class="pt-player">${pos}s vs ${esc(nflNick(def))}</th><th class="num dvp-pts" title="Fantasy points (${esc(scoringName)})">Pts</th>${heads}</tr></thead>
      <tbody>${rows}${foot}</tbody></table></div>
      <p class="small muted dvp-note"><button type="button" class="linkish" data-dvpdef="ALL">‹ All defenses</button> · Tap + on a week to see each player.</p>${nvCredit()}`;
  }

  el.querySelectorAll("#dvp-pos button").forEach((b) => b.addEventListener("click", () => { f.pos = b.dataset.p; f.open = new Set(); redraw(); }));
  el.querySelectorAll("[data-dvpchip]").forEach((b) => b.addEventListener("click", () => { f.def = b.dataset.dvpchip; f.open = new Set(); redraw(); }));
  el.querySelector("#dvp-def").addEventListener("change", (e) => { f.def = e.target.value; f.open = new Set(); redraw(); });
  el.querySelector("#dvp-mode").addEventListener("change", (e) => { f.mode = e.target.value; redraw(); });
  el.querySelectorAll("[data-dvpdef]").forEach((b) => b.addEventListener("click", () => { f.def = b.dataset.dvpdef; f.open = new Set(); redraw(); el.closest(".modal-card")?.scrollTo({ top: 0 }); }));
  el.querySelectorAll("[data-dvpwk]").forEach((b) => b.addEventListener("click", () => {
    const wk = Number(b.dataset.dvpwk), wrap = el.querySelector(".table-wrap"), top = wrap?.scrollTop, card = el.closest(".modal-card"), y = card?.scrollTop;
    f.open.has(wk) ? f.open.delete(wk) : f.open.add(wk);
    redraw();
    const w2 = el.querySelector(".table-wrap");
    if (w2 && top != null) w2.scrollTop = top;
    if (card && y != null) card.scrollTop = y;
  }));
}
// Opponent-rank chips ("16th") open the popup on that position and defense. Capture, so a row's own click
// handler (opening a player card) doesn't also fire.
document.addEventListener("click", (e) => {
  const c = e.target.closest?.("[data-dvp-def]");
  if (!c) return;
  e.preventDefault(); e.stopPropagation();
  openDvp(c.dataset.dvpPos, c.dataset.dvpDef);
}, true);
// ---------- Where to watch (Tulsa) ----------
// Everyone using the site is in the Tulsa area, so each game says plainly where to find it there: the antenna
// channel number for CBS, NBC, ABC and FOX, or the app or cable channel when it isn't on antenna TV.
// ESPN doesn't say which Sunday CBS / FOX game a city gets when several kick off at once; Tulsa usually gets the
// Chiefs and the Cowboys, so in a time slot with one of them, that game gets the channel and the rest probably
// aren't on here. With neither, it's a guess, and says "Maybe".
const TULSA_TV = { CBS: { ch: "6", sub: "6.1 · CBS · News On 6" }, NBC: { ch: "2", sub: "2.1 · NBC · KJRH" }, ABC: { ch: "8", sub: "8.1 · ABC · KTUL" }, FOX: { ch: "23", sub: "23.1 · FOX · FOX23" } };
const TULSA_TEAMS = ["KC", "DAL"];
// The apps we have: NFL Sunday Ticket (on YouTube), Prime Video, Peacock and Netflix. (HBO Max and Disney+ don't
// carry NFL games; ESPN and NFL Network aren't in any of them.)
// Each app: its website, and on phones the link that opens the app itself (falls back to the website).
const WATCH_APPS = [
  [/prime/i, "Prime Video", "https://www.primevideo.com/", "aiv://aiv/view"],
  [/netflix/i, "Netflix", "https://www.netflix.com/", "nflx://www.netflix.com/browse"],
  [/youtube/i, "YouTube", "https://www.youtube.com/", "youtube://"],
  [/peacock|^nbc/i, "Peacock", "https://www.peacocktv.com/", ""],
];
const SUNDAY_TICKET = { name: "Sunday Ticket", url: "https://tv.youtube.com/nfl", app: "youtube://" };
// Phones: tapping an app button opens the app; if it hasn't opened after a moment (not installed), the website.
const ON_PHONE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a.wt-ans.app[data-app]");
  if (!a || !ON_PHONE) return;
  e.preventDefault();
  const web = a.href;
  let left = false;
  const gone = () => { left = true; };
  document.addEventListener("visibilitychange", gone, { once: true });
  addEventListener("pagehide", gone, { once: true });
  location.href = a.dataset.app;
  setTimeout(() => { document.removeEventListener("visibilitychange", gone); if (!left && document.visibilityState === "visible") window.open(web, "_blank", "noopener"); }, 1400);
});
const WATCH_CABLE = [[/^espn2?$/i, "ESPN"], [/^nfl ?(net|network)|^nfln$/i, "NFL Network"]];
function watchInfo(broadcast) {
  const nets = String(broadcast || "").split(/\s*[/,]\s*/).filter(Boolean);
  const air = nets.map((n) => n.toUpperCase().replace(/^FOX.*/, "FOX").replace(/^CBS.*/, "CBS").replace(/^NBC.*/, "NBC").replace(/^ABC.*/, "ABC")).find((n) => TULSA_TV[n]);
  const apps = nets.flatMap((n) => WATCH_APPS.filter(([re]) => re.test(n)).map(([, name, url, app]) => ({ name, url, app })));
  const cable = nets.flatMap((n) => WATCH_CABLE.filter(([re]) => re.test(n)).map(([, name]) => name));
  return { nets, air, apps, cable };
}
async function openWatch() {
  const sp = state.live?.sp || state.week?.sp;
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("tv")} Where to Watch <span class="muted small">Week ${sp}</span></h2></div><div class="wt-pop"><div class="loading"><span class="spinner"></span> Loading this week's games…</div></div>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full");
  const el = $("pl-modal-body").querySelector(".wt-pop");
  let d;
  try { d = await fetchScoreboard(sp); } catch (e) { if (el.isConnected) el.innerHTML = `<div class="banner">${esc(e.message)}</div>`; return; }
  if (!el.isConnected) return;
  const games = [...(d.games || [])];
  if (!games.length) { el.innerHTML = `<p class="muted">No NFL games found for this week.</p>`; return; }

  // Your starters (and your opponent's) in each game, from this week's rosters.
  const w = state.weekCache?.[state.base.current]?.sp === sp ? state.weekCache[state.base.current] : state.week;
  const me = String(myTeamId() || ""), mu = w?.matchups?.find((m) => [m.home?.teamId, m.away?.teamId].map(String).includes(me));
  const opp = mu ? String(String(mu.home?.teamId) === me ? mu.away?.teamId : mu.home?.teamId) : "";
  const byPro = {};
  for (const s of w?.sides || []) for (const p of s.players) if (p.proId && (String(s.teamId) === me || String(s.teamId) === opp)) (byPro[p.proId] ||= []).push({ ...p, mine: String(s.teamId) === me });
  const who = (g, mine) => [...(byPro[g.home.proId] || []), ...(byPro[g.away.proId] || [])].filter((p) => p.mine === mine && p.slotId !== BENCH && p.slotId !== IR);

  // Which CBS / FOX game Tulsa gets when a network has several at the same time.
  const slotKey = (g) => `${Math.round(new Date(g.date) / 9e5)}`;
  const groups = {};
  for (const g of games) { const { air } = watchInfo(g.broadcast); if (air === "CBS" || air === "FOX") (groups[`${slotKey(g)}|${air}`] ||= []).push(g); }
  const isTulsaTeam = (g) => TULSA_TEAMS.includes(g.home.abbr) || TULSA_TEAMS.includes(g.away.abbr);
  const airNote = (g, air) => {
    const grp = groups[`${slotKey(g)}|${air}`] || [g];
    if (grp.length < 2) return "yes";
    const pick = grp.find(isTulsaTeam);
    return pick ? (pick === g ? "yes" : "no") : "maybe";
  };

  // One plain answer per game: the antenna channel, or the app / cable channel.
  const antenna = (t, why) => `<div class="wt-ans air"><span class="wt-ico">${ic("broadcast")}</span><span class="wt-big">Channel ${t.ch}</span><span class="wt-sub">${esc(why ? `${why} · ${t.sub}` : t.sub)}</span></div>`;
  const appBox = (a, sub) => `<a class="wt-ans app" href="${a.url}" target="_blank" rel="noopener" ${a.app ? `data-app="${esc(a.app)}"` : ""}><span class="wt-ico">${ic("device-mobile")}</span><span class="wt-big">${esc(a.name)}</span><span class="wt-sub">${esc(sub)}</span></a>`;
  // Sunday afternoon CBS / FOX games are all on Sunday Ticket, except the ones on Tulsa TV, which Sunday Ticket
  // blacks out: those get the antenna channel. A game is surely on Tulsa TV when it's the Chiefs or Cowboys, or
  // the only game on that network at that time (the late national game). Any other one Tulsa happens to pick
  // shows as blacked out in Sunday Ticket, so its box says which channel to turn to.
  // NBC games: Peacock. Games not on Sunday Ticket and not in our apps (ABC, Thanksgiving / Saturday / Christmas
  // CBS and FOX): the antenna channel.
  const sundayAfternoon = (g) => { const d = new Date(g.date); return d.getDay() === 0 && d.getHours() < 18; };
  const where = (g) => {
    const { nets, air, apps, cable } = watchInfo(g.broadcast);
    const out = [];
    if (air) {
      const t = TULSA_TV[air], note = airNote(g, air);
      if ((air === "CBS" || air === "FOX") && sundayAfternoon(g)) {
        if (note === "yes") out.push(antenna(t, "Blacked out on Sunday Ticket in Tulsa"));
        else out.push(appBox(SUNDAY_TICKET, `On YouTube · blacked out? It's on Channel ${t.ch}`));
      } else if (air === "NBC" && apps.some((a) => a.name === "Peacock")) { /* Peacock below */ }
      else out.push(antenna(t));
    }
    for (const a of apps) out.push(appBox(a, "In the app"));
    if (!air && !apps.length) for (const c of cable) out.push(`<div class="wt-ans cable"><span class="wt-ico">${ic("tv")}</span><span class="wt-big">${esc(c)}</span><span class="wt-sub">Not on antenna TV or in our apps</span></div>`);
    if (!out.length) out.push(`<div class="wt-ans"><span class="wt-big">${nets.length ? esc(nets.join(" / ")) : "Not announced yet"}</span></div>`);
    return out.join("");
  };

  const day = (g) => new Date(g.date).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const time = (g) => new Date(g.date).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const side = (s) => `<span class="wt-team">${proIc(s.proId)}<b>${esc(NFL_NAMES[s.abbr]?.split(" ").pop() || s.abbr)}</b></span>`;
  const names = (list) => list.map((p) => esc(shortName(p.name))).join(", ");
  const status = (g) => g.state === "in" ? `<span class="badge live">LIVE</span> <span class="wt-score">${g.away.score ?? 0}–${g.home.score ?? 0}</span> <span class="muted small">${esc(g.detail || "")}</span>`
    : g.state === "post" ? `<span class="wt-score">${g.away.score ?? 0}–${g.home.score ?? 0}</span> <span class="muted small">Final</span>`
    : `<span class="wt-time">${esc(day(g).split(",")[0])} ${time(g)}</span>`;
  const gameHtml = (g) => {
    const mine = who(g, true), theirs = who(g, false);
    return `<div class="wt-game ${g.state === "in" ? "live" : g.state === "post" ? "over" : ""} ${mine.length ? "has-mine" : ""}">
      <div class="wt-top"><div class="wt-match">${side(g.away)}<span class="muted">at</span>${side(g.home)}</div><div class="wt-status">${status(g)}</div></div>
      ${g.state === "post" ? "" : `<div class="wt-where">${where(g)}</div>`}
      ${mine.length || theirs.length ? `<div class="wt-who small">${mine.length ? `<span><b>Yours:</b> ${names(mine)}</span>` : ""}${theirs.length ? `<span class="muted"><b>Opponent's:</b> ${names(theirs)}</span>` : ""}</div>` : ""}
    </div>`;
  };
  // Like the Live tab: games on now, then the ones coming up (by kickoff), then the ones that are over.
  const byTime = (a, b) => new Date(a.date) - new Date(b.date);
  const live = games.filter((g) => g.state === "in").sort(byTime);
  const next = games.filter((g) => g.state === "pre").sort(byTime);
  const over = games.filter((g) => g.state === "post").sort((a, b) => new Date(b.date) - new Date(a.date));
  let lastDay = "";
  const nextHtml = next.map((g) => { const dh = day(g) !== lastDay ? `<h3 class="wt-day">${esc(day(g))}</h3>` : ""; lastDay = day(g); return dh + gameHtml(g); }).join("");
  el.innerHTML = `<div class="wt-how"><b>${ic("broadcast")} Antenna TV:</b> set your TV to <b>Antenna</b> (or "Air"), then type the channel number.</div>
    ${live.length ? `<h3 class="wt-sec live">${ic("broadcast")} On now</h3>${live.map(gameHtml).join("")}` : ""}
    ${next.length ? `<h3 class="wt-sec">Coming up</h3>${nextHtml}` : ""}
    ${over.length ? `<h3 class="wt-sec over">Already over</h3>${over.map(gameHtml).join("")}` : ""}
    <div class="wt-always small">
      <p><b>Antenna channels:</b> CBS is <b>6</b> · NBC is <b>2</b> · ABC is <b>8</b> · FOX is <b>23</b></p>
      <p><b>Sunday afternoons:</b> watch on Sunday Ticket (YouTube). If a game says it's blacked out there, it's on Tulsa TV: use the antenna channel.</p>
      <p><b>Thursday night:</b> Prime Video · <b>Sunday night:</b> Peacock</p>
    </div>`;
}

// ---------- NFL standings (divisions and conferences) ----------
// ESPN's public standings, read straight from the browser (ESPN allows it), so no Netlify function is used.
async function fetchNflStandings() {
  const res = await fetch(`https://site.api.espn.com/apis/v2/sports/football/nfl/standings?level=3&season=${encodeURIComponent(state.base.season)}&seasontype=2`);
  if (!res.ok) throw new Error(`Couldn't load NFL standings (${res.status}).`);
  const d = await res.json();
  return (d.children || []).map((c) => ({
    name: c.name, abbr: c.abbreviation,
    divisions: (c.children || []).map((dv) => ({
      name: dv.name.replace(`${c.abbreviation} `, ""),
      teams: (dv.standings?.entries || []).map((e) => {
        const s = Object.fromEntries((e.stats || []).map((x) => [x.name, x]));
        const v = (k) => s[k]?.value, dv2 = (k) => s[k]?.displayValue;
        return { abbr: e.team.abbreviation, name: e.team.displayName, nick: e.team.name || e.team.shortDisplayName, w: v("wins") || 0, l: v("losses") || 0, t: v("ties") || 0,
          pct: dv2("winPercent"), pctV: v("winPercent") ?? 0, seed: v("playoffSeed") || null, div: dv2("divisionRecord"), conf: dv2("vs. Conf."), home: dv2("Home"), road: dv2("Road"), strk: dv2("streak"),
          pf: v("pointsFor") || 0, pa: v("pointsAgainst") || 0, diff: v("differential") ?? (v("pointsFor") || 0) - (v("pointsAgainst") || 0), gb: dv2("gamesBehind") };
      // ESPN lists a division's teams in no particular order: best record first, ties by ESPN's playoff seed
      // (which already applies the NFL's tiebreakers).
      }).sort((x, y) => y.pctV - x.pctV || (x.seed || 99) - (y.seed || 99)),
    })),
  }));
}
// ESPN's Football Power Index: each team's rating (points better than an average team on a neutral field) and its
// projected record and playoff chances. Public and readable from the browser, like the standings.
async function fetchNflFpi(season) {
  const res = await fetch(`https://site.web.api.espn.com/apis/fitt/v3/sports/football/nfl/powerindex?region=us&lang=en&season=${encodeURIComponent(season)}&limit=40`);
  if (!res.ok) throw new Error(`Couldn't load playoff odds (${res.status}).`);
  const d = await res.json();
  const out = {};
  for (const e of d.teams || []) {
    const cat = (n) => (e.categories || []).find((c) => c.name === n)?.values || [];
    const f = cat("fpi"), pr = cat("projections");
    out[e.team.abbreviation] = { fpi: f[0] ?? null, projW: pr[0] ?? null, projL: pr[1] ?? null, div: pr[4] ?? null, playoffs: pr[5] ?? null,
      divRound: pr[6] ?? null, superBowl: pr[7] ?? null, winSB: pr[8] ?? null, confGame: pr[9] ?? null };
  }
  return { teams: out, updated: d.lastUpdated };
}
// The postseason's games so far (Wild Card, Divisional, Conference, Super Bowl), once there are any.
async function fetchNflPost(season) {
  const weeks = [[1, "wc"], [2, "div"], [3, "conf"], [5, "sb"]];
  const lists = await Promise.all(weeks.map(([wk]) => fetch(`https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${encodeURIComponent(season)}&seasontype=3&week=${wk}`).then((r) => (r.ok ? r.json() : { events: [] })).catch(() => ({ events: [] }))));
  return lists.flatMap((d, i) => (d.events || []).map((e) => {
    const c = e.competitions?.[0] || {}, side = (h) => { const x = (c.competitors || []).find((q) => q.homeAway === h) || {}; return { abbr: x.team?.abbreviation || "", score: x.score != null ? Number(x.score) : null, winner: !!x.winner }; };
    return { round: weeks[i][1], state: e.status?.type?.state || "pre", detail: e.status?.type?.shortDetail || "", home: side("home"), away: side("away") };
  })).filter((g) => g.home.abbr && g.away.abbr && g.home.abbr !== "TBD");
}
function openNflStandings() {
  const f = (state.nflStF ||= { view: "div" });
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${ic("list-numbers")} NFL Standings <span class="muted small">${esc(state.base.season)}</span></h2></div><div class="ns-pop"></div>`);
  $("pl-modal").querySelector(".modal-card").classList.add("pm-full", "dvp-card");
  const el = $("pl-modal-body").querySelector(".ns-pop");
  const draw = () => {
    if (!el.isConnected) return;
    const S = state.nflSt;
    if (!S || S.season !== state.base.season || (!S.error && Date.now() - S.at > 6e5)) {
      el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading NFL standings…</div>`;
      if (!state.nflStLoading) {
        state.nflStLoading = true;
        fetchNflStandings().then((c) => { state.nflSt = { season: state.base.season, confs: c, at: Date.now() }; })
          .catch((e) => { state.nflSt = { season: state.base.season, error: e.message, confs: [] }; })
          .finally(() => { state.nflStLoading = false; draw(); });
      }
      return;
    }
    if (S.error) { el.innerHTML = `<div class="banner">${esc(S.error)}</div>`; return; }
    // Playoff picture and bracket: ESPN's FPI odds and the postseason games (refreshed every 10 minutes).
    if (f.view === "pic" || f.view === "bkt") {
      const FP = state.nflFpi;
      if (!FP || FP.season !== state.base.season || (!FP.error && Date.now() - FP.at > 6e5)) {
        el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading playoff odds…</div>`;
        if (!state.nflFpiLoading) {
          state.nflFpiLoading = true;
          const season = state.base.season;
          Promise.all([fetchNflFpi(season), fetchNflPost(season)]).then(([fp, post]) => { state.nflFpi = { season, ...fp, post, at: Date.now() }; })
            .catch((e) => { state.nflFpi = { season, error: e.message, teams: {}, post: [], at: Date.now() }; })
            .finally(() => { state.nflFpiLoading = false; draw(); });
        }
        return;
      }
    }
    // Teams your players are on (starters and bench), marked with a dot.
    const mine = new Set((state.week?.sides || []).filter((s) => String(s.teamId) === String(myTeamId() || "")).flatMap((s) => s.players.map((p) => PRO[p.proId])));
    const rec = (t) => `${t.w}-${t.l}${t.t ? `-${t.t}` : ""}`;
    const teamCell = (t, seed) => `<td class="pt-player"><span class="ns-team">${seed ? `<span class="ns-seed ${t.seed <= 7 ? "in" : ""}">${t.seed}</span>` : ""}${proIc(ABBR_PRO[t.abbr])}<span class="nm-full">${esc(t.nick)}</span><span class="nm-short">${esc(t.abbr)}</span>${mine.has(t.abbr) ? `<span class="ns-mine" title="One of your players is on this team"></span>` : ""}</span></td>`;
    const diff = (t) => `<span class="${t.diff > 0 ? "pos" : t.diff < 0 ? "neg" : ""}">${t.diff > 0 ? "+" : ""}${t.diff}</span>`;
    const head = (first, cols) => `<thead><tr><th class="pt-player">${first}</th>${cols.map(([l, tip]) => `<th class="num" title="${esc(tip)}">${l}</th>`).join("")}</tr></thead>`;
    let body;
    if (f.view === "div") {
      const cols = [["W-L", "Record"], ["Pct", "Winning percentage"], ["GB", "Games behind the division leader"], ["Div", "Record in the division"], ["Conf", "Record in the conference"], ["Home", "Home record"], ["Road", "Road record"], ["PF", "Points scored"], ["PA", "Points allowed"], ["Diff", "Point differential"], ["Strk", "Current streak"]];
      body = `<div class="ns-grid">${S.confs.map((c) => c.divisions.map((dv) => `<div class="table-wrap ns-div"><table class="data pt-table ns-table">${head(`${esc(c.abbr)} ${esc(dv.name)}`, cols)}<tbody>${dv.teams.map((t, i) => `<tr class="${i === 0 ? "ns-lead" : ""}">${teamCell(t)}
        <td class="num">${rec(t)}</td><td class="num">${esc(t.pct || "")}</td><td class="num">${esc(t.gb || "–")}</td><td class="num">${esc(t.div || "")}</td><td class="num">${esc(t.conf || "")}</td><td class="num">${esc(t.home || "")}</td><td class="num">${esc(t.road || "")}</td>
        <td class="num">${t.pf}</td><td class="num">${t.pa}</td><td class="num">${diff(t)}</td><td class="num">${esc(t.strk || "")}</td></tr>`).join("")}</tbody></table></div>`).join("")).join("")}</div>`;
    } else if (f.view === "conf") {
      // Conference: seeds 1–16 (division winners take 1–4, wild cards 5–7); a line under the 7th seed.
      const cols = [["W-L", "Record"], ["Pct", "Winning percentage"], ["Div", "Record in the division"], ["Conf", "Record in the conference"], ["Diff", "Point differential"], ["Strk", "Current streak"]];
      body = `<div class="ns-grid two">${S.confs.map((c) => {
        const teams = c.divisions.flatMap((dv) => dv.teams.map((t, i) => ({ ...t, dname: dv.name, leader: i === 0 }))).sort((a, b) => (a.seed || 99) - (b.seed || 99));
        return `<div class="table-wrap ns-div"><table class="data pt-table ns-table">${head(`<span title="${esc(c.name)}">${esc(c.abbr || c.name)}</span>`, cols)}<tbody>${teams.map((t) => `<tr class="${t.seed === 7 ? "ns-cut" : ""} ${t.seed <= 4 ? "ns-lead" : ""}">${teamCell(t, true)}
          <td class="num">${rec(t)}</td><td class="num">${esc(t.pct || "")}</td><td class="num">${esc(t.div || "")}</td><td class="num">${esc(t.conf || "")}</td><td class="num">${diff(t)}</td><td class="num">${esc(t.strk || "")}</td></tr>`).join("")}</tbody></table></div>`;
      }).join("")}</div><p class="small muted">Seeds 1–4: division leaders (1st gets the only bye). 5–7: wild cards. The line marks the playoff cutoff.</p>`;
    } else if (f.view === "pic") {
      // Playoff picture: each conference's seven playoff teams as of today, then the rest, with ESPN's FPI odds.
      const FP = state.nflFpi, O = FP.teams || {};
      const pc = (v) => (v == null ? "–" : v >= 99.95 ? "100%" : v >= 99.5 ? ">99%" : v > 0 && v < 0.5 ? "<1%" : `${Math.round(v)}%`);
      const heat = (v) => (v == null ? "" : `style="background:rgba(22,163,74,${(Math.min(v, 100) / 100 * 0.32).toFixed(2)})"`);
      const cols = [["Proj", "FPI projected final record"], ["Playoffs", "Chance to make the playoffs"], ["Div", "Chance to win the division"], ["Div rd", "Chance to reach the divisional round (a Wild Card win, or the 1 seed's bye)"],
        ["Conf", "Chance to reach the conference championship game"], ["SB", "Chance to reach the Super Bowl"], ["Win SB", "Chance to win the Super Bowl"]];
      const row = (t) => { const o = O[t.abbr] || {}; return `<tr class="${t.seed === 7 ? "ns-cut" : ""}">${teamCell(t, true)}
        <td class="num">${rec(t)}</td><td class="num">${o.projW != null ? `${Math.round(o.projW)}-${Math.round(o.projL)}` : "–"}</td>
        ${["playoffs", "div", "divRound", "confGame", "superBowl", "winSB"].map((k, i) => `<td class="num ${i === 0 ? "ns-big" : ""}" ${heat(o[k])}>${pc(o[k])}</td>`).join("")}</tr>`; };
      body = FP.error ? `<div class="banner">${esc(FP.error)}</div>` : `<div class="ns-grid two">${S.confs.map((c) => {
        const teams = c.divisions.flatMap((dv) => dv.teams).sort((a, b) => (a.seed || 99) - (b.seed || 99));
        return `<div class="table-wrap ns-div"><table class="data pt-table ns-table">${head(`<span title="${esc(c.name)}">${esc(c.abbr || c.name)}</span>`, [["W-L", "Record"], ...cols])}<tbody>${teams.map(row).join("")}</tbody></table></div>`;
      }).join("")}</div><p class="small muted">Seeds as of today (the line marks the playoff cutoff). Odds from ESPN's Football Power Index, which plays out the rest of the season thousands of times${FP.updated ? `; updated ${esc(new Date(FP.updated).toLocaleDateString(undefined, { month: "short", day: "numeric" }))}` : ""}.</p>`;
    } else {
      // Bracket: today's seeds (1 seed's bye; 2v7, 3v6, 4v5; the Divisional round reseeded so the 1 seed plays the
      // lowest seed left; the conference championships; the Super Bowl). Each game: ESPN's result once it's
      // played, otherwise the favorite by FPI rating (plus home field for the higher seed) advances.
      const FP = state.nflFpi, O = FP.teams || {}, post = FP.post || [];
      const byAbbr = Object.fromEntries(S.confs.flatMap((c) => c.divisions.flatMap((dv) => dv.teams)).map((t) => [t.abbr, t]));
      const HFA = 1.5, SD = 13;
      const game = (round, a, b, neutral = false) => {
        const real = post.find((g) => g.round === round && [g.home.abbr, g.away.abbr].sort().join() === [a.abbr, b.abbr].sort().join());
        const fa = O[a.abbr]?.fpi, fb = O[b.abbr]?.fpi;
        const p = fa != null && fb != null ? normCdf((fa - fb + (neutral ? 0 : HFA)) / SD) : 0.5;
        const sc = (t) => (real ? (real.home.abbr === t.abbr ? real.home : real.away) : null);
        const final = real?.state === "post", live = real?.state === "in";
        const winner = final ? (sc(a).winner ? a : b) : p >= 0.5 ? a : b;
        return { a, b, p, winner, final, live, real, sa: sc(a)?.score, sb: sc(b)?.score, detail: real?.detail || "" };
      };
      const conf = (c) => {
        const seeds = c.divisions.flatMap((dv) => dv.teams).filter((t) => t.seed && t.seed <= 7).sort((x, y) => x.seed - y.seed);
        if (seeds.length < 7) return null;
        const s = (n) => seeds[n - 1];
        const wc = [[2, 7], [3, 6], [4, 5]].map(([x, y]) => game("wc", s(x), s(y)));
        const left = [s(1), ...wc.map((g) => g.winner)].sort((x, y) => x.seed - y.seed);
        const dv = [game("div", left[0], left[3]), game("div", left[1], left[2])];
        const cc = [dv[0].winner, dv[1].winner].sort((x, y) => x.seed - y.seed);
        const ch = game("conf", cc[0], cc[1]);
        // The Wild Card column in bracket order: the 1 seed's bye next to the game whose winner visits them, then
        // the two games whose winners meet each other.
        const fed = (team) => wc.find((g) => g.winner === team);
        const wcPairs = [[{ bye: s(1) }, fed(left[3])], [fed(left[1]), fed(left[2])]];
        return { c, bye: s(1), wc, wcPairs, dv, ch, champ: ch.winner };
      };
      const B = S.confs.map(conf).filter(Boolean);
      const sb = B.length === 2 ? game("sb", B[0].champ, B[1].champ, true) : null;
      const team = (g, t, sc) => {
        const won = g.winner === t, fav = !g.final && !g.live && g.winner === t;
        const pct = g.final || g.live ? (sc ?? "") : `${Math.round((t === g.a ? g.p : 1 - g.p) * 100)}%`;
        return `<div class="nb-row ${g.final ? (won ? "win" : "lose") : fav ? "fav" : ""}"><span class="ns-seed in">${t.seed}</span>${proIc(ABBR_PRO[t.abbr])}<strong>${esc(t.abbr)}</strong><span class="muted small">${rec(t)}</span>${mine.has(t.abbr) ? `<span class="ns-mine"></span>` : ""}<span class="nb-p">${pct}</span></div>`;
      };
      const card = (g, order = [g.a, g.b]) => `<div class="nb-game ${g.final ? "final" : g.live ? "live" : "proj"}">${order.map((x) => team(g, x, x === g.a ? g.sa : g.sb)).join("")}${g.live ? `<div class="nb-note"><span class="badge live">LIVE</span> ${esc(g.detail)}</div>` : g.final ? `<div class="nb-note muted">Final</div>` : ""}</div>`;
      // A real bracket: AFC rounds from the left, NFC mirrored from the right, the Super Bowl in the middle. Each
      // game sits centered between the two that feed it (equal-height cells), so the connecting lines, drawn in CSS,
      // line up at any size. Phones scroll it sideways.
      const byeCard = (tm) => `<div class="nb-game bye"><div class="nb-row fav"><span class="ns-seed in">1</span>${proIc(ABBR_PRO[tm.abbr])}<strong>${esc(tm.abbr)}</strong><span class="muted small">${rec(tm)}</span>${mine.has(tm.abbr) ? `<span class="ns-mine"></span>` : ""}</div><div class="nb-note muted">First-round bye</div></div>`;
      const cell = (inner) => `<div class="nbx-cell"><div class="nbx-card">${inner}</div></div>`;
      const col = (side, cls, pairs) => `<div class="nbx-col ${side} ${cls}">${pairs.map((pr) => `<div class="nbx-pair ${pr.length > 1 ? "two" : ""}">${pr.map(cell).join("")}</div>`).join("")}</div>`;
      const confCols = (x, side) => {
        const wcCol = col(side, "nbx-wc", x.wcPairs.map((pr) => pr.map((g) => (g.bye ? byeCard(g.bye) : card(g)))));
        const dvCol = col(side, "nbx-dv feed", [[card(x.dv[0]), card(x.dv[1])]]);
        const chCol = col(side, "nbx-ch feed", [[card(x.ch, [x.dv[0].winner, x.dv[1].winner])]]);
        return side === "l" ? [wcCol, dvCol, chCol] : [chCol, dvCol, wcCol];
      };
      const heads = B.length === 2 ? ["Wild Card", "Divisional", `${B[0].c.abbr} Championship`, "Super Bowl", `${B[1].c.abbr} Championship`, "Divisional", "Wild Card"] : [];
      const anyReal = post.length > 0;
      body = FP.error ? `<div class="banner">${esc(FP.error)}</div>` : B.length < 2 ? `<p class="muted">The bracket shows once both conferences have seven seeds.</p>` : `<div class="nbx-scroll"><div class="nbx">
          ${heads.map((h, i) => `<div class="nbx-head ${i === 3 ? "sb" : ""}">${esc(h)}</div>`).join("")}
          ${confCols(B[0], "l").join("")}
          <div class="nbx-col nbx-sb feed both"><div class="nbx-pair"><div class="nbx-cell"><div class="nbx-card">${card(sb, [B[0].champ, B[1].champ])}
            <div class="nb-champ">${ic("trophy")} ${proIc(ABBR_PRO[sb.winner.abbr])} <strong>${esc(byAbbr[sb.winner.abbr]?.name || sb.winner.abbr)}</strong><span class="muted small">${sb.final ? "Champions" : "Projected champion"}</span></div></div></div></div></div>
          ${confCols(B[1], "r").join("")}
        </div></div>
        <p class="small muted">${anyReal ? "Real matchups and scores where the playoffs have started; the rest projected." : "If the season ended today: current seeds, with the favorite advancing."} Percentages are each team's chance to win that game, from ESPN's FPI ratings with home field for the higher seed (the Super Bowl is neutral).<span class="nbx-hint"> Swipe sideways to see the whole bracket.</span></p>`;
    }
    el.innerHTML = `<div class="filters"><div class="seg" id="ns-view">${[["div", "Divisions"], ["conf", "Conferences"], ["pic", `<span class="nm-full">Playoff picture</span><span class="nm-short">Picture</span>`], ["bkt", "Bracket"]].map(([k, l]) => `<button type="button" data-v="${k}" class="${f.view === k ? "active" : ""}">${l}</button>`).join("")}</div>
      ${mine.size ? `<span class="small muted"><span class="ns-mine"></span> your players' teams</span>` : ""}</div>${body}<p class="fc-credit small muted">Data: ESPN</p>`;
    el.querySelectorAll("#ns-view button").forEach((b) => b.addEventListener("click", () => { f.view = b.dataset.v; draw(); }));
    // The bracket gets a wider popup on computers so all seven columns fit without scrolling.
    el.closest(".modal-card")?.classList.toggle("nb-wide", f.view === "bkt");
  };
  draw();
}


// The Injury Report's columns, shared with the Players table on computers.
function injuryKit(D, week) {
  const owners = new Map((week?.sides || []).flatMap((sd) => sd.players.map((p) => [String(p.id), sd.teamId])));
  const me = String(myTeamId() || "");
  const ownerTag = (id) => { const t = owners.get(String(id)); return t ? `<span class="inj-owner" title="${esc(team(t).name)}">${esc(team(t).abbrev)}</span>` : `<span class="inj-owner fa">FA</span>`; };
  // Weeks in a row (most recent first) the player's team played without him, from the nflverse snaps.
  const weeksOut = (p) => {
    const U = state.usage, abbr = PRO[p.proId];
    if (!U?.byId || !abbr || !U.teams?.[abbr]) return null;
    const pl = U.byId.get(Number(p.id));
    const played = Object.keys(U.teams[abbr]).map(Number).filter((wk) => wk <= (state.week?.sp || 99)).sort((a, b) => b - a);
    let n = 0;
    for (const wk of played) { const e = pl?.w?.[wk]; if (e && e[3] === abbr && (e[0] > 0 || e[2] > 0)) break; n++; }
    return pl || n ? n : null;
  };
  const snap = (id) => usageOf(id)?.last.pct;
  // His backups: the healthy players listed under him at his spot on the depth chart. If he isn't
  // listed (or nobody healthy is under him), the healthy backups behind each spot's current starter.
  const backups = (p) => {
    const C = depthCols(D.depth?.[p.proId], p.pos), me = String(p.id);
    for (const c of C) {
      const i = c.findIndex(([id]) => String(id) === me);
      const below = i >= 0 ? c.slice(i + 1).filter((x) => !depthOut(x)) : [];
      if (below.length) return below;
    }
    const healthy = C.map((c) => c.filter((x) => !depthOut(x) && String(x[0]) !== me));
    const starters = new Set(healthy.map((c) => String(c[0]?.[0])));
    const out = [], seen = new Set();
    for (let d = 1; d < 8; d++) for (const c of healthy) {
      const x = c[d];
      if (x && !starters.has(String(x[0])) && !seen.has(String(x[0]))) { seen.add(String(x[0])); out.push(x); }
    }
    return out;
  };
  const nextUp = (p) => backups(p)[0];
  // Of those backups, whoever played the most snaps last game (depth order breaks ties).
  const fantasyNext = (p) => backups(p).map((x, i) => [x, snap(x[0]) ?? -1, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2])[0]?.[0];
  // Fantasy week he could be back: ESPN's return date mapped to his team's next game on or after it
  // (byes skipped). IR players also have to sit four games. Questionable/doubtful: the next game.
  const retWeek = (p) => {
    if (/^Season/.test(recovery(p)) && p.status === "Injured Reserve") return "season";
    const up = D.upcoming?.[p.proId] || [];
    let wk = p.returnWeek ?? null;
    if (p.status === "Injured Reserve" && up.length) wk = Math.max(wk ?? 0, up[Math.min(Math.max(0, 4 - (p.out ?? 0)), up.length - 1)]);
    if (wk == null && /Questionable|Doubtful|Day-To-Day/.test(p.status)) wk = p.nextWeek ?? up[0] ?? null;
    return wk || null;
  };
  const retCell = (p) => {
    const wk = p.ret;
    if (wk === "season") return `<span class="muted">Season</span>`;
    if (wk == null) return `<span class="muted">${p.status === "Injured Reserve" ? "IR" : "–"}</span>`;
    const cur = state.base.current, bye = D.byes?.[p.proId];
    const games = (D.upcoming?.[p.proId] || []).filter((w) => w < wk).length;
    const sub = [wk <= cur ? "this week" : games ? `misses ${games} game${games > 1 ? "s" : ""}` : "next game", bye && bye > cur && bye < wk ? `bye wk ${bye}` : ""].filter(Boolean).join(" · ");
    return `<strong>Wk ${wk}</strong>${!games && /Questionable|Doubtful|Day-To-Day/.test(p.status) ? ` <span class="muted small">GTD</span>` : ""}<div class="pt-sub">${sub}</div>`;
  };
  const who = (x, p) => (x ? `${plink(x[0], shortName(x[1]))} ${ownerTag(x[0])} ${moveBtns({ id: x[0], name: x[1], posId: posIdOf(p.pos), proId: p.proId })}${snap(x[0]) != null ? `<div class="pt-sub">${pctTxt(snap(x[0]))} snaps last game</div>` : ""}` : `<span class="muted">–</span>`);
  const recovery = (p) => { const t = `${p.type} ${p.detail} ${p.status}`; return RECOVERY.find(([re]) => re.test(t))?.[1] || "Varies"; };

  const enrich = (p) => { const x = { ...p, out: weeksOut(p), next: nextUp(p), fnext: fantasyNext(p) }; x.ret = retWeek(x); return x; };
  const cols = [
    { key: "name", label: "Player", cls: "pt-player", dir: 1, render: (p) => `<div class="pt-name inj-name">${plinkNm(p)}</div><div class="pt-sub inj-sub">${esc(p.pos)} ${ownerTag(p.id)}${injBadge({ injury: INJ_CODE[p.status] || p.status.toUpperCase() })}${moveBtns({ id: p.id, name: p.name, posId: posIdOf(p.pos), proId: p.proId })}</div>` },
    { key: "status", label: "Status", dir: 1, sort: (p) => INJ_ORDER[p.status] ?? 9, render: (p) => esc(p.status) },
    { key: "type", label: "Injury", dir: 1, render: (p) => `<span ${p.note ? `data-tip="${esc(`<b>${esc(p.name)}</b>${esc(p.note)}`)}"` : ""}>${esc([p.type, p.detail].filter(Boolean).join(" – ") || (p.status === "Suspension" ? "Suspension" : "Not disclosed"))}${p.side ? ` <span class="muted">(${esc(p.side)})</span>` : ""}</span>` },
    { key: "recovery", label: "Typical recovery", title: "Typical time missed for this kind of injury (a rough guide)", dir: 1, sort: (p) => recovery(p), render: (p) => esc(recovery(p)) },
    { key: "out", label: "Weeks out", title: "Games in a row his team has played without him (from nflverse snap counts)", num: true, render: (p) => (p.out == null ? `<span class="muted">–</span>` : String(p.out)) },
    { key: "ret", label: "Possible return", title: "Fantasy week he could be back: ESPN's return date matched to his team's schedule (byes skipped). IR players must sit at least four games.", dir: 1, sort: (p) => (p.ret === "season" ? 99 : p.ret ?? 98), render: retCell },
    { key: "next", label: "Next up", title: "Next healthy player behind him on the team's depth chart", dir: 1, sort: (p) => p.next?.[1] || "~", render: (p) => who(p.next, p) },
    { key: "fnext", label: "Fantasy fill-in", title: "Of his healthy backups, the one who played the most snaps last game", dir: 1, sort: (p) => p.fnext?.[1] || "~", render: (p) => who(p.fnext, p) },
  ];
  return { owners, me, ownerTag, enrich, cols, byId: new Map(D.players.map((p) => [String(p.id), p])) };
}
function renderInjuries(el = $("view-injuries"), redraw = () => renderInjuries()) {
  ensureUsage(); // weeks missed and snap shares fill in when they arrive
  const D = ensureInjuries(), week = ensureCurrentRosters();
  if (!D) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading the injury report…</div>`; setTimeout(() => { if (el.isConnected) redraw(); }, 800); return; }
  if (D.error) { el.innerHTML = `<div class="banner">${esc(D.error)}</div>`; return; }
  const f = (state.injF ||= { pos: "ALL", roster: "all", mine: false, sort: { key: "status", dir: 1 } });
  const K = injuryKit(D, week), { owners, me } = K, cols = K.cols;
  const rows = D.players
    .filter((p) => f.pos === "ALL" || p.pos === f.pos)
    .filter((p) => f.roster === "all" || (f.roster === "rostered" ? owners.has(String(p.id)) : !owners.has(String(p.id)) || (f.mine && String(owners.get(String(p.id))) === me)))
    .map(K.enrich);
  const btn = (key, val, label) => `<button type="button" data-${key}="${val}" class="${f[key] === val ? "active" : ""}">${label}</button>`;
  el.innerHTML = `<div class="filters inj-filters">
      <div class="seg">${["ALL", "QB", "RB", "WR", "TE", "K"].map((p) => btn("pos", p, p === "ALL" ? "All" : p)).join("")}</div>
      <div class="seg">${btn("roster", "all", "All")}${btn("roster", "available", "Available")}${btn("roster", "rostered", "On rosters")}</div>
    </div>
    <div id="inj-table"></div>
    <p class="fc-credit small muted">Data: ESPN · <a href="https://github.com/nflverse/nflverse-data" target="_blank" rel="noopener">nflverse</a> (CC BY 4.0)</p>`;
  const draw = () => {
    const box = el.querySelector("#inj-table");
    if (!rows.length) { box.innerHTML = `<p class="muted">No players match those filters.</p>`; return; }
    box.replaceChildren(sortableTable(cols, rows, f.sort, draw, { tableClass: "pt-table inj-table" }));
  };
  draw();
  el.querySelectorAll("[data-pos],[data-roster]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.pos) f.pos = b.dataset.pos;
    if (b.dataset.roster) f.roster = b.dataset.roster;
    redraw();
  }));
  el.querySelector("#inj-mine")?.addEventListener("change", (e) => { f.mine = e.target.checked; redraw(); });
}

// ---------- Team usage tab ----------
// Every QB/RB/WR/TE on one NFL team, week by week, in one of three views:
// share of offensive snaps, share of the team's targets, share of the team's rushing attempts, or share
// of its red-zone targets + carries (plays inside the opponent's 20).
// Week entries are [snaps, snap%, targets, team, carries, rz?: [targets, carries, inside10, tds, passAtt]];
// team weeks are [snaps, targets, carries, rzTargets, rzCarries]. count/team are an index or a function.
const UT_MODES = {
  snap: { label: "Snap share", count: 0, team: 0, unit: "snaps", what: "offensive snaps", full: 100, pos: ["QB", "RB", "WR", "TE"] },
  tgt: { label: "Target share", count: 2, team: 1, unit: "tgt", what: "targets", full: 35, pos: ["RB", "WR", "TE"] },
  rush: { label: "Rushing share", count: 4, team: 2, unit: "att", what: "rushing attempts", full: 70, pos: ["QB", "RB", "WR", "TE"] },
  rz: { label: "Red zone", count: (e) => (e[5]?.[0] || 0) + (e[5]?.[1] || 0), team: (t) => (t[3] || 0) + (t[4] || 0), unit: "rz", what: "red-zone targets and carries", full: 50, pos: ["QB", "RB", "WR", "TE"] },
};
const utGet = (row, k) => (typeof k === "function" ? k(row) : row[k]);
function renderUsage(el = $("view-usage"), redraw = () => renderUsage()) {
  ensureValues(); // trade values (used by the player popup) fill in when they arrive
  const U = ensureUsage(), w = state.week, f = state.players;
  if (!U) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading snap counts…</div>`; setTimeout(() => { if (el.isConnected) redraw(); }, 800); return; }
  if (U.error) { el.innerHTML = `<div class="banner">${esc(U.error)}</div>`; return; }
  const teams = Object.keys(NFL_NAMES).filter((t) => U.teams[t]).sort((a, b) => NFL_NAMES[a].localeCompare(NFL_NAMES[b]));
  if (!teams.length) { el.innerHTML = `<p class="muted">No snap counts yet for ${state.base.season}. nflverse posts them the day after games.</p>`; return; }
  if (!teams.includes(f.utTeam)) f.utTeam = teams[0];
  if (!UT_MODES[f.utMode]) f.utMode = "snap";
  const T = f.utTeam, tw = U.teams[T], M = UT_MODES[f.utMode], snapMode = f.utMode === "snap";
  const weeks = U.weeks.filter((wk) => wk <= w.sp);
  const played = weeks.filter((wk) => tw[wk]);
  // Fantasy owner of each player this week, or free agent / waivers.
  const owners = new Map(w.sides.flatMap((s) => s.players).map((p) => [String(p.id), rosteredRow(p)]));
  const fa = faData();
  if (fa && !fa.error) for (const p of fa.players) if (!owners.has(String(p.id))) owners.set(String(p.id), { status: p.status, waiverDate: p.waiverDate });
  const ownerOf = (id) => { const o = owners.get(String(id)); return o ? ownerCell(o) : `<span class="muted">${typeof id === "number" ? "Free agent" : "–"}</span>`; };

  const teamTot = (wk) => (tw[wk] ? utGet(tw[wk], M.team) || 0 : 0);
  const seasonTot = sum(played, teamTot);
  const entry = (p, wk) => (p.w[wk]?.[3] === T ? p.w[wk] : null);
  const count = (p, wk) => { const e = entry(p, wk); return e ? utGet(e, M.count) || 0 : 0; };
  // Share for one week: snap % comes straight from the data; the others are count / team total.
  const share = (p, wk) => {
    const e = entry(p, wk);
    if (!e) return 0;
    return snapMode ? e[1] : teamTot(wk) ? (utGet(e, M.count) / teamTot(wk)) * 100 : 0;
  };
  const players = U.list.map((p) => {
    const games = played.filter((wk) => entry(p, wk));
    if (!games.length) return null;
    const total = sum(games, (wk) => count(p, wk));
    return !snapMode && !total ? null : { ...p, games, total };
  }).filter(Boolean);
  const heat = (pct) => `style="background:rgba(22,163,74,${(Math.min(pct / M.full, 1) * 0.4).toFixed(2)})"`;
  const noGame = `<td class="num ut-none" title="No game (bye or not played yet)">–</td>`;
  // ▲▼: the team's most recent game vs. the player's average in earlier games.
  const lastWk = played.at(-1);
  const trend = (p) => {
    const before = p.games.filter((wk) => wk < lastWk);
    return lastWk && before.length ? usageTrend(share(p, lastWk), sum(before, (wk) => share(p, wk)) / before.length) : "";
  };
  const seasonShare = (p) => (snapMode ? sum(p.games, (wk) => share(p, wk)) / p.games.length : seasonTot ? (p.total / seasonTot) * 100 : null);

  const groups = [["QB", "Quarterbacks"], ["RB", "Running backs"], ["WR", "Wide receivers"], ["TE", "Tight ends"]].filter(([pos]) => M.pos.includes(pos)).map(([pos, label]) => {
    const list = players.filter((p) => p.pos === pos).sort((a, b) => seasonShare(b) - seasonShare(a) || b.total - a.total);
    if (!list.length) return "";
    const groupShare = (wk) => (teamTot(wk) ? (sum(list, (p) => count(p, wk)) / teamTot(wk)) * 100 : null);
    const head = `<tr class="ut-group"><td class="pt-player">${label}${snapMode ? "" : `<div class="pt-sub">Group share of team ${M.what}</div>`}</td>
      ${weeks.map((wk) => (!tw[wk] ? noGame : `<td class="num">${snapMode ? "" : pctTxt(groupShare(wk))}</td>`)).join("")}
      <td class="num">${!snapMode && seasonTot ? pctTxt((sum(list, (p) => p.total) / seasonTot) * 100) : ""}</td></tr>`;
    const rows = list.map((p) => {
      const cells = weeks.map((wk) => {
        if (!tw[wk]) return noGame;
        const e = entry(p, wk);
        if (!e) return `<td class="num ut-dnp" title="Didn't play">0%</td>`;
        const v = share(p, wk);
        const n = utGet(e, M.count) || 0;
        return `<td class="num" ${heat(v)} title="${n} of ${teamTot(wk)} team ${M.what}">${pctTxt(v)}<div class="pt-sub">${n} ${M.unit}</div></td>`;
      }).join("");
      const name = typeof p.id === "number" ? plinkNm({ id: p.id, name: p.name }) : `<span class="nm-full">${esc(p.name)}</span><span class="nm-short">${esc(shortName(p.name))}</span>`;
      const acts = typeof p.id === "number" ? moveBtns({ id: p.id, name: p.name, posId: posIdOf(p.pos), proId: proIdOf(T) }) : "";
      return `<tr><td class="pt-player"><div class="pt-name">${name}${trend(p)} ${acts}</div><div class="ut-owner">${ownerOf(p.id)}</div></td>${cells}
        <td class="num"><strong>${pctTxt(seasonShare(p))}</strong><div class="pt-sub">${p.total} ${M.unit}</div></td></tr>`;
    }).join("");
    return head + rows;
  }).join("");

  const whatCap = M.what[0].toUpperCase() + M.what.slice(1);
  el.innerHTML = `<div class="filters ut-filters">
      <select class="ut-team" aria-label="NFL team">${teams.map((t) => `<option value="${t}" ${t === T ? "selected" : ""}>${esc(NFL_NAMES[t])}</option>`).join("")}</select>
      <div class="seg ut-mode">${Object.entries(UT_MODES).map(([k, m]) => `<button data-m="${k}" class="${f.utMode === k ? "active" : ""}">${m.label}</button>`).join("")}</div>
    </div>
    ${players.length ? `<div class="table-wrap"><table class="data pt-table ut-table"><thead><tr><th class="pt-player">Player</th>${weeks.map((wk) => `<th class="num">Wk ${wk}</th>`).join("")}<th class="num">Season</th></tr></thead>
      <tbody><tr class="ut-total"><td class="pt-player">Team total<div class="pt-sub">${whatCap}</div></td>${weeks.map((wk) => (!tw[wk] ? noGame : `<td class="num">${teamTot(wk)}</td>`)).join("")}<td class="num">${seasonTot}</td></tr>
      ${groups}</tbody></table></div>` : `<p class="muted">No ${M.what} recorded for this team yet.</p>`}${nvCredit()}`;
  el.querySelector(".ut-team").addEventListener("change", (e) => { f.utTeam = e.target.value; redraw(); });
  el.querySelector(".ut-mode").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { f.utMode = b.dataset.m; redraw(); }));
}

// The current week's rosters, loaded in the background if needed (re-renders when ready).
function ensureCurrentRosters() {
  const w = state.weekCache[state.base.current];
  if (w?.nfl) return w;
  if (!state.rostersLoading) {
    state.rostersLoading = true;
    const base = state.base;
    getWeek(base.current).catch(() => {}).finally(() => {
      if (state.base !== base) return;
      state.rostersLoading = false;
      render();
    });
  }
  return null;
}

// teamId -> that team's players this week, each with a trade value.
function rostersWithValues() {
  const w = state.weekCache[state.base.current];
  const out = {};
  for (const s of w.sides) out[s.teamId] = s.players.map((p) => ({ ...p, value: valueOf(p.id) || 0 }));
  return out;
}

// ---------- Trade Analyzer ----------
const TA_POS = ["QB", "RB", "WR", "TE"];

// How many players at each position a team really needs: starting slots, plus one for flex-eligible spots.
function positionNeeds(slots) {
  const k = { QB: slots[0] || 0, RB: slots[2] || 0, WR: slots[4] || 0, TE: slots[6] || 0 };
  if (slots[23]) { k.RB += 1; k.WR += 1; }
  if (slots[3]) { k.RB += 1; k.WR += 1; }
  if (slots[5]) { k.WR += 1; k.TE += 1; }
  if (slots[7]) k.QB += 1;
  for (const p of TA_POS) k[p] = Math.max(1, k[p]);
  return k;
}

function teamProfile(players, needs, slots) {
  const byPos = {};
  for (const pos of TA_POS) {
    const list = players.filter((p) => p.pos === pos && p.slotId !== IR).sort((a, b) => b.value - a.value);
    const core = list.slice(0, needs[pos]);
    byPos[pos] = { list, core, coreValue: sum(core, (p) => p.value), extra: list.slice(needs[pos]) };
  }
  const lineup = optimalLineup(players, slots, (p) => p.value);
  return { players, byPos, total: sum(players, (p) => p.value), lineupValue: lineup.points, lineup };
}

function leagueProfiles(rosters) {
  const needs = positionNeeds(state.base.slotCounts);
  const profiles = {};
  for (const [id, players] of Object.entries(rosters)) profiles[id] = teamProfile(players, needs, state.base.slotCounts);
  const ids = Object.keys(profiles);
  const rankBy = (fn) => {
    const sorted = [...ids].sort((a, b) => fn(profiles[b]) - fn(profiles[a]));
    return Object.fromEntries(sorted.map((id, i) => [id, i + 1]));
  };
  const ranks = { total: rankBy((p) => p.total), lineup: rankBy((p) => p.lineupValue) };
  const avg = {}, slotAvg = {};
  for (const pos of TA_POS) {
    ranks[pos] = rankBy((p) => p.byPos[pos].coreValue);
    avg[pos] = sum(ids, (id) => profiles[id].byPos[pos].coreValue) / ids.length;
    // Average value of each team's 1st, 2nd, ... best player at the position.
    slotAvg[pos] = Array.from({ length: needs[pos] }, (_, i) => sum(ids, (id) => profiles[id].byPos[pos].core[i]?.value || 0) / ids.length);
  }
  return { needs, profiles, ranks, avg, slotAvg, n: ids.length };
}

// Find 1–2 of `pool` whose combined value is closest to `target` (within -10%..+25%).
function bestPackage(pool, target) {
  let best = null;
  const consider = (players) => {
    const v = sum(players, (p) => p.value);
    if (v < target * 0.9 || v > target * 1.25) return;
    const score = Math.abs(v - target) + (players.length - 1) * target * 0.03;
    if (!best || score < best.score) best = { players, value: v, score };
  };
  for (let i = 0; i < pool.length; i++) {
    consider([pool[i]]);
    for (let j = i + 1; j < pool.length; j++) consider([pool[i], pool[j]]);
  }
  return best;
}

function renderTradeAnalyzer() {
  const el = $("view-trade");
  const values = ensureValues();
  ensureUsage(); // snap shares fill in when they arrive
  const week = ensureCurrentRosters();
  if (!values || !week) { el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading rosters and trade values…</div>`; return; }
  if (values.error) { el.innerHTML = `<div class="banner">${esc(values.error)}</div>`; return; }

  const rosters = rostersWithValues();
  const L = leagueProfiles(rosters);
  const teamIds = Object.keys(rosters).sort((a, b) => team(a).name.localeCompare(team(b).name));
  const myKey = `ffb.myteam.${state.leagueId || "default"}`;
  // my = team being analyzed; a/b = the two sides of the mock trade (default: my team vs. another).
  const ta = (state.ta ||= { my: myTeamId() || "", a: "", b: "", give: [], get: [] });
  if (!rosters[ta.my]) ta.my = teamIds[0];
  const me = L.profiles[ta.my];
  const n = L.n;
  const rk = (r) => `${ordinal(r)} of ${n}`;
  const rkCls = (r) => (r <= Math.ceil(n * 0.3) ? "pos" : r > Math.floor(n * 0.7) ? "neg" : "");
  const pname = (p) => `${plink(p.id, p.name)} <span class="muted small">${p.pos}${p.nfl ? " · " + p.nfl : ""}</span>${injBadge(p)}`;

  // --- Team analysis ---
  const posRows = TA_POS.map((pos) => {
    const b = me.byPos[pos], r = L.ranks[pos][ta.my], diff = L.avg[pos] ? (b.coreValue - L.avg[pos]) / L.avg[pos] : 0;
    return `<tr><td><strong>${pos}</strong></td>
      <td>${b.core.map((p) => `<div>${pname(p)} <span class="muted small">${fmtVal(p.value)}</span></div>`).join("") || `<span class="neg">Nobody</span>`}</td>
      <td class="num">${fmtVal(b.coreValue)}</td>
      <td class="num"><span class="${rkCls(r)}">${rk(r)}</span></td>
      <td class="num"><span class="${clsSign(diff)}">${signed(diff * 100, 0)}%</span></td></tr>`;
  }).join("");

  const sortedPos = [...TA_POS].sort((a, b) => L.ranks[a][ta.my] - L.ranks[b][ta.my]);
  const strongest = sortedPos[0], weakest = sortedPos[sortedPos.length - 1];
  const weakPositions = TA_POS.filter((pos) => L.ranks[pos][ta.my] > n / 2).sort((a, b) => L.ranks[b][ta.my] - L.ranks[a][ta.my]);
  const strongPositions = TA_POS.filter((pos) => L.ranks[pos][ta.my] <= n / 2);

  const lacking = [];
  for (const pos of weakPositions) {
    const b = me.byPos[pos];
    // The starting spot where this team falls furthest below a typical team.
    let gapIdx = 0, gap = -Infinity;
    L.slotAvg[pos].forEach((avgV, i) => { const g = avgV - (b.core[i]?.value || 0); if (g > gap) { gap = g; gapIdx = i; } });
    const p = b.core[gapIdx];
    lacking.push(`<strong>${pos}</strong> ranks ${rk(L.ranks[pos][ta.my])}, ${Math.abs(Math.round((b.coreValue - L.avg[pos]) / L.avg[pos] * 100))}% below the league average. ` +
      `Your ${pos}${gapIdx + 1}${p ? ` (${esc(p.name)}, ${fmtVal(p.value)})` : " spot is empty and"} trails a typical ${pos}${gapIdx + 1} (${fmtVal(L.slotAvg[pos][gapIdx])}).`);
  }
  const hurtStarters = me.lineup.lineup.map((x) => x.p).filter((p) => ["OUT", "INJURY_RESERVE", "DOUBTFUL", "SUSPENSION"].includes(p.injury));
  if (hurtStarters.length) lacking.push(`Starters with injury designations: ${hurtStarters.map((p) => `${esc(p.name)} (${esc(injuryInfo(p.injury)[1].toLowerCase())})`).join(", ")}.`);
  const benchValue = me.total - me.lineupValue;
  const benchRanks = Object.entries(L.profiles).map(([id, p]) => [id, p.total - p.lineupValue]).sort((a, b) => b[1] - a[1]);
  const benchRank = benchRanks.findIndex(([id]) => id === String(ta.my)) + 1;
  if (benchRank > n * 0.7) lacking.push(`Your bench is thin (${rk(benchRank)} in bench value, ${fmtVal(benchValue)}), so one injury could leave a hole.`);
  for (const pos of strongPositions) {
    const extra = me.byPos[pos].extra[0];
    if (extra && extra.value >= (L.slotAvg[pos][L.needs[pos] - 1] || 0)) lacking.push(`Surplus at <strong>${pos}</strong>: ${esc(extra.name)} (${fmtVal(extra.value)}) sits behind your starters but is worth as much as a typical starting ${pos}. A good trade chip.`);
  }
  if (!lacking.length) lacking.push("No obvious holes: every position is at or above the league average.");

  // --- Potential adds: free agents ---
  const rostered = new Set(Object.values(rosters).flat().map((p) => p.id));
  const freeAgents = [...values.byId.values()].filter((v) => !rostered.has(v.espnId)).sort((a, b) => b.value - a.value);
  const faFor = (pos) => freeAgents.filter((v) => v.pos === pos).slice(0, 3);
  const faRows = [...new Set([...weakPositions, ...TA_POS])].slice(0, 4).map((pos) => {
    const list = faFor(pos);
    const upgrade = (v) => v.value > (me.byPos[pos].core[me.byPos[pos].core.length - 1]?.value || 0);
    return `<div class="fa-pos"><div class="fa-pos-head"><strong>${pos}</strong>${weakPositions.includes(pos) ? ` <span class="badge inj">NEED</span>` : ""}</div>
      ${list.map((v) => `<div class="fa-row"><span>${plink(v.espnId, v.name)} <span class="muted small">${esc(v.nfl)}</span> ${moveBtns({ id: v.espnId, name: v.name, posId: posIdOf(pos), proId: proIdOf(v.nfl) })}${upgrade(v) ? ` <span class="badge live" title="Worth more than your weakest starter at ${pos}">UPGRADE</span>` : ""}</span><span class="num">${valueCell(v.espnId)}</span></div>`).join("") || `<p class="muted small">No ${pos}s with a FantasyCalc value are available.</p>`}</div>`;
  }).join("");

  // --- Potential adds: trade targets ---
  // What you can offer: anyone outside your best starting lineup, plus a starter at a position where you're top-3-ish.
  // Players you rely on at a weak position stay off the table.
  const starterIds = new Set(me.lineup.lineup.map((x) => x.p.id));
  const keep = new Set(weakPositions.flatMap((pos) => me.byPos[pos].core.map((p) => p.id)));
  const myPool = [...new Set([
    ...me.players.filter((p) => !starterIds.has(p.id) && p.slotId !== IR),
    ...TA_POS.filter((pos) => L.ranks[pos][ta.my] <= Math.ceil(n * 0.3)).flatMap((pos) => me.byPos[pos].core.slice(-1)),
  ])].filter((p) => p.value > 0 && !keep.has(p.id)).sort((a, b) => b.value - a.value).slice(0, 10);
  const targets = [];
  for (const pos of weakPositions) {
    const floor = me.byPos[pos].core[me.byPos[pos].core.length - 1]?.value || 0;
    for (const [id, prof] of Object.entries(L.profiles)) {
      if (id === String(ta.my)) continue;
      // Players a partner can spare: depth beyond their needs, or anyone at a position they're strong in.
      const spare = L.ranks[pos][id] <= n / 2 ? prof.byPos[pos].list.slice(1) : prof.byPos[pos].extra;
      for (const p of spare) {
        if (p.value <= floor * 1.15) continue;
        const pkg = bestPackage(myPool.filter((x) => L.ranks[x.pos][id] > n / 2 || x.pos !== pos), p.value);
        // Weight the upgrade by how weak you are at that position, so the biggest holes come first.
        if (pkg) targets.push({ teamId: id, p, pkg, score: (p.value - floor) * (L.ranks[pos][ta.my] / n) });
      }
    }
  }
  targets.sort((a, b) => b.score - a.score);
  const seen = new Set(), perPos = {};
  const topTargets = targets.filter((t) => {
    if (seen.has(t.p.id) || (perPos[t.p.pos] || 0) >= 2) return false;
    seen.add(t.p.id);
    perPos[t.p.pos] = (perPos[t.p.pos] || 0) + 1;
    return true;
  }).slice(0, 5);
  const targetRows = topTargets.map((t, i) => `<div class="card target">
      <div><span class="muted small">Ask</span> ${teamName(t.teamId, 20)} <span class="muted small">for</span> <strong>${plink(t.p.id, t.p.name)}</strong> <span class="muted small">${t.p.pos} · ${fmtVal(t.p.value)}</span></div>
      <div><span class="muted small">Offer</span> ${t.pkg.players.map((p) => `<strong>${plink(p.id, p.name)}</strong> <span class="muted small">${p.pos} · ${fmtVal(p.value)}</span>`).join(" + ")} <span class="muted small">(total ${fmtVal(t.pkg.value)})</span></div>
      <div class="small muted">They rank ${ordinal(L.ranks[t.p.pos][t.teamId])} at ${t.p.pos}${t.pkg.players.map((p) => p.pos).filter((v, j, a) => a.indexOf(v) === j).map((pp) => ` and ${ordinal(L.ranks[pp][t.teamId])} at ${pp}`).join("")}.</div>
      <button class="link-btn" data-target="${i}">Try in mock trade ↑</button></div>`).join("")
    || `<p class="muted">No clear trade targets right now${weakPositions.length ? "" : ", since you have no below-average positions"}.</p>`;

  // --- Win-win trades: fair swaps (within 15% in value) that improve BOTH teams' starting lineups. ---
  // 1-for-1 and 2-for-1 in either direction. Cached per team/values so mock-trade clicks stay quick.
  const wwKey = `${ta.my}:${state.values.updated}:${Object.values(rosters).flat().length}`;
  if (state.winWin?.key !== wwKey) {
    const slots = state.base.slotCounts;
    const lineupVal = (players) => optimalLineup(players, slots, (p) => p.value).points;
    const swapIn = (players, out, inn) => players.filter((p) => !out.includes(p)).concat(inn.map((p) => ({ ...p, slotId: BENCH })));
    const tradeable = (players) => players.filter((p) => p.slotId !== IR && p.value > 0).sort((a, b) => b.value - a.value);
    const mine = tradeable(me.players), myTop = mine.slice(0, 8);
    const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));
    const deals = [];
    for (const [id, prof] of Object.entries(L.profiles)) {
      if (id === String(ta.my)) continue;
      const theirs = tradeable(prof.players), theirTop = theirs.slice(0, 8);
      const tryDeal = (give, get) => {
        const gv = sum(give, (p) => p.value), rv = sum(get, (p) => p.value);
        if (Math.abs(gv - rv) > Math.max(gv, rv) * 0.15) return;
        const myGain = lineupVal(swapIn(me.players, give, get)) - me.lineupValue;
        if (myGain <= 0) return;
        const theirGain = lineupVal(swapIn(prof.players, get, give)) - prof.lineupValue;
        if (theirGain > 0) deals.push({ teamId: id, give, get, myGain, theirGain, score: Math.min(myGain, theirGain) * 2 + myGain });
      };
      for (const g of mine) for (const r of theirs) tryDeal([g], [r]);
      for (const pr of pairs(myTop)) for (const r of theirs) tryDeal(pr, [r]);
      for (const g of mine) for (const pr of pairs(theirTop)) tryDeal([g], pr);
    }
    deals.sort((a, b) => b.score - a.score);
    // Keep the list varied: each player appears at most twice, at most two deals per partner.
    const used = {}, perTeam = {};
    const list = deals.filter((d) => {
      const ids = [...d.give, ...d.get].map((p) => p.id);
      if (ids.some((x) => (used[x] || 0) >= 2) || (perTeam[d.teamId] || 0) >= 2) return false;
      ids.forEach((x) => (used[x] = (used[x] || 0) + 1));
      perTeam[d.teamId] = (perTeam[d.teamId] || 0) + 1;
      return true;
    }).slice(0, 5);
    state.winWin = { key: wwKey, list };
  }
  const winWin = state.winWin.list;
  const side = (ps) => ps.map((p) => `<strong>${plink(p.id, p.name)}</strong> <span class="muted small">${p.pos} · ${fmtVal(p.value)}</span>`).join(" + ");
  const winWinRows = winWin.map((d, i) => `<div class="card target">
      <div><span class="muted small">With</span> ${teamName(d.teamId, 20)}</div>
      <div><span class="muted small">You get</span> ${side(d.get)}</div>
      <div><span class="muted small">You give</span> ${side(d.give)}</div>
      <div class="small"><span class="pos">Your lineup +${fmtVal(d.myGain)}</span> · <span class="pos">their lineup +${fmtVal(d.theirGain)}</span> <span class="muted">(starting lineup value)</span></div>
      <button class="link-btn" data-ww="${i}">Try in mock trade ↑</button></div>`).join("")
    || `<p class="muted">No fair trade improves both lineups right now. Check back after values or rosters change.</p>`;

  // --- Mock trade: any team (A) with any other team (B). "give" = A's players, "get" = B's players. ---
  if (!rosters[ta.a]) ta.a = ta.my;
  if (!rosters[ta.b] || ta.b === ta.a) ta.b = teamIds.find((id) => id !== ta.a);
  const A = ta.a, B = ta.b;
  const playersA = [...rosters[A]].sort((a, b) => b.value - a.value);
  const playersB = [...rosters[B]].sort((a, b) => b.value - a.value);
  // Chosen players show as chips (name, position · value, remove button); one "Add player" menu below them.
  const pick = (list, chosen, name) => {
    const ids = chosen.map(String);
    const chips = ids.map((id) => list.find((p) => String(p.id) === id)).filter(Boolean).map((p) => `<div class="mock-chip">
        <div class="mock-chip-info"><div class="mock-chip-nm">${esc(p.name)}</div><div class="mock-chip-sub">${esc(p.pos)} · ${fmtVal(p.value)}${usageOf(p.id) ? ` · ${pctTxt(usageOf(p.id).last.pct)} snaps` : ""}</div></div>
        <button type="button" class="mock-rm" data-rm="${name}" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join("");
    const add = ids.length >= 3 ? "" : `<select data-side="${name}" aria-label="Add player"><option value="">${ids.length ? "+ Add player" : "Choose a player"}</option>
      ${list.filter((p) => !ids.includes(String(p.id))).map((p) => `<option value="${p.id}">${esc(p.name)} (${p.pos}) · ${fmtVal(p.value)}</option>`).join("")}</select>`;
    // Phones: the running total of what this side sends, under its players.
    const total = sum(ids.map((id) => list.find((p) => String(p.id) === id)).filter(Boolean), (p) => p.value);
    if (!DESK.matches) return chips + (ids.length ? `<div class="mock-total">Total value <strong>${fmtVal(total)}</strong></div>` : "") + add;
    // Computers: the team's whole roster (starters, bench, IR) with a tap to add or remove each player.
    const order = (x) => (x.slotId === IR ? 3 : x.slotId === BENCH ? 2 : 1) * 100 + (POS_ORDER.indexOf(x.pos) + 1) * 10 - Math.min(9, x.value / 1000);
    const full = ids.length >= 3;
    const row = (x) => { const on = ids.includes(String(x.id)); return `<button type="button" class="mock-pl ${on ? "on" : ""}" data-tg="${name}" data-id="${x.id}" ${!on && full ? "disabled" : ""}>
        <span class="mock-ck">${on ? "✓" : "+"}</span><span class="mock-pl-slot">${esc(x.slotId === IR ? "IR" : x.slotId === BENCH ? "BE" : SLOT[x.slotId] || x.pos)}</span>
        <span class="mock-pl-nm">${esc(x.name)}<small>${esc(x.pos)}${x.nfl ? ` · ${esc(x.nfl)}` : ""}${injBadge(x)}</small></span><span class="mock-pl-val">${x.value ? fmtVal(x.value) : "–"}</span></button>`; };
    const sorted = [...list].sort((a, b) => order(a) - order(b));
    // Computers: the picked players show in the trade window above, so the card is just the roster.
    return `<div class="mock-roster">${sorted.map(row).join("")}</div>${full ? `<p class="small muted">Up to 3 players per side.</p>` : ""}`;
  };
  const sendA = ta.give.map((id) => playersA.find((p) => String(p.id) === String(id))).filter(Boolean);
  const sendB = ta.get.map((id) => playersB.find((p) => String(p.id) === String(id))).filter(Boolean);
  let result = `<p class="muted">Pick players on both sides to see how the trade grades out.</p>`;
  if (sendA.length && sendB.length) {
    const nameA = esc(team(A).name), nameB = esc(team(B).name);
    const va = sum(sendA, (p) => p.value), vb = sum(sendB, (p) => p.value); // value each team sends
    const d = vb - va, pctD = Math.abs(d) / Math.max(va, vb, 1);           // d > 0: team A receives more
    const verdict = pctD <= 0.05 ? `<span class="verdict even">Fair trade</span> <span class="muted">(within 5%)</span>`
      : `<span class="verdict pos">${d > 0 ? nameA : nameB} wins by ${fmtVal(Math.abs(d))}</span> <span class="muted">(${Math.round(pctD * 100)}%)</span>`;
    const after = (players, out, inn) => players.filter((p) => !out.includes(p)).concat(inn.map((p) => ({ ...p, slotId: BENCH })));
    const afterA = teamProfile(after(rosters[A], sendA, sendB), L.needs, state.base.slotCounts);
    const afterB = teamProfile(after(rosters[B], sendB, sendA), L.needs, state.base.slotCounts);
    const profileAfter = (id) => (id === String(A) ? afterA : id === String(B) ? afterB : L.profiles[id]);
    // Each team's position ranks with the trade applied to both rosters.
    const rankAfter = (id, pos) => 1 + Object.keys(L.profiles).filter((o) => o !== String(id) && profileAfter(o).byPos[pos].coreValue > profileAfter(String(id)).byPos[pos].coreValue).length;
    const posChanges = (id) => TA_POS.map((pos) => [pos, L.ranks[pos][id], rankAfter(id, pos)]).filter(([, x, y]) => x !== y)
      .map(([pos, x, y]) => `<span class="${y < x ? "pos" : "neg"}">${pos} ${ordinal(x)} → ${ordinal(y)}</span>`).join(" · ");
    const impact = (id, name, before, aft) => `<div class="tr-team"><strong>${name}</strong>
        <div><span class="muted small">Starting lineup value</span> ${fmtVal(before.lineupValue)} → <strong>${fmtVal(aft.lineupValue)}</strong> ${valDelta(aft.lineupValue - before.lineupValue)}</div>
        ${posChanges(id) ? `<div><span class="muted small">Position ranks</span> ${posChanges(id)}</div>` : ""}</div>`;
    const consolidation = sendA.length !== sendB.length
      ? `<p class="small muted">${nameA} sends ${sendA.length} player${sendA.length > 1 ? "s" : ""} and ${nameB} sends ${sendB.length}. In uneven trades the side receiving the single best player usually deserves a bit extra, since roster spots and star power matter; raw totals don't capture that.</p>` : "";
    result = `<div class="trade-result">
      <div class="tr-totals"><div><span class="muted small">${nameA} sends</span><strong>${fmtVal(va)}</strong></div><div class="tr-arrow">⇄</div><div class="right"><span class="muted small">${nameB} sends</span><strong>${fmtVal(vb)}</strong></div></div>
      <div class="tr-verdict">${verdict}</div>
      <div class="tr-impact">${impact(A, nameA, L.profiles[A], afterA)}${impact(B, nameB, L.profiles[B], afterB)}</div>${consolidation}
      ${actTeam() && [String(A), String(B)].includes(actTeam()) ? `<button type="button" class="mv-go ta-propose" id="ta-propose">Propose this trade on ESPN</button>` : ""}</div>`;
  }

  const teamOpts = (sel, exclude) => teamIds.filter((id) => id !== exclude).map((id) => `<option value="${id}" ${id === String(sel) ? "selected" : ""}>${esc(team(id).name)}</option>`).join("");
  // Computers: the mock trade and trade ideas on the left; your team and free agents in a column on the right.
  const desk = DESK.matches;
  const meSel = `<label class="small muted ta-me">My team <select id="ta-my">${teamOpts(ta.my)}</select></label>`;
  // Computers: a trade window above the two full rosters: what each side sends, with running totals, and
  // the grade underneath once both sides have someone. It updates in view as players are picked.
  const sideBox = (tid, list, k) => `<div class="tw-side"><div class="tw-head">${logoImg(team(tid), 22)}<strong>${esc(team(tid).name)}</strong><span class="muted small">sends</span></div>
      ${list.length ? list.map((p) => `<div class="tw-pl"><span class="tw-nm">${esc(p.name)} <span class="muted small">${esc(p.pos)}${p.nfl ? ` · ${esc(p.nfl)}` : ""}</span></span><span class="tw-v">${fmtVal(p.value)}</span><button type="button" class="mock-rm" data-rm="${k}" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join("")
        : `<p class="muted small tw-empty">Pick players from ${esc(team(tid).name)}'s roster below.</p>`}
      <div class="tw-total"><span>Total value</span><strong>${fmtVal(sum(list, (p) => p.value))}</strong></div></div>`;
  const tradeWindow = `<div class="tw">${sideBox(A, sendA, "give")}<div class="tw-x" aria-hidden="true">⇄</div>${sideBox(B, sendB, "get")}</div>`;
  const mockSec = `<div class="section-head" id="mock-trade"><h2>Mock trade</h2><span class="muted small">Any two teams · up to 3 players per side</span></div>
    ${desk ? `<div class="card ta-result">${tradeWindow}${sendA.length && sendB.length ? result : ""}</div>` : ""}
    <div class="mock">
      <div class="card"><div class="mock-head">${logoImg(team(A), 22)}<select id="ta-a" aria-label="First team">${teamOpts(A)}</select></div><div class="mock-sends">sends</div>${pick(playersA, ta.give, "give")}</div>
      ${desk ? `<div class="mock-x" aria-hidden="true">⇄</div>` : ""}
      <div class="card"><div class="mock-head">${logoImg(team(B), 22)}<select id="ta-b" aria-label="Second team">${teamOpts(B, A)}</select></div><div class="mock-sends">sends</div>${pick(playersB, ta.get, "get")}</div>
    </div>
    ${desk ? "" : `<div class="card ta-result">${result}</div>`}`;
  const teamSec = `<div class="section-head"><h2>Your team</h2>${desk ? meSel : ""}</div>
    <div class="grid grid-awards">
      <div class="card award"><div class="label">Roster value</div><div class="value">${fmtVal(me.total)}</div><div class="why"><span class="${rkCls(L.ranks.total[ta.my])}">${rk(L.ranks.total[ta.my])}</span> in the league</div></div>
      <div class="card award"><div class="label">Starting lineup value</div><div class="value">${fmtVal(me.lineupValue)}</div><div class="why"><span class="${rkCls(L.ranks.lineup[ta.my])}">${rk(L.ranks.lineup[ta.my])}</span> in the league</div></div>
      <div class="card award"><div class="label">Strongest position</div><div class="value">${strongest}</div><div class="why">${rk(L.ranks[strongest][ta.my])}</div></div>
      <div class="card award"><div class="label">Weakest position</div><div class="value">${weakest}</div><div class="why">${rk(L.ranks[weakest][ta.my])}</div></div>
    </div>
    <div class="section-head"><h2>Team analysis</h2><span class="muted small">Your top players at each position vs. every other team</span></div>
    <div class="table-wrap"><table class="data ta-pos"><thead><tr><th>Pos</th><th>Your core players</th><th class="num">Value</th><th class="num">League rank</th><th class="num">vs. avg</th></tr></thead><tbody>${posRows}</tbody></table></div>
    <h3 class="ta-sub">What your team is lacking</h3>
    <ul class="insights">${lacking.map((s) => `<li>${s}</li>`).join("")}</ul>`;
  const faSec = `${desk ? `<div class="section-head"><h2>Best available free agents</h2></div>` : `<div class="section-head"><h2>Potential adds</h2></div>
    <h3 class="ta-sub">Best available free agents</h3>`}
    <div class="grid grid-2 fa-grid">${faRows}</div>
    <p class="small muted">Free agents or players on waivers. FantasyCalc only values QB, RB, WR and TE.</p>`;
  const ideasSec = `${desk ? `<div class="section-head"><h2>Trade ideas</h2></div>` : ""}
    <h3 class="ta-sub">Win-win trades</h3>
    <p class="small muted">Fair trades (within 15% in value) where both teams' starting lineups get better.</p>
    <div class="grid targets">${winWinRows}</div>
    <h3 class="ta-sub">Trade targets</h3>
    <div class="grid targets">${targetRows}</div>`;
  el.innerHTML = desk
    ? `<div class="section-head"><h2>Trade Analyzer</h2></div>
      <div class="ta-layout"><div class="ta-main">${mockSec}${ideasSec}</div><aside class="ta-side">${teamSec}${faSec}</aside></div>
      ${fcCredit()}${nvCredit()}`
    : `<div class="section-head"><h2>Trade Analyzer</h2>
      ${meSel}</div>
    ${mockSec}${teamSec}${faSec}${ideasSec}
    ${fcCredit()}${nvCredit()}`;

  $("ta-my").addEventListener("change", (e) => { ta.my = e.target.value; store.set(myKey, ta.my); updateEspnLink(); renderTradeAnalyzer(); });
  $("ta-a").addEventListener("change", (e) => {
    // Picking the team that's already on the other side swaps the two sides.
    if (e.target.value === String(ta.b)) Object.assign(ta, { b: ta.a, give: ta.get, get: ta.give });
    else ta.give = [];
    ta.a = e.target.value;
    renderTradeAnalyzer();
  });
  $("ta-b").addEventListener("change", (e) => { ta.b = e.target.value; ta.get = []; renderTradeAnalyzer(); });
  $("ta-propose")?.addEventListener("click", () => {
    const meA = String(A) === actTeam();
    const mine = meA ? sendA : sendB, theirs = meA ? sendB : sendA, other = meA ? B : A;
    const li = (list) => list.map((p) => `<li><strong>${esc(p.name)}</strong> <span class="muted small">${esc(p.pos)} · ${fmtVal(p.value)}</span></li>`).join("");
    moveDialog(`Propose a trade to ${esc(team(other).name)}`, `
      <div class="tp-sides"><div><div class="muted small">You send</div><ul class="mv-list">${li(mine)}</ul></div><div><div class="muted small">You get</div><ul class="mv-list">${li(theirs)}</ul></div></div>
      <p class="small muted">ESPN sends the offer to ${esc((team(other).owner || team(other).name).replace(/\.$/, ""))}. It expires in 2 days if they don't answer, and the league's review period applies if they accept.</p>
      <label class="tp-note small">Message (optional)<textarea id="tp-comment" rows="2" maxlength="500"></textarea></label>`,
      "Send proposal",
      () => sendMove("trade", { teamId: Number(actTeam()), otherTeamId: Number(other), send: mine.map((p) => Number(p.id)), receive: theirs.map((p) => Number(p.id)), comment: $("tp-comment")?.value || "" }),
      "Trade proposal sent on ESPN");
  });
  el.querySelectorAll("select[data-side]").forEach((s) => s.addEventListener("change", () => {
    if (!s.value) return;
    ta[s.dataset.side] = [...ta[s.dataset.side], s.value].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 3);
    renderTradeAnalyzer();
  }));
  el.querySelectorAll("[data-tg]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.tg, id = b.dataset.id;
    ta[k] = ta[k].map(String).includes(id) ? ta[k].filter((x) => String(x) !== id) : [...ta[k], id].slice(0, 3);
    const y = pageY();
    renderTradeAnalyzer();
    pageTo(y);
  }));
  el.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => {
    ta[b.dataset.rm] = ta[b.dataset.rm].filter((id) => String(id) !== b.dataset.id);
    renderTradeAnalyzer();
  }));
  el.querySelectorAll("[data-ww]").forEach((b) => b.addEventListener("click", () => {
    const d = winWin[+b.dataset.ww];
    Object.assign(ta, { a: ta.my, b: d.teamId, give: d.give.map((p) => String(p.id)), get: d.get.map((p) => String(p.id)) });
    renderTradeAnalyzer();
    $("mock-trade").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  el.querySelectorAll("[data-target]").forEach((b) => b.addEventListener("click", () => {
    const t = topTargets[+b.dataset.target];
    Object.assign(ta, { a: ta.my, b: t.teamId, get: [String(t.p.id)], give: t.pkg.players.map((p) => String(p.id)) });
    renderTradeAnalyzer();
    $("mock-trade").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

// ---------- Transactions ----------
async function loadActivity() {
  if (state.demo) return window.DemoLeague.activity();
  const q = new URLSearchParams();
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  let res, body;
  try {
    res = await fetch(`/api/activity?${q}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the transactions function. Make sure netlify/functions/activity.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return body;
}

function renderTransactions() {
  const el = $("view-transactions");
  const a = state.activity;
  if (!a || a === "loading") {
    el.innerHTML = `<div class="loading"><span class="spinner"></span> Loading transactions…</div>`;
    if (!a) {
      state.activity = "loading";
      loadActivity()
        .then((d) => { state.activity = d; })
        .catch((e) => { state.activity = { error: e.message }; })
        .finally(() => { if (state.tab === "transactions") renderTransactions(); });
    }
    return;
  }
  if (a.error) { el.innerHTML = `<div class="banner">${esc(a.error)}</div>`; return; }

  const player = (id) => {
    const p = a.players[id];
    if (!p) return `<span class="tx-player">Unknown player</span>`;
    const [name, posId, proId] = p;
    return `<span class="tx-player">${plink(id, name)} <span class="muted small">${POS[posId] || ""}${PRO[proId] && proId ? " · " + PRO[proId] : ""}</span></span>`;
  };
  const fmtDate = (ms) => new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const weekLabel = (w) => (w ? `Week ${w}` : "Preseason");
  ensureValues();
  const hasValues = !!state.values?.byId?.size;
  const sideValue = (s) => sum(s.gets, (id) => valueOf(id) || 0);
  // Who came out ahead by today's FantasyCalc values.
  const tradeVerdict = (sides) => {
    if (!hasValues || sides.length !== 2) return "";
    const [a, b] = sides.map(sideValue), d = a - b, big = Math.max(a, b, 1);
    if (Math.abs(d) / big <= 0.05) return `<div class="trade-verdict"><span class="verdict even">Even trade</span> <span class="muted small">by today's values</span></div>`;
    const winner = d > 0 ? sides[0] : sides[1];
    return `<div class="trade-verdict"><strong>${esc(team(winner.teamId).name)}</strong> gets <span class="pos">+${fmtVal(Math.abs(d))}</span> more value <span class="muted small">(${Math.round(Math.abs(d) / big * 100)}%, by today's values)</span></div>`;
  };
  const tradeSidesHtml = (sides) => `<div class="trade-sides">${sides.map((s) => `<div class="trade-side">
      <div class="trade-team">${teamName(s.teamId, 26)}</div>
      <div class="small muted">receives${hasValues ? ` · value <strong>${fmtVal(sideValue(s))}</strong>` : ""}</div>
      ${s.gets.map((id) => `<div class="tx-line add">+ ${player(id)}${hasValues && valueOf(id) ? ` <span class="muted small">${fmtVal(valueOf(id))}</span>` : ""}</div>`).join("") || `<div class="muted small">Nothing</div>`}
      ${s.drops.map((id) => `<div class="tx-line drop">− ${player(id)} <span class="muted small">(dropped)</span></div>`).join("")}
    </div>`).join(`<div class="trade-swap" aria-hidden="true">⇄</div>`)}</div>${tradeVerdict(sides)}`;

  // Pending trades
  const pending = a.pendingTrades.length
    ? `<div class="grid">${a.pendingTrades.map((t) => `<div class="card trade-card">
        <div class="trade-meta"><span class="badge inj">PENDING</span> <span class="muted small">Accepted ${fmtDate(t.acceptedDate)} · ${t.processDate > Date.now() ? `goes through ${fmtDate(t.processDate)} unless vetoed` : "awaiting league review"}</span></div>
        ${tradeSidesHtml(t.sides)}${voteBtns(t)}</div>`).join("")}</div>`
    : `<p class="muted">No pending trades right now.${a.signedIn || state.demo ? "" : " (ESPN only shows trades to signed-in members: add the ESPN_S2 and SWID settings in Netlify.)"}</p>`;

  // Completed moves
  const f = state.txFilter;
  const involves = (m, teamId) => m.teamId === teamId || (m.sides || []).some((s) => s.teamId === teamId);
  const moves = a.moves.filter((m) => (f.kind === "all" || m.kind === f.kind) && (f.team === "ALL" || involves(m, +f.team)));
  const kindLabel = { waiver: "Waiver", freeagent: "Free agent", trade: "Trade", drop: "Drop" };
  const desk = DESK.matches;
  const row = (m) => {
    const when = `<div class="tx-when">${fmtDate(m.date)}</div>`;
    if (m.kind === "trade") {
      return `<div class="card tx tx-trade">${when}<div class="tx-main"><span class="tx-kind trade">Trade</span>${tradeSidesHtml(m.sides)}</div></div>`;
    }
    const lines = [...m.adds.map((id) => `<div class="tx-line add">+ ${player(id)}</div>`), ...m.drops.map((id) => `<div class="tx-line drop">− ${player(id)}</div>`)].join("");
    const bid = m.bid != null && m.kind === "waiver" ? `<div class="tx-bid">$${m.bid}</div>` : "";
    // Computers: one line per move (when · team · added · dropped · bid).
    if (desk) return `<div class="tx tx-row">${when}<div class="tx-who">${teamName(m.teamId, 22)}<span class="tx-kind ${m.kind}">${kindLabel[m.kind]}</span></div>
      <div class="tx-adds">${m.adds.map((id) => `<div class="tx-line add">+ ${player(id)}</div>`).join("")}</div>
      <div class="tx-drops">${m.drops.map((id) => `<div class="tx-line drop">− ${player(id)}</div>`).join("")}</div>${bid || `<div class="tx-bid"></div>`}</div>`;
    return `<div class="card tx">${when}<div class="tx-main"><div class="tx-head">${teamName(m.teamId, 26)}<span class="tx-kind ${m.kind}">${kindLabel[m.kind]}</span></div>${lines}</div>${bid}</div>`;
  };
  const groups = [];
  for (const m of moves) {
    const g = groups[groups.length - 1];
    if (g && g.week === m.week) g.items.push(m); else groups.push({ week: m.week, items: [m] });
  }
  const teamOpts = Object.values(state.base.teams).sort((x, y) => x.name.localeCompare(y.name))
    .map((t) => `<option value="${t.id}" ${String(f.team) === String(t.id) ? "selected" : ""}>${esc(t.name)}</option>`).join("");

  const sideHtml = `${waiverSection()}<div class="section-head"><h2>Pending trades</h2><span class="muted small">Trades both teams accepted that haven't gone through yet</span></div>
    ${pending}`;
  const mainHtml = `<div class="section-head"><h2>Transactions</h2><span class="muted small">Waiver claims, free-agent moves and completed trades, newest first</span></div>
    <div class="filters">
      <select id="tx-team" aria-label="Team"><option value="ALL">All teams</option>${teamOpts}</select>
      <div class="seg" id="tx-kind">${[["all", "All"], ["waiver", "Waivers"], ["freeagent", "Free agents"], ["drop", "Drops"], ["trade", "Trades"]].map(([k, l]) => `<button data-k="${k}" class="${f.kind === k ? "active" : ""}">${l}</button>`).join("")}</div>
    </div>
    ${groups.length ? groups.map((g) => `<h3 class="tx-week">${weekLabel(g.week)}</h3><div class="tx-list${desk ? " card" : ""}">${g.items.map(row).join("")}</div>`).join("") : `<p class="muted">No transactions match.</p>`}`;
  // Computers: the transaction feed on the left, waivers and pending trades in a column on the right.
  el.innerHTML = desk
    ? `<div class="mv-layout"><div class="mv-main">${mainHtml}</div><aside class="mv-side">${sideHtml}</aside></div>${hasValues ? fcCredit() : ""}`
    : `${sideHtml}${mainHtml}${hasValues ? fcCredit() : ""}`;
  $("tx-team").addEventListener("change", (e) => { f.team = e.target.value; renderTransactions(); });
  $("tx-kind").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { f.kind = b.dataset.k; renderTransactions(); }));
  bindVotes(el, a, renderTransactions);
}
// Trade review votes. A manager whose team isn't in the trade votes to veto or uphold (it counts toward the
// league's veto total); the site owner can also decide it as League Manager, which is final.
function tradeVoters(t) {
  const own = ensureOwner();
  if (!own?.signedIn || state.demo) return { manager: false, lm: false };
  const inTrade = new Set(t.sides.map((s) => String(s.teamId)));
  return { manager: (own.teams || []).some((id) => !inTrade.has(String(id))), lm: own.kind === "owner" };
}
function voteBtns(t, only) {
  const v = tradeVoters(t), need = state.base.raw.settings?.tradeSettings?.vetoVotesRequired;
  const mgr = only !== "lm" && v.manager, lm = only !== "manager" && v.lm;
  if (!mgr && !lm) return "";
  return `<div class="tv-row">
    ${mgr ? `<span class="tv-grp"><span class="small muted">Your vote${need ? ` · ${need} vetoes cancel it` : ""}</span>
      <button type="button" class="tv-btn" data-tv="${esc(t.id)}" data-vote="veto">Veto</button><button type="button" class="tv-btn ok" data-tv="${esc(t.id)}" data-vote="uphold">Uphold</button></span>` : ""}
    ${lm ? `<span class="tv-grp"><span class="small muted">${ic("key")} League Manager</span>
      <button type="button" class="tv-btn" data-tv="${esc(t.id)}" data-vote="veto" data-lm="1">Veto</button><button type="button" class="tv-btn ok" data-tv="${esc(t.id)}" data-vote="uphold" data-lm="1">Approve</button></span>` : ""}
  </div>`;
}
function bindVotes(root, a, back) {
  root.querySelectorAll("[data-tv]").forEach((btn) => btn.addEventListener("click", () => {
    const t = a.pendingTrades.find((x) => String(x.id) === btn.dataset.tv);
    if (t) confirmTradeVote(t, btn.dataset.vote, !!btn.dataset.lm, back);
  }));
}
function confirmTradeVote(t, vote, lm, back) {
  const names = t.sides.map((s) => esc(team(s.teamId).name)).join(" and ");
  const veto = vote === "veto";
  const title = lm ? (veto ? "Veto this trade as League Manager?" : "Approve this trade as League Manager?") : veto ? "Vote to veto this trade?" : "Vote to uphold this trade?";
  const what = lm
    ? (veto ? `The trade between ${names} is cancelled for everyone. It can't be undone.` : `The trade between ${names} goes through now, without waiting for the review period.`)
    : `Your vote on the trade between ${names} goes to ESPN as your team's.${veto ? " Enough veto votes cancel it." : ""}`;
  showModal(`<div class="pm-head"><h2 id="pl-modal-title">${lm ? ic("key") + " " : ""}${title}</h2></div>
    <p class="small muted">${what}</p>
    ${lm ? `<label class="tv-note"><span class="small muted">Note to the league (optional)</span><textarea id="tv-comment" rows="3" maxlength="500"></textarea></label>` : ""}
    <div class="mv-actions"><button type="button" class="mv-go ${veto ? "tv-go" : ""}" id="tv-go">${lm ? (veto ? "Veto trade" : "Approve trade") : veto ? "Vote veto" : "Vote uphold"}</button><button type="button" class="mv-cancel" id="tv-cancel">Cancel</button></div>
    <p id="tv-msg" class="small"></p>`);
  const close = () => document.querySelector("#pl-modal .modal-close").click();
  const after = back === openLmTools ? openLmTools : close;
  $("tv-cancel").addEventListener("click", after);
  $("tv-go").addEventListener("click", async (e) => {
    const msg = $("tv-msg");
    e.target.disabled = true; msg.innerHTML = `<span class="spinner"></span> Sending to ESPN…`;
    try {
      await sendMove("tradevote", { txId: String(t.id), vote, asLM: lm, comment: $("tv-comment")?.value.trim() || "" });
      msg.innerHTML = `<span class="pos">✓ ${lm ? (veto ? "Trade vetoed" : "Trade approved") : "Vote counted"} on ESPN.</span>`;
      state.activity = null;
      if (state.tab === "transactions") renderTransactions();
      setTimeout(after, 900);
    } catch (err) { msg.innerHTML = `<span class="neg">${esc(err.message)}</span>`; e.target.disabled = false; }
  });
}

// ---------- Player popup: game log & scoring breakdown ----------
// ESPN stat IDs that leagues score, with readable names. Counted stats show "count × points each".
const STAT_NAMES = {
  3: "passing yards", 4: "passing TDs", 15: "40+ yd passing TD bonus", 16: "50+ yd passing TD bonus", 19: "passing 2-pt conversions", 20: "interceptions thrown",
  24: "rushing yards", 25: "rushing TDs", 26: "rushing 2-pt conversions", 35: "40+ yd rushing TD bonus", 36: "50+ yd rushing TD bonus",
  42: "receiving yards", 43: "receiving TDs", 44: "receiving 2-pt conversions", 45: "40+ yd receiving TD bonus", 46: "50+ yd receiving TD bonus", 53: "receptions",
  63: "fumble recovered for TD", 64: "times sacked", 68: "fumbles", 72: "fumbles lost",
  74: "field goals made (50+ yds)", 77: "field goals made (40–49 yds)", 80: "field goals made (0–39 yds)", 198: "field goals made (50–59 yds)", 201: "field goals made (60+ yds)",
  85: "missed field goals", 86: "extra points made", 88: "missed extra points",
  93: "blocked kick return TDs", 95: "interceptions", 96: "fumble recoveries", 97: "blocked kicks", 98: "safeties", 99: "sacks",
  101: "kickoff return TDs", 102: "punt return TDs", 103: "interception return TDs", 104: "fumble return TDs", 106: "forced fumbles",
  205: "2-pt conversion returns", 206: "2-pt conversion returns", 209: "1-point safeties",
};
// One-off bonuses and tiers: shown as a label, not a count.
const STAT_TIERS = {
  17: "300–399 yd passing game bonus", 18: "400+ yd passing game bonus", 37: "100–199 yd rushing game bonus", 38: "200+ yd rushing game bonus",
  56: "100–199 yd receiving game bonus", 57: "200+ yd receiving game bonus",
};
const PA_TIERS = { 89: "0", 90: "1–6", 91: "7–13", 92: "14–17", 121: "18–21", 122: "22–27", 123: "28–34", 124: "35–45", 125: "46+" };
const YA_TIERS = { 128: "under 100", 129: "100–199", 130: "200–299", 131: "300–349", 132: "350–399", 133: "400–449", 134: "450–499", 135: "500–549", 136: "550+" };

const plink = (id, name) => `<button type="button" class="pl-link" data-pid="${esc(id)}">${esc(name)}</button>`;
const ptsLink = (id, sp, html) => `<button type="button" class="pts-link" data-pid="${esc(id)}" data-sp="${esc(sp)}" title="How these points were scored">${html}</button>`;
const fmtNum = (n) => (Number.isInteger(n) ? String(n) : (Math.round(n * 10) / 10).toString());

// How a week's points were earned, one line per kind of scoring (what, how many, points), from ESPN's
// per-stat points (appliedStats). Biggest first.
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function scoringLines(w, posId) {
  const lines = Object.entries(w.applied).filter(([, pts]) => pts).map(([id, pts]) => {
    const n = Number(id), count = Number(w.stats[id] ?? 0);
    let what, num = count ? fmtNum(count) : "";
    if (PA_TIERS[n]) { what = "Points allowed"; num = fmtNum(Number(w.stats[120] ?? 0)); }
    else if (YA_TIERS[n]) { what = "Yards allowed"; num = fmtNum(Number(w.stats[127] ?? 0)); }
    else if (n === 117) { what = "Kick return yards"; num = fmtNum(Number(w.stats[114] ?? 0)); }
    else if (n === 119) { what = "Punt return yards"; num = fmtNum(Number(w.stats[115] ?? 0)); }
    else if (STAT_TIERS[n]) { what = STAT_TIERS[n].replace(" game bonus", " bonus"); num = ""; }
    else if (n === 64) what = "Sacked";
    else if (STAT_NAMES[n]) what = cap(STAT_NAMES[n]);
    else what = `Other${posId === 16 ? " D/ST" : ""} scoring`;
    return { what, num, pts };
  });
  return lines.sort((a, b) => Math.abs(b.pts) - Math.abs(a.pts));
}

function breakdownHtml(w, posId) {
  const lines = scoringLines(w, posId);
  if (!lines.length) return `<p class="muted small">No scoring${w.pts ? "" : " yet"}.</p>`;
  const sign = (n) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${f2(Math.abs(n))}`;
  return `<table class="breakdown"><tbody>${lines.map((l) => `<tr><td class="bd-what">${esc(l.what)}</td><td class="num bd-n">${l.num}</td><td class="num bd-pts ${l.pts < 0 ? "neg" : ""}">${sign(l.pts)}</td></tr>`).join("")}
    <tr class="total"><td>Total</td><td></td><td class="num">${f2(w.pts)}</td></tr></tbody></table>`;
}

function gameLine(posId, s) {
  if (posId === 5) return `FG ${s[83] || 0}/${s[84] || 0}, XP ${s[86] || 0}/${s[87] || 0}`;
  if (posId === 16) return [s[120] != null && `${s[120]} pts allowed`, s[127] != null && `${s[127]} yds allowed`, s[99] && `${fmtNum(s[99])} sacks`, s[95] && `${s[95]} INT`, s[96] && `${s[96]} fumble rec`, s[106] && `${s[106]} forced fumbles`].filter(Boolean).join(", ");
  return statLine(posId, s) || "No stats";
}

async function fetchPlayer(id, season) {
  if (season && String(season) !== String(state.base?.season)) return fetchPastPlayer(id, season);
  if (state.demo) return window.DemoLeague.player(Number(id));
  const q = new URLSearchParams({ id });
  if (state.leagueId) q.set("leagueId", state.leagueId);
  if (state.season) q.set("season", state.season);
  let res, body;
  try {
    res = await fetch(`/api/player?${q}`);
    body = await res.json();
  } catch {
    throw new ApiError("no_function", "Couldn't reach the player function. Make sure netlify/functions/player.mjs is uploaded.");
  }
  if (!res.ok) throw new ApiError(body.error, body.message || `Request failed (${res.status})`);
  return playedOnly(body);
}
// ESPN lists a week he sat out (injured, inactive) as a game with 0 points and no stats at all. Those are
// dropped, so they count as missed games everywhere (game log, games played, points per game, boom/bust,
// compare) instead of as 0-point games.
const playedOnly = (d) => ({ ...d, weeks: (d.weeks || []).filter((w) => Object.keys(w.stats || {}).length > 0) });

// A player's game log from an earlier season. ESPN only has it through a league that existed that year, so
// this tries the league on screen, then the others (they all score the same way).
async function fetchPastPlayer(id, season) {
  if (state.demo) throw new Error("Past seasons aren't in the demo.");
  const ids = [String(state.leagueId || LEAGUES[0].id), ...LEAGUES.map((l) => l.id)].filter((x, i, a) => a.indexOf(x) === i);
  for (const lid of ids) {
    try {
      const res = await fetch(`/api/player?${new URLSearchParams({ id, leagueId: lid, season })}`);
      if (res.ok) return playedOnly(await res.json());
    } catch { /* try the next league */ }
  }
  throw new Error(`No ${season} game log for him.`);
}

function initPlayerModal() {
  const m = document.createElement("div");
  m.id = "pl-modal";
  m.className = "modal";
  m.hidden = true;
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pl-modal-title">
    <button type="button" class="modal-close" aria-label="Close">×</button><div id="pl-modal-body"></div></div>`;
  document.body.appendChild(m);
  const close = () => {
    m.hidden = true;
    state.cards = [];
    hideCmp();
    setDock(false);
    dropChatPop();
    document.body.classList.remove("modal-open");
    m.querySelector(".modal-card").classList.remove("pm-full", "chat-card");
    clearInterval(state.chatTimer); state.chatView = null;
    state.modalReturn?.focus?.();
    if (state.newsReadChanged && state.tab === "roster") { state.newsReadChanged = false; renderRoster(); }
  };
  m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".modal-close")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !m.hidden) close(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".pl-link, .pts-link");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (state.cmpPick && b.classList.contains("pl-link")) { finishPick(b.dataset.pid); return; }
    if (b.classList.contains("pts-link")) { openPtsPop(b.dataset.pid, Number(b.dataset.sp), b, b.dataset.season); return; } // a score: a small scoring breakdown
    if (stageOpen()) closeStage();
    closePts();
    state.modalReturn = b;
    openPlayer(b.dataset.pid, b.dataset.sp ? Number(b.dataset.sp) : null);
  }, true);
  // The scoring breakdown: a popup anchored to the score you tapped, growing upward from it.
  const pts = document.createElement("div");
  pts.id = "pts-modal";
  pts.hidden = true;
  pts.innerHTML = `<div class="pts-card" role="dialog" aria-label="Scoring"><div id="pts-body"></div><i class="pts-arrow"></i></div>`;
  document.body.appendChild(pts);
  pts.addEventListener("click", (e) => {
    if (e.target.closest("#mf-more") && state.mxPop) {
      state.feedMax = (state.feedMax || 60) + 60;
      const pop = state.mxPop;
      $("pts-body").innerHTML = inLeague(pop.lg === curLeague() ? null : state.xl?.[pop.lg], () => scoringFeed(pop.m));
      placePts();
      return;
    }
    const full = e.target.closest("[data-pts-card]");
    if (full) { closePts(); openPlayer(full.dataset.ptsCard, Number(full.dataset.sp)); return; }
    if (!e.target.closest(".pts-card")) closePts(); // a tap anywhere outside the box closes it
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pts.hidden) { closePts(); e.stopImmediatePropagation(); } }, true);
  // The comparison popup sits on top of the card(s).
  const cmp = document.createElement("div");
  cmp.id = "cmp-modal";
  cmp.className = "modal cmp";
  cmp.hidden = true;
  cmp.innerHTML = `<div class="modal-card cmp-card" role="dialog" aria-modal="true" aria-labelledby="cmp-title"><button type="button" class="modal-close" aria-label="Close">×</button><div id="cmp-body"></div></div>`;
  document.body.appendChild(cmp);
  cmp.addEventListener("click", (e) => {
    const o = e.target.closest("[data-cmp-other]");
    if (o) { startPick(o.dataset.cmpOther); return; }
    if (e.target === cmp || e.target.closest(".modal-close")) hideCmp();
  });
  // Esc with nothing open cancels "Compare other".
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.cmpPick && $("pl-modal").hidden && cmp.hidden) endPick(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (stageOpen()) { closeStage(); e.stopImmediatePropagation(); }
    else if (!cmp.hidden) { hideCmp(); e.stopImmediatePropagation(); }
  }, true);
}

// On computers the player card and chat open as a panel docked on the right (the page stays usable);
// other popups stay centered.
function setDock(on) {
  const d = !!on && DESK.matches;
  $("pl-modal").classList.toggle("dock", d);
  document.body.classList.toggle("has-dock", d);
  if (d) document.body.classList.remove("modal-open");
  else document.documentElement.style.removeProperty("--dock-w");
}
// Computers: the docked card widens (smoothly, the page easing over beside it) to fit the Usage tab's
// week-by-week table, and goes back to its normal width on the other tabs. It always leaves at least 560px of
// page beside it; if the table is still wider than that, it scrolls to the latest weeks.
const DOCK_W = 480;
function fitDock() {
  const m = $("pl-modal"), root = document.documentElement;
  if (!m.classList.contains("dock") || m.hidden) { root.style.removeProperty("--dock-w"); return; }
  const wrap = m.querySelector(":is(.pm-usage, .pm-dvp) .table-wrap"), card = m.querySelector(".modal-card");
  if (!wrap) { root.style.removeProperty("--dock-w"); return; }
  const cur = card.getBoundingClientRect().width;
  const extra = cur - wrap.clientWidth; // the card's padding and scrollbar around the table
  const want = Math.ceil(wrap.scrollWidth + extra + 2);
  const max = Math.max(DOCK_W, Math.min(1180, window.innerWidth - 560));
  const w = Math.min(Math.max(DOCK_W, want), max);
  if (Math.abs(w - cur) > 1) root.style.setProperty("--dock-w", `${w}px`);
  // Too wide even so: start on the latest weeks (the player column stays pinned).
  if (want > max + 1) requestAnimationFrame(() => { wrap.scrollLeft = wrap.scrollWidth; });
}
window.addEventListener("resize", () => { if ($("pl-modal")?.classList.contains("dock")) fitDock(); });
// Docked player card: ↑ / ↓ step through the players on the page, in order.
document.addEventListener("keydown", (e) => {
  if (!$("pl-modal")?.classList.contains("dock") || $("pl-modal").hidden || !state.pmFor || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
  if (e.target.closest?.("input, textarea, select")) return;
  const ids = [...new Set([...$(`view-${state.tab}`).querySelectorAll(".pl-link[data-pid]")].map((b) => b.dataset.pid))];
  const i = ids.indexOf(String(state.pmFor)), next = ids[i + (e.key === "ArrowDown" ? 1 : -1)];
  if (i < 0 || !next) return;
  e.preventDefault();
  $(`view-${state.tab}`).querySelector(`.pl-link[data-pid="${CSS.escape(next)}"]`)?.scrollIntoView({ block: "nearest" });
  openPlayer(next, null, null, { replace: true });
});
// How a score was made: the week's scoring lines, in a popup that grows upward from the score you tapped
// (below it only when there's no room above).
let ptsAnchor = null, ptsPrefer = "up";
const ptsScrollClose = (e) => { if (!(e.target?.nodeType === 1 && e.target.closest(".pts-card"))) closePts(); };
function closePts() {
  const pop = $("pts-modal");
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  ptsAnchor?.classList.remove("pts-active");
  ptsAnchor = null;
  state.mxPop = null;
  window.removeEventListener("scroll", ptsScrollClose, true);
  window.removeEventListener("resize", closePts);
}
function placePts() {
  const card = $("pts-modal").querySelector(".pts-card"), body = $("pts-body"), a = ptsAnchor;
  if (!a || !a.isConnected) return closePts();
  // The visible screen (on phones the browser bars and zoom change it), with a margin all round.
  const vv = window.visualViewport, vw = vv?.width || innerWidth, vh = vv?.height || innerHeight, ox = vv?.offsetLeft || 0, oy = vv?.offsetTop || 0;
  const r = a.getBoundingClientRect(), m = 8, gap = 10;
  if (r.bottom < oy || r.top > oy + vh) return closePts(); // the score scrolled out of view
  const w = Math.min(card.classList.contains("wide") ? 400 : 340, vw - 2 * m), cx = r.left + r.width / 2, left = Math.max(ox + m, Math.min(cx - w / 2, ox + vw - w - m));
  card.style.width = `${w}px`;
  card.style.left = `${left}px`;
  card.style.setProperty("--ax", `${Math.max(20, Math.min(cx - left, w - 20))}px`);
  // Measure the box at full height, then fit it above the score, else below, else in the middle of the screen.
  body.style.maxHeight = "none";
  const chrome = card.offsetHeight - body.offsetHeight, full = card.offsetHeight;
  const above = r.top - oy - gap - m, below = oy + vh - r.bottom - gap - m;
  const [first, second] = ptsPrefer === "down" ? [["down", below], ["up", above]] : [["up", above], ["down", below]];
  const where = full <= first[1] ? first[0] : full <= second[1] ? second[0] : Math.max(above, below) >= 220 ? (ptsPrefer === "down" ? (below >= 220 ? "down" : "up") : above >= below ? "up" : "down") : "mid";
  const room = where === "up" ? above : where === "down" ? below : vh - 2 * m;
  body.style.maxHeight = `${Math.max(60, room - chrome)}px`;
  card.classList.toggle("below", where === "down");
  card.classList.toggle("mid", where === "mid");
  const h = card.offsetHeight;
  card.style.bottom = "auto";
  card.style.top = `${where === "up" ? r.top - gap - h : where === "down" ? r.bottom + gap : oy + (vh - h) / 2}px`;
}
// Open the small popup by `anchor` ("up": above it if it fits, the default; "down": below it first).
function showPop(anchor, prefer = "up") {
  const pop = $("pts-modal"), body = $("pts-body");
  closePts();
  ptsAnchor = anchor || null;
  ptsPrefer = prefer;
  anchor?.classList.add("pts-active");
  body.innerHTML = `<div class="loading small"><span class="spinner"></span> Loading…</div>`;
  pop.hidden = false;
  window.addEventListener("scroll", ptsScrollClose, true);
  window.addEventListener("resize", closePts);
  const card = pop.querySelector(".pts-card");
  card.classList.remove("wide");
  card.classList.remove("grow"); void card.offsetWidth; card.classList.add("grow"); // the pop-up animation
  placePts();
}
async function openPtsPop(id, sp, anchor, season) {
  const pop = $("pts-modal"), body = $("pts-body");
  id = String(id);
  showPop(anchor, "up");
  const cache = (state.playerCache ||= {}), key = season ? `${id}:${season}` : id;
  if (season && state.pastLogs?.[key]?.weeks) cache[key] = { at: Date.now(), data: state.pastLogs[key] };
  if (!cache[key] || Date.now() - cache[key].at > (season ? 864e5 : 60000)) {
    try { cache[key] = { at: Date.now(), data: await fetchPlayer(id, season) }; }
    catch (e) { if (!pop.hidden) { body.innerHTML = `<div class="banner">${esc(e.message)}</div>`; placePts(); } return; }
  }
  if (pop.hidden || ptsAnchor !== (anchor || null)) return;
  const d = cache[key].data, p = d.player, w = d.weeks.find((x) => x.sp === sp);
  body.innerHTML = w ? breakdownHtml(w, p.posId) : (() => {
    const row = cmpRow(id, cmpWeek()), live = row && sp === state.week?.sp && row.played;
    return `<p class="muted small">${live ? `${f2(row.actual)} points so far.` : `No scoring for week ${sp}.`}</p>`;
  })();
  placePts(); // taller now: it grows upward from the score
}
// Open the shared popup with arbitrary content (e.g. the Roster tab's upgrade list).
function showModal(html) {
  const m = $("pl-modal");
  state.bracketOpen = false; // a new popup replaces the bracket (openBracket sets it back)
  setDock(false);
  dropChatPop();
  m.querySelector(".modal-card").classList.remove("pm-full", "chat-card", "dvp-card", "nb-wide");
  $("pl-modal-body").innerHTML = html;
  m.hidden = false;
  document.body.classList.add("modal-open");
  m.querySelector(".modal-close").focus();
  m.querySelector(".modal-card").scrollTop = 0;
}

// Up to three player cards stay open at once (chips across the top of the card switch between them).
const MAX_CARDS = 3;
function pushCard(id, replace) {
  const cards = (state.cards ||= []);
  const at = cards.indexOf(id);
  if (at >= 0) cards.splice(at, 1);
  else if (replace) { const cur = cards.indexOf(String(state.pmFor)); if (cur >= 0) cards.splice(cur, 1); }
  cards.push(id); // the one on screen is always last, so the oldest is the one that drops off
  while (cards.length > MAX_CARDS) cards.shift();
}
function closeCard(id) {
  const cards = state.cards || [], i = cards.indexOf(String(id));
  if (i < 0) return;
  cards.splice(i, 1);
  hideCmp();
  if (!cards.length) { document.querySelector("#pl-modal .modal-close").click(); return; }
  openPlayer(String(state.pmFor) === String(id) ? cards.at(-1) : state.pmFor);
}
async function openPlayer(id, focusSp, tab, opts = {}) {
  id = String(id);
  closeStage();
  pushCard(id, opts.replace);
  const m = $("pl-modal"), body = $("pl-modal-body");
  dropChatPop();
  m.querySelector(".modal-card").classList.remove("chat-card", "dvp-card");
  m.querySelector(".modal-card").classList.add("pm-full"); // same size on every tab, so switching tabs doesn't jump
  state.pmNewsSnap = null;
  m.hidden = false;
  document.body.classList.add("modal-open");
  setDock(true);
  m.querySelector(".modal-close").focus();
  const cache = (state.playerCache ||= {});
  const hit = cache[id];
  if (!hit || Date.now() - hit.at > 60000) {
    body.innerHTML = `<div class="loading"><span class="spinner"></span> Loading game log…</div>`;
    try {
      cache[id] = { at: Date.now(), data: await fetchPlayer(id) };
    } catch (e) {
      body.innerHTML = `<div class="banner">${esc(e.message)}</div>`;
      return;
    }
    if (m.hidden) return;
  }
  state.pmTab = tab || (focusSp ? "log" : "overview");
  renderPlayerModal(cache[id].data, focusSp);
}

// Jump from a player popup to their game on Live games: open the game with the box score on their team.
function goLiveGame(id, side) {
  closeStage();
  document.querySelector("#pl-modal .modal-close")?.click();
  (state.liveOpen ||= {})[id] = true;
  state.liveSel = id;
  (state.boxUi ||= {})[id] = { open: true, view: "players", side: side || "away" };
  switchTab("live");
  const scrollTo = () => document.querySelector(`.card.game[data-game="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(scrollTo, 350);
  setTimeout(scrollTo, 1600); // again once the live data has loaded
}

// One earlier season's game log: the same columns as this season's (no opponent ranks or usage, which
// are this season's only), each week's points opening its scoring breakdown.
function pastLog(d, yr, mode) {
  const p = d.player, weeks = d.weeks || [];
  if (!weeks.length) return `<p class="muted">No games in ${yr}.</p>`;
  const bySp = Object.fromEntries(weeks.map((w) => [w.sp, w]));
  const STAT = { pass: [3, 4], rush: [24, 25], rec: [42, 43] };
  const sv = (w, id) => Math.round(w.stats?.[id] || 0);
  const ncols = mode === "game" ? 3 : mode === "rec" ? 8 : mode === "rush" ? 7 : 6;
  const last = Math.max(17, ...weeks.map((w) => w.sp));
  // The team he was on around a missed week, for its bye.
  const teamAt = (sp) => (weeks.reduce((a, w) => (Math.abs(w.sp - sp) < Math.abs(a.sp - sp) ? w : a), weeks[0]).proId);
  const rows = Array.from({ length: last }, (_, i) => i + 1).map((sp) => {
    const w = bySp[sp];
    if (!w) {
      const bye = d.byes?.[teamAt(sp)] === sp;
      return `<tr class="gl-row gl-none"><td class="gl-wk">${sp}</td><td class="gl-game"><strong>${bye ? "BYE" : "–"}</strong>${bye ? "" : `<div class="gl-line">Did not play</div>`}</td>${`<td class="num muted">–</td>`.repeat(ncols - 2)}</tr>`;
    }
    const pts = `<td class="num gl-ptd"><button type="button" class="gl-pts pts-link" data-pid="${esc(p.id)}" data-sp="${sp}" data-season="${esc(yr)}" title="How these points were scored">${f1(w.pts)}</button></td>`;
    const opp = `<td class="gl-game"><strong>${w.opp ? `${w.home ? "vs" : "@"} ${esc(PRO[w.opp] || "")}` : "–"}</strong>${mode === "game" ? `<div class="gl-line">${esc(compactLine(p.posId, w.stats) || gameLine(p.posId, w.stats))}</div>` : ""}</td>`;
    if (mode === "game") return `<tr class="gl-row"><td class="gl-wk">${sp}</td>${opp}${pts}</tr>`;
    const [yd, td] = STAT[mode];
    return `<tr class="gl-row"><td class="gl-wk">${sp}</td>${opp}${mode === "rec" ? `<td class="num">${sv(w, 58)}</td><td class="num">${sv(w, 53)}</td>` : mode === "rush" ? `<td class="num">${sv(w, 23)}</td>` : ""}<td class="num">${sv(w, yd)}</td><td class="num">${sv(w, td)}</td><td class="num">${sv(w, 20)}/${sv(w, 72)}</td>${pts}</tr>`;
  }).join("");
  const name = { pass: "Passing", rush: "Rushing", rec: "Receiving" }[mode];
  const heads = mode === "game" ? `<th class="num">FPTS</th>`
    : `${mode === "rec" ? `<th class="num" title="Targets">Tgt</th><th class="num" title="Receptions">Rec</th>` : mode === "rush" ? `<th class="num" title="Rushing attempts">Att</th>` : ""}<th class="num" title="${name} yards">Yds</th><th class="num" title="${name} touchdowns">TD</th><th class="num" title="Interceptions thrown / fumbles lost">I/F</th><th class="num">FPTS</th>`;
  const total = d.seasonPts || sum(weeks, (w) => w.pts);
  return `<p class="gl-sum small"><strong>${f1(total)}</strong> pts · <strong>${f1(total / weeks.length)}</strong> per game · ${weeks.length} game${weeks.length === 1 ? "" : "s"}${weeks.length ? ` · best ${f1(Math.max(...weeks.map((w) => w.pts)))}` : ""}</p>
    <table class="data gamelog gl-compact gl-${mode}"><thead><tr><th class="gl-wk">Wk</th><th>Opp</th>${heads}</tr></thead><tbody>${rows}</tbody></table>`;
}

// ctx is only given for the side-by-side compare screen: { body, st, alive, stage }, so two cards can be on screen
// at once, each with its own tab and game-log view. Otherwise it draws into the usual popup.
function renderPlayerModal(d, focusSp, ctx) {
  const S = ctx?.st || state, body = ctx?.body || $("pl-modal-body");
  const alive = () => (ctx ? ctx.alive() : !$("pl-modal").hidden);
  const p = d.player, pos = POS[p.posId] || "";
  // Fantasy owner and lineup status from this week's rosters, when loaded.
  const cur = state.weekCache?.[state.base.current]?.sides?.flatMap((s) => s.players).find((x) => String(x.id) === String(p.id));
  const owner = p.teamId ? `${teamName(p.teamId, 20)}${cur ? ` <span class="role ${cur.starter ? "start" : "bench"}">${cur.starter ? `Starting · ${esc(cur.slot)}` : cur.slotId === IR ? "IR" : "Bench"}</span>` : ""}` : `<span class="muted">Free agent</span>`;
  const weeks = d.weeks;
  const lastWeek = Math.max(state.base.current, ...weeks.map((w) => w.sp), focusSp || 0);
  const bySp = Object.fromEntries(weeks.map((w) => [w.sp, w]));
  const games = weeks.length, total = d.seasonPts || sum(weeks, (w) => w.pts);
  const best = weeks.reduce((a, w) => (!a || w.pts > a.pts ? w : a), null);
  const val = state.values?.byId?.get(Number(p.id));
  // Snap share and targets from nflverse, when loaded and matched to this player.
  const U = state.usage?.byId ? state.usage : (ensureUsage(), null);
  const ul = U?.byId.get(Number(p.id)), uAvg = ul ? usageOf(p.id, lastWeek) : null;
  // One week's usage: share of the team's snaps, targets and rushing attempts.
  const usage = (sp) => {
    const e = ul?.w[sp], tm = e ? U.teams[e[3]]?.[sp] : null;
    const rz = e?.[5] || [0, 0, 0, 0, 0], tRz = (tm?.[3] || 0) + (tm?.[4] || 0);
    return e ? { snap: e[1], snaps: e[0], tgt: tm?.[1] ? (e[2] / tm[1]) * 100 : null, tgts: e[2], rush: tm?.[2] ? ((e[4] || 0) / tm[2]) * 100 : null, car: e[4] || 0,
      rz: tRz ? ((rz[0] + rz[1]) / tRz) * 100 : null, rzN: rz[0] + rz[1] } : null;
  };
  const uCell = (v, n, unit) => (v == null ? `<td class="num muted">–</td>` : `<td class="num">${Math.round(v)}%<div class="pt-sub">${n} ${unit}</div></td>`);
  // Game log views: Passing / Rushing / Receiving / Usage (QB, RB, WR, TE). Starts on the one that fits him.
  const hasViews = [1, 2, 3, 4].includes(p.posId);
  if (S.glFor !== String(p.id)) { S.glFor = String(p.id); S.glMode = { 1: "pass", 2: "rush", 3: "rec", 4: "rec" }[p.posId] || "pass"; }
  const mode = hasViews ? S.glMode : "game";
  const STAT = { pass: [3, 4], rush: [24, 25], rec: [42, 43] };
  const ncols = mode === "use" ? 6 : mode === "game" ? 3 : mode === "rec" ? 8 : mode === "rush" ? 7 : 6;
  const sv = (w, id) => Math.round(w.stats?.[id] || 0);
  // Opponent, with its rank against his position (red = tough, green = easy).
  const oppCell = (opp, home, sub = "") => {
    const r = opp ? state.week?.nfl?.oprk?.[p.posId]?.[opp]?.[0] : null;
    return `<td class="gl-game"><strong>${opp ? `${home ? "vs" : "@"} ${esc(PRO[opp] || "")}` : "–"}</strong>${r ? ` <span class="rk ${rkCls(r)}">${ordinal(r)}</span>` : ""}${sub ? `<div class="gl-line">${sub}</div>` : ""}</td>`;
  };
  const logRows = (sps) => sps.map((sp) => {
    const w = bySp[sp];
    if (!w) {
      // Same row as a played game: the opponent and kickoff (or why there's no line), dashes for the numbers.
      const g = state.week?.nfl?.sched?.[p.proId]?.[sp];
      const bye = p.bye === sp || (state.week?.nfl?.sched?.[p.proId] && !g);
      const future = sp > state.base.current || (sp === state.base.current && !bySp[sp]);
      const why = bye || future ? "" : "Did not play";
      return `<tr class="gl-row gl-none ${future ? "gl-future" : ""}"><td class="gl-wk">${sp}</td>${bye ? `<td class="gl-game"><strong>BYE</strong></td>` : oppCell(g?.[0], g?.[1], why)}
        ${`<td class="num muted">–</td>`.repeat(ncols - 2)}</tr>`;
    }
    const open = focusSp === sp;
    const pts = `<td class="num gl-ptd"><button type="button" class="gl-pts pts-link" data-pid="${esc(p.id)}" data-sp="${sp}" title="How these points were scored">${f1(w.pts)}</button></td>`;
    let cells;
    if (mode === "use") {
      const u = ul ? usage(sp) : null;
      cells = !u ? `<td class="num muted">–</td>`.repeat(4) : `${uCell(u.snap, u.snaps, "snp")}${uCell(u.tgt, u.tgts, "tgt")}${uCell(u.rush, u.car, "att")}${uCell(u.rz, u.rzN, "rz")}`;
    } else if (mode === "game") {
      cells = pts;
    } else {
      const [yd, td] = STAT[mode];
      cells = `${mode === "rec" ? `<td class="num">${sv(w, 58)}</td><td class="num">${sv(w, 53)}</td>` : mode === "rush" ? `<td class="num">${sv(w, 23)}</td>` : ""}<td class="num">${sv(w, yd)}</td><td class="num">${sv(w, td)}</td><td class="num">${sv(w, 20)}/${sv(w, 72)}</td>${pts}`;
    }
    const line = mode === "game" ? esc(compactLine(p.posId, w.stats) || gameLine(p.posId, w.stats)) : "";
    return `<tr class="gl-row ${open ? "open" : ""}" data-sp="${sp}"><td class="gl-wk">${sp}</td>${oppCell(w.opp, w.home, line)}${cells}</tr>`;
  }).join("");
  const heads = mode === "use" ? `<th class="num" title="Share of the team's offensive snaps">Snap%</th><th class="num" title="Share of the team's targets">Tgt%</th><th class="num" title="Share of the team's rushing attempts">Rush%</th><th class="num" title="Share of the team's red-zone targets and carries (inside the 20)">RZ%</th>`
    : mode === "game" ? `<th class="num">FPTS</th>`
    : `${mode === "rec" ? `<th class="num" title="Targets">Tgt</th><th class="num" title="Receptions">Rec</th>` : mode === "rush" ? `<th class="num" title="Rushing attempts">Att</th>` : ""}<th class="num" title="${{ pass: "Passing", rush: "Rushing", rec: "Receiving" }[mode]} yards">Yds</th><th class="num" title="${{ pass: "Passing", rush: "Rushing", rec: "Receiving" }[mode]} touchdowns">TD</th><th class="num" title="Interceptions thrown / fumbles lost">I/F</th><th class="num" title="Fantasy points (tap to see how they were scored)">FPTS</th>`;
  const logTable = (sps) => `<table class="data gamelog gl-compact gl-${mode}"><thead><tr><th class="gl-wk">Wk</th><th>Opp</th>${heads}</tr></thead><tbody>${logRows(sps)}</tbody></table>`;
  const glModes = hasViews ? `<div class="seg gl-modes">${[["pass", "Passing"], ["rush", "Rushing"], ["rec", "Receiving"], ["use", "Usage"]].map(([k, l]) => `<button type="button" data-glm="${k}" class="${mode === k ? "active" : ""}">${l}</button>`).join("")}</div>` : "";

  S.pmFor = String(p.id);
  const rerender = () => { if (alive() && S.pmFor === String(p.id)) renderPlayerModal(d, focusSp, ctx); };

  // This week's NFL game (from the live scoreboard, any state) and this player's box-score lines in it.
  if (!state.live && !state.liveForPopup) { state.liveForPopup = true; Promise.resolve().then(refreshLive).catch(() => {}).finally(() => { state.liveForPopup = false; rerender(); }); }
  const lg = p.proId ? state.live?.games?.find((x) => x.home.proId === p.proId || x.away.proId === p.proId) : null;
  const started = !!lg && (lg.state === "in" || lg.state === "post");
  let box = null, myCats = [], side = lg ? (lg.home.proId === p.proId ? "home" : "away") : "away";
  if (started) {
    ensureBox({ id: lg.id, state: lg.state }, rerender);
    box = state.boxes?.[lg.id];
    if (box && box !== "loading" && !box.error) {
      myCats = ["away", "home"].flatMap((sd) => (box.players[sd] || []).map((c) => ({ ...c, sd, row: c.rows.find((r) => String(r.id) === String(p.id)) }))).filter((c) => c.row);
      if (myCats[0]) side = myCats[0].sd;
    }
  }
  const boxReady = box && box !== "loading" && !box.error;
  const catTable = (c, rowsHtml) => `<div class="pg-cat"><div class="pg-title">${esc(c.title)}</div><table class="pg-table"><thead><tr><th></th>${c.labels.map((l) => `<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
  const myLines = !started ? "" : !boxReady ? (box?.error ? `<p class="muted small">${esc(box.error)}</p>` : `<div class="loading small"><span class="spinner"></span> Loading game stats…</div>`)
    : myCats.length ? `<div class="pg-cats">${myCats.map((c) => catTable(c, `<tr class="me"><td></td>${c.row.stats.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`)).join("")}</div>`
    : `<p class="muted small">No stats in this game yet.</p>`;
  const kick = (x) => new Date(x.date).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  // His moves this season (adds, drops, trades), newest first: the last three, then the rest behind a button.
  const txHistory = () => {
    if (!state.activity) {
      state.activity = "loading";
      loadActivity().then((x) => { state.activity = x; }).catch((e) => { state.activity = { error: e.message }; }).finally(rerender);
    }
    const A = state.activity;
    if (A === "loading") return `<h3 class="pm-sub">Transactions</h3><div class="loading small"><span class="spinner"></span> Loading transactions…</div>`;
    if (!A || A.error) return "";
    const pid = Number(p.id);
    const list = A.moves.filter((m) => (m.adds || []).includes(pid) || (m.drops || []).includes(pid) || (m.sides || []).some((x) => x.gets.includes(pid) || x.drops.includes(pid))).sort((a, b) => b.date - a.date);
    const when = (ms) => new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const tn = (id) => `<strong>${esc(team(id).name)}</strong>`;
    const row = (m) => {
      let kind = "", text = "";
      if (m.kind === "trade") {
        const to = m.sides.find((x) => x.gets.includes(pid)), from = m.sides.find((x) => x !== to);
        kind = "trade"; text = to ? `Traded to ${tn(to.teamId)}${from ? ` from ${tn(from.teamId)}` : ""}` : `Dropped by ${tn(m.sides.find((x) => x.drops.includes(pid))?.teamId)} in a trade`;
      } else if ((m.adds || []).includes(pid)) {
        kind = m.kind; text = `${m.kind === "waiver" ? "Claimed" : "Added"} by ${tn(m.teamId)}${m.bid ? ` for $${m.bid}` : ""}`;
      } else { kind = "drop"; text = `Dropped by ${tn(m.teamId)}`; }
      const label = { waiver: "Waivers", freeagent: "Free agent", trade: "Trade", drop: "Drop" }[kind];
      return `<div class="txh-row"><span class="txh-date">${when(m.date)}</span><span class="tx-kind ${kind}">${label}</span><span class="txh-text">${text}</span></div>`;
    };
    if (!list.length) return `<h3 class="pm-sub">Transactions</h3><p class="muted small">No moves this season.</p>`;
    return `<h3 class="pm-sub">Transactions</h3><div class="txh">${list.slice(0, 3).map(row).join("")}</div>
      ${list.length > 3 ? `<div class="txh tx-more" hidden>${list.slice(3).map(row).join("")}</div><button type="button" class="link-btn txh-btn" data-txmore="Full history (${list.length}) ▾">Full history (${list.length}) ▾</button>` : ""}`;
  };
  // This week's game (what used to be the Game tab): score, the field, last play, his lines, his team's box score.
  const gameSection = () => {
    if (!lg) return !state.live ? `<div class="loading small"><span class="spinner"></span> Loading this week's game…</div>`
      : `<h3 class="pm-sub">This week</h3><p class="muted small">${p.bye && p.bye === state.base.current ? `On bye in week ${p.bye}.` : "No game for his team this week."}</p>`;
    const head = `<div class="pm-game-head">
        <span class="pgh-team"><img src="${esc(lg.away.logo)}" alt="" width="26" height="26">${esc(lg.away.abbr)}</span><strong>${lg.state === "pre" ? "" : lg.away.score ?? ""}</strong>
        <span class="pgh-mid">${lg.state === "in" ? `<span class="badge live">LIVE</span> ${esc(lg.detail)}` : lg.state === "post" ? "Final" : esc(kick(lg))}</span>
        <strong>${lg.state === "pre" ? "" : lg.home.score ?? ""}</strong><span class="pgh-team">@${esc(lg.home.abbr)}<img src="${esc(lg.home.logo)}" alt="" width="26" height="26"></span></div>`;
    const sp2 = lg.state === "in" ? shownPlay(lg) : null;
    const ddm = /^(.*?)\s+at\s+(.+)$/.exec(lg.downDistance || "");
    const dd = lg.state === "in" && lg.downDistance ? `<p class="small pm-dd"><strong>${esc(ddm ? ddm[1] : lg.downDistance)}</strong>${ddm ? ` at ${esc(ddm[2])}` : ""}</p>` : "";
    const team = boxReady ? (box.players[side] || []) : [];
    const pre = lg.state === "pre" ? `<p class="muted small">${lg.broadcast ? `${esc(lg.broadcast)} · ` : ""}Stats and the field show up here at kickoff.</p>` : "";
    return `<h3 class="pm-sub">This week</h3>${head}${lg.state === "in" ? fieldGraphic(lg) : ""}${dd}${sp2?.text ? `<p class="small muted pm-last">${sp2.earlier ? "Last snap" : "Last play"}: ${esc(sp2.text)}</p>` : ""}${pre}
      ${started ? `<h3 class="pm-sub">${esc(p.name)}</h3>${myLines}` : ""}
      ${team.length ? `<details class="pm-box"><summary>${esc(box.teams?.[side]?.name || "Team")} box score</summary><div class="pg-cats">${team.map((c) => catTable(c, c.rows.map((r) => `<tr class="${String(r.id) === String(p.id) ? "me" : ""}"><td class="pg-name">${esc(r.short || shortName(r.name))}</td>${r.stats.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join(""))).join("")}</div></details>` : ""}
      <button type="button" class="pg-go" data-golive="${esc(lg.id)}" data-side="${side}">Open on the Live tab ›</button>`;
  };

  const tabs = [["overview", lg?.state === "in" ? `<span class="pm-live-dot"></span>Overview` : "Overview"], ["log", "Game log"], ["news", "News"], ["usage", "Usage"], ...(DVP_POS.includes(pos) ? [["dvp", "Vs defense"]] : []), ["depth", "Depth chart"]];
  if (S.pmTab === "game") S.pmTab = "overview";
  if (!tabs.some(([k]) => k === S.pmTab)) S.pmTab = "overview";
  const tab = S.pmTab;

  let pane = "";
  if (tab === "overview") {
    // Stat sheet: label over value, four to a row; season totals; this week; the last three games.
    const totals = {};
    for (const w of weeks) for (const [k, v] of Object.entries(w.stats || {})) if (typeof v === "number") totals[k] = (totals[k] || 0) + v;
    const bb = boomBust(p.posId, Object.fromEntries(weeks.map((w) => [w.sp, w.pts])), ensureWeekly(rerender));
    const seasonLine = weeks.length ? gameLine(p.posId, totals) : "";
    const cells = [
      ["Pts", f1(total)], ["GP", games], ["PPG", games ? f1(total / games) : "–"], ["Best", best ? `${f1(best.pts)}<small>wk ${best.sp}</small>` : "–"],
      ...(bb ? [["Boom", `${pct(bb.boom)}<small>${bb.list.filter((w) => w.k === "boom").length} of ${bb.n}</small>`], ["Bust", `${pct(bb.bust)}<small>${bb.list.filter((w) => w.k === "bust").length} of ${bb.n}</small>`]] : []),
      d.seasonProj ? ["Proj", f1(d.seasonProj)] : null,
      uAvg?.avg ? ["Snap %", pctTxt(uAvg.avg.pct)] : null,
      uAvg?.avg && uAvg.pos !== "QB" ? ["Tgt %", pctTxt(uAvg.avg.share)] : null,
      val ? ["Value", fmtVal(val.value)] : null,
      ...(() => {
        const r = state.week?.sides?.flatMap((x) => x.players).find((x) => String(x.id) === String(p.id)) || faData()?.players?.find((x) => String(x.id) === String(p.id));
        if (!r) return [];
        return [["PPR rk", r.pprRank ? `${pos}${Math.round(r.pprRank)}<small>wk ${state.week.week}</small>` : "–"], ["Pos rk", r.posRank ? `${pos}${r.posRank}` : "–"],
          r.own != null ? ["Rost %", `${Math.round(r.own)}%`] : null, r.start != null ? ["Start %", `${Math.round(r.start)}%`] : null].filter(Boolean);
      })(),
    ].filter(Boolean);
    const recent = weeks.map((w) => w.sp).sort((x, y) => y - x).slice(0, 3);
    const score = (sd) => (lg.state === "pre" ? "" : ` ${sd.score ?? ""}`);
    const nd = ensureNews([p.id], rerender), all = nd?.players?.[p.id] || [];
    // What was unread when the card opened stays marked "New" while you flip tabs.
    if (nd && !S.pmNewsSnap) { S.pmNewsSnap = unreadNews(String(p.id), all); markNewsRead(String(p.id), all); }
    const fresh = S.pmNewsSnap || [];
    const shown = fresh.length ? fresh.slice(0, 3) : all.slice(0, 1);
    const newsBox = !nd ? "" : !all.length ? "" : `<h3 class="pm-sub">${fresh.length ? `News <span class="badge live">${fresh.length} new</span>` : "Latest news"}</h3>
      <div class="news">${shown.map((n) => newsItem(n)).join("")}</div>${all.length > shown.length ? `<button type="button" class="link-btn pm-allnews" data-pmtab="news">All news (${all.length}) ›</button>` : ""}`;
    pane = `<div class="pm-sheet">${cells.map(([l, v]) => `<div><span>${l}</span><strong>${v}</strong></div>`).join("")}</div>
      ${bb ? `<div class="pm-bb"><span class="small muted" title="Boom: a top-half starter's week at his position. Bust: a week outside the league's starters at his position.">Boom / bust by week</span>${bbStrip(bb, p.proId, weeks.map((w) => w.sp))}<span class="bb-key small muted"><i class="boom"></i>boom <i class="ok"></i>solid <i class="bust"></i>bust <i class="dnp">✕</i>didn't play <i class="bye">B</i>bye</span>${(() => { const n = bbWeeks(bb, p.proId, weeks.map((w) => w.sp)).filter((x) => x.k === "dnp").length; return n ? `<span class="small bb-missed">Missed ${n} game${n === 1 ? "" : "s"} · boom/bust % counts only games played</span>` : ""; })()}</div>` : ""}
      ${seasonLine ? `<p class="pm-season small"><span class="muted">Season:</span> ${esc(seasonLine)}</p>` : ""}
      ${newsBox}
      ${gameSection()}
      ${recent.length ? `<h3 class="pm-sub">Recent games</h3>${logTable(recent)}` : ""}
      ${txHistory()}`;
  } else if (tab === "usage") {
    pane = `<div class="pm-usage"></div>`;
  } else if (tab === "dvp") {
    pane = `<div class="pm-dvp"></div>`;
  } else if (tab === "log") {
    const cur = String(state.base.season), yr = S.glSeasonFor === String(p.id) && S.glSeason ? S.glSeason : cur;
    const pick = `<label class="gl-season small">Season <select id="gl-season">${[0, 1, 2, 3].map((n) => String(Number(cur) - n)).map((y) => `<option value="${y}" ${y === yr ? "selected" : ""}>${y}</option>`).join("")}</select></label>`;
    if (yr === cur) {
      const all = Array.from({ length: Math.max(18, lastWeek) }, (_, i) => i + 1); // the whole NFL season
      pane = `<div class="gl-top">${pick}${glModes}</div>${focusSp && !bySp[focusSp] ? `<p class="muted small">No stats yet for week ${focusSp}.</p>` : ""}
        ${logTable(all)}${ul ? nvCredit() : ""}`;
    } else {
      const key = `${p.id}:${yr}`, past = (state.pastLogs ||= {})[key];
      if (!past) {
        state.pastLogs[key] = "loading";
        fetchPastPlayer(p.id, yr).then((x) => { state.pastLogs[key] = x; }).catch((e) => { state.pastLogs[key] = { error: e.message }; }).finally(rerender);
      }
      const pm = mode === "use" ? ({ 1: "pass", 2: "rush", 3: "rec", 4: "rec" }[p.posId] || "game") : mode; // no usage numbers for past seasons
      const modes = hasViews ? `<div class="seg gl-modes">${[["pass", "Passing"], ["rush", "Rushing"], ["rec", "Receiving"]].map(([k, l]) => `<button type="button" data-glm="${k}" class="${pm === k ? "active" : ""}">${l}</button>`).join("")}</div>` : "";
      pane = `<div class="gl-top">${pick}${modes}</div>${!past || past === "loading" ? `<div class="loading small"><span class="spinner"></span> Loading ${yr}…</div>`
        : past.error ? `<p class="muted">${esc(past.error)}</p>` : pastLog(past, yr, hasViews ? pm : "game")}`;
    }
  } else if (tab === "depth") {
    const dc = p.proId ? ensureDepth(p.proId, rerender) : null;
    pane = !p.proId ? `<p class="muted">Not on an NFL team.</p>`
      : !dc ? `<div class="loading small"><span class="spinner"></span> Loading the depth chart…</div>`
      : dc.error ? `<p class="muted small">${esc(dc.error)}</p>` : depthTable(dc.depth, p);
  } else {
    const nd = ensureNews([p.id], rerender);
    const items = nd?.players?.[p.id] || [];
    if (nd && !S.pmNewsSnap) { S.pmNewsSnap = unreadNews(String(p.id), items); markNewsRead(String(p.id), items); }
    const isNew = new Set((S.pmNewsSnap || []).map((n) => n.published));
    pane = !nd ? `<div class="loading small"><span class="spinner"></span> Loading news…</div>`
      : items.length ? `<div class="news">${items.map((n) => newsItem(n, isNew.has(n.published) ? `<span class="badge live news-new">NEW</span>` : "")).join("")}</div>${newsCredit()}`
      : `<p class="muted small">No player updates from ESPN yet.</p>`;
  }

  const cardStrip = !ctx && (state.cards || []).length > 1 ? `<div class="pm-cards">${state.cards.map((cid) => { const nm = state.playerCache?.[cid]?.data?.player?.name || "Player"; return `<span class="pc-chip ${cid === String(p.id) ? "active" : ""}" data-card="${esc(cid)}" role="button" tabindex="0">${esc(shortName(nm))}<button type="button" class="pc-x" data-cardx="${esc(cid)}" aria-label="Close ${esc(nm)}">×</button></span>`; }).join("")}</div>` : "";
  body.innerHTML = `${cardStrip}<div class="pm-head">
      ${headshot({ id: p.id, name: p.name, posId: p.posId, proId: p.proId }, 64)}
      <div><h2 id="pl-modal-title">${esc(p.name)}${injBadge({ injury: p.injury })}</h2>
        <div class="muted small">${pos}${p.proId ? ` · ${esc(PRO[p.proId] || "")}` : ""}${p.bye ? ` · Bye wk ${p.bye}` : ""}</div>
        <div class="pm-owner">${owner}</div><div class="pm-acts">${moveBtns({ id: p.id, name: p.name, posId: p.posId, proId: p.proId }, true) + claimOddsBtn(p) + watchBox(p.id, ` ${ic("eye")}`)}<button type="button" class="cmp-btn" data-compare>${ic("scale")} Compare</button></div></div>
    </div>
    <div class="pm-tabs-wrap"><div class="pm-tabs" role="tablist">${tabs.map(([k, label]) => `<button type="button" role="tab" data-pmtab="${k}" aria-selected="${k === tab}" class="${k === tab ? "active" : ""}">${label}</button>`).join("")}</div>
      <button type="button" class="pm-more" aria-label="More tabs" hidden>»</button></div>
    <div class="pm-pane">${pane}</div>`;
  body.querySelectorAll("[data-pmtab]").forEach((b) => b.addEventListener("click", () => {
    const x = body.querySelector(".pm-tabs")?.scrollLeft || 0;
    S.pmTab = b.dataset.pmtab;
    renderPlayerModal(d, focusSp, ctx);
    const sc = body.closest(".modal-card, .stg-card"); if (sc) sc.scrollTop = 0;
    const row = body.querySelector(".pm-tabs");
    if (row) { row.scrollLeft = x; row.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }));
  // Swipe left/right on the card to move between its tabs.
  if (!body.dataset.swipe) {
    body.dataset.swipe = "1";
    let sx = 0, sy = 0, ok = false;
    body.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      ok = e.touches.length === 1 && !e.target.closest(".pm-tabs, .table-wrap, .pg-cats, .field-wrap, input, textarea, select");
      sx = t.clientX; sy = t.clientY;
    }, { passive: true });
    body.addEventListener("touchend", (e) => {
      if (!ok) return;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const keys = [...body.querySelectorAll(".pm-tabs [data-pmtab]")].map((b) => b.dataset.pmtab);
      const next = keys[keys.indexOf(S.pmTab) + (dx < 0 ? 1 : -1)];
      if (!next) return;
      S.pmSlide = dx < 0 ? "right" : "left";
      body.querySelector(`.pm-tabs [data-pmtab="${next}"]`)?.click();
    }, { passive: true });
  }
  const paneEl = body.querySelector(".pm-pane");
  if (S.pmSlide && paneEl) { paneEl.classList.add(`slide-${S.pmSlide}`); S.pmSlide = null; }
  // » shows while tabs are hidden off the right edge; tapping it scrolls them into view.
  const tabRow = body.querySelector(".pm-tabs"), more = body.querySelector(".pm-more");
  const updMore = () => { more.hidden = tabRow.scrollLeft + tabRow.clientWidth >= tabRow.scrollWidth - 4; };
  tabRow.addEventListener("scroll", updMore, { passive: true });
  more.addEventListener("click", () => tabRow.scrollBy({ left: tabRow.clientWidth * 0.7, behavior: "smooth" }));
  requestAnimationFrame(updMore);
  body.querySelector("[data-golive]")?.addEventListener("click", (e) => goLiveGame(e.currentTarget.dataset.golive, e.currentTarget.dataset.side));
  const ue = body.querySelector(".pm-usage");
  if (ue) {
    // Starts on his NFL team each time a card opens; the menu can look at any team.
    if (S.pmUsageFor !== String(p.id)) { S.pmUsageFor = String(p.id); state.players.utTeam = PRO[p.proId] || ""; state.players.utMode = "snap"; }
    const draw = () => { if (body.querySelector(".pm-usage") === ue) { renderUsage(ue, draw); fitDock(); } };
    draw();
  }
  const de = body.querySelector(".pm-dvp");
  if (de) {
    // Points allowed to his position: starts on this week's opponent each time a card opens, with his
    // remaining opponents as chips above the table.
    if (S.pmDvpFor !== String(p.id)) {
      S.pmDvpFor = String(p.id);
      const nfl = state.weekCache?.[state.base.current]?.nfl || state.week?.nfl, sched = nfl?.sched?.[p.proId] || {};
      const upcoming = [];
      for (let wk = state.base.current; wk <= state.base.weeks; wk++) {
        const g = sched[state.base.scoringPeriodFor(wk)];
        upcoming.push(g ? { wk, opp: PRO[g[0]], home: !!g[1], rank: nfl.oprk?.[p.posId]?.[g[0]]?.[0] } : { wk });
      }
      const first = upcoming.find((u) => u.opp);
      S.pmDvpF = { card: true, pos, ownPos: pos, def: first?.opp || "ALL", mode: S.pmDvpF?.mode || "league", open: new Set(), sort: { key: "ppg", dir: -1 }, upcoming };
    }
    const draw = () => { if (body.querySelector(".pm-dvp") === de) { renderDvp(de, draw, S.pmDvpF); fitDock(); } };
    state.dvpDraw = draw;
    draw();
  }
  body.querySelectorAll("[data-card]").forEach((b) => b.addEventListener("click", (e) => { if (!e.target.closest("[data-cardx]")) openPlayer(b.dataset.card); }));
  body.querySelectorAll("[data-cardx]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); closeCard(b.dataset.cardx); }));
  body.querySelector("[data-compare]")?.addEventListener("click", () => startCompare(String(p.id)));
  body.querySelectorAll("[data-glm]").forEach((b) => b.addEventListener("click", () => { S.glMode = b.dataset.glm; renderPlayerModal(d, focusSp, ctx); }));
  body.querySelector("#gl-season")?.addEventListener("change", (e) => { S.glSeason = e.target.value; S.glSeasonFor = String(p.id); renderPlayerModal(d, focusSp, ctx); });
  body.querySelectorAll("[data-txmore]").forEach((b) => b.addEventListener("click", () => { const box = body.querySelector(".tx-more"); box.hidden = !box.hidden; b.textContent = box.hidden ? b.dataset.txmore : "Show less ▴"; }));
  if (tab === "log" && focusSp && bySp[focusSp]) body.querySelector(`.pm-pane tr.gl-row[data-sp="${focusSp}"]`)?.scrollIntoView({ block: "center" });
  if (!ue && !de) fitDock();
}

// ---------- Depth charts (player popup) ----------
function ensureDepth(proId, onReady) {
  const c = (state.depthCache ||= {}), hit = c[proId];
  if (hit && hit !== "loading" && Date.now() - hit.at < 30 * 60e3) return hit;
  if (hit !== "loading") {
    c[proId] = "loading";
    const load = state.demo ? Promise.resolve(window.DemoLeague.depthChart(proId))
      : fetch(`/api/injuries?team=${proId}`).then(async (r) => { const b = await r.json().catch(() => ({})); if (!r.ok) throw new Error(b.message || "Couldn't load the depth chart."); return b; });
    load.then((x) => { c[proId] = { ...x, at: Date.now() }; }).catch((e) => { c[proId] = { error: e.message, at: Date.now() }; }).finally(() => onReady?.());
  }
  return null;
}
// The team's offense, one row per spot: starter, then backups. The open player is highlighted.
function depthTable(dep, p) {
  const spots = [["QB", "QB"], ["RB", "RB"], ["WR1", "WR"], ["WR2", "WR"], ["WR3", "WR"], ["TE", "TE"], ["K", "K"]];
  const cell = (x) => {
    if (!x) return `<td></td>`;
    const code = INJ_CODE[x[2]] || (x[2] ? x[2].toUpperCase() : "");
    return `<td class="${String(x[0]) === String(p.id) ? "me" : ""} ${depthOut(x) ? "dc-out" : ""}">${plink(x[0], shortName(x[1]))}${code ? injBadge({ injury: code }) : ""}</td>`;
  };
  const rows = spots.filter(([k]) => dep?.[k]?.length).map(([k, label]) => `<tr><th>${label}</th>${[0, 1, 2].map((i) => cell(dep[k][i])).join("")}</tr>`).join("");
  return rows ? `<table class="dc-table"><thead><tr><th></th><th>Starter</th><th>2nd</th><th>3rd</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="fc-credit small muted">Data: ESPN</p>` : `<p class="muted small">No depth chart from ESPN for this team.</p>`;
}

// ---------- Tooltip ----------
// Mouse: the tip follows the pointer. Touch: tapping an item shows its tip just below it (or above
// when there's no room), always kept fully on screen; tapping elsewhere or scrolling closes it.
function initTooltip() {
  const tip = $("tooltip"), M = 8;
  let lastTouch = 0, anchor = null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const show = (t) => { tip.innerHTML = t.getAttribute("data-tip"); tip.hidden = false; return tip.getBoundingClientRect(); };
  const hide = () => { tip.hidden = true; anchor = null; };
  document.addEventListener("mousemove", (e) => {
    if (Date.now() - lastTouch < 1000) return; // phones fire a fake mousemove after each tap
    const t = e.target.closest?.("[data-tip]");
    if (!t) { hide(); return; }
    const r = show(t);
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - M) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - M) y = e.clientY - r.height - 14;
    tip.style.left = `${clamp(x, M, innerWidth - r.width - M)}px`;
    tip.style.top = `${clamp(y, M, innerHeight - r.height - M)}px`;
  });
  document.addEventListener("touchstart", () => { lastTouch = Date.now(); }, { passive: true, capture: true });
  document.addEventListener("click", (e) => {
    if (Date.now() - lastTouch > 1000) return;
    const t = e.target.closest?.("[data-tip]");
    if (!t || t === anchor) { hide(); return; }
    anchor = t;
    const r = show(t), a = t.getBoundingClientRect();
    const x = clamp(a.left + a.width / 2 - r.width / 2, M, innerWidth - r.width - M);
    let y = a.bottom + 8;
    if (y + r.height > innerHeight - M) y = Math.max(M, a.top - r.height - 8);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  });
  addEventListener("scroll", () => { if (anchor) hide(); }, { passive: true, capture: true });
}

// ---------- App flow ----------
function setLoading(on) { $("loading").hidden = !on; }
function banner(msg) { $("banner").hidden = !msg; $("banner").innerHTML = msg || ""; }

// Redraw a tab without the visible "blink" of a rebuild: logos that are already loaded are moved
// into the new markup instead of being downloaded and decoded again, and sideways-scrolled tables,
// the page scroll position and a focused search box are put back where they were.
function keepState(el, draw) {
  if (!el) return draw();
  const imgs = new Map();
  el.querySelectorAll("img").forEach((i) => { if (i.complete && i.naturalWidth) { const k = i.getAttribute("src"); (imgs.get(k) || imgs.set(k, []).get(k)).push(i); } });
  const scrolls = [...el.querySelectorAll(".table-wrap, .mu-pane")].map((n) => [n.scrollLeft, n.scrollTop]);
  const a = document.activeElement, focusId = el.contains(a) && a.id ? a.id : null;
  const sel = focusId && typeof a.selectionStart === "number" ? [a.selectionStart, a.selectionEnd] : null;
  const y = pageY();
  draw();
  el.querySelectorAll("img").forEach((i) => {
    const old = imgs.get(i.getAttribute("src"))?.shift();
    if (!old || old === i) return;
    for (const { name } of [...old.attributes]) if (!i.hasAttribute(name)) old.removeAttribute(name);
    for (const { name, value } of [...i.attributes]) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
    i.replaceWith(old);
  });
  el.querySelectorAll(".table-wrap, .mu-pane").forEach((n, i) => { if (scrolls[i]) [n.scrollLeft, n.scrollTop] = scrolls[i]; });
  if (focusId && $(focusId) && document.activeElement !== $(focusId)) {
    $(focusId).focus({ preventScroll: true });
    if (sel) try { $(focusId).setSelectionRange(...sel); } catch {}
  }
  if (Math.abs(pageY() - y) > 1) pageTo(y);
}

function render() {
  if (!state.week) return;
  if (!$("owner-btn").dataset.wired) { $("owner-btn").dataset.wired = "1"; $("owner-btn").addEventListener("click", openOwnerSignIn); $("notify-btn")?.addEventListener("click", openNotifications); $("chat-open")?.addEventListener("click", openChat); placeChatBtn();
    $("ft-alerts")?.addEventListener("click", openNotifications); $("ft-acct")?.addEventListener("click", openOwnerSignIn);
    document.querySelectorAll("[data-ftlg]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); if (a.dataset.ftlg !== String(state.leagueId || LEAGUES[0].id)) switchLeague(a.dataset.ftlg, ""); pageTo(0); })); DESK.addEventListener?.("change", placeChatBtn); }
  ensureOwner();
  updateOwnerLink();
  if (!state.live && !state.liveBoot && state.tab !== "live") { state.liveBoot = true; refreshLive().finally(() => { state.liveBoot = false; }); }
  updateEspnLink();
  applyPoMode();
  showView(state.tab);
  keepState($(`view-${state.tab}`), () => renderTab());
  refreshBracketModal();
}
function renderTab() {
  ({ roster: renderRoster, matchups: renderMatchups, live: renderLive, players: renderPlayers, usage: renderUsage, injuries: renderInjuries, managers: renderManagers, schedule: renderSchedule, playoffs: renderPlayoffs, whatif: renderWhatIf, season: renderSeason, history: renderHistory, trade: renderTradeAnalyzer, transactions: renderTransactions })[state.tab]();
}

// Fetch (or reuse) one week's data without touching the screen.
async function getWeek(week, force, fresh = false) {
  const base = state.base;
  if (!force && state.weekCache[week]?.nfl) return state.weekCache[week];
  const sp = base.scoringPeriodFor(week);
  const [raw, nfl] = await Promise.all([api(["mBoxscore", "mMatchupScore", "mRoster"], sp, state.season, fresh), loadNfl(sp)]);
  if (state.base !== base) throw new ApiError("stale", "League changed while loading.");
  const w = buildWeek(raw, week, nfl);
  w.nfl = nfl || {};
  state.weekCache[week] = w;
  return w;
}

async function loadWeek(week, force) {
  state.week = null;
  state.preDrawn = {};
  showView(null);
  setLoading(true);
  try {
    state.week = await getWeek(week, force);
    $("week-select").value = week;
    $("prev-week").disabled = week <= 1;
    $("next-week").disabled = week >= state.base.weeks;
    banner(state.demo ? `You're viewing a <strong>demo league</strong> with made-up data. <a href="${location.pathname}">Go to the real leagues</a>.` : "");
  } catch (e) {
    if (e.code === "stale") return;
    banner(esc(e.message));
  } finally {
    setLoading(false);
  }
  render();
  preloadNeighbors();
}

// Re-fetch the shown week behind the scenes and redraw in place (no spinner, no blank page).
async function refreshWeekQuietly() {
  const wk = state.week?.week, base = state.base;
  try {
    const w = await getWeek(wk, true);
    if (state.base !== base || state.week?.week !== wk) return;
    state.week = w;
    render();
  } catch { /* keep showing what we have; the next refresh will try again */ }
}

// Switch to another league: forget everything loaded for the previous one.
async function switchLeague(leagueId, season) {
  state.leagueId = leagueId;
  state.season = season;
  state.demo = false;
  store.set("ffb.league", leagueId || null);
  store.set("ffb.season", season || null);
  clearTimeout(state.liveTimer);
  Object.assign(state, {
    base: null, week: null, weekCache: {}, awardTally: null, activity: null, history: null,
    live: null, livePrev: {}, liveBumps: {}, openMatchup: null,
    values: null, usage: null, weather: null, ta: null, rostersLoading: false, playerCache: null, fa: null, rosterTeam: null,
  });
  state.players.team = state.txFilter.team = "ALL";
  state.historySel = "all";
  await loadLeague();
  setUrl();
}

function renderLeagueSelect() {
  const sel = $("league-select");
  const current = state.leagueId || LEAGUES[0].id;
  const known = LEAGUES.some((l) => l.id === current);
  // Phones: one word in the pill, like the logo ("Brown"); computers have room for "Brown League".
  const name = (l) => (DESK.matches ? l.label : l.label.replace(/\s*League\s*$/i, ""));
  sel.innerHTML = LEAGUES.map((l) => `<option value="${l.id}" ${l.id === current ? "selected" : ""}>${esc(name(l))}</option>`).join("")
    + (known ? "" : `<option value="${esc(current)}" selected>League ${esc(current)}</option>`);
  sel.hidden = state.demo;
  $("league-name").hidden = !state.demo; // the dropdown doubles as the title
  requestAnimationFrame(fitLeagueSelect);
}
// A dropdown is as wide as its longest option; size the pill to the league that's showing.
function fitLeagueSelect() {
  const sel = $("league-select");
  if (!sel || sel.hidden) return;
  const cs = getComputedStyle(sel), c = (fitLeagueSelect.ctx ||= document.createElement("canvas").getContext("2d"));
  c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const w = c.measureText(sel.options[sel.selectedIndex]?.text || "").width;
  sel.style.width = `${Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2 * parseFloat(cs.borderLeftWidth) + 4)}px`;
}
document.fonts?.ready.then(() => fitLeagueSelect());

let pendingWeek = parseInt(params.get("week")) || null;
let pendingWaivers = params.has("waivers") ? Number(params.get("waivers")) || 0 : null;
let pendingPlayer = /^\d{1,10}$/.test(params.get("player") || "") ? params.get("player") : null; // a news alert opens his news
// A notification about a play opens that game on Live games.
if (params.get("game")) { state.liveOpen = { [params.get("game")]: true }; state.liveSel = params.get("game"); }

async function loadLeague(week) {
  renderLeagueSelect();
  $("setup").hidden = true;
  setLoading(true);
  try {
    state.base = buildBase(await api(["mTeam", "mSettings", "mStatus", "mMatchupScore"]));
  } catch (e) {
    setLoading(false);
    showSetup(e.code === "no_league" ? "" : e.message);
    return;
  }
  setLoading(false);
  const b = state.base;
  renderHeader();
  // A ?week= link applies to the first load only.
  const wk = Math.min(Math.max(week || pendingWeek || b.current, 1), b.weeks);
  pendingWeek = null;
  await loadWeek(wk);
  if (pendingWaivers != null) { const at = pendingWaivers; pendingWaivers = null; openWaiverRun(at); }
  if (pendingPlayer) { const id = pendingPlayer; pendingPlayer = null; openPlayer(id, null, "news"); }
}

function renderHeader() {
  const b = state.base, wk = state.week?.week;
  $("league-name").textContent = b.name;
  const label = LEAGUES.find((l) => l.id === (state.leagueId || LEAGUES[0].id))?.label;
  $("league-meta").textContent = [!state.demo && label && b.name !== label ? b.name : "", `${b.season || ""} season`, `${Object.keys(b.teams).length} teams`].filter(Boolean).join(" · ");
  document.title = `${b.name} · Weekly Breakdown`;
  // Phones get short labels ("Wk 6 · now") so the week picker fits beside the league name.
  const short = matchMedia("(max-width: 640px)").matches;
  $("week-select").innerHTML = Array.from({ length: b.weeks }, (_, i) => i + 1)
    .map((w) => `<option value="${w}">${short
      ? `Wk ${w}${w > b.regWeeks ? " (PO)" : ""}${w === b.current && innerWidth > 360 ? " · now" : ""}`
      : `Week ${w}${w > b.regWeeks ? " (playoffs)" : ""}${w === b.current ? " · current" : ""}`}</option>`).join("");
  if (wk) $("week-select").value = wk;
  $("week-nav").hidden = false;
  $("tabs").hidden = false;
}

// Pull-to-refresh: re-fetch the league and the shown week behind the scenes, then redraw in place
// (no spinner over the page, no blank screen). Everything else reloads as its tab needs it.
async function refreshAll() {
  const wk = state.week?.week;
  if (!wk || !state.base) return loadLeague(wk);
  try {
    const base = buildBase(await api(["mTeam", "mSettings", "mStatus", "mMatchupScore"]));
    Object.assign(state, {
      base, weekCache: {}, awardTally: null, activity: null, history: null, values: null, usage: null,
      weather: null, fa: null, playerCache: null,
    });
    if (state.gameStatus) state.gameStatus.at = 0; // reload the NFL scores, clocks and possession too, but keep showing them meanwhile
    state.week = await getWeek(wk, true);
    renderHeader();
    if (!state.demo) banner(""); // clear any earlier "couldn't refresh" message
    render();
    if (state.tab === "live") await refreshLive();
  } catch {
    if (!state.demo) banner("Couldn't refresh. Check your connection and pull down to try again.");
  }
}

// Refresh button (computers): spins while refreshing. Hidden on touch screens, which pull to refresh.
function initRefreshButton() {
  const b = $("refresh");
  if (!b) return;
  b.addEventListener("click", async () => {
    if (b.classList.contains("busy")) return;
    b.classList.add("busy");
    try { await refreshAll(); } finally { b.classList.remove("busy"); }
  });
}

function initPullToRefresh() {
  if (!("ontouchstart" in window)) return;
  const ind = document.createElement("div");
  ind.className = "ptr";
  ind.setAttribute("aria-hidden", "true");
  ind.innerHTML = `<span class="ptr-icon">↻</span>`;
  document.body.appendChild(ind);
  const TRIGGER = 60, MAX = 90;
  let startY = null, startX = 0, dy = 0, pulling = false, busy = false;
  const place = (y, turn) => { ind.style.transform = `translate(-50%, ${y}px)`; ind.firstChild.style.transform = `rotate(${turn}deg)`; };
  const reset = () => { ind.classList.remove("show", "ready", "busy"); place(0, 0); pulling = false; startY = null; };
  document.addEventListener("touchstart", (e) => {
    startY = null;
    if (busy || pageY() > 0 || e.touches.length > 1 || document.body.classList.contains("modal-open")) return;
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (startY == null) return;
    const y = e.touches[0].clientY - startY, x = e.touches[0].clientX - startX;
    if (!pulling) {
      // Only a mostly-downward drag from the very top counts (sideways table swipes don't).
      if (y < -4 || Math.abs(x) > 12) { startY = null; return; }
      if (y < 10 || Math.abs(x) > y || pageY() > 0) return;
      pulling = true;
      ind.classList.add("show");
    }
    dy = Math.min(MAX, (y - 10) * 0.5);
    place(dy, dy * 4);
    ind.classList.toggle("ready", dy >= TRIGGER);
  }, { passive: true });
  document.addEventListener("touchend", async () => {
    if (!pulling) { startY = null; return; }
    if (dy < TRIGGER) return reset();
    busy = true;
    ind.classList.add("busy");
    place(56, 0);
    try { await refreshAll(); } finally { busy = false; reset(); }
  });
  document.addEventListener("touchcancel", () => { if (!busy) reset(); });
}

// Shown when a league fails to load. Only the leagues in LEAGUES can be viewed, so there's no form here.
function showSetup(error) {
  $("tabs").hidden = true;
  showView(null);
  $("setup").hidden = false;
  if (error) $("setup-msg").textContent = error;
  banner("");
}

function setUrl() {
  const q = new URLSearchParams();
  if (state.demo) q.set("demo", "");
  else if (state.leagueId) q.set("league", state.leagueId);
  if (state.season && !state.demo) q.set("season", state.season);
  if (state.week) q.set("week", state.week.week);
  history.replaceState(null, "", `${location.pathname}${q.toString() ? "?" + q.toString().replace("demo=", "demo") : ""}`);
}

// Leaving a tab (swiping or tapping to another one) puts it back the way it opens by default (views,
// filters, sorts), so it's fresh next time. Jumps from a popup or player card into another tab don't.
// The Trade Analyzer keeps a trade you're building.
function resetTab(tab) {
  if (tab === "roster") {
    state.erView = "matchup"; store.set("ffb.erview", "matchup"); state.erScroll = 0;
    // Back to your own team if the site knows it (owner sign-in or your ★ team); otherwise the team
    // you were looking at stays.
    if (ownerTeam() || store.get(`ffb.myteam.${state.leagueId || "default"}`)) { state.rosterTeam = null; store.set(`ffb.rosterteam.${state.leagueId || "default"}`, ""); }
    if (state.lineupEdit) state.lineupEdit.pick = null;
  } else if (tab === "players") {
    Object.assign(state.players, { mode: "avail", mine: false, watch: false, q: "", pos: "ALL", nfl: "ALL", team: "ALL", sort: { key: "proj", dir: -1 } });
  } else if (tab === "usage") {
    Object.assign(state.players, { utTeam: "", utMode: "snap" });
  } else if (tab === "matchups") {
    state.openMatchup = null; // back to your own game
  } else if (tab === "live") {
    state.liveFilter = { show: "rostered" };
  } else if (tab === "injuries") {
    state.injF = null;
  } else if (tab === "transactions") {
    state.txFilter = { team: "ALL", kind: "all" };
  } else if (tab === "managers") {
    state.managers.sort = { key: "score", dir: -1 };
  } else if (tab === "season") {
    state.standings.sort = { key: "rank", dir: 1 }; state.seasonSort = { key: "finish", dir: 1 };
  } else if (tab === "history") {
    state.historySel = "all"; state.historySort = { key: "titles", dir: -1 };
  }
}

// Show a tab. `from` ("left"/"right") slides the new tab in after a swipe. "league" opens Standings.
function switchTab(tab, from, leaving = false) {
  tab = homeOf(tab);
  if (leaving && state.tab && groupOf(state.tab) !== groupOf(tab)) {
    for (const t of ["roster", "matchups", "live", "players", "usage", "injuries", "trade", "transactions", "managers", "schedule", "playoffs", "whatif", "season", "history"]) if (groupOf(t) === groupOf(state.tab)) resetTab(t);
    if (tab === "matchups") state.openMatchup = null; // always arrive on your own game
  }
  state.tab = tab;
  store.set("ffb.tab", tab);
  render();
  preloadNeighbors();
  if (from === "peek") { pageTo(0); return; } // already slid in by the swipe
  if (from) {
    const v = $(`view-${tab}`);
    v.classList.remove("slide-left", "slide-right");
    void v.offsetWidth; // restart the animation
    v.classList.add(from === "left" ? "slide-left" : "slide-right");
    pageTo(0);
  }
}

// Phones: the five main tabs don't swipe. On Matchup a swipe flips through the games, and on League
// through its sub-tabs (both looping), with the next one already drawn and sliding in beside the page.
// A swipe that starts on a sideways-scrolling table only counts from the end it's resting at.
// Draw a tab into its (hidden) section without switching to it, so it can slide in from the side.
function renderInto(tab) {
  const prev = state.tab;
  state.tab = tab;
  try { renderTab(); } catch { /* it'll draw properly when opened */ } finally { state.tab = prev; }
  (state.preDrawn ||= {})[tab] = Date.now();
}
// The tabs either side of this one, drawn ahead of time once the page settles.
function preloadNeighbors() {
  if (!("ontouchstart" in window) || !state.week) return;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  idle(() => {
    const subs = LEAGUE_SUBS.map(([k]) => k), si = subs.indexOf(state.tab);
    const near = si >= 0 ? [subs[(si + 1) % subs.length], subs[(si - 1 + subs.length) % subs.length]] : [];
    for (const t of near) if (t && t !== state.tab && Date.now() - (state.preDrawn?.[t] || 0) > 20e3) renderInto(t);
  });
}
function neighborTab(dir) {
  const groups = [...document.querySelectorAll("#tabs button[data-tab]")].map((b) => b.dataset.tab);
  const i = groups.indexOf(groupOf(state.tab));
  return i < 0 ? null : homeOf(groups[(i + dir + groups.length) % groups.length]);
}
function initSwipeTabs() {
  if (!("ontouchstart" in window)) return;
  let sx = 0, sy = 0, t0 = 0, armed = false;
  let scroller = null;
  const sideScroller = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return el;
    }
    return null;
  };
  const W = () => innerWidth;
  const view = () => $(`view-${state.tab}`);
  // The neighboring tab, shown beside the page while dragging.
  let peek = null;
  const subNeighbor = (dir) => { const subs = LEAGUE_SUBS.map(([k]) => k), i = Math.max(0, subs.indexOf(state.tab)); return subs[(i + dir + subs.length) % subs.length]; };
  const showPeek = (dir, pick = neighborTab) => {
    const tab = pick(dir);
    if (!tab) return null;
    if (peek?.tab === tab && peek.dir === dir) return peek;
    hidePeek();
    if (Date.now() - (state.preDrawn?.[tab] || 0) > 20e3) renderInto(tab);
    const el = $(`view-${tab}`), cur = view().getBoundingClientRect();
    const top = Math.max(cur.top, document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0);
    el.hidden = false;
    el.classList.add("peek");
    Object.assign(el.style, { position: "fixed", top: `${top}px`, left: `${cur.left}px`, width: `${cur.width}px`, height: `${innerHeight - top}px`, overflow: "hidden", zIndex: 1, transition: "none" });
    peek = { tab, el, dir };
    return peek;
  };
  const hidePeek = () => {
    if (!peek) return;
    const { el, tab } = peek;
    el.classList.remove("peek");
    el.removeAttribute("style");
    if (tab !== state.tab) el.hidden = true;
    peek = null;
  };
  const place = (dx, pick) => {
    const v = view(), dir = dx < 0 ? 1 : -1, p = showPeek(dir, pick);
    v.style.transition = "none";
    v.style.transform = `translateX(${dx}px)`;
    if (p) p.el.style.transform = `translateX(${dx + dir * W()}px)`;
  };
  const settle = (go, dx, leaving = false) => {
    const v = view(), dir = dx < 0 ? 1 : -1, p = peek;
    const ease = "transform .2s ease-out";
    v.style.transition = ease;
    v.style.transform = go ? `translateX(${-dir * W()}px)` : "translateX(0)";
    if (p) { p.el.style.transition = ease; p.el.style.transform = go ? "translateX(0)" : `translateX(${dir * W()}px)`; }
    setTimeout(() => {
      v.style.transition = v.style.transform = "";
      const tab = p?.tab;
      hidePeek();
      if (go && tab) switchTab(tab, "peek", leaving);
    }, 200);
  };
  // Matchup: the next game slides in beside the open one.
  let mp = null;
  const muPeekHide = () => { if (mp) { mp.el.remove(); mp = null; } };
  const muPeekShow = (dir) => {
    const id = muNeighbor(dir);
    if (mp?.id === id && mp.dir === dir) return mp;
    muPeekHide();
    const body = $("mu-body");
    if (!body) return null;
    body.parentElement.style.position = "relative";
    const el = document.createElement("div");
    el.className = "mu-detail mu-peek";
    el.innerHTML = muCached(id);
    Object.assign(el.style, { position: "absolute", top: `${body.offsetTop}px`, left: `${body.offsetLeft}px`, width: `${body.offsetWidth}px`, pointerEvents: "none", transition: "none" });
    body.parentElement.appendChild(el);
    fitNames(el);
    mp = { id, el, dir };
    return mp;
  };
  const muGap = () => ($("mu-body")?.offsetWidth || W()) + 12;
  const placeMu = (dx) => {
    const body = $("mu-body"), dir = dx < 0 ? 1 : -1, p = muPeekShow(dir);
    body.style.transition = "none";
    body.style.transform = `translateX(${dx}px)`;
    if (p) p.el.style.transform = `translateX(${dx + dir * muGap()}px)`;
  };
  const settleMu = (go, dx) => {
    const body = $("mu-body"), dir = dx < 0 ? 1 : -1, p = mp, ease = "transform .2s ease-out";
    body.style.transition = ease;
    body.style.transform = go ? `translateX(${-dir * muGap()}px)` : "translateX(0)";
    if (p) { p.el.style.transition = ease; p.el.style.transform = go ? "translateX(0)" : `translateX(${dir * muGap()}px)`; }
    setTimeout(() => {
      const id = p?.id;
      muPeekHide();
      body.style.transition = body.style.transform = "";
      if (go && id != null) pickMatchup(id, 0);
    }, 200);
  };
  document.addEventListener("touchstart", (e) => {
    armed = false; scroller = null;
    if (e.touches.length !== 1 || !state.week || document.body.classList.contains("modal-open")) return;
    if (e.target.closest(".fx-alert, input, textarea, select, .topbar, .subnav, .pl-nav")) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now();
    // Matchups (phones): anywhere on the open matchup or the scoreboard.
    if (state.tab === "matchups" && !MU_SPLIT.matches && e.target.closest("#mu-body")) { armed = true; return; }
    const sc = sideScroller(e.target);
    if (sc) {
      // A sideways-scrolling table: only from an end it was already resting at.
      sc.startAtLeft = sc.scrollLeft <= 1;
      sc.startAtRight = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 1;
      if (!sc.startAtLeft && !sc.startAtRight) return;
      scroller = sc;
    }
    // League (phones): its sub-tabs, the same way as the games on Matchup.
    if (groupOf(state.tab) === "league" && !MU_SPLIT.matches) armed = true;
    // Anywhere else, a swipe does nothing: the five main tabs don't swipe.
  }, { passive: true });
  let dragging = false;
  document.addEventListener("touchmove", (e) => {
    if (!armed) return;
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (!dragging) {
      if (scroller && !(dx > 0 ? scroller.startAtLeft : scroller.startAtRight)) { armed = false; return; }
      if (Math.abs(dx) < (scroller ? 40 : 10) || Math.abs(dx) < Math.abs(dy) * 1.6) { if (Math.abs(dy) > 14) armed = false; return; }
      dragging = true;
    }
    // The next game (or League sub-tab) slides in beside this one.
    if (groupOf(state.tab) === "league") place(dx, subNeighbor); else placeMu(dx);
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!armed) return;
    armed = false;
    const t = e.changedTouches[0], dx = t.clientX - sx;
    const wasDragging = dragging;
    dragging = false;
    if (!wasDragging) return;
    const go = Math.abs(dx) > W() * 0.2 || (Math.abs(dx) > 40 && Date.now() - t0 < 300);
    if (groupOf(state.tab) === "league") settle(go, dx, false);
    else settleMu(go, dx);
  }, { passive: true });
  document.addEventListener("touchcancel", () => {
    if (dragging) { dragging = false; if (mp) settleMu(false, 0); else settle(false, 0); }
    armed = false;
  });
}

// Keyboard (computers): 1–9 switch tabs (in the order across the top), / jumps to the player search.
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]") || !state.week) return;
  const tabs = [...document.querySelectorAll("#tabs button[data-tab]")].filter((b) => b.offsetParent).map((b) => b.dataset.tab);
  if (/^[1-9]$/.test(e.key) && tabs[+e.key - 1]) { switchTab(tabs[+e.key - 1], null, true); e.preventDefault(); }
  else if (e.key === "/") { e.preventDefault(); if (state.tab !== "players") switchTab("players", null, true); setTimeout(() => $("pl-q")?.focus(), 50); }
});
function bindUi() {
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (b) switchTab(b.dataset.tab, null, true);
  });
  $("league-nav").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sub]");
    if (b && b.dataset.sub !== state.tab) switchTab(b.dataset.sub);
  });
  const go = async (w) => { state.openMatchup = null; await loadWeek(w); setUrl(); };
  $("week-select").addEventListener("change", (e) => go(+e.target.value));
  $("prev-week").addEventListener("click", () => state.week && go(state.week.week - 1));
  $("next-week").addEventListener("click", () => state.week && go(state.week.week + 1));
  $("retry").addEventListener("click", () => loadLeague());
  $("league-select").addEventListener("change", (e) => switchLeague(e.target.value, ""));
  // Keep final / live / on-field markers current while games are being played.
  setInterval(() => {
    if (document.visibilityState === "visible" && (state.tab === "matchups" || state.tab === "roster") && state.gameStatus?.anyLive) ensureGameStatus();
  }, 30000);
  // Catch up on live games when the page comes back into view.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !state.liveStale) return;
    if (state.tab === "live") keepState($("view-live"), renderLive);
    else if (state.live?.games?.some((g) => g.state === "in")) { state.liveStale = false; refreshLive(); }
  });
  // Keep live weeks fresh: every 20 seconds while NFL games are on (the Matchup and Roster scores), otherwise every 2 minutes.
  let lastWeekRefresh = Date.now(); // the week was just loaded
  setInterval(() => {
    const st = state.week?.status;
    if (document.visibilityState !== "visible" || (st !== "live" && st !== "upcoming") || state.demo) return;
    const fast = state.gameStatus?.anyLive && state.gameStatus.sp === state.week.sp && (state.tab === "matchups" || state.tab === "roster");
    // Live: every 20 seconds while games are on (2 minutes otherwise). Before kickoff: every 15 minutes, so
    // ESPN's updated projections (injury news, inactives) come through on a page left open.
    if (Date.now() - lastWeekRefresh < (st === "upcoming" ? 15 * 60e3 : fast ? 20000 : 120000)) return;
    lastWeekRefresh = Date.now();
    refreshWeekQuietly();
  }, 5000);
}

// ---------- Picking up new versions ----------
// Home-screen web apps (especially on iPhone) resume the old page instead of reloading it,
// so they never see a new upload. When the app comes back after a while in the background,
// ask the server whether app.js changed and reload if it did.
async function siteVersion() {
  try {
    const res = await fetch(`app.js`, { method: "HEAD", cache: "no-store" });
    return res.headers.get("etag") || res.headers.get("last-modified") || null;
  } catch {
    return null;
  }
}
function watchForUpdates() {
  let version = null, hiddenAt = 0;
  siteVersion().then((v) => { version = v; });
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
    if (state.reloadPending) return freshReload();
    if (!version) return;
    const now = await siteVersion();
    if (!now || now === version) return;
    if (Date.now() - hiddenAt >= 30000) freshReload(); // back after a while: just switch
    else showUpdateBar();
  });
  // While the app stays open, look for a new version every few minutes.
  setInterval(async () => {
    if (document.visibilityState !== "visible" || !version) return;
    const now = await siteVersion();
    if (now && now !== version) showUpdateBar();
  }, 5 * 60e3);
}
// A bar at the bottom: "A new version is ready · Reload".
function showUpdateBar() {
  if ($("upd-bar")) return;
  const bar = document.createElement("div");
  bar.id = "upd-bar";
  bar.className = "upd-bar";
  bar.innerHTML = `<span>A new version of the site is ready.</span><button type="button">Reload</button>`;
  bar.querySelector("button").addEventListener("click", freshReload);
  document.body.append(bar);
}
// Reload onto the newest version: the offline copy is refreshed first so the reload doesn't
// come back up on the old one.
async function freshReload() {
  const sw = navigator.serviceWorker?.controller;
  if (sw) {
    await new Promise((done) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = done;
      sw.postMessage({ type: "refresh" }, [ch.port2]);
      setTimeout(done, 5000);
    });
  }
  location.reload();
}

// ---------- Offline support ----------
// sw.js keeps a copy of the site and the last data loaded. It tells the page when it had to fall
// back to saved data (no signal) and when a newer version of the site has been published.
function initOffline() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js").catch(() => {});
  const opened = Date.now();
  navigator.serviceWorker.addEventListener("message", (e) => {
    const m = e.data || {};
    if (m.type === "open" && m.url) { location.href = m.url; return; }
    if (m.type === "offline") showOffline(m.at);
    else if (m.type === "online") showOffline(null);
    else if (m.type === "updated") {
      // Just opened: switch to the new version right away. Otherwise wait until the app is reopened.
      if (Date.now() - opened < 10000 && document.visibilityState === "visible") freshReload();
      else { state.reloadPending = true; showUpdateBar(); }
    }
  });
  addEventListener("online", () => showOffline(null));
}
function showOffline(at) {
  let n = $("offline-note");
  if (at === null) { if (n) n.hidden = true; return; }
  if (!n) {
    n = document.createElement("div");
    n.id = "offline-note";
    n.className = "offline-note";
    n.setAttribute("role", "status");
    $("banner").before(n);
  }
  const when = at ? new Date(at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" }) : "earlier";
  n.innerHTML = `<strong>No connection</strong> · showing data saved ${esc(when)}. It updates when you're back online.`;
  n.hidden = false;
}

// ---------- ESPN sign-in check ----------
// The ESPN cookies in Netlify (ESPN_S2 / SWID) expire every so often. When ESPN clearly says they
// no longer work, show how to replace them. Can be dismissed for a few days.
async function checkEspnSignIn() {
  if (state.demo) return;
  const dismissed = Number(store.get("ffb.authDismissed") || 0);
  if (Date.now() - dismissed < 3 * 864e5) return;
  let d;
  try { d = await (await fetch("/api/auth")).json(); } catch { return; }
  if (d.status !== "expired" && d.status !== "bad_swid") return;
  const n = document.createElement("div");
  n.className = "banner auth-note";
  n.innerHTML = `<strong>The site's ESPN sign-in has ${d.status === "expired" ? "expired" : "a problem"}.</strong>
    Private leagues and past seasons may not load until it's refreshed.
    <details><summary>How to fix it (about 2 minutes)</summary><ol>
      <li>On a computer, sign in at <a href="https://fantasy.espn.com/football/" target="_blank" rel="noopener">fantasy.espn.com</a>.</li>
      <li>Open the browser's developer tools (F12) › Application › Cookies › espn.com, and copy the values of <code>espn_s2</code> and <code>SWID</code>.</li>
      <li>In Netlify: Site configuration › Environment variables. Paste them into <code>ESPN_S2</code> and <code>SWID</code>.</li>
      <li>Deploys › Trigger deploy › Deploy site, so the new values take effect.</li>
    </ol></details>
    <button type="button" class="link-btn auth-dismiss">Hide for now</button>`;
  $("banner").before(n);
  n.querySelector(".auth-dismiss").addEventListener("click", () => { store.set("ffb.authDismissed", String(Date.now())); n.remove(); });
}

initTooltip();
initPlayerModal();
initOffline();
initPullToRefresh();
initSwipeTabs();
initRefreshButton();
watchForUpdates();
bindUi();
// The demo's sample data (demo.js) is only downloaded when the demo is opened.
(state.demo ? new Promise((done) => { const sc = document.createElement("script"); sc.src = "demo.js"; sc.onload = sc.onerror = done; document.head.appendChild(sc); }) : Promise.resolve())
  .then(() => loadLeague())
  .then(checkEspnSignIn);
