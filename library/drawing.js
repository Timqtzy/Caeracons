// Accept only the drawing subset used by this catalog. Never parse arbitrary
// SVG as HTML or hand markup, element names or unrecognized props to React.
const attributes = new Map([
  ['fill', ['fill', /^(none|currentColor)$/]],
  ['stroke', ['stroke', /^(none|currentColor)$/]],
  ['stroke-width', ['strokeWidth', /^2$/]],
  ['stroke-linecap', ['strokeLinecap', /^round$/]],
  ['stroke-linejoin', ['strokeLinejoin', /^round$/]],
  ['d', ['d', /^[Mm][MmZzLlHhVvCcSsQqTtAa0-9 .,-]+$/]],
])

export function parseDrawing(body) {
  const fail = () => { throw new TypeError('Unsupported SVG drawing') }
  if (typeof body !== 'string' || body.length > 16384) fail()
  const token = /<(g|path)((?: [a-z-]+="[^"<>]*")*)(\/?)>|<\/g>/y
  const paths = []
  let group = null
  let offset = 0
  while (offset < body.length) {
    const match = token.exec(body)
    if (!match) fail()
    offset = token.lastIndex
    const [tag, type, raw, close] = match
    if (tag === '</g>') {
      if (!group) fail()
      group = null
      continue
    }
    const props = {}
    for (const [, key, value] of raw.matchAll(/ ([a-z-]+)="([^"]*)"/g)) {
      const rule = attributes.get(key)
      if (!rule || !rule[1].test(value) || Object.hasOwn(props, rule[0])) fail()
      props[rule[0]] = value
    }
    if (type === 'g') {
      if (group || close || props.d) fail()
      group = props
    } else {
      if (!close || !props.d) fail()
      paths.push({...group, ...props})
    }
  }
  if (group || paths.length === 0) fail()
  return paths
}
