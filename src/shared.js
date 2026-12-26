// The visitor site consumes only the public catalog, never the local editor database.
const demoMeta=Object.fromEntries(wulingCatalog.items.filter(x=>x.details).map(x=>[x.id,[x.details.tabs.length,x.details.version]]))
window.Shelf=(()=>{
 const types=['project','essay','photo'],names=['项目','随笔','影像'],labels=['推荐项目','推荐阅读','推荐相册']
 const art=wulingCatalog.art
 const two=n=>String(n).padStart(2,'0')
 const images=c=>[c.cover,...(c.extra||[]).map(x=>x.id)].filter(Boolean)
 function fields(front){
  const valid=new Set(front.media.map(row=>row[0]))
  return types.map((type,i)=>{
   const all=front.items.filter(x=>x.type===type),cfg=front.columns[i]
   const match=all.find(x=>x.id===cfg.pin)
   const pick=cfg.pin==='-'?null:match||all[0]
   const stat=(n,cn,en)=>[two(n),cn,en]
   const stats=i===0?[stat(all.length,'收录项目','PROJECTS'),stat(all.reduce((s,c)=>s+(demoMeta[c.id]?.[0]||0),0),'功能演示','DEMOS')]:
    i===1?[stat(all.length,'收录随笔','ESSAYS'),stat(all.reduce((s,c)=>s+new Set((c.refs||[]).filter(x=>valid.has(x.id)).map(x=>x.id)).size,0),'文中插图','FIGURES')]:
    [stat(all.reduce((s,c)=>s+images(c).filter(x=>valid.has(x)).length,0),'收录影像','PHOTOS'),stat(all.length,'主题相册','ALBUMS')]
   const title=pick&&(match&&cfg.caption|| pick.short||pick.title)
   const tail=pick&&(i===2?two(images(pick).filter(x=>valid.has(x)).length)+' 张':demoMeta[pick.id]?.[1]||pick.tag?.split(' · ').pop()||'')
   return {name:names[i],stats,feature:pick?[labels[i],title,tail]:['','',''],pick,all,missing:cfg.pin&&cfg.pin!=='-'&&!match}
  })
 }
 function resolve(front,random=Math.random){
  const pool=front.items.filter(x=>x.type==='photo'),media=new Map(front.media.map(x=>[x[0],x])),used=new Set()
  const pairs=front.columns.map(c=>[c.cover,c.sync?c.cover:c.thumb])
  for(const keys of pairs)for(const k of keys)if(k.startsWith('image:'))used.add(k.slice(6))
  return pairs.map((keys,i)=>{
   let prev
   return keys.map((key,j)=>{
    let id=key.split(':')[1],row
    if(j&&front.columns[i].sync)row=prev
    else if(key.startsWith('random:')){
     const avail=pool.filter(x=>id==='*'||x.id===id).flatMap(images).filter(x=>media.has(x))
     const fresh=avail.filter(x=>!used.has(x)),a=fresh.length?fresh:avail
     id=a[Math.floor(random()*a.length)];used.add(id);row=media.get(id)
    }else if(key.startsWith('image:')||key.startsWith('upload:'))row=media.get(id)
    if(!row){const src=(key.startsWith('art:')&&art[id]||art[i])[1];row=['','',src,src]}
    prev=row
    return j&&row[3]||row[2]
   })
  })
 }
 return {types,names,labels,art,images,fields,resolve}
})()
