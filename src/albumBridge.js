(()=>{
const prev=window.visitShelf,stage=document.querySelector('main')
const host=document.createElement('dialog'),frame=document.createElement('iframe')
host.id="photoHost";host.setAttribute('aria-label','息壤光幕')
frame.title='影像 · 息壤光幕'
host.style.cssText='position:fixed;inset:0;margin:0;border:0;padding:0;background:#f3f7f4;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden'
frame.style.cssText='display:block;width:100%;height:100%;border:0'
document.body.append(host)
frame.onload=()=>{
 for(const name of ['pointerdown','keydown','wheel'])frame.contentWindow?.addEventListener(name,window.WLTravel.clear,{capture:true,passive:true})
}
let opener,origin,returnUrl,returnState,depth=0
const path=(id,n)=>'#photos'+(id?'/'+encodeURIComponent(id)+(n?'/'+n:''):'')
function close(){
 delete document.documentElement.dataset.enterAlbum
 if(!host.open)return
 frame.contentWindow.cancelPhotoWarm?.()
 window.wlWarm?.stop('photos')
 frame.contentWindow.photoSave?.();host.close();frame.remove()
 if(origin!=='projects')window.hallView(origin)
 window.WLTravel?.travel(2,true,origin,host)
 opener?.focus({preventScroll:true})
 window.wlSound?.('press')
}
function open(id,trigger,chapter){
 if(host.open){frame.contentWindow.photoRoute?.(id,chapter);return}
 opener=trigger
 origin=stage.dataset.view
 const via=trigger&&window.WLTravel?.point()
 returnUrl=trigger?location.href:location.pathname+location.search+'#home'
 returnState=trigger?history.state:null
 depth=0
 if(trigger){history.pushState({photos:true,level:1},'',path(id));depth=1}
 if(origin!=='projects')window.hallView('projects')
 window.photoPort={
  id,chapter,front:frontShelf,
  link:(id,n)=>location.href.split('#')[0]+path(id,n),
  quiet:stage.dataset.motion==='off',
  label:origin==='dial'?'返回转盘':origin==='projects'?'返回项目':'返回首页',
  sound:name=>window.wlSound?.(name),
  change(next,replace,n){
   if(!replace)depth++
   history[replace?'replaceState':'pushState']({photos:true,level:depth},'',path(next,n))
  },
  back(){
   if(depth>1)history.back()
   else window.photoPort.exit()
  },
  exit(){if(depth)history.go(-depth);else{history.replaceState(returnState,'',returnUrl);close()}}
 }
 frame.srcdoc=document.getElementById('photoSource').content.textContent
 host.append(frame);host.showModal();frame.focus()
 setTimeout(()=>delete document.documentElement.dataset.enterAlbum,620)
 if(trigger)window.WLTravel?.travel(2,false,origin,host,via)
 window.wlSound?.('enter')
}
host.oncancel=e=>{e.preventDefault();frame.contentWindow.photoBack?.()}
window.visitShelf=async(i,trigger,id)=>{
 if(i!==2)return prev(i,trigger,id)
 await shelfReady;open(id||Shelf.fields(frontShelf)[2].pick?.id,trigger)
}
function sync(){
 const m=/^#photos(?:\/([^/]+)(?:\/(\d+))?)?$/.exec(location.hash)
 if(!m){close();return}
 let id
 try{id=m[1]&&decodeURIComponent(m[1])}catch{}
 if(host.open)depth=history.state?.level||0
 open(id,null,Number(m[2])||0)
}
window.addEventListener('popstate',sync)
shelfReady.then(sync)
})()
