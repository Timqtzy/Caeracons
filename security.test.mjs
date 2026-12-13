import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as icons from '@caeracons/react'
import {parseDrawing} from './library/drawing.js'
import {loadFavorites,saveFavorites,loadPairs} from './preferences.js'
import {viewerApi} from './viewers.js'

test('the public entry point exposes immutable drawings without a raw SVG factory',()=>{
  assert.equal('createIcon' in icons,false)
  assert.ok(Object.isFrozen(icons.Bell.icon))
  assert.throws(()=>{icons.Bell.icon.body='changed'},TypeError)
  assert.throws(()=>{icons.Bell.icon={}},TypeError)
  const runtime=readFileSync('library/runtime.js','utf8')
  assert.doesNotMatch(runtime,/dangerouslySetInnerHTML|\.innerHTML\b/)
})

test('allow only supported paths, group inheritance and safe presentation attributes',()=>{
  assert.deepEqual(parseDrawing('<g fill="currentColor"><path d="M0 0Z"/></g>'),
    [{fill:'currentColor',d:'M0 0Z'}])
  for(const invalid of [
    null,{},'', '<script/>','<use/>','<image/>','<foreignObject/>',
    '<g><path d="M0 0"/>','<path d="M0 0"/>extra','<path d="M0 0" onclick=""/>',
    '<path d="M0 0" style=""/>','<path fill="url(#paint)" d="M0 0"/>',
    '<path d="M0 0" d="M1 1"/>','<path d="M0 &amp;"/>','<path d="M0 0" href=""/>',
  ])assert.throws(()=>parseDrawing(invalid),/Unsupported SVG drawing/)
})

test('discard corrupt preferences while preserving valid favorites and colors',t=>{
  let raw
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem(){return raw},setItem(){throw Error('storage unavailable')}
  }})
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous)
    else delete globalThis.localStorage
  })
  for(raw of ['{','null','{}','42','"bell"',' '.repeat(512001)]){
    assert.equal(loadFavorites(['bell']).size,0)
    assert.deepEqual(loadPairs(),[])
  }
  raw=JSON.stringify(['bell','bell',null,{},'unlisted',['#aaaaaa','#FFFFFF'],[['#aaaaaa'],'#bbbbbb']])
  const saved=loadFavorites(['bell'])
  assert.deepEqual([...saved],['bell'])
  assert.doesNotThrow(()=>saveFavorites(saved))
  assert.deepEqual(loadPairs(),[['#aaaaaa','#FFFFFF']])
})

function request(handle,peer,real){
  const req={url:'/api/viewers',method:'POST',socket:{remoteAddress:peer},
    headers:{'x-page-view':'1','x-real-ip':real}}
  const res={setHeader(){},writeHead(status,headers){Object.assign(this,{status,headers});return this},
    end(body){if(body)this.total=JSON.parse(body).total}}
  handle(req,res)
  return res
}

test('reject excess views before incrementing and ignore untrusted client headers',()=>{
  let time=0
  const api=viewerApi(':memory:',{now:()=>time})
  for(let i=1;i<=30;i++)assert.equal(request(api,'127.0.0.1').total,i)
  const limited=request(api,'127.0.0.1','192.0.2.1')
  assert.equal(limited.status,429)
  assert.equal(limited.headers['Retry-After'],60)
  assert.equal(request(api,'192.0.2.2').total,31)
  time=60000
  assert.equal(request(api,'127.0.0.1').total,32)
})

test('only a configured local proxy can supply client addresses, with a global cap',()=>{
  const api=viewerApi(':memory:',{trustProxy:true,now:()=>0})
  for(let i=1;i<=30;i++)request(api,'192.0.2.1','192.0.2.'+i)
  assert.equal(request(api,'192.0.2.1','192.0.2.90').status,429)
  for(let i=0;i<2970;i++){
    assert.equal(request(api,'127.0.0.1','198.51.100.'+(2+Math.floor(i/30))).status,200)
  }
  assert.equal(request(api,'127.0.0.1','198.51.100.200').status,429)
})
