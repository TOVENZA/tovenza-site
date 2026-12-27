# TOVENZA — Static Site

Clean, pure-static editorial website for `tovenza.in`.

- Zero backend runtime, zero database dependencies, zero secrets in repo.
- Hosted on Vercel with `cleanUrls: true` and strict security headers in `vercel.json`.
- DNS and edge proxying handled by Cloudflare.

## Structure
- `index.html` — Editorial homepage (Hero, interactive glass hand, Horizons, footer)
- `foundations.html` — Foundations page
- `contact.html`, `privacy.html`, `terms.html` — Static standalone pages
- `assets/`, `css/`, `js/`, `media/` — Static assets, stylesheets, scripts, and media/fonts
- `effects.css`, `effects.js` — Interactive pill/glow effects
- `.well-known/security.txt` — Security contact metadata
