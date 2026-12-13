import React,{useEffect,useState} from 'react'
import {Eye} from 'lucide-react'

let pageView
export default function PageViews(){
  const [total,setTotal]=useState(null)
  useEffect(()=>{
    pageView??=fetch('/api/viewers',{method:'POST',headers:{'X-Page-View':'1'},signal:AbortSignal.timeout(5000)})
      .then(response=>response.ok?response.json():null)
      .catch(()=>null)
    pageView.then(data=>{
      if(Number.isSafeInteger(data?.total)&&data.total>0)setTotal(data.total)
    })
  },[])
  if(total===null)return null
  return <span className="page-views" title="Total views across the playground and docs">
    <Eye size={15} aria-hidden="true"/>{total.toLocaleString('en-US')} {total===1?'page view':'page views'}
  </span>
}
