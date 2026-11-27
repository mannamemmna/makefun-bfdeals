// Small formatters shared by the card renderer and the stats strip.
// Everything here is pure: same input, same string, no DOM, no clock reads.

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export function money(v) {
  return usd.format(v);
}

// Discount depth, computed from the two printed prices so the badge can never
// disagree with them. Rounded down, because a store saying "-25%" on a 24.99%
// cut is marketing, not arithmetic.
export function pctOff(sale, was) {
  if (!(was > 0) || !(sale >= 0) || sale >= was) return 0;
  return Math.floor((1 - sale / was) * 100);
}

export function dollarsOff(sale, was) {
  return Math.max(0, Math.round((was - sale) * 100) / 100);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// checkedAt is a UTC ISO stamp taken at the moment the page was read. Rendered
// in UTC on purpose: the ledger compares prices across stores, and a local
// timezone would make two rows look out of order.
export function stamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "date unavailable";
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

export function stampShort(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${hh}:${mm} UTC`;
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

export function median(values) {
  const s = [...values].sort((a, b) => a - b);
  if (!s.length) return 0;
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}
