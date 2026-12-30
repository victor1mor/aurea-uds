# Third-party notices

Aurea is licensed under Apache-2.0 (see [LICENSE](LICENSE)). It redistributes the work of others, listed here.

## Fonts

- **Inter** — The Inter Project Authors, SIL Open Font License 1.1, no reserved font name. From the author's release
  4.1 (`rsms/inter`). The web files in `packages/fonts/files/` are cut to the Latin range by
  `packages/fonts/cortar-fontes.py`; the drawings, axes and features do not change. The React Native files in
  `packages/fonts/files-native/` are the author's static `.ttf`, unchanged.
- **Sora** — The Sora Project Authors, SIL Open Font License 1.1, no reserved font name. From `google/fonts`,
  `ofl/sora`, commit `a926665019d3`. The web file is cut in the same way; each React Native file is the same font fixed
  at one weight by `packages/fonts/fontes-nativas.py`, without changing the drawing.
- **IBM Plex Mono** — IBM Corp., SIL Open Font License 1.1, with the reserved font name "Plex". The files are IBM's own,
  unchanged (from `@ibm/plex-mono` 2.5.0); only the file names differ. Their sha256 sums are in the README of
  `@aurea-uds/fonts`.

The license text and the copyright lines are in `packages/fonts/LICENSE`.

## Icons

- **Phosphor Icons** (`@phosphor-icons/core` 2.1.1) — MIT. The same source gives the web sprite
  (`packages/icons`) and the React Native components (`packages/native/icons`), and the few glyphs that the stylesheet
  and script of `packages/core` draw by themselves. The drawings are not changed. The brand logos of that set are left
  out. The notice the license requires is in the `NOTICE` file of each of these packages.
- **IBM Plex Sans and Serif** (OFL 1.1) and **Carbon Icons** (Apache-2.0) were used up to version `0.12.4`.

## The site, aureauds.dev

The site's bundles include React, Base UI, Recharts, React Flow, CodeMirror and other libraries, and
`apps/catalog/assets/elk.bundled.js` is **elkjs**, unchanged, under EPL-2.0 (or GPL-3.0-or-later); its source is at
<https://github.com/kieler/elkjs>. The full list, with each license, is generated with the site and published as
[third-party-licenses.txt](https://aureauds.dev/third-party-licenses.txt).

The site also shows the **GitHub mark** (`apps/catalog/marcas/github/`), unchanged, to link to the repository. It is a
trademark of GitHub, Inc. and is not part of any Aurea package.
