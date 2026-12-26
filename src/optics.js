const $=s=>document.querySelector(s), stage=$('#stage'),viewer=$('#viewer'), glass=$('#glass'), img=$('#glass img')
const icons={prev:'M15 5 8 12l7 7',next:'M9 5l7 7-7 7',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M5 5l14 14M5 19 19 5',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',flip:'M2 9a10 6 0 1 1 3 6m0-5v5h5M12 3v18',link:'M5 19 19 5M6 5h13v13',lens:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M12 8a4 4 0 1 0 .01 0',arr:'M3 12h18m-7-7 7 7-7 7'}
icons.view=icons.full;icons.dismiss=icons.close
const icon=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const port=parent.photoPort,front=port.front,esc=parent.shelfEsc
const media=new Map(front.media.map(row=>[row[0],row]))
const records=front.items.filter(c=>c.type==='photo'&&parent.Shelf.images(c).some(id=>media.has(id))).sort((a,b)=>(a.rank||0)-(b.rank||0))
const albums=records.map(c=>[c.title,c.tag,parent.Shelf.images(c).filter(id=>media.has(id))])
const num=n=>String(n).padStart(2,'0'),src=(id,small=false)=>small&&media.get(id)[3]||media.get(id)[2]
const system=matchMedia('(prefers-reduced-motion: reduce)'),reduce={get matches(){return port.quiet||system.matches}}
if(port.quiet)document.body.classList.add('quietUI')
$('#leave').innerHTML=icon('prev')+port.label
$('#leave').onclick=port.exit
$('#brand').ariaLabel=port.label
$('#brand').onclick=port.exit
window.photoBack=port.exit
if(!albums.length){
 stage.innerHTML='<h1 style="margin:auto">暂无影像</h1>'
 window.onkeydown=e=>{if(e.key==='Escape')port.exit()}
}else{
let mode='B',a=Math.max(0,records.findIndex(x=>x.id===port.id)),f=Math.min(albums[a][2].length-1,Math.max(0,(port.chapter||1)-1)),quietTimer,touchMode=false,wakeOnly=false
const index=albums.map((_,i)=>i===a?f:0),now=()=>albums[a][2][f], caption=()=>albums[a][0]+' · '+num(f+1)+' / '+num(albums[a][2].length)
const description=(i,j)=>{const c=records[i],id=albums[i][2][j];return (id===c.cover?c.alt:c.extra?.find(x=>x.id===id)?.alt)||c.title+' 第 '+(j+1)+' 张'}
const photo=(i,j,small=true)=>`<img draggable="false" fetchpriority="low" src="${esc(src(albums[i][2][j],small))}" alt="${esc(description(i,j))}">`
const nav=(k,title)=>`<button data-do="${k}" aria-label="${title}" title="${title}">${icon(k)}</button>`
for(const b of viewer.querySelectorAll('button:empty'))b.innerHTML=icon(b.dataset.do)
function roll(i){
 return albums[i][2].map((id,j)=>`<button data-frame="${j}" aria-pressed="${a===i&&j===f}">${photo(i,j)}<b>${num(j+1)}</b></button>`).join('')
}
function rail(){
 return albums.map(([name,en,ids],i)=>`<button data-album="${i}" aria-pressed="${a===i}">${photo(i,Math.max(0,ids.indexOf(records[i].poster)))}<span>${esc(name)}<small>${num(ids.length)} 张</small></span></button>`).join('')
}
const designs={
 B:{rect:[40,39.25,1080,607.5],control:1151,parts:['Mounts','Interface','Core'],name:'息壤悬浮光幕'},
}
const asset=k=>`<img class="layer ${k}" src="assets/lens/${mode}-${k}.webp" alt="" draggable="false">`
stage.innerHTML=`<aside><div class="eyebrow">Wuling &nbsp; / &nbsp; Photographs</div>
 <h1>影像记录</h1><div class="albums">${rail()}</div>
 <button class="all" data-do="sheet">${icon('grid')} 全部底片</button></aside>
 <section class="bench"><div id="device"></div>
 <div class="track">${nav('prev','上一张')}<div class="rail"></div>${nav('next','下一张')}<span id="count"></span></div></section>
 <dialog id="sheet"><div><h2>全部底片</h2>${nav('dismiss','关闭底片')}</div>
 ${albums.map(([name,,ids],i)=>`<h3>${esc(name)} &nbsp; / &nbsp; ${num(ids.length)}</h3><div class="film">${ids.map((_,j)=>`<button data-jump="${i}-${j}">${photo(i,j)}</button>`).join('')}</div>`).join('')}</dialog>`
const bench=$('#device'), sheet=$('#sheet')
let buildId=0,slideId=0,transition=null
function setup(k){
 mode=k
 const batch=++buildId
 document.body.dataset.design=mode
 const {rect:[x,y,w,h],parts,control}=designs[k]
 const t=control-25
 const unit=`left:${x/12}%;top:${y/6.86}%;width:${w/12}%;height:${h/6.86}%`
 bench.innerHTML=`<div class="rig entering" style="--ctrl:${control/12}%">
 ${asset('Substrate')}
 <button class="screen" style="${unit}" data-do="view" aria-label="进入沉浸观赏">
 <div class="live"></div><i class="focus"></i><i class="glaze"></i></button>
 ${parts.flatMap(k=>k==='Mounts'?[asset(k),asset(k)]:[asset(k)]).join('')}
 <svg class="pulse" viewBox="0 0 1200 686" aria-hidden="true">
 <rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="6" pathLength="100"/>
 </svg>
 <div class="readout" aria-hidden="true">${k==='C'?Array.from({length:27},(_,i)=>'<i></i>').join(''):'<i></i>'}</div>
 <div class="touch" style="left:${t/12}%">${nav('prev','上一张')}<button aria-label="上下拖动换片，轻点放大" title="上下拖动换片，轻点放大" id="slide"></button>${nav('next','下一张')}</div>
 </div>`
 const rig=$('.rig')
 wireSlider()
 // A fast switch can replace the first image while the decorative layers load.
 function reveal(){
  if(batch!==buildId||!rig.classList.contains('entering'))return
  rig.classList.remove('entering')
  if(reduce.matches)return
  rig.classList.add('opening')
  setTimeout(()=>{if(batch===buildId)rig.classList.remove('opening')},1330)
 }
 rig.addEventListener('art-ready',reveal,{once:true})
 show(0)
 Promise.all([...rig.querySelectorAll('.layer')].map(n=>n.decode().catch(()=>{n.hidden=true}))).then(reveal)
}
function jump(i,j=index[i]){
 const d=a!==i?i-a:j-f
 f=index[i]=j;a=i;show(Math.sign(d))
}
function advance(dir){
 const count=albums[a][2].length
 f=index[a]=(f+dir+count)%count;show(dir)
}
function retryImage(container){
 if(container.querySelector('.retryImage'))return
 const retry=document.createElement('button')
 retry.className='retryImage'
 retry.textContent='图片加载失败，点击重试'
 retry.onclick=()=>show(0)
 container.append(retry)
}
function show(dir){
 $('#title').textContent=albums[a][0]
 $('#title').title=records[a].body||albums[a][0]
 $('.screen').title=description(a,f)
 port.change(records[a].id,true,f+1)
 if(dir)port.sound('snap')
 const ticket=++slideId
 $('.rig .retryImage')?.remove()
 const fraction=f/(albums[a][2].length-1||1)
 bench.style.setProperty('--pos',fraction)
 if(mode==='C')document.querySelectorAll('.readout i').forEach((n,i)=>n.classList.toggle('on',i<=Math.round(fraction*26)))
 if(dir&&$('.rig.opening'))$('.rig').classList.remove('opening')
 $('#count').innerHTML=`<strong>${num(f+1)}</strong> / ${num(albums[a][2].length)}`
 if($('.rail').dataset.album!==String(a)){
  $('.rail').innerHTML=roll(a)
  $('.rail').dataset.album=a
 }
 for(const el of document.querySelectorAll('[data-album]'))el.setAttribute('aria-pressed',+el.dataset.album===a)
 for(const el of document.querySelectorAll('[data-frame]'))el.setAttribute('aria-pressed',+el.dataset.frame===f)
 const frame=$('[data-frame][aria-pressed=true]'),parent=frame.parentElement
 parent.scrollTo({left:frame.offsetLeft+frame.offsetWidth/2-parent.clientWidth/2,behavior:dir&&!reduce.matches?'smooth':'instant'})
 if(viewer.open)loadFull()
 const live=$('.live'),pic=new Image()
 pic.fetchPriority='high'
 pic.onerror=()=>{
  if(ticket!==slideId)return
  pic.remove()
  $('.rig').dispatchEvent(new Event('art-ready'))
  retryImage($('.rig'))
 }
 pic.src=src(now());pic.alt=description(a,f);pic.draggable=false
 // Keep navigation synchronous. A background request never controls the viewer.
 window.cancelPhotoWarm?.()
 window.cancelPhotoWarm=window.parent.whenWarm?.(warm=>{
  const nearby=warm.neighbors(albums[a][2],f,dir).slice(0,1).map(id=>media.get(id))
  // Let the switch animation and any rapid follow-up taps finish first.
  warm.plan('photos',nearby,[pic,...bench.querySelectorAll('.layer')],dir?900:420)
 })
 const instant=!dir||viewer.open||reduce.matches
 if(instant&&!live.firstElementChild)live.replaceChildren(pic)
 pic.decode().then(()=>{
  if(ticket!==slideId)return
  if($('.rig.entering'))$('.rig').dispatchEvent(new Event('art-ready'))
  if(instant){if(pic.parentNode!==live)live.replaceChildren(pic);return}
  const anim=(el,keyframes,duration)=>{
   el.getAnimations().filter(n=>n.id==='switch').forEach(n=>n.cancel())
   return el.animate(keyframes,{id:'switch',duration,easing:'cubic-bezier(.2,.74,.2,1)'})
  }
  const old=live.lastElementChild
  live.replaceChildren(...(old?[old,pic]:[pic]))
  anim(pic,[{opacity:.15,filter:'blur(7px)',transform:'scale(1.035)'},{opacity:1,filter:'blur(0)',transform:'none'}],405).onfinish=()=>old?.remove()
  anim($('.focus'),[{opacity:0,transform:'scale(1.6)'},{opacity:.94,offset:.52},{opacity:0,transform:'scale(1)'}],620)
  anim($('.pulse rect'),[{opacity:0,strokeDashoffset:'0'},{opacity:1,offset:.17},{opacity:0,strokeDashoffset:String(-dir*103)}],800)
  if(mode==='B')anim($('.Core'),[{transform:'rotateY('+(-dir*180)+'deg) scale(.85)'},{transform:'rotateY(0) scale(1.02)'}],630)
  else anim($('.Interface'),[{filter:'brightness(1)'},{filter:'brightness(1.65) saturate(1.6)',offset:.27},{filter:'none'}],560)
 },()=>{if(ticket===slideId&&!pic.naturalWidth)pic.onerror()})
}
function wireSlider(){
 const el=$('#slide')
 let start,steps=0,slid=false
 el.onpointerdown=e=>{start=e.clientY;steps=0;slid=false;el.setPointerCapture(e.pointerId)}
 el.onpointerup=e=>{if(start!==undefined&&Math.abs(e.clientY-start)>6)slid=true}
 el.onpointermove=e=>{
  if(start===undefined)return
  const next=Math.round((e.clientY-start)/Math.max(25,bench.offsetHeight*.065))
  if(Math.abs(e.clientY-start)>6)slid=true
  if(next!==steps){const count=albums[a][2].length;f=index[a]=((f+next-steps)%count+count)%count;show(Math.sign(next-steps));steps=next}
 }
 el.onlostpointercapture=el.onpointercancel=()=>start=undefined
 el.onclick=e=>{if(!slid||!e.detail)openFull();slid=false}
}
function wake(){
 clearTimeout(quietTimer);viewer.classList.remove('quiet')
 if(viewer.open)quietTimer=setTimeout(()=>{
  if(!viewer.matches(':has(button:focus-visible)')&&(touchMode||!viewer.querySelector('.hud:hover,.back:hover,.ahead:hover')))viewer.classList.add('quiet')
 },3000)
}
function fly(out){
 transition?.cancel()
 const r=$('.screen').getBoundingClientRect()
 const row=media.get(now()),ratio=row[4]/row[5]||16/9
 const scale=Math.min(r.width,r.height*ratio)/Math.min(innerWidth,innerHeight*ratio)
 const dx=r.x+r.width/2-innerWidth/2,dy=r.y+r.height/2-innerHeight/2
 if(reduce.matches){viewer.classList.remove('travel');if(out)viewer.close();return}
 const small={transform:`translate(${dx}px,${dy}px) scale(${scale})`,backgroundColor:'transparent'}
 const big={transform:'none',backgroundColor:'#071211'}
 viewer.classList.add('travel')
 for(const [i,layer] of [...bench.querySelectorAll('.Mounts')].entries()){
  const frames=[{transform:'none',opacity:1},{transform:'translateX('+(i?6:-6)+'%)',opacity:0}]
  layer.animate(out?frames.reverse():frames,{duration:out?400:520,easing:'cubic-bezier(.4,0,.15,1)'})
 }
 transition=viewer.animate(out?[big,small]:[small,big],{duration:out?400:600,easing:'cubic-bezier(.55,.02,.2,1)'})
 transition.onfinish=()=>{
  if(out)viewer.close()
  viewer.classList.remove('travel')
  transition=null
 }
}
function openFull(){if(viewer.open)return;port.sound('enter');viewer.showModal();loadFull();fly(false)}
function closeFull(){
 if(!viewer.open)return
 if(ownFull&&parent.document.fullscreenElement)parent.document.exitFullscreen().catch(()=>{})
 port.sound('press');adjust();fly(true)
}

let zoom=1,x=0,y=0,drag
function adjust(z=1,dx=0,dy=0){
 zoom=Math.min(4,Math.max(1,z))
 const fit=Math.min(glass.clientWidth/(img.naturalWidth||1),glass.clientHeight/(img.naturalHeight||1))
 const bound=(n,s,w)=>Math.sign(n)*Math.min(Math.abs(n),Math.max(0,(s*fit*zoom-w)/2))
 x=bound(dx,img.naturalWidth,glass.clientWidth);y=bound(dy,img.naturalHeight,glass.clientHeight)
 img.style.transform=`translate(${x}px,${y}px) scale(${zoom})`
 glass.style.cursor=zoom>1?'grab':'zoom-in'
 $('[data-do=reset]').textContent=Math.round(zoom*100)+'%'
}
function loadFull(){
 viewer.querySelector('.retryImage')?.remove()
 img.style.visibility=''
 img.onerror=()=>{
  img.style.visibility='hidden'
  retryImage(viewer)
 }
 img.src=src(now());img.alt=description(a,f);$('#label').textContent=caption()
 $('#legend').textContent=description(a,f)
 adjust();wake()
}
viewer.oncancel=e=>{e.preventDefault();closeFull()}
glass.onpointerdown=e=>{if(wakeOnly)return;drag=[e.clientX,e.clientY,x,y];glass.setPointerCapture(e.pointerId)}
glass.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(zoom>1)adjust(zoom,drag[2]+dx,drag[3]+dy)
}
glass.onpointerup=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(zoom===1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))advance(dx<0?1:-1)
 else if(Math.hypot(dx,dy)<6)adjust(zoom===1?2:1,innerWidth/2-e.clientX,innerHeight/2-e.clientY)
 drag=null
}
glass.onlostpointercapture=glass.onpointercancel=()=>drag=null
glass.onwheel=e=>{e.preventDefault();adjust(zoom*(e.deltaY<0?1.15:1/1.15),x,y);wake()}
window.onresize=()=>{if(viewer.open)adjust(zoom,x,y)}

let ownFull=false
const actions={
 view:openFull,close:closeFull,prev:()=>advance(-1),next:()=>advance(1),up:()=>adjust(zoom+.5,x,y),down:()=>adjust(zoom-.5,x,y),reset:()=>adjust(),
 full:async()=>{try{if(parent.document.fullscreenElement)await parent.document.exitFullscreen();else{await parent.document.documentElement.requestFullscreen();ownFull=true}}catch{$('[data-do=full]').hidden=true}},
 sheet:()=>{sheet.showModal();const current=$('[data-jump="'+a+'-'+f+'"]');current.focus({preventScroll:true});current.scrollIntoView({block:'nearest'})},
 dismiss:()=>sheet.close()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.do)actions[d.do]()
 if(d.album!==undefined)jump(+d.album)
 if(d.frame!==undefined)jump(a,+d.frame)
 if(d.jump){sheet.close();jump(...d.jump.split('-').map(Number))}
 wake()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open&&!viewer.open){e.preventDefault();port.exit();return}
 if(e.ctrlKey||e.metaKey||e.altKey||sheet.open)return
 wake()
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
 if(viewer.open&&['=','+','-','0'].includes(e.key))actions[e.key==='0'?'reset':e.key==='-'?'down':'up']()
})
let lastTurn=-1000,lastDir=0
bench.addEventListener('wheel',e=>{
 if(!e.deltaY||e.ctrlKey)return
 e.preventDefault()
 const dir=Math.sign(e.deltaY),now=performance.now()
 if(now-lastTurn>170||dir!==lastDir)advance(dir)
 lastTurn=now;lastDir=dir
},{passive:false})
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')touchMode=false
 if(viewer.open){wake();return}
 if(touchMode||reduce.matches||sheet.open)return
 const dx=e.clientX/innerWidth-.5,dy=e.clientY/innerHeight-.5
 bench.style.setProperty('--dx',dx)
 bench.style.setProperty('--dy',dy)
})
document.addEventListener('pointerdown',e=>{
 touchMode=e.pointerType==='touch'
 wakeOnly=viewer.open&&viewer.classList.contains('quiet')&&touchMode
 wake()
},true)
document.addEventListener('click',e=>{
 if(wakeOnly&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 wakeOnly=false
},true)
document.addEventListener('focusin',wake)
document.addEventListener('fullscreenchange',()=>{if(viewer.open)adjust()})
window.photoBack=()=>sheet.open?sheet.close():viewer.open?closeFull():port.exit()
window.photoRoute=(id,n)=>{const i=Math.max(0,records.findIndex(x=>x.id===id));jump(i,Math.max(0,Math.min((n||1)-1,albums[i][2].length-1)))}
setup(mode)
}
