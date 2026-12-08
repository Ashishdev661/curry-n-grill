# Curry N Grill — East Indian Bistro

A static, responsive restaurant website for Curry N Grill at 2666 Granville Street, Vancouver.

## Pages

- `index.html` / `home.html` — restaurant homepage, story, menu highlights, room, location and contact.
- `order.html` — full 71-item menu with search, pickup/delivery selection, item customisation, persistent cart and a front-end checkout preview.

## Stack

Plain HTML, CSS and JavaScript. No build step and no runtime dependencies. Google Fonts are loaded from Google Fonts; all food and brand imagery is stored locally in `assets/images`.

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

## Deployment

The repository includes a GitHub Actions workflow (`.github/workflows/pages.yml`) that publishes the production files to GitHub Pages on every push to `main`. The workflow copies only the site files into a `dist` directory before uploading, so repository metadata is not published.

## Image credits

See `assets/images/CREDITS.md`. Official restaurant photography is used alongside CC0 / public-domain and attributed CC BY-SA images. The official Curry N Grill wordmark is stored at `assets/images/logo.png`.
