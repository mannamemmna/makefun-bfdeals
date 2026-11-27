// Filtering, sorting and facet counting. Pure functions over the baked DEALS
// array; the DOM layer in main.js only ever calls into here.
import { pctOff, dollarsOff } from "./format.js";

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong",
  routine: "Routine",
};

export const VERDICT_ORDER = ["new-low", "strong", "routine"];

export const SORTS = [
  { id: "pct", label: "Deepest cut" },
  { id: "dollars", label: "Biggest saving in dollars" },
  { id: "cheap", label: "Lowest sale price" },
  { id: "fresh", label: "Most recently checked" },
  { id: "az", label: "Product A-Z" },
];

// One enriched row per deal: derived numbers ride along so nothing recomputes
// them twice and no card can print a percentage that disagrees with its prices.
export function decorate(deals) {
  return deals.map((d) => ({
    ...d,
    pct: pctOff(d.sale, d.was),
    saved: dollarsOff(d.sale, d.was),
    when: Date.parse(d.checkedAt) || 0,
  }));
}

// Titles that appear at more than one store are the only place a real
// cross-shop comparison is possible, so find them by exact title match.
export function crossStore(rows) {
  const map = new Map();
  for (const r of rows) {
    const k = r.title.toLowerCase().replace(/\s+/g, " ").trim();
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  }
  const out = new Map();
  for (const [k, group] of map) {
    if (group.length < 2) continue;
    const stores = new Set(group.map((g) => g.store));
    if (stores.size < 2) continue;
    for (const r of group) {
      const others = group.filter((g) => g.store !== r.store).sort((a, b) => a.sale - b.sale);
      if (others.length) out.set(r.id, others);
    }
  }
  return out;
}

export function matchesQuery(row, q) {
  if (!q) return true;
  const needle = q.toLowerCase().replace(/\s+/g, " ").trim();
  if (!needle) return true;
  const hay = `${row.title} ${row.store} ${row.category} ${row.verdict} ${row.evidence}`
    .toLowerCase();
  return needle.split(" ").every((word) => hay.includes(word));
}

export function makeState() {
  return {
    q: "",
    cats: new Set(),
    stores: new Set(),
    verdicts: new Set(),
    minPct: 0,
    sort: "pct",
  };
}

// A row passes the state, optionally ignoring one facet so facet counts can ask
// "how many results would this chip add?"
export function passes(row, state, ignore) {
  if (ignore !== "q" && !matchesQuery(row, state.q)) return false;
  if (ignore !== "cat" && state.cats.size && !state.cats.has(row.category)) return false;
  if (ignore !== "store" && state.stores.size && !state.stores.has(row.store)) return false;
  if (ignore !== "verdict" && state.verdicts.size && !state.verdicts.has(row.verdict)) return false;
  if (ignore !== "minPct" && row.pct < state.minPct) return false;
  return true;
}

export function select(rows, state) {
  const hit = rows.filter((r) => passes(r, state));
  return sortRows(hit, state.sort);
}

export function sortRows(rows, sortId) {
  const out = [...rows];
  switch (sortId) {
    case "dollars":
      out.sort((a, b) => b.saved - a.saved || b.pct - a.pct);
      break;
    case "cheap":
      out.sort((a, b) => a.sale - b.sale || b.pct - a.pct);
      break;
    case "fresh":
      out.sort((a, b) => b.when - a.when || b.pct - a.pct);
      break;
    case "az":
      out.sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      out.sort((a, b) => b.pct - a.pct || b.saved - a.saved);
  }
  return out;
}

function tally(rows, key) {
  const m = new Map();
  for (const r of rows) m.set(r[key], (m.get(r[key]) || 0) + 1);
  return m;
}

// Facet options with live counts. Counts are computed against the state with
// that facet ignored, so a chip shows what selecting it would yield rather than
// a static total. Zero-count chips stay visible but disabled: no filter should
// ever look like it is broken.
export function facets(rows, state) {
  const catRows = rows.filter((r) => passes(r, state, "cat"));
  const storeRows = rows.filter((r) => passes(r, state, "store"));
  const verdictRows = rows.filter((r) => passes(r, state, "verdict"));

  const cats = tally(catRows, "category");
  const stores = tally(storeRows, "store");
  const verdicts = tally(verdictRows, "verdict");

  return {
    cat: [...cats.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, n]) => ({ name, n })),
    store: [...stores.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, n]) => ({ name, n })),
    verdict: VERDICT_ORDER.filter((v) => verdicts.has(v)).map((v) => ({
      name: v,
      n: verdicts.get(v),
    })),
  };
}

export function activeFilterCount(state) {
  return (
    (state.q ? 1 : 0) +
    state.cats.size +
    state.stores.size +
    state.verdicts.size +
    (state.minPct ? 1 : 0)
  );
}
