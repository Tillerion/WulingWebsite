/* Shared timeline. The destination owns focus throughout; decoration never receives input. */
(()=>{
 const stage=document.querySelector('main'),media=matchMedia('(prefers-reduced-motion:reduce)')
 const quiet=()=>media.matches||stage.dataset.motion==='off'||document.hidden
 const ease='cubic-bezier(.21,.79,.18,1)', glide='cubic-bezier(.58,.02,.16,1)'
 const $=s=>document.querySelector(s)
 let running=null
 function clear(){
  if(!running)return
  const old=running;running=null
  clearTimeout(old.timer)
  for(const x of old.effects)x.cancel()
  old.layer.remove()
 }
 function point(){
  const r=$('#center').getBoundingClientRect()
  return {x:r.left+r.width*.5,y:r.top+r.height*.5,d:r.width}
 }
 function travel(i,out,origin,host,via){
  clear()
  const dial=origin==='dial'
  window.dispatchEvent(new CustomEvent('wl:travel',{detail:{i,out,dial}}))
  if(quiet())return
  const layer=document.createElement('div')
  layer.setAttribute('aria-hidden','true')
  layer.className='passage'
  layer.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2147483000;contain:strict;isolation:isolate;'
  ;(!out&&host?.open?host:document.body).append(layer)
  const effects=[],dur=dial?(out?540:[910,1040,985][i]):out?275:370
  const state=running={layer,effects}
  function move(el,frames,length=dur,delay=0,curve=ease){
   const x=el.animate(frames,{duration:length,delay,easing:curve,fill:'both'})
   effects.push(x);return x
  }
  function part(css,parent=layer,tag='div'){
   const n=document.createElement(tag)
   n.style.cssText='display:block;position:absolute;margin:0;padding:0;pointer-events:none;box-sizing:border-box;'+css
   parent.append(n);return n
  }
  const W=innerWidth,H=innerHeight, {x,y,d}=via||point()
  const close=()=>{if(running===state)clear()}
  state.timer=setTimeout(close,dur+70)
  if(!dial){
   if(!out)move(host,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}])
   const veil=part('inset:0;background:linear-gradient(115deg,#e7f5f0,#f7fffd 46%,#b2e6d8);')
   move(veil,[{opacity:out?.85:.4},{opacity:0}])
   return
  }
  const src=$('#dial .portal img:nth-child('+(i+1)+')')?.src
  const radial=part('inset:0;background:radial-gradient(circle at '+x+'px '+y+'px,#9ff7dc44,#eef9f6cc);')
  move(radial,[{opacity:out?.74:.12},{opacity:out?.46:.84,offset:.28},{opacity:0}],dur,0,glide)
  const originClip='circle('+Math.round(d*.475)+'px at '+x+'px '+y+'px)'
  if(!out&&i!==0){
   move(host,[{clipPath:originClip},{clipPath:originClip,offset:.10},{clipPath:'circle('+Math.ceil(Math.hypot(W,H))+'px at '+x+'px '+y+'px)'}],dur*.77,0,glide)
  }
  // A single image leads the focus pull. Crossfade the real photo only once the aperture is open.
  if(i===2&&!out){
   const frame=host.querySelector('iframe'),startTime=performance.now()
   frame?.addEventListener('load',()=>{
    if(running!==state)return
    const screen=frame.contentDocument?.querySelector('.screen'),live=screen?.querySelector('.live')
    if(!live)return
    const wait=Math.max(0,470-(performance.now()-startTime))
    move(screen,[{opacity:1,clipPath:'none',filter:'none',backgroundColor:'#c4e6dc'},{opacity:1,clipPath:'none',filter:'none',backgroundColor:'#071b19'}],300,wait)
    move(live,[{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'none'}],280,wait)
   },{once:true})
  }
  const rim=part('width:'+d+'px;height:'+d+'px;top:'+(y-d/2)+'px;left:'+(x-d/2)+'px')
  for(let n=0;n<3;n++){
   const ring=part('inset:-'+(2+4*n)+'%;border-radius:50%;background:'+(n===2?'repeating-conic-gradient(#006550 0 .33deg,transparent .33deg 3deg)':'conic-gradient(from '+n*90+'deg,#069979,transparent 26%,#33eab2 29%,#fff 36%,transparent 40% 53%,#006950 56%,transparent 80%)')+';mask:radial-gradient(closest-side,transparent '+(n===2?95:98)+'%,black 99%);',rim)
   move(ring,[{transform:'rotate(0deg)'},{transform:'rotate('+(n%2?-134:170)+'deg)'}],dur)
  }
  move(rim,[{opacity:0,transform:'scale('+(out?2:.97)+')'},{opacity:1,offset:.15},{opacity:0,transform:'scale('+(out?1:2.9)+')'}],out?dur:dur*.66)
  const start='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
  const end=(x1,y1)=>'translate3d('+x1+'px,'+y1+'px,0) translate(-50%,-50%)'
  // Compressed layer -> polished projection, using the selected cover, never a screenshot of private text.
  const tx=W*(i===0?.68:i===1?.665:.61),ty=H*(i===0?.43:i===1?.46:.48)
  const w=i===0?Math.min(W*.326,H*.65):i===1?Math.min(W*.127,H*.24):Math.min(W*.66,H*1.125)
  const ht=i===1?w*2.49:w*.5625
  if(src&&(i!==0||out)){
   const pane=part('left:0;top:0;width:'+d+'px;height:'+d+'px;overflow:hidden;border:1px solid #d7ffef;box-shadow:0 0 0 2px #008b7088,0 15px 80px #03363423;background:#c6e3dd;')
   const pic=part('inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;',pane,'img')
   pic.src=src
   const first={transform:start,width:d+'px',height:d+'px',borderRadius:'50%',opacity:1}
   const last={transform:end(tx,ty),width:w+'px',height:ht+'px',borderRadius:'0%',opacity:0}
   const mid={...last,opacity:1,offset:out?.14:.62}
   const exit=[last,mid,{...first,opacity:.98,offset:.83},{...first,opacity:0}]
   move(pane,out?exit:[first,{...first,offset:.08},mid,last],dur*(i===0&&!out?.78:1),0,glide)
   const beam=part('inset:0 auto 0 0;width:23%;background:linear-gradient(90deg,transparent,#95ffdf80,#fff,transparent);transform:skew(-14deg);',pane)
   move(beam,[{translate:'-200% 0'},{translate:'670% 0'}],dur*.55,dur*.22)
  }
  if(out)return
  if(i===1){
   // Split the landscape into suspended strips, then let the real bookmarks carry the motion.
   for(const k of [-2,-1,1,2]){
    const px=tx+k*w*.89
    const strip=part('width:'+w*.24+'px;height:'+ht+'px;left:0;top:0;overflow:hidden;background:linear-gradient(95deg,#9acfc579,#fff);border-left:2px solid #008365;')
    if(src){const sliver=part('inset:0;width:100%;height:100%;object-fit:cover;object-position:'+(50+k*16)+'% 50%;opacity:.58;',strip,'img');sliver.src=src}
    const lag=Math.abs(k)*.054*dur
    move(strip,[{opacity:0,transform:end(x+k*d*.11,y)+' scaleY(.24)'},{opacity:1,offset:.22},{transform:end(px,ty+k*6)+' scaleY(1)',opacity:.8,offset:.66},{transform:end(px,ty+ht*.15)+' scaleY(1.16)',opacity:0}],dur*.74,lag,glide)
    const silk=part('top:0;left:'+px+'px;background:linear-gradient(#007d67,#5df1ba);width:2px;height:55vh;transform-origin:top;')
    move(silk,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.58},{transform:'scaleY(1)',opacity:0}],dur*.72,lag)
   }
  }else{
   const focus=part('left:0;top:0;width:'+w+'px;height:'+ht+'px;')
   for(let k=0;k<4;k++){
    const sx=k%2?1:-1,sy=k>1?1:-1
    const blade=part((sx>0?'right':'left')+':-4%;'+(sy>0?'bottom':'top')+':-7%;width:14%;height:24%;transform:scale('+(-sx)+','+(-sy)+');background:linear-gradient(133deg,#093d36 4%,#08b18c 20%,#c8fff0 47%,#048b74 62%);clip-path:polygon(0 15%,15% 0,100% 0,90% 6%,17% 6%,6% 17%,6% 90%,0 100%);',focus)
    move(blade,[{translate:sx*120+'% '+sy*108+'%',opacity:0},{translate:'0 0',opacity:1,offset:.55},{translate:'0 0',opacity:0}],dur*.73,100+k*23)
   }
   move(focus,[{transform:start+' scale(.65) rotate('+(i?16:-9)+'deg)'},{transform:end(tx,ty)+' scale(1) rotate(0deg)'}],dur*.62,0,glide)
   for(const k of [-1,1]){
    const line=part('height:1px;width:100%;background:linear-gradient(90deg,transparent,#03b992 24%,#e9fffa 58%,#04ac83 87%,transparent);left:0;top:'+ty+'px;')
    move(line,[{transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)',offset:.3},{opacity:0,transform:'translateY('+(k*ht*.62)+'px)'}],dur*.69,100)
   }
  }
 }
 window.WLTravel={point,travel,clear,quiet}
 window.addEventListener('resize',clear)
 document.addEventListener('visibilitychange',clear)
 media.addEventListener('change',clear)
 new MutationObserver(()=>{if(quiet())clear()}).observe(stage,{attributes:true,attributeFilter:['data-motion']})
 for(const name of ['pointerdown','keydown','wheel'])window.addEventListener(name,clear,{capture:true,passive:true})
})()
