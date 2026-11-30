# Marcus Wedding Studio — Hostinger deployment

A static website (plain HTML, CSS and JavaScript, no build step needed to run it).

## Uploading

Upload the CONTENTS of this folder into your Hostinger `public_html` folder, **except `_dev/`** (see below). Everything sits in the site root: there is no `css/`, `js/` or `guides/` folder.
Include the hidden `.htaccess` file (caching, compression, HTTPS and security headers). If your file manager hides dotfiles, turn on "show hidden files".

## Files

- Pages: `index.html`, `portfolio.html`, `pricing.html`, `tools.html`, `collab.html`, `contact.html`, `terms.html`, `privacy.html`, `404.html`, and two guides (`how-to-*.html`).
- `project-details.html` is a private page: it is not linked from the site, not in the sitemap and set to `noindex`.
- `config.js`: contact form, analytics, WhatsApp, social links, booking link, live chat. Leave a value `""` to keep that feature off.
- `films.js`: the YouTube videos shown on the home page and portfolio.
- `site.css` (main pages) and `guide.css` (guide, terms and privacy pages) hold the colors at the top (black and white, light and dark mode).
- `transitions.css` / `transitions.js`: page-change animation.

## Editing the stylesheets

The `.css` files in the root are **minified** (compact, hard to read). The readable originals are in `_dev/css/`.

1. Edit the file in `_dev/css/`.
2. From this folder run: `node _dev/build-css.js` (needs Node.js; no packages to install).
3. Change the `?v=` number on that stylesheet's `<link>` in the HTML pages so visitors get the new copy.
4. Upload the rebuilt `.css` file(s).

Do not upload `_dev/`. (`.htaccess` blocks it anyway.)

## When you change a CSS or JS file

Links look like `site.css?v=20261130b`. Change the `?v=` value in every page that uses the file, otherwise visitors can keep the old copy for up to a week.

## Optional: integrity check for the 3D rings script

`hero3d.js` loads three.js from cdnjs. To lock it to one exact file, put its sha512 hash in `THREE_SRI` near the top of `hero3d.js` (instructions are in the comment there). Empty = no check.

## Things to update together

- Prices: `pricing.html` and the homepage structured data (`"price"` values in the JSON-LD in `index.html`).
- FAQ: the homepage FAQ structured data (`FAQPage`) is generated automatically from the questions on the page, so just edit the FAQ in `index.html`.
- Sitemap: add any new public page to `sitemap.xml`.
