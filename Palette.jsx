import React, {useState} from 'react'
import {ArrowLeftRight, Bookmark, Check, RotateCcw, X} from 'lucide-react'
import './palette.css'

export const initialPair=['#262433','#ffffff']
const themes=[
  ['Midnight','#c4b5fd','#191631'],['Lagoon','#5eead4','#083344'],
  ['Citrus','#fded77','#283717'],['Peach','#9a3412','#ffedd5'],
  ['Berry','#a01452','#fce7f3'],['Frost','#1459ab','#e0f2fe']
]
const storageKey='caeracons.palettes'
const isHex=value=>/^#[a-f0-9]{6}$/i.test(value)
function loadPairs(){
  try{
    const items=JSON.parse(localStorage.getItem(storageKey))
    return items.filter(p=>Array.isArray(p)&&p.length===2&&p.every(isHex))
  }catch{return []}
}
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(part=>{
    const v=parseInt(part,16)/255
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
  })
  return .2126*r+.7152*g+.0722*b
}
export function readableInk(hex){
  return luminance(hex)>.179?'#111119':'#ffffff'
}
function ColorField({name,value,change}){
  const [draft,setDraft]=useState(null)
  function edit(text){
    setDraft(text)
    const hex='#'+text.trim().replace(/^#/,'').toLowerCase()
    if(isHex(hex))change(hex)
  }
  function finish(){
    const short=draft?.trim().match(/^#?([a-f\d]{3})$/i)
    if(short)change('#'+[...short[1]].map(c=>c+c).join('').toLowerCase())
    setDraft(null)
  }
  return <div className="color-field">
    <span>{name}</span>
    <div>
      <input type="color" aria-label={name+' color'} value={value} onChange={e=>change(e.target.value)}/>
      <input type="text" aria-label={name+' hex'} spellCheck={false} value={draft??value.toUpperCase()}
        onFocus={e=>e.target.select()} onChange={e=>edit(e.target.value)} onBlur={finish}
        onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}/>
    </div>
  </div>
}
function Sample({name,fg,bg,apply,selected}){
  return <button className="sample" title={name} aria-label={name} aria-pressed={selected}
    onClick={()=>apply([fg,bg])} style={{background:bg,color:fg}}>
    <span style={{background:fg}}>{selected&&<Check size={14} color={readableInk(fg)}/>}</span>
  </button>
}
export default function Palette({pair,apply,close}){
  const [fg,bg]=pair
  const [saved,setSaved]=useState(loadPairs)
  const [error,setError]=useState(false)
  const active=([a,b])=>a===fg&&b===bg
  const stored=saved.some(active)
  const [low,high]=pair.map(luminance).sort((a,b)=>a-b)
  const ratio=(high+.05)/(low+.05)
  function toggle(){
    const next=stored?saved.filter(p=>!active(p)):[pair,...saved]
    try{
      localStorage.setItem(storageKey,JSON.stringify(next))
      setSaved(next)
      setError(false)
    }catch{setError(true)}
  }
  return <section className="palette" id="preview-colors" aria-label="Preview colors">
    <div className="color-head">
      <h2>Preview colors</h2>
      <button onClick={()=>apply(initialPair)}><RotateCcw size={14}/>Reset colors</button>
      <button aria-label="Close preview colors" onClick={close}><X size={16}/></button>
    </div>
    <div className="color-row">
      <div className="fields">
        <ColorField name="Icon" value={fg} change={c=>apply([c,bg])}/>
        <button className="swap" aria-label="Swap colors" title="Swap colors" onClick={()=>apply([bg,fg])}><ArrowLeftRight/></button>
        <ColorField name="Background" value={bg} change={c=>apply([fg,c])}/>
      </div>
      <div className="theme-list">{themes.map(([name,a,b])=>
        <Sample key={name} name={name} fg={a} bg={b} apply={apply} selected={active([a,b])}/>)}</div>
      <output className={ratio<3?'low':''}>{ratio<3?'Low contrast':'Contrast'} {ratio.toFixed(2)}:1</output>
      <button className="save-pair" onClick={toggle} aria-pressed={stored}><Bookmark size={16} fill={stored?'currentColor':'none'}/>{stored?'Unsave pair':'Save pair'}</button>
    </div>
    {error&&<div role="alert">Could not save colors in this browser.</div>}
    {saved.length>0&&<div className="saved-pairs">Saved
      {saved.map(([a,b])=><Sample key={a+b} name={a+' on '+b} fg={a} bg={b} apply={apply} selected={active([a,b])}/>)}
    </div>}
  </section>
}

const glassPresets=[
  ['Glacier','#67e8f9','#4338ca'],
  ['Orchid','#f9a8d4','#7c3aed'],
  ['Sunset','#fde047','#e11d48'],
  ['Jade','#99f6e4','#047857']
]

export function GlassColors({config,setConfig,base,background,setBackground}){
  const {highlight=base,opacity=.22}=config
  return <section className="glass-panel" aria-label="Glass colors">
    <div className="glass-heading">
      <h2>Glass colors</h2>
      <button onClick={()=>setConfig({})}><RotateCcw size={14}/>Reset glass</button>
    </div>
    <div className="glass-controls">
      <div className="fields">
        <ColorField name="Highlight" value={highlight} change={c=>setConfig({...config,highlight:c})}/>
        <button className="swap" aria-label="Swap glass colors" title="Swap glass colors"
          onClick={()=>setConfig({base:highlight,highlight:base,opacity})}><ArrowLeftRight/></button>
        <ColorField name="Base" value={base} change={c=>setConfig({...config,base:c})}/>
        <ColorField name="Background" value={background} change={setBackground}/>
      </div>
      <div className="glass-opacity">
        <div>Highlight opacity <b>{Math.round(opacity*100)}%</b></div>
        <input type="range" aria-label="Highlight opacity" min="0" max="100" value={Math.round(opacity*100)}
          style={{'--progress':opacity*100+'%'}} onChange={e=>setConfig({...config,opacity:Number(e.target.value)/100})}/>
      </div>
      <div className="glass-presets">
        {glassPresets.map(([name,top,bottom])=><button key={name} aria-label={name} title={name}
          aria-pressed={highlight===top&&base===bottom&&opacity===.8}
          style={{background:'linear-gradient('+top+'cc,'+bottom+')'}}
          onClick={()=>setConfig({highlight:top,base:bottom,opacity:.8})}>
          {highlight===top&&base===bottom&&opacity===.8&&<Check size={16} color="white"/>}
        </button>)}
      </div>
      <div className="glass-chip" title="Current gradient" style={{background}}>
        <div style={{background:'linear-gradient('+highlight+Math.round(opacity*255).toString(16).padStart(2,'0')+','+base+')'}}/>
      </div>
    </div>
  </section>
}
