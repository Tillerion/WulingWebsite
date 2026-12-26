(()=>{
const home=document.querySelector('#home'),stage=document.querySelector('main'),host=document.createElement('div')
host.id='profileHost';host.hidden=true;home.append(host)
const root=host.attachShadow({mode:'open'}),q=s=>root.querySelector(s)
const style=document.createElement('style')
style.textContent=`
main[data-stage=large] :is(.intro,#headArea,#cta,#brand,.account,#flow,#radio),body:has(main[data-stage=large]) :is(#radio,#brand){visibility:hidden!important}
main[data-stage=large] #home #rig,main[data-stage=large] #home #tools{left:72%;z-index:32}
@media(max-aspect-ratio:1/1),(max-width:760px){
main[data-stage=large] #home #rig{width:min(70vw,31dvh);left:50%}
main[data-stage=large] #home #tools{top:38dvh;width:min(55vw,30dvh);left:50%}
}`
document.head.append(style)
const esc=window.shelfEsc, tabs={profile:'个人档案',updates:'动态',bookmarks:'收藏'}
let tab='profile',dir,posts,pics=[],at=0,category='',saved=[],before
const parser=markdownit({html:false,breaks:true}).disable(['image','heading','lheading'])
parser.validateLink=s=>/^https?:\/\//i.test(s)
parser.renderer.rules.link_open=(t,i)=>'<a rel="noopener noreferrer" target="_blank" href="'+esc(t[i].attrGet('href'))+'">'
function post(c){
 const date=new Date(c.pub).toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}).replaceAll('-','.')
 const media=Shelf.images(c).map(id=>frontShelf.media.find(x=>x[0]===id)).filter(Boolean)
 return `<section class="entry"><time>${esc(date)}　 /　${esc(c.tag||'动态')}</time>
 ${parser.render(c.body.replace(/^\d{4}\.\d\d\.\d\d\s*\n/,'').trim())}
 <div class="pics">${media.map(row=>{
  const alt=row[0]===c.cover?c.alt:c.extra?.find(x=>x.id===row[0])?.alt
  return `<button class="boat" data-pic="${pics.push([row[2],alt])-1}" aria-label="查看${esc(alt||'配图')}"><img loading="lazy" src="${esc(row[3]||row[2])}" alt="${esc(alt)}"></button>`
 }).join('')}</div></section>`
}
function list(){
 const term=q('.search').value.trim().toLowerCase()
 q('.library').innerHTML=dir.marks.filter(r=>(!category||r.tag===category)&&[r.name,r.tag,r.url].join(' ').toLowerCase().includes(term)).map((r,i)=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><small>${String(i+1).padStart(2,'0')}</small><strong>${esc(r.name)}</strong><span>${esc(r.tag)}</span>↗</a>`).join('')||'<p>没有匹配的收藏</p>'
}
let stopWarm
function render(next){
 stopWarm?.();stopWarm=null
 tab=next==='bookmarks'&&!dir.marks.length?'profile':next
 if(Object.hasOwn(tabs,location.hash.slice(1)))history.replaceState(history.state,'','#'+tab)
 root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 const copy=q('.copy'),[title,...intro]=dir.intro.trim().split(/\n+/)
 copy.dataset.mode=tab==='updates'?'u':'d';pics=[];category=''
 copy.innerHTML='<article>'+(tab==='profile'?`<div class="eyebrow">Wuling　/　Personal archive</div>
 <h1><i class="signature" aria-label="Skrch"></i></h1>
 ${title?'<h2>'+esc(title)+'</h2>':''}${intro.map(t=>'<p>'+esc(t)+'</p>').join('')}
 <div class="links">${dir.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.name)} ↗</a>`).join('')}<button data-tab="updates">最近动态　→</button></div>
 <div class="games" aria-label="游戏账号">${(dir.games||[]).map((g,i)=>`<button data-uid="${i}" title="复制 ${esc(g.name)} 账号"><span>${esc(g.name)}</span><b>${esc(g.handle)}</b><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="6" width="10" height="11" rx="1.5"/><path d="M7 4V3h10v10h-2"/></svg></button>`).join('')}</div>
 <div class="copyStatus" role="status"></div>`:
 tab==='updates'?`<div class="transmit"><img src="assets/art/radio.webp" alt=""><div><div class="eyebrow">Field signal</div><h1>动态</h1><div class="wave" aria-hidden="true">${Array.from({length:54},(_,i)=>`<i style="height:${3+23*Math.abs(Math.cos(i*.31)*Math.sin(i*1.9))}px;animation-delay:-${i*.073}s"></i>`).join('')}</div></div></div>${posts.map(post).join('')||'<p>还没有动态</p>'}`:
 `<div class="eyebrow">Bookmarks</div><h1>收藏</h1><input type="search" class="search" aria-label="搜索收藏" placeholder="搜索名称、分类或网址"><div class="filters">${['',...new Set(dir.marks.map(r=>r.tag).filter(Boolean))].map(t=>`<button data-filter="${esc(t)}" aria-pressed="${!t}">${esc(t||'全部')}</button>`).join('')}</div><div class="library"></div>`)+'</article>'
 copy.scrollTop=0
 if(tab==='updates'){
  const rows=new Map(frontShelf.media.map(row=>[row[2],row]))
  stopWarm=window.whenWarm?.(warm=>warm.nearby('updates',copy.querySelectorAll('.boat'),el=>rows.get(pics[el.dataset.pic]?.[0])))
 }
 if(q('.search')){q('.search').oninput=list;list()}
}
function view(i){
 at=(i+pics.length)%pics.length
 const m=q('dialog')
 m.querySelector('img').src=pics[at][0];m.querySelector('img').alt=pics[at][1]||'动态配图'
 m.querySelectorAll('[data-delta]').forEach(b=>b.hidden=pics.length<2)
 if(!m.open)m.showModal()
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if('uid' in d){
  const g=dir.games[Number(d.uid)],status=q('.copyStatus')
  const fallback=()=>{
   if(!b.isConnected)return
   const r=document.createRange();r.selectNodeContents(b.querySelector('b'))
   const selection=root.getSelection?.()||document.getSelection()
   selection.removeAllRanges();selection.addRange(r)
   status.textContent='已选中账号，请手动复制'
  }
  if(navigator.clipboard?.writeText){
   navigator.clipboard.writeText(g.handle).then(()=>status.textContent=g.name+' 账号已复制',fallback)
  }else fallback()
 }
 if(d.tab){render(d.tab);q('nav [aria-pressed=true]').focus()}
 if('filter'in d){category=d.filter;root.querySelectorAll('[data-filter]').forEach(n=>n.setAttribute('aria-pressed',n===b));list()}
 if('pic'in d)view(+d.pic)
 if(d.delta)view(at+Number(d.delta))
 if(b.id==='dismiss')q('dialog').close()
 window.wlSound?.('press')
})
window.addEventListener('keydown',e=>{
 if(host.hidden)return
 if(q('dialog').open){
  e.stopImmediatePropagation()
  if(e.key==='Escape'){e.preventDefault();q('dialog').close()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')view(at+(e.key==='ArrowLeft'?-1:1))
 }else if(root.activeElement?.matches('input')&&e.key!=='Escape')e.stopImmediatePropagation()
},true)
function sync(){
 const open=stage.dataset.stage==='large'&&stage.dataset.view==='home'
 if(!dir||open===!host.hidden)return
 host.hidden=!open
 if(!open){
  stopWarm?.();stopWarm=null
  q('dialog').close()
  saved.forEach(el=>el.inert=false);saved=[]
  if(Object.hasOwn(tabs,location.hash.slice(1)))history.replaceState(history.state,'','#home')
  if(before)document.querySelector('#avatar').focus({preventScroll:true})
  return
 }
 before=true
 saved=[...home.children].filter(el=>!el.inert&&!(el.matches('#rig,#tools,#profileHost')))
 saved.forEach(el=>el.inert=true)
 host.classList.toggle('subtle',stage.dataset.motion==='off')
 const mode=location.hash.slice(1)
 render(Object.hasOwn(tabs,mode)?mode:'profile')
 q('nav [aria-pressed=true]').focus({preventScroll:true})
}
shelfReady.then(front=>{
 dir=front.directory
 posts=front.items.filter(c=>c.type==='post')
 root.innerHTML=`<style>${document.querySelector('#folioStyle').textContent}</style><section class="dossier"><nav id="sections">${Object.entries(tabs).filter(([k])=>k!=='bookmarks'||dir.marks.length).map(([k,v])=>`<button data-tab="${k}">${v}</button>`).join('')}</nav><div class="copy"></div></section><dialog aria-label="动态配图"><img><button id="dismiss" aria-label="关闭配图">×</button><button data-delta="-1" aria-label="前一张">‹</button><button data-delta="1" aria-label="后一张">›</button></dialog>`
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-stage','data-view']})
 function route(){
  const k=location.hash.slice(1)
  if(Object.hasOwn(tabs,k)){if(host.hidden)show('large');else render(k)}
  else if(!host.hidden)show('hidden')
 }
 window.addEventListener('hashchange',route)
 route();sync()
})
})()
