(()=>{
'use strict'
const stage=document.querySelector('main'), host=document.getElementById('showroom')
const shadow=host.attachShadow({mode:'open'}), q=s=>shadow.querySelector(s)
const media=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>media.matches||stage.dataset.motion==='off'
const sound=k=>window.wlSound?.(k)
const projectMedia=new Map(frontShelf.media.map(row=>[row[0],row]))
const {phone:mobile={},images={}}=frontShelf.items.find(x=>x.details?.route==='exam')?.details||{}
const screens=Object.keys(images).map(Number)
function img(id,small=false){
 const row=projectMedia.get(images[id])
 return (small&&row[3])||row[2]
}
let active=false, initialized=false, entry, mode, current=0, focusID=3, origin, anims=[], viewIndex=0, zoom=1
let box,surface,view,frame,drag,dialog,rig,phone,screen
const products=Object.fromEntries(frontShelf.items.filter(x=>x.details).map(x=>[
 x.details.route,{...x.details,id:x.id,name:x.title,category:x.tag,url:x.url}
]))
const marks=products.exam?.tabs || []
let project='exam',palette,lab,widget,copyTimer
const last={exam:0,palette:0}
const isPalette=()=>project==='palette'
const record=id=>window.frontShelf.items.find(x=>x.type==='project'&&x.id===(id==='exam'?'examapp':id))
function catalog(){
 lab=q('.lab');widget=q('.demo')
 for(const [id,item] of Object.entries(products)){
  if(!record(id))continue
  item.name=record(id).title
  item.category=record(id).tag||item.category
  const b=document.createElement('button')
  b.dataset.id=id
  b.innerHTML='<small>0'+(q('.picks').childElementCount+1)+'</small>';b.append(item.name)
  b.onclick=()=>switchProject(id)
  q('.picks').append(b)
 }
 q('#filter').oninput=search
 q('#clear').onclick=()=>{q('#filter').value='';search();q('#filter').focus()}
 q('#copy-help').onclick=async e=>{
  const item=products[project],b=e.currentTarget
  try{
   await navigator.clipboard.writeText(item.name+' '+item.version+'\n'+item.help.join('\n')+'\n'+q('.download').href)
   b.textContent='已复制'
  }catch{b.textContent='请手动选择上方说明复制'}
  clearTimeout(copyTimer);copyTimer=setTimeout(()=>b.textContent='复制安装说明',2100)
 }
 q('#exit-lab').onclick=()=>lab.close()
 q('#back-mode').onclick=()=>choose(current-1)
 q('#next-mode').onclick=()=>choose(current+1)
 lab.onclose=()=>{if(!lab.open)screen.before(widget)}
}
function search(){
 const text=q('#filter').value.trim().toLowerCase()
 let found
 for(const b of q('.picks').children){
  const id=b.dataset.id,item=products[id]
  b.hidden=![item.name,item.category,item.title,item.intro,...item.stack,...item.tabs.map(x=>x[0])].join(' ').toLowerCase().includes(text)
  if(!b.hidden)found??=id
 }
 q('#empty').hidden=!!found
 q('#clear').hidden=!text
 box.classList.toggle('no-match',!found)
 if(found&&q('.picks [data-id="'+project+'"]').hidden)switchProject(found)
}
function switchProject(id){
 if(project===id)return
 stop();resetTilt();project=id;current=last[id]
 populate();select(current);save();sound('slide')
 animate(q('.copy'),[{opacity:0,translate:'0 10px'},{}],350)
 animate(q('.show'),[{opacity:0,translate:'2%'},{}],400)
}
function populate(){
 const item=products[project],repo=item.url
 document.title=item.name+' · Skrch'
 box.classList.toggle('plugin',isPalette())
 for(const b of q('.picks').children)b.setAttribute('aria-pressed',b.dataset.id===project)
 q('.type').innerHTML='<i></i>'+window.shelfEsc(item.category)+'<span>'+window.shelfEsc(item.version)+'</span>'
 q('h1').textContent=item.name
 q('.copy h2').textContent=item.title
 q('.copy p').textContent=item.intro
 q('.stack').innerHTML=item.stack.map(window.shelfEsc).join('<b>/</b>')
 q('.download').href=repo+'/releases/tag/'+item.release
 q('.download').firstChild.textContent=item.cta+' '
 q('.actions a+a').href=repo
 const story=q('.story')
 const essay=window.frontShelf.items.find(x=>x.id===item.story)
 story.hidden=isPalette()||!essay
 if(essay){
  story.href='#reading'
  story.textContent='开发随笔 / '+(essay.short||essay.title)
  story.onclick=e=>{e.preventDefault();window.visitShelf(1,story,essay.id)}
 }
 q('aside p').textContent=item.help[0]
 q('aside p+p').textContent=item.help[1]
 q('aside a').href=repo+'#readme'
 q('#copy-help').textContent='复制安装说明'
 q('footer').replaceChildren()
 item.tabs.forEach(([title,en,id],i)=>{
  const b=document.createElement('button')
  const visual=isPalette()?'<i class="sample color'+i+'"><i></i></i>':'<img alt="" src="'+img(id,true)+'">'
  b.innerHTML=visual+'<span><strong>'+window.shelfEsc(title)+'</strong><small>0'+(i+1)+'　/　'+window.shelfEsc(en)+'</small></span>'
  if(!isPalette())b.firstChild.onerror=()=>b.firstChild.hidden=true
  b.onclick=()=>choose(i)
  q('footer').append(b)
 })
 if(isPalette()&&!palette)palette=window.makePalette(widget,{index:current,onChange:choose})
 for(const el of document.querySelectorAll('.examName'))el.textContent=item.name
 for(const el of document.querySelectorAll('.examMeta'))el.textContent=item.category+'    /    '+item.version
}
function enlarge(){
 if(!isPalette())return inspect(focusID)
 stop();sound('enter')
 q('.desk').append(widget);lab.showModal()
 q('#exit-lab').focus()
 animate(lab,[{opacity:0,scale:.97},{}],260)
}
function stop(){
 anims.forEach(a=>a.cancel())
 anims=[]
}
function animate(el,keys,duration,delay=0,easing='cubic-bezier(.19,.83,.23,1)'){
 if(still()||document.hidden)return
 const anim=el.animate(keys,{duration,delay,easing,fill:'backwards'})
 anims.push(anim)
}
function adjust(){
 host.classList.toggle('still',still())
 if(!initialized)return
 if(still()){stop();resetTilt()}
}
media.addEventListener('change',adjust)
new MutationObserver(adjust).observe(stage,{attributes:true,attributeFilter:['data-motion']})
function resetTilt(){
 rig.style.removeProperty('--rx');rig.style.removeProperty('--ry')
}
function mount(){
 if(initialized)return
 shadow.append(document.getElementById('hall-template').content.cloneNode(true))
 initialized=true
 box=q('.hall');rig=q('.rig');screen=q('.screen');phone=q('.handset');dialog=q('dialog')
 surface=q('.sheet');view=q('.viewport')
 q('#leave').onclick=()=>leave()
 q('.brand').onclick=()=>leave(true)
 q('#file-tab').onclick=()=>switchMode('file')
 q('#stage-tab').onclick=()=>switchMode('projects')
 q('.show').onpointermove=e=>{
  if(isPalette()||still()||e.pointerType==='touch'||mode==='file'||e.buttons)return
  const rect=rig.getBoundingClientRect()
  rig.style.setProperty('--rx',((.5-(e.clientY-rect.top)/rect.height)*5)+'deg')
  rig.style.setProperty('--ry',(((e.clientX-rect.left)/rect.width-.5)*8)+'deg')
 }
 q('.show').onpointerleave=resetTilt
 for(let j=0;j<12;j++){
  const spark=document.createElement('i')
  spark.style.cssText='left:'+(j%2?5+j%5:84+j%6)+'%;top:'+(15+j*19%66)+'%;scale:'+(0.46+j%4*.28)+';animation-delay:-'+j*.57+'s'
  q('.crystals').append(spark)
 }
 catalog()
 screen.onclick=()=>screen.classList.contains('missing')?select(current):inspect(marks[current][2])
 phone.onclick=()=>phone.firstElementChild.classList.contains('missing')?select(current):inspect(marks[current][3])
 view.onclick=()=>{if(surface.classList.contains('missing'))present()}
 q('#enlarge').onclick=enlarge
 q('#done').onclick=()=>dialog.close()
 dialog.oncancel=e=>{e.preventDefault();dialog.close()}
 dialog.onclose=()=>{if(!dialog.open){drag=null;surface.replaceChildren()}}
 q('#prev').onclick=()=>turn(-1);q('#next').onclick=()=>turn(1)
 q('#larger').onclick=()=>scale(zoom*1.5)
 q('#smaller').onclick=()=>scale(zoom/1.5)
 q('#fit').onclick=()=>scale(1)
 view.onwheel=e=>{
  if(e.ctrlKey||e.metaKey||!frame?.naturalWidth)return
  e.preventDefault();scale(zoom*Math.exp(Math.max(-.42,Math.min(.42,-e.deltaY*.002))),e)
 }
 view.onpointerdown=e=>{
  if(e.button!==0||drag)return
  view.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:view.scrollLeft,t:view.scrollTop}
 }
 view.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(Math.hypot(x,y)>5)drag.moved=true
  if(drag.moved){view.scrollLeft=drag.l-x;view.scrollTop=drag.t-y}
 }
 view.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved)scale(zoom<1.1?2:1,e)
  drag=null
 }
 view.onlostpointercapture=view.onpointercancel=()=>drag=null
 window.addEventListener('resize',()=>{if(active){stop();if(dialog.open)scale(zoom)}})
}
function photo(el,id,alt){
 const im=new Image()
 im.alt=alt
 el.classList.remove('missing')
 im.fetchPriority='high'
 im.src=img(id)
 // Only the live request may remove the preview or report an error.
 const preview=img(id,true)
 const prior=el.querySelector('img:not(.veil,.underlay)')
 el.replaceChildren(im)
 if(!im.complete&&preview!==im.getAttribute('src')){
  const under=new Image()
  under.alt=''
  under.className='underlay'
  under.src=preview
  under.onerror=()=>under.remove()
  el.prepend(under)
  if(prior?.naturalWidth&&el!==surface&&!under.complete){
   const copy=prior.cloneNode()
   copy.alt='';copy.className='underlay'
   el.prepend(copy)
   under.onload=()=>copy.remove()
  }
  im.addEventListener('load',()=>{
   if(im.parentNode===el)el.querySelectorAll('.underlay').forEach(node=>node.remove())
  },{once:true})
 }
 im.onerror=()=>{
  if(im.parentNode!==el)return
  el.classList.add('missing')
  el.textContent='图片加载失败，点击重试'
 }
 return im
}
let cancelWarm
function prepareScreens(ids,index,dir,foreground){
 cancelWarm?.()
 cancelWarm=window.whenWarm?.(warm=>{
  const [id]=warm.neighbors(ids,index,dir)
  warm.plan('projects',[projectMedia.get(images[id])],foreground)
 })
}
function stopScreens(){
 cancelWarm?.();cancelWarm=null
 window.wlWarm?.stop('projects')
}
function select(i,dir=1){
 current=i
 last[project]=i
 if(isPalette()){
  stopScreens()
  palette.select(i)
  q('.caption').textContent=products.palette.tabs[i][2]+' · 示意'
  q('.lab .walk p').textContent=q('.caption').textContent
 }else{
 const [title,,desk,mob,desc]=marks[i]
  focusID=mobile[mob]&&i===3&&mode!=='file'?mob:desk
  screen.setAttribute('aria-label','放大查看 · '+title)
  const visible=[photo(screen,desk,title)]
  phone.hidden=!mobile[mob]
  if(!phone.hidden){
   phone.setAttribute('aria-label','放大查看 · '+mobile[mob][0])
   visible.push(photo(phone.firstElementChild,mob,mobile[mob][0]))
  }
  phone.classList.toggle('selected',i===3)
  prepareScreens(marks.map(tab=>tab[2]),i,dir,visible)
  q('.caption').textContent=desc
 }
 q('.step').textContent='0'+(i+1)+' / 04'
 ;[...q('footer').children].forEach((button,k)=>button.setAttribute('aria-pressed',k===i))
}
function choose(i){
 const count=products[project].tabs.length
 i=(i+count)%count
 if(i===current){if(!isPalette()&&q('.missing'))select(i);return}
 const dir=i>current?1:-1
 stop();select(i,dir);save()
 sound('snap')
 if(!isPalette()&&screen.lastElementChild)animate(screen.lastElementChild,[{opacity:.4,translate:(dir*8)+'%',filter:'brightness(1.6)'},{}],370)
 animate(q('.caption'),[{opacity:0,translate:'0 40%'},{}],340)
 animate(phone,[{translate:'0 3%'},{}],430)
}
function applyMode(m){
 mode=m
 q('#filter').value='';search()
 box.classList.toggle('file',mode==='file')
 for(const id of ['stage','file'])q('#'+id+'-tab').setAttribute('aria-pressed',(id==='file')===(mode==='file'))
 box.scrollTop=0
 select(current)
}
function switchMode(m){
 if(mode===m)return
 stop();applyMode(m);save();sound('slide')
 animate(q('.show'),[{opacity:0,translate:'0 4%'},{}],400)
 if(m==='file')animate(q('aside'),[{opacity:0,translate:'0 15px'},{}],380,65)
}
function inspect(id){
 stop();sound('enter')
 if(!dialog.open)dialog.showModal()
 viewIndex=screens.indexOf(id);present()
 animate(dialog,[{opacity:0,scale:.97},{}],260)
 q('#done').focus({preventScroll:true})
}
function turn(d){
 viewIndex=(viewIndex+d+screens.length)%screens.length
 present(d);sound('snap')
}
function present(dir=1){
 drag=null;zoom=1
 const id=screens[viewIndex],info=marks.find(m=>m[2]===id)
 const [title,text]=mobile[id]||[info[0],info[5]]
 q('#annotation').textContent=text
 q('#label').textContent=title
 q('#position').textContent='0'+(viewIndex+1)+' / '+String(screens.length).padStart(2,'0')
 frame=photo(surface,id,title)
 prepareScreens(screens,viewIndex,dir,[frame])
 surface.style.cssText='';q('#fit').textContent='100%'
 frame.onload=()=>scale(1)
 if(frame.complete)scale(1)
 if(!still())frame.animate([{opacity:.25},{}],{duration:215})
}
function scale(n,e){
 if(!frame?.naturalWidth||!dialog.open)return
 const {clientWidth:w,clientHeight:h,scrollLeft:l,scrollTop:t}=view
 const r=view.getBoundingClientRect(),x=e?e.clientX-r.x:w/2,y=e?e.clientY-r.y:h/2
 const real=Math.min((w-18)/frame.naturalWidth,(h-20)/frame.naturalHeight)
 const nz=Math.min(6,Math.max(1,n)),k=nz/zoom
 const W=real*frame.naturalWidth*nz,H=real*frame.naturalHeight*nz
 const beforeX=surface.offsetWidth/2,beforeY=surface.offsetHeight/2
 frame.style.width=W+'px';frame.style.height=H+'px'
 surface.style.width=Math.max(W,w)+'px';surface.style.height=Math.max(H,h)+'px'
 view.scrollLeft=surface.offsetWidth/2+(l+x-beforeX)*k-x
 view.scrollTop=surface.offsetHeight/2+(t+y-beforeY)*k-y
 view.style.cursor=nz>1?'grab':'zoom-in'
 zoom=nz;q('#fit').textContent=Math.round(zoom*100)+'%'
 q('#smaller').disabled=nz<=1;q('#larger').disabled=nz>=6
}
function reveal(start){
 const fade=[{opacity:0,translate:'0 16px'},{}]
 if(!start){animate(box,[{opacity:0},{}],310);animate(q('.show'),fade,430);return}
 const screen=isPalette()?widget:q('.screen')
 const cover=document.querySelector('#dial .portal img')
 if(cover){
  const overlay=new Image()
  overlay.src=cover.src;overlay.className='veil';overlay.alt=''
  screen.append(overlay)
  const wipe=overlay.animate([{opacity:1},{opacity:1,offset:.43},{opacity:0}],{duration:620,fill:'both'})
  wipe.onfinish=wipe.oncancel=()=>overlay.remove()
  anims.push(wipe)
 }
 animate(q('.catalog'),fade,390,320)
 const {left,top}=rig.getBoundingClientRect(),w=screen.offsetWidth,h=screen.offsetHeight
 const x=start.left+start.width/2-left-screen.offsetLeft-w/2
 const y=start.top+start.height/2-top-screen.offsetTop-h/2
 const d=start.width/h
 const tx=x+(1-d)*w/2,ty=y+(1-d)*h/2
 const ease='cubic-bezier(.36,.02,.17,1)'
 animate(screen,[
  {transform:'matrix('+[d,0,0,d,tx,ty]+')',clipPath:'inset(0 21.875% round 50%)'},
  {transform:'matrix(.984,.1395,-.0575,1.042,0,0)',clipPath:'inset(0 0% round 0%)'}
 ],615,0,ease)
 animate(screen.firstChild,[{scale:1.08,filter:'brightness(.95)'},{scale:1.04,filter:'brightness(1.06)',offset:.6},{scale:1,filter:'brightness(1)'}],665)
 animate(q('.wash'),[{opacity:0},{opacity:1}],395,58,'cubic-bezier(.35,.09,.25,1)')
 for(const node of [q('.mist'),q('.grid'),q('.crystals'),q('.tide')])animate(node,[{opacity:0},{}],530,150)
 ;[...document.querySelectorAll('#wheel .petal')].forEach((el,i)=>{
   animate(el,[{translate:'0 0',opacity:1},{translate:['-36% -20%','0 40%','36% -20%'][i],opacity:0}],355,0,ease)
 })
 for(const node of document.querySelectorAll('#wheel .disc > :not(.petal):not(.portal)'))animate(node,[{scale:1},{scale:1.4,opacity:0}],470,0,ease)
 animate(document.getElementById('panelFrame'),[{opacity:1},{translate:'-12%',opacity:0}],270)
 animate(q('.base'),[{opacity:0,translate:'0 34%'},{opacity:1,translate:'0 -1.6%',offset:.82},{}],525,103,ease)
 animate(q('.frame'),[{opacity:0,scale:.78,translate:'0 9%'},{}],385,223)
 animate(phone,[{opacity:0,translate:'18% 25%',rotate:'-10deg'},{}],480,345)
 for(const [i,el] of [...q('.copy').children].entries())animate(el,fade,450,195+42*i)
 for(const el of [q('header'),q('.under'),q('footer')])animate(el,fade,390,330)
}
function save(push=false){
 const state={hall:true,origin,trigger:entry?.id||'',inside:push||history.state?.inside===true}
 history[push?'pushState':'replaceState'](state,'','#'+mode+'/'+project+'/'+current)
}
function show(m,i,trigger,id=project){
 if(!record(id)){id=Object.keys(products).find(record);i=0}
 if(!id)return
 const via=trigger&&window.WLTravel?.point()
 const start=trigger&&stage.dataset.view==='dial'&&!still()?document.querySelector('#center').getBoundingClientRect():null
 stop()
 if(!active){
  origin=trigger?stage.dataset.view:(history.state?.origin||'home')
  entry=trigger||document.getElementById(history.state?.trigger)||document.querySelector('[data-open="0"]')
  active=true;mount();adjust()
  stage.inert=true
  window.hallView('projects')
  host.inert=false;host.hidden=false
 }
 q('#leave span').textContent=origin==='dial'?'返回转盘':'返回首页'
 q('#leave').setAttribute('aria-label',q('#leave span').textContent)
 resetTilt();project=id;current=i
 q('#filter').value='';search();populate();applyMode(m)
 if(trigger){save(true);window.WLTravel?.travel(0,false,origin,host,via);sound('enter');reveal(start)}
 q('#leave').focus({preventScroll:true})

}
function hide(home=false){
 if(!active)return
 active=false;stop()
 stopScreens()
 if(lab.open)lab.close()
 if(dialog.open)dialog.close()
 const dest=home?'home':origin
 stage.inert=false
 window.hallView(dest)
 window.WLTravel?.travel(0,true,dest,host)
 host.inert=true
 const finish=()=>{if(!active)host.hidden=true;host.inert=false}
 if(!still()&&!document.hidden){
  const fade=host.animate([{opacity:1},{opacity:0}],{duration:260})
  fade.onfinish=fade.oncancel=finish;anims.push(fade)
 }else finish()
 document.title='Skrch · 武陵'
 sound('back')
 const fallback=dest==='dial'?'#center':'[data-open="0"]'
 ;(home?document.getElementById('explore'):entry?.closest('#'+dest)?entry:document.querySelector(fallback)).focus({preventScroll:true})
}
function leave(home=false){
 if(home){history.replaceState(null,'','#home');hide(true);return}
 if(history.state?.inside){history.back();return}
 history.replaceState(null,'','#home');hide()
}
function restore(){
 const match=/^#(projects|file)\/(exam|palette)\/([0-3])$/.exec(location.hash)
 if(match)show(match[1],+match[3],null,match[2])
 else hide()
}
window.hallOpen=(trigger,id)=>show(id||stage.dataset.view==='dial'?'projects':'file',id?0:current,trigger,id?(id==='examapp'?'exam':'palette'):project)
window.addEventListener('hashchange',restore)
window.addEventListener('keydown',e=>{
 if(!active||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(dir&&(box.classList.contains('no-match')||e.composedPath().some(n=>n===q('#filter')||n.classList?.contains('cp-slider'))))return
 if(e.key==='Escape'&&shadow.activeElement===q('#filter')&&q('#filter').value){e.preventDefault();e.stopImmediatePropagation();q('#clear').click();return}
 if(dir||e.key==='Escape'){
  e.stopImmediatePropagation();e.preventDefault()
  if(dir){if(dialog.open)turn(dir);else choose(current+dir)}
  else if(!e.repeat){if(lab.open)lab.close();else if(dialog.open)dialog.close();else leave()}
 }
},true)
window.shelfReady.then(restore)
})()
