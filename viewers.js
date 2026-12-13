import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'

export function viewerApi(file=':memory:'){
  const db=new DatabaseSync(file)
  db.exec('CREATE TABLE IF NOT EXISTS views (id INTEGER PRIMARY KEY, total INTEGER NOT NULL)')
  const increment=db.prepare('INSERT INTO views VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=total+1 RETURNING total')
  return (req,res,next)=>{
    if(req.url!=='/api/viewers')return next()
    res.setHeader('Cache-Control','no-store')
    if(req.method!=='POST')return res.writeHead(405,{Allow:'POST'}).end()
    if(req.headers['x-page-view']!=='1')return res.writeHead(400).end()
    try{
      const row=increment.get()
      res.writeHead(200,{'Content-Type':'application/json'})
      res.end(JSON.stringify(row))
    }catch(error){
      console.error(error)
      res.writeHead(503).end()
    }
  }
}

if(import.meta.main){
  const handle=viewerApi(process.env.VIEWS_DB||'views.sqlite')
  createServer((req,res)=>handle(req,res,()=>res.writeHead(404).end()))
    .listen(Number(process.env.PORT||8787),'127.0.0.1')
}
