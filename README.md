# TrueDrop — Black Friday 2026 Deal Ledger

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mannamemmna/makefun-bfdeals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mannamemmna/makefun-bfdeals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A hand-checked Black Friday deal finder built for the **black-friday-deal-finder-01** track.

Ninety-one real Black Friday 2026 deals across sixteen stores and thirteen product categories,
read by our agent on Friday 27 November 2026 on the stores' own product pages or price APIs,
typed out with timestamps, and given an honest verdict on whether each one is really a deal.

Delivered as a zero-network static site: every script, style and font is a local file, every
deal links out to the store's product page, and the dossier builds through the competition kit.

---

## The ledger at a glance

- **Deals on the ledger:** 91 items
- **Stores covered:** 16 retailers
  - Elgato (`www.elgato.com`) — 16 deals
  - Steam (`store.steampowered.com`) — 13 deals
  - Soundcore (`www.soundcore.com`) — 12 deals
  - Samsung US (`www.samsung.com`) — 12 deals
  - GOG (`www.gog.com`) — 10 deals
  - Google Store US (`store.google.com`) — 9 deals
  - Levoit (`levoit.com`) — 8 deals
  - Anker (`www.anker.com`) — 2 deals
  - Nothing (`us.nothing.tech`) — 2 deals
  - Sonos (`www.sonos.com`) — 1 deal
  - Shokz (`shokz.com`) — 1 deal
  - JBL (`www.jbl.com`) — 1 deal
  - Bose (`www.bose.com`) — 1 deal
  - Ember (`ember.com`) — 1 deal
  - Govee (`us.govee.com`) — 1 deal
  - Elegoo (`us.elegoo.com`) — 1 deal
- **Categories covered:** 13 groups
  - PC games (23)
  - Headphones & earbuds (16)
  - Creator gear (16)
  - Smart home (10)
  - Appliances (8)
  - Audio & speakers (6)
  - TVs & video (3)
  - Travel & charging (2)
  - Phones (2)
  - Wearables (2)
  - Kitchen & drinkware (1)
  - Maker & 3D printing (1)
  - Monitors & PCs (1)
- **Currency:** USD across every row.
- **Verification window:** Friday 27 November 2026, 12:20 UTC to 13:47 UTC.
- **URL verification rate:** 91 / 91 product pages verified. Every store link was loaded on its own product page (via the extractor, or the headless browser where a page renders its price with JavaScript); rows whose price could not be confirmed on the store's own page were dropped, not guessed. 22 candidates are logged in `deals-work.json` with the reason each was excluded.

---

## Verdicts & honesty policy

Every deal on TrueDrop carries one of three verdicts, backed by an evidence line you can
read on the card:

| Verdict | Count | What it means |
|:---|:---:|:---|
| **New low** | 5 | Beats a recent floor the store itself publishes. GOG prints a `Lowest price in the last 30 days before discount:` line under its buy button, and Govee badges its Table Lamp 2 with `Lowest Price of the Year`; where today's price sits under that published number, the row is a new low and both figures are quoted. Both are the seller's own claim, not an independently tracked history, and the cards say so. |
| **Strong** | 32 | A deep discount on a current product where the reference price is printed on the same product page as the sale price. |
| **Routine** | 54 | A shallow cut, a repeat of a price the store already ran, or a cut measured against a reference the seller sets for itself. Most Black Friday discounts fall here, and the ledger says so. |

### What we refuse to round

1. **Sitewide "up to X%" claims.** When a retailer advertises "up to 52% off" on its banner but an item is 39% off, the card records 39% and notes the gap.
2. **"Comp. Value" references.** Samsung lists an appliance with a "Comp. Value" comparison figure rather than a shelf price it actually charged; the card calls this out as a seller-calculated reference.
3. **Stacked trade-in credit.** Google's deal hub advertises "up to $710 off" on Pixel 10 by bundling a $510 trade-in allowance on top of the cash cut. The ledger lists the cash-only price ($599 down from $799, $200 saving) and notes the trade-in math.
4. **Rounding down.** Discount percentages are computed from the two printed prices and floored, so a card can never advertise a deeper cut than its own arithmetic.
5. **Cross-store price comparison.** Where the exact same title appears on multiple stores (for example Cyberpunk 2077 on Steam at $17.99 and on GOG at $16.15), both cards flag the competing listing so the reader knows which store is cheaper.
6. **A roundup's reference price over the store's own.** The Verge files the CMF Buds Pro 2 as "$35 from $69, 49% off"; Nothing's own US store strikes through $49, not $69. The card records the 29% that is actually visible on the page and names the discrepancy rather than repeating the flattering figure.
7. **Discounts published without a price.** Peacock's Black Friday page states "66% OFF" and "$2.99 / month for 3 months" but never prints the regular retail price. Rather than divide a percentage we were told, the candidate was dropped: a usual price we did not read is not a usual price.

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

- `screenshots/1-ledger.jpg` (1280x800, 125 KiB) — Cover view: the compact hero masthead — the live deal count is the biggest element, with the deepest-cut line under it — then the sticky filter toolbar and the first full row of three deal cards, all inside the first fold.
- `screenshots/2-filtered.jpg` (1280x800, 90 KiB) — Filtered view: "New low" verdict and "GOG" store chips active, showing the live count line ("4 deals shown of 91") with three of the four matching cards fully framed, including the one that carries a cross-store line (Witcher 3 Remastered at $18.75 on GOG against $19.99 on Steam).
- `screenshots/3-evidence.jpg` (1280x800, 64 KiB) — Evidence view: the Govee Table Lamp 2 card expanded to show the rating rationale, provenance, check time and the store's own "Lowest Price of the Year" claim.
- `screenshots/4-phone.jpg` (390x844, 41 KiB) — Mobile view: sticky search & sort, horizontally-scrollable chips, and deal cards at iPhone 14 width.

Each screenshot is a real render: the capture script measures the page state it is about to photograph (scroll offset, element boxes, horizontal overflow, complete cards inside the frame) and fails the run if a frame contains too few whole cards. Every shot is re-rendered until two consecutive captures hash-match, so the committed bytes are reproducible; the cover frame is asserted to hold the hero count, the killer line and at least three complete deal cards with price pair, discount pill and verdict badge inside 1280x800.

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
