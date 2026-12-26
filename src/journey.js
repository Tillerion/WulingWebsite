
// Two real-time scenes joined by a prerendered camera rail.
;(()=>{
 const home=document.querySelector('main'),land=document.getElementById('terrain')
 const pref=matchMedia('(prefers-reduced-motion: reduce)')
 window.wlQuiet=()=>pref.matches||home.dataset.motion==='off'
 // Keep file:// support without retaining a base64 copy of each nested scene.
// The loaded classic script calls only its own request's callback.
let active
function loadView(name, signal) {
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script')
  const cancel=()=>end(null)
  function end(html){
   el.remove();el.onerror=el.onload=el.receive=null
   signal.removeEventListener('abort',cancel)
   if(html)resolve(html)
   else reject(new Error(name))
  }
  if(signal.aborted)return cancel()
  signal.addEventListener('abort',cancel,{once:true})
  el.fetchPriority='high'
  el.receive=end;el.onerror=el.onload=cancel
  el.src=window.wlWorldURL(name+'.js')
  document.head.append(el)
 })
}
window.wlLoadTower=signal=>loadView('tower',signal)
window.wlNotice=message=>{
 const el=document.getElementById('sceneNotice')
 el.textContent=message;el.hidden=false
 clearTimeout(el.timer);el.timer=setTimeout(()=>el.hidden=true,4200)
}
window.wlScenePrefs=()=>({
 parallax:wlPrefs.parallax,rank:wlPrefs.quality==='auto'?wlPerf.rank:['high','balanced','eco'].indexOf(wlPrefs.quality),
 auto:wlPrefs.orbitAuto&&!wlQuiet(), speed:wlPrefs.orbitSpeed
})

 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const mix=(a,b,u)=>a+(b-a)*u
 const limit=(x,low)=>Math.min(0,Math.max(low,x))
 window.wlEnterCity=()=>{
  if(active||home.dataset.view!=='home')return
  const focus=document.activeElement
  window.wlEntry?.finish(true)
  if(home.dataset.stage!=='hidden')show('hidden')
  window.wlSound?.('enter')
  const root=active=document.createElement('section')
  root.id='journey';root.setAttribute('aria-label','越水入城')
  root.innerHTML=`<iframe title="武陵城阙" allowfullscreen inert></iframe>
   <video muted playsinline disablepictureinpicture aria-hidden="true"></video>
   <div class="controls">
    <button title="返回首页 · Esc"><svg viewBox="0 0 20 20"><path d="M17 10H3l6-6M3 10l6 6"/></svg>返回</button>
    <i></i><button title="跳过运镜 · 空格">跳过<svg viewBox="0 0 20 20"><path d="M3 3l9 7-9 7zM16 3v14"/></svg></button>
   </div>`
  const frame=root.querySelector('iframe'),film=root.querySelector('video')
  const controls=root.querySelector('.controls'),[back,skip]=root.querySelectorAll('button')
  const events=new AbortController(),listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal,capture:true})
  let ready=false,done=false,ended=false,leaving=false,raf,watchdog,fadeTimer
  const quiet=wlQuiet()
  root.classList.toggle('quiet',quiet)
  document.body.append(root)
  home.classList.add('depart');home.inert=true
  land.classList.remove('sight');skip.focus({preventScroll:true})
  // Fit the 16:9 sensor to the opening and destination cameras, even on portrait.
  // Keep the hand-panned approach fixed when the homepage itself goes to sleep.
  let a=land.getBoundingClientRect()
  listen(window,'resize',()=>{if(home.dataset.view==='home')a=land.getBoundingClientRect()})
  let lastTime=-1,lastWidth,lastHeight
  function align(){
   if(ended||leaving)return
   const t=film.currentTime,w=innerWidth,h=innerHeight
   if(t===lastTime&&w===lastWidth&&h===lastHeight){raf=requestAnimationFrame(align);return}
   lastTime=t;lastWidth=w;lastHeight=h
   const toMid=smooth(t/2.8),toCity=smooth((t-3)/2.85)
   const W=Math.max(w,h*16/9)*(1+.012*toCity),H=W*9/16
   const x=mix(limit(a.left+(a.width-W)*.5,w-W),limit(w/2-W*(w/h<1.48?.5+.124558*toCity:.5),w-W),toMid)
   const y=mix(limit(a.top+(a.height-H)*.5,h-H),limit(h/2-H*(w/h>1.82?.5-.16*toCity:.5),h-H),toMid)
   Object.assign(film.style,{width:W+'px',height:H+'px',transform:'translate3d('+x+'px,'+y+'px,0)'})
   controls.style.setProperty('--p',Math.min(1,t/6))
   raf=requestAnimationFrame(align)
  }
  const pauseHome=()=>{if(!leaving)home.dataset.view='journey'}
  function arrive(){
   if(done||leaving||!ready||!ended)return
   done=true;clearTimeout(watchdog);clearTimeout(fadeTimer)
   controls.inert=true;frame.inert=false
   const instant=wlQuiet()
   root.classList.toggle('short',!film.ended)
   root.classList.add('arrived')
   wlAudio.space('city');frame.contentWindow.wlArrive()
   // The matching still fades over the held last frame, never over a blank layer.
   fadeTimer=setTimeout(()=>{pauseHome();disposeFilm();controls.hidden=true},instant?0:970)
  }
  function finish(){
   if(ended||leaving)return
   ended=true;clearTimeout(delay);film.pause();cancelAnimationFrame(raf)
   if(!ready)waiting()
   arrive()
  }
  function disposeFilm(){
   if(!film.isConnected)return
   root.querySelector('canvas')?.remove()
   film.remove();film.removeAttribute('src');film.load()
  }
  function leave(){
   if(leaving)return
   leaving=true;clearTimeout(fadeTimer);clearTimeout(watchdog);events.abort()
   film.pause();cancelAnimationFrame(raf)
   wlAudio.space('home');home.dataset.view='home'
   root.inert=true
   const clear=()=>{
    frame.contentWindow?.wlRelease?.()
    disposeFilm();root.remove();active=null;home.inert=false
    window.wlReady=window.wlReturn=null
    if(focus?.isConnected&&focus!==document.body)focus.focus({preventScroll:true})
   }
   home.classList.remove('depart')
   if(wlQuiet())clear()
   else root.animate([{opacity:1},{opacity:0}],{duration:470,easing:'ease-in-out',fill:'both'}).finished.then(clear,clear)
  }
  window.wlReturn=leave
  window.wlReady=win=>{
   if(leaving||win!==frame.contentWindow)return
   ready=true
   if(!film.paused){clearTimeout(delay);status.textContent=''}
   if(ended)arrive()
   else play()
  }
  back.onclick=leave;skip.onclick=()=>{
   if(!ready){
    skip.disabled=true
    // Keep the visible frame when cancelling the rest of a slow download.
    if(root.classList.contains('rollingFilm')&&film.readyState>=2){
     const still=document.createElement('canvas')
     still.width=film.videoWidth;still.height=film.videoHeight
     still.style.cssText=film.style.cssText
     still.getContext('2d').drawImage(film,0,0)
     film.before(still);film.hidden=true
    }
    film.removeAttribute('src');film.load()
   }
   finish()
  }
  listen(window,'keydown',e=>{
   if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)leave()}
   else if(e.code==='Space'&&!done&&document.activeElement!==back){e.preventDefault();skip.click()}
  })
  listen(pref,'change',()=>{if(wlQuiet()){root.classList.add('quiet');finish()}})
  function play(){if(!ended&&!leaving&&!document.hidden&&film.paused&&film.readyState>=2)film.play().catch(()=>{if(!document.hidden)finish()})}
  listen(document,'visibilitychange',()=>{if(document.hidden)film.pause();else play()})
  function failed(){
   if(leaving||ready)return
   wlNotice('入城失败，请检查网络后重试。');leave()
  }
  watchdog=setTimeout(failed,90000)
  const status=document.createElement('span')
  status.className='waitScene';status.setAttribute('role','status');controls.prepend(status)
  const waiting=()=>{if(!done&&!leaving)status.textContent=ready?'运镜缓冲中':'正在载入武陵城'}
  const delay=setTimeout(waiting,700)
  listen(film,'waiting',waiting)
  listen(film,'playing',()=>{if(ready&&!ended){clearTimeout(delay);status.textContent=''}})
  listen(events.signal,'abort',()=>clearTimeout(delay))
  loadView('city',events.signal).then(html=>{if(!leaving)frame.srcdoc=html},failed)
  if(quiet){finish();return}
  // Play during city preparation and hold the last frame until both are ready.
  film.muted=true
  listen(film,'canplay',play)
  listen(film,'ended',finish);listen(film,'error',finish)
  listen(film,'playing',()=>{
   if(ended||root.classList.contains('rollingFilm'))return
   root.classList.add('rollingFilm')
   fadeTimer=setTimeout(pauseHome,520)
  })
  film.src=window.wlWorldURL('flight.mp4')
  film.preload='auto'
  align()
 }
})()
