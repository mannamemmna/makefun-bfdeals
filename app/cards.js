// Card renderer. Builds real elements (no innerHTML with data in it) so a
// product title or an evidence line can never be parsed as markup.
import { money, pctOff, stamp, stampShort } from "./format.js";
import { VERDICT_LABEL } from "./filters.js";

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

function verdictPill(verdict) {
  const pill = el("span", `pill pill-${verdict}`, VERDICT_LABEL[verdict] || verdict);
  pill.setAttribute("data-verdict", verdict);
  return pill;
}

// The dollar line: sale price dominant, struck-through reference beside it, and
// the absolute saving spelled out because a percentage on a $49 item and a
// percentage on a $3,399 fridge are not the same decision.
function priceBlock(row) {
  const wrap = el("p", "prices");
  wrap.appendChild(el("span", "sale", money(row.sale)));
  wrap.appendChild(el("s", "was", money(row.was)));
  wrap.appendChild(el("span", "saved", `${money(row.saved)} off`));
  return wrap;
}

function crossShop(row, cross) {
  const others = cross.get(row.id);
  if (!others || !others.length) return null;
  const best = others[0];
  const line = el("p", "crossshop");
  const cheaper = best.sale < row.sale;
  line.appendChild(el("span", "cross-tag", cheaper ? "Cheaper elsewhere" : "Pricier elsewhere"));
  const names = others.map((o) => `${o.store} ${money(o.sale)}`).join(", ");
  line.appendChild(
    el("span", null, `${row.title} also on the ledger: ${names}. `)
  );
  line.appendChild(
    el(
      "span",
      "cross-note",
      cheaper
        ? `Buying here costs ${money(row.sale - best.sale)} more than the cheapest listing.`
        : "This is the lowest listing of the two."
    )
  );
  return line;
}

// One deal card. The evidence and provenance live in a <details> so the grid
// stays scannable while the proof is one keystroke away and works without JS.
export function card(row, cross) {
  const art = el("article", "card");
  art.dataset.id = row.id;
  art.dataset.verdict = row.verdict;
  art.dataset.store = row.store;
  art.dataset.category = row.category;

  const top = el("div", "card-top");
  top.appendChild(el("span", "store", row.store));
  top.appendChild(el("span", "cat", row.category));
  top.appendChild(el("span", "pct", `-${pctOff(row.sale, row.was)}%`));
  art.appendChild(top);

  art.appendChild(el("h3", "title", row.title));
  art.appendChild(priceBlock(row));

  const vd = el("p", "verdict");
  vd.appendChild(verdictPill(row.verdict));
  vd.appendChild(el("span", "verdict-word", VERDICT_LABEL[row.verdict] === "New low" ? "beats the store's own recent floor" : row.verdict === "strong" ? "deep cut, reference visible on the page" : "shallow, repeated, or measured against a seller-set price"));
  art.appendChild(vd);

  const xs = crossShop(row, cross);
  if (xs) art.appendChild(xs);

  const det = el("details", "ev");
  const sum = el("summary", null, "Why it is rated this way");
  det.appendChild(sum);
  const body = el("div", "ev-body");
  body.appendChild(el("p", "evidence", row.evidence));
  const prov = el("dl", "prov");

  const dt1 = el("dt", null, "Price read on");
  const dd1 = el("dd", null, row.source);
  prov.appendChild(dt1);
  prov.appendChild(dd1);

  const dt2 = el("dt", null, "Checked");
  const dd2 = el("dd", null);
  const time = el("time", null, stamp(row.checkedAt));
  time.setAttribute("datetime", row.checkedAt);
  dd2.appendChild(time);
  prov.appendChild(dt2);
  prov.appendChild(dd2);

  const dt3 = el("dt", null, "Currency");
  prov.appendChild(dt3);
  prov.appendChild(el("dd", null, "USD, as shown on the store's US storefront"));

  body.appendChild(prov);
  det.appendChild(body);
  art.appendChild(det);

  const foot = el("p", "card-foot");
  foot.appendChild(el("time", "when", stampShort(row.checkedAt)));
  const a = el("a", "out", "Open at store");
  a.href = row.url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.appendChild(el("span", "arrow", " \u2197"));
  a.setAttribute("aria-label", `Open ${row.title} at ${row.store} (external site)`);
  foot.appendChild(a);
  art.appendChild(foot);

  return art;
}

export function renderGrid(target, rows, cross) {
  const frag = document.createDocumentFragment();
  for (const row of rows) frag.appendChild(card(row, cross));
  target.replaceChildren(frag);
  return rows.length;
}
