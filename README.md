# Jewel Paints — Dynamic Website

A prototype dynamic website that lets users calculate paint requirements,
generate quotes, place orders, and track delivery.

## Running locally

No build step. Just open `index.html` in any modern browser.

> Tip: opening via `file://` works, but `crypto.subtle` (used for password
> hashing) is only available on `localhost` or HTTPS. A fallback hashing
> routine is included, so the app still works either way. For real use,
> serve the folder with `python3 -m http.server` or similar.

## Project structure

- `index.html` — page structure (all views)
- `css/styles.css` — all styling (theme tokens, layout, components)
- `js/data.js` — static paint product catalogue
- `js/storage.js` — localStorage helpers
- `js/state.js` — shared application state
- `js/navigation.js` — view switching + quote entry
- `js/auth.js` — signup / login / logout
- `js/calculator.js` — paint quantity & cost calculation
- `js/api.js` — TheColorAPI + Open-Meteo integration
- `js/quote.js` — wizard steps, room/opening editors, quote generation
- `js/orders.js` — payment mock, sales push, delivery tracking
- `js/dashboard.js` — saved projects, quotes, order history
- `js/app.js` — entry point, DOM wiring

## Load order

Scripts are plain `<script>` tags (not ES modules) and must be loaded in
the order shown at the bottom of `index.html` so that shared globals
(`state`, `PRODUCTS`, helper functions) exist before use.

## Migrating to ES modules

If you later switch to `<script type="module">`:

1. Add `export` to each file's top-level functions/values.
2. Add matching `import` statements at the top of each file.
3. Replace inline `onclick="..."` handlers with `addEventListener`
   (top-level module functions are *not* global).
4. Serve via HTTP (`http://localhost`) — modules are blocked on `file://`.

## Next steps

- Swap `storage.js` for a real backend (Express + MongoDB / Firebase).
- Replace static `PRODUCTS` with a fetched catalogue.
- Wire real Shippo tracking webhooks instead of the simulated timeline.
- Add an admin sales view fed by the `jp_salesQueue` key.
