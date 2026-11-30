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
- CSS imports in TS are typed by `src/js/global.d.ts`.
- `build/` is gitignored and is the deploy root. Firmware binaries are **not** built here: they must be placed manually in `build/firmware/` with the filenames referenced in `src/js/constants.ts`.

### Tests and publishing (legacy)

`make test`, `make start-test`, `make publish`/`publish.sh` and everything under `test/` target a PHP/MySQL backend (`/api/jobs`, `/api/firmware`, Doctrine migrations, `src/api/`, `apache2.conf`, `local-settings.php`) that is **not in this repository**. These cannot run as-is, and their dependencies (`mysql2`, `uuid`) are not in `package.json`. The current frontend has no automated tests.

## Architecture

Single entry point `src/js/index.ts` → bundled by esbuild (`esbuild.common.mjs` + dev/prod overrides) into `build/index.js`/`index.css`. `src/html/index.html` and `index.css` (→ `build/local.css`) are copied as-is, as are `xterm.js`/`xterm.css` and `littlefs.wasm` from `node_modules`.

Flow:
- `ProgramUploader` wires up the UI: the `operationMode` radio (`both` | `program` | `settings`) and the `sensorType` radio, then runs the upload when the button is clicked.
- `SensorParameters` reads form inputs listed in `SENSOR_PARAMETERS` (`constants.ts`). Each entry maps an HTML input id to a preferences key and a type (`string` | `int`).
- `Component/FirmwareUploader` does the hardware work:
  1. builds a LittleFS image (namespace `nemok`) from the non-null parameters using `@nemo-k-org/littlefs-wasm-preferences` (only in `both`/`settings` modes)
  2. opens the serial port and connects `ESPLoader` at 115200 baud
  3. downloads the firmware with axios (only in `both`/`program` modes)
  4. flashes the firmware at `0x0` and/or the preferences image at `0xBB000`.
- `DebugTerminal` provides the `IEspLoaderTerminal` that all progress and errors are written to (an xterm.js panel and a status message area).
- `lib/MQuery.ts` is a small in-house jQuery-like helper (`Show`, `Hide`, `OnClick`, `OnEvent`, `GetFormRadioValue`, `GetFormInputValue`, Bootstrap modals). Use it for DOM access rather than adding a library.

### Sensor types and parameters span TS and HTML

Field visibility is driven by **CSS classes in `index.html`**, not by TypeScript data. On sensor change, every `.sensorParameter` is hidden, then `.sensorParameterCommon` and the sensor's `uiParameterSelector` (e.g. `.sensorParameterDS18B20`) are shown. `gnssneo6mv2` and `gnssneo6mv2_udp` share a selector. `Firmware.relatedSensorParameterKeys` is defined in `constants.ts` but nothing reads it yet.

Adding a sensor type touches:
- `SensorType` in `types.ts`
- `FIRMWARES` in `constants.ts`
- a `radioSensorType` input in `index.html`, plus adding its class to the relevant parameter `div`s
- the `.bin` file in `build/firmware/`.

Adding a parameter touches:
- `SensorParameterKey` in `types.ts`
- `SENSOR_PARAMETERS` in `constants.ts`
- the input in `index.html`.

Preference keys must match what the firmware reads (e.g. the SSID passphrase key is `ssidpass`, admin password is `admpass`).

## Conventions

- TypeScript, 2-space indent in most files, no semicolons, single quotes. ESLint flat config with `typescript-eslint` recommended; `no-explicit-any` is off.
- Class methods are arrow-function properties (so they are bound when passed as event handlers).
