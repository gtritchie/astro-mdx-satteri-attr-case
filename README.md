# `@astrojs/mdx` Sätteri path emits React-cased attribute names

Minimal reproduction: a single Sätteri `hastPlugin` produces **different attribute
names in `.md` and `.mdx`**. The `.mdx` output keeps React-cased names
(`strokeWidth`, `clipPath`, …), which are not valid HTML/SVG and are ignored by
browsers.

Filed as [withastro/astro#17512](https://github.com/withastro/astro/issues/17512).

## Versions

Pinned exactly, so the reproduction does not drift as upstream releases:

| package | version |
| --- | --- |
| `astro` | 7.1.3 |
| `@astrojs/mdx` | 7.0.3 |
| `@astrojs/markdown-satteri` | 0.3.4 |
| `satteri` | 0.9.5 |

## Run it

```
npm install
npm run show
```

`npm run show` builds the site and prints the `<path>` element that the same
plugin produced in each pipeline, then lists any camelCase attribute names that
leaked through.

Inspect the built files directly if you prefer:
`dist/from-md/index.html` vs `dist/from-mdx/index.html`.

## Expected

Identical attribute names from both pipelines — the real HTML/SVG names, which is
what `hast-util-to-html` produces for the same hast tree.

## Actual

`.md` is correct:

```html
<path d="M7 1.5h3.5V5M10.5 1.5 5.5 6.5" fill="none" stroke="currentColor"
      stroke-width="1.2" stroke-opacity="0.9" fill-opacity="0.9"
      fill-rule="evenodd" clip-path="url(#c)" font-size="10"
      text-anchor="middle" vector-effect="non-scaling-stroke"
      paint-order="stroke">
```

`.mdx` emits nine invalid attribute names:

```html
<path d="M7 1.5h3.5V5M10.5 1.5 5.5 6.5" fill="none" stroke="currentColor"
      strokeWidth="1.2" strokeOpacity="0.9" fillOpacity="0.9"
      fillRule="evenodd" clipPath="url(#c)" fontSize="10"
      textAnchor="middle" vectorEffect="non-scaling-stroke"
      paintOrder="stroke">
```

Only `d`, `fill` and `stroke` survive, because they are already lowercase.

## Cause

`@astrojs/mdx`'s Sätteri path calls `mdxToJs()` without
`elementAttributeNameCase: 'html'`, so Sätteri falls back to its documented
`"react"` default. The legacy `@mdx-js/mdx` path does pass it.

- missing: [`packages/integrations/mdx/src/satteri/index.ts#L121-L139`](https://github.com/withastro/astro/blob/898f008477ffb539e512438c9f5ae3ef5e3fcaa8/packages/integrations/mdx/src/satteri/index.ts#L121-L139)
- present: [`packages/integrations/mdx/src/plugins.ts#L41`](https://github.com/withastro/astro/blob/898f008477ffb539e512438c9f5ae3ef5e3fcaa8/packages/integrations/mdx/src/plugins.ts#L41)

Adding the option makes `.mdx` byte-identical to `.md` — verified by patching the
installed `@astrojs/mdx@7.0.3`:

```diff
   fileURL: pathToFileURL(filePath),
   jsxImportSource: 'astro',
+  elementAttributeNameCase: 'html',
   data: { astro: astroData },
 });
```

## Why it is easy to miss

Astro's JSX runtime maps `className` → `class` and passes `aria-*` through
unchanged, so the two attributes people check first look correct. The whole SVG
presentation-attribute family is what leaks.

## Scope notes

- **This is not the Sätteri property table.** Every attribute used here resolves
  correctly on the `.md` path with the same Sätteri version, so Sätteri knows all
  of these names — the MDX path simply never asks for HTML casing.
- Sätteri has a separate, unrelated bug where a handful of property *spellings*
  (`strokeLinecap`, `strokeLinejoin`, `strokeDasharray`, `strokeDashoffset`,
  `strokeMiterlimit`, `xlinkHref`) fail on both pipelines. Those are deliberately
  **excluded** from this reproduction so that any difference between `.md` and
  `.mdx` is attributable to the MDX path alone. That one is already fixed on
  Sätteri `main`, unreleased as of `satteri@0.9.5`.

## Running on StackBlitz

Works, with one quirk: `satteri@0.9.5` no longer bundles a WASI shim, so in a
WebContainer it falls through to `webcontainer-fallback.cjs`, which downloads
`@bruits/satteri-wasm32-wasi` via `pnpm` on first build. Expect a
`[satteri] Downloading … on WebContainer…` line and a slow first build.

Do not try to pin that binding in `package.json` to skip the download — it
declares `cpu: ["wasm32"]` and npm refuses to install it on a normal
architecture.
