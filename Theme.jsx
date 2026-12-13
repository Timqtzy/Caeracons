import React,{useEffect,useState} from 'react'
import {Moon,Sun} from 'lucide-react'
import {initializeTheme} from './theme-init.js'

export function useTheme(){
  const [theme,setTheme]=useState(document.documentElement.dataset.theme)
  useEffect(()=>{
    const system=window.matchMedia('(prefers-color-scheme: dark)')
    const sync=()=>setTheme(initializeTheme())
    system.addEventListener('change',sync)
    window.addEventListener('storage',sync)
    return ()=>{
      system.removeEventListener('change',sync)
      window.removeEventListener('storage',sync)
    }
  },[])
  function toggle(){
    const next=theme==='dark'?'light':'dark'
    try{localStorage.setItem('caeracons.theme',next)}catch{}
    document.documentElement.dataset.theme=next
    document.documentElement.style.colorScheme=next
    setTheme(next)
  }
  return {dark:theme==='dark',toggle}
}

export function ThemeButton({dark,toggle}){
  const label=dark?'Switch to light mode':'Switch to dark mode'
  return <button className="theme-toggle" title={label} aria-label={label} onClick={toggle}>
    {dark?<Sun size={17}/>:<Moon size={17}/>}
  </button>
}
