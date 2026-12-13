# Caeracons

[![npm version](https://img.shields.io/npm/v/@caeracons/react.svg)](https://www.npmjs.com/package/@caeracons/react)
[![Monthly npm downloads](https://img.shields.io/npm/dm/@caeracons/react.svg)](https://www.npmjs.com/package/@caeracons/react)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A React library and playground for 10,000 SVG icons with optional motion and stereo sound. Search by name, try five visual styles, change size and color, and save favorites in your browser.

[Read the React guide](docs/README.md) · [Props reference](docs/README.md#props-reference) · [Troubleshooting](docs/README.md#troubleshooting)

Open **Docs** in the playground for searchable instructions, copyable examples and a working sound demo. Edit `docs/README.md` to update both versions.

## Install in a React app

With React 18 or later, run `pnpm add @caeracons/react`, `npm install @caeracons/react` or `yarn add @caeracons/react`. To test local changes, run `npm pack ./library` in this checkout and install the resulting archive in your app with `pnpm add /path/to/caeracons-react-0.1.0.tgz`.

## Run locally

Use Node.js 24 and pnpm 12. From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Vite. Hover to preview motion. Click or tap a tile to open its details. Sound starts off. Enable it in the header to hear a preview. Favorites are stored locally for that site address.

## Website page views

The gallery and docs display one shared total. Each page load or refresh that reaches the counter adds one view. Searching and changing settings do not add views. The database stores only the total. Counts start when the service goes live and can include repeat visits and automated requests.

Development and preview use temporary counters. For a persistent total on a VPS, serve the built `dist/` directory and run `pnpm start:viewers` from the project root under a process manager with Node.js 24. Set `VIEWS_DB` to a writable, persistent SQLite file outside the public directory and deployment checkout. The default is `views.sqlite` in the working directory.

Forward `/api/viewers` to the local service. For example, add this inside your Nginx site configuration.

```nginx
location = /api/viewers {
    proxy_set_header X-Real-IP $remote_addr;
    proxy_pass http://127.0.0.1:8787;
}
```

The counter allows 30 page loads per client and 3,000 overall per minute per process. It returns HTTP 429 above either limit. Only enable `TRUST_LOCAL_PROXY=1` when the local proxy overwrites `X-Real-IP` as shown above. Otherwise the service uses the direct connection address, so proxied visitors share one limit. Client addresses are held in memory until the next window resets and never saved in SQLite.

The counter stays hidden on static hosting without this endpoint. Apps using the React package make no counting requests.

## Copy and export

Open an icon and use **Configure** to adjust its settings for this export. Changes in the dialog leave the gallery settings untouched. **See in action** replays the preview. The larger preview uses the selected pixel size for exports.

**Copy JSX** copies the selected tab. The full React component includes the import. JSX only assumes the icon is already imported. Both require `@caeracons/react`. Use the copy button beside the install command to copy it.

Use **Copy SVG** for standalone markup. The arrow beside it offers a data URL and SVG or PNG downloads. These formats are static. Turn off **Include background in exports** to keep the background transparent.

## Component behavior

The playground opts into animation. The React components default to static and silent.

```jsx
import { Bell } from '@caeracons/react'

export function Notifications({ soundEnabled = false }) {
  return (
    <button aria-label="Notifications">
      <Bell animation={true} effect="bounce" duration={450} animate="click" size={32} sound={soundEnabled} />
    </button>
  )
}
```

Use `animation` and `sound` independently. The `animate` prop selects the trigger. It accepts `hover` (default), `click`, `mount` or `none`. Browsers may block audio until a user interacts with the page.

### Glass colors

Choose Glass in the style menu to set a highlight, base color and highlight opacity. The base follows the icon color until you customize it. Reset glass restores the inherited color and 22% highlight opacity. The preview background is independent.

```jsx
<Bell variant="glass" glass={{ highlight: '#67e8f9', base: '#4338ca', opacity: 0.8 }} />
```

Both colors accept CSS colors and default to `currentColor`. Opacity ranges from 0 to 1. Other styles ignore the `glass` prop.

### Animation effects

Enable motion with `animation={true}`. Use `effect="auto"` (default) for the icon's own motion, or choose a preset from the playground. The optional `duration` is a positive number in milliseconds. The trigger, sound and motion are independent. Choosing `effect="none"` suppresses motion and keeps sound available. Reduced-motion preferences take priority.

Available presets include ring, pulse, launch, snap, spin, left, right, drop, rise, groove, sparkle, sway, shake, flip, wiggle, bounce, tilt, pop. Import `EFFECTS` for the complete list including auto and none.

## Verification

| Command | Checks |
| --- | --- |
| `pnpm build` | Production build of the playground |
| `pnpm test` | Desktop and mobile layouts, favorites, playback and opt-in motion in Microsoft Edge |
| `pnpm run test:security` | SVG allowlist, public exports, browser preferences and counter limits |
| `pnpm run test:catalog` | Unique artwork, five SVG renders per icon and stereo samples |
| `pnpm run test:bundle` | One-icon and two-icon production bundles omit unused icons |

The [Security workflow](https://github.com/Timqtzy/Caeracons/actions/workflows/security.yml) checks dependency advisories, validates generated artwork and runs the security, catalog, bundle and production build checks on pushes, pull requests and Mondays. It can also be started manually.

The playground searches a compact name index and loads drawings in groups of 80. Named imports in a production build allow tree shaking. Sound is generated locally in the browser.

## Catalog generation

The install script runs `pnpm generate` automatically. If lifecycle scripts are disabled, run it manually before building or using the local library. It creates 125 modules, a searchable index and TypeScript declarations from pinned Iconify data. The first group preserves the original 80 React export names. Drawings and effects have changed.

The generator combines [Tabler Icons](https://github.com/tabler/tabler-icons) and [Material Design Icons](https://github.com/Templarian/MaterialDesign). See the license files under `library/`, also copied into production builds. Native alternate shapes are used where available. Other styles use generated stroke, weight and gradient treatments.

Animation and stereo audio use 18 shared profiles with timing and pitch derived from the icon name. Reduced motion disables animation independently of sound. No external icon service or audio files are required.

## License

Caeracons code is available under the [MIT License](LICENSE). The bundled icon artwork retains its original [Tabler](library/LICENSE-tabler.txt) and [Material Design Icons](library/LICENSE-mdi.txt) terms, including the [Apache 2.0 license](library/LICENSE-Apache-2.0.txt) where applicable.
