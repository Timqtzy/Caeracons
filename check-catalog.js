import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import * as library from './library/index.js'
import catalog from './library/catalog.json' with {type:'json'}

const components=Object.values(library).filter(value=>value.icon)
assert.equal(components.length,10000)
assert.deepEqual(new Set(components.map(c=>c.icon.id)),new Set(catalog))
assert.equal(new Set(components.map(c=>c.icon.body)).size,10000)

// Run the real synthesis code without playing 10,000 sounds through the speakers.
let channels
globalThis.AudioContext=class {
  sampleRate=8000
  createBuffer(count,length){
    channels=Array.from({length:count},()=>new Float32Array(length))
    return {getChannelData:i=>channels[i]}
  }
  createBufferSource(){return {connect(){},stop(){},start(){}}}
}
for(const Icon of components){
  const {id}=Icon.icon
  for(const variant of library.VARIANTS){
    const svg=renderToStaticMarkup(createElement(Icon,{variant}))
    assert.match(svg,/<(path|circle|rect) /,id)
    assert.ok(!/NaN|undefined|<script/.test(svg),id)
  }
  channels=null
  library.playSound(Icon.icon)
  assert.equal(channels.length,2)
  for(const channel of channels){
    assert.ok(channel.some(x=>Math.abs(x)>.001),id)
    assert.ok(channel.every(x=>Math.abs(x)<=1),id)
  }
}
console.log('Validated 10,000 distinct drawings, 50,000 SVG renders and 10,000 stereo cues.')
