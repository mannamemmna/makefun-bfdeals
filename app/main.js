// TrueDrop — app wiring. Reads the baked ledger, keeps filter state in one
// object, and repaints the grid plus the facet counts from it. No network,
// no timers beyond the render microtask.
import { DEALS, META } from "./deals.js";
import {
  activeFilterCount,
  crossStore,
  decorate,
  facets,
  makeState,
  select,
  SORTS,
  VERDICT_LABEL,
} from "./filters.js";
import { renderGrid } from "./cards.js";
import { median, money, pctOff, plural, stamp } from "./format.js";

const ROWS = decorate(DEALS);
const CROSS = crossStore(ROWS);
const STATE = makeState();
const MIN_CUTS = [0, 10, 20, 30, 50];

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const emptyBox = $("empty");
const countLine = $("count");
const resetBtn = $("reset");

function chip(label, count, pressed, disabled) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip" + (pressed ? " is-on" : "");
  b.setAttribute("aria-pressed", pressed ? "true" : "false");
  const txt = document.createElement("span");
  txt.className = "chip-label";
  txt.textContent = label;
  const n = document.createElement("span");
  n.className = "chip-n";
  n.textContent = String(count);
  b.append(txt, n);
  if (disabled) {
    b.disabled = true;
    b.title = "No deal matches this right now";
  }
  return b;
}

function paintFacet(host, entries, set, labelFn) {
  const frag = document.createDocumentFragment();
  for (const entry of entries) {
    const pressed = set.has(entry.name);
    const b = chip(labelFn ? labelFn(entry.name) : entry.name, entry.n, pressed, !entry.n && !pressed);
    b.dataset.value = entry.name;
    b.addEventListener("click", () => {
      if (set.has(entry.name)) set.delete(entry.name);
      else set.add(entry.name);
      paint();
    });
    frag.appendChild(b);
  }
  host.replaceChildren(frag);
}

function paintMinCut() {
  const host = $("mincut");
  const frag = document.createDocumentFragment();
  for (const v of MIN_CUTS) {
    const label = v === 0 ? "Any cut" : `${v}%+`;
    const b = chip(label, ROWS.filter((r) => r.pct >= v).length, STATE.minPct === v, false);
    b.addEventListener("click", () => {
      STATE.minPct = v;
      paint();
    });
    frag.appendChild(b);
  }
  host.replaceChildren(frag);
}

function paintStats() {
  const stores = new Set(ROWS.map((r) => r.store));
  const cats = new Set(ROWS.map((r) => r.category));
  const lows = ROWS.filter((r) => r.verdict === "new-low");
  const deepest = ROWS.reduce((a, b) => (b.pct > a.pct ? b : a));
  $("herocount").textContent = String(ROWS.length);

  // One killer line under the count: the deepest cut on the ledger, spelled
  // with the two prices the store page printed.
  const k = document.createDocumentFragment();
  const lead = document.createElement("span");
  lead.textContent = "Deepest cut today: ";
  const name = document.createElement("b");
  name.textContent = deepest.title;
  const tail = document.createElement("span");
  tail.textContent = " — ";
  const pct = document.createElement("span");
  pct.className = "kd";
  pct.textContent = `-${deepest.pct}%`;
  const pair = document.createElement("span");
  pair.textContent = `, ${money(deepest.was)} → ${money(deepest.sale)} at ${deepest.store} (read ${stamp(deepest.checkedAt)}). `;
  const more = document.createElement("span");
  more.textContent = `${lows.length} rows beat a price the store itself publishes as its recent floor.`;
  k.append(lead, name, tail, pct, pair, more);
  $("killer").replaceChildren(k);

  const items = [
    ["Stores", `${stores.size}`],
    ["Categories", `${cats.size}`],
    ["Median cut", `${median(ROWS.map((r) => r.pct))}%`],
    ["New lows", `${lows.length}`],
    ["Checked", `${stamp(ROWS.reduce((a, b) => (a.when < b.when ? a : b)).checkedAt)} – ${stamp(ROWS.reduce((a, b) => (a.when > b.when ? a : b)).checkedAt)}`],
  ];
  const frag = document.createDocumentFragment();
  for (const [kk, v] of items) {
    const div = document.createElement("div");
    div.className = "stat";
    const dt = document.createElement("dt");
    dt.className = "stat-k";
    dt.textContent = kk;
    const dd = document.createElement("dd");
    dd.className = "stat-v";
    dd.style.margin = "0";
    dd.textContent = v;
    div.append(dt, dd);
    frag.appendChild(div);
  }
  $("stats").replaceChildren(frag);
}

function paintMethod() {
  const list = $("sources");
  const frag = document.createDocumentFragment();
  for (const s of META.sources) {
    const li = document.createElement("li");
    li.textContent = s;
    frag.appendChild(li);
  }
  list.replaceChildren(frag);
  $("rule").textContent = META.verdictRule;
  $("eventday").textContent = META.eventDay;
  $("genstamp").textContent = `Ledger generated ${stamp(META.generatedUtc)}.`;
  $("window").textContent = `${stamp(ROWS.reduce((a, b) => (a.when < b.when ? a : b)).checkedAt)} to ${stamp(ROWS.reduce((a, b) => (a.when > b.when ? a : b)).checkedAt)}`;
}

function paintResults(shown) {
  const active = activeFilterCount(STATE);
  countLine.textContent = active
    ? `${plural(shown, "deal", "deals")} shown of ${ROWS.length} - ${plural(active, "filter", "filters")} active`
    : `${plural(shown, "deal", "deals")} shown, sorted by ${SORTS.find((s) => s.id === STATE.sort)?.label.toLowerCase() ?? "deepest cut"}`;
  countLine.setAttribute("aria-live", "polite");
  emptyBox.hidden = shown > 0;
  grid.hidden = shown === 0;
  resetBtn.disabled = active === 0;
}

function paint() {
  const shownRows = select(ROWS, STATE);
  const n = renderGrid(grid, shownRows, CROSS);
  const f = facets(ROWS, STATE);
  paintFacet($("facet-cat"), f.cat, STATE.cats);
  paintFacet($("facet-store"), f.store, STATE.stores);
  paintFacet($("facet-verdict"), f.verdict, STATE.verdicts, (v) => VERDICT_LABEL[v] || v);
  paintMinCut();
  paintResults(n);
}

function wireControls() {
  const q = $("q");
  q.placeholder = `Search ${ROWS.length} deals - try "deck", "OLED", "purifier", "Steam"`;
  q.addEventListener("input", () => {
    STATE.q = q.value;
    paint();
  });

  const sort = $("sort");
  for (const s of SORTS) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.label;
    sort.appendChild(opt);
  }
  sort.value = STATE.sort;
  sort.addEventListener("change", () => {
    STATE.sort = sort.value;
    paint();
  });

  resetBtn.addEventListener("click", () => {
    STATE.q = "";
    STATE.cats.clear();
    STATE.stores.clear();
    STATE.verdicts.clear();
    STATE.minPct = 0;
    STATE.sort = "pct";
    q.value = "";
    sort.value = "pct";
    paint();
    q.focus();
  });

  // "/" jumps to search, Escape empties it - the two shortcuts that matter on a
  // list this size, and nothing that steals a key from the browser.
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== q) {
      e.preventDefault();
      q.focus();
      q.select();
    } else if (e.key === "Escape" && document.activeElement === q && q.value) {
      q.value = "";
      STATE.q = "";
      paint();
    }
  });
}

paintStats();
paintMethod();
wireControls();
paint();
