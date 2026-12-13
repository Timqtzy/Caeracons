import {initializeTheme} from './theme-init.js'
import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {viewerApi} from './viewers.js'
import {marked} from 'marked'

const guide=resolve('docs/README.md')
const client=resolve('docs/docs.jsx').replaceAll('\\','/')
const markdown=()=>readFileSync(guide,'utf8').replaceAll('\r','')

export default defineConfig({
  build:{rolldownOptions:{input:{gallery:resolve('index.html'),docs:resolve('docs/index.html')}}},
  plugins:[{
    name:'caeracons-guide',
    configureServer(server){server.middlewares.use(viewerApi())},
    configurePreviewServer(server){server.middlewares.use(viewerApi())},
    enforce:'pre',
    transform(source,id){
      if(id!==client)return
      this.addWatchFile(guide)
      const sample=marked.lexer(markdown()).find(t=>t.type==='code'&&t.text.includes('function RingBell('))
      if(!sample)throw Error('Missing RingBell example')
      const code=sample.text.replace("'use client'",'').replace('export default function','function')
      // Avoid requesting the full catalog from the unbundled dev server.
      return source.replace('/* live example */',code.replace("from '@caeracons/react'","from '../library/generated/0.js'"))
    },
    transformIndexHtml(html){
      // Set the color scheme before the first paint on both pages.
      html=html.replace('<head>', '<head><script>('+initializeTheme.toString()+')()</script>')
      if(!html.includes('<!--guide-->'))return html
      const [intro,...sections]=markdown().split(/^## /m)
      const links=[]
      const body=sections.map(section=>{
        const title=section.split('\n')[0]
        const id=title.toLowerCase().replaceAll(' ','-')
        links.push('<a href="#'+id+'">'+title+'</a>')
        const demoBox=id==='animation-and-sound'?'<div id="ring-demo"></div>':''
        return '<section id="'+id+'"><h2>'+title+'</h2>'+demoBox+marked.parse(section.slice(title.length))+'</section>'
      }).join('')
      return html.replace('<!--guide-->',marked.parse(intro)+body).replace('<!--links-->',links.join(''))
    },
    handleHotUpdate(ctx){
      if(ctx.file===guide)ctx.server.ws.send({type:'full-reload'})
    }
  }]
})
