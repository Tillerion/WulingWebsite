import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../src/warm.js',import.meta.url),'utf8')
const rows=Array.from({length:300},(_,i)=>[i,'','content/img'+i+'.webp','',2560,1440])
function browser(options={}){
 const calls=[],timers=new Map(),events={},document={hidden:false,addEventListener:(k,f)=>events[k]=f}
 let seq=0
 class Image{
  removeAttribute(key){if(key==='src')this.cancelled=true}
  decode(){return new Promise((resolve,reject)=>calls.push({image:this,resolve,reject}))}
 }
 const window={document,Image,navigator:{connection:options},location:{search:''},
  setTimeout(f){timers.set(++seq,f);return seq},clearTimeout:id=>timers.delete(id)}
 runInNewContext(source,{...window,window,URLSearchParams})
 const tick=async()=>{for(const [id,f] of [...timers]){timers.delete(id);f()}await new Promise(setImmediate)}
 return {api:window.wlWarm,calls,tick,events,document}
}
test('adjacent requests follow direction and wrap as the catalogue grows',()=>{
 const {api}=browser()
 assert.deepEqual(Array.from(api.neighbors(rows,0,-1)),[rows[299],rows[1]])
 assert.deepEqual(Array.from(api.neighbors(rows,299,1)),[rows[0],rows[298]])
 assert.deepEqual(Array.from(api.neighbors(rows.slice(0,1),0,1)),[])
})
test('new selection supersedes old work and duplicates do not start more downloads',async()=>{
 const {api,calls,tick}=browser()
 api.plan('album',[rows[1]])
 api.plan('album',[rows[2],rows[2],rows[3]])
 await tick()
 assert.equal(calls.length,1);assert.equal(calls[0].image.src,rows[2][2])
 assert.equal(calls[0].image.fetchPriority,'low')
 api.plan('album',[rows[4]])
 await tick();assert.equal(calls.length,1)
 calls[0].resolve();await tick();await tick()
 assert.equal(calls[1].image.src,rows[4][2])
 calls[1].resolve();await tick()
 api.plan('album',[rows[4]]);await tick();assert.equal(calls.length,2)
})
test('skip oversized or external files, metered connections, hidden or closed views',async()=>{
 for(const opts of [{saveData:true},{effectiveType:'2g'}]){
  const {api,calls,tick}=browser(opts)
  api.plan('a',rows);await tick();assert.equal(calls.length,0)
 }
 const {api,calls,tick,document,events}=browser()
 api.plan('a',[[1,'','content/big.webp','',8000,6000],[2,'','https://example.org/a.webp','',1,2]])
 await tick()
 api.plan('a',rows);api.stop('a');await tick()
 api.plan('a',rows);document.hidden=true;events.visibilitychange();await tick()
 assert.equal(calls.length,0)
})
test('an unsuccessful warmup does not block a retry or other section',async()=>{
 const {api,calls,tick}=browser()
 api.plan('a',[rows[1]]);await tick();calls[0].reject();await tick()
 api.plan('b',[rows[1]]);await tick()
 assert.equal(calls.length,2)
})

test('finish the foreground first, cancel an unrelated download but keep a shared one',async()=>{
 const {api,calls,tick}=browser()
 let loaded
 const photo={complete:false,naturalWidth:0,addEventListener(evt,fn){loaded=fn}}
 api.plan('photos',[rows[1]],[photo]);await tick()
 assert.equal(calls.length,0)
 photo.complete=true;photo.naturalWidth=2560;loaded();await tick()
 const active=calls[0].image
 api.plan('photos',[rows[2]],[{...photo,src:active.src}])
 assert(!active.cancelled)
 api.plan('photos',[rows[5]],[{...photo,src:rows[4][2]}])
 assert(active.cancelled)
 calls[0].reject();await tick();await tick()
 assert.equal(calls[1].image.src,rows[5][2])
 api.stop('photos')
 assert(calls[1].image.cancelled)
})

test('reader uses its own scroll area and ignores callbacks after closing',async()=>{
 const {api,tick,calls}=browser()
 let send,config,closed=false
 class Observer{
  constructor(cb,options){send=cb;config=options}
  observe(){}
  disconnect(){closed=true}
 }
 const ownerDocument={defaultView:{IntersectionObserver:Observer}}
 const image={ownerDocument}
 const close=api.nearby('notes',[image],()=>rows[4],1800)
 assert.equal(config.root,ownerDocument)
 assert.equal(config.rootMargin,'1800px 0px')
 send([{target:image,isIntersecting:true}])
 await tick()
 assert.equal(calls.length,1)
 close()
 assert(closed)
 calls[0].reject()
 send([{target:image,isIntersecting:true}])
 await tick();await tick()
 assert.equal(calls.length,1)
})
