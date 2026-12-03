# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Nemo-K web interface: a static, browser-only page that flashes [NemoK](https://nemok.org/) sensor firmware to ESP microcontrollers over Web Serial (via `esptool-js`) and writes per-sensor settings into a LittleFS preferences partition. The different firmware binaries (`.bin`) are defined in `src/js/constants.ts` and downloaded by the web frontend. The LittleFS preferences partition is created using [littlefs-wasm-preferences](https://github.com/nemo-k-org/littlefs-wasm-preferences) npm module. The frontend requires a browser with Web Serial support (Chromium-based; Firefox is also listed as supported in the UI).

## Commands

```
npm install
make build-dev      # lint + esbuild bundle with sourcemaps + copy static assets into build/
make build-prod     # same, minified, no sourcemaps
make lint-js        # npx eslint "src/js/**"
make typecheck      # npx tsc -p . (type-check only, no output)
make start          # serves build/ with `python3 -m http.server` (port 8000)
```

- The README says `make build`, but no such target exists; use `build-dev` or `build-prod`.
- Both build targets run lint and typecheck first, so lint or type errors fail the build.
- esbuild strips types without checking them, so `tsc` (with `noEmit`) is the only type checker. `tsconfig.json` mirrors the esbuild setup (`target: es2020`, `moduleResolution: bundler`, `isolatedModules`). TypeScript 6 turns on `strict` by default, so null checks apply.
- `build/` is gitignored and is the deploy root. Firmware binaries are **not** built here: they must be placed manually in `build/firmware/` with the filenames referenced in `src/js/constants.ts`.

### Tests and publishing (legacy)

`make test`, `make start-test`, `make publish`/`publish.sh` and everything under `test/` target a PHP/MySQL backend (`/api/jobs`, `/api/firmware`, Doctrine migrations, `src/api/`, `apache2.conf`, `local-settings.php`) that is **not in this repository**. These cannot run as-is, and their dependencies (`mysql2`, `uuid`) are not in `package.json`. The current frontend has no automated tests.

## Architecture

The site has three static pages in `src/html/`: `index.html` (landing), `upload.html` (the flashing tool) and `instructions.html`. They share a header, nav and footer that are copied by hand into each page, so change all three together. There are two esbuild entries (`esbuild.common.mjs`): `src/js/upload.ts` → `build/upload.js` for `upload.html`, and `src/js/instructions.ts` → `build/instructions.js`, a small photo lightbox on `instructions.html`. It opens the photo of any `<a data-lightbox href="…">` in a native `<dialog>`. It does not import MQuery, which would pull in Bootstrap JS. `index.html` is plain HTML and CSS; the FAQ uses native `<details>`.

The Makefile's `STATIC_TARGETS` copies everything else into `build/`:
- the pages
- `src/css/site.css` → `build/css/`
- Bootstrap CSS and Bootstrap Icons from `node_modules` → `build/vendor/`
- the Quicksand variable font and its `OFL.txt`, unzipped from `logo/Quicksand.zip` → `build/fonts/`
- logos from `logo/svg/` → `build/img/`
- `xterm.css` and `littlefs.wasm`. The LittleFS library loads `littlefs.wasm` from the site root.

Nothing is loaded from a CDN. Only Bootstrap, Bootstrap Icons and MQuery are allowed; don't add other UI frameworks.

### Visual design

The colours and font come from `logo/nemok-summary.svg`: SteelBlue `#0795C5`, Lavender `#DDF2EF`, DustyRose `#F2A66F`, Denim `#105C91`, Ink text `#1D2433`, and the Quicksand font. `src/css/site.css` sets them as Bootstrap CSS variables (`--bs-*`) and its own `--nk-*` variables. The tone should be calm and friendly for non-technical boat owners.

Contrast rules:
- White on SteelBlue is only 3.4:1, so buttons and links use Denim, and SteelBlue is for icons, the logo and accents.
- DustyRose always takes Ink text, never white.

Apart from the hardware photos in `src/html/img/` (copied to `build/img/` by the `images-jpg` target and shown as `.check-list-img` thumbnails on the instructions page), don't add images. Use the logos in `logo/` and Bootstrap Icons.

Flow:
- `ProgramUploader` wires up the UI: the `operationMode` radio (`both` | `program` | `settings`) and the `sensorType` radio, then runs the upload when the button is clicked.
- `SensorParameters` creates the parameter form fields from `SENSOR_PARAMETERS` (`constants.ts`), shows the ones the selected firmware needs, and reads their values. Each entry gives a preferences key its label, help text and type (`string` | `int`).
- `Component/FirmwareUploader` does the hardware work:
  1. builds a LittleFS image (namespace `nemok`) from the non-null parameters using `@nemo-k-org/littlefs-wasm-preferences` (only in `both`/`settings` modes)
  2. opens the serial port and connects `ESPLoader` at 115200 baud
  3. downloads the firmware with axios (only in `both`/`program` modes)
  4. flashes the firmware at `0x0` and/or the preferences image at `0xBB000`.
- `DebugTerminal` provides the `IEspLoaderTerminal` that all progress and errors are written to (an xterm.js panel and a status message area).
- `lib/MQuery.ts` is a small in-house jQuery-like helper (`Show`, `Hide`, `OnClick`, `OnEvent`, `GetFormRadioValue`, `GetFormInputValue`, Bootstrap modals). Use it for DOM access rather than adding a library.

### Sensor types and parameters are defined in `constants.ts`

The sensor type radios and the parameter fields are generated at page load into the empty `#sensorTypeArea` and `#sensorParameterArea` containers in `index.html`. Don't add them to the HTML by hand.
- `FIRMWARES` is the single source of truth for each sensor: its radio label (`legend`), firmware URL, and which parameter fields are shown and written to the preferences image (`relatedSensorParameterKeys`). Parameters that aren't listed are never sent, even if a hidden field has a value.
- Sensor radios appear in `FIRMWARES` order, and the first one is selected by default. Fields appear in `SENSOR_PARAMETERS` order.
- Element ids are generated as `sensorType-<type>` and `sensorParameter-<key>`.

Adding a sensor type: add it to `SensorType` (`types.ts`) and `FIRMWARES`, and put the `.bin` in `build/firmware/`.

Adding a parameter: add it to `SensorParameterKey` (`types.ts`) and `SENSOR_PARAMETERS`; `Record` typing makes the compiler require an entry for every key. Then list it in the relevant firmwares' `relatedSensorParameterKeys`.

Preference keys must match what the firmware reads (e.g. the SSID passphrase key is `ssidpass`, admin password is `admpass`).

## Conventions

- TypeScript, 2-space indent in most files, no semicolons, single quotes. ESLint flat config with `typescript-eslint` recommended; `no-explicit-any` is off.
- Class methods are arrow-function properties (so they are bound when passed as event handlers).
