import React, {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import * as icons from 'caeracons'
import {VARIANTS, playSound, stopSound} from 'jiggicons'
import {Search, X, Heart, LayoutGrid, Volume2, VolumeX, ChevronDown, Layers, Shuffle, Check, RotateCcw} from 'lucide-react'
import './style.css'

const first = 'Bell Heart Rocket Ghost Camera Headphones Star Gift Airplane EmojiLaugh Bot Flash Leaf MusicNote2 Balloon Confetti'.split(' ')
const catalog = [...new Set([...first, ...Object.keys(icons)])].map(key=>icons[key]).filter(i=>i.icon)
const colors = {Ink:'#262433',Violet:'#7956ec',Blue:'#3985f7',Mint:'#14ab87',Orange:'#fa8839',Pink:'#ed5887'}

function Tile({Icon, saved, toggle, sound, variant, size, color}) {
  const ref = useRef()
  const {name} = Icon.icon
  const play = () => ref.current.play()
  return <article>
    <button className="tile" aria-label={'Play '+name} onClick={play}
      onPointerEnter={e=>{if(e.pointerType==='mouse') play()}}>
      <span style={{color}}><Icon key={variant} ref={ref} animation={true} animate="none" variant={variant} size={size} sound={sound} volume={0.65}/></span>
      {name}
    </button>
    <button className="save" aria-label={(saved?'Unsave ':'Save ')+name} aria-pressed={saved} onClick={toggle}>
      <Heart size={16} fill={saved?'currentColor':'none'}/>
    </button>
  </article>
}

function App(){
  const [sound,setSound]=useState(false)
  const [saved,setSaved]=useState(()=>JSON.parse(localStorage.getItem('caeracons.saved')||'[]'))
  const [favorites,setFavorites]=useState(false)
  const [query,setQuery]=useState('')
  const [variant,setVariant]=useState('outline')
  const [size,setSize]=useState(36)
  const [color,setColor]=useState(colors.Ink)
  const [order,setOrder]=useState(catalog)
  const input=useRef()
  const visible=order.filter(({icon})=>(!favorites||saved.includes(icon.id)) &&
    [icon.name,icon.category,icon.id].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  function toggle(id){
    const next=saved.includes(id)?saved.filter(s=>s!==id):[...saved,id]
    localStorage.setItem('caeracons.saved',JSON.stringify(next))
    setSaved(next)
  }
  function shuffle(){
    const next=[...order]
    for(let i=next.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[next[i],next[j]]=[next[j],next[i]]
    }
    setOrder(next)
  }
  function toggleSound(){
    if(sound) stopSound()
    else playSound(icons.Bell.icon,{variant,volume:0.5})
    setSound(!sound)
  }
  return <>
    <header><nav><strong><img src="/mark.svg" alt="" width="38"/>Caeracons</strong>
      <button className="sound" aria-pressed={sound} onClick={toggleSound}>
        {sound?<Volume2/>:<VolumeX/>}Sound {sound?'on':'off'}<i/>
      </button>
    </nav></header>
    <main>
      <section className="hero">
        <div><h1>Icon playground<span>.</span></h1>
        <p>Hover or tap to animate. Turn on sound to hear each icon.</p></div>
        <img src="/play.svg" alt=""/>
      </section>
      <section className="tools" aria-label="Customize icons">
        <label className="search"><Search/><input ref={input} type="text" placeholder="Search icons..." aria-label="Search icons" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQuery('')}}/>
        {query&&<button aria-label="Clear search" onClick={()=>{setQuery('');input.current.focus()}}><X/></button>}</label>
        <label className="style"><Layers/>{variant}<ChevronDown size={16}/>
          <select aria-label="Icon style" value={variant} onChange={e=>setVariant(e.target.value)}>
            {VARIANTS.map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}
          </select>
        </label>
        <label className="size"><input type="range" min="20" max="56" step="2" aria-label="Icon size" value={size} onChange={e=>setSize(+e.target.value)} style={{'--progress':(size-20)/36*100+'%'}}/>{size}px</label>
        <div className="colors">{Object.entries(colors).map(([name,c])=>
          <button key={name} title={name} aria-label={name} aria-pressed={c===color} onClick={()=>setColor(c)} style={{background:c,color:c}}>{c===color&&<Check size={14} strokeWidth={3} color="white"/>}</button>)}</div>
        <button className="reset" title="Reset appearance and order" aria-label="Reset appearance and order" onClick={()=>{setSize(36);setColor(colors.Ink);setVariant('outline');setOrder(catalog)}}><RotateCcw/></button>
      </section>
      <div className="tabs">
        <button aria-pressed={!favorites} onClick={()=>setFavorites(false)}><LayoutGrid/>All icons <b>{catalog.length}</b></button>
        <button aria-pressed={favorites} onClick={()=>setFavorites(true)}><Heart/>Favorites <b>{saved.length}</b></button>
        <button title="Shuffle" aria-label="Shuffle" disabled={visible.length<2} onClick={shuffle}><Shuffle/><span>Shuffle</span></button>
      </div>
      <section className="grid" aria-label="Icons">
        {visible.map(Icon=><Tile key={Icon.icon.id} {...{Icon,variant,size,sound,color}} saved={saved.includes(Icon.icon.id)} toggle={()=>toggle(Icon.icon.id)}/>)}
      </section>
      {!visible.length&&<div className="empty">{favorites&&!saved.length?'Tap the heart on an icon to save it here.':'No icons found.'}
        <button onClick={()=>{setFavorites(false);setQuery('')}}>Show all icons</button></div>}
    </main>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
