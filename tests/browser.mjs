import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {setTimeout as wait} from 'node:timers/promises'
const url=process.env.SITE_URL||'http://127.0.0.1:18716/'
const pages=await (await fetch('http://'+new URL(process.argv[2]).host+'/json/list')).json()
const tab=pages.find(p=>p.type==='page'&&p.url.startsWith(url))
assert(tab,'Open the site in an isolated browser')
const ws=new WebSocket(tab.webSocketDebuggerUrl),pending=new Map(),errors=[],resources=[]
let seq=0
ws.onmessage=e=>{
 const {id,result,error,method,params}=JSON.parse(e.data)
 if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text)
 if(method==='Network.requestWillBeSent'&&params.request.url.startsWith('file:'))resources.push(decodeURI(params.request.url).split('/').pop())
 if(id&&pending.has(id)){pending.get(id)(error?Promise.reject(error):result);pending.delete(id)}
}
await new Promise(y=>ws.onopen=y)
function send(method,params={}){return new Promise(y=>{pending.set(++seq,y);ws.send(JSON.stringify({method,params,id:seq}))})}
async function js(s){
 const r=await send('Runtime.evaluate',{expression:'(()=>{const h=document.getElementById("showroom")?.shadowRoot,D=document.querySelector("#photoHost[open] iframe,#studyHost[open] iframe")?.contentDocument||document,q=s=>D.querySelector(s)||document.querySelector(s)||document.querySelector("#profileHost")?.shadowRoot?.querySelector(s)||h?.querySelector(s);return '+s+'})()',awaitPromise:true,returnByValue:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
 return r.result.value
}
const ok=async s=>assert(await js(s),s)
async function until(s,ms=9000){for(let i=0;i<ms/100;i++){try{if(await js(s))return}catch{}await wait(100)}throw Error(s)}
async function size(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await wait(180)}
async function mouse(type,x,y,buttons=0){await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1,buttons})}
async function click(sel,ms=180){
 const at=await js('(()=>{const b=q('+JSON.stringify(sel)+');if(!b)return null;b.scrollIntoView({block:"nearest",behavior:"instant"});const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [x,y,b.contains(b.getRootNode().elementFromPoint(x,y))]})()')
 assert(at?.[2],sel+' '+JSON.stringify(at))
 const [x,y]=at
 await mouse('mouseMoved',x,y);await mouse('mousePressed',x,y,1);await mouse('mouseReleased',x,y);await wait(ms)
}
async function key(key,ms=200){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:{Escape:27,ArrowRight:39,ArrowLeft:37}[key]});await wait(ms)}
async function shot(name){
 const {data}=await send('Page.captureScreenshot',{format:'png'})
 if(process.env.CAPTURE_DIR)await writeFile(new URL(name+'.png',pathToFileURL(process.env.CAPTURE_DIR+'/')),Buffer.from(data,'base64'))
}


const mode=process.argv[3],site=url
async function nav(dest,sel,ms=800){
 await send('Page.navigate',{url:dest});await wait(600);await until('!!q('+JSON.stringify(sel)+')');await wait(ms)
}
await send('Page.enable');await send('Network.enable')
await send('Runtime.enable')
await send('Log.enable');errors.length=0
ws.addEventListener('message',e=>{
 const m=JSON.parse(e.data)
 if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text.slice(0,125))
})
if(!['music','profile','city','dance','test','edge','slow','extra','hover','background','entry','pass','lifecycle','recovery','screens'].includes(mode))throw Error('Specify a test mode')
try{
if(mode==='screens'){
 await size(1600,900)
 await send('Network.clearBrowserCache')
 await send('Page.navigate',{url:'about:blank'});await wait(160)
 await nav(site+'#file/exam/0','.hall .screen',1100)
 const targets=await js(`(()=>{
  const {tabs,images}=frontShelf.items.find(i=>i.details?.route==='exam').details
  return tabs.map(t=>new URL(frontShelf.media.find(r=>r[0]===images[t[2]])[2],location.href).href)
 })()`)
 const held=[]
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data)
  if(m.method==='Fetch.requestPaused')held.push(m.params.requestId)
 })
 await send('Fetch.enable',{patterns:[{urlPattern:targets[2]}]})
 await click('.hall footer button:nth-child(3)',480)
 assert(held.length)
 await ok('q(".hall .screen .underlay")?.naturalWidth>0')
 await click('.hall footer button:nth-child(2)',370)
 await send('Fetch.disable')
 await until('q(".hall .screen img:not(.underlay)")?.naturalWidth')
 assert.equal(await js('q(".hall .screen img:not(.underlay)").src'),targets[1])
 await click('.hall .screen',500)
 await ok('q("#showroom").shadowRoot.querySelector("dialog[open] .sheet img")?.naturalWidth>0')
 await key('Escape',600);await key('Escape',1100)
}else if(mode==='recovery'){
 await size(1366,768)
 await send('Network.clearBrowserCache')
 await nav(site,'#avatar',550)
 const [id,target]=await js(`(()=>{
  const album=frontShelf.items.find(c=>c.type==="photo"&&Shelf.images(c).length>=4)
  return [album.id,new URL(frontShelf.media.find(r=>r[0]===Shelf.images(album)[3])[2],location.href).href]
 })()`)
 let core,fail=true
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data)
  if(m.method!=='Fetch.requestPaused')return
  const {requestId,request}=m.params
  if(request.url.includes('B-Core'))core=requestId
  else if(fail)send('Fetch.fulfillRequest',{requestId,responseCode:200,body:'AA==',responseHeaders:[{name:'Cache-Control',value:'no-store'}]})
  else send('Fetch.continueRequest',{requestId})
 })
 await send('Fetch.enable',{patterns:[{urlPattern:'*/B-Core.webp*'},{urlPattern:target}]})
 await nav(site+'#photos/'+id+'/1','.screen',750)
 assert(core)
 await until('q(".live img")?.naturalWidth&&getComputedStyle(q(".rig")).opacity==="1"',2400)
 await send('Fetch.continueRequest',{requestId:core})
 const old=await js('q(".live img").src')
 await click('[data-frame="3"]',300)
 await ok('!!q(".rig .retryImage")')
 assert.equal(await js('q(".live img").src'),old)
 await click('.rig .retryImage',300)
 await ok('!!q(".rig .retryImage")')
 fail=false
 await click('.rig .retryImage',750)
 await ok('!q(".retryImage")&&q(".live img").naturalWidth>0')
 assert.equal(await js('q(".live img").src'),target)
 await send('Fetch.disable')
 await key('Escape',850)
}else if(mode==='lifecycle'){
 await size(1366,768)
 await nav(site,'#avatar',1000)
 await key('Escape')
 await until('window.wlEntry?.live')
 await js(`(()=>{
  window.drawCounts={water:0,field:0}
  const gl=q('[data-wl-lake]').getContext('webgl'),ctx=q('#field').getContext('2d')
  const draw=gl.drawElements,clear=ctx.clearRect
  gl.drawElements=function(...args){drawCounts.water++;return draw.apply(this,args)}
  ctx.clearRect=function(...args){drawCounts.field++;return clear.apply(this,args)}
 })()`)
 async function check(active,paused){
  const before=await js('drawCounts')
  await wait(420)
  const after=await js('drawCounts')
  assert(after[active]>before[active],active)
  assert.equal(after[paused],before[paused],paused)
 }
 for(const [w,h] of [[1366,768],[390,844],[1920,1080]]){
  await size(w,h)
  await check('water','field')
  await ok('Math.abs(wlEntry.viewport.width-q(".valley").offsetWidth)<=1')
  await click('#explore',1100)
  await check('field','water')
  await key('Escape',1050)
 }
 await check('water','field')
 await ok('document.querySelectorAll("[data-wl-lake]").length===1&&!q("#wlTransfer")')
}else if(mode==='pass'){
 await size(1600,900)
 await send('Network.clearBrowserCache')
 await nav(site,'#avatar',850)
 await key('Escape')
 await js('q("#avatar").focus()')
 await until('frames[0].ready')
 await ok('frames.filter(f=>f.src).length===1')
 let held
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data)
  if(m.method==='Fetch.requestPaused')held=m.params.requestId
 })
 await send('Fetch.enable',{patterns:[{urlPattern:'*/world/21.webp'}]})
 await click('#avatar',620)
 await ok('lastDraw===0')
 await click('#card',660)
 await click('#flip',120)
 await ok('q("#flip").hasAttribute("aria-busy")&&lastDraw===0')
 assert(held)
 await send('Fetch.continueRequest',{requestId:held})
 await send('Fetch.disable')
 await until('lastDraw===20')
 await click('#flip',120);await click('#flip',540)
 await ok('lastDraw===20')
 await key('Escape',650)
 await ok('q("main").dataset.stage==="hidden"&&lastDraw===0')
}else if(mode==='entry'){
 await size(1366,768)
 await send('Network.clearBrowserCache')
 await js('localStorage.removeItem("skrch.wuling.4f.arrived")')
 const {identifier}=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
  ;(()=>{
   let paint=0
   window.uploadFrames=[]
   requestAnimationFrame(function count(){paint++;if(uploadFrames.length<8)requestAnimationFrame(count)})
   const proto=WebGLRenderingContext.prototype,upload=proto.texImage2D
   proto.texImage2D=function(...args){
    if(this.canvas.hasAttribute('data-wl-lake')&&args.length===6)uploadFrames.push(paint)
    return upload.apply(this,args)
   }
  })()`})
 const pending=[]
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data)
  if(m.method==='Fetch.requestPaused')pending.push(m.params.requestId)
 })
 await send('Fetch.enable',{patterns:[{urlPattern:'*/src/home.js*'}]})
 await send('Page.navigate',{url:site})
 for(let i=0;i<50&&!pending.length;i++)await wait(100)
 assert(pending.length,'Hold the entry script for a cold visit')
 await until('q("#entrySky")?.naturalWidth && getComputedStyle(q("#entrySky")).opacity>0',2500)
 await ok('!window.wlEntry && getComputedStyle(q("main")).visibility==="hidden"')
 await send('Fetch.continueRequest',{requestId:pending.shift()})
 await send('Fetch.disable')
 await until('window.wlEntry?.started')
 await ok('new Set(uploadFrames).size>=8')
 await ok('getComputedStyle(q("#entryRetry")).display==="none"')
 await send('Page.removeScriptToEvaluateOnNewDocument',{identifier})
 await until('wlEntry.done')
 await click('#explore',220)
 await key('Escape',950)
 await ok('q("main").dataset.view==="home"')
 await click('#explore',1150)
 await until('q("#wheel.built") && q(".portal img.current").naturalWidth')
 await ok('q(".bearing").width===1710 && !performance.getEntriesByType("resource").some(e=>/world\\/0[567]\\.webp/.test(e.name))')
 await key('ArrowRight',450)
 await ok('q("main").dataset.pick==="1"')
 await key('Escape',950)
 await ok('q("main").dataset.view==="home" && q("main").dataset.renderer==="webgl"')
 // Simulate a corrupt cache and check the original two-exposure reconstruction.
 await send('Network.clearBrowserCache')
 await send('Fetch.enable',{patterns:[{urlPattern:'*/world/bearing.webp*'}]})
 await nav(site,'#explore',150)
 for(let i=0;i<60&&!pending.length;i++)await wait(100)
 assert(pending.length,'Expected the cached dial ring')
 await send('Fetch.fulfillRequest',{requestId:pending.shift(),responseCode:200,body:'AA=='})
 await send('Fetch.disable')
 await until('q("#wheel.built")')
 await ok('Array.from(document.querySelectorAll("#wheel>.face")).filter(i=>i.naturalWidth).length===2')
 // Optionally regenerate from the actual fallback canvas after a change of art.
 if(process.argv.includes('--rebuild-rim')||process.argv.includes('--check-rim')){
  assert.equal(new URL(site).hostname,'127.0.0.1','Use the local candidate')
  const {spawnSync}=await import('node:child_process')
  const {readFile}=await import('node:fs/promises')
  const png=await js('q(".bearing").toDataURL().split(",")[1]')
  const {status,stdout,stderr}=spawnSync('ffmpeg',[
   '-loglevel','error','-i','pipe:0','-c:v','libwebp','-lossless','1',
   '-compression_level','6','-pix_fmt','bgra','-f','webp','pipe:1'
  ],{input:Buffer.from(png,'base64'),maxBuffer:16*1024*1024,windowsHide:true})
  assert.equal(status,0,stderr?.toString())
  assert.equal(stdout.toString('ascii',12,16),'VP8L')
  const file=new URL('../assets/world/bearing.webp',import.meta.url)
  if(process.argv.includes('--rebuild-rim')){
   await writeFile(file,stdout)
   console.log('Run node tests/version-assets.mjs --write')
  }else assert(stdout.equals(await readFile(file)),'Rim differs from this browser and encoder')
 }
 // Opaque colors and alpha must match. Browsers may round translucent RGB
 // differently when converting to and from premultiplied alpha.
 await ok(`(async()=>{
  const rim=q('.bearing'),im=new Image(),copy=document.createElement('canvas')
  im.src='assets/world/bearing.webp?verify'
  await im.decode()
  if(im.naturalWidth!==rim.width||im.naturalHeight!==rim.height)return false
  copy.width=rim.width;copy.height=rim.height
  copy.getContext('2d').drawImage(im,0,0)
  const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data
  const a=pixels(rim),b=pixels(copy)
  for(let i=0;i<a.length;i+=4){
   if(a[i+3]!==b[i+3])return false
   if(a[i+3]===255&&(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]))return false
  }
  return true
 })()`)
}else if(mode==='background'){
 await size(1600,900)
 await send('Network.clearBrowserCache')
 await nav(site,'#avatar',2600)
 const album=await js('frontShelf.items.filter(c=>c.type==="photo").map(c=>({id:c.id,urls:Shelf.images(c).map(id=>new URL(frontShelf.media.find(row=>row[0]===id)[2],location.href).href)})).find(a=>a.urls.length>=5)')
 assert(album,'Provide an album with five or more pictures for the jump test')
 const index=Math.min(4,album.urls.length-2),target=album.urls[index]
 await nav(site+'#photos/'+album.id+'/1','.screen',1400)
 await ok('Array.from(D.querySelectorAll("[data-frame] img")).every(im=>im.getAttribute("src"))')
 // Pause the selected full image until the viewer has opened.
 const pending=[]
 const collect=e=>{
  const m=JSON.parse(e.data)
  if(m.method==='Fetch.requestPaused')pending.push(m.params.requestId)
 }
 ws.addEventListener('message',collect)
 await send('Fetch.enable',{patterns:[{urlPattern:target}]})
 try{
  await click('[data-frame="'+index+'"]',60)
  await click('.screen',120)
  assert(pending.length>0,'Expected a cold request')
  await ok('q("#viewer").open&&!q("#glass img").complete&&!q(".photo-wait")')
  assert.equal(await js('q("#glass img").src'),target)
  assert.equal(await js('Number(q("#count strong").textContent)'),index+1)
 }finally{
  ws.removeEventListener('message',collect)
  await send('Fetch.disable')
 }
 await until('q("#glass img").complete&&q("#glass img").naturalWidth>0')
 await key('ArrowRight',50);await key('ArrowLeft',80)
 assert.equal(await js('q("#glass img").src'),target)
 await key('Escape',800);await click('#leave',1000)
 await ok('!q("#photoHost").open')
}
else if(mode==='hover'){
  await size(1366,768)
  await mouse('mouseMoved',5,5)
  await nav(site,'.intro nav button',2700)
  await ok('q("main").dataset.motion==="on"')
  for(let i=0;i<3;i++){
   const button=`q('.intro nav [data-open="${i}"]')`
   const [x,line,bottom,label,number]=await js(`(()=>{
    const b=${button},r=b.getBoundingClientRect()
    b.addEventListener('pointerleave',()=>b.dataset.leftEdge='1',{once:true})
    return [r.x+r.width/2,b.closest('nav').getBoundingClientRect().bottom,r.bottom,
     b.querySelector(':scope > svg').getBoundingClientRect().top,b.querySelector('small svg').getBoundingClientRect().top]
   })()`)
   // Enter just above the 1px rule, then move onto the rule itself.
   await mouse('mouseMoved',Math.round(x),Math.ceil(line)-2)
   await wait(450)
   await ok(`${button}.matches(':hover')&&!${button}.dataset.leftEdge`)
   await ok(`${button}.getBoundingClientRect().bottom===${bottom}`)
   await ok(`${button}.querySelector(':scope > svg').getBoundingClientRect().top<${label}`)
   await ok(`${button}.querySelector('small svg').getBoundingClientRect().top<${number}`)
   await ok(`new DOMMatrix(getComputedStyle(${button},'::after').transform).a===1`)
   await mouse('mouseMoved',Math.round(x),Math.ceil(line)-1)
   await wait(350)
   await ok(`${button}.matches(':hover')&&!${button}.dataset.leftEdge`)
   await mouse('mouseMoved',5,5)
   await wait(400)
   await ok(`!${button}.matches(':hover')&&${button}.querySelector(':scope > svg').getBoundingClientRect().top===${label}`)
  }
 }else if(mode==='slow'){
 await size(1600,900)
 await nav(site,'#explore',3700)
 await send('Network.setCacheDisabled',{cacheDisabled:true})
 await send('Fetch.enable',{patterns:[{urlPattern:'*/world/city.js*'},{urlPattern:'*/world/view1.js*'}]})
 let fail=true
 ws.addEventListener('message',e=>{
  const {method,params}=JSON.parse(e.data)
  if(method!=='Fetch.requestPaused')return
  const {requestId,request}=params
  if(new URL(request.url).pathname.endsWith('/view1.js')&&fail){
   fail=false;send('Fetch.failRequest',{requestId,errorReason:'Failed'});return
  }
  setTimeout(()=>send('Fetch.continueRequest',{requestId}),new URL(request.url).pathname.endsWith('/city.js')?16300:1100)
 })
 await mouse('mouseMoved',604,366);await mouse('mousePressed',604,366,1);await mouse('mouseReleased',604,366)
 await wait(1500);await ok("q('.waitScene').textContent.length>1")
 await click('#journey .controls button:last-child',500)
 await ok('!q("#journey video")?.hasAttribute("src")');await shot('慢网入城')
 await wait(13300);await ok('!!q("#journey")')
 await until('q("#journey")?.classList.contains("arrived")',5500)
 await wait(1500)
 const selected=i=>'q("#journey iframe").contentDocument.querySelector("nav button:nth-child('+i+')").getAttribute("aria-pressed")==="true"'
 await key('2',500);await ok(selected(1));await ok('q("#sceneNotice").textContent.includes("重试")')
 await key('2',100);await key('3',1600);await ok(selected(3))
 await key('2',700);await ok(selected(2));await key('Escape',1000)
 await ok('!q("#journey")')
 await send('Fetch.disable')
 await send('Network.setCacheDisabled',{cacheDisabled:false})
 assert(errors.every(e=>e.includes('ERR_FAILED')));errors.length=0
 }else if(mode==='profile'){
 await size(1600,900)
 await nav(site,'#explore',2200)
 await click('#avatar',740)
 for(const step of [0,1,2,3]){
  if(step===1)await click('#card',970)
  if(step===2)await click('#flip',650)
  if(step===3)await click('#flip',1200)
  await shot('pc'+step);await ok('lastDraw===goal&&canvas.toDataURL().length>400000')

 }
 await click('#close',950)
 await click('#prefsOpen',450)
 await shot('settings')
 }else if(mode==='music'){
 await size(1600,900);await nav(url,'#music',4500)
 await ok("q('#music').paused&&!performance.getEntriesByType('resource').some(x=>x.name.endsWith('.mp3'))")
 await shot('home-final')
 await js('q("#music").muted=true')
 await click('.tune',500);await shot('radio')
 for(const i of [0,2,3,1]){
  if(await js("q('#deck').hidden"))await click('.tune')
  await click('.queue button:nth-child('+(i+1)+')')
  await until("q('#music').currentSrc.endsWith('track"+i+".mp3')&&q('#music').currentTime>0.08&&!q('#music').paused",60000)
  await ok("q('.mini .cover').naturalWidth>0")
 }
 await click('.mini [data-cmd=play]');await ok("q('#music').paused")
 if(!await js("q('#deck').hidden"))await key('Escape',350)
 await click('#avatar',900);await click('#card',1100)
 await ok('q(".games").children.length===3&&q(".links").querySelectorAll("a").length===3')
 await ok('lastDraw===0&&canvas.toDataURL().length>400000')
 await shot('account')
 await click('[data-uid="1"]',400)
 await ok('q(".copyStatus").textContent.length>0')
 await click('#close',700)
 await click('#prefsOpen',400);await ok('!!q("#level-music")');await key('Escape',350)
 }else if(mode==='city'){

 await size(1600,900);await nav(site,'#explore',3400)
 const tap=async(x,y)=>{await mouse('mouseMoved',x,y);await mouse('mousePressed',x,y,1);await mouse('mouseReleased',x,y)}
 await tap(604,366)
 await until('q("#journey video")?.currentTime>.12',95000)
 await click('#journey .controls button:last-child',1250)
 await until('q("#journey")?.classList.contains("arrived")')
 await wait(700);await shot('入城')
 for(const i of [1,2,3,0]){
  await key(String(i+1))
  await until('q("#journey iframe").contentDocument.querySelector("nav button:nth-child('+(i+1)+')").getAttribute("aria-pressed")==="true"',95000)
  await wait(580)
  await shot('机位'+i)
 }
 const [x,y]=await js('(()=>{const v=q("#journey iframe").contentDocument.querySelector("#enter").getBoundingClientRect();return [v.left+v.width/2,v.top+v.height/2]})()')
 await tap(x,y);await until('q("#journey iframe")?.contentDocument.querySelector("iframe")?.contentDocument?.querySelector("#resonate")',95000)
 await until('q("#journey iframe").contentDocument.querySelector("iframe")?.style.opacity==="1"')
 await wait(1350);await shot('观龙');await key('Escape',1550);await key('Escape',1700)
 await ok('!q("#journey")&&q("main").dataset.view==="home"')
}else if(mode==='dance'){
 await size(1600,900)
 await nav(site,'#explore',3200)
 await click('#explore',1300)
 await shot('转盘')
 for(const i of [0,1,2]){
  if(i)await click('.thumb[data-pick="'+i+'"]',770)
  await click('#center',i===0?245:338)
  await ok(['!q("#showroom").hidden','q("#studyHost").open','q("#photoHost").open'][i])
  await wait(1150)
  await ok('!q(".passage")')
  await shot('栏目'+i)
  await key('Escape',960)
  await ok('q("main").dataset.view==="dial"&&!q(".passage")&&!document.querySelector("dialog[open]")')
 }
 await key('Escape',1000)
}
else if(mode==='test'){

 if(mode==='test')await size(1920,1080)
 await nav(site,'#avatar',2900)
 await click('[data-open="2"]',1900);await shot('01-息壤光幕')
 await ok("q('.albums')?.children.length===frontShelf.items.filter(c=>c.type==='photo'&&Shelf.images(c).length).length")
 await click('[data-frame="1"]',800)
 await click('[data-do="sheet"]',650);await shot('02-底片台')
 await click('[data-jump="0-0"]',900)
 await click('.screen',900);await shot('03-入画')
 await click('[data-do="up"]');await ok('q("[data-do=reset]").textContent==="150%"')
 await key('ArrowRight',600);await key('Escape',800);await click('#leave',850)
 await click('#avatar',850);await click('#card',1000);await shot('04-个人档案')
 await click('nav [data-tab="updates"]',950);await shot('05-动态')
 await click('.boat',600);await key('Escape',500)
 await click('nav [data-tab="bookmarks"]',720);await shot('06-收藏')
 await click('[data-filter="设计"]',450);await ok('q(".library").children.length===2')
 await click('#flip',850);await click('#close',850)
 await ok('q("main").dataset.stage==="hidden"')
 }
else if(mode==='edge'){

 await size(1366,768)
 await nav(site,'#explore',2700)
 await click('#explore',1200);await click('.thumb[data-pick="2"]',700);await click('#center',1400)
 await ok('q(".screen")&&q("#leave").textContent.includes("转盘")')
 await key('Escape',1000);await ok('q("main").dataset.view==="dial"')
 await key('Escape',1000)
 await size(390,844)
 const narrow=await js('frontShelf.items.find(c=>c.type==="photo"&&Shelf.images(c).length>=3).id')
 await nav(site+'#photos/'+narrow+'/3','.screen',1400);await shot('09-窄屏影像')
 await ok('q("#count").textContent.startsWith("03")')
 await click('.screen',780);await key('Escape',600);await click('#leave',500)
 await nav(site+'#profile','[data-tab=updates]',2100);await shot('10-窄屏档案')
 await click('[data-tab=updates]',650);await shot('11-窄屏动态')
 await click('#close')
 await size(1600,960)
 await nav(site+'#notes','#studyHost[open]',1000)
 await ok('D.body.innerText.includes("从零开始的 30 天")')
 await click('[data-sign="0"]',1400)
 await ok('location.hash.startsWith("#notes/exam30")')
 const [album,total]=await js('frontShelf.items.filter(c=>c.type==="photo"&&Shelf.images(c).length).map(c=>[c.id,Shelf.images(c).length])[0]')
 await nav(site+'#photos/'+album+'/'+(total+1),'.screen',1300)
 await ok('Number(q("#count strong").textContent)==='+total)
 await click('[data-do="sheet"]',380);await click('[data-do="dismiss"]',390)
 await ok('!q("#sheet").open')
 await click('.screen',690);await click('[data-do="full"]',700)
 await ok('!!document.fullscreenElement')
 await click('[data-do="full"]',600);await ok('!document.fullscreenElement')
 await key('Escape',750);await key('Escape',800)
 await ok('q("main").dataset.view==="home"')
}

else if(mode==='extra'){
 await size(1600,960)
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 await nav(site+'#photos','.screen')
 await ok("D.querySelectorAll('[data-jump]').length===frontShelf.items.filter(c=>c.type==='photo').flatMap(Shelf.images).length")
 await ok("Array.from(D.images).every(i=>i.complete&&i.naturalWidth>0||i===q('#glass img')&&!i.src)")
 await ok('Promise.all(frontShelf.items.filter(c=>c.type==="photo").flatMap(Shelf.images).map(id=>{const i=new Image();i.src=frontShelf.media.find(x=>x[0]===id)[2];return i.decode().then(()=>i.naturalWidth>0)})).then(r=>r.length>0&&r.every(Boolean))')
 await ok('!q(".rig").classList.contains("opening")')
 const spot=await js('(()=>{let r=q("#slide").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()')
 await mouse('mousePressed',...spot,1)
 await mouse('mouseMoved',spot[0],spot[1]+72,1)
 await mouse('mouseReleased',spot[0],spot[1]+72)
 await wait(450);await ok('!q("#viewer").open&&!q("#count").textContent.startsWith("01")')
 await send('Emulation.setEmulatedMedia',{features:[]})
 await nav(site+'#bookmarks','.library',1300)
 await js('(()=>{let e=q(".search");e.value="obsidian";e.dispatchEvent(new Event("input"));return true})()')
 await ok('q(".library").children.length===1&&q(".library strong").textContent==="Obsidian"')
 await click('#close',800)
 await click('[data-open="0"]',1800)
 await ok('q("main").dataset.view==="projects"')
 await key('Escape',850)
 await ok('q("main").dataset.view==="home"')
}
 console.log('checked',mode,errors.map(x=>x.slice(0,200)))
 assert.equal(errors.length,0)
}finally{ws.close()}
