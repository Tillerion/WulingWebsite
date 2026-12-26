(()=>{
'use strict'
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
const moon=icon('M20.8 14.3A9.5 9.5 0 0 1 9.7 3.2 9.3 9.3 0 1 0 20.8 14.3Z')
const sun=icon('M12 2V4M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0')
const file=icon('M5 2h9l5 5v15H5ZM14 2v5h5M9 12h6M9 16h4')
const split=icon('M3 4h18v16H3ZM12 2v20M8 10l-2 2 2 2M16 10l2 2-2 2')
const grip=icon('M8 8l-4 4 4 4M16 8l4 4-4 4')
const lines=[
 '<span class="cp-key">def</span> <span class="cp-fn">water_level</span>(samples):',
 '    <span class="cp-key">return</span> <span class="cp-fn">max</span>(samples) - <span class="cp-fn">min</span>(samples)',
 '',
 'levels = [<span class="cp-num">2.6</span>, <span class="cp-num">3.1</span>, <span class="cp-num">2.8</span>]',
 '<span class="cp-fn">print</span>(<span class="cp-str">"落差"</span>, <span class="cp-fn">water_level</span>(levels))'
]
const sample=lines.map((line,i)=>'<div class="cp-row"><span class="cp-no" aria-hidden="true">'+(i+1)+'</span>'+line+'</div>').join('')
const inline='<div class="cp-prose">用 <code><span class="cp-fn">water_level</span>(levels)</code> 计算水位差。</div>'+
 '<div class="cp-prose">最高读数 <code><span class="cp-fn">max</span>(levels)</code> 为 <code><span class="cp-num">3.1</span></code> 米，</div>'+
 '<div class="cp-prose">最低读数 <code><span class="cp-fn">min</span>(levels)</code> 为 <code><span class="cp-num">2.6</span></code> 米。</div>'+
 '<div class="cp-prose">这段时间水位变化了 <code><span class="cp-num">0.5</span></code> 米。</div>'
window.makePalette=(el,{index=0,onChange}={})=>{
 const root=document.createElement('div')
 root.className='cp-root'
 root.innerHTML='<div class="cp-window">'+
  '<div class="cp-top">'+file+'<span>笔记</span><span class="cp-slash">/</span><strong>水位监测.md</strong><small>交互示意</small><button class="cp-theme" type="button"></button></div>'+
  '<div class="cp-head"><strong>水位监测</strong><span>Python</span></div>'+
  '<div class="cp-source"><div class="cp-painted">'+sample+'</div><div class="cp-plain" aria-hidden="true">'+sample+'</div>'+
  '<div class="cp-slider" role="slider" tabindex="0" aria-label="调整原始代码与高亮的分界" aria-valuemin="0" aria-valuemax="100"><i class="cp-start"></i><i class="cp-end"></i><span>'+grip+'</span></div></div>'+
  '<div class="cp-bottom"><button type="button" class="cp-compare">'+split+'对照</button>'+
  '<div class="cp-swatches" role="group" aria-label="选择高亮配色">'+['青玉','靛蓝','琥珀'].map((x,i)=>'<button type="button" class="cp-swatch" data-cp-color="'+i+'" title="'+x+'"><i></i>'+x+'</button>').join('')+'</div></div></div>'
 el.replaceChildren(root)
 const find=s=>root.querySelector(s)
 const swatches=[...root.querySelectorAll('.cp-swatch')],theme=find('.cp-theme'),compare=find('.cp-compare'),slider=find('.cp-slider'),painted=find('.cp-painted')
 let current=-1,dark=false,pos=34,drag=null
 function color(i){
  root.dataset.cpHue=i
  swatches.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 }
 function move(v){
  pos=Math.round(Math.max(0,Math.min(100,v)))
  root.style.setProperty('--cp-x',pos+'%')
  slider.setAttribute('aria-valuenow',pos)
  slider.setAttribute('aria-valuetext','原始 '+pos+'%，高亮 '+(100-pos)+'%')
 }
 function render(){
  root.classList.toggle('cp-dark',dark)
  theme.innerHTML=dark?sun:moon
  theme.title=dark?'切换到浅色':'切换到深色'
  theme.setAttribute('aria-label',theme.title)
 }
 function select(n,notify=false){
  if(![0,1,2,3].includes(n))n=0
  if(current===n)return
  current=n
  root.classList.remove('cp-moving')
  drag=null
  if(n!==3)dark=n===1
  render()
  const comparing=n===0
  root.classList.toggle('cp-comparing',comparing)
  slider.hidden=!comparing
  compare.setAttribute('aria-pressed',String(comparing))
  painted.innerHTML=n===3?inline:sample
  if(notify)onChange?.(n)
 }
 theme.onclick=()=>{
  if(current===3){dark=!dark;render()}
  else select(dark?2:1,true)
 }
 compare.onclick=()=>select(current===0?2:0,true)
 swatches.forEach((b,i)=>b.onclick=()=>color(i))
 function aim(e){
  // Use projected endpoints so a tilted screen still follows a horizontal drag.
  const a=find('.cp-start').getBoundingClientRect(),b=find('.cp-end').getBoundingClientRect()
  if(b.x!==a.x)move(100*(e.clientX-a.x)/(b.x-a.x))
 }
 slider.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  e.stopPropagation()
  slider.focus({preventScroll:true})
  slider.setPointerCapture(e.pointerId)
  drag=e.pointerId;root.classList.add('cp-moving');aim(e)
 }
 slider.onpointermove=e=>{if(drag===e.pointerId){e.stopPropagation();aim(e)}}
 slider.onpointerup=e=>{if(drag===e.pointerId)aim(e)}
 slider.onpointercancel=slider.onlostpointercapture=()=>{root.classList.remove('cp-moving');drag=null}
 slider.onkeydown=e=>{
  const value={ArrowLeft:pos-5,ArrowDown:pos-5,ArrowRight:pos+5,ArrowUp:pos+5,Home:0,End:100,PageUp:pos+20,PageDown:pos-20}[e.key]
  if(value==null)return
  e.stopPropagation();e.preventDefault();move(value)
 }
 color(0);move(pos);select(index)
 return {select:n=>select(n)}
}
})()
