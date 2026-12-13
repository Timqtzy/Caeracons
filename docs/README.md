# Caeracons for React

Choose from 10,000 SVG icons. Start with a static icon, then add motion or stereo sound when an interaction calls for it. For a static asset without React, jump to [Copy and export](#copy-and-export).

## Quick start

Use **Node.js 24 and pnpm 12** to run the playground. The React library requires React 18 or later. The package is local to this repository. You don't need a CDN or an API key.

~~~sh
git clone https://github.com/Timqtzy/Caeracons.git
cd Caeracons
pnpm install --frozen-lockfile
pnpm dev
~~~

Open the local URL printed by Vite. Search for **Bell**, click its tile and choose **See in action**. Sound starts off. Turn it on with the switch in the playground header.

Installation runs `pnpm generate`. If install scripts are disabled, run that command in the repository root before starting the playground or installing the library elsewhere.

## Install in your app

Keep the generated Caeracons checkout beside your React project. From **your app's directory**, run the following command. Adjust the path if your folders are arranged differently.

~~~sh
pnpm add "file:../Caeracons/library"
~~~

The folder must be available wherever you install dependencies, including CI. For a self-contained project, copy the generated `library` directory into your app as `vendor/caeracons`, including its `generated` folder and licenses. Then run `pnpm add "file:./vendor/caeracons"`. Refresh that copy when you upgrade.

Use a named import. This example renders a 24 px bell and gives the button an accessible name.

~~~jsx
import { Bell } from 'caeracons'

export default function Notifications() {
  return (
    <button type="button" aria-label="Notifications">
      <Bell size={24} color="#7150e8" />
    </button>
  )
}
~~~

In Next.js, put interactive examples in a client component. Keep the `'use client'` directive above the imports. For TypeScript, install the React type declarations matching your React version.

## Copy and export

1. Search by icon name and click or tap a tile. The heart in the corner saves a favorite in this browser.
2. Choose **Configure** to change the detail preview. These edits apply to the current export. Closing the dialog returns to the gallery settings.
3. Choose an output below. Use **Include background in exports** to keep the preview background. Clear it for a transparent background.

| Output | Where to use it |
| --- | --- |
| React component | Paste into a new JSX file. Includes the import and a default export. |
| JSX only | Paste inside an existing component. Import the icon by name first. |
| Copy SVG | Paste the static markup into HTML. |
| Copy Data URL | Paste the encoded SVG into an image source or CSS URL. |
| Download SVG | Save a scalable static graphic. |
| Download PNG | Save a raster image at the selected pixel size. |

**Copy JSX** copies the selected code tab. The arrow beside **Copy SVG** opens the other formats. Only the React options preserve motion and sound. When copying JSX, use the exact export name from the full component, for example `MusicNote2` for `music-note-2`.

## Styles and colors

Choose `outline`, `solid`, `duotone`, `tonal` or `glass`. Icons inherit text color unless you pass `color`. Pass a number for pixels or a CSS length such as `"1em"` to follow the surrounding text.

~~~jsx
import { Heart, Star } from 'caeracons'

export default function Favorites() {
  return (
    <div style={{ color: '#5b37c4' }}>
      <Heart title="Favorite" variant="solid" size="1em" />
      <Star title="Featured" variant="duotone" size={32} />
    </div>
  )
}
~~~

In the playground, use the rainbow **+** to pick icon and background colors, enter hex values, swap them or save a pair. The contrast readout compares the two selected colors. Gradients and transparency can change the visible contrast.

### Glass gradients

Select Glass to reveal its dedicated color controls. The highlight is the top of the gradient and the base is the bottom. Both inherit the icon color by default. Highlight opacity runs from 0 to 1 and defaults to 0.22. The background belongs to the surrounding element or the SVG style.

~~~jsx
import { Bell } from 'caeracons'

export default function GlassBell() {
  return (
    <Bell
      title="Notifications"
      variant="glass"
      size={48}
      glass={{ highlight: '#67e8f9', base: '#4338ca', opacity: 0.8 }}
      style={{ backgroundColor: '#192033', borderRadius: 8 }}
    />
  )
}
~~~

## Animation and sound

Set `animation` to enable motion. Use `effect` for **what happens** and `animate` for **when it happens**. Sound is independent. Try ringing the bell with sound muted, then enable sound and click again.

~~~jsx
'use client'

import { useState } from 'react'
import { Bell } from 'caeracons'

export default function RingBell() {
  const [sound, setSound] = useState(false)
  return (
    <div>
      <button type="button">
        <Bell animation effect="ring" animate="click"
          duration={550} sound={sound} volume={0.4} />
        Ring bell
      </button>
      <label>
        <input type="checkbox" checked={sound}
          onChange={event => setSound(event.target.checked)} />
        Enable sound
      </label>
    </div>
  )
}
~~~

| Trigger | Behavior |
| --- | --- |
| `hover` | Plays on pointer entry or visible keyboard focus. |
| `click` | Plays on click, tap or keyboard activation of a button. |
| `mount` | Plays once when mounted. Browsers can block audio before interaction. |
| `none` | Disables automatic triggers. Use a ref to play manually. |

The trigger listens on the closest button, link, label or element with a button role. Without one it listens on the SVG. Prefer a native button for keyboard and touch interaction.

### Effects

- **Emphasis** — `pulse`, `bounce`, `pop`, `snap`, `sparkle`
- **Rotation** — `ring`, `spin`, `flip`, `tilt`, `sway`
- **Travel** — `launch`, `left`, `right`, `rise`, `drop`
- **Rhythm** — `shake`, `wiggle`, `groove`

Use `auto` for the icon's default motion or `none` to suppress motion while keeping sound available. Custom duration changes motion timing only. Audio is synthesized in the browser from the icon ID. Changing the effect keeps the same sound.

## Props reference

All icons accept SVG attributes such as `className`, `style` and `aria-label`. The TypeScript package exports `IconProps`, `IconComponent`, `IconHandle`, `IconData`, `GlassConfig`, `Variant` and `AnimationEffect`.

| Prop | Default | Accepted value |
| --- | --- | --- |
| `size` | `24` | Number in pixels or CSS length for both dimensions |
| `color` | Inherited | CSS color |
| `variant` | `outline` | Any entry in `VARIANTS` |
| `glass` | Inherited colors | Object with optional `highlight`, `base` and `opacity` |
| `animation` | `false` | Boolean that enables motion |
| `effect` | `auto` | Any entry in `EFFECTS` |
| `duration` | Preset timing | Positive number of milliseconds |
| `animate` | `hover` | Trigger for both sound and motion |
| `sound` | `false` | Boolean that enables audio |
| `volume` | `0.55` | Number from 0 (silent) to 1 |
| `title` | Unset | Accessible name for a meaningful icon |
| `onPlay` | Unset | Callback when enabled playback is requested |
| `ref` | Unset | Ref to an `IconHandle` |

Import `VARIANTS` and `EFFECTS` to build selectors without maintaining your own lists. Each component exposes metadata through its `.icon` property, including the ID and display name.

## Manual playback

Call `ref.current.play()` to trigger enabled motion and sound. The handle's `stop()` stops motion. Use `stopSound()` for the shared audio channel. The handle's `element` points to the rendered SVG while mounted.

~~~jsx
'use client'

import { useRef } from 'react'
import { Rocket, stopSound } from 'caeracons'

export default function Launch() {
  const rocket = useRef(null)
  return (
    <div>
      <Rocket ref={rocket} animation sound animate="none" effect="launch" />
      <button type="button" onClick={() => rocket.current?.play()}>
        Launch with sound
      </button>
      <button type="button" onClick={() => {
        rocket.current?.stop()
        stopSound()
      }}>
        Stop
      </button>
    </div>
  )
}
~~~

For sound alone, call `playSound(Bell.icon, { volume: 0.4 })` inside a user interaction after importing `playSound` and `Bell`. Starting a new cue stops the previous one.

## Accessibility

- Label an icon-only button with `aria-label`. When text already labels a button, leave the icon decorative.
- Use `title` on a standalone meaningful icon. The component sets the SVG's image role and accessible name. Without a title it defaults to hidden from assistive technology.
- Browser reduced-motion preferences suppress animation. Offer an independent sound toggle and give important feedback in text too.

## Troubleshooting

### Cannot resolve caeracons

Run `pnpm generate` from the Caeracons root, check that `library/generated/0.js` exists and reinstall the local dependency from your app. Check the relative path from the app's directory.

### The icon stays still

Set `animation={true}`. Check the trigger, selected effect and system motion preferences. The playground enables animation explicitly. A bare component stays still by default.

### No sound on the first hover

Try `animate="click"` on an icon inside a button. Check `sound`, the volume and browser tab mute settings. Audio may require a user gesture even when motion works.

### The bundle contains too many icons

Prefer named imports over a dynamic lookup on the entire package. The playground loads catalog groups of 80 for browsing. A production website using named imports can omit unused artwork. Run `pnpm run test:bundle` in this repository to inspect the one-icon and two-icon builds.

## Development and licensing

Edit `library/runtime.js` for playback and rendering, `library/types.txt` for types, and `generate.js` for catalog generation. Run `pnpm generate` after changing generator inputs. Generated entry points and declarations are overwritten.

| Command | Purpose |
| --- | --- |
| `pnpm build` | Build the gallery and documentation into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm test` | Run Playwright browser checks using Microsoft Edge |
| `pnpm run test:catalog` | Check all drawings, styles and audio buffers |
| `pnpm run test:bundle` | Verify that unused icons are omitted |

Caeracons code uses the [MIT License](https://github.com/Timqtzy/Caeracons/blob/main/LICENSE). Artwork retains the [Tabler](https://github.com/Timqtzy/Caeracons/blob/main/library/LICENSE-tabler.txt) and [Material Design Icons](https://github.com/Timqtzy/Caeracons/blob/main/library/LICENSE-mdi.txt) terms. Keep the relevant [Apache 2.0 notice](https://github.com/Timqtzy/Caeracons/blob/main/library/LICENSE-Apache-2.0.txt) and other license files with redistributed assets.
