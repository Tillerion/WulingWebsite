// Optional. The foreground always uses its original URL, handlers and animation clock.
;(()=>{
 if(new URLSearchParams(location.search).get('warm')==='off')return
 const small=window.matchMedia?.('(pointer: coarse)').matches||navigator.deviceMemory<=4
 const count=small?1:2, budget=(small?5:8)*1024*1024 // decoded pixels
 const held=new Map()
 let current,timer,active
 function allowed(){
  const net=navigator.connection
  return !document.hidden&&!net?.saveData&&!/2g|3g/.test(net?.effectiveType)
 }
 function stop(owner){
  if(current?.owner!==owner)return
  clearTimeout(timer)
  current=null
  active?.image.removeAttribute("src")
  held.clear()
 }
 function neighbors(list,index,dir=1){
  if(list.length<2)return []
  const n=list.length,d=dir<0?-1:1
  return [...new Set([list[(index+n+d)%n],list[(index+n-d)%n]])]
 }
 function schedule(job,delay){
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(current!==job)return
   if(window.requestIdleCallback)window.requestIdleCallback(()=>run(job))
   else run(job)
  },delay)
 }
 async function run(job){
  if(current!==job||!allowed()||!job.ready)return
  if(active){job.waiting=true;return}
  job.waiting=false
  const row=job.queue.shift()
  if(!row)return
  const url=row[2],pixels=row[4]*row[5]
  if(!held.has(url)){
   try{
    // Drop old references before allocating the next bitmap. Never clear
    // an in-flight src which a foreground request might now share.
    let used=pixels
    for(const entry of held.values())used+=entry.pixels
    for(const [key,entry] of held){
     if(held.size<count&&used<=budget)break
     used-=entry.pixels;held.delete(key)
    }
    const image=new Image()
    active={image,url}
    image.fetchPriority='low';image.decoding='async';image.src=url
    await image.decode()
    if(current===job&&allowed())held.set(url,{image,pixels})
   }catch{}finally{active=null}
  }
  if((current===job||current?.waiting)&&current.queue.length)schedule(current,180)
 }
 function plan(owner,rows,foreground=[],delay=420){
  if(current&&current.owner!==owner)stop(current.owner)
  clearTimeout(timer)
  const job=current={owner,queue:[],ready:false}
  if(!allowed())return
  const urls=new Set()
  for(const row of rows){
   if(!row||!/^content\/[\w-]+\.webp$/.test(row[2])||urls.has(row[2]))continue
   if(!(row[4]>0&&row[5]>0&&row[4]*row[5]<=budget))continue
   urls.add(row[2]);job.queue.push(row)
   if(job.queue.length===count)break
  }
  if(active&&!urls.has(active.url)&&!foreground.some(img=>img.src===active.image.src)){
   active.image.removeAttribute('src')
  }
  if(!job.queue.length)return
  function ready(){
   if(current!==job||job.ready||!foreground.every(img=>img.complete&&img.naturalWidth))return
   job.ready=true
   schedule(job,delay)
  }
  for(const img of foreground)if(!img.complete)img.addEventListener('load',ready,{once:true})
  ready()
 }
 // Observe elements supplied by the caller. No assumptions about layout or order.
 function nearby(owner,elements,lookup,margin=0){
  const Observer=elements[0]?.ownerDocument.defaultView.IntersectionObserver
  if(!Observer)return ()=>{}
  let observing=true
  const visible=new Set()
  const observer=new Observer(entries=>{
   if(!observing)return
   for(const e of entries){
    if(e.isIntersecting)visible.add(e.target)
    else visible.delete(e.target)
   }
   const rows=[]
   for(const el of visible){
    const row=lookup(el)
    if(row)rows.push(row)
    if(rows.length>=count)break
   }
   plan(owner,rows)
  // Use the reader document as root so its iframe does not clip the margin.
  },{root:elements[0].ownerDocument,rootMargin:margin+'px 0px'})
  for(const el of elements)observer.observe(el)
  return ()=>{observing=false;observer.disconnect();stop(owner)}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&current)stop(current.owner)})
 window.wlWarm={plan,neighbors,nearby,stop}
})()
