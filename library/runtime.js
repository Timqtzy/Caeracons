'use client'
import {parseDrawing} from './drawing.js'
import {createElement as h,forwardRef,useEffect,useRef,useImperativeHandle,useId,useCallback} from 'react'

export const VARIANTS=['outline','solid','duotone','glass','tonal']
const profiles=[
  ['ring',/bell|alarm|phone|clock|notification/,['rotate(0)','rotate(24deg)','rotate(-20deg)','rotate(13deg)','rotate(-7deg)','rotate(0)'],740,0,0.55,'50% 15%'],
  ['pulse',/heart|pulse|health|medical/,['scale(1)','scale(1.24)','scale(.96)','scale(1.14)','scale(1)'],130,-45,.45],
  ['launch',/rocket|plane|send|flight|airplane/,['none','translate(-6%,6%)','translate(23%,-23%)','none'],210,560,.54],
  ['snap',/camera|flash|lightning|bolt|photo/,['none','scale(.84)','scale(1.12)','none'],1250,-850,.24],
  ['spin',/spin|rotate|cycle|fan|refresh|settings|cog|gear|loader|wheel|windmill/,['rotate(0deg)','rotate(360deg)'],330,320,.68],
  ['left',/left|back|undo/,['none','translateX(-20%)','translateX(5%)','none'],540,-240,.35],
  ['right',/right|forward|redo|truck|bus|car-/,['none','translateX(20%)','translateX(-5%)','none'],300,300,.36],
  ['drop',/down|download|drop|rain/,['none','translateY(20%)','translateY(-5%)','none'],620,-340,.4],
  ['rise',/up|upload|balloon|cloud|bird/,['none','translateY(-24%)','translateY(4%)','none'],300,360,.42],
  ['groove',/music|headphone|audio|speaker|microphone/,['none','rotate(-9deg) scale(1.1)','rotate(9deg)','none'],440,50,.48],
  ['sparkle',/star|diamond|spark|gift|confetti|trophy/,['none','scale(.8) rotate(-14deg)','scale(1.2) rotate(12deg)','none'],880,400,.51],
  ['sway',/leaf|tree|flower|plant|feather|wind/,['none','rotate(17deg)','rotate(-12deg)','none'],480,-120,.7,'50% 95%'],
  ['shake',/lock|key|shield|door|safe/,['none','translateX(-7%)','translateX(7%)','translateX(-3%)','none'],215,-100,.28],
  ['flip',/file|book|mail|message|folder|note/,['none','perspective(100px) rotateY(-40deg)','perspective(100px) rotateY(12deg)','none'],520,100,.38],
  ['wiggle',/face|mood|animal|dog|cat|ghost|emoji|robot/,['none','rotate(-13deg)','rotate(11deg)','none'],335,200,.48],
  ['bounce',/./,['none','translateY(-15%) scale(1.08)','scale(1.08,.92)','none'],370,115,.42],
  ['tilt',/./,['none','rotate(-10deg) scale(.93)','rotate(8deg) scale(1.07)','none'],520,-190,.36],
  ['pop',/./,['none','scale(.82)','scale(1.16)','none'],280,210,.33]
]
export const EFFECTS=Object.freeze(['auto', ...profiles.map(([name])=>name), 'none'])

function cue(id){
  let seed=17
  for(const c of id) seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
  const index=profiles.findIndex(([,pattern])=>pattern.test(id))
  const group=index<15?index:15+seed%3
  const [,,frames,freq,sweep,seconds,origin='center']=profiles[group]
  return {group,frames,origin,seconds:seconds*(.9+seed%201/1000),freq:freq*(.92+seed%161/1000),sweep,seed}
}

function motionFor(id,effect){
  const preset=profiles.find(([name])=>name===effect)
  if(!preset)return cue(id)
  const [, ,frames, , ,seconds,origin='center']=preset
  return {frames,seconds,origin}
}

let audio,voice
export function stopSound(){
  if(voice){voice.stop();voice=null}
}
export function playSound({id},{volume=.55}={}){
  if(!globalThis.AudioContext || volume<=0)return
  audio??=new AudioContext()
  if(audio.state==='suspended') audio.resume().catch(()=>{})
  stopSound()
  const {group,freq,sweep,seconds,seed}=cue(id)
  const rate=audio.sampleRate
  const buffer=audio.createBuffer(2,Math.ceil(seconds*rate),rate)
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
  let phase=0,random=seed
  for(let i=0;i<left.length;i++){
    const u=i/left.length
    const t=group===1||group===9 ? u*2%1 : u
    const pitch=group===9 && u>.5 ? 1.5:1
    phase+=2*Math.PI*(freq+sweep*u)*pitch/rate
    const envelope=Math.min(1,t*80)*Math.exp(-4*t)*(1-t)
    random=(Math.imul(random,1664525)+1013904223)>>>0
    const noise=random/2147483648-1
    const tone=Math.sin(phase)+.3*Math.sin(phase*(group===0?2.71:2.01))
    const sample=.24*Math.min(1,volume)*envelope*(group===3?noise:group===2?.55*noise+.45*tone:tone)
    const pan=group===5?.35-u*.7:group===6?u*.7-.35:.18*Math.sin(u*6.28)
    left[i]=sample*(1-pan)
    right[i]=sample*(1+pan)
  }
  const source=audio.createBufferSource()
  source.buffer=buffer
  source.connect(audio.destination)
  source.onended=()=>{source.disconnect();if(voice===source)voice=null}
  voice=source
  source.start()
}

export function createIcon(data){
  const icon={...data,name:data.id[0].toUpperCase()+data.id.slice(1).replaceAll('-',' ')}
  Object.freeze(icon)
  let primary,filled
  const Icon=forwardRef(function CaeraIcon({
    size=24,variant='outline',glass,animation=false,effect='auto',duration,animate='hover',sound=false,volume,title,onPlay,...props
  },ref){
    const svg=useRef(null),motion=useRef(null)
    const uid='caera'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
    const stop=useCallback(()=>{motion.current?.cancel();motion.current=null},[])
    const enabled=animation===true && effect!=='none'
    const play=useCallback(()=>{
      if(sound)playSound(icon,{volume})
      if(enabled && svg.current && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
        stop()
        const {frames,origin,seconds}=motionFor(icon.id,effect)
        motion.current=svg.current.animate(frames.map(transform=>({transform,transformOrigin:origin})),{duration:Number.isFinite(duration)&&duration>0?duration:seconds*1000,easing:'ease-in-out'})
      }
      if(enabled||sound)onPlay?.()
    },[enabled,effect,duration,sound,volume,stop,onPlay])
    useImperativeHandle(ref,()=>({play,stop,get element(){return svg.current}}),[play,stop])
    const last=useRef(play)
    last.current=play
    useEffect(()=>{
      if(!enabled)stop()
      if(!(enabled||sound)||animate==='none')return
      const target=svg.current.closest('button,a,label,[role=button]')||svg.current
      const run=e=>{if(e?.type!=='focusin'||target.matches(':focus-visible'))last.current()}
      if(animate==='mount'){
        const frame=requestAnimationFrame(run)
        return ()=>cancelAnimationFrame(frame)
      }
      const events=animate==='click'?['click']:['pointerenter','focusin']
      events.forEach(e=>target.addEventListener(e,run))
      return ()=>events.forEach(e=>target.removeEventListener(e,run))
    },[animate,enabled,sound,stop,effect,duration])
    useEffect(()=>stop,[stop,effect,duration])
    const gradient=variant==='glass'||variant==='duotone'||variant==='tonal'
    const tint=variant==='glass'?glass:null
    const opacity=variant==='glass'
      ? (Number.isFinite(tint?.opacity)?Math.max(0,Math.min(1,tint.opacity)):.22)
      : variant==='duotone'?.42:.64
    const split=variant==='duotone'
    const defs=gradient?h('defs',null,
      h('linearGradient',{id:uid,x2:'0',y2:'1'},
        h('stop',{offset:split?'50%':'0%',stopColor:tint?.highlight??'currentColor',stopOpacity:opacity}),
        h('stop',{offset:split?'50%':'100%',stopColor:tint?.base??'currentColor'})
      )
    ):null
    const drawing=variant!=='outline'&&icon.solid
      ? (filled??=parseDrawing(icon.solid))
      : (primary??=parseDrawing(icon.body))
    const paths=drawing.map((attrs,key)=>{
      const path={...attrs,key}
      if(variant==='solid'&&!icon.solid&&icon.stroke&&path.strokeWidth==='2')path.strokeWidth='2.8'
      if(variant==='outline'&&!icon.stroke&&path.fill==='currentColor'){
        Object.assign(path,{fill:'none',stroke:'currentColor',strokeWidth:'1'})
      }
      if(gradient){
        if(path.fill==='currentColor')path.fill='url(#'+uid+')'
        if(path.stroke==='currentColor')path.stroke='url(#'+uid+')'
      }
      return h('path',path)
    })
    return h('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 24 24',width:size,height:size,
      'data-variant':variant,'data-icon':icon.id,...(title?{role:'img','aria-label':title}:{'aria-hidden':true}),
      ...props,ref:svg},defs,h('g',null,paths))
  })
  Object.defineProperty(Icon,'icon',{value:icon,enumerable:true})
  Icon.displayName=icon.name
  return Icon
}
