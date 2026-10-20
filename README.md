# Arena Game Web

Static Astro site for publishing Arena Game class, specialisation, ability, buff, and debuff reference data from
`@hefty-studios/arena-game-data`.

## Local development

```bash
npm install
npm run dev
```

The local dev server will print a URL, typically `http://localhost:4321/web/`.

## Checks

```bash
npm run check
npm run build
```

## Deployment

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml` that builds the site on pushes to
`main` and deploys the generated `dist/` output to GitHub Pages.

Astro is configured for the repository Pages base path:

- Site: `https://heftystudios.github.io`
- Base: `/web`

Expected production URL:

- `https://heftystudios.github.io/web/`

## Classes and talent builds

The site uses game-data package 5.0.0 (schema 3.1) and its `builds` entry point. Spec pages resolve universal,
class and spec grants, show baseline and talent-granted abilities separately, and
use pool membership only as thematic context. Current row-based specs have a talent
calculator; legacy branching trees remain browse-only.

Share links store an AGB3 game code in `#build=...` under the selected spec route.
There are no accounts or server-side saved builds. Import validates before replacing
the draft. Invalid or stale codes leave the draft intact. Talent edits preserve
compatible imported equipment and bars, reporting any equipment or shortcut removed
when a grant disappears. New builds use empty equipment and bars. Incomplete builds
can be shared; this tool does not simulate combat or recalculate damage.

Before publishing a new data release, validate locally with a packed package:

```bash
npm install --no-save --package-lock=false /absolute/path/to/arena-game-data.tgz
npm run build
```

Publish the matching game-data package before deploying this site's pinned package
version. Shared codec/rule tests and Unity interoperability vectors live in the game
repository. Icon preparation copies the package's optimized images into public assets.
