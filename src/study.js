(()=>{
'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const asset='assets/ui/'
const icon=(k,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24">${icons[k]}</svg>`
const renderImg=md.renderer.rules.image
md.renderer.rules.image=(tokens,i,o,env,self)=>{
 const key=tokens[i].attrGet('src')
 return env.doc.sample&&Object.hasOwn(local,key)?`<img src="${local[key]}" alt="${esc(env.doc.short)}" role="button" tabindex="0">`:renderImg(tokens,i,o,env,self)
}
const pad=n=>String(n).padStart(2,'0')
const port=inSite?parent.studyPort:null
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>!reduced.matches&&!port?.quiet
const main=$('#main'),bar=$('#bar'),drawer=$('#drawer'),viewer=$('#viewer')
const articles=Shelf.fields(libraryData)[1].all.concat(sampleNotes).map((data,i)=>{
 const a={...data}
 a.sample=sampleNotes.includes(data)
 a.title=a.title||a.short||'未命名随笔'
 a.id=a.id||'scene-'+i
 Object.assign(a,Bookmarks.describe(a,md))
 a.date=a.sample?'试排':new Date(a.pub).toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}).replaceAll('-','.')
 a.time=Math.max(1,Math.round(a.body.replace(/!\[\[.*?\]\]|\s/g,'').length/430))
 return a
})
const labels=['全部',...new Set(articles.map(a=>a.topic))]
let reading=false,heads=[],index=0,search='',category=0,selectedPic=0,refs=[],font=18,spacing=1.95
let returnSign=-1,savedScroll=0,listOffset=0,returnTarget='',selected=-1,animFrame=0,flight=null,entered=false
const attrs=(i,j)=>i===j?'aria-current="true"':''
const rule=`<svg class="flourish" width="41" height="12" viewBox="0 0 41 12"><path d="M0 6H28L33 1L38 6L33 11L28 6"/></svg>`
const fullTitle=a=>esc(a.title).replace('一个零基础 Vibe Coder 的 30 天折腾全纪实','<span>一个零基础</span> <span>Vibe Coder</span> 的 <span>30 天折腾全纪实</span>')
const meta=a=>`<div class="meta"><b>${esc(a.topic)}</b><i></i>${a.date}<i></i>约 ${a.time} 分钟</div>`
const art=Bookmarks.art
const pins=Bookmarks.layout(libraryData,articles).pins.filter(Boolean)
const prefs=port?.prefs||ReadPrefs
;[font,spacing]=prefs.get()
let current=null,timer=0,userMoved=false
const historyKey=a=>'skr:notes:'+(inSite?'site':'proof')+':'+a.id
function last(a){
 try{
  const mark=JSON.parse(localStorage.getItem(historyKey(a)))
  if(mark&&mark.pub===a.pub&&mark.length===a.body.length&&Number.isInteger(mark.n)&&mark.n>=0&&mark.n<=a.sections.length&&Number.isFinite(mark.r)&&mark.r>=0&&mark.r<=1&&mark.pc>=1&&mark.pc<100)return mark
 }catch{}
}
function keep(){
 clearTimeout(timer)
 if(!reading||!current||!userMoved||!heads.length)return
 const [n,r]=spot(),total=document.documentElement.scrollHeight-innerHeight
 try{
  if(scrollY<60||scrollY>=total-4)localStorage.removeItem(historyKey(current))
  else localStorage.setItem(historyKey(current),JSON.stringify({n,r,pc:Math.max(1,Math.min(99,Math.round(scrollY/total*100))),pub:current.pub,length:current.body.length,at:Date.now()}))
 }catch{}
}
function resumePanel(){
 const box=$('.resume')
 if(!box)return
 const recent=articles.map((a,i)=>({a,i,m:last(a)})).filter(x=>x.m&&match(x.a)).sort((a,b)=>b.m.at-a.m.at)[0]
 box.hidden=!recent
 if(!recent){box.replaceChildren();return}
 const {a,i,m}=recent
 box.innerHTML=`<button data-open="${i}" data-continue class="continue"><span class="ribbon">${pad(m.n)}</span><span><b>继续阅读 · ${esc(a.short)}</b><em>${esc(a.sections[m.n-1]||'开篇')}</em></span><strong>${m.pc}%</strong>${icon('arrow-right')}</button><div style="width:${m.pc}%"></div>`
}
function decorate(a,chapter,ratio){
 for(const table of $$('article table')){
  const box=document.createElement('div')
  box.className='tableScroll';table.replaceWith(box);box.append(table)
 }

 const marked=last(a)
 if(marked&&!chapter&&!ratio)$('.author').insertAdjacentHTML('afterend',`<button class="pickup" data-pickup>继续上次阅读　${marked.pc}% ${icon('arrow-right',17)}</button>`)
 for(const code of $$('article pre code')){
  const lang=code.className.match(/language-([^\s]+)/)?.[1]||'text'
  if(window.hljs&&hljs.getLanguage(lang)&&code.textContent.length<100000)
   code.innerHTML=hljs.highlight(code.textContent,{language:lang,ignoreIllegals:true}).value
  code.parentElement.insertAdjacentHTML('beforebegin',`<div class="codeTitle"><span>${esc(lang)}</span><button data-copy>复制代码</button></div>`)
 }

}
function shareURL(chapter){
 if(port)return port.link(current.id,chapter)
 return location.href.split('#')[0]+'#read/'+encodeURIComponent(current.id)+(chapter?'/'+chapter:'')
}
async function copyText(text,btn,kind){
 try{
  await navigator.clipboard.writeText(text)
 }catch{
  const field=document.createElement('textarea')
  field.value=text;field.style.cssText='position:fixed;inset:0;opacity:0'
  ;(drawer.open?drawer:document.body).append(field);field.select()
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  field.remove()
  if(!ok){window.prompt('请手动复制'+kind,text);return}
 }
 const output=feedback
 ;(drawer.open?drawer:document.body).append(output)
 output.textContent=kind+'已复制'+(kind.includes('链接')&&(port?parent:window).location.protocol==='file:'?' · 仅本机可用':'')
 output.hidden=false
 btn.focus({preventScroll:true})
 clearTimeout(output.timer);output.timer=setTimeout(()=>output.hidden=true,2100)
}
window.studySave=keep
window.addEventListener('pagehide',keep)
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()})
window.addEventListener('scroll',()=>{
 if(!reading||!current)return
 if(scrollY>60)userMoved=true
 clearTimeout(timer);timer=setTimeout(keep,260)
},{passive:true})
function adjustType(){
 const ok=prefs.save(font,spacing)
 if(!ok&&drawer.open&&!drawer.querySelector('.temporary'))drawer.insertAdjacentHTML('beforeend','<p class="temporary">当前浏览器未允许保存，下次打开将使用默认值。</p>')
 setType()
}
function neighbors(i){
 const button=(j,text)=>articles[j]?`<button data-open="${j}"><small>${text}</small><b>${esc(articles[j].short)}</b></button>`:'<span></span>'
 return button(i-1,'← 上一篇')+'<button data-library>返回书斋</button>'+button(i+1,'下一篇 →')
}


function top(){
 const left=reading?`<button class="back" data-back>${icon('arrow-left')}${entered||!port?'返回书斋':port.label}</button>`:
 `<div class="logo"><img src="${asset}mark.svg" alt=""><img src="${asset}wordmark.svg" alt="Skrch"></div><i></i><span>临水书斋</span>`
 bar.innerHTML=`<div class="identity">${left}</div><div class="tools">${reading?
 `<button class="share" data-share aria-label="复制文章链接" title="复制文章链接"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M9 15l6-6M8 10l-3 3a4.2 4.2 0 006 6l3-3M16 14l3-3a4.2 4.2 0 00-6-6l-3 3"/></svg></button><button data-font title="阅读设置" aria-label="阅读设置">Aa</button><button data-list aria-label="章节目录">${icon('list')}<span>章节目录</span></button>`:
 `<button data-list aria-label="文章目录">${icon('book-open')}<span>文章目录</span></button>${port?`<button data-exit>${icon('arrow-left')}${port.label}</button>`:''}`}</div><div id="progress"></div>`
}
function match(a){
 return (!category||labels[category]===a.topic)&&[a.title,a.short,a.tag,a.topic,...a.sections].join(' ').toLowerCase().includes(search.trim().toLowerCase())
}
const entries=(all=false)=>articles.map((a,i)=>`<button class="row" data-open="${i}" ${all||match(a)?'':'hidden'} title="${esc(a.title)}">
 <small>${pad(i+1)}</small><span><strong>${esc(a.short)}</strong><em>${esc(a.topic)}　/　${a.time} 分钟</em></span><time>${a.date}</time>${icon('arrow-up-right',19)}</button>`).join('')
function marker(item,j){
 const {i,n,src,tag,title}=item,a=articles[i]
 const name=Array.from(title).length>11?Array.from(title).slice(0,10).join('')+'…':title
 return `<button class="pendant" style="--j:${j}" data-sign="${j}" data-open="${i}" data-chapter="${n}" aria-label="${esc(n?a.sections[n-1]:a.title)}">
  <span class="hanger"><span class="tether"></span><span class="blade">
   <span class="backplate"></span><span class="side"></span><span class="side opposite"></span><span class="heel"></span>
   <span class="glass"><img class="land" src="${esc(src)}" alt="" draggable="false">
   <span class="mist"></span>
   <span class="flow">${Array.from({length:9},(_,k)=>`<i style="--k:${k}"></i>`).join('')}</span>
   <span class="titlePlate"><b>${esc(/[\u3400-\u9fff]/.test(name)?name.replace(/\s+/g,''):name).replace("30","<em>30</em>")}</b><small>${esc(Array.from(tag).slice(0,7).join('')).replace(/\d+/g,'<em>$&</em>')}</small></span>
   <span class="badge">${pad(j+1)}</span>
   <span class="serial"><span>${n?'章节 '+pad(n):a.sample?'试排':a.date.slice(0,4)}</span>${icon('arrow-up-right',21)}</span></span>
   <span class="shine"></span><img class="frame" src="assets/art/悬签装具.webp" alt="" draggable="false">
   </span></span></button>`
}
function endFlight(){
 flight?.cancel()
 $$('.transfer,.departure,.pageTurn').forEach(el=>el.remove())
}
let stopWarm
window.studyStopWarm=()=>{stopWarm?.();stopWarm=null}
function home(){
 window.studyStopWarm()
 keep();current=null;userMoved=false
 endFlight()
 const retreat=reading&&motion()&&returnSign>=0?$('.spine')?.getBoundingClientRect():null
 cancelAnimationFrame(animFrame)
 reading=false;heads=[];selected=-1;entered=false
 document.title='临水书斋 · Skrch';document.body.className='shelf'+(!motion()?' still':'')
 top()
 main.innerHTML=`<div class="archive">
  <section class="catalogue">
   <div class="shelfTitle"><h1>随笔</h1><span>Field notes</span></div>
   <label class="find">${icon('search',19)}<input type="search" aria-label="搜索随笔" placeholder="搜索标题、章节或主题" value="${esc(search)}"></label>
   <div class="filters" role="group" aria-label="分类">${labels.map((x,i)=>`<button data-cat="${i}" aria-pressed="${category===i}">${esc(x)}</button>`).join('')}</div>
   <div class="resume" hidden></div><div class="entries">${entries()}</div><p class="none" hidden>${articles.length?'没有找到相应随笔。':'这里还没有发布随笔。'}</p>
   <div class="amount"><span id="count"></span>${rule}</div>
  </section>
  <div class="rail" style="--items:${pins.length}">${pins.map(marker).join('')||`<img class="emptybook" src="assets/art/book.webp" alt="">`}</div>
  </div>`
 $('.find input').oninput=e=>{search=e.target.value;filterList()}
 filterList()
 $('.catalogue .entries').scrollTop=listOffset
 window.scrollTo(0,savedScroll)
 if(retreat)document.body.classList.add('returning')
 bindPhysics()
 if(!retreat)return
 const button=$$('.pendant')[returnSign]
 if(!button||!retreat.width||retreat.bottom<=bar.offsetHeight)return
 const target=button.getBoundingClientRect()
 if(target.bottom<0||target.top>innerHeight)return
 const dx=retreat.left+retreat.width/2-target.left-target.width/2
 const dy=retreat.top+retreat.height/2-target.top-target.height/2
 // Fold the picture back onto its hanging mount. The spring still owns the hanger.
 const blade=button.querySelector('.blade')
 flight=blade.animate([
  {transform:'translate('+dx+'px,'+dy+'px) scale('+retreat.width/target.width+','+retreat.height/target.height+')',opacity:0},
  {transform:'translate('+dx*.6+'px,'+dy*.65+'px) rotateY(40deg) rotateZ(-6deg) scale(.91)',opacity:1,offset:.38},
  {transform:'translateZ(12px) rotateY(-6deg)',offset:.85},
  {transform:'translateZ(0)'}
 ],{duration:710,easing:'cubic-bezier(.24,.55,.18,1)'})
 button.querySelector('.tether').animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:700})
}
function filterList(){
 resumePanel()
 let count=0
 $$('.catalogue .row').forEach((el,i)=>{el.hidden=!match(articles[i]);if(!el.hidden)count++})
 $('.none').hidden=!!count
 $('#count').textContent=count===articles.length?'共 '+count+' 篇随笔':'找到 '+count+' 篇随笔'
 $$('[data-cat]').forEach((el,i)=>el.setAttribute('aria-pressed',i===category))
 $$('.pendant').forEach((el,i)=>{el.classList.toggle('dim',!match(articles[pins[i].i]))})
}

// Pivot at the top of each band. Keep displacement and velocity through pointer reversals.
function bindPhysics(){
 const nodes=$$('.pendant'),rows=$$('.catalogue .row')
 let px=0,py=0,prev=performance.now(),start=prev
 const springs=nodes.map((el,i)=>({el,y:0,vy:0,tilt:0,vt:0,z:0,vz:0,roll:(i%2?-1:1)*5,vr:0}))
 function select(j,fromList=false){
  if(selected===j)return
  selected=j;px=0;py=0
  nodes.forEach((el,i)=>el.classList.toggle('active',i===j))
  rows.forEach((el,i)=>el.classList.toggle('linked',i===pins[j]?.i))
  if(j>=0&&motion()){
   springs[j].vr+=fromList?12:-18
   if(!fromList)port?.sound('hover')
  }
 }
 for(const [i,el] of nodes.entries()){
  el.onpointerenter=e=>{if(e.pointerType!=='touch')select(i)}
  el.onpointermove=e=>{
   if(e.pointerType==='touch'||!motion())return
   const r=el.getBoundingClientRect()
   px=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1))
   py=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1))
  }
  el.onfocus=()=>select(i)
  el.onpointerleave=el.onblur=()=>{if(selected===i)select(-1)}
 }
 rows.forEach((el,i)=>{
  el.onpointerenter=el.onfocus=()=>select(pins.findIndex(pin=>pin.i===i),true)
  el.onpointerleave=el.onblur=()=>select(-1)
 })
 function spring(s,x,v,target,k,d,dt){
  const steps=Math.ceil(dt/.009)||1,tick=dt/steps
  for(let i=0;i<steps;i++){s[v]+=(k*(target-s[x])-d*s[v])*tick;s[x]+=s[v]*tick}
 }
 function tick(now){
  if(reading||!motion())return
  const dt=Math.min(.06,(now-prev)/1000),t=(now-start)*.001
  prev=now
  if(!document.hidden&&!drawer.open){
   springs.forEach((s,i)=>{
    const active=i===selected,near=selected>=0&&!active
    const wind=Math.sin(t*1.45+i*.92)*.7+Math.sin(t*2.1+i*3)*.24
    spring(s,'roll','vr',active?-px*3.1:wind+(near?Math.sign(selected-i)*1.9:0),51,6.8,dt)
    spring(s,'tilt','vt',active?px*17:wind*2.6,126,15,dt)
    spring(s,'y','vy',active?-3.7:near?1.2:0,155,17,dt)
    spring(s,'z','vz',active?py*7:0,124,15,dt)
    const style=s.el.firstElementChild.style
    style.transform='translateY('+s.y.toFixed(2)+'%) rotateZ('+s.roll.toFixed(2)+'deg) rotateY('+s.tilt.toFixed(2)+'deg) rotateX('+s.z.toFixed(2)+'deg)'
    style.setProperty('--shine',(45+s.tilt*3.9+s.roll*5)+'%')
    style.setProperty('--parallax',(-s.tilt*.21)+'%')
   })
  }
  animFrame=requestAnimationFrame(tick)
 }
 if(motion())animFrame=requestAnimationFrame(tick)
}
// The curtain is viewport-sized even for a book with hundreds of screens.
function retire(element,animation){
 const remove=()=>element.remove()
 animation.oncancel=animation.onfinish=remove
}
function opening(i,n,el,rValue){
 const card=el?.closest('.pendant')||$$('.pendant')[pins.findIndex(pin=>pin.i===i)]
 const r=card?.querySelector('.glass').getBoundingClientRect()
 const material=card?.querySelector('.land').src
 const source=card?.querySelector('.blade').cloneNode(true)
 const old=reading
 if(!old){
  returnSign=card?Number(card.dataset.sign):-1
  savedScroll=scrollY;listOffset=$('.catalogue .entries').scrollTop
  returnTarget=el?.hasAttribute('data-continue')?'.continue':card&&el?.closest('.pendant')?'[data-sign="'+card.dataset.sign+'"]':'.catalogue .row[data-open="'+i+'"]'
  entered=true
 }
 cancelAnimationFrame(animFrame)
 if(!old&&motion()&&source&&r?.width&&r.bottom>0&&r.top<innerHeight){
  const archive=$('.archive'),rect=archive.getBoundingClientRect()
  const backdrop=document.createElement('div')
  backdrop.className='departure'
  card.querySelector('.blade').style.visibility='hidden'
  archive.style.cssText='position:absolute;top:'+rect.top+'px;left:'+rect.left+'px;width:'+rect.width+'px'
  backdrop.append(archive);document.body.append(backdrop)
  retire(backdrop,backdrop.animate([{opacity:1},{opacity:0}],{duration:395,easing:'ease-in-out'}))
 }
 read(i,n,rValue,material)
 port?.sound('enter')
 const destination=$('.spine')
 if(!motion()||!source||!r?.width||r.bottom<0||r.top>innerHeight||old)return
 const dest=destination.getBoundingClientRect()
 const end=dest.width&&dest.bottom>bar.offsetHeight?dest:{left:0,top:bar.offsetHeight,width:innerWidth,height:Math.min(250,innerHeight*.32)}
 const midX=(r.left+r.width*.5)*.72+innerWidth*.14,midY=innerHeight*.51
 const ghost=document.createElement('div')
 ghost.className='transfer';ghost.append(source)
 document.body.append(ghost)
 ghost.style.width=r.width+'px';ghost.style.height=r.height+'px'
 const pose=(x,y,k,ry,rz)=>'perspective(1250px) translate3d('+(x-r.width/2)+'px,'+(y-r.height/2)+'px,0) rotateY('+ry+'deg) rotateZ('+rz+'deg) scale('+k+')'
 const x=end.left+end.width/2,y=end.top+end.height/2
 const k=Math.min(1.18,innerHeight*.84/r.height)
 const finish=Math.min(1,end.height/r.height*1.1)
 const ease='cubic-bezier(.22,.66,.24,1)'
 const fx=ghost.animate([
  {transform:pose(r.left+r.width/2,r.top+r.height/2,1,0,0),opacity:1,easing:'ease-out'},
  {transform:pose(midX,midY,k,-24,4),offset:.3,opacity:1,easing:'cubic-bezier(.42,0,.16,1)'},
  {transform:pose(x,y,finish,-10,-3),offset:.89,opacity:1},
  {transform:pose(x,y,finish,0,0),opacity:0}
 ],{duration:980,fill:'both'})
 const face=source.querySelector('.glass')
 const land=face.querySelector('.land')
 land.animate([{objectPosition:card.dataset.sign==='2'?'68% 50%':card.dataset.sign==='1'?'61% 50%':'48% 50%',scale:1.19},{objectPosition:'50% 50%',scale:1}],{duration:810,fill:'forwards'})
 for(const chip of source.querySelectorAll('.titlePlate,.badge,.serial,.frame,.shine,.flow,.side,.backplate,.heel'))chip.animate([{opacity:1},{opacity:0}],{delay:425,duration:300,fill:'forwards'})
 const curtain=document.createElement('div')
 curtain.className='pageTurn'
 document.body.append(curtain)
 retire(curtain,curtain.animate([{transform:'translateX(0)'},{transform:'translateX(102%)'}],{delay:255,duration:725,easing:ease,fill:'both'}))
 if(dest.width&&dest.bottom>bar.offsetHeight){
  destination.animate([{opacity:0,clipPath:'inset(0 40%)'},{opacity:1,clipPath:'inset(0 0)'}],{delay:620,duration:450,easing:ease,fill:'backwards'})
 }
 retire(ghost,fx)
 flight=fx
}

function toc(){
 return `<div class="toc"><h3>文章目录<small>${pad(heads.length-1)}</small></h3>${heads.map((h,i)=>`<button data-jump="${i}" ${attrs(i,index)}><small>${i?pad(i):'◇'}</small><span>${esc(h.textContent)}</span></button>`).join('')}</div>`
}
function read(i,chapter=0,ratio=0,material){
 window.studyStopWarm()
 keep();userMoved=false;current=articles[i]
 reading=true;document.body.className='reading'+(motion()?'':' still')
 const a=articles[i];document.title=a.title+' · Skrch'
 top()
 const intro=`<div class="intro">${meta(a)}<h1>${fullTitle(a)}</h1><div class="author"><span class="face"><img src="assets/world/portrait-512.webp" alt=""></span>${a.sample?'试排短文':'Skrch'} ${rule} <small>${a.sections.length} 节　 /　 ${a.sample?2:(a.refs||[]).length} 张插图</small></div></div>`
 const hasTOC=a.sections.length>0
 const img=material||pins.find(p=>p.i===i)?.src||picture(a.cover)||art[i%art.length]
 main.innerHTML=`<div class="reader">
 <div class="pages">
 <aside><div class="spine"><img src="${esc(img)}" alt=""><b>${esc(a.short)}</b></div><div id="map"></div></aside>
 <div class="column">${intro}<article><div class="opening" aria-hidden="true">开篇</div>${md.render(a.body||'',{doc:a})}</article>
 <div class="ending">${neighbors(i)}</div></div>
 </div></div>`
 decorate(a,chapter,ratio)
 if((port?parent:window).location.protocol==='file:')$('[data-share]').title='复制本机文章链接'
 if(!hasTOC)$('[data-list]').hidden=true
 heads=$$('article .opening,article h2');chapter=Math.min(chapter,heads.length-1)
 index=chapter
 if(hasTOC)$('#map').innerHTML=toc()
 refs=$$('article img')
 refs.forEach((img,n)=>{
  img.loading=img.dataset.inline&&!dimensions[img.dataset.inline]?'eager':'lazy';img.dataset.pic=n
  const row=libraryData.media.find(r=>r[0]===img.dataset.inline)
  const dims=row?.[4]&&row[5]?row[4]+'/'+row[5]:dimensions[img.dataset.inline]
  if(row&&dims){
   const [width,height]=dims.split('/').map(Number)
   const w=+img.getAttribute("width")||width
   img.width=w;img.height=Math.round(w*height/width)
  }else if(a.sample){img.width=1920;img.height=1080}
  if(!img.alt)img.alt=a.short+' · 插图 '+(n+1)
 })
 if(port){
  const media=new Map(libraryData.media.map(row=>[row[0],row]))
  stopWarm=parent.whenWarm?.(warm=>warm.nearby('notes',refs,img=>!img.complete&&media.get(img.dataset.inline),1800))
 }
 window.scrollTo(0,0)
 if(chapter||ratio){
  userMoved=true
  $('.column').style.animation='none'
  goto(chapter,ratio,false)
  const chapterLink=$('aside [aria-current=true]')
  if(chapterLink)$('aside').scrollTop=chapterLink.offsetTop-130
 }
 update()
}
function startOf(n){
 return n?heads[n].getBoundingClientRect().top+scrollY-bar.offsetHeight-20:0
}
function spot(){
 if(!reading)return [0,0]
 const start=startOf(index),end=index+1<heads.length?startOf(index+1):document.documentElement.scrollHeight
 return [index,Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,end-start)))]
}
function goto(n,r=0,animate=true){
 if(!Number.isInteger(n)||n<0||n>=heads.length)return
 const y=startOf(n),end=n+1<heads.length?startOf(n+1):document.documentElement.scrollHeight
 window.scrollTo({top:y+(end-y)*r,behavior:animate&&motion()?'smooth':'instant'})
}
function update(){
 if(!reading)return
 const total=document.documentElement.scrollHeight-innerHeight
 $('#progress').style.transform='scaleX('+(total?scrollY/total:0)+')'
 const next=total>0&&scrollY>=total-2?heads.length-1:Math.max(0,heads.findLastIndex((h,i)=>!i||h.getBoundingClientRect().top<=bar.offsetHeight+35))
 if(index!==next){
  index=next
  $$('.toc [data-jump]').forEach(el=>el.setAttribute('aria-current',+el.dataset.jump===next))
  const el=$('aside [aria-current=true]')
  if(el){const aside=$('aside')
   if(el.getBoundingClientRect().bottom>aside.getBoundingClientRect().bottom||el.getBoundingClientRect().top<aside.getBoundingClientRect().top)aside.scrollTop+=el.getBoundingClientRect().top-aside.getBoundingClientRect().top-90}
 }
}
const dimensions=window.articleDimensions||{}
function panel(settings){

 drawer.innerHTML=`<div class="drawerHead"><h2>${settings?'阅读设置':reading?'章节目录':'文章目录'}</h2><button data-close aria-label="关闭">${icon('x')}</button></div>`+
 (settings?`<label>正文字号 <output>${font} px</output><input type="range" min="15" max="24" value="${font}" id="size"></label><label>行距 <output>${spacing.toFixed(2)} 倍</output><input type="range" min="1.5" max="2.4" step=".05" value="${spacing}" id="line"></label><button class="reset" data-reset>恢复默认</button>`:
 reading?'<button class="chapterLink" data-share-chapter>复制当前章节链接</button>'+toc():`<div class="entries">${entries(true)}</div>`)

 drawer.setAttribute('aria-label',$('.drawerHead h2').textContent);if(!drawer.open)drawer.showModal()
 if(settings){
  for(const slider of $$('#drawer input'))slider.oninput=()=>{
   const point=spot()
   font=+$('#size').value;spacing=+$('#line').value
   slider.previousElementSibling.textContent=slider.id==='size'?font+' px':spacing.toFixed(2)+' 倍'
   adjustType();goto(...point,false)
  }
 }
}
function setType(){
 document.body.style.setProperty('--font',font+'px');document.body.style.setProperty('--height',spacing)
}
function view(n){
 selectedPic=(n+refs.length)%refs.length
 const pic=refs[selectedPic]
 viewer.innerHTML=`<button data-close aria-label="关闭大图">${icon('x',26)}</button><img src="${esc(pic.src)}" alt="${esc(pic.alt)}"><div><button data-dir="-1" aria-label="上一张">${icon('arrow-left')}</button> ${pad(selectedPic+1)}　/　${pad(refs.length)} <button data-dir="1" aria-label="下一张">${icon('arrow-right')}</button></div>`
 if(!viewer.open)viewer.showModal()
}
function change(id,replace,n){
 if(port)return port.change(id,replace,n)
 history[replace?'replaceState':'pushState'](null,'',id?'#read/'+encodeURIComponent(id)+(n?'/'+n:''):'#notes')
}
function leave(){
 flight?.cancel()
 if(reading){
  if(port&&!entered){port.back();return}
  if(entered){keep();history.back();return}
  library()
 }else port?.exit()
}
function library(){
 home();change(null,true)
}
function route(id,n=0){
 drawer.close();viewer.close();endFlight()
 const i=articles.findIndex(x=>x.id===id)
 if(i===-1){
  home()
  if(returnTarget)$(returnTarget)?.focus({preventScroll:true})
  if(id)$('#count').textContent='文章已撤回或不存在'
 }else {entered=!!document.querySelector(".archive")&&!!returnTarget;read(i,Number.isInteger(n)&&n>=0&&n<=articles[i].sections.length?n:0)}
}
function launch(i,el){
 const replacing=reading
 endFlight()
 const m=el.hasAttribute('data-continue')?last(articles[i]):null
 const n=m?.n||+el.dataset.chapter||0
 opening(i,n,el,m?.r||0)
 change(articles[i].id,replacing,n)
 $('.back').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 if(e.target===drawer||e.target===viewer){e.target.close();return}
 const el=e.target.closest('button,[data-pic]')
 if(!el)return
 const k=el.dataset
 if('pickup' in k){
  const mark=last(current);el.remove()
  if(mark)goto(mark.n,mark.r)
 }
 if('copy' in k)copyText(el.parentElement.nextElementSibling.textContent,el,'代码')
 if('share' in k)copyText(shareURL(0),el,'文章链接')
 if('shareChapter' in k)copyText(shareURL(index),el,index?'章节链接':'文章链接')
 if('close' in k)el.closest('dialog').close()
 if('list' in k)panel(false)
 if('font' in k)panel(true)
 if('exit' in k)port.exit()
 if('back' in k)leave()
 if('library' in k){if(entered)leave();else library()}
 if('cat' in k){category=+k.cat;filterList();$('.catalogue .entries').scrollTop=0}
 if('reset' in k){const p=spot();font=18;spacing=1.95;panel(true);adjustType();goto(...p,false)}
 if('open' in k){drawer.close();launch(+k.open,el)}
 if('jump' in k){drawer.close();userMoved=true;goto(+k.jump)}
 if('pic' in k)view(+k.pic)
 if('dir' in k)view(selectedPic+Number(k.dir))
})
document.addEventListener('keydown',e=>{
 if(drawer.open||e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(viewer.open){if(d)view(selectedPic+d);return}
 if(e.key==='Escape'&&!e.repeat){e.preventDefault();leave()}
 if(['Enter',' '].includes(e.key)&&e.target.hasAttribute('data-pic')){e.preventDefault();view(+e.target.dataset.pic)}
})
window.addEventListener('scroll',update,{passive:true})
reduced.onchange=()=>{
 endFlight()
 if(!reading)home()
 else {
  document.body.classList.toggle('still',!motion())
  if(!motion())$('.reader').getAnimations().forEach(a=>a.cancel())
 }
}
window.studyBack=leave;window.studyRoute=route
function localRoute(){
 let id
 try{id=decodeURIComponent(location.hash.split('/')[1]||'')}catch{}
 route(id,Number(location.hash.split('/')[2])||0)
}
const feedback=document.createElement('div')
feedback.id='feedback'
feedback.setAttribute('role','status')
feedback.hidden=true
setType()
if(port)route(port.id,port.chapter)
else{
 history.scrollRestoration='manual'
 window.addEventListener('popstate',localRoute)
 localRoute()
}
})()
