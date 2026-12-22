# Roastery: an Atscript UI app over an OData v4 service

Roastery is a coffee roaster's wholesale desk: an overview, coffees, orders with a page each, and cafés. Its screens
are [Atscript UI](https://ui.atscript.dev) tables and forms, and the page talks to an OData v4 service with the
browser client of [Atscript OData](https://odata.atscript.dev), with no server of your own in between.

![The Coffees list, with the Sold column the page adds](.github/screenshot.png)

[Open the live app](https://browser.demo.odata.atscript.dev) · [Read the walkthrough](https://odata.atscript.dev/demo/browser)

## Run it

You need Node 22.12 or newer and pnpm 10 (`corepack enable` picks the version the repo pins).

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints. The app uses the public service at `https://demo.odata.atscript.dev/odata/v4/roastery`
through Vite's proxy. Everyone shares its data, and it resets every 30 minutes.
Its orders are draft-enabled, as in SAP CAP, and the app saves them like any other record.

## What's where

| Path | Written by | What |
| --- | --- | --- |
| `atscript.config.ts` | you | Atscript's plugins; the OData plugin turns `src/generated/roastery.xml` into types on every build |
| `src/generated/` | the tools | `roastery.xml` (the service's `$metadata`), `roastery.value-helps.json` (the language it was read in), `roastery.as` (the types), `roastery.model.gen.ts` (the service model and the operation handles). Never edit these files: `pnpm generate` and the build write them |
| `src/model/roastery.ui.as` | you | `annotate` blocks over the generated types: column widths, the form grid, hidden fields, custom cells. `Coffee`'s block is exported (`export annotate`), so `coffee-row.as` imports `Coffee` from here |
| `src/model/coffee-row.as` | you | the Sold column the page adds to Coffees, on a view of Coffees |
| `src/odata.ts` | you | the OData client factory, Atscript UI's source of data, and how Sold is computed |
| `src/main.ts` | you | mounts the app; its first screen waits for the live `$metadata` |
| `src/routes.ts`, `src/screens/` | you | the screens: one list screen for every entity set, the order page, the overview |
| `src/components/`, `src/lib/` | you | the toolbar, the record form, the action bar, custom cells, toasts, the form dialog, About; the guard of unsaved edits (`leave-guard.ts`) and the keyboard focus (`focus.ts`) |
| `vite.config.ts` | you | the Vite plugins and the proxy to `ODATA_URL` |
| `uno.config.ts`, `src/styles/app.css`, `public/` | you | the look: one palette on vunor, the fonts and the brand's images, and the layout |

Read the code in this order:

1. `atscript.config.ts`
2. `src/generated/`
3. `src/model/`
4. `src/odata.ts`
5. `src/main.ts`
6. `src/screens/ListScreen.vue`

The [walkthrough](https://odata.atscript.dev/demo/browser) goes through it with links to each guide page.

## Regenerate the models

```sh
pnpm generate
```

It saves the service's `$metadata` into `src/generated/` again, and Atscript regenerates the types from it. Commit the
changes.

## Your own service

1. Put its URL in the `generate` script of `package.json` and run `pnpm generate`.
2. Set `ODATA_URL` to it.
3. In development that is all: Vite's proxy sends the page's `/odata/v4/roastery` to `ODATA_URL`, whatever its path. In
   production, have your web server do the same, or set `baseUrl` in `src/odata.ts` to the service's own path.
4. Write your own `annotate` blocks and screens for its types: these screens are for the Roastery's.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | the app with hot reload |
| `pnpm generate` | saves the `$metadata` again and regenerates the types |
| `pnpm check` | type-checks the app |
| `pnpm build` | builds the app into `dist/` |

## License

MIT
