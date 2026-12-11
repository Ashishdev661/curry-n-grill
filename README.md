# Curry N Grill — East Indian Bistro

A static, responsive restaurant website for Curry N Grill at 2666 Granville Street, Vancouver.

## Pages

- `index.html` / `home.html` — restaurant homepage with a WebLabZ-inspired 3D hero, brand story, signature dishes, menu discovery, ordering steps, room, location and contact.
- `order.html` — full 71-item menu with search, compact/visual browsing modes, pickup/delivery selection, item customisation, persistent cart and a front-end checkout preview.

## Stack

Plain HTML, CSS and JavaScript. No build step and no runtime dependencies. Google Fonts are loaded from Google Fonts; all food and brand imagery is stored locally in `assets/images`.

## Shared behaviour

- `assets/js/theme.js` — shared 3000ms circular theme transition using the View Transitions API with a reliable overlay fallback. The saved theme is applied before first paint on both pages.
- `assets/js/hero3d.js` — the interactive triangular mesh and layered pointer/scroll parallax used by both heroes. No 3D libraries; reduced-motion safe.
- `home.js` / `order.js` — page-specific navigation, reveal, menu, cart and checkout behaviour.

## Local preview

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173/index.html`.

## Ordering

The cart and checkout are a front-end preview. No payment is collected and no order is submitted by this site. Orders are completed on the restaurant's existing HeyEats store:

https://app.heyeats.shop/store/curry-n-grill-east-indian-bistro-ltd/shop/

The review step includes a "Copy order summary" action so customers can paste their selection into HeyEats if they wish. The cart is not transferred automatically.

## Menu source

The 71 menu items, prices and options were cross-checked against the restaurant's official menu at https://curryngrill.ca/menu.html. Items with no description on the official menu are shown without an invented description.

The official menu currently lists 71 items across 11 categories and contains no combo section. The previously discussed six combo items could not be verified against the official source, so no combo names, prices or contents were invented or added.

## Deployment

GitHub Pages publishes this repository from the root of the `main` branch. Every push to `main` rebuilds the site automatically; there is no separate build step. The live site is https://ashishdev661.github.io/curry-n-grill/.

## Image credits

See `assets/images/CREDITS.md`. Official restaurant photography is used alongside CC0 / public-domain and attributed CC BY-SA images. The official Curry N Grill wordmark is stored at `assets/images/logo.png`.
