import React,{useEffect,useRef,useState} from 'react'
import {Check,ChevronDown,Copy,Download,Maximize2,Minimize2,Play,SlidersHorizontal,X} from 'lucide-react'
import {EFFECTS,VARIANTS} from './library/runtime.js'
import './details.css'

function reactCode(name,props,full){
  const attrs=Object.entries(props).filter(([,v])=>v!==undefined).map(([key,value])=>
    key+'='+(typeof value==='string'?JSON.stringify(value):'{'+JSON.stringify(value)+'}'))
  const tag=['<'+name,...attrs.map(a=>'  '+a),'/>'].join('\n')
  if(!full)return tag
  return ["'use client'", "import { "+name+" } from '@caeracons/react'",'',
    'export default function '+name+'Preview() {','  return (',
    ...tag.split('\n').map(line=>'    '+line),'  )','}'].join('\n')
}

function serialize(element,size,background){
  const svg=element.cloneNode(true)
  svg.setAttribute('width',size)
  svg.setAttribute('height',size)
  svg.removeAttribute('style')
  if(background){
    const rect=document.createElementNS(svg.namespaceURI,'rect')
    rect.setAttribute('width','24')
    rect.setAttribute('height','24')
    rect.setAttribute('fill',background)
    svg.prepend(rect)
  }
  return new XMLSerializer().serializeToString(svg)
}

async function download(id,format,svg,url,size){
  let file=new Blob([svg],{type:'image/svg+xml'})
  if(format==='png'){
    const image=new Image()
    image.src=url
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    canvas.getContext('2d').drawImage(image,0,0,size,size)
    file=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  }
  const link=document.createElement('a')
  link.href=URL.createObjectURL(file)
  link.download=id+'.'+format
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export default function Details({selection,initial,onClose}){
  const {Icon,name}=selection
  const dialog=useRef(null),preview=useRef(null),menu=useRef(null)
  const [expanded,setExpanded]=useState(false)
  const [editing,setEditing]=useState(false)
  const [full,setFull]=useState(true)
  const [status,setStatus]=useState('')
  const [manual,setManual]=useState('')
  const [settings,setSettings]=useState({...initial,trigger:'hover',include:initial.background!=='#ffffff'})
  const {variant,color,background,size,effect,trigger,sound,glass,include}=settings
  const update=patch=>{setSettings(prev=>({...prev,...patch}));setManual('');setStatus('')}
  const props={size,variant,color,glass:variant==='glass'?{highlight:glass.highlight??color,base:color,opacity:glass.opacity??.22}:undefined,
    animation:effect!=='none',effect,animate:trigger,sound,volume:sound?.65:undefined,
    style:include?{backgroundColor:background}:undefined}
  const code=reactCode(name,props,full)
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    preview.current.play()
    return ()=>el.close()
  },[])
  useEffect(()=>{
    if(!status)return
    const timer=setTimeout(()=>setStatus(''),2500)
    return ()=>clearTimeout(timer)
  },[status])
  async function action(kind){
    menu.current.open=false
    setManual('')
    const svg=serialize(preview.current.element,size,include?background:null)
    const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    if(kind==='png'||kind==='svg'){
      try{
        await download(Icon.icon.id,kind,svg,url,size)
        setStatus(kind.toUpperCase()+' downloaded')
      }catch{setStatus('Download failed. Try Copy SVG.')}
      return
    }
    const text=kind==='SVG'?svg:kind==='Data URL'?url:kind==='Install command'?'pnpm add @caeracons/react':code
    try{
      await navigator.clipboard.writeText(text)
      setStatus(kind+' copied')
    }catch{
      setManual(text)
      setStatus('Select and copy the text below.')
    }
  }
  return <dialog className={'details'+(expanded?' expanded':'')} ref={dialog} aria-labelledby="detail-name"
    onCancel={onClose} onClick={e=>{
      if(!menu.current.contains(e.target))menu.current.open=false
      if(e.target===dialog.current)onClose()
    }}>
    <div className="detail-inner">
      <div className="detail-head">
        <h2 id="detail-name">{Icon.icon.id}</h2>
        <button aria-label="Edit settings" aria-pressed={editing} onClick={()=>setEditing(!editing)}><SlidersHorizontal/><span>Configure</span></button>
        <button aria-label={expanded?'Restore size':'Expand preview'} onClick={()=>setExpanded(!expanded)}>{expanded?<Minimize2/>:<Maximize2/>}</button>
        <button aria-label="Close icon details" onClick={onClose}><X/></button>
      </div>
      <div className="detail-main">
        <button className="artboard" aria-label="Replay preview" style={{backgroundColor:background}} onClick={()=>preview.current.play()}>
          <Icon {...props} ref={preview} size={expanded?192:112} animate="none" style={undefined}/>
        </button>
        <div className="detail-actions">
          <div className="detail-meta"><b>{variant}</b><b>{size}px</b><b>{effect==='none'?'Static':effect==='auto'?'Auto motion':effect}</b><b>Sound {sound?'on':'off'}</b></div>
          <div className="detail-buttons">
            <button className="primary" onClick={()=>preview.current.play()}><Play size={16}/>See in action</button>
            <div className="split-export">
              <button onClick={()=>action('SVG')}>Copy SVG</button>
              <details ref={menu}>
                <summary aria-label="More export options"><ChevronDown size={16}/></summary>
                <div className="export-menu">
                  <button onClick={()=>action('Data URL')}><Copy size={16}/>Copy Data URL</button>
                  <button onClick={()=>action('svg')}><Download size={16}/>Download SVG</button>
                  <button onClick={()=>action('png')}><Download size={16}/>Download PNG</button>
                </div>
              </details>
            </div>
          </div>
          <label className="include"><input type="checkbox" checked={include} onChange={e=>update({include:e.target.checked})}/>Include background in exports</label>
          <div className="detail-note">SVG and PNG are static. Use React for motion and sound.</div>
        </div>
      </div>
      {editing&&<section className="detail-edit" aria-label="Icon settings">
        <label>Style<select value={variant} onChange={e=>update({variant:e.target.value})}>{VARIANTS.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Size (px)<select value={size} onChange={e=>update({size:+e.target.value})}>{[...new Set([16,20,24,32,36,48,64,96,128,256,512,initial.size])].sort((a,b)=>a-b).map(n=><option key={n}>{n}</option>)}</select></label>
        <label>Effect<select value={effect} onChange={e=>update({effect:e.target.value})}>{EFFECTS.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Trigger<select value={trigger} onChange={e=>update({trigger:e.target.value})}><option>hover</option><option>click</option><option>mount</option></select></label>
        <label>Icon color<input type="color" value={color} onChange={e=>update({color:e.target.value})}/></label>
        <label>Background<input type="color" value={background} onChange={e=>update({background:e.target.value,include:true})}/></label>
        {variant==='glass'&&<>
          <label>Highlight<input type="color" value={glass.highlight??color} onChange={e=>update({glass:{...glass,highlight:e.target.value}})}/></label>
          <label>Opacity {Math.round((glass.opacity??.22)*100)}%<input type="range" min="0" max="100" value={Math.round((glass.opacity??.22)*100)} onChange={e=>update({glass:{...glass,opacity:+e.target.value/100}})}/></label>
        </>}
        <label className="include"><input type="checkbox" checked={sound} onChange={e=>update({sound:e.target.checked})}/>Sound</label>
      </section>}
      <div className="snippet">
        <div className="snippet-head">
          <button aria-pressed={full} onClick={()=>{setFull(true);setManual('');setStatus('')}}>React component</button>
          <button aria-pressed={!full} onClick={()=>{setFull(false);setManual('');setStatus('')}}>JSX only</button>
          <button onClick={()=>action('JSX')}>{status==='JSX copied'?<Check size={16}/>:<Copy size={16}/>}Copy JSX</button>
        </div>
        <pre tabIndex={0}><code>{code}</code></pre>
      </div>
      <div className="detail-foot"><button className="install-command" aria-label="Copy install command" onClick={()=>action('Install command')}><code>pnpm add @caeracons/react</code><Copy size={14}/></button><span role="status">{status}</span></div>
      {manual&&<textarea aria-label="Copy manually" readOnly value={manual} autoFocus onFocus={e=>e.target.select()}/>}
    </div>
  </dialog>
}
