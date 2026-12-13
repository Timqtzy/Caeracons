import PageViews from '../PageViews.jsx'
import React from 'react'
import {createRoot} from 'react-dom/client'
/* live example */

createRoot(document.getElementById('ring-demo')).render(<RingBell/>)
createRoot(document.getElementById('page-views')).render(<PageViews/>)
const input=document.querySelector('input[type=search]')
const results=document.getElementById('results')
const sections=[...document.querySelectorAll('article section')].map(section=>({
  section,link:document.querySelector('nav a[href="#'+section.id+'"]'),
  text:section.textContent.toLowerCase()
}))
function highlight(){
  const visible=sections.filter(x=>!x.section.hidden)
  const active=visible.filter(x=>x.section.getBoundingClientRect().top<145).at(-1)??visible[0]
  for(const item of sections){
    if(item===active)item.link.setAttribute('aria-current','location')
    else item.link.removeAttribute('aria-current')
  }
}
function search(){
  const term=input.value.trim().toLowerCase()
  let found=0
  for(const {section,link,text} of sections){
    section.hidden=link.hidden=!text.includes(term)
    if(!section.hidden)found++
  }
  document.body.classList.toggle('filtering',!!term)
  results.textContent=term?(found?found+' matching section'+(found===1?'':'s'):'No matches. Try “glass” or “sound”.'):''
  window.scrollTo(0,0)
  highlight()
}
input.disabled=false
input.addEventListener('input',search)
input.addEventListener('keydown',event=>{
  if(event.key==='Escape'){input.value='';search()}
})
window.addEventListener('scroll',highlight,{passive:true})
highlight()

for(const table of document.querySelectorAll('table')){
  const wrap=document.createElement('div')
  wrap.className='table'
  table.before(wrap)
  wrap.append(table)
}
for(const block of document.querySelectorAll('pre')){
  const code=block.querySelector('code')
  const bar=document.createElement('div')
  bar.className='code-header'
  bar.textContent=code.classList.contains('language-sh')?'Terminal':'React · JSX'
  const button=document.createElement('button')
  button.textContent='Copy'
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(code.textContent.trimEnd())
      button.textContent='Copied'
    }catch{
      window.getSelection().selectAllChildren(code)
      button.textContent='Selected — copy manually'
    }
    setTimeout(()=>{button.textContent='Copy'},2000)
  }
  bar.append(button)
  block.before(bar)
}
