# Anurag Tomar — Portfolio

A responsive, static portfolio built with semantic HTML, modern CSS and vanilla JavaScript. No framework, bundler, animation library or runtime dependency is required.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server. For example, from this directory:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy

Upload the **contents of this folder** to Netlify, Vercel static hosting or GitHub Pages. The custom `404.html` is included for static hosts that support it. The canonical URL and social-preview metadata currently assume `https://anuragtomar.netlify.app/`; change these together if you use another domain.

## Before publishing

1. The site metadata currently uses `https://anuragtomar.netlify.app/`, the Netlify portfolio address previously used. Replace it in `index.html`, `robots.txt` and `sitemap.xml` if you deploy to a different domain.
2. Confirm the CineBook repository URL. The supplied profile did not identify a public repository, so the project currently links to the GitHub profile rather than an invented repo.
3. Confirm the NetSentry demo is still live; it is linked to the previously supplied Render URL.
4. The current uploaded CV includes an internship entry, so it is not bundled as a public download in this portfolio build. Add a CV version that matches the content you want to publish as `assets/Anurag-Tomar-Resume.pdf` and add a download link if needed.
5. Review the project descriptions and confirm that each feature is still present in the public build before publishing.

## Design and engineering notes

See [`DESIGN-NOTES.md`](DESIGN-NOTES.md) for the audit, creative direction, design tokens, contrast ratios and information architecture.


- **Creative concept:** an engineering field notebook — warm paper, ink, signal-rust accents, numbered rails and diagrams that explain the underlying systems.
- **Typography:** Manrope for display/body and IBM Plex Mono for labels. Both load from Google Fonts with system fallbacks and `display=swap`.
- **Themes:** follows `prefers-color-scheme` by default; the manual theme switch persists an explicit preference in local storage.
- **Motion:** IntersectionObserver reveals, CSS scroll-driven reading progress where supported, a low-amplitude magnetic CTA, and a custom pointer detail on precise desktop pointers. All are disabled or reduced for `prefers-reduced-motion`.
- **Accessibility:** skip link, semantic landmarks, visible focus rings, keyboard-operable navigation, inert closed mobile navigation, reduced-motion support, labelled controls and live feedback for copy-email.
- **Performance:** no framework, no icon or animation library, custom SVG project illustrations instead of large stock images, lazy-loaded visual assets, fixed image dimensions, and no third-party scripts.
- **Honesty:** no fabricated testimonials or performance figures. Project illustrations are labelled as illustrative. Secure Bank includes a note that SHA-256 PIN hashing is a learning demonstration and not production-grade password storage.

## Files

```text
anurag-portfolio/
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── README.md
├── DESIGN-NOTES.md
└── assets/
    ├── css/styles.css
    ├── js/main.js
    └── img/
        ├── favicon.svg
        ├── og-card.png
        ├── cinebook-visual.svg
        ├── netsentry-visual.svg
        └── bank-visual.svg
```

## No build step

The site is deliberately static. There is no npm install, build command or JavaScript framework to maintain.
