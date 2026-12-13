import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {isIP} from 'node:net'

// Bound both SQLite writes and memory use. Reset client addresses on the
// first request of each new window. Trust X-Real-IP solely behind an explicitly configured proxy.
function viewLimiter(trustProxy,now){
  const clients=new Map()
  let end=0,total=0
  return req=>{
    const time=now()
    if(time>=end){
      clients.clear()
      total=0
      end=time+60000
    }
    const peer=req.socket.remoteAddress
    const real=req.headers['x-real-ip']
    const local=peer==='127.0.0.1'||peer==='::1'||peer==='::ffff:127.0.0.1'
    const address=trustProxy&&local&&isIP(real)?real:peer
    const count=clients.get(address)??0
    if(count>=30||total>=3000)return Math.ceil((end-time)/1000)
    clients.set(address,count+1)
    total++
    return 0
  }
}

export function viewerApi(file=':memory:',{trustProxy=false,now=Date.now}={}){
  const limit=viewLimiter(trustProxy,now)
  const db=new DatabaseSync(file)
  db.exec('CREATE TABLE IF NOT EXISTS views (id INTEGER PRIMARY KEY, total INTEGER NOT NULL)')
  const increment=db.prepare('INSERT INTO views VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=total+1 RETURNING total')
  return (req,res,next)=>{
    if(req.url!=='/api/viewers')return next()
    res.setHeader('Cache-Control','no-store')
    if(req.method!=='POST')return res.writeHead(405,{Allow:'POST'}).end()
    if(req.headers['x-page-view']!=='1')return res.writeHead(400).end()
    const retry=limit(req)
    if(retry)return res.writeHead(429,{'Retry-After':retry}).end()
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
  const handle=viewerApi(process.env.VIEWS_DB||'views.sqlite',{trustProxy:process.env.TRUST_LOCAL_PROXY==='1'})
  createServer((req,res)=>handle(req,res,()=>res.writeHead(404).end()))
    .listen(Number(process.env.PORT||8787),'127.0.0.1')
}
