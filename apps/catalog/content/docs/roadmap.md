---
title: Roadmap
description: Where Aurea stands, and what has to be true before version 1.0.
icon: path
sources: none
---

Aurea is in `0.x`. No dates are promised here: each step ships when it is done and checked. What changed in each release is in the [release notes](./releases.html).

## What 0.x means

- A minor release can break the API.
- Every break is written in the release notes. `0.x` is not a license to break things silently.
- All seven packages move together, with the same version number.

## What 1.0 will promise

From `1.0` on, Aurea follows [Semantic Versioning](https://semver.org) without the `0.x` exception: the public API does not break without a new major version.

## Already in place

- The web packages (React and plain CSS) and the React Native package, on the public npm registry.
- Thirteen brands: the default Aurea Gold, Aurea Ember and eleven more palettes. A brand changes color only; the yellow of the default brand stays fixed.
- Server Components support, proven on every check by two apps that are built from the packages: one in Next.js, one in Vite.
- On every change, the accessibility sweep of every page in both themes, the size checks and the right-to-left checks run in three browser engines: Chromium, Firefox and WebKit.
- Every browser test runs in continuous integration: on every change in Chromium, and every week in all three engines.
- Accessibility measured against WCAG 2.2, which Aurea aims to meet at level AA. The sweep checks the WCAG 2.0, 2.1 and 2.2 rules, and every component is checked with forced colors and with reduced motion. Five of the six criteria that 2.2 adds have no automated rule; the known gaps are on the [Accessibility](./docs-accessibility.html) page.
- Short motion that explains a change, on touch and on state changes, still when the system asks for reduced motion.
- A written rule for what counts as public API and how a name marked for removal keeps working, on the [Versioning](./docs-versioning.html) page.
- Every package published with build provenance, and a minified stylesheet.
- The native package tested on Android devices and in an iOS simulator. It has not been run on a physical iPhone.
- Pixel snapshots of the site.
- A check that installs the published packages in a clean folder and builds them on both sides of the server and client boundary.
- A props table on the component pages, checked against the TypeScript types.

## Before 1.0

1. **The same names on web and React Native.** Where a component exists on both sides, it and the props they share have the same names.
2. **Review every component, variant by variant.** Anatomy, sizes, states and keyboard behavior are checked one component at a time, and corrected where they fall short.
3. **A release candidate used by real apps** for some weeks before `1.0`.
4. **An independent audit.** Everything is reviewed by someone who did not write the code, and what the audit finds is fixed before the release.
5. **A final visual review** of every page, in both themes.

Left for after `1.0`: loading styles and icons in parts, components that exist on only one of the two platforms, and new requests.

## Decided not to build

- **A rich text engine.** The block editor gives the frame; the text engine stays with your app. The reason is security: whoever owns the editing surface owns the safety of pasted HTML, and only your app can decide what is safe to render.
- **Routing in React Native.** Aurea gives the look of the navigation; the router is your app's choice.

## Ask for something

Missing a component or a feature? [Open an issue](https://github.com/victor1mor/aurea-uds/issues). Every issue is read; what makes sense joins the queue after `1.0`, with no promised date.
