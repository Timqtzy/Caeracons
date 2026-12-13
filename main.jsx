import {ThemeButton,useTheme} from './Theme.jsx'
import PageViews from './PageViews.jsx'
import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import ids from './library/catalog.json'
import {EFFECTS, VARIANTS, playSound, stopSound} from './library/runtime.js'
import {lazy,Suspense} from 'react'
import {Search, X, Heart, LayoutGrid, Volume2, VolumeX, ChevronDown, Layers, WandSparkles, Shuffle, ChevronLeft, ChevronRight, ArrowUpRight, RotateCcw} from 'lucide-react'
import './style.css'
import Details from './Details.jsx'
import Palette, {initialPair,readableInk,GlassColors} from './Palette.jsx'

const pageSize=80
const groups=import.meta.glob('./library/generated/*.js')
const pending=new Map()
function load(group){
  if(!pending.has(group))pending.set(group,groups['./library/generated/'+group+'.js']().then(mod=>
    new Map(Object.entries(mod).map(([name,Icon])=>[Icon.icon.id,{name,Icon}]))))
  return pending.get(group)
}
const catalog=ids.map((id,i)=>({
  id,name:id[0].toUpperCase()+id.slice(1).replaceAll('-',' '),
  group:Math.floor(i/pageSize)
}))
const components=new Map()
function component({id,group}){
  if(!components.has(id))components.set(id,lazy(async()=>({default:(await load(group)).get(id).Icon})))
  return components.get(id)
}


function Tile({item,open, saved, toggle, sound, variant, effect, size, glass}) {
  const ref = useRef()
  const {name} = item
  const Icon=component(item)
  const play = () => ref.current?.play()
  return <article>
    <button className="tile" aria-label={'Play '+name} aria-haspopup="dialog" onClick={()=>open(item)}
      onPointerEnter={e=>{if(e.pointerType==='mouse') play()}}>
      <span><Suspense fallback={null}><Icon key={variant} ref={ref} animation={true} effect={effect} animate="none" variant={variant} glass={glass} size={size} sound={sound} volume={0.65}/></Suspense></span>
      <small title={name}>{name}</small>
    </button>
    <button className="save" aria-label={(saved?'Unsave ':'Save ')+name} aria-pressed={saved} onClick={toggle}>
      <Heart size={16} fill={saved?'currentColor':'none'}/>
    </button>
  </article>
}

function Pager({current,pages,navigate,total}){
  return <div className="pager">
    <span aria-live="polite">{current*pageSize+1}–{Math.min(total,(current+1)*pageSize)} of {total.toLocaleString('en-US')}</span>
    <button disabled={!current} onClick={()=>navigate(current-1)} aria-label="Previous page"><ChevronLeft/></button>
    <select aria-label="Page" value={current} onChange={e=>navigate(+e.target.value)}>
      {Array.from({length:pages},(_,i)=><option key={i} value={i}>Page {i+1}</option>)}
    </select>
    <button disabled={current+1>=pages} onClick={()=>navigate(current+1)} aria-label="Next page"><ChevronRight/></button>
  </div>
}

function App(){
  const [selection,setSelection]=useState(null)
  async function open(item){
    const group=await load(item.group)
    setSelection(group.get(item.id))
  }
  const [sound,setSound]=useState(false)
  const [saved,setSaved]=useState(()=>JSON.parse(localStorage.getItem('caeracons.saved')||'[]'))
  const [favorites,setFavorites]=useState(false)
  const [query,setQuery]=useState('')
  const [effect,setEffect]=useState('auto')
  const [variant,setVariant]=useState('outline')
  const [size,setSize]=useState(36)
  const theme=useTheme()
  const [customPair,setRegular]=useState(null)
  const regular=customPair??(theme.dark?['#fafafa','#151515']:initialPair)
  const [glass,setGlass]=useState({})
  const isGlass=variant==='glass'
  const pair=isGlass?[glass.base??regular[0],regular[1]]:regular
  const [color,background]=pair
  const [editing,setEditing]=useState(false)
  const paletteButton=useRef(null)
  const [order,setOrder]=useState(catalog)
  const input=useRef()
  useEffect(()=>{
    function focusSearch(event){
      if(event.key!=='/'||event.altKey||event.metaKey||event.ctrlKey||document.querySelector('dialog[open]')||event.target.closest('input,select,textarea,[contenteditable]'))return
      event.preventDefault()
      input.current.focus()
    }
    window.addEventListener('keydown',focusSearch)
    return ()=>window.removeEventListener('keydown',focusSearch)
  },[])
  const [page,setPage]=useState(0)
  const visible=order.filter(icon=>(!favorites||saved.includes(icon.id)) &&
    [icon.name,icon.id].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const pages=Math.ceil(visible.length/pageSize)
  const current=Math.max(0,Math.min(page,pages-1))
  function navigate(index){
    setPage(index)
    document.querySelector('.tools').scrollIntoView({block:'start'})
  }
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
    setOrder(next);setPage(0)
  }
  function toggleSound(){
    if(sound) stopSound()
    else playSound({id:'bell'},{variant,volume:0.5})
    setSound(!sound)
  }
  return <>
    <header><nav><strong><img src="/mark.svg" alt="" width="31"/>Caeracons</strong>
      <a className="active-link" href="/" aria-current="page">Icons</a>
      <a className="docs-link" href="/docs/">Docs</a>
      <a className="repo-link" href="https://github.com/Timqtzy/Caeracons" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a>
      <ThemeButton {...theme}/>
      <button className="sound" aria-pressed={sound} onClick={toggleSound}>
        {sound?<Volume2/>:<VolumeX/>}Sound {sound?'on':'off'}<i/>
      </button>
    </nav></header>
    <main>
      <section className="hero">
        <div><h1>Icon library</h1>
        <p>Explore 10,000 animated icons with optional sound. <span>Click an icon to customize and export.</span></p><PageViews/></div>
        <img src="/play.svg" alt=""/>
      </section>
      <section className="tools" aria-label="Customize icons">
        <label className="search"><Search/><input ref={input} type="text" placeholder="Search icons..." aria-label="Search icons" value={query} onChange={e=>{setPage(0);setQuery(e.target.value)}} onKeyDown={e=>{if(e.key==='Escape')setQuery('');setPage(0)}}/>
        {!query&&<kbd>/</kbd>}
        {query&&<button aria-label="Clear search" onClick={()=>{setQuery('');setPage(0);input.current.focus()}}><X/></button>}</label>
        <label className="style"><Layers/>{variant}<ChevronDown size={16}/>
          <select aria-label="Icon style" value={variant} onChange={e=>setVariant(e.target.value)}>
            {VARIANTS.map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}
          </select>
        </label>
        <label className="style effect" title="Animation effect">
          <WandSparkles/>{effect==='auto'?'Auto motion':effect==='none'?'No motion':effect}<ChevronDown size={16}/>
          <select aria-label="Animation effect" value={effect} onChange={e=>setEffect(e.target.value)}>
            {EFFECTS.map(v=><option key={v} value={v}>{v==='auto'?'Auto motion':v==='none'?'No motion':v[0].toUpperCase()+v.slice(1)}</option>)}
          </select>
        </label>
        <label className="size"><input type="range" min="20" max="56" step="2" aria-label="Icon size" value={size} onChange={e=>setSize(+e.target.value)} style={{'--progress':(size-20)/36*100+'%'}}/>{size}px</label>
        {!isGlass&&<button className="custom-colors" title="Preview colors" aria-label="Preview colors" ref={paletteButton}
          aria-expanded={editing} aria-controls="preview-colors" onClick={()=>setEditing(!editing)}>
          <i style={{background:color}}/>Color<ChevronDown size={16}/>
        </button>}
        <button className="reset" title="Reset appearance and order" aria-label="Reset appearance and order" onClick={()=>{setSize(36);setRegular(null);setGlass({});setVariant('outline');setEffect('auto');setOrder(catalog)}}><RotateCcw/></button>
      </section>
      {isGlass&&<GlassColors config={glass} setConfig={setGlass} base={color} background={background}
        setBackground={bg=>setRegular([regular[0],bg])}/>}
      {!isGlass&&editing&&<Palette pair={pair} apply={setRegular} close={()=>{setEditing(false);paletteButton.current.focus()}}/>}
      <div className="collection-bar">
      <div className="tabs">
        <button aria-pressed={!favorites} onClick={()=>{setFavorites(false);setPage(0)}}><LayoutGrid/>All icons <b>{catalog.length.toLocaleString('en-US')}</b></button>
        <button aria-pressed={favorites} onClick={()=>{setFavorites(true);setPage(0)}}><Heart/>Favorites <b>{saved.length}</b></button>
        <button title="Shuffle" aria-label="Shuffle" disabled={visible.length<2} onClick={shuffle}><Shuffle/><span>Shuffle</span></button>
      </div>
      {!!pages&&<Pager {...{current,pages,navigate,total:visible.length}}/>}
      </div>
      <section className="grid" aria-label="Icons" style={{'--ink':color,'--paper':background,'--caption':readableInk(background)}}>
        {visible.slice(current*pageSize,(current+1)*pageSize).map(item=><Tile key={item.id} open={open} {...{item,variant,effect,size,sound,glass:isGlass?glass:undefined}} saved={saved.includes(item.id)} toggle={()=>toggle(item.id)}/>)}
      </section>
      {pages>1&&<Pager {...{current,pages,navigate,total:visible.length}}/>}
      {!visible.length&&<div className="empty">{favorites&&!saved.length?'Tap the heart on an icon to save it here.':'No icons found.'}
        <button onClick={()=>{setFavorites(false);setQuery('');setPage(0)}}>Show all icons</button></div>}
    </main>
    {selection&&<Details selection={selection} initial={{variant,color,background,include:!!customPair&&background!=='#ffffff',size,effect,sound,glass}}
      onClose={()=>setSelection(null)}/>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
