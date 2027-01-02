# Crownix Technologies

[Visit the website](https://shariq-abdullah.github.io/crownix-motion/) · [Explore robotic process automation](https://shariq-abdullah.github.io/crownix-motion/services/rpa.html)

The site includes a homepage and twelve service pages covering automation, AI, software engineering, design, delivery and QA. Crownix serves all industries. The homepage links each industry example to the corresponding service. The contact links prepare email and WhatsApp drafts for the visitor to send.

## Local preview

From the repository root, run `python3 -m http.server 8000` and open [the local homepage](http://localhost:8000/).

## Publishing

GitHub Pages serves the repository root on `main`. The pages use relative paths, so keep the `services`, `art` and `type` directories alongside `index.html`. No package installation or build step is needed.

- `style.css` controls layout, typography and animations.
- `site.js` handles navigation, site search and contact links.
- `motion.js` controls the homepage carousel and industry examples.

Font licenses are included in `type/`.
