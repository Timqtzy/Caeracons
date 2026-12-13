import { build } from 'vite'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

for (const expected of [['bell'], ['bell','heart']]) {
  const names = expected.map(name => name[0].toUpperCase()+name.slice(1))
  const result = await build({
    configFile:false, logLevel:'error', publicDir:false,
    plugins:[{
      name:'sample-website',
      resolveId(id){ if(id==='sample.js') return process.cwd()+'/sample.js' },
      load(id){ if(id.endsWith('/sample.js')) return 'import {'+names+'} from "@caeracons/react"; window.used = ['+names+']' }
    }],
    build:{write:false, rolldownOptions:{input:'sample.js', external:['react']}}
  })
  const chunks = [result].flat().flatMap(r=>r.output).filter(c=>c.type==='chunk')
  const included=chunks.flatMap(c=>[...c.code.matchAll(/\bid:[\x60"']([a-z0-9-]+)[\x60"']/g)].map(m=>m[1])).sort()
  console.log('Included',included.length,included.slice(0,5),'gzip bytes excluding React',chunks.reduce((n,c)=>n+gzipSync(c.code).length,0))
  assert.ok(chunks.some(c=>c.code.includes("AudioContext")))
  assert.deepEqual(chunks.flatMap(c=>c.imports),['react'])
  assert.deepEqual(included,expected)
}
