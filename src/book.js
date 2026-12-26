// One layout for the editor and the visitor. Keep unpublished drafts out of both.
window.Bookmarks=(()=>{
 const art=[Shelf.art[0][1],'assets/art/04-桥上.webp','assets/art/B-无字.webp','assets/art/02-引水街.webp','assets/art/03-叠檐.webp']
 const names=['玉龙','桥上','水环','引水街','叠檐']
 const pad=n=>String(n).padStart(2,'0')
 function describe(data,parser){
  const short=data.short||data.title
  const topic=data.topic||data.tag?.split(' · ')[0]||'随笔'
  const sections=parser.parse(data.body||'',{}).flatMap((t,j,arr)=>t.type==='heading_open'&&t.tag==='h2'?[arr[j+1].content]:[])
  return {...data,short,topic,sections}
 }
 function layout(front,articles){
  const cfg=front.columns[1],preferred=Shelf.fields(front)[1].pick?.id
  const sorted=articles.map((a,i)=>({a,i})).sort((a,b)=>Number(b.a.id===preferred)-Number(a.a.id===preferred))
  const choices=[],defaults=[],media=new Map(front.media.map(r=>[r[0],r[2]]))
  for(const {a,i} of sorted){
   const used=new Map()
   const whole={key:a.id,i,n:0,tag:a.topic,title:a.short,label:a.short,custom:media.get(a.cover)||a.art}
   choices.push(whole);defaults.push(whole)
   for(const [j,text] of a.sections.entries()){
    const n=j+1,occurrence=1+(used.get(text)||0)
    used.set(text,occurrence)
    const title=text==='我受够了满屏蓝紫卡片的「AI 模板脸」'?'告别模板脸':text.startsWith('最神的一集')?'离线下载之谜':text
    choices.push({key:JSON.stringify([a.id,text,occurrence]),i,n,title,label:a.short+' / '+pad(n)+' '+text,tag:'章节'+pad(n)})
   }
  }
  for(const {a,i} of sorted){
   const total=a.sections.length,chapters=choices.filter(c=>c.i===i&&c.n)
   for(const n of [Math.ceil(total*.3),Math.ceil(total*.8),1,total]){
    if(n&&!defaults.includes(chapters[n-1]))defaults.push(chapters[n-1])
   }
  }
  const pool=[...new Set([...defaults,...choices])]
  const specs=Array.from({length:3},(_,j)=>cfg.signs?.[j]||{})
  const taken=new Set()
  const slots=specs.map(s=>{
   const match=choices.find(x=>x.key===s.key&&!taken.has(x))
   if(match)taken.add(match)
   return match
  })
  const pins=specs.map((s,j)=>{
   const x=slots[j]||pool.find(x=>!taken.has(x))
   if(!x)return null
   taken.add(x)
   const missing=!!s.key&&!slots[j]
   const key=missing?'':s.cover||''
   const loaded=/^(image|upload):/.test(key)?media.get(key.slice(key.indexOf(':')+1)):null
   const fixed=key.startsWith('art:')?art[Number(key.slice(4))]:loaded
   const src=fixed||x.custom||art[j]
   return {...x,src,slot:j,missing,lost:!!key&&!fixed,title:!missing&&s.caption?.trim()||x.title}
  })
  return {choices,pins}
 }
 return {layout,art,names,describe}
})()
