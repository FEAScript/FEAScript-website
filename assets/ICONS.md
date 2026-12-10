# Icons

The icons of the FEAScript websites, the documentation and FEAScript Studio, in two families. Every icon is listed
here with the topic it stands for and where it is used. Add an icon to this catalog in the same change that adds it
to a page.

## Rules

1. One topic, one icon; one icon, one topic.
2. A tile stands for a topic of the documentation (a page of its sidebar), a physics, or a block of FEAScript Studio.
   Something without a topic of its own uses the tile of the topic that covers it: the Newton–Raphson method is
   covered on the Solvers page, so it uses `feascript-solver`.
3. An interface icon stands for a destination or an action: a site, a page, a contact.
4. Tiles and interface icons are not mixed: a list of topics uses tiles, a list of links uses interface icons.
5. The file in this folder is the source. Every copy (inlined in a stylesheet, or kept in the documentation or in
   Studio) is the same drawing as the file.
6. Files in this folder never move or get renamed: READMEs, the npm page and other sites link to them.
7. Colour belongs to the physics. A physics icon takes its physics colour; every other icon, tile or interface
   icon, is `--gold-ink`. No other group gets a colour of its own.

## 1. FEAScript tiles: `feascript-<name>.svg`

- **Drawing:** a 512 × 512 tile, background `#4d4d4d`, strokes `#d4aa00`, stroke width 32, round caps and joins. The
  drawing stays within 96 to 416 on both axes. Each tile has a PNG of the same name, for READMEs
  (`https://feascript.github.io/FEAScript-website/assets/<name>.png`).
- **As a small icon** (documentation sidebar, lists on the website): drawn as a CSS mask, without the background,
  cropped to `viewBox="72 72 368 368"`, and tinted by CSS. A topic icon is tinted `--gold-ink`, a physics icon its
  physics colour.
- **Copies, without the `feascript-` prefix:** the documentation keeps them in `static/assets/topics/` and
  `static/assets/physics/`; Studio in `app/public/blocks/` and `app/public/physics/`.

### Topics

| File                                | Topic                                   | Documentation page                         | Studio block | On the website                                        |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ | ------------ | ----------------------------------------------------- |
| `feascript-installation.svg`        | Installation                            | `getting-started/installation`             |              |                                                       |
| `feascript-first-simulation.svg`    | First simulation                        | `getting-started/first-simulation`         |              |                                                       |
| `feascript-finite-element.svg`      | Finite element method                   | `fundamentals/finite-element-method`       |              |                                                       |
| `feascript-mesh.svg`                | Mesh and mesh generation                | `fundamentals/mesh`, `api/mesh-generators` | Mesh         | Home, features: built-in mesh generation              |
| `feascript-boundary-conditions.svg` | Boundary conditions                     | `fundamentals/boundary-conditions`         | Yes          |                                                       |
| `feascript-solver.svg`              | Solvers: linear systems, Newton–Raphson | `fundamentals/solvers`                     | Solver       | Home, features: linear system solvers, Newton–Raphson |
| `feascript-examples.svg`            | Examples                                | `examples/overview`                        |              |                                                       |
| `feascript-verification.svg`        | Verification                            | `verification/overview`                    |              |                                                       |
| `feascript-model.svg`               | The FEAScriptModel API                  | `api/feascript-model`                      |              |                                                       |
| `feascript-mesh-import.svg`         | Gmsh mesh import                        | `api/gmsh-import`                          | Mesh import  | Home, features: mesh import from Gmsh                 |
| `feascript-visualization.svg`       | Visualization                           | `api/visualization`                        | Yes          | Home, features: interactive rendering                 |
| `feascript-web-worker.svg`          | Web workers                             | `api/web-worker`                           |              | Home, features: web worker support                    |
| `feascript-utilities.svg`           | Utilities                               | `api/utilities`                            |              |                                                       |
| `feascript-custom-code.svg`         | Custom code                             |                                            | Yes          |                                                       |

On the home page, the feature list takes a topic tile with `data-feature="<name>"` (`feascript-website.css`).

A README takes the tile of the topic it belongs to: FEAScript-benchmark takes `feascript-verification` (benchmarks
are covered on the Verification page), its benchmark folders and the test folders of FEAScript-core take their
physics tile, and `tests/meshes` takes `feascript-mesh`. Any other repository takes `feascript-logo`,
except FEAScript-studio and FEAScript-Scribbler-examples, which have logos of their own.

Studio also has four block logos of its own, kept only in `app/public/blocks/`: `app`, `domain`, `inputs` and
`text`. They follow the same drawing rules.

### Physics

| File                                 | Physics                      | Key (`data-physics`) | Colour             |
| ------------------------------------ | ---------------------------- | -------------------- | ------------------ |
| `feascript-heat-transfer.svg`        | Heat conduction              | `heat`               | `--phys-heat`      |
| `feascript-creeping-flow.svg`        | Creeping (Stokes) flow       | `flow`               | `--phys-flow`      |
| `feascript-structural-mechanics.svg` | Euler–Bernoulli beam bending | `structure`          | `--phys-structure` |
| `feascript-front-propagation.svg`    | Front propagation            | `front`              | `--phys-front`     |
| `feascript-general-form-pde.svg`     | General-form PDE             | `general`            | `--phys-general`   |

A physics tile marks its pages in the documentation (models, examples and verification), its physics in Studio,
and on the website, with `data-physics="<key>"`, the physics list of the home page and the tutorial cards. Tri's
Lab uses the same keys and colours.

| Colour             | Light     | Dark      |
| ------------------ | --------- | --------- |
| `--phys-heat`      | `#c8003f` | `#ff5c8d` |
| `--phys-flow`      | `#0086d4` | `#5aa2ec` |
| `--phys-structure` | `#00a86b` | `#2fcf93` |
| `--phys-front`     | `#d4aa00` | `#e6c230` |
| `--phys-general`   | `#6b6b6b` | `#b5b2a8` |

### Other tiles

These are not topics.

| File                      | Use                                         |
| ------------------------- | ------------------------------------------- |
| `feascript-logo.svg`      | The FEAScript logo                          |
| `feascript-banner.svg`    | Banner of the FEAScript GitHub profile README (no PNG) |
| `feascript-scribbler.svg` | README of FEAScript-Scribbler-examples      |

## 2. Interface icons: `icon-<name>.svg`

- **Drawing:** brand marks from Simple Icons (CC0) for GitHub, Discord, YouTube, LinkedIn, Bluesky, npm and
  CodePen; a one-colour Tri, made from its pixel drawing, for Tri's Lab; two offset chevrons for Scribbler; line
  icons for the rest, on `viewBox="0 0 24 24"`, strokes `currentColor`, stroke width 1.75, round caps and joins.
- **Use:** an element with `data-icon="<name>"` shows the icon before its text, as a CSS mask in `--gold-ink`. The
  drawing is inlined as `--icon` in each site's stylesheet: website `feascript-website.css`, documentation
  `src/css/custom.css`, blog `_layouts/default.html`.

| File                     | Stands for                     | On the website          |
| ------------------------ | ------------------------------ | ----------------------- |
| `icon-website.svg`       | The FEAScript website          | Navigation              |
| `icon-documentation.svg` | The documentation              | Navigation, footer      |
| `icon-studio.svg`        | FEAScript Studio               | Navigation, footer      |
| `icon-tris-lab.svg`      | Tri's Lab by FEAScript         | Navigation, footer      |
| `icon-tutorials.svg`     | The tutorials                  | Footer                  |
| `icon-blog.svg`          | The blog                       | Footer                  |
| `icon-sponsors.svg`      | The Sponsors page              | Footer                  |
| `icon-contribute.svg`    | Contributing to FEAScript      | Footer                  |
| `icon-verification.svg`  | The verification results       | Footer                  |
| `icon-support.svg`       | Report an issue                | Footer                  |
| `icon-mail.svg`          | Email, info@feascript.com      | Footer                  |
| `icon-no-cookies.svg`    | The site sets no cookies       | Footer, bottom line     |
| `icon-github.svg`        | GitHub                         | Footer                  |
| `icon-npm.svg`           | The npm package                | Not used at present     |
| `icon-codepen.svg`       | CodePen                        | Footer                  |
| `icon-scribbler.svg`     | Scribbler                      | Footer                  |
| `icon-discord.svg`       | Discord                        | Footer                  |
| `icon-linkedin.svg`      | LinkedIn                       | Footer                  |
| `icon-bluesky.svg`       | Bluesky                        | Footer                  |
| `icon-youtube.svg`       | YouTube                        | Footer                  |
| `icon-critical-mesh.svg` | Critical Mesh (Tri's Lab game) | Not used at present     |
| `icon-fem-blocks.svg`    | FEM Blocks (Tri's Lab)         | Not used at present     |
| `icon-features.svg`      | Features                       | Not used at present     |
| `icon-get-started.svg`   | Getting started                | Not used at present     |
| `icon-pricing.svg`       | Pricing                        | Not used at present     |
| `icon-workflow.svg`      | Workflow                       | Not used at present     |

## Other images in this folder

`tri-tip.svg` is a drawing of Tri, the FEAScript robot; `opencad-logo.svg` and `opencad-logo-dark.svg` are the OpenCAD
logo of the use cases section; `feascript-studio-*.png` are screenshots of Studio. They are not icons.
