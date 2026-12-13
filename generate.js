import {parseDrawing} from './library/drawing.js'
import {icons as tabler} from '@iconify-json/tabler'
import {icons as mdi} from '@iconify-json/mdi'
import {mkdirSync, writeFileSync, readFileSync, copyFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const old = JSON.parse(readFileSync('legacy.json'))
const entries = []
const names = new Set(), shapes = new Set(), ids = new Set()
const valid = item => item && !item.hidden && !/<defs|<use|\bid=/.test(item.body) ? item.body : null
const camel = id => id.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join('').replace(/^(?=\d)/,'Icon')
const aliases = {saved:'bookmark-check', 'music-note-2':'music', 'weather-moon':'moon', airplane:'plane', bot:'robot', earth:'world',food:'tools-kitchen-2', emoji:'mood-smile', money:'cash', 'puzzle-piece':'puzzle',gas:'gas-station','emoji-laugh':'mood-happy', megaphone:'bullhorn',flash:'bolt', drop:'droplet', cart:'shopping-cart', 'toggle-left':'toggle-left', headset:'headset', 'ice-cream':'ice-cream', sailboat:'sailboat', dumbbell:'barbell', flashlight:'flashlight'}
function add(id,slug=id) {
  if(entries.length===10000 || ids.has(id)) return
  const line=valid(tabler.icons[slug]) || valid(mdi.icons[slug+'-outline'])
  const filled=valid(tabler.icons[slug+'-filled']) || valid(mdi.icons[slug])
  const body=line||filled
  if(!body || shapes.has(body)) return
  const key=old[id]||camel(id)
  if(names.has(key)) return
  assert.match(key,/^[A-Z][A-Za-z0-9]*$/)
  names.add(key);shapes.add(body);ids.add(id)
  entries.push({key,id,body,solid:line && filled!==line ? filled : null, stroke:body.includes('stroke="currentColor"')})
}
const front='bell heart rocket ghost camera headphones star gift airplane emoji-laugh bot flash leaf music-note-2 balloon confetti'.split(' ')
for(const id of new Set([...front,...Object.keys(old)])){
  add(id)
  if(!ids.has(id)&&aliases[id]) add(id,aliases[id])
  if(!ids.has(id)) console.log('Missing',id)
}
const candidates=[...new Set([...Object.keys(tabler.icons).map(k=>k.replace(/-filled$/,'')),...Object.keys(mdi.icons).map(k=>k.replace(/-outline$/,''))])].sort()
for(const id of candidates.filter(x=>!x.startsWith('brand-'))) add(id)
for(const id of candidates) add(id)
console.log(entries.length,'unique drawings')
assert.equal(entries.length,10000)
for(const name of Object.values(old)) assert.ok(names.has(name),name)
mkdirSync('library/generated',{recursive:true})
let types=readFileSync('library/types.txt','utf8')
let index="'use client'\nexport {VARIANTS,EFFECTS,playSound,stopSound} from './runtime.js'\n"
const catalog=[]
for(let i=0;i<entries.length;i+=80){
  const page=entries.slice(i,i+80)
  const group=i/80
  let src="import {createIcon} from '../runtime.js'\n"
  for(const {key,...icon} of page){
    for(const drawing of [icon.body,icon.solid]){
      if(drawing!==null){
        try{parseDrawing(drawing)}
        catch(cause){throw new Error('Invalid artwork for '+icon.id,{cause})}
      }
    }
    catalog.push(icon.id)
    src+='export const '+key+' = /* @__PURE__ */ createIcon('+JSON.stringify(icon)+')\n'
    types+='export declare const '+key+': IconComponent\n'
  }
  writeFileSync('library/generated/'+group+'.js',src)
  index+="export * from './generated/"+group+".js'\n"
}
writeFileSync('library/catalog.json', JSON.stringify(catalog))
writeFileSync('library/index.js',index)
writeFileSync('library/index.d.ts',types)
for(const name of ['tabler','mdi','Apache-2.0'])copyFileSync('library/LICENSE-'+name+'.txt','public/LICENSE-'+name+'.txt')
copyFileSync('LICENSE','public/LICENSE-caeracons.txt')
