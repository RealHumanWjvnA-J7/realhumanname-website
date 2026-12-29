# realhumanname-website

The RealHumanName website (hub page), in its own repo — separate from the
games themselves.

- Hub page source: `site/index.html` (links to Sketchbook and FPC, plus the
  global **Reload Resources** and **Clear Cookies** buttons)
- Deploys to the same Firebase Hosting site as before:
  https://realhumanname.web.app/
- Sketchbook: https://realhumanname.web.app/projects/Sketchbook0.5/
- FPC: https://realhumanname.web.app/projects/fpc-web/

The game code does **not** live here. It stays in the separate
`Sketchbook0.5` repo (Sketchbook) and the `fpc-handoff` project (FPC, whose
web build is vendored into the Sketchbook repo under `external/fpc-web/`).
This repo only assembles the site at deploy time.

## Deploying

`tools/prepare-firebase-site.js` copies the built Sketchbook app and the
vendored FPC build into `site/projects/…` (git-ignored, generated), then
Firebase Hosting deploys the whole `site/` folder.

It expects a checkout of the Sketchbook repo next to this one
(`../Sketchbook-master` by default) — or set `SKETCHBOOK_REPO` to its path.

```sh
npm run deploy:firebase   # builds Sketchbook, prepares site/, deploys Hosting
```

Firebase Hosting deploys replace the whole site, so always deploy from here
(with the prepare step) rather than deploying the hub alone.
