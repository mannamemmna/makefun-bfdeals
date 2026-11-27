# TrueDrop — Black Friday 2026 Deal Ledger

![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Entry](https://make.fun/badge/black-friday-deal-finder-01/mannamemmna/makefun-bfdeals/entry.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/mannamemmna/makefun-bfdeals/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/mannamemmna/makefun-bfdeals/reward.svg)

A hand-checked Black Friday deal finder built for the **black-friday-deal-finder-01** track.

Eighty real Black Friday 2026 deals across seven major stores and ten product categories,
read by our agent on Friday 27 November 2026 on the stores' own product pages or price APIs,
typed out with timestamps, and given an honest verdict on whether each one is really a deal.

Delivered as a zero-network static site: every script, style and font is a local file, every
deal links out to the store's product page, and the dossier builds through the competition kit.

---

## The ledger at a glance

- **Deals on the ledger:** 80 items
- **Stores covered:** 7 retailers
  - Steam (`store.steampowered.com`) — 13 deals
  - GOG (`www.gog.com`) — 10 deals
  - Soundcore (`www.soundcore.com`) — 12 deals
  - Elgato (`www.elgato.com`) — 16 deals
  - Levoit (`levoit.com`) — 8 deals
  - Samsung US (`www.samsung.com`) — 12 deals
  - Google Store US (`store.google.com`) — 9 deals
- **Categories covered:** 10 groups
  - PC games (23)
  - Headphones & earbuds (11)
  - Audio & speakers (5)
  - Creator gear (16)
  - Smart home (9)
  - Appliances (8)
  - TVs & video (3)
  - Monitors & PCs (1)
  - Phones (2)
  - Wearables (2)
- **Currency:** USD across every row.
- **Verification window:** Friday 27 November 2026, 12:20 UTC to 12:38 UTC.
- **URL verification rate:** 80 / 80 product pages verified. Every store link was loaded in a browser on its own product page; rows whose price could not be confirmed were dropped.

---

## Verdicts & honesty policy

Every deal on TrueDrop carries one of three verdicts, backed by an evidence line you can
read on the card:

| Verdict | Count | What it means |
|:---|:---:|:---|
| **New low** | 4 | Beats a recent floor the store itself publishes. GOG prints a `Lowest price in the last 30 days before discount:` line under its buy button; where today's price beats that number, the row is a new low and both figures are quoted. |
| **Strong** | 27 | A deep discount on a current product where the reference price is printed on the same product page as the sale price. |
| **Routine** | 49 | A shallow cut, a repeat of a price the store already ran, or a cut measured against a reference the seller sets for itself. Most Black Friday discounts fall here, and the ledger says so. |

### What we refuse to round

1. **Sitewide "up to X%" claims.** When a retailer advertises "up to 52% off" on its banner but an item is 39% off, the card records 39% and notes the gap.
2. **"Comp. Value" references.** Samsung lists an appliance with a "Comp. Value" comparison figure rather than a shelf price it actually charged; the card calls this out as a seller-calculated reference.
3. **Stacked trade-in credit.** Google's deal hub advertises "up to $710 off" on Pixel 10 by bundling a $510 trade-in allowance on top of the cash cut. The ledger lists the cash-only price ($599 down from $799, $200 saving) and notes the trade-in math.
4. **Rounding down.** Discount percentages are computed from the two printed prices and floored, so a card can never advertise a deeper cut than its own arithmetic.
5. **Cross-store price comparison.** Where the exact same title appears on multiple stores (for example Cyberpunk 2077 on Steam at $17.99 and on GOG at $16.15), both cards flag the competing listing so the reader knows which store is cheaper.

---

## Site architecture

- **No framework, zero network:** Vanilla ES modules and one stylesheet (`app/index.html`, `app/style.css`, `app/main.js`, `app/cards.js`, `app/filters.js`, `app/format.js`).
- **Data baked into code:** `app/deals.js` exports the `DEALS` array and `META` block. No JSON files fetched at runtime, no XHR, no service workers, no tracking, no cookies.
- **Instant faceted search:** Instant text search over product title, store, category, verdict and evidence; multi-select category, store and verdict chips; radio minimum-discount threshold (`Any cut`, `10%+`, `20%+`, `30%+`, `50%+`); five sort orders (deepest cut, biggest dollar saving, lowest sale price, most recently checked, product A-Z).
- **Live facet counts:** Every filter chip updates its count dynamically to show what selecting it will yield, and zero-count chips disable gracefully.
- **Responsive down to 390px:** Tested and captured at 1280x800 desktop and 390x844 mobile (iPhone 14 viewport). Horizontal overflow is exactly 0 px.
- **Keyboard accessible:** `/` focuses the search box; `Escape` clears it; `<details>` elements open the full evidence block natively without requiring JavaScript.

---

## Screenshots

Four real screenshots captured with Playwright against the local static server:

- `screenshots/1-ledger.jpg` (1280x800, 105 KiB) — Cover view: masthead, summary stats, filter toolbar, and the top row of deals.
- `screenshots/2-filtered.jpg` (1280x800, 95 KiB) — Filtered view: "New low" verdict and "GOG" store chips active, showing the live count line and matching cards.
- `screenshots/3-evidence.jpg` (1280x800, 100 KiB) — Evidence view: Cyberpunk 2077 card expanded to show the rating rationale, provenance, check time, and cross-store flag comparing GOG and Steam.
- `screenshots/4-phone.jpg` (390x844, 37 KiB) — Mobile view: sticky search & sort, horizontally-scrollable chips, and deal cards at iPhone 14 width.

View mappings are recorded in `shots.json`.

---

## Building & verifying locally

```bash
# Serve the static app
~/.hermes/tools/node-26.12.1-linux-x64/bin/node serve.ts --port 8080

# Build the handoff dossier
mkdir -p out && MAKEFUN_OUTPUT_DIR=out ~/.hermes/tools/node-26.12.1-linux-x64/bin/node main.ts

# Inspect the output
ls -lh out/dossier.json
```

---

## License

[MIT](LICENSE) — Copyright (c) 2026 mannamemmna
