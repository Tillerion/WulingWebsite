(()=>{
// Deep links can open before the optional async script arrives. Each view
// can unsubscribe on navigation without ever waiting for the script.
window.whenWarm=start=>{
 if(window.wlWarm)return start(window.wlWarm)
 const script=document.querySelector('script[src^="src/warm.js"]')
 let dispose
 const ready=()=>{if(window.wlWarm)dispose=start(window.wlWarm)}
 script?.addEventListener('load',ready,{once:true})
 return ()=>{script?.removeEventListener('load',ready);dispose?.()}
}
const esc=window.shelfEsc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const picture=id=>window.frontShelf.media.find(r=>r[0]===id)?.[2]
function decodePath(value){try{return decodeURIComponent(value)}catch{return value}}
const baseName=name=>name.split(/[\\/]/).pop().normalize('NFC').toLowerCase()
const remote=src=>/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(src)
function connectImages(parser){
 // Register alongside the normal Markdown image parser, leaving code spans/fences alone.
 parser.inline.ruler.before('image','local-wiki-image',(state,silent)=>{
  if(!state.src.startsWith('![[',state.pos))return false
  const match=/^!\[\[([^\]\n|]+)(?:\|([^\]\n]*))?\]\]/.exec(state.src.slice(state.pos))
  if(!match)return false
  if(!silent){
   const token=state.push('image','img',0)
   token.attrs=[['src',match[1]]];token.content=match[2]||'';token.children=[]
  }
  state.pos+=match[0].length
  return true
 })
 parser.renderer.rules.image=(tokens,i,opts,env)=>{
  const t=tokens[i],path=decodePath(t.attrGet('src')),numeric=/^\d{1,5}$/.test(t.content||''),description=numeric?'':t.content||''
  const id=env.doc?.refs?.find(r=>r.path===path)?.id
  env.paths?.add(path)
  if(!id||!picture(id))return '<span class="unresolved">'+(remote(path)?'外链图片未加载':'待补图')+'　'+esc(path.slice(0,96))+'</span>'
  return '<span class="inlinepic"><img '+(numeric?'width="'+Math.max(1,Number(t.content))+'" ':'')+'src="'+esc(picture(id))+'" alt="'+esc(description)+'" data-inline="'+esc(id)+'" tabindex="0" role="button">'+(description?'<small>'+esc(description)+'</small>':'')+'</span>'
 }
}

const md=window.markdownit({html:false,breaks:true})
connectImages(md)
md.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
 if(!/^https?:[/][/]/i.test(tokens[i].attrGet('href')))return '<a>'
 tokens[i].attrSet('target','_blank');tokens[i].attrSet('rel','noopener noreferrer')
 return self.renderToken(tokens,i,opts)
}
window.frontShelf=wulingCatalog
window.shelfReady=Promise.resolve(wulingCatalog)
shelfReady.then(front=>{
 const covers=Shelf.resolve(front),stage=document.querySelector('main')
 function update(background=false,leadOnly=false){
  if(!background&&stage.dataset.view!=='dial')return
  document.querySelectorAll('#dial .portal img,#menu .thumb .crop img').forEach(im=>{
   const t=im.closest('.thumb'),i=t?+t.dataset.pick:[...im.parentNode.children].indexOf(im)
   if(!covers[i]||(leadOnly&&(t||i!==+stage.dataset.pick)))return
   im.classList.add('examArt')
   const src=covers[i][t?1:0]
   if(im.getAttribute('src')!==src){
    im.onerror=()=>{im.onerror=null;im.src=Shelf.art[i][1]}
    if(background)im.fetchPriority='low'
    im.src=src
   }
  })
 }
 // Give the current cover a head start while the lake textures upload.
 document.addEventListener('wl-entry-ready',()=>{
  if(!location.hash&&!document.hidden&&!navigator.connection?.saveData&&stage.dataset.view==='home')update(true,true)
 },{once:true})
 document.addEventListener('wl-dial-art',()=>update(true),{once:true})
 new MutationObserver(()=>update()).observe(stage,{attributes:true,attributeFilter:['data-view']})
 update()
})
const panel=document.createElement('dialog')
panel.id='readingDeck'
panel.setAttribute('aria-label','内容浏览')
document.body.append(panel)
let last,group,doc,figures,index=-1,viaList=false
const q=s=>panel.querySelector(s)
function close(){
 panel.close()
 last?.focus({preventScroll:true})
}
function back(){
 if(index>=0){index=-1;q('.light').hidden=true;q('.book').inert=false;lastImage?.focus({preventScroll:true});return}
 if(viaList&&doc){const id=doc.id;render();q('[data-doc="'+id+'"]')?.focus();return}
 close()
}
let lastImage
function light(n){
 index=(n+figures.length)%figures.length
 q('.light img').src=figures[index].src
 q('.light img').alt=figures[index].alt
 q('.light span').textContent=(index+1)+' / '+figures.length
 q('.light').hidden=false;q('.book').inert=true;q('.light button').focus()
}
function render(item){
 doc=item;index=-1
 const n=Shelf.types.indexOf(group.all[0]?.type),label=group.name
 const list=group.all.map((x,i)=>{
  const im=frontShelf.media.find(r=>r[0]===(x.cover||x.refs?.[0]?.id))
  return '<button data-doc="'+esc(x.id)+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+(im?'<img src="'+esc(im[3]||im[2])+'" alt="">':'')+'<strong>'+esc(x.title)+'</strong><span>'+esc(n===2?Shelf.images(x).length+' 张':x.tag)+'</span>↗</button>'
 }).join('')
 const content=item?
  (item.type==='photo'||item.type==='project'&&item.cover?'<div class="album">'+[{id:item.cover,alt:item.alt},...(item.extra||[])].filter(x=>picture(x.id)).map(x=>'<button><img src="'+esc(picture(x.id))+'" alt="'+esc(x.alt||item.title)+'"></button>').join('')+'</div>':'')+
  '<article>'+md.render(item.body||'',{doc:item})+(item.type==='project'&&/^https?:\/\//i.test(item.url)?'<a href="'+esc(item.url)+'" target="_blank" rel="noopener">访问项目 ↗</a>':'')+'</article>':
  '<div class="contents">'+(list||'<p>这里还没有发布内容。</p>')+'</div>'
 panel.innerHTML='<div class="book"><header><button id="deckBack">←　'+(doc&&viaList?'全部'+label:last?.getRootNode().host?.id==='showroom'?'返回项目':'返回')+'</button><span>SKRCH　 /　 '+label+'</span></header><section><small>0'+(Shelf.names.indexOf(label)+1)+'　 /　 '+(item?esc(item.tag||label):'INDEX')+'</small><h1>'+esc(item?.title||'全部'+label)+'</h1>'+content+'</section></div><div class="light" hidden><button aria-label="收起大图">×</button><img alt=""><div><button aria-label="上一张">←</button><span></span><button aria-label="下一张">→</button></div></div>'
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 q('#deckBack').onclick=back;q('#deckBack').focus()
 for(const b of panel.querySelectorAll('[data-doc]'))b.onclick=()=>{
  const x=group.all.find(v=>v.id===b.dataset.doc)
  if(demoMeta[x.id]){close();window.hallOpen(last,x.id)}else render(x)
 }
 figures=[...panel.querySelectorAll('section img:not(.contents img)')]
 figures.forEach((img,i)=>{
  const b=img.closest('button')||img
  b.onclick=()=>{lastImage=b;light(i)}
  if(b===img)b.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();b.click()}}
 })
 const [exit,prev,next]=panel.querySelectorAll('.light button')
 exit.onclick=back;prev.onclick=()=>light(index-1);next.onclick=()=>light(index+1)
}
window.addEventListener('keydown',e=>{
 if(!panel.open)return
 e.stopImmediatePropagation()
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back()}
 if(index>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();light(index+(e.key==='ArrowLeft'?-1:1))}
},true)
panel.oncancel=e=>{e.preventDefault();back()}
window.visitShelf=async(i,trigger,id)=>{
 const front=await shelfReady
 group=Shelf.fields(front)[i];last=trigger;viaList=!id
 const item=id&&group.all.find(x=>x.id===id)
 if(i===0&&(item?demoMeta[id]:group.all.length&&group.all.every(x=>demoMeta[x.id])))return window.hallOpen(trigger,id)
 render(item)
}
})()
