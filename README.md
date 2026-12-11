# mihirkhare.com

Portfolio of Mihir Khare, software engineer (backend and data infrastructure).

Plain HTML, CSS and JavaScript. No build step. GSAP and Lenis are vendored in `assets/vendor`.

```
index.html              all content lives here
404.html
assets/css/styles.css   design tokens at the top
assets/js/main.js       hero canvas, scroll animation, tabs, command menu
assets/vendor/          GSAP, ScrollTrigger, Lenis (local copies)
assets/fonts/           Clash Display, Archivo, IBM Plex Mono (self-hosted)
assets/images/          portrait, logos, project drawings, generated backgrounds
```

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Editing

- Text, roles and projects: edit `index.html` directly.
- Colours and type: the `:root` block in `styles.css`.
- The hosting is GitHub Pages from `main`; `CNAME` points it at mihirkhare.com.
