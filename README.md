# Caeracons

A React playground for previewing SVG icons with optional motion and stereo sound. Search by name or category, try five visual styles, change size and color, and save favorites in your browser.

## Run locally

Use Node.js 24 and pnpm 12. From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Vite. Hover or tap a tile to play it. Sound starts off. Enable it in the header to hear a preview. Favorites are stored locally for that site address.

## Component behavior

The playground opts into animation. The workspace components default to static and silent.

```jsx
import { Bell } from 'caeracons'

export function Notifications({ soundEnabled = false }) {
  return (
    <button aria-label="Notifications">
      <Bell animation={true} animate="click" size={32} sound={soundEnabled} />
    </button>
  )
}
```

Use `animation` and `sound` independently. The `animate` prop selects the trigger. It accepts `hover` (default), `click`, `mount` or `none`. Browsers may block audio until a user interacts with the page.

## Verification

| Command | Checks |
| --- | --- |
| `pnpm build` | Production build of the playground |
| `pnpm test` | Desktop and mobile layouts, favorites, playback and opt-in motion in Microsoft Edge |
| `pnpm run test:bundle` | One-icon and two-icon production bundles omit unused icons |

The playground imports the whole catalog for browsing. Named imports in a production build allow tree shaking. Sound is generated locally in the browser.
