# @caeracons/react

10,000 SVG icons for React 18+ with TypeScript declarations, five visual styles and optional animation and stereo sound.

## Install

~~~sh
pnpm add @caeracons/react
~~~

Or use `npm install @caeracons/react` or `yarn add @caeracons/react`.

## Usage

~~~jsx
'use client'

import { Bell, Heart } from '@caeracons/react'

export default function Actions() {
  return (
    <div>
      <Heart size={20} title="Favorite" />
      <button type="button" aria-label="Notifications">
        <Bell size={24} animation={true} effect="ring" animate="click" sound={true} />
      </button>
    </div>
  )
}
~~~

Icons start static and silent. Enable animation and sound independently. Motion respects reduced-motion preferences. Sound uses Web Audio and may require a click. No external audio files or CDN are needed.

Use named imports with a tree-shaking bundler to keep unused artwork out of the production bundle.

[React guide and API reference](https://github.com/Timqtzy/Caeracons/blob/main/docs/README.md) · [Source and playground](https://github.com/Timqtzy/Caeracons)

## License

Caeracons code is MIT licensed. The package includes Tabler and Material Design Icons artwork. See LICENSE, LICENSE-tabler.txt, LICENSE-mdi.txt and LICENSE-Apache-2.0.txt for terms and attribution.
