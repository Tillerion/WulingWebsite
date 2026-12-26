
const wlKey='skrch.wuling.terminal.v1'
function wlTexture(url){return window.fileTextures?.[url.split('/').pop()]||url}
if(window.fileTextures)document.querySelector('.valley').src=wlTexture('assets/world/lake.webp')
document.querySelector('.account a').href=wulingCatalog.site.github
document.querySelector('.scenery').src=document.querySelector('.valley').src
const wlPerf={rank:0}
const wlDefaults=Object.freeze({quality:'auto',orbitAuto:false,orbitSpeed:1,fx:false,amb:false,music:false,reduce:false,parallax:true,fxVol:80,ambVol:70})
const wlPrefs={...wlDefaults}
try{
 const saved=JSON.parse(localStorage.getItem(wlKey))
 for(const k in wlDefaults){
  const n=saved?.[k]
  if(k==='orbitSpeed'){
   const speed=n??Number(localStorage.getItem('wl.viewer.orbit.multiplier'))
   if(Number.isFinite(speed)&&speed>=.25&&speed<=3)wlPrefs[k]=Math.round(speed*4)/4
  }else if(k==='quality'&&['auto','high','balanced','eco'].includes(n))wlPrefs.quality=n
  else if(typeof n===typeof wlDefaults[k] && (typeof n==='boolean'||(Number.isInteger(n)&&n>=0&&n<=100)))wlPrefs[k]=n
 }
}catch{}

const $=id=>document.getElementById(id),stage=document.querySelector('main'),avatar=$('avatar'),card=$('card'),flip=$('flip'),rig=$('rig'),tools=$('tools');
const canvas=document.querySelector('#rig canvas'),ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const frames=["assets/world/11.webp", "assets/world/12.webp", "assets/world/13.webp", "assets/world/14.webp", "assets/world/15.webp", "assets/world/16.webp", "assets/world/17.webp", "assets/world/18.webp", "assets/world/19.webp", "assets/world/20.webp", "assets/world/21.webp", "assets/world/22.webp", "assets/world/23.webp", "assets/world/24.webp", "assets/world/25.webp", "assets/world/26.webp", "assets/world/27.webp", "assets/world/28.webp", "assets/world/29.webp", "assets/world/30.webp", "assets/world/31.webp"].map(src=>{const f=new Image();f.dataset.source=src;return f});
function requestPlate(f,priority){
 if(f.ready||f.src)return
 f.fetchPriority=priority
 f.src=f.dataset.source
 f.decode().then(()=>{
  f.ready=true
  if(f===frames[0])rig.removeAttribute('aria-busy')
  rig.dispatchEvent(new Event('plate-ready'))
  if(f===frames[index])paint()
  if(f===frames[0]&&stage.dataset.stage!=='hidden')loadPass()
 }).catch(()=>{
  f.removeAttribute('src')
  if(f===frames[0])rig.removeAttribute('aria-busy')
  rig.dispatchEvent(new Event('plate-error'))
  if(f===frames[index]&&stage.dataset.stage!=='hidden')window.wlNotice?.('通行证载入失败，请收起后重试。')
 })
}
function loadPass(){
 requestPlate(frames[0],'high')
 if(!frames[0].ready||stage.dataset.stage==='hidden'||document.hidden)return
 requestPlate(frames[20],'auto')
 if(stage.dataset.stage==='large'||!navigator.connection?.saveData){
  for(const plate of frames.slice(1,20))requestPlate(plate,'low')
 }
}
avatar.addEventListener('pointerenter',loadPass)
avatar.addEventListener('focus',loadPass)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!rig.inert)loadPass()})
let index=0,goal=0,lastDraw=-1;
function paint(){
 if(index===lastDraw||!frames[index].ready)return;
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,800,1000);ctx.drawImage(frames[index],0,0,800,1000);lastDraw=index;
}

function caption(){
 const label=goal?'翻到正面':'翻到背面';
 flip.setAttribute('aria-label',label);
 card.setAttribute('aria-label',stage.dataset.stage==='large'?label:'放大通行证');
 flip.children[0].hidden=!!goal;flip.children[1].hidden=!goal;
}

function show(mode){
 const hide=mode==='hidden',large=mode==='large';
 if(stage.dataset.stage===mode)return;
 if(hide){avatar.focus({preventScroll:true})}
 if(!hide&&stage.dataset.stage==='hidden'){
  goal=index=0;paint();
 }
 rig.setAttribute('aria-busy',String(!hide&&!frames[0].ready))
 stage.dataset.stage=mode;if(!hide)loadPass();window.wlSound?.(mode==='large'?'press':'strap');avatar.setAttribute('aria-expanded',String(!hide));
 avatar.setAttribute('aria-label',hide?'展开通行证':'收起通行证');
 rig.inert=hide;tools.inert=!large;caption();
}
avatar.onclick=()=>show(stage.dataset.stage==='hidden'?'short':'hidden');
$('close').onclick=()=>show('hidden');
document.addEventListener('keydown',e=>{if(stage.dataset.view==='home' && e.key==='Escape')show('hidden')});
;(function () {
  'use strict';

  const home = stage.querySelector('#home');
  const dial = stage.querySelector('#dial');
  const detail = stage.querySelector('#detail');
  const explore = home.querySelector('#explore');
  const exit = dial.querySelector('#exit');
  const enter = dial.querySelector('#enter');
  const center = dial.querySelector('#center');
  const back = detail.querySelector('#back');
  const picks = Array.from(dial.querySelectorAll('button[data-pick]'));
  const matching = value => picks.filter(b => b.dataset.pick === value);
  const state = stage.dataset;
  let homeTrigger = explore;
  let detailTrigger = enter;
  let lastWheel = -Infinity, lastDir = 0, reversed = 0;
  // A double click on the old screen must not activate the next control underneath.
  let protectUntil = 0;
  stage.addEventListener('click', event => {
    if (event.detail > 0 && performance.now() < protectUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  function focusFirst(...buttons) {
    for (const button of buttons) {
      if (!button) continue;
      button.focus({preventScroll: true});
      if (document.activeElement === button) break;
    }
  }

  function select(value) {
    state.pick = value;
    for(const image of stage.querySelectorAll('.info,.sample')){
      image.setAttribute('aria-hidden',String(!image.classList.contains('v'+value)));
    }
    const name = matching(value)[1].getAttribute('aria-label');
    const title = dial.querySelector('.info.v'+value).alt;
    enter.setAttribute('aria-label','进入'+name);
    center.setAttribute('aria-label','进入栏目 · '+title);
    for (const button of picks) {
      button.setAttribute('aria-pressed', String(button.dataset.pick === value));
    }
  }

  function view(name) {
    if (state.view !== name) {
      protectUntil = performance.now() + (state.view === 'home' && !reduced.matches ? 400 : 205);
      lastWheel = -Infinity;
    }
    if(name==='detail')for(const img of detail.querySelectorAll('[data-sample]'))if(!img.src)img.src=img.dataset.sample
    if(name==='dial')stage.classList.add('awakened')
    state.view = name;
    home.inert = name !== 'home';
    dial.inert = name !== 'dial';
    detail.inert = name !== 'detail';
  }

  function openDial(trigger) {
    if (state.view !== 'home') return;
    homeTrigger = trigger;
    show('hidden');
    if (trigger !== explore) select(trigger.dataset.open);
    view('dial');
    focusFirst(...matching(state.pick), center, enter, exit);
  }

  function returnOne() {
    if (state.view === 'detail') {
      view('dial');
      focusFirst(detailTrigger, ...matching(state.pick), exit);
    } else if (state.view === 'dial') {
      view('home');
      focusFirst(homeTrigger, explore);
    }
  }

  function step(direction) {
    // Keep focus in the same group of selectors. Leave action buttons in place.
    const focused = document.activeElement;
    const group = picks.includes(focused)
      ? matching(focused.dataset.pick).indexOf(focused) : -1;
    select(String((Number(state.pick) + direction + 3) % 3));
    if (group >= 0) {
      const next = matching(state.pick);
      focusFirst(next[group], ...next);
    }
  }

  window.hallView=view;
  explore.addEventListener('click', () => openDial(explore));
  for (const button of home.querySelectorAll('button[data-open]')) {
    button.addEventListener('click', () => {
      if(['0','1','2'].includes(button.dataset.open)){show('hidden');window.visitShelf(+button.dataset.open,button)}
      else openDial(button)
    });
  }
  for (const button of picks) {
    button.addEventListener('click', () => {
      if (state.view === 'dial') select(button.dataset.pick);
    });
  }
  for (const button of [enter, center]) {
    button.addEventListener('click', () => {
      if (state.view !== 'dial') return;
      window.visitShelf(+state.pick,button)
    });
  }
  exit.addEventListener('click', returnOne);
  back.addEventListener('click', returnOne);

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey || state.view === 'home') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!event.repeat) returnOne();
    } else if (state.view === 'dial' &&
               (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  stage.addEventListener('wheel', event => {
    if (state.view !== 'dial' || event.defaultPrevented || event.ctrlKey ||
        event.metaKey || event.altKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    // Every inertia event extends the quiet period, even when it cannot advance.
    const now = performance.now();
    const fresh = now - lastWheel >= 180;
    lastWheel = now;
    // Allow a deliberate reversal before the inertia tail ends.
    const dir = Math.sign(delta);
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
    reversed = fresh || dir === lastDir ? 0 : reversed + Math.abs(delta) * unit;
    if (fresh || reversed >= 32) {
      lastDir = dir;
      reversed = 0;
      step(dir);
    }
  }, {passive: false});

  select(['0', '1', '2'].includes(state.pick) ? state.pick : '0');
  view(['dial', 'detail'].includes(state.view) ? state.view : 'home');
  if (state.view === 'dial') focusFirst(...matching(state.pick), center, enter, exit);
  if (state.view === 'detail') focusFirst(back);
})();

;
/* 09G-Z • Call setFX / setAmb from a gesture. No storage, assets or UI bindings. */
;(() => {
  'use strict';
  if (window.wlAudio || window.wlSound) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  const limits = new Map(Object.entries({
    charge:900, circle:950, gate:1300, dock:1800, sonar:900, relay:640, slide:145, water:110, sluice:650, wind:600, snap: 92, hover: 185, press: 64, open: 250, close: 250,
    enter: 175, back: 175, flip: 210, strap: 280
  }));
  const last = new Map(), voices = new Set();
  let ac, fxBus, airBus, bed, noise, fx = false, amb = false;
  let away = document.hidden, sleepTimer, previous = -Infinity;
  const random = (a,b) => a + Math.random() * (b-a);

  function volume(dest, level) {
    const node = ac.createGain();
    node.gain.value = level;
    node.connect(dest);
    return node;
  }
  function fade(node, level, duration) {
    const p = node.gain, now = ac.currentTime;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(now);
    else {
      const present = p.value;
      p.cancelScheduledValues(now);
      p.setValueAtTime(present, now);
    }
    p.linearRampToValueAtTime(level, now + duration);
  }
  function init() {
    if (ac) return true;
    if (!AC) return false;
    try {
      ac = new AC({latencyHint:'interactive'});
      fxBus = volume(ac.destination, 0);
      airBus = volume(ac.destination, 0);
      // Independent, random read offsets. Filter state runs across every wrap.
      noise = ac.createBuffer(1, Math.round(ac.sampleRate * 2.71), ac.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
      return true;
    } catch {
      if (ac) ac.close().catch(() => {});
      ac = null;
      return false;
    }
  }
  function filtered(dest, hz, q, rate) {
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = rate;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    src.connect(filter).connect(dest);
    return [src,filter.frequency];
  }
  function stereo(dest, pan) {
    const node = ac.createStereoPanner();
    node.pan.value = pan;
    node.connect(dest);
    return node;
  }
  // No scene clocks or continuous timers outside the audio graph.
  let age=-1, drive=0, az=.3, home=true;
  const clip=x=>Math.min(1,Math.max(0,x));
  function scene(seconds, thrust, pan, onLake){
    age=Number.isFinite(seconds)?seconds:-1;
    drive=Number.isFinite(thrust)?clip(thrust):0;
    az=Number.isFinite(pan)?clip((pan+1)/2)*2-1:.3;
    const changed=home!==!!onLake;
    home=!!onLake;
    if(amb&&bed&&!away)bed.update(changed);
  }
  let space='home'
  const roomLevel=()=>space==='tower'?.105:space==='city'?.34:home?1:.24
  function ambience() {
    const sources = [];
    const field=volume(airBus,roomLevel());
    function lfo(param,rate,level){
      const wave=ac.createOscillator();
      wave.frequency.value=rate;
      wave.connect(volume(param,level));
      wave.start(); sources.push(wave);
    }
    function voice(out,hz,level,lfoHz,depth,q=0,rate=1) {
      const env=volume(out,level);
      let src,freq;
      if(q){
        [src,freq]=filtered(env,hz,q,rate);
        src.start(0,random(0,noise.duration));
      }else{
        src=ac.createOscillator();
        freq=src.frequency;
        freq.value=hz;
        src.connect(env);
        src.start();
      }
      sources.push(src);
      lfo(env.gain,lfoHz,level*depth*.71);
      lfo(env.gain,lfoHz*1.627,level*depth*.29);
      if(q)lfo(freq,lfoHz*.73,hz*.22);
      return freq;
    }
// Keep the music player and action sounds unchanged. Lower only the
    // continuous landscape and the moored hull, not the approaching vessel.
    const shore=volume(field,.50)
    const dam=stereo(shore,-.69),right=stereo(shore,.76),arch=stereo(shore,.30)
    voice(dam,207,.054,.051,.20,.91,.59)
    voice(dam,945,.016,.128,.41,1.43,.85)
    voice(right,526,.031,.072,.84,1.22,.71)
    voice(right,3430,.007,.086,.85,2.9,.92)
    for(const side of [-1,1]){
      const channel=stereo(shore,side*.39)
      voice(channel,324,.026,side>0?.29:.23,.77,1.12,random(.58,.74))
      voice(channel,1465,.012,side>0?.37:.45,.93,1.88,random(.81,.97))
    }
    voice(arch,293.66,.00125,.097,.85)
    voice(arch,440.15,.00064,.065,.90)
    const hull=stereo(field,az),motor=volume(hull,0),lap=volume(hull,0)
    // Low propeller rumble. Upper partials carry the revs on small speakers.
    const bass=voice(motor,68,.019,8.2,.25)
    const mid=voice(motor,136,.012,8.4,.27)
    const high=voice(motor,204,.0044,8.1,.31)
    lfo(bass,1.35,1.1);lfo(mid,1.35,2.2);lfo(high,1.35,3.3)
    voice(motor,146,.096,6.9,.40,1.65,.42)
    voice(motor,287,.057,4.2,.36,2.1,.54)
    // Two shoulders of displaced water. Foamy crests lag the deeper bow wave.
    const wakes=[-1,1].map(side=>{
      const pan=stereo(field,az),wash=volume(pan,0),froth=volume(pan,0)
      voice(wash,415,.079,1.14+.13*side,.7,1.13,.54+.05*side)
      voice(wash,820,.025,1.62+.22*side,.81,1.55,.75)
      voice(froth,1760,.024,2.4+.2*side,.72,1.7,.89)
      voice(froth,3780,.011,4.3+.5*side,.74,2.9,.94)
      return {side,pan,wash,froth}
    })
    voice(lap,257,.042,.28,.93,1.68,.68)
    voice(lap,967,.017,.34,.98,1.56,.81)
    const ramp=t=>clip(t)**2*(3-2*clip(t))
    let lastAt=-1, settled=false
    function update(force=false){
      const now=ac.currentTime
      if(force)field.gain.setTargetAtTime(roomLevel(),now,.23)
      if(!force&&(now-lastAt<.035||(settled&&age>=13.83&&drive===0)))return
      lastAt=now;settled=age>=13.83&&drive===0
      const near=ramp(age/2.6)*(.12+.88*ramp((age-.6)/10.4))
      const turn=ramp((age-7.75)/2.45)
      const rpm=54+drive*(25+8*ramp(age/6)-11*turn)+1.1*Math.sin(age*2)
      hull.pan.setTargetAtTime(az,now,.09)
      bass.setTargetAtTime(rpm,now,.16)
      mid.setTargetAtTime(2*rpm+.45,now,.16)
      high.setTargetAtTime(3*rpm-.7,now,.16)
      motor.gain.setTargetAtTime(1.54*near*drive,now,.17)
      for(const {side,pan,wash,froth} of wakes){
        const heave=1+.24*Math.sin(4.1*age+side*.66)+.16*Math.sin(6.3*age)
        const bow=near*heave*(1+turn*(.29-.18*side))
        const tail=age<0?.09:.39
        pan.pan.setTargetAtTime(Math.min(1,az+side*.21*near),now,.09)
        wash.gain.setTargetAtTime(.88*bow*drive,now,.13)
        froth.gain.setTargetAtTime(.88*bow*drive**.7,now,tail)
      }
      lap.gain.setTargetAtTime(.5*near*(1-.85*drive),now,.31)
    }

    update(true);
    return {update,stop(){for(const src of sources)src.stop();field.disconnect()}};
  }
  function stopFX(immediate) {
    for (const src of voices) src.stop(ac.currentTime+(immediate ? 0 : .018));
    voices.clear();
    last.clear();
    previous = -Infinity;
  }
  function sync(returning = false) {
    clearTimeout(sleepTimer);
    if (!ac) return;
    if (away) {
      stopFX(true);
      for (const node of [airBus,fxBus]) {
        node.gain.cancelScheduledValues(ac.currentTime);
        node.gain.setValueAtTime(0,ac.currentTime);
      }
      ac.suspend().catch(() => {});
      return;
    }
    if (fx || amb) ac.resume().catch(() => {});
    fade(fxBus,fx ? 1.68*wlPrefs.fxVol/80 : 0,fx ? .009 : .016);
    if (amb && !bed) bed = ambience();
    else if(amb) bed.update(true);
    fade(airBus,amb ? 1.23*wlPrefs.ambVol/70 : 0,amb ? (returning ? 1.45 : .92) : .13);
    if (!amb) {
      sleepTimer = setTimeout(() => {
        if (amb || away) return;
        bed?.stop();
        bed = null;
        if (!fx) ac.suspend().catch(() => {});
      },160);
    }
  }
  function visibility(hidden) {
    if (away === hidden) return;
    away = hidden;
    sync(!hidden);
  }
  document.addEventListener('visibilitychange',() => visibility(document.hidden));
  window.addEventListener('pagehide',() => visibility(true));
  window.addEventListener('pageshow',() => visibility(document.hidden));

  function play(name) {
    if (!fx || away || document.hidden || !limits.has(name)) return false;
    const ms = performance.now();
    // Throttle each sound separately. Hover may coincide with a click in one frame.
    if (ms-(last.get(name) ?? -Infinity)<limits.get(name) ||
        (name==='hover' && ms-previous<125)) return false;
    previous = ms;
    last.set(name,ms);
    const t = ac.currentTime+.004, pitch = random(.982,1.018);
    const location={sluice:-.61,wind:.66,water:.16,strap:.39,flip:.33,charge:-.15,circle:.32,gate:az,relay:.76,sonar:az,dock:az,slide:.24};
    const bus = stereo(fxBus,location[name]??random(-.09,.09));
    // Shapes share a short soft attack, with faster decay in higher modes.
    function strike(start, length, attack, peak, f0, f1, q = 0) {
      const when = t+start, end = when+length;
      const env = volume(bus,0);
      let src, hz;
      if (q) [src,hz] = filtered(env,f0,q,1);
      else { src = ac.createOscillator(); hz = src.frequency; src.connect(env); }
      hz.setValueAtTime(f0*pitch,when);
      hz.exponentialRampToValueAtTime(f1*pitch,when+length*.8);
      env.gain.setValueAtTime(0,when);
      env.gain.linearRampToValueAtTime(peak,when+attack);
      env.gain.exponentialRampToValueAtTime(.00002,end);
      voices.add(src);
      src.onended = () => voices.delete(src);
      if (q) src.start(when,random(0,noise.duration)); else src.start(when);
      src.stop(end+.002);
    }
    function stone(at,root,amp,tail) {
      for (const [ratio,g,d] of [[1,1,1],[1.504,.46,.76],[2.69,.28,.43],[4.12,.095,.23]]) {
        const f = ratio*root;
        strike(at,tail*d,.002,amp*g,f*1.006,f);
      }
      strike(at,.051,.0017,amp*1.7,2670,925,1.2);
      strike(at+.011,.112,.003,amp*.53,305,174);
    }
    function drop(at,f,g) {
      strike(at,.121,.004,g,f,f*2.17);
      strike(at,.083,.005,g*.33,f*1.92,f*3.1);
    }
    switch (name) {
      case 'charge':
        bus.pan.linearRampToValueAtTime(.58,t+.77);
        strike(0,.88,.24,.063,312,1730,1.4);
        strike(.04,.85,.26,.013,147,294);
        strike(.245,.67,.28,.008,293,440);
        break;
      case 'circle':
        strike(0,.63,.039,.082,1160,360,.78);
        for(const [i,f] of [587.33,880,1174.66].entries()){
          strike(.052*i,1.32,.016,.034/(1+.45*i),f*1.003,f);
          strike(.052*i,.63,.008,.012/(1+.45*i),f*2.01,f*2);
        }
        strike(.03,.79,.06,.032,146.83,146.83);
        break;
      case 'gate':
        strike(0,.82,.16,.074,435,1220,1.32);
        strike(.048,.74,.032,.021,440,437);
        strike(.117,.80,.042,.014,659.25,660);
        break;
      case 'sonar':
        strike(0,1.09,.014,.057,1046,1046);
        strike(0,.51,.007,.018,2096,2092);
        strike(.29,.92,.013,.021,1045,1045);
        strike(.525,.73,.012,.009,1044,1044);
        drop(.011,394,.017);
        break;
      case 'relay':
        strike(0,.74,.021,.026,784,784);
        strike(.085,.98,.019,.022,1174.66,1174.66);
        strike(0,.54,.067,.057,1570,550,1.43);
        break;
      case 'dock':
        strike(0,.93,.08,.073,272,883,1.11);
        strike(.13,.78,.11,.043,945,360,.81);
        drop(.21,589,.014);drop(.343,734,.009);
        break;
      case 'slide':
        strike(0,.234,.031,.066,650,1710,1.42);
        strike(.01,.19,.019,.037,2900,1220,2.12);
        break;
      case 'water': drop(0,435,.038); drop(.082,675,.017);strike(0,.42,.02,.063,1220,330,.64); break;
      case 'sluice': for(let i=0;i<5;i++)strike(i*.15,1.12,.14,.081,286,1060,.52); break;
      case 'wind': strike(0,1.34,.35,.1,490,1510,.76);break;
      case 'snap':
        stone(0,824,.069,.338);
        stone(.023,1235,.016,.218);
        break;
      case 'open':
      case 'close': {
        const up = name==='open';
        strike(0,.62,.119,.146,up?390:1710,up?2150:292,1.24);
        strike(.042,.555,.17,.058,up?1320:3690,up?3830:745,1.78);
        for (let i=0;i<6;i++) drop(.042+i*.033+random(0,.019),
          (up?370+i*95:818-i*94)*random(.92,1.08),.022-i*.002);
        stone(.195,up?988:494,.021,.364);
        break;
      }
      case 'enter':
      case 'back': {
        const up = name==='enter';
        strike(0,.288,.043,.097,up?584:1290,up?1970:330,1.15);
        stone(.014,up?554:831,.043,.229);
        stone(.081,up?831:554,.038,.366);
        break;
      }
      case 'press':
        strike(0,.072,.002,.096,2460,603,1.05);
        strike(.002,.097,.003,.061,332,151);
        break;
      case 'hover':
        strike(0,.088,.011,.035,1280,2180,1.2);
        strike(.003,.103,.009,.012,1260,1310);
        break;
      case 'strap':
        for (let i=0;i<9;i++) strike(i*.019,.083,.012,.042,2150-i*135,3750,1.3);
        strike(.032,.29,.059,.113,503,928,1.1);
        stone(.19,632,.027,.124);
        strike(.208,.235,.002,.012,3248,3211);
        strike(.235,.133,.002,.009,2055,2030);
        break;
      case 'flip':
        strike(0,.272,.071,.172,335,2840,.91);
        strike(.076,.21,.019,.092,3070,512,1.23);
        strike(.159,.13,.002,.047,268,122);
        strike(.161,.072,.003,.073,2900,910,1.1);
        break;
    }
    return true;
  }
  window.wlAudio = Object.freeze({
    cue11(render){if(!fx||away||document.hidden||!wlPrefs.fxVol)return false;render(ac,fxBus,voices,noise);return true},
    refreshLevel(k) {
      if(!ac||away)return;
      if(k==='fx'&&fx)fade(fxBus,1.68*wlPrefs.fxVol/80,.035);
      if(k==='amb'&&amb)fade(airBus,1.23*wlPrefs.ambVol/70,.035);
    },
    scene,
    space(to){space=to;if(amb&&bed&&!away)bed.update(true)},
    get spaceName(){return space},
    get fx() { return fx; },
    get amb() { return amb; },
    setFX(on) {
      if (on && !init()) return false;
      fx = !!on;
      if (!fx && ac) stopFX(false);
      sync();
      return fx;
    },
    setAmb(on) {
      if (on && !init()) return false;
      amb = !!on;
      sync();
      return amb;
    }
  });
  window.wlSound = play;
})();

;

;
// 09G-5 • One clock for the baked turn, hinge, strap and hit target.
;(()=>{
  const layer=document.createElement('canvas')
  layer.className='f9-pass-layer'
  layer.width=1560;layer.height=1650
  layer.setAttribute('aria-hidden','true')
  rig.insertBefore(layer,card)
  const c=layer.getContext('2d'),live='f9-pass-live'
  const limit=(x,a,b)=>Math.max(a,Math.min(x,b))
  const active=()=>stage.dataset.view==='home'&&!rig.inert&&stage.dataset.stage!=='hidden'
  const moving=()=>active()&&!reduced.matches&&stage.dataset.motion==='on'
  let grab=null,blocked=false,over=false,frame=0,last=0,closeTimer
  let angle=0,speed=0,clip=0,strap=0,pull=0,pressure=0,shine=0,light=.5
  let face=0,collar=0,flight=null
  function wake(){
    if(frame||!moving())return
    last=performance.now()
    frame=requestAnimationFrame(step)
  }
  function release(){
    const id=grab?.id
    grab=null
    if(id!=null&&card.hasPointerCapture(id))card.releasePointerCapture(id)
  }
  function rest(){
    cancelAnimationFrame(frame)
    frame=angle=speed=clip=strap=pull=pressure=shine=0
    rig.classList.remove(live)
    card.style.removeProperty('transform')
  }
  function reset(){
    if(grab)blocked=true
    release();over=false;flight=null
    index=face=collar=goal
    paint();rest()
  }

  // Integrated trapezoid. The nearly constant centre velocity shows the thin
  // metal edge even on a 60 Hz panel. Reverse from the current sub-frame.
  function sample(t){
    if(!flight)return 0
    const {start,from,length,v}=flight
    const u=limit((t-start)/length,0,1),a=.15,b=.2,k=1-(a+b)/2
    const f=u<a?u*u/(2*a):u>1-b?k-(1-u)**2/(2*b):u-a/2
    const tail=Math.max(0,1-u/.23)
    face=limit(from+(goal-from)*f/k+v*length*u*tail**3,0,20)
    if(u>=1){face=goal;flight=null;return 0}
    const rate=Math.min(1,u/a,(1-u)/b)
    return (goal-from)*rate/(k*length)+v*tail**2*(4*tail-3)
  }
  // Preserve the complete flip even if the tap arrives before the middle plates.
  const readyToTurn=()=>frames[0].ready&&frames[20].ready&&(!moving()||frames.every(f=>f.ready))
  function queued(value){
    if(value)flip.setAttribute('aria-busy','true')
    else flip.removeAttribute('aria-busy')
    flip.setAttribute('aria-label',value?'正在准备翻面，再点取消':goal?'翻到正面':'翻到背面')
  }
  rig.addEventListener('plate-ready',()=>{
    if(flip.hasAttribute('aria-busy')&&readyToTurn())turn()
  })
  rig.addEventListener('plate-error',()=>{
    if(!flip.hasAttribute('aria-busy'))return
    queued(false)
    window.wlNotice?.('翻面载入失败，请再点一次重试。')
  })
  function turn(){
    if(!active()||stage.dataset.stage!=='large')return
    if(!readyToTurn()){
      queued(!flip.hasAttribute('aria-busy'))
      loadPass()
      return
    }
    queued(false)
    const t=performance.now()
    const v=sample(t)
    goal=20-goal;caption();window.wlSound?.('flip')
    if(!moving()||Math.abs(goal-face)<.01){reset();return}
    flight={start:t,from:face,v,length:Math.max(85,58+11.8*Math.abs(goal-face))}
    speed+=goal?.19:-.19
    over=false
    wake()
  }
  card.onclick=()=>stage.dataset.stage==='short'?show('large'):turn()
  flip.onclick=turn

  // Mid-body widths in the 800-unit Blender camera. Correct only the
  // projected span between neighbouring views, never crossfade two prints.
  const widths=[471,460,439,411,374,329,277,221,160,99,38,102,163,224,280,331,376,412,440,459,471]
  function draw(){
    const i=lastDraw
    if(i<0)return
    // The two end views are 1600 × 2000, the mid-turn plates are 1024 × 1280.
    const plate=frames[i],px=plate.naturalWidth/800
    const joint=372+2.45*i,lag=limit((collar-i)*2.45,-12,12)
    const s=1-pressure*.014,lo=Math.floor(face)
    const width=widths[lo]+(widths[Math.min(20,lo+1)]-widths[lo])*(face-lo)
    const span=limit(width/widths[i],.79,1.22)
    c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,1040,1100)
    c.translate(120,0)
    function pivot(x,y,r){
      c.translate(x,y);c.rotate(r);c.translate(-x,-y)
    }
    function band(y,h){c.drawImage(plate,0,px*y,plate.naturalWidth,h*px,0,y,800,h)}
    pivot(joint,0,strap)
    // Keep the upper webbing behind the viewport while the buckle follows the turn.
    c.save()
    c.transform(1,0,-lag/146,1+pull/146,lag,0)
    for(const side of [0,1]){
      c.save();c.transform(1,0,side?-.55:.55,1,0,0)
      c.drawImage(plate,400*px*side,0,400*px,px,400*side,-52,400,52.6)
      c.restore()
    }
    band(0,146)
    c.restore()
    c.translate(0,pull)
    pivot(joint,145,clip-strap)
    band(144,43)
    pivot(joint,186,angle-clip)
    c.translate(joint,186);c.scale(s,s);c.translate(-joint,-186)
    // The DOM hit region stays broad at the edge-on frame so a second tap
    // can reverse the turn. Canvas device pixels must not leak into CSS.
    const m=c.getTransform()
    const dx=(m.a*400+m.c*570+m.e)/1.5-520,dy=(m.b*400+m.d*570+m.f)/1.5-570
    card.style.transform='translate('+dx/5.44+'%,'+dy/8+'%) rotate('+angle+'rad) scale('+s+')'
    c.translate(joint,0);c.scale(span,1);c.translate(-joint,0)
    band(185,815)
    const sweep=Math.sin(Math.PI*face/20)
    if(shine>.004||sweep>.01){
      const x=flight?100+face*30:35+710*light-angle*400
      const g=c.createLinearGradient(x-185,534,x+185,660)
      g.addColorStop(0,'#c6f9ff00');g.addColorStop(.42,'#dafffc1c')
      g.addColorStop(.55,'#ffffff50');g.addColorStop(.61,'#ffffff2b');g.addColorStop(1,'#f0ffff00')
      c.save();c.globalCompositeOperation='source-atop'
      c.globalAlpha=Math.max(shine,.58*sweep)
      c.fillStyle=g;c.fillRect(0,188,800,812);c.restore()
    }
    rig.classList.add(live)
  }
  function step(now){
    frame=0
    if(!moving())return reset()
    const dt=limit((now-last)/1000,.001,.05)
    last=now
    const ease=r=>1-Math.exp(-r*dt)
    sample(now)
    index=Math.round(face);paint()
    const down=!!grab,target=grab?.angle||0
    const n=Math.ceil(dt*180),h=dt/n
    for(let j=0;j<n;j++){
      speed+=((target-angle)*(down?1740:143)-speed*(down?68:9.4))*h
      angle=limit(angle+speed*h,-.195,.195)
    }
    clip+=(angle*.83-clip)*ease(24)
    strap+=(clip*.73-strap)*ease(16)
    collar+=(face-collar)*ease(18)
    pull+=((grab?.pull||0)-pull)*ease(down?29:16)
    pressure+=(Number(down)-pressure)*ease(28)
    const gloss=down?1:over?.47:Math.min(.44,Math.abs(speed)*.4)
    shine+=(gloss-shine)*ease(16)
    const error=Math.abs(target-angle)+Math.abs(speed)+Math.abs(angle*.83-clip)+
      Math.abs(clip*.73-strap)+Math.abs((grab?.pull||0)-pull)+Math.abs(Number(down)-pressure)+
      Math.abs(shine-gloss)+Math.abs(face-collar)
    if(!flight&&error<.002&&!down&&!over)return rest()
    draw()
    if(flight||error>=.002)frame=requestAnimationFrame(step)
  }
  function aim(e){
    const r=rig.getBoundingClientRect()
    light=limit(((e.clientX-r.left)/r.width-.18)/.64,0,1)
  }
  card.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||grab||!active())return
    blocked=false
    const r=rig.getBoundingClientRect()
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,h:r.height,
      arm:Math.max(r.height*.46,e.clientY-r.top),start:angle,angle,pull,t:e.timeStamp,v:0}
    if(e.isTrusted)card.setPointerCapture(e.pointerId)
    aim(e);wake()
  })
  function track(e){
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(Math.hypot(dx,dy)>(e.pointerType==='touch'?8:5))blocked=true
    if(!blocked)return
    const a=.18*Math.tanh((grab.start-dx/grab.arm)/.18)
    const dt=Math.max(4,e.timeStamp-grab.t)
    grab.v=grab.v*Math.exp(-dt/42)+limit((a-grab.angle)*1000/dt,-3,3)*(1-Math.exp(-dt/24))
    grab.t=e.timeStamp;grab.angle=a
    grab.pull=23*Math.tanh(dy/grab.h*13)
  }
  card.addEventListener('pointermove',e=>{
    if(!active()||!e.isPrimary||(grab&&grab.id!==e.pointerId))return
    if(grab)track(e)
    over=e.pointerType!=='touch'
    aim(e);wake()
  })
  card.addEventListener('pointerleave',()=>{over=false;wake()})
  card.addEventListener('pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    track(e)
    if(blocked&&moving())speed=limit(speed*.5+(grab.angle-angle)*8+grab.v*.52,-1.6,1.6)
    release();over=false;wake()
  })
  for(const name of ['pointercancel','lostpointercapture'])
    card.addEventListener(name,e=>{if(grab?.id===e.pointerId){blocked=true;release();over=false;wake()}})
  card.addEventListener('click',e=>{
    if(e.detail&&blocked){e.stopImmediatePropagation();e.preventDefault();blocked=false}
  },true)
  function front(){
    if(stage.dataset.stage!=='hidden')return
    goal=0;reset();caption()
  }
  function sync(){
    clearTimeout(closeTimer)
    if(!active()||stage.dataset.stage!=='large')queued(false)
    reset()
    if(!active()){
      if(stage.dataset.view!=='home'||reduced.matches||stage.dataset.motion==='off')front()
      else closeTimer=setTimeout(front,340)
    }else if(moving()&&stage.dataset.stage==='short'){
      speed=-.73;wake()
    }
  }
  new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-stage','data-view','data-motion']})
  reduced.addEventListener('change',sync)
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
})();

// 09F · Preserve the original routes. Projection into the water moves with the ring.
;(()=>{
 'use strict'
 const root=document.querySelector('main'), data=root.dataset
 const $=s=>root.querySelector(s)
 const opts=[...root.querySelectorAll('[data-mode-select]')]
 const sound=name=>window.wlSound?.(name)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const moving=()=>data.motion!=='off'&&!reduced.matches
 const fx=$('#fx'),amb=$('#amb'),motion=$('#motion')
 function toggle(btn,on){btn.setAttribute('aria-pressed',String(!!on))}
 function audioSwitch(btn,method,key){
  btn.onclick=()=>{
   const api=window.wlAudio
   if(!api)return
   const on=api[method](!api[key])
   toggle(btn,on)
   if(on&&key==='fx')sound('snap')
  }
 }
 audioSwitch(fx,'setFX','fx')
 audioSwitch(amb,'setAmb','amb')
 const animations=new Set()
 function cancel(){
  for(const item of animations)item.cancel()
  animations.clear()
 }
 function play(node,frames,duration,delay=0){
  const item=node.animate(frames,{duration,delay,easing:'cubic-bezier(.32,.06,.21,1)',fill:'backwards'})
  animations.add(item)
  item.onfinish=item.oncancel=()=>animations.delete(item)
 }
 let allow=!wlPrefs.reduce
 function sync(){
  data.motion=allow&&!reduced.matches?'on':'off'
  motion.disabled=reduced.matches
  motion.title=reduced.matches?'系统已开启减少动态效果':'切换动态与静态'
  toggle(motion,moving())
  if(!moving())cancel()
 }
 sync()
 motion.onclick=()=>{allow=!allow;wlPrefs.reduce=!allow;sync();sound('press')}
 reduced.addEventListener('change',sync)
 for(const b of opts)b.onclick=()=>{
  data.mode=b.dataset.modeSelect
  opts.forEach(el=>toggle(el,b===el))
  sound('press')
 }
 root.addEventListener('pointerover',e=>{
  const b=e.target.closest('button')
  if(e.pointerType!=='mouse'||!b||b.contains(e.relatedTarget)||b.closest('#switches'))return
  sound('hover')
 })

 // A single reversible clock, with both circles measured in the same viewport.
 const wheel=$('#wheel'),bridge=document.createElement('canvas'),pen=bridge.getContext('2d')
 bridge.id='wlTransfer';bridge.setAttribute('aria-hidden','true')
 let raf=0,p=0,travel=0,then=0,src,dest,items,edge
 function smooth(a,b,x=p){
   const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
   return t*t*(3-2*t)
 }
 function measure(){
   const r=$('#terrain').getBoundingClientRect(),b=root.getBoundingClientRect(),frame=wheel.parentNode
   src=[r.x-b.x+r.width*1254/1920,r.y-b.y+r.height*713/1080,r.width*330/1920]
   const d=wheel.offsetWidth
   frame.style.setProperty('--pivot',d/2+'px')
   dest=[frame.offsetLeft+d/2,frame.offsetTop+d/2,d*.464]
   edge=Math.max(1,Math.min(1800,Math.ceil(Math.max(src[2],dest[2])*2.38*devicePixelRatio)))
   if(bridge.width!==edge)bridge.width=bridge.height=edge
   items=Array.from(wheel.querySelectorAll('.petal'))
 }
 function stopBridge(){
   if(!travel)return
   cancelAnimationFrame(raf)
   travel=0
   root.classList.add('wl-rest')
   root.classList.remove('wl-cross')
   bridge.remove()
   if(data.view!=='home'){
     const lake=$('[data-wl-lake]')
     if(lake)lake.style.display='none'
     window.wlEntry?.clear()
   }
   void wheel.offsetWidth
   root.classList.remove('wl-rest')
 }
 function ink(x,y,r){
   const a=smooth(0,.09)*(1-smooth(.56,.86)), t=Math.PI
   bridge.style.opacity=a
   if(!a||!pen)return
   const size=r*2.38
   bridge.style.transform='translate('+(x-size/2)+'px,'+(y-size/2)+'px) scale('+size/edge+')'
   const c=pen,k=edge/238
   c.setTransform(k,0,0,k,edge/2,edge/2)
   c.clearRect(-120,-120,240,240)
   const sweep=smooth(.005,.29),open=smooth(.18,.59),spin=smooth(.09,.78)
   function line(rad,start,end,width,col){
     c.beginPath();c.arc(0,0,rad,start,end);c.lineWidth=width;c.strokeStyle=col;c.stroke()
   }
   c.lineCap='round'
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1)
     const end=t*.5*sweep+.002,start=-t*.5
     line(100,start,end,6,'#58fbd442')
     line(100,start,end,2.9,'#008267cc')
     line(100,start,end,1.64,'#5af7c8')
     line(100.5,start,end,.66,'#efffff')
     line(97-4*open,start,end,.36,'#dbfff7')
     line(102+4*open,start,end,.38,'#007668')
     const gx=100*Math.cos(end),gy=100*Math.sin(end)
     const glow=c.createRadialGradient(gx,gy,0,gx,gy,10)
     glow.addColorStop(0,'white');glow.addColorStop(.24,'#a1ffe4ce');glow.addColorStop(1,'#55ffcd00')
     c.globalAlpha=1-open;c.fillStyle=glow;c.fillRect(gx-10,gy-10,20,20)
     c.restore()
   }
   c.save()
   c.globalAlpha=smooth(.085,.27)
   c.rotate(spin*1.9)
   for(let i=0;i<6;i++){
     c.rotate(t/3)
     line(100+open*3,.05,.87,1.8,'#f5fffdf0')
     line(100+open*3,.05,.22,1.3,'#04836f')
     line(100-10*open,.45,1.29,1.1,'#00ba8e')
     line(99-10*open,.47,1.2,.4,'#f5ffff')
     c.save()
     for(let j=0;j<16;j++){
       c.rotate(t/48);c.fillStyle=j%4?'#00816790':'#006452'
       c.fillRect(104+4*open,0,j%4?1.7:4,.35)
     }
     c.restore()
   }
   c.rotate(-spin*4.3)
   for(let j=0;j<24;j++){
     c.rotate(t/12);c.save()
     c.translate(99-open*(j%2?20:15),0)
     c.transform(1,0,-.5,1,0,0)
     c.fillStyle=j%3?'#08c8a5a0':'#006f60';c.fillRect(-.85,-2.5,1.7,5)
     c.restore()
   }
   c.restore()
 }
 function drawBridge(now){
   p=Math.max(0,Math.min(1,p+Math.max(0,now-then)*travel/(travel>0?925:755)));then=now
   if(!moving()||document.hidden||p===(travel>0?1:0)){stopBridge();return}
   const move=smooth(.2,.72),mix=i=>src[i]+move*(dest[i]-src[i])
   const x=mix(0),y=mix(1),r=mix(2)*(1+.041*Math.sin(Math.PI*move))
   const css=(n,k,v)=>n.style.setProperty('--'+k,v)
   const dock=smooth(0,.26),gate=$('#cta'),frame=wheel.parentNode
   css(gate,'seal',1-smooth(.06,.245));css(gate,'dy',dock*src[2]*.335+'px')
   css(gate,'shrink',1-.82*dock);css(gate,'turn',dock*36+'deg')
   css($('#dial'),'veil',smooth(.2,.585))
   css(frame,'body',smooth(.32,.58))
   css(frame,'move','translate('+(x-dest[0])+'px,'+(y-dest[1])+'px) scale('+r/dest[2]+')')
   css(frame,'spin',(-85*(1-smooth(.32,.92)))+'deg')
   css(frame,'rim',1+.20*(1-smooth(.32,.82)))
   items.forEach((el,i)=>{
     const h=smooth(.42+i*.055,.78+i*.055)
     css(el,'show',h);css(el,'grow',.70+.30*h+.05*Math.sin(Math.PI*h))
   })
   const rise=smooth(.58,.985)
   css($('#dial'),'rise',rise);css($('#panelFrame'),'shift',-5*(1-rise)+'%')
   ink(x,y,r)
   raf=requestAnimationFrame(drawBridge)
 }
 function transfer(sign){
   cancelAnimationFrame(raf)
   if(!travel){
     p=sign>0?0:1
     root.classList.add('wl-cross')
     root.append(bridge)
     measure()
   }
   travel=sign;then=performance.now()
   drawBridge(then)
 }
 new MutationObserver(()=>{if(!moving())stopBridge()}).observe(root,{attributes:true,attributeFilter:['data-motion']})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBridge()})
 window.addEventListener('resize',()=>{if(travel)requestAnimationFrame(()=>{if(travel)measure()})})
 let old=data.view
 function change(){
  const next=data.view
  if(next===old)return
  const from=old
  old=next
  cancel()
  if(next==='projects'||from==='projects'){stopBridge();return}
  const opening=next==='dial'&&from==='home'
  const closing=next==='home'
  sound(opening?'open':closing?'close':next==='detail'?'enter':'back')
  if(!moving()||document.hidden){stopBridge();return}
  if(opening||closing)transfer(opening?1:-1)
  else {
   stopBridge()
   if(next==='detail')play($('#detail'),[{clipPath:'circle(10% at 65.5% 50%)'},{clipPath:'circle(86% at 65.5% 50%)'}],410)
  }
 }
 new MutationObserver(change).observe(root,{attributes:true,attributeFilter:['data-view']})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
})()

;;(()=>{
  'use strict'
  const root=document.querySelector('main'), s=root.dataset, wheel=root.querySelector('#wheel')
  const $=sel=>wheel.querySelector(sel)
  const disc=$('.disc'), mount=$('.mount'), portal=$('.portal'), rim=$('.bearing')
  const petals=[...disc.querySelectorAll('.petal')], faces=[...wheel.querySelectorAll('.face')]
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const still=()=>media.matches||s.motion==='off'
  const outer=$('.orbit'), arrow=$('.indexer'), echo=$('.echo'), lens=$('.lens')
  function insert(name){
    const el=document.createElement('div')
    el.className=name
    disc.insertBefore(el,arrow)
    return el
  }
  const flow=insert('currentBand'), shine=insert('shimmer')
  const race=insert('race')
  const iris=insert('iris')
  const portraits=faces.map(f=>{
    const copy=f.cloneNode()
    copy.className=''
    portal.append(copy)
    return copy
  })
  // Cache of the original 1710px canvas, encoded losslessly. Rebuild from
  // the two source exposures if the cache is missing (including file previews).
  async function buildRim(background){
    const ring=new Image()
    if(background)ring.fetchPriority='low'
    ring.src=window.wlWorldURL('bearing.webp')
    try{
      await ring.decode()
      rim.width=ring.naturalWidth;rim.height=ring.naturalHeight
      rim.getContext('2d').drawImage(ring,0,0)
    }catch{
      const pair=faces.slice(0,2)
      for(const img of pair)img.src=img.dataset.face
      await Promise.all(pair.map(img=>img.decode()))
      const size=rim.width=rim.height=faces[0].naturalWidth
      const ctx=rim.getContext('2d')
      ctx.scale(size/760,size/760)
      ctx.translate(380,380)
      ctx.beginPath()
      ctx.arc(0,0,358,0,2*Math.PI)
      ctx.moveTo(306,0);ctx.arc(0,0,306,0,2*Math.PI)
      ctx.clip('evenodd')
      ctx.drawImage(faces[0],-380,-380,760,760)
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,380,Math.PI*5/6,Math.PI*1.5)
      ctx.clip();ctx.drawImage(faces[1],-380,-380,760,760)
    }
    wheel.classList.add('built')
  }
  let preparing=false
  function hydrate(){
    if(preparing||document.hidden||wheel.classList.contains('built'))return
    const background=s.view!=='dial'
    if(background&&(s.view!=='home'||s.stage!=='hidden'||navigator.connection?.saveData))return
    preparing=true
    if(background)document.dispatchEvent(new Event('wl-dial-art'))
    buildRim(background).catch(()=>{preparing=false})
    for(const img of document.querySelectorAll('[data-dial-image]:not(.examArt)')){
      if(img.closest('.thumb')||img.hasAttribute('src'))continue
      if(background)img.fetchPriority='low'
      img.src=img.dataset.dialImage
    }
  }
  let ready=false
  function onDial(){
    if(s.view==='dial'||ready)hydrate()
  }
  function warm(){
    if(ready)return
    ready=true
    const idle=window.requestIdleCallback||((cb)=>setTimeout(cb,120))
    idle(hydrate,{timeout:1200})
  }
  new MutationObserver(onDial).observe(root,{attributes:true,attributeFilter:['data-view','data-stage']})
  document.addEventListener('visibilitychange',onDial)
  document.addEventListener('wl-lake-ready',warm,{once:true})
  document.addEventListener('wl-opened',warm,{once:true})
  onDial()
  // Keep tilt and hover springs independent of the user's angular momentum.
  function spring(freq,damp){
    let value=0, v=0
    return (target,dt)=>{
      if(!dt){value=target;v=0}
      for(let rem=dt;rem>0;rem-=1/180){
        const h=Math.min(1/180,rem)
        v+=((target-value)*freq*freq-2*freq*damp*v)*h
        value+=v*h
      }
      if(Math.abs(value-target)<.0002 && Math.abs(v)<.003){value=target;v=0}
      return value
    }
  }
  const pitch=spring(16,.79), yaw=spring(16,.79), depth=spring(21,.76)
  const lifts=petals.map(()=>spring(24,.69))
  const axes=[[-.866,-.5],[0,1],[.866,-.5]]
  let px=0,py=0,hover=-1,press=false,held=false,turn=0,lag=0,angle=0
  let last=0,raf=0,live=false,chosen=-1,center=false,wakeAt=-1e4,pickedAt=-1e4,direction=1
  const rot=(node,a,z=0)=>node.style.transform='translateZ('+z+'cqw) rotate('+a.toFixed(3)+'deg)'
  const limits={A:.53,B:1,C:1.34}
  const clamp=n=>Math.max(-1,Math.min(1,n))
  function draw(now){
    const paused=still(), k=paused?0:limits[s.mode]||1
    const dt=paused?0:Math.min(.045,Math.max(.001,(now-last)/1000))
    last=now
    const tilt=wlPrefs.parallax&&!document.getElementById('terminal').open?k*(held?.45:1):0
    const x=yaw(px*tilt,dt),y=pitch(py*tilt,dt)
    const focus=depth(center&&!held?k:0,dt)
    if(!paused&&!held)turn+=dt*6.2*k
    const phase=paused?0:turn
    const open=paused?0:Math.max(0,1-(now-wakeAt)/570)
    const burst=open*open
    const change=paused?0:Math.max(0,1-(now-pickedAt)/520)
    const drift=change**3*k*direction
    mount.style.transform='translate3d('+x*1.35+'%,'+y*1.15+'%,0) rotateX('+y*8+'deg) rotateY('+(-x*8.8)+'deg)'
    rot(rim,angle+phase-64*burst*k,.08)
    rot(outer,-phase*1.45+lag*.55+burst*70*k,.12)
    rot(arrow,angle,.2)
    rot(race,-phase*8.5+lag,-.1)
    rot(echo,lag,.27)
    rot(flow,angle+(angle-lag)*.65,.14)
    rot(shine,phase*3.5+lag+x*70-y*45,.19)
    rot(lens,-phase*.52-lag*.3,.14)
    iris.style.opacity=String(Math.sin(change*Math.PI)*.96)
    iris.style.transform='translateZ(.22cqw) scale('+(1-change*.44)+')'
    portraits.forEach((node,i)=>{
      if(i===chosen)node.style.transform='translate('+(-x*1.1+drift*3.2)+'%,'+(-y*1.1)+'%) scale('+(1.077+.063*focus+.18*Math.abs(drift)+.001*Math.min(80,Math.abs(lag-angle)))+')'
    })
    petals.forEach((node,i)=>{
      const up=i===hover&&!held&&!paused
      const h=lifts[i](up?k*(press?.39:1):0,dt)
      const [dx,dy]=axes[i]
      const impact=i===chosen?1.5*k*Math.sin(change*Math.PI)**3:0
      const dist=h*(i===1?4.6:5.55)+burst*k*3+impact*(1-Math.min(1,h))
      const z=.26+h*2.2
      node.style.transform='translate3d('+(dx*dist)+'%,'+(dy*dist)+'%,'+z+'cqw) scale('+(1+h*.061)+')'
      node.classList.toggle('lift',up)
    })
  }
  function loop(t){
    raf=0
    if(!last||t-last>=(wlPerf.rank===2?15:6.5)||still())draw(t)
    if(live&&!still())raf=requestAnimationFrame(loop)
  }
  function clear(){px=py=0;hover=-1;center=press=false}
  function sync(){
    const before=live
    live=s.view==='dial'&&!document.hidden
    if(!live||still()){clear();cancelAnimationFrame(raf);raf=0;wakeAt=pickedAt=-1e4}
    if(live&&!before){wakeAt=performance.now();last=wakeAt}
    if(chosen!==+s.pick){
      if(before&&live&&!still()){
        direction=(+s.pick-chosen+3)%3===1?1:-1
        pickedAt=performance.now()
      }
      chosen=+s.pick
      petals.forEach((el,i)=>el.classList.toggle('selected',i===chosen))
      portraits.forEach((el,i)=>el.classList.toggle('current',i===chosen))
    }
    if(!raf&&live)loop(performance.now())
  }
  window.gDial=(a,l,drag)=>{
    angle=a;lag=l;held=drag;window.wlDialFlow=(a-l)/30
    wheel.classList.toggle('held',held)
    if(still())draw(performance.now())
  }
  function aim(e){
    if(!live||still()||e.pointerType==='touch')return
    const box=wheel.getBoundingClientRect()
    const x=2*(e.clientX-box.left)/box.width-1,y=2*(e.clientY-box.top)/box.height-1
    const distance=Math.hypot(x,y)
    const power=Math.max(.18,Math.min(1,2.45-distance*1.33))
    px=clamp(x*1.38)*power;py=clamp(y*1.38)*power
    const button=e.target.closest('.sector,.thumb')
    hover=button?+button.dataset.pick:Number(e.target.closest('.lift')?.dataset.id??-1)
    center=e.target.id==='center'
  }
  window.addEventListener('pointermove',aim,{passive:true})
  // The projected lip remains clickable beyond the stationary hit polygons.
  wheel.addEventListener('click',e=>{
    const tile=e.target.closest('.lift')
    if(tile&&live)wheel.querySelector('.sector[data-pick="'+tile.dataset.id+'"]').click()
  })
  wheel.addEventListener('pointerdown',e=>{aim(e);press=true})
  window.addEventListener('pointerup',()=>{press=false})
  window.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')||e.key==='Tab')clear()})
  window.addEventListener('wheel',()=>{hover=-1},{passive:true})
  document.documentElement.addEventListener('pointerleave',clear)
  window.addEventListener('blur',clear)
  window.addEventListener('pointercancel',clear)
  media.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-view','data-pick','data-motion','data-mode']})
  sync()
  if(location.hash==='#dial')root.querySelector('#explore').click()
})()
;// 09G-1: load after the visual module, in place of 09F dial.js.
// controls.js owns selection, keyboard, wheel, ARIA, focus and navigation.
;(() => {
  'use strict';
  const wheel = stage.querySelector('#wheel');
  const buttons = [...wheel.querySelectorAll('.sector')];
  const state = stage.dataset;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => media.matches || state.motion === 'off';
  const wrap = i => (i % 3 + 3) % 3;
  const base = i => i === 2 ? 120 : i === 1 ? -120 : 0;
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
  let pick = +state.pick, goal = base(pick), angle = goal, lag = goal;
  let speed = 0, frame = 0, start = 0, last = 0, sound = false;
  let drag = null, suppress = false;
  const paint = () => window.gDial(angle, lag, !!drag?.active);

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  function land() {
    const play = sound;
    sound = false;
    if (play && state.view === 'dial' && !document.hidden) window.wlSound?.('snap');
  }
  function finish() {
    stop();
    angle = lag = goal;
    speed = 0;
    paint();
    land();
  }
  // One B detent profile for every mode. Carry angular velocity into retargets.
  function tick(now) {
    frame = 0;
    if (still()) return finish();
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000));
    last = now;
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    const held = !!drag?.active;
    for (let i = 0; i < n; i++) {
      if (!held) {
        speed += (529 * (goal - angle) - 37.72 * speed) * h;
        angle += speed * h;
      }
      lag += (angle - lag) * 20 * h;
    }
    if (held) {
      if (Math.abs(lag - angle) < .04) { lag = angle; paint(); return; }
    } else {
      if (Math.abs(goal - angle) < 1.4 && Math.abs(speed) < 145) land();
      if (now - start >= 360 ||
          (Math.abs(speed) < 2 && Math.abs(goal - angle) < .1 && Math.abs(goal - lag) < .22)) {
        finish(); return;
      }
    }
    paint();
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (still()) { finish(); return; }
    paint();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function settle() {
    start = performance.now();
    run();
  }
  function clear() {
    const d = drag;
    drag = null;
    if (d?.target?.hasPointerCapture?.(d.id)) d.target.releasePointerCapture(d.id);
  }
  function reset() {
    if (drag) suppress = true;
    clear();
    pick = +state.pick;
    goal = base(pick);
    sound = false;
    finish();
  }

  new MutationObserver(records => {
    if (records.some(r => r.attributeName !== 'data-pick') || state.view !== 'dial') {
      reset(); return;
    }
    const next = +state.pick;
    if (next === pick) return;
    // Follow the previous target, not the nearest point on a half-finished arc.
    // Thus two rapid Right presses remain two forward steps across the seam.
    if (drag) suppress = true;
    if (drag?.active) {
      goal = base(next) + 360 * Math.round((angle - base(next)) / 360);
      speed = clamp(drag.v, 650);
    } else {
      goal += wrap(next - pick) === 1 ? -120 : 120;
    }
    const wasDragging=drag?.active;
    clear();
    pick = next;
    if (!wasDragging && !still()) window.wlSound?.('slide');
    sound = true;
    settle();
  }).observe(stage, {attributes:true, attributeFilter:['data-view','data-pick','data-motion']});
  media.addEventListener('change', reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });

  function polar(e) {
    const box = wheel.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    return {a: Math.atan2(y, x) * 180 / Math.PI, r: Math.hypot(x, y) / box.width};
  }
  wheel.addEventListener('pointerdown', e => {
    if (state.view !== 'dial' || drag || e.button !== 0 || (e.isTrusted && !e.isPrimary)) return;
    suppress = false;
    const p = polar(e);
    if (p.r > .48 && !e.target.closest('.lift')) return;
    drag = {id:e.pointerId, target:e.target, x:e.clientX, y:e.clientY, prev:p.a,
            t:e.timeStamp, v:0, active:false, raw:angle, center:p.r < .241};
    // Capture on the actual hit target so taps still reach the original button.
    if (e.isTrusted) e.target.setPointerCapture(e.pointerId);
  });
  function move(e) {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    if (!d.active) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      if (d.center) { suppress = true; return; }
      d.active = true;
      if(!still())window.wlSound?.('slide');
      suppress = true;
      sound = false;
      d.raw = angle;
      stop();
    }
    d.x = e.clientX; d.y = e.clientY;
    const p = polar(e);
    if (p.r < .105) { d.prev = null; d.v = 0; paint(); return; }
    const diff = d.prev === null ? 0 : (p.a - d.prev + 540) % 360 - 180;
    const dt = Math.max(5, e.timeStamp - d.t);
    d.prev = p.a;
    d.raw += diff;
    d.v = (dt > 90 || diff * d.v < 0 ? 0 : d.v * .36) + diff * 640 / dt;
    d.t = e.timeStamp;
    if (still()) { paint(); return; }
    const offset = Math.round(d.raw / 120) * 120 - d.raw;
    angle = d.raw + offset * .36 * Math.exp(-((offset / 20) ** 2));
    run();
  }
  window.addEventListener('pointermove', move);
  function release(e) {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    if (e.type !== 'pointerup') { reset(); return; }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) >= (d.active ? .5 : 5)) move(e);
    clear();
    if (!d.active) return;
    const v = e.timeStamp - d.t > 90 ? 0 : clamp(d.v, 840);
    goal = Math.round((d.raw + v * .04) / 120) * 120;
    const next = wrap(-goal / 120);
    sound = next !== pick || Math.abs(d.raw - goal) > 4;
    speed = v * .28;
    if (next !== pick) {
      pick = next;
      const button = buttons.find(b => +b.dataset.pick === next);
      button.click();
      if (buttons.includes(document.activeElement)) button.focus({preventScroll:true});
    }
    settle();
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    window.addEventListener(name, release);
  }
  // Consume only a pointer-generated click from the preceding gesture. A
  // subsequent pointerdown clears this guard, including taps on the center.
  wheel.addEventListener('click', e => {
    if (suppress && e.detail > 0) {
      suppress = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  paint();
})();
;;(()=>{
 const html=document.documentElement,root=document.querySelector('main'), st=root.dataset
 const q=s=>document.querySelector(s),media=matchMedia('(prefers-reduced-motion:reduce)')
 const animations=[]
 const cut=x=>Math.max(0,Math.min(1,x)),smooth=x=>cut(x)**2*(3-2*cut(x))
 const entry=window.wlEntry={time:0,done:false,started:false,x:0,y:0,z:1,dx:0,dy:0}
// The same clock positions the CSS artwork, the lake shader and the sound cues.
 const key='skrch.wuling.4f.arrived'
 const replay=document.createElement('button')
 replay.id='reprise'
 q('#brand').append(replay)
 Object.assign(entry,{round:0,park:false,landed:false,live:false})
 let seen=false
 try{seen=localStorage.getItem(key)==='1'}catch{}
 function label(){
   const can=entry.live&&!idle()
   replay.disabled=!can
   replay.setAttribute('aria-label',entry.landed?'重播开场':'跳过开场')
 }
 entry.landing=()=>{
   if(entry.landed)return
   entry.landed=true
   if(!seen){seen=true;try{localStorage.setItem(key,'1')}catch{}}
   label()
 }
 const ease='cubic-bezier(.2,.74,.22,1)'
 function play(el,keys,delay,duration,easing=ease){
   if(!el)return
   const a=el.animate(keys,{delay,duration,fill:'both',easing})
   a.pause();a.currentTime=0
   animations.push(a)
 }
 function lift(sel,delay,distance=12,duration=620){
   play(q(sel),[{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'translateY(0)'}],delay,duration)
 }
 function start(){
   entry.started=true
   html.classList.remove('arrive');html.classList.add('rolling')
   document.querySelectorAll('.stamp svg').forEach((el,i)=>play(el,[
    {opacity:0,translate:i?'39% 31%':'-39% -31%'},{opacity:1,translate:'0 0'}],705,530))
   for(const [i,k] of ['span','small'].entries())play(q('#brand>'+k),[
    {opacity:0,clipPath:'inset(0 100% 0 0)',translate:'-10px 0'},
    {opacity:1,clipPath:'inset(0 0% 0 0)',translate:'0 0'}],865+i*80,560)
   document.querySelectorAll('.intro h1 path').forEach((el,i)=>{
     play(el,[{opacity:0,transform:'translateY(35px)',clipPath:'inset(0 0 100% 0)',fill:'#178473'},
       {opacity:1,fill:'#137664',offset:.47},
       {opacity:1,transform:'translateY(0px)',clipPath:'inset(0 0 0% 0)',fill:'currentColor'}],755+i*62,820)
   })
   lift('.intro p',1110,14,610)
   play(q('.intro nav'),[{opacity:0,clipPath:'inset(-10px 100% -10px -10px)'},{opacity:1,clipPath:'inset(-10px -10px -10px -10px)'}],1220,715)
   for(let i=1;i<=3;i++)lift('.intro nav button:nth-child('+i+')',1150+i*88,10,490)
   lift('#radio',850,-14,540)
   lift('#switches',985,-10,510)
   document.querySelectorAll('#switches button,#radio .mini button').forEach((el,i)=>play(el,[
     {opacity:0,translate:'0 -5px'},{opacity:1,translate:'0 0'}],955+47*i,395))
   lift('.account',1160,-12)
   play(q('#cta'),[{opacity:0},{opacity:1}],3130,365)
   play(q('#core'),[{opacity:0,transform:'scale(.08) rotate(-34deg)'},{opacity:1,transform:'scale(1.24) rotate(4deg)',offset:.63},{opacity:1,transform:'scale(1) rotate(0deg)'}],3120,573,'cubic-bezier(.25,.42,.23,1)')
   play(q('.orbitArt'),[{opacity:0,transform:'scale(.28) rotate(-100deg)'},{opacity:1,transform:'scale(1) rotate(0deg)'}],3190,715)
   for(const el of document.querySelectorAll('.orbitArt g'))play(el,[{strokeDashoffset:338},{strokeDashoffset:0}],3190,785)
   lift('#explore strong',3390,10,414);lift('#explore small',3480,8,425)
   play(q('#explore .go'),[{opacity:0,translate:'0 -7px'},{opacity:1,translate:'0 0'}],3570,420)
 }
 function finish(skip=true){
   if(entry.done)return
   if(skip)entry.park=true
   entry.done=true;entry.time=8;document.dispatchEvent(new Event('wl-opened'))
   html.classList.remove('arrive','rolling')
   for(const a of animations)a.cancel()
   animations.length=0
 }
 entry.finish=finish
 const idle=()=>st.view!=='home'||st.motion!=='on'||st.stage!=='hidden'||media.matches||document.hidden
 const sync=()=>{
   if(idle())finish()
   label()
 }
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-view','data-motion','data-stage']})
 document.addEventListener('visibilitychange',sync)
 media.addEventListener('change',sync)
 for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,e=>{
   if(entry.done||e.target.closest?.('#radio,#switches,#reprise,#terminal'))return
   if(type==='keydown'&&!['Escape','Enter','Tab',' '].includes(e.key))return
   if(type==='keydown'||e.target.closest?.('button,#terrain'))finish()
 },{capture:true,passive:true})
 window.addEventListener('pagehide',finish)
 sync()
 setTimeout(()=>{if(!entry.started&&!entry.round)finish()},4400)
 document.dispatchEvent(new Event('wl-entry-ready'))
 let begin=0,curtain=null
 replay.onclick=()=>{
   if(idle()||!entry.live)return
   if(!entry.landed){entry.park=true;finish();return}
   if(curtain)return
   curtain=root.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards',easing:'ease-in-out'})
   curtain.onfinish=()=>{
     curtain.cancel();curtain=null
     if(idle()||!entry.live)return
     entry.round++
     root.animate([{opacity:0},{opacity:0,offset:.22},{opacity:1}],{duration:430,easing:ease})
     Object.assign(entry,{started:false,landed:false,done:false,park:false,time:0})
     window.wlBoat?.hide()
     window.dispatchEvent(new Event('wl-restart'))
     label()
   }
 }
 entry.enable=v=>{entry.live=v;label()}
 entry.advance=now=>{
   if(entry.done)return
   if(!entry.started){
     if(seen&&!entry.round){
       finish()
       root.animate([{opacity:.25},{opacity:1}],{duration:480,easing:ease})
       return
     }
     begin=now;start()
   }
   const t=(now-begin)*.001
   // Keep the authored shape and phase offsets of the two opposing arcs.
   entry.time=t<1.56?t*1.45/1.56:1.45+(t-1.56)*1.42/1.54
   for(const a of animations)a.currentTime=t*1000
   if(t>=4)finish(false)
 }

 let tx=0,ty=0,ax=0,ay=0,dx=0,dy=0
 document.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||idle()||!wlPrefs.parallax||q('#terminal').open)return
   tx=2*e.clientX/innerWidth-1;ty=2*e.clientY/innerHeight-1
   const r=q('#explore').getBoundingClientRect()
   const x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5
   const f=1-smooth(Math.hypot(x,y)/.98)
   dx=f*x*27;dy=f*y*20
 },{passive:true})
 function center(){tx=ty=dx=dy=0}
 document.documentElement.addEventListener('pointerleave',center)
 window.addEventListener('blur',center)
 entry.clear=()=>{
   center();ax=ay=0
   Object.assign(entry,{x:0,y:0,z:1,dx:0,dy:0})
   for(const el of [q('#terrain'),q('[data-wl-lake]'),q('.valley')])if(el)el.style.transform=''
   q('#cta').style.margin='';q('#core').style.cssText=''
 }
 entry.camera=(dt,t,w,h)=>{
   const {time}=entry
   // A critically damped camera shares its transform with the interaction plane.
   const k=1-Math.exp(-Math.min(dt,66)/(tx||ty?105:169))
   const idleX=.082*Math.sin(.61*t),idleY=.093*Math.sin(.78*t)
   const gain=idle()||!wlPrefs.parallax||q('#terminal').open?0:1
   ax+=((tx+idleX)*gain-ax)*k;ay+=((ty+idleY)*gain-ay)*k
   entry.dx+=(ax-entry.dx)*k;entry.dy+=(ay-entry.dy)*k
   const z=1.032+.024*(1-smooth(time/2.38))
   const x=-entry.dx*w*22/1920,y=-entry.dy*h*10/1080
   Object.assign(entry,{x,y,z})
   const tf='translate('+x+'px,'+y+'px) scale('+z+')'
   q('#terrain').style.transform=q('[data-wl-lake]').style.transform=q('.valley').style.transform=tf
   const gate=q('#cta')
   gate.style.marginLeft=(x+(z-1)*w*(1254/1920-.5))+'px'
   gate.style.marginTop=(y+(z-1)*h*(600/1080-.5))+'px'
   const icon=q('#core').style
   for(const [key,value] of [['--mx',dx],['--my',dy]]){
     let a=parseFloat(icon.getPropertyValue(key))||0
     icon.setProperty(key,(a+(value*gain-a)*k).toFixed(2)+'px')
   }
 }
})()

/* 09G-4 · camera plates / shore-locked water / seven optical guides. */
;(() => {
  'use strict';
  const home = document.getElementById('home');
  const root = home?.closest('main');
  const image = home?.querySelector(':scope > img:first-of-type');
  if (!root || !image || home.querySelector('[data-wl-lake]')) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const intro=window.wlEntry;
  const plates=["assets/world/plane0.webp", "assets/world/plane1.webp", "assets/world/plane2.webp", "assets/world/plane3.webp", "assets/world/plane4.webp", "assets/world/plane5.webp"].map(src=>{const im=new Image();im.src=wlTexture(src);return im})
  const layer = document.createElement('canvas');
  layer.dataset.wlLake = '';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  image.after(layer);
  const survey=new Image();
  survey.src=wlTexture('assets/world/survey.webp');

  // Feather once at load. Red = open water, green = sluices, blue = needles.
  function shore() {
    const field = document.createElement('canvas');
    field.width = 2560; field.height = 1440;
    const c = field.getContext('2d', {alpha:false});
    c.scale(4/3,4/3);
    c.fillStyle = '#000';
    c.fillRect(0,0,1920,1080);
    // R is the visible water pass from the 09C camera, excluding piers and rocks.
    c.filter='blur(2.5px)';
    c.drawImage(survey,0,0,1920,1080);
    c.filter='none';
    c.globalCompositeOperation='multiply';
    c.fillStyle='#f00';c.fillRect(0,0,1920,1080);
    c.globalCompositeOperation='source-over';
    c.filter = 'blur(1.25px)';
    c.fillStyle = '#0f0';
    for (const path of [
      'M306 737 Q366 740 407 809 L375 833Z',
      'M423 719 Q461 734 489 788 L473 803Z',
      'M514 706 Q546 715 581 761 L560 775Z',
      'M594 701 Q605 704 633 749 L627 752Z',
      'M657 693 Q673 697 696 732 L686 740Z'
    ]) c.fill(new Path2D(path));
    for (const [x,y,w,h] of [[407,824,64,20],[500,795,43,17],[594,772,44,17],[657,754,35,15],[710,739,26,12]]) {
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#00ff00');g.addColorStop(1,'rgba(0,255,0,0)');
      c.save(); c.translate(x,y);c.scale(w,h);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    c.filter='blur(4px)';
    c.fillStyle='#00f';
    for (const [x,y,w,h] of [[28,541,38,25],[276,525,49,23],[351,531,28,18],[477,553,36,15],[611,554,24,14],[857,640,26,14],
        [1906,36,16,12],[1867,492,24,18],
        [1716,589,31,20],[1831,654,33,21],[1883,570,31,17],[1862,378,18,19],[1876,685,26,27]]) {
      c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill();
    }
    return field;
  }

  let mx=0,my=0,vx=0,vy=0,aim=1.57,heading=1.57,near=0,phase=0;
  const drops=new Float32Array(6*4);
  const flowBase=new Float32Array(5).fill(-1.62*1.43);
  let slot=0, dam=-10, wind=-10, pulse=-10, origin=0;
  const bounded=v=>Math.max(-1,Math.min(1,v));
  window.wlLakeHit=(kind,x,y)=>{
    if(!draw || !frame || !active())return;
    switch(kind){
      case 'water':
        if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1920||y<0||y>1080)return;
        drops.set([x,y,elapsed,1],slot*4);
        slot=(slot+1)%6;
        break;
      case 'dam':
        // Preserve the accumulated stream phase on retrigger.
        for(let i=0;i<5;i++)flowBase[i]+=1.62*Math.max(0,Math.min(1.43,elapsed-dam-.157*i));
        dam=elapsed;break;
      case 'wind': wind=elapsed;break;
      case 'pulse':
        pulse=elapsed;
        origin=Number.isFinite(x)&&Number.isFinite(y)?Math.atan2(713-y,x-1254):Math.PI/2;
        break;
    }
  };
  root.addEventListener('pointermove',e=>{
    if(!draw || !frame || e.pointerType==='touch')return;
    const r=layer.getBoundingClientRect();
    mx=bounded((e.clientX-r.left)*2/r.width-1);
    my=bounded((e.clientY-r.top)*2/r.height-1);
    heading=Math.atan2(Math.max(22,713-540*(my+1)),960*(mx+1)-1254);
  },{passive:true});
  root.addEventListener('pointerleave',()=>{mx=my=0;heading=Math.PI/2;});
  // 09C stream.py sweep, converting the 09C camera to artwork pixels.
  // The rounded sections are enlarged for subpixel readability at 1080p.
  function guides() {
    const a=[],ix=[], n=8, steps=320;
    for(let j=0;j<7;j++)for(let i=0;i<=steps;i++){
      const angle=7+166*i/steps, u=angle*Math.PI/180, cs=Math.cos(u), sn=Math.sin(u);
      const r=8.491+.059*j+.042*Math.sin(angle*.143+j*.52)+.023*Math.sin(angle*.337-1.8*j);
      const w=(.009+.015*(.5+.5*Math.sin(angle*.29-j))**4)*(j%2 ? .66 : 1);
      const base=a.length/8;
      for(let h=0;h<n;h++){
        const phi=2*Math.PI*h/n, radial=Math.cos(phi), front=Math.sin(phi);
        const R=r+(.011+.56*w)*radial, z=.209+.011*j+.024*front;
        a.push(R*cs,R*sn,z,cs*radial,sn*radial,front,u,j);
        if(i){
          const p=base+h,q=base+(h+1)%n;
          ix.push(p-n,q-n,p,p,q-n,q);
        }
      }
    }
    return [a,ix];
  }
  const worldVS=`
    attribute vec2 pos;
    varying vec2 p;
    void main(){
      p=(pos*vec2(.5,-.5)+.5)*vec2(1920.,1080.);
      gl_Position=vec4(pos,.9,1.);
    }`;
  const guideVS=`
    attribute vec3 xyz, normal;
    attribute vec2 path;
    varying vec3 n;
    varying vec2 track;
    void main(){
      float f=58.-xyz.z;
      vec2 q=vec2(1254.,713.)+xyz.xy*vec2(1.,-1.)*2078./f;
      gl_Position=vec4(q/vec2(960.,-540.)+vec2(-1.,1.),.5-xyz.z*3.,1.)*f;
      n=normal;track=path;
    }`;
  // Both surfaces use the same phase and arc coordinate. A pulse crosses the
  // upper guide and then its inverted reflection in one complete revolution.
  const optics=`
    uniform float intro;
    uniform vec2 look;
    float span(float age){
      float u=clamp((age-1.45)/1.41,0.,1.);
      return u*.62+.38*u*u*(3.-2.*u);
    }
    uniform vec4 state; // hover, pointer angle, integrated phase, pulse age
    uniform vec3 eventTime; // dam age, wind age, pulse angle
    float packet(float a){
      float age=state.w;
      float delta=a-eventTime.z+6.283185*age/1.38;
      return smoothstep(0.,.08,age)*(1.-smoothstep(1.28,1.47,age))*
        exp(10.*(cos(delta)-1.));
    }
    float current(float a,float j){
      float dir=mod(j,2.)<.5?1.:-1.;
      float flow=.5+.5*cos(5.2*a+dir*state.z+.71*j);
      return flow*flow*flow;
    }
    float beacon(float a){
      float s=(a-state.y)*3.9;
      return state.x*(.22+.78*exp(-s*s));
    }
    float breath(){return .5+.5*sin(t*1.65);}
  `;
  const guideFS=`
    precision highp float;
    uniform vec2 eye;
    uniform float t;
    varying vec3 n;
    varying vec2 track;
    ${optics}
    void main(){
      float u=track.x,j=track.y;
      vec3 N=normalize(n);
      float edge=smoothstep(.132,.235,min(u,3.141593-u));
      edge*=smoothstep(-.065,.016,span(intro-.014*j)-min(u,3.141593-u)*.63662);
      float beam=packet(u-.019*j), chase=beacon(u);
      float wave=current(u,j);
      vec3 H=normalize(vec3(-.39+eye.x*.29,.55-eye.y*.35,1.));
      float shine=pow(max(dot(N,H),0.),9.);
      float strength=.12+.16*breath()+.70*wave+.54*chase+.94*beam;
      vec3 color=mix(vec3(.004,.36,.26),vec3(.32,1.,.73),min(strength,1.));
      color+=vec3(.26,.22,.20)*shine+vec3(.53,.18,.27)*(beam+.52*wave+.58*chase);
      gl_FragColor=vec4(color,edge*min(.97,.44+.47*strength)*smoothstep(-.12,.5,N.z));
    }`;
  const fragment = `
    precision highp float;
    varying vec2 p;
    uniform vec2 eye;
    uniform float passage,washLeft;
    uniform sampler2D art, mask, towerTex, bare, city, ridges, banks, arc;
    uniform float t;
    ${optics}
    uniform vec4 drops[6];
    uniform vec4 flowBase;
    uniform float flowEnd;
    const vec2 size = vec2(1920.,1080.);
    float hash(vec2 k) {
      vec3 u=fract(k.xyx*vec3(.1031,.1030,.0973));
      u+=dot(u,u.yzx+33.33);
      return fract((u.x+u.y)*u.z);
    }
    float noise(vec2 q) {
      vec2 p0=floor(q), f=fract(q);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(p0),hash(p0+vec2(1.,0.)),f.x),
                 mix(hash(p0+vec2(0.,1.)),hash(p0+vec2(1.)),f.x),f.y);
    }

    // Elliptical waves: a refracting leading crest and a damped train behind.
    vec3 wavefront(vec2 center,float age,float speed){
      if(age<=0.||age>2.55)return vec3(0.);
      vec2 d=p-center;
      d.y*=mix(3.7,1.77,smoothstep(700.,1080.,center.y));
      float r=length(d), s=r-age*speed;
      if(s>20.||s< -92.)return vec3(0.);
      s+=1.7*sin(.039*p.x+.135*p.y-2.2*t)+.94*sin(.08*p.x-.37*p.y+t);
      float env=smoothstep(0.,.074,age)*(1.-smoothstep(1.1,2.55,age))*
        (1.-smoothstep(2.,18.,s))*smoothstep(-90.,-65.,s)*exp(-abs(s)*.038)/(1.+age*.48);
      float h=sin(s*.257+.22)*env;
      return vec3(d/max(1.,r)*h,h+.55*env*cos(.26*s));
    }
    float gate(float index){
      float age=eventTime.x-.157*index;
      return smoothstep(0.,.15,age)*(1.-smoothstep(.93,1.43,age));
    }
    void main(){
      vec2 uv0=p/size;
      vec3 m=texture2D(mask,uv0).rgb;

      vec2 shift=vec2(0.);
      vec3 glow=vec3(0.);
      float phaseWind=.0064*p.x-.0031*p.y-1.11*t+.66*sin(p.y*.017+.39*t);
      float windFront=(eventTime.y-.32)*1090.-p.x+145.+.14*(p.y-670.);
      float gustHit=smoothstep(-280.,65.,windFront)*(1.-smoothstep(215.,915.,windFront));
      float gust=smoothstep(-.37,.91,sin(phaseWind))+.96*gustHit;
      if(m.r>.003){
        float depth=clamp((p.y-680.)/400.,0.,1.);
        float x=p.x, y=510.*log(1.+depth*2.25);
        float swell=sin(.009*x+.049*y-1.42*t)+.47*sin(.024*x-.083*y+1.83*t);
        float a=sin(.193*y+.018*x+1.22*swell-2.08*t);
        float b=sin(.344*y-.033*x+.92*swell+2.7*t);
        float c=sin(.618*y+.043*x+a-3.28*t);
        float slope=.52*a+.32*b+.16*c;
        float radius=length(p-vec2(1254.,713.));
        float ring=1.-smoothstep(12.,44.,abs(radius-311.));
        float coast=smoothstep(.52,.99,m.r);
        float water=coast*smoothstep(.06,.33,depth);
        float weight=water*(.46+1.16*gust)*(1.-.61*ring);
        shift=vec2(3.31*slope+.91*swell,1.23*slope+.54*swell)*(.6+depth)*weight;
        float viewLight=dot(eye,vec2(.26,-.27));
        glow+=vec3(.029,.036,.033)*(slope*(1.+viewLight)-.26)*weight;
        glow+=vec3(-.027,.006,.009)*gust*water;
        vec3 rip=vec3(0.);
        for(int i=0;i<6;i++){
          vec4 hit=drops[i];
          if(hit.w>.5)rip+=wavefront(hit.xy,t-hit.z,121.);
        }
        if(eventTime.x<3.5 && p.x<1140.){
          float age=eventTime.x-.20;
          rip+=.65*(wavefront(vec2(412.,839.),age,160.)+
            wavefront(vec2(509.,808.),age-.157,160.)+
            wavefront(vec2(597.,787.),age-.314,160.)+
            wavefront(vec2(661.,768.),age-.471,160.)+
            wavefront(vec2(712.,752.),age-.628,160.));
        }
        shift+=vec2(5.,3.8)*rip.xy*coast*(1.-.51*ring);
        glow+=(vec3(.107,.146,.122)*rip.z+vec3(.064,.051,.046)*abs(rip.z))*coast;
        // A physical water coordinate shared with the two pump trails. Deflect the
// existing reflection (including its optical filaments), never the banks.
if(passage>4. && passage<74. && washLeft>.001 && p.y>676.){
 float D=7526.4/(p.y-584.4);
 vec2 arm=vec2((p.x-1253.76)*D/2090.66667-6.96,D-35.15);
 float along=32.85+12.*atan(max(.0001,-arm.y),max(.0001,-arm.x));
 float side=12.-length(arm);
 if(arm.y>=0.){along=32.85-arm.y;side=arm.x+12.-.40*sin(.325*(along-10.))*smoothstep(7.,13.,along)*(1.-smoothstep(25.85,32.85,along));}
 else if(arm.x>=0.){along=51.69956+arm.x;side=arm.y+12.;}
 float behind=passage-along;
 float trail=abs(side)-.37-.31*max(0.,behind+1.54);
 float rippled=washLeft*smoothstep(-1.9,1.,behind)*(1.-smoothstep(9.,24.,behind))*smoothstep(4.,8.,along);
 float r=(.78*exp(-abs(trail)*1.34)+.47*exp(-abs(side)*.81))*rippled*coast;
 vec2 wobble=vec2(sin(trail*17.+2.4*a),sin(side*23.+b*2.1));
 shift+=vec2(11.,5.2)*r*(wobble+vec2(.52*b,.38*slope));
 glow+=vec3(.063,.091,.079)*wobble.y*r;
}

        shift*=smoothstep(.55,.98,texture2D(mask,(p+shift)/size).r);
        vec2 v=p+shift-vec2(1254.,713.);
        float r=length(v)-311.;
        if(abs(r)<23. && span(intro-.094)>atan(max(0.,v.y),abs(v.x))*.63661){
          float angle=atan(v.y,v.x);
          float peak=mix(current(angle,0.),current(angle,1.),smoothstep(-6.,6.,r));
          float beam=packet(-angle);
          float shine=.018+.04*breath()+.091*peak+.15*beacon(angle)+.32*beam;
          float band=1.-smoothstep(2.,19.,abs(r));
          glow+=vec3(.26,1.,.65)*band*shine*coast*smoothstep(722.,772.,p.y)*(.86+.24*slope);
        }
      }
      if(m.g>.003){
        float drop=p.y+0.25*p.x;
        float u=p.x-p.y*.73+1.6*sin(drop*.036);
        // Assign both the chute and its spray to the same gate.
        float index=step(-148.,u)+step(-48.,u)+step(46.,u)+step(122.,u);
        float boost=gate(index);
        float age=max(0.,eventTime.x-.157*index);
        float base=index<.5?flowBase.x:index<1.5?flowBase.y:index<2.5?flowBase.z:index<3.5?flowBase.w:flowEnd;
        float time=t+base+1.62*min(age,1.43);
        float flow=noise(vec2(u*.24,(drop-51.*time)*.072));
        float thread=noise(vec2(u*.92+flow*.49,(drop-67.*time)*.12));
        float foam=noise(vec2(p.x*.54-time*3.,p.y*.49+time*5.));
        float hit=smoothstep(907.-15.*boost,922.,drop);
        float streak=flow*.55+thread*.45;
        shift=m.g*(vec2(.81,1.18)*(2.*streak-1.)+vec2(.74,-1.3)*(foam-.5)*hit)*(1.+boost);
        glow+=vec3((streak-.45)*.19+.135*smoothstep(.56,.89,streak)+hit*(foam-.46)*.32)*m.g;
        glow+=vec3(.89,1.,.98)*boost*m.g*(.037+.168*streak+.062*hit*foam);
      }
      if(m.b>.003){
        float bend=sin(1.78*t+p.y*.086-.004*p.x)+.4*sin(p.x*.123+2.7*t);
        shift+=m.b*vec2((.47+gust)*bend-1.6*gust,.46*cos(.047*p.x+t*1.5)-.42*gust);
      }
      vec2 uv=(p+shift)/size;
      vec3 full=texture2D(art,uv).rgb;
      vec3 rgb=full;
      if(m.r>.02 && rgb.r>.66){
        vec2 dv=vec2(0.,.0038);
        vec3 mean=.5*(texture2D(art,uv+dv).rgb+texture2D(art,uv-dv).rgb);
        rgb=mix(rgb,min(rgb,mean+.048),m.r*.76*smoothstep(.66,.78,rgb.r));
      }
      // Cover disocclusions with the original camera's clean sky and city.
      vec2 rel=look*vec2(1.,.48);
      // The same camera vector applies to every stone, the dragon and the roof holdouts.
      vec2 cityUV=uv-rel*11./size;
      vec2 tc=(cityUV*size-vec2(612.,320.))/vec2(240.,280.);
      // Join back to the fixed lower plate in the rock bed, beyond both ends of the wall.
      float towerZone=smoothstep(205.,343.,p.x)*(1.-smoothstep(945.,994.,p.x))*(1.-smoothstep(558.,591.,p.y));
      vec3 mountain=texture2D(ridges,uv-rel*16./size).rgb;
      vec3 town=texture2D(city,cityUV).rgb;
      // Transparent edges are premultiplied before interpolation. Haze follows world height.
      vec4 tower=texture2D(towerTex,tc);
      float haze=.31+.23*smoothstep(.17,.79,tc.y);
      town=town*(1.-tower.a)+mix(tower.rgb,vec3(.89,.92,.94)*tower.a,haze);
      vec3 ID=texture2D(banks,uv).rgb;
      float front=ID.r;
      float safe=(1.-smoothstep(500.,548.,p.y))*(1.-smoothstep(932.,1094.,p.x));
      safe=max(safe,towerZone);
      vec3 sky=mix(vec3(.88,.916,.964),mountain,smoothstep(.025,.87,intro));
      float veil=smoothstep(.24,.99,intro-0.10*noise(.004*p));
      // The city plate contains its own atmospheric edge. Blend below the
      // skyline before exposed rock undersides in the isolated pass.
      float cityEdge=safe*veil*max(tower.a,smoothstep(.009,.044,length(town-mountain)));
      vec3 skyline=mix(sky,town,cityEdge);
      vec3 base=texture2D(bare,uv).rgb;
      float nearWeight=max(front,smoothstep(465.,558.,p.y)*(1.-smoothstep(982.,1125.,p.x)));
      nearWeight=max(nearWeight,smoothstep(531.,621.,p.y));
      nearWeight=max(nearWeight,ID.g*(1.-safe));
      nearWeight=mix(nearWeight,front,towerZone);
      float cover=smoothstep(.43,1.32,intro-.13*noise(p*.008)-.19*m.r);
      vec3 land=mix(skyline,base,nearWeight*cover);
      vec4 shell=texture2D(arc,uv);
      if(intro>=3.26){
        float wet=smoothstep(689.,712.,p.y)*m.r;
        vec3 back=mix(land,rgb,wet);
        gl_FragColor=vec4(mix(back,full,max(front*(1.-wet),shell.a))+glow,1.);
        return;
      }
      vec2 delta=p+shift-vec2(1254.,713.);
      float radius=length(delta);
      float alpha=atan(abs(delta.y),max(.001,abs(delta.x)))*.63661977;
      float sector=floor(alpha*31.)/31.;
      float channel=smoothstep(323.,353.,radius);
      float crystals=1.-smoothstep(273.,300.,radius);
      float drawn=span(intro-.087-.066*channel-.14*crystals);
      float formed=smoothstep(-.036,.025,drawn-mix(alpha,sector,.58*channel));
      formed*=smoothstep(1.49,1.65,intro);
      formed=mix(formed,1.,smoothstep(2.97,3.11,intro));
      land=mix(land,shell.rgb,shell.a*formed);
      float reflected=smoothstep(-.056,.019,span(intro-.118)-alpha);
      reflected*=smoothstep(1.55,1.76,intro);
      reflected=mix(reflected,1.,smoothstep(2.97,3.16,intro));
      // Sample the accurate Cycles reflection only where the visible water lies.
      float wet=smoothstep(689.,712.,p.y)*m.r;
      land=mix(land,rgb,wet*reflected);
      land=mix(land,full,smoothstep(2.8,3.25,intro)*max(front*(1.-wet),shell.a));
      if(intro>1.38 && intro<3.18 && radius>235. && radius<403.){
        float below=step(0.,delta.y);
        float trail=span(intro-below*.103)-alpha;
        float head=exp(-pow(abs(trail)*24.,2.));
        float heat=smoothstep(1.42,1.66,intro)*(1.-smoothstep(2.82,3.17,intro));
        float pipe=abs(radius-(313.+channel*22.));
        float fire=(.70*exp(-pipe*.08)+.27*exp(-abs(radius-345.)*.175))*head;
        float light=fire+.16*exp(-abs(trail)*9.)*exp(-abs(radius-324.)*.055);
        glow+=heat*light*vec3(.24,1.,.76)*mix(1.,.57*m.r,below);
      }
      gl_FragColor=vec4(land+glow*cover,1.);
    }`;

  function* init() {
    const gl=layer.getContext('webgl',{alpha:false,antialias:false,depth:true,
      powerPreference:'low-power'});
    if (!gl) throw Error('WebGL unavailable');
    let passage=0,wash=0;
    window.addEventListener('wl-restart',()=>{
      passage=wash=near=0;drops.fill(0);dam=wind=pulse=-10
      flowBase.fill(-1.62*1.43)
      window.wlAudio?.scene(-1,0,0,true)
    })
    function geometry(vs,fs,[v,ix],attrs){
      const prog=gl.createProgram();
      for(const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const sh=gl.createShader(type);
        gl.shaderSource(sh,text); gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
        gl.attachShader(prog,sh);gl.deleteShader(sh);
      }
      gl.linkProgram(prog);
      if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const time=gl.getUniformLocation(prog,'t'), eye=gl.getUniformLocation(prog,'eye');
      const state=gl.getUniformLocation(prog,'state'), evt=gl.getUniformLocation(prog,'eventTime');
      const startTime=gl.getUniformLocation(prog,'flowBase'),endTime=gl.getUniformLocation(prog,'flowEnd');
      const waves=gl.getUniformLocation(prog,'drops[0]');
      const points=gl.createBuffer(), indices=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,points);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
      let stride=0;
      const layout=attrs.map(([name,count])=>{
        const offset=stride; stride+=4*count;
        return [gl.getAttribLocation(prog,name),count,offset];
      });
      const wakeLeft=gl.getUniformLocation(prog,'washLeft'),voyage=gl.getUniformLocation(prog,'passage'),stageTime=gl.getUniformLocation(prog,'intro'),look=gl.getUniformLocation(prog,'look');
      ['art','mask','towerTex','bare','city','ridges','banks','arc'].forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(prog,name),i));
      return t=>{
        gl.useProgram(prog);
        gl.uniform1f(time,t);
        gl.uniform1f(stageTime,intro.time);if(voyage){gl.uniform1f(voyage,passage);gl.uniform1f(wakeLeft,wash)}
        gl.uniform2f(look,intro.dx,intro.dy);
        gl.uniform2f(eye,vx,vy*.68);
        gl.uniform4f(state,near,aim,phase,t-pulse);
        gl.uniform3f(evt,t-dam,t-wind,origin);
        if(waves!==null){
          gl.uniform4fv(waves,drops);
          gl.uniform4f(startTime,flowBase[0],flowBase[1],flowBase[2],flowBase[3]);
          gl.uniform1f(endTime,flowBase[4]);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,points);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        for(const [loc,count,offset] of layout){
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc,count,gl.FLOAT,false,stride,offset);
        }
        gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
        for(const [loc] of layout)gl.disableVertexAttribArray(loc);
      };
    }
// 09G-X. Rendering uses the 01 camera (39.2 mm, shifted sensor), water Z=0.
    function patrol(){
      const arcTexture=gl.getParameter(gl.TEXTURE_BINDING_2D);
      const raw=atob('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xJAACU+6EwpcIcSQAAliuggKzB/bhgAJd7oCCswf24YACXe6AgpcIduGAAliuggKXCHbhgAJd7oCCswf9IIACYy6AArMH/SCAAmMugAKXCH0ggAJd7oCClwh9IIACYy6AArMHwyCAAmhugIKzB8MggAJoboCClwhDIIACYy6AApcIQyCAAmhugIKzB8lhgAJtroICswfJYYACba6CApcISWGAAmhugIKXCElhgAJtroICswfPJAACcm6EwrMHzyQAAnJuhMKXCE8kAAJtroIClwhPJAACcm6EwrMH1GeAAnauiAKzB9RngAJ2rogClwhUZ4ACcm6EwpcIVGeAAnauiAKzB9irwAJ57oxCswfYq8ACee6MQpcIWKvAAnauiAKXCFirwAJ57oxCswfcMQACfK6RArMH3DEAAnyukQKXCFwxAAJ57oxClwhcMQACfK6RArMH3rbAAn4ulkKzB962wAJ+LpZClwhetsACfK6RApcIXrbAAn4ulkKzB9+9AAJ+rpuCswffvQACfq6bgpcIX70AAn4ulkKXCF+9AAJ+rpuCswffgwACfi6gwrMH34MAAn4uoMKXCF+DAAJ+rpuClwhfgwACfi6gwrMH3olAAnyupgKzB96JQAJ8rqYClwheiUACfi6gwpcIXolAAnyupgKzB9wPAAJ57qrCswfcDwACee6qwpcIXA8AAnyupgKXCFwPAAJ57qrCswfYlEACdq6vArMH2JRAAnaurwKXCFiUQAJ57qrClwhYlEACdq6vArMH1FiAAnJuskKzB9RYgAJybrJClwhUWIACdq6vApcIVFiAAnJuskKzB88cAAJtrrUCswfPHAACba61ApcITxwAAnJuskKXCE8cAAJtrrUCswfJXoACaG62grMHyV6AAmhutoKXCElegAJtrrUClwhJXoACaG62grMHwx+AAmMutwKzB8MfgAJjLrcClwhDH4ACaG62gpcIQx+AAmMutwKzB/0fgAJd7raCswf9H4ACXe62gpcIfR+AAmMutwKXCH0fgAJd7raCswf23oACWK61ArMH9t6AAliutQKXCHbegAJd7raClwh23oACWK61ArMH8RwAAlPuskKzB/EcAAJT7rJClwhxHAACWK61ApcIcRwAAlPuskKzB+vYgAJPrq8Cswfr2IACT66vApcIa9iAAlPuskKXCGvYgAJPrq8Cswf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AIPnAYivdv0mBwCD5wHqrHb9JgcAg+cB6qyB/fAGAIPnAbuuiQMFBQAAgQG7rm8JBQUAAIEBja9vCQUFAACBAY2viQMFBQAAgQG7rokDcwUAAH8Bja+JA3MFAAB/AY2vbwlzBQAAfwG7rm8JcwUAAH8Bu66JAwUFAIEAAY2viQMFBQCBAAGNr4kDcwUAgQABu66JA3MFAIEAAY2viQMFBX8AAAGNr28JBQV/AAABja9vCXMFfwAAAY2viQNzBX8AAAGNr28JBQUAfwABu65vCQUFAH8AAbuubwlzBQB/AAGNr28JcwUAfwABu65vCQUFgQAAAbuuiQMFBYEAAAG7rokDcwWBAAABu65vCXMFgQAAAbuuiQNtBgAAgQG7rm8JbQYAAIEBja9vCW0GAACBAY2viQNtBgAAgQG7rokD2wYAAH8Bja+JA9sGAAB/AY2vbwnbBgAAfwG7rm8J2wYAAH8Bu66JA20GAIEAAY2viQNtBgCBAAGNr4kD2wYAgQABu66JA9sGAIEAAY2viQNtBn8AAAGNr28JbQZ/AAABja9vCdsGfwAAAY2viQPbBn8AAAGNr28JbQYAfwABu65vCW0GAH8AAbuubwnbBgB/AAGNr28J2wYAfwABu65vCW0GgQAAAbuuiQNtBoEAAAG7rokD2waBAAABu65vCdsGgQAAAbuuiQPVBwAAgQG7rm8J1QcAAIEBja9vCdUHAACBAY2viQPVBwAAgQG7rokDQwgAAH8Bja+JA0MIAAB/AY2vbwlDCAAAfwG7rm8JQwgAAH8Bu66JA9UHAIEAAY2viQPVBwCBAAGNr4kDQwgAgQABu66JA0MIAIEAAY2viQPVB38AAAGNr28J1Qd/AAABja9vCUMIfwAAAY2viQNDCH8AAAGNr28J1QcAfwABu65vCdUHAH8AAbuubwlDCAB/AAGNr28JQwgAfwABu65vCdUHgQAAAbuuiQPVB4EAAAG7rokDQwiBAAABu65vCUMIgQAAASCzlAzACAAAgQMgs/wSwAgAAIEDsLT8EsAIAACBA7C0lAzACAAAgQMgs5QMzAsAAH8DsLSUDMwLAAB/A7C0/BLMCwAAfwMgs/wSzAsAAH8DILOUDMAIAIEAA7C0lAzACACBAAOwtJQMzAsAgQADILOUDMwLAIEAA7C0lAzACH8AAAOwtPwSwAh/AAADsLT8EswLfwAAA7C0lAzMC38AAAOwtPwSwAgAfwADILP8EsAIAH8AAyCz/BLMCwB/AAOwtPwSzAsAfwADILP8EsAIgQAAAyCzlAzACIEAAAMgs5QMzAuBAAADILP8EswLgQAAA8ayXA0PCgAAgQnGsjQSDwoAAIEJPrM0Eg8KAACBCT6zXA0PCgAAgQnGslwNHQsAAH8JPrNcDR0LAAB/CT6zNBIdCwAAfwnGsjQSHQsAAH8JxrJcDQ8KAIEACT6zXA0PCgCBAAk+s1wNHQsAgQAJxrJcDR0LAIEACT6zXA0PCn8AAAk+szQSDwp/AAAJPrM0Eh0LfwAACT6zXA0dC38AAAk+szQSDwoAfwAJxrI0Eg8KAH8ACcayNBIdCwB/AAk+szQSHQsAfwAJxrI0Eg8KgQAACcayXA0PCoEAAAnGslwNHQuBAAAJxrI0Eh0LgQAACYivfQFcB38AAAGIr3IBJgd/AAABiK99AfAGfwAAAYivmwHDBn8AAAGIr8gBpQZ/AAABiK/+AZoGfwAAAYivNAKlBn8AAAGIr2ECwwZ/AAABiK9/AvAGfwAAAYivigImB38AAAGIr38CXAd/AAABiK9hAokHfwAAAYivNAKnB38AAAGIr/4Bsgd/AAABiK/IAacHfwAAAYivmwGJB38AAAHqrH0B8AaBAAAB6qxyASYHgQAAAeqsfQFcB4EAAAHqrJsBiQeBAAAB6qzIAacHgQAAAeqs/gGyB4EAAAHqrDQCpweBAAAB6qxhAokHgQAAAeqsfwJcB4EAAAHqrIoCJgeBAAAB6qx/AvAGgQAAAeqsYQLDBoEAAAHqrDQCpQaBAAAB6qz+AZoGgQAAAeqsyAGlBoEAAAHqrJsBwwaBAAABiK9yASYHAIMZAYivfQFcBwCDGQHqrH0BXAcAgxkB6qxyASYHAIMZAYivfQFcBwCWRwGIr5sBiQcAlkcB6qybAYkHAJZHAeqsfQFcBwCWRwGIr5sBiQcAuWoBiK/IAacHALlqAeqsyAGnBwC5agHqrJsBiQcAuWoBiK/IAacHAOd9AYiv/gGyBwDnfQHqrP4BsgcA530B6qzIAacHAOd9AYiv/gGyBwAZfQGIrzQCpwcAGX0B6qw0AqcHABl9Aeqs/gGyBwAZfQGIrzQCpwcAR2oBiK9hAokHAEdqAeqsYQKJBwBHagHqrDQCpwcAR2oBiK9hAokHAGpHAYivfwJcBwBqRwHqrH8CXAcAakcB6qxhAokHAGpHAYivfwJcBwB9GQGIr4oCJgcAfRkB6qyKAiYHAH0ZAeqsfwJcBwB9GQGIr4oCJgcAfecBiK9/AvAGAH3nAeqsfwLwBgB95wHqrIoCJgcAfecBiK9/AvAGAGq5AYivYQLDBgBquQHqrGECwwYAarkB6qx/AvAGAGq5AYivYQLDBgBHlgGIrzQCpQYAR5YB6qw0AqUGAEeWAeqsYQLDBgBHlgGIrzQCpQYAGYMBiK/+AZoGABmDAeqs/gGaBgAZgwHqrDQCpQYAGYMBiK/+AZoGAOeDAYivyAGlBgDngwHqrMgBpQYA54MB6qz+AZoGAOeDAYivyAGlBgC5lgGIr5sBwwYAuZYB6qybAcMGALmWAeqsyAGlBgC5lgGIr5sBwwYAlrkBiK99AfAGAJa5AeqsfQHwBgCWuQHqrJsBwwYAlrkBiK99AfAGAIPnAYivcgEmBwCD5wHqrHIBJgcAg+cB6qx9AfAGAIPnAWmsiv1cBwCBAAFerIr9JgcAgQABaayK/fAGAIEAAYesiv3DBgCBAAG0rIr9pQYAgQAB6qyK/ZoGAIEAASCtiv2lBgCBAAFNrYr9wwYAgQABa62K/fAGAIEAAXativ0mBwCBAAFrrYr9XAcAgQABTa2K/YkHAIEAASCtiv2nBwCBAAHqrIr9sgcAgQABtKyK/acHAIEAAYesiv2JBwCBAAFprHYC8AYAfwABXqx2AiYHAH8AAWmsdgJcBwB/AAGHrHYCiQcAfwABtKx2AqcHAH8AAeqsdgKyBwB/AAEgrXYCpwcAfwABTa12AokHAH8AAWutdgJcBwB/AAF2rXYCJgcAfwABa612AvAGAH8AAU2tdgLDBgB/AAEgrXYCpQYAfwAB6qx2ApoGAH8AAbSsdgKlBgB/AAGHrHYCwwYAfwABXqyK/SYHgwAZAWmsiv1cB4MAGQFprHYCXAeDABkBXqx2AiYHgwAZAWmsiv1cB5YARwGHrIr9iQeWAEcBh6x2AokHlgBHAWmsdgJcB5YARwGHrIr9iQe5AGoBtKyK/acHuQBqAbSsdgKnB7kAagGHrHYCiQe5AGoBtKyK/acH5wB9Aeqsiv2yB+cAfQHqrHYCsgfnAH0BtKx2AqcH5wB9Aeqsiv2yBxkAfQEgrYr9pwcZAH0BIK12AqcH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AIEAAzoOSuOODwCBAAN2DkrjDA8AgQADRw5K45MPAIEAA30OSuMPDwCBAANVDkrjmA8AgQADFQ5K47oMAIEAA1sOSuM4DQCBAAMJDkrjwgwAgQADVQ5K4zwNAIEAA/0NSuPLDACBAANPDkrjQQ0AgQAD8Q1K49QMAIEAA0kOSuNGDQCBAAPmDUrj3QwAgQADRA5K40wNAIEAA9sNSuPoDACBAAM/DkrjUg0AgQAD0Q1K4/IMAIEAA8cNSuP+DACBAAM6DkrjWQ0AgQADvQ1K4wkNAIEAAzUOSuNfDQCBAAO0DUrjFg0AgQADMA5K42cNAIEAA6sNSuMjDQCBAAMsDkrjbg0AgQADKA5K43YNAIEAA6MNSuMwDQCBAAMkDkrjfw0AgQADnA1K4z4NAIEAAyAOSuOIDQCBAAOUDUrjTQ0AgQADHQ5K45ENAIEAA40NSuNcDQCBAAMaDkrjmg0AgQADGg5K450OAIEAA40NSuPbDgCBAAMdDkrjpg4AgQADlA1K4+oOAIEAAyAOSuOvDgCBAAObDUrj+Q4AgQADJA5K47gOAIEAA6MNSuMGDwCBAAMoDkrjwA4AgQADqw1K4xQPAIEAAywOSuPIDgCBAAOzDUrjIQ8AgQADMA5K49AOAIEAA7wNSuMtDwCBAAM1Dkrj1w4AgQADxg1K4zkPAIEAAzoOSuPeDgCBAAPPDUrjRA8AgQADPw5K4+QOAIEAA9oNSuNODwCBAANEDkrj6g4AgQAD5A1K41gPAIEAA0kOSuPwDgCBAAPwDUrjYg8AgQADTw5K4/UOAIEAA/sNSuNrDwCBAANVDkrj+g4AgQADBw5K43MPAIEAA1sOSuP+DgCBAAMTDkrjew8AgQADtA5K4yANAIEAA60OSuORDACBAAO9DkrjkQwAgQADvA5K4yENAIEAA7wOSuMVDwCBAAO7DkrjpA8AgQADtA5K4xYPAIEAA6sOSuOkDwCBAAPEDkrjIg0AgQADyw5K45IMAIEAA9oOSuOUDACBAAPMDkrjIw0AgQADyw5K4xMPAIEAA9gOSuOhDwCBAAPDDkrjFA8AgQADyg5K46MPAIEAA+gOSuOWDACBAAPTDkrjJQ0AgQAD9g5K45kMAIEAA9MOSuMRDwCBAAP1DkrjnA8AgQAD5w5K458PAIEAAwQPSuOdDACBAAPbDkrjJw0AgQADEQ9K46IMAIEAA+IOSuMqDQCBAAMfD0rjpwwAgQAD6Q5K4y0NAIEAAywPSuOsDACBAAPwDkrjMA0AgQADOA9K47MMAIEAA/YOSuM0DQCBAAPvDkrjBg8AgQAD9Q5K4wIPAIEAAzgPSuOCDwCBAAMrD0rjiQ8AgQAD6A5K4wkPAIEAAx4PSuOODwCBAAPhDkrjDA8AgQADEA9K45MPAIEAA9oOSuMPDwCBAAMDD0rjmA8AgQAD0Q9K42oNAIEAA9cPSuN6DQCBAANBD0rjpA0AgQADRA9K464NAIEAA9wPSuOKDQCBAANGD0rjuQ0AgQAD4A9K45sNAIEAA0gPSuPEDQCBAAPkD0rjrA0AgQADSg9K488NAIEAA+cPSuO9DQCBAANMD0rj2w0AgQAD6g9K488NAIEAA00PSuPnDQCBAAPsD0rj4Q0AgQADTg9K4/QNAIEAA+0PSuP0DQCBAANOD0rjAQ4AgQAD7g9K4wcOAIEAA08PSuMODgCBAAPuD0rjGg4AgQADTw9K4xwOAIEAA+4PSuMuDgCBAANPD0rjKQ4AgQADTg9K4zYOAIEAA+0PSuNBDgCBAANOD0rjQw4AgQAD7A9K41QOAIEAA00PSuNQDgCBAAPqD0rjZw4AgQADTA9K41wOAIEAA+cPSuN5DgCBAANKD0rjZw4AgQAD5A9K44oOAIEAA0gPSuNzDgCBAAPgD0rjmw4AgQADRg9K434OAIEAA9wPSuOsDgCBAANED0rjiA4AgQAD1w9K47wOAIEAA0EPSuOSDgCBAAPRD0rjzA4AgQADRQ9K47oMAIEAA/wOSuM4DQCBAANRD0rjwgwAgQADAw9K4zwNAIEAA10PSuPKDACBAAMJD0rjQQ0AgQADaQ9K49MMAIEAAw4PSuNGDQCBAAN0D0rj3QwAgQADFA9K40wNAIEAA34PSuPnDACBAAMZD0rjUg0AgQADiA9K4/EMAIEAA5IPSuP9DACBAAMeD0rjWQ0AgQADnA9K4wgNAIEAAyMPSuNfDQCBAAOlD0rjFQ0AgQADJw9K42cNAIEAA60PSuMhDQCBAAMsD0rjbg0AgQADtQ9K4y8NAIEAAzAPSuN2DQCBAAM0D0rjfg0AgQADvQ9K4z0NAIEAAzgPSuOHDQCBAAPED0rjSw0AgQADOw9K45ANAIEAA8sPSuNaDQCBAAM+D0rjmg0AgQADPg9K45wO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WqYABTrztPsOKaamAAU687T7SimmpgAF7u4AAEoppqYABe7uAAAOKaamAAXS+wAADikAAIEFzvX8+Q4pAACBBYLx/PkOKQAAgQWG9wAADikAAIEFYPUmAg4pAACBBYb3TAQOKQAAgQXS+wAASikAAH8FhvdMBEopAAB/BWD1JgJKKQAAfwWG9wAASikAAH8FgvH8+UopAAB/Bc71/PlKKQAAfwXS+wAADilapgAF0vsAAEopWqYABc71/PlKKVqmAAXO9fz5DilapgAFzvX8+Q4pAIEABc71/PlKKQCBAAWC8fz5SikAgQAFgvH8+Q4pAIEABYLx/PkOKaZaAAWC8fz5SimmWgAFhvcAAEopploABYb3AAAOKaZaAAWG9wAADimmpgAFhvcAAEoppqYABWD1JgJKKaamAAVg9SYCDimmpgAFYPUmAg4pploABWD1JgJKKaZaAAWG90wESimmWgAFhvdMBA4pploABYb3TAQOKVpaAAWG90wESilaWgAF0vsAAEopWloABdL7AAAOKVpaAAUAAAEAAgAAAAIAAwAEAAUABgAEAAYABwAIAAkACgAIAAoACwAMAA0ADgAMAA4ADwAHAAYAEAAHABAAEQASABMAFAASABQAFQAWABcAGAAWABgAGQAaABsAHAAaABwAHQAeAB8AIAAeACAAIQAiACMAJAAlACYAJwAoACkAKgArACwALQAuAC8AMAAxADIAMwA0ADUANgA3ADgAOQA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMAVABVAFYAVwBYAFkAWgBbAFwAXQBeAF8AYABeAGAAYQBiAGMAZABiAGQAZQBmAGcAaABmAGgAaQBqAGsAbABqAGwAbQBuAG8AcABuAHAAcQByAHMAdAByAHQAdQB2AHcAeAB2AHgAeQB6AHsAfAB6AHwAfQB+AH8AgAB+AIAAgQCCAIMAhACCAIQAhQCGAIcAiACGAIgAiQCKAIsAjACKAIwAjQCOAI8AkACOAJAAkQCSAJMAlACSAJQAlQCWAJcAmACWAJgAmQCaAJsAnACaAJwAnQCeAJ8AoACeAKAAoQCiAKMApACiAKQApQCmAKcAqACmAKgAqQCqAKsArACqAKwArQCuAK8AsACuALAAsQCyALMAtACyALQAtQC2ALcAuAC2ALgAuQC6ALsAvAC6ALwAvQC+AL8AwAC+AMAAwQDCAMMAxADCAMQAxQDGAMcAyADGAMgAyQDKAMsAzADKAMwAzQDOAM8A0ADOANAA0QDSANMA1ADSANQA1QDWANcA2ADWANgA2QDaANsA3ADaANwA3QDeAN8A4ADeAOAA4QDiAOMA5ADiAOQA5QDmAOcA6ADmAOgA6QDqAOsA7ADqAOwA7QDuAO8A8ADuAPAA8QDyAPMA9ADyAPQA9QD2APcA+AD2APgA+QD6APsA/AD6APwA/QD+AP8AAAH+AAABAQECAQMBBAECAQQBBQEGAQcBCAEGAQgBCQEKAQsBDAEKAQwBDQEOAQ8BEAEOARABEQESARMBFAESARQBFQEWARcBGAEWARgBGQEaARsBHAEaARwBHQEeAR8BIAEeASABIQEiASMBJAEiASQBJQEmAScBKAEmASgBKQEqASsBLAEqASwBLQEuAS8BMAEuATABMQEyATMBNAEyATQBNQE2ATcBOAE2ATgBOQE6ATsBPAE6ATwBPQE+AT8BQAE+AUABQQFCAUMBRAFEAUUBRgFGAUcBSAFIAUkBQgFCAUQBRgFGAUgBQgFKAUsBTAFMAU0BTgFMAU4BSgFPAVABUQFRAVIBUwFRAVMBTwFUAVUBVgFUAVYBVwFYAVkBWgFYAVoBWwFcAV0BXgFcAV4BXwFgAWEBYgFiAWMBZAFiAWQBYAFlAWYBZwFnAWgBaQFnAWkBZQFqAWsBbAFqAWwBbQFuAW8BcAFuAXABcQFyAXMBdAF0AXUBdgF0AXYBcgF3AXgBeQF5AXoBewF7AXwBdwF5AXsBdwF9AX4BfwF/AYABgQGBAYIBfQF/AYEBfQGDAYQBhQGFAYYBhwGHAYgBgwGFAYcBgwGJAYoBiwGLAYwBjQGLAY0BiQGOAY8BkAGOAZABkQGSAZMBlAGSAZQBlQGWAZcBmAGWAZgBmQGaAZsBnAGaAZwBnQGeAZ8BoAGeAaABoQGiAaMBpAGiAaQBpQGVAZQBpgGVAaYBpwGoAakBqgGoAaoBqwGsAa0BrgGsAa4BrwGwAbEBsgGwAbIBswG0AbUBtgG0AbYBtwG4AbkBugG4AboBuwG8Ab0BvgG8Ab4BvwHAAcEBwgHAAcIBwwHEAcUBxgHEAcYBxwHIAckBygHIAcoBywHMAc0BzgHMAc4BzwHQAdEB0gHQAdIB0wHUAdUB1gHUAdYB1wHYAdkB2gHYAdoB2wHcAd0B3gHcAd4B3wHgAeEB4gHgAeIB4wHkAeUB5gHkAeYB5wHoAekB6gHoAeoB6wHsAe0B7gHuAe8B8AHwAfEB7AHuAfAB7AHyAfMB9AH0AfUB9gH0AfYB8gH3AfgB+QH3AfkB+gH7AfwB/QH7Af0B/gH/AQACAQIBAgICAwIBAgMC/wEEAgUCBgIEAgYCBwIIAgkCCgIIAgoCCwIMAg0CDgIMAg4CDwIQAhECEgIQAhICEwIUAhUCFgIWAhcCGAIWAhgCFAIZAhoCGwIbAhwCHQIbAh0CGQIeAh8CIAIeAiACIQIiAiMCJAIiAiQCJQImAicCKAImAigCKQIqAisCLAIsAi0CLgIsAi4CKgIvAjACMQIxAjICMwIxAjMCLwI0AjUCNgI0AjYCNwI4AjkCOgI4AjoCOwI8Aj0CPgI8Aj4CPwJAAkECQgJAAkICQwJEAkUCRgJEAkYCRwJIAkkCSgJIAkoCSwJMAk0CTgJPAlACUQJMAk4CTwJSAlMCTAJPAlECUgJPAlICTAJUAlUCVgJUAlYCVwJYAlkCWgJYAloCWwJcAl0CXgJfAmACYQJiAmMCZAJlAmYCZwJoAmkCagJrAmwCbQJuAm8CcAJxAnICcwJ0AnUCdgJ3AngCeQJ6AnsCfAJ6AnwCfQJ+An8CgAJ+AoACgQKCAoMChAKCAoQChQKGAocCiAKGAogCiQKKAosCjAKKAowCjQKOAo8CkAKOApACkQKSApMClAKSApQClQKWApcCmAKWApgCmQKaApsCnAKaApwCnQKeAp8CoAKeAqACoQKiAqMCpAKiAqQCpQKmAqcCqAKmAqgCqQKqAqsCrAKqAqwCrQKuAq8CsAKuArACsQKyArMCtAKyArQCtQK2ArcCuAK2ArgCuQK6ArsCvAK6ArwCvQK+Ar8CwAK+AsACwQLCAsMCxALCAsQCxQLGAscCyALGAsgCyQLKAssCzALKAswCzQLOAs8C0ALOAtAC0QLSAtMC1ALSAtQC1QLWAtcC2ALWAtgC2QLaAtsC3ALaAtwC3QLeAt8C4ALeAuAC4QLiAuMC5ALiAuQC5QLmAucC6ALmAugC6QLqAusC7ALqAuwC7QLuAu8C8ALuAvAC8QLyAvMC9ALyAvQC9QL2AvcC+AL2AvgC+QL6AvsC/AL6AvwC/QL+Av8CAAP+AgADAQMCAwMDBAMCAwQDBQMGAwcDCAMGAwgDCQMKAwsDDAMKAwwDDQMOAw8DEAMOAxADEQMSAxMDFAMSAxQDFQMWAxcDGAMWAxgDGQMaAxsDHAMcAx0DHgMeAx8DGgMcAx4DGgMgAyEDIgMgAyIDIwMkAyUDJgMkAyYDJwMoAykDKgMoAyoDKwMsAy0DLgMsAy4DLwMwAzEDMgMwAzIDMwM0AzUDNgM0AzYDNwM4AzkDOgM4AzoDOwM8Az0DPgM8Az4DPwNAA0EDQgNAA0IDQwNEA0UDRgNEA0YDRwNIA0kDSgNKA0sDTANKA0wDSANNA04DTwNPA1ADUQNPA1EDTQNSA1MDVANUA1UDVgNUA1YDUgNXA1gDWQNZA1oDWwNZA1sDVwNHA0YDXANHA1wDXQNeA18DYANeA2ADYQNiA2MDZANiA2QDZQNmA2cDaANmA2gDaQNqA2sDbANqA2wDbQNuA28DcANuA3ADcQNyA3MDdANyA3QDdQN2A3cDeAN2A3gDeQN6A3sDfAN6A3wDfQN+A38DgAN+A4ADgQOCA4MDhAOCA4QDhQOGA4cDiAOGA4gDiQOKA4sDjAOKA4wDjQOOA48DkAOOA5ADkQOSA5MDlAOSA5QDlQOWA5cDmAOWA5gDmQOaA5sDnAOaA5wDnQOeA58DoAOeA6ADoQOiA6MDpAOiA6QDpQOmA6cDqAOmA6gDqQOqA6sDrAOqA6wDrQOuA68DsAOuA7ADsQOyA7MDtAOyA7QDtQO2A7cDuAO2A7gDuQO6A7sDvAO6A7wDvQO+A78DwAO+A8ADwQPCA8MDxAPCA8QDxQPGA8cDyAPGA8gDyQPKA8sDzAPKA8wDzQPOA88D0APOA9AD0QPSA9MD1APSA9QD1QPWA9cD2APWA9gD2QPaA9sD3APaA9wD3QPeA98D4APgA+ED4gPiA+MD3gPgA+ID3gPkA+UD5gPkA+YD5wPnA+YD6APnA+gD6QPqA+sD7APtA+4D7wPwA/ED8gPzA/QD9QP2A/cD+AP5A/oD+wP8A/0D/gP/AwAEAQQCBAMEBAQFBAYEBwQIBAkECgQLBAwEDQQOBA8EEAQRBBIEEwQUBBUEFgQXBBgEGQQaBBsEHAQaBBwEHQQeBB8EIAQeBCAEIQQiBCMEJAQiBCQEJQQmBCcEKAQmBCgEKQQqBCsELAQqBCwELQQuBC8EMAQuBDAEMQQyBDMENAQyBDQENQQ2BDcEOAQ2BDgEOQQ6BDsEPAQ6BDwEPQQ+BD8EQAQ+BEAEQQRCBEMERARCBEQERQRGBEcESARGBEgESQRKBEsETARKBEwETQROBE8EUAROBFAEUQRSBFMEVARSBFQEVQRWBFcEWARWBFgEWQRaBFsEXARaBFwEXQReBF8EYAReBGAEYQRiBGMEZARiBGQEZQRmBGcEaARmBGgEaQRqBGsEbARqBGwEbQRuBG8EcARuBHAEcQRyBHMEdARyBHQEdQR2BHcEeAR2BHgEeQR6BHsEfAR6BHwEfQR+BH8EgAR+BIAEgQSCBIMEhASCBIQEhQSGBIcEiASGBIgEiQSKBIsEjASKBIwEjQSOBI8EkASOBJAEkQSSBJMElASSBJQElQSWBJcEmASWBJgEmQSaBJsEnASaBJwEnQSeBJ8EoASeBKAEoQSiBKMEpASiBKQEpQSmBKcEqASmBKgEqQSqBKsErASqBKwErQSuBK8EsASuBLAEsQSyBLMEtASyBLQEtQS2BLcEuAS2BLgEuQS6BLsEvAS6BLwEvQS+BL8EwAS+BMAEwQTCBMMExATCBMQExQTGBMcEyATGBMgEyQTKBMsEzATKBMwEzQTOBM8E0ATOBNAE0QTSBNME1ATSBNQE1QTWBNcE2ATWBNgE2QTaBNsE3ATaBNwE3QTeBN8E4ATeBOAE4QTiBOME5ATiBOQE5QTmBOcE6ATmBOgE6QTqBOsE7ATqBOwE7QTuBO8E8ATuBPAE8QTyBPME9ATyBPQE9QT2BPcE+AT2BPgE+QT6BPsE/AT6BPwE/QT+BP8EAAUABQEFAgUCBQMF/gQABQIF/gQEBQUFBgUEBQYFBwUIBQkFCgUIBQoFCwUMBQ0FDgUMBQ4FDwUQBREFEgUQBRIFEwUUBRUFFgUUBRYFFwUYBRkFGgUYBRoFGwUcBR0FHgUcBR4FHwUgBSEFIgUiBSMFJAUiBSQFIAUlBSYFJwUnBSgFKQUpBSoFJQUnBSkFJQUrBSwFLQUtBS4FLwUtBS8FKwUwBTEFMgUwBTIFMwU0BTUFNgU0BTYFNwU4BTkFOgU4BToFOwU8BT0FPgU8BT4FPwVABUEFQgVABUIFQwVEBUUFRgVEBUYFRwU3BTYFSAU3BUgFSQVKBUsFTAVKBUwFTQVOBU8FUAVOBVAFUQVSBVMFVAVSBVQFVQVWBVcFWAVWBVgFWQVaBVsFXAVaBVwFXQVeBV8FYAVeBWAFYQViBWMFZAVkBWUFZgVkBWYFYgVnBWgFaQVnBWkFagVrBWwFbQVtBW4FbwVtBW8FawVwBXEFcgVwBXIFcwV0BXUFdgV0BXYFdwV4BXkFegV4BXoFewV8BX0FfgV+BX8FgAWABYEFfAV+BYAFfAWCBYMFhAWCBYQFhQWGBYcFiAWGBYgFiQWKBYsFjAWKBYwFjQWOBY8FkAWOBZAFkQWSBZMFlAWSBZQFlQWWBZcFmAWWBZgFmQWaBZsFnAWaBZwFnQWeBZ8FoAWeBaAFoQWiBaMFpAWiBaQFpQWmBacFqAWmBagFqQWqBasFrAWqBawFrQWuBa8FsAWuBbAFsQWyBbMFtAWyBbQFtQW2BbcFuAW2BbgFuQW6BbsFvAW6BbwFvQW+Bb8FwAW+BcAFwQXCBcMFxAXEBcUFxgXEBcYFwgXHBcgFyQXJBcoFywXJBcsFxwXMBc0FzgXMBc4FzwXQBdEF0gXSBdMF1AXSBdQF0AXVBdYF1wXXBdgF2QXXBdkF1QXaBdsF3AXcBd0F3gXeBd8F2gXcBd4F2gXgBeEF4gXjBeQF5QXmBecF6AXpBeoF6wXsBe0F7gXvBfAF8QXyBfMF9AX1BfYF9wX4BfkF+gX4BfoF+wX8Bf0F/gX8Bf4F/wUABgEGAgYABgIGAwYEBgUGBgYEBgYGBwYIBgkGCgYIBgoGCwYMBg0GDgYMBg4GDwYQBhEGEgYQBhIGEwYUBhUGFgYUBhYGFwYYBhkGGgYYBhoGGwYcBh0GHgYcBh4GHwYgBiEGIgYgBiIGIwYkBiUGJgYkBiYGJwYoBikGKgYoBioGKwYsBi0GLgYsBi4GLwYwBjEGMgYwBjIGMwY0BjUGNgY0BjYGNwY4BjkGOgY4BjoGOwY8Bj0GPgY8Bj4GPwZABkEGQgZABkIGQwZEBkUGRgZEBkYGRwZIBkkGSgZIBkoGSwZMBk0GTgZMBk4GTwZQBlEGUgZQBlIGUwZUBlUGVgZUBlYGVwZYBlkGWgZYBloGWwZcBl0GXgZcBl4GXwZgBmEGYgZgBmIGYwZkBmUGZgZkBmYGZwZoBmkGagZoBmoGawZsBm0GbgZsBm4GbwZwBnEGcgZwBnIGcwZ0BnUGdgZ0BnYGdwZ4BnkGegZ4BnoGewZ8Bn0GfgZ8Bn4GfwaABoEGggaABoIGgwaEBoUGhgaEBoYGhwaIBokGigaIBooGiwaMBo0GjgaMBo4GjwaQBpEGkgaQBpIGkwaUBpUGlgaUBpYGlwaYBpkGmgaYBpoGmwacBp0GngacBp4GnwagBqEGogagBqIGowakBqUGpgakBqYGpwaoBqkGqgaoBqoGqwasBq0GrgasBq4GrwawBrEGsgawBrIGswa0BrUGtga0BrYGtwa4BrkGuga4BroGuwa8Br0Gvga8Br4GvwbABsEGwgbABsIGwwbEBsUGxgbEBsYGxwbIBskGygbIBsoGywbMBs0GzgbMBs4GzwbQBtEG0gbQBtIG0wbUBtUG1gbUBtYG1wbYBtkG2gbYBtoG2wbNBtwG3QbNBt0GzgbeBt8G4AbeBuAG4QbVBuIG4wbVBuMG1gbkBuUG5gbkBuYG5wboBukG6gboBuoG6wbsBu0G7gbsBu4G7wbwBvEG8gbwBvIG8wb0BvUG9gb0BvYG9wb4BvkG+gb4BvoG+wb8Bv0G/gb8Bv4G/wYABwEHAgcABwIHAwcEBwUHBgcEBwYHBwcIBwkHCgcIBwoHCwcMBw0HDgcMBw4HDwcQBxEHEgcQBxIHEwcUBxUHFgcUBxYHFwcYBxkHGgcYBxoHGwccBx0HHgccBx4HHwcgByEHIgcgByIHIwckByUHJgckByYHJwcoBykHKgcoByoHKwcsBy0HLgcsBy4HLwcwBzEHMgcwBzIHMwc0BzUHNgc0BzYHNwc4BzkHOgc4BzoHOwc8Bz0HPgc8Bz4HPwdAB0EHQgdAB0IHQwdEB0UHRgdEB0YHRwdIB0kHSgdIB0oHSwdMB00HTgdMB04HTwdQB1EHUgdQB1IHUwdUB1UHVgdUB1YHVwdYB1kHWgdYB1oHWwdcB10HXgdcB14HXwdgB2EHYgdgB2IHYwdkB2UHZgdkB2YHZwdoB2kHagdoB2oHawdsB20HbgdsB24HbwdwB3EHcgdwB3IHcwd0B3UHdgd0B3YHdwdpB3gHeQdpB3kHagd6B3sHfAd6B3wHfQdxB34HfwdxB38HcgeAB4EHggeAB4IHgweEB4UHhgeEB4YHhweIB4kHigeIB4oHiweMB40HjgeMB44HjweQB5EHkgeQB5IHkweUB5UHlgeUB5YHlweYB5kHmgeYB5oHmwecB50HngecB54HnwegB6EHogegB6IHowekB6UHpgekB6YHpweoB6kHqgeoB6oHqwesB60HrgesB64HrwewB7EHsgewB7IHswe0B7UHtge0B7YHtwe4B7kHuge4B7oHuwe8B70Hvge8B74HvwfAB8EHwgfAB8IHwwfEB8UHxgfEB8YHxwfIB8kHygfIB8oHywfMB80HzgfMB84HzwfQB9EH0gfTB9QH1QfWB9cH2AfZB9oH2wfcB90H3gffB+AH4QfiB+MH5AflB+YH5wflB+cH6AfpB+oH6wfpB+sH7AftB+4H7wftB+8H8AfxB/IH8wfxB/MH9Af1B/YH9wf1B/cH+Af5B/oH+wf5B/sH/Af9B/4H/wf9B/8HAAgBCAIIAwgBCAMIBAgFCAYIBwgFCAcICAgJCAoICwgJCAsIDAgNCA4IDwgNCA8IEAgRCBIIEwgRCBMIFAgVCBYIFwgVCBcIGAgZCBoIGwgZCBsIHAgdCB4IHwgdCB8IIAghCCIIIwghCCMIJAglCCYIJwglCCcIKAgpCCoIKwgpCCsILAgtCC4ILwgwCDEIMggwCDIIMwg0CDUINgg0CDYINwg4CDkIOgg4CDoIOwg8CD0IPgg8CD4IPwhACEEIQghACEIIQwhECEUIRghECEYIRwhICEkISghICEoISwhMCE0ITghMCE4ITwhQCFEIUghTCFQIVQhVCFAIUghSCFMIVQhWCFcIWAhWCFgIWQhaCFsIXAhaCFwIXQheCF8IYAheCGAIYQhiCGMIZAhiCGQIZQhmCGcIaAhmCGgIaQhqCGsIbAhqCGwIbQhuCG8IcAhuCHAIcQhyCHMIdAhyCHQIdQh2CHcIeAh2CHgIeQh6CHsIfAh6CHwIfQh+CH8IgAh+CIAIgQiCCIMIhAiCCIQIhQiGCIcIiAiGCIgIiQiKCIsIjAiKCIwIjQiOCI8IkAiOCJAIkQiSCJMIlAiSCJQIlQiWCJcImAiWCJgImQiaCJsInAiaCJwInQieCJ8IoAieCKAIoQiiCKMIpAiiCKQIpQimCKcIqAimCKgIqQiqCKsIrAisCK0IrgisCK4IqgivCLAIsQixCLIIswixCLMIrwi0CLUItgi0CLYItwi4CLkIugi4CLoIuwi8CL0Ivgi8CL4IvwjACMEIwgjCCMMIxAjECMUIxgjGCMAIwgjCCMQIxgjHCMgIyQjJCMoIywjLCMwIzQjNCM4IzwjPCNAI0QjRCNII0wjTCNQI1QjVCNYI1wjXCNgI2QjZCNoI2wjbCNwI3QjdCN4I3wjfCOAI4QjhCOII4wjjCOQI5QjlCOYIxwjHCMkIywjLCM0IzwjPCNEI0wjTCNUI1wjXCNkI2wjbCN0I3wjfCOEI4wjjCOUIxwjHCMsIzwjPCNMI1wjXCNsI3wjfCOMIxwjHCM8I1wjXCN8IxwjnCOgI6QjpCOoI6wjrCOwI7QjtCO4I7wjvCPAI8QjxCPII8wjzCPQI9Qj1CPYI9wj3CPgI+Qj5CPoI+wj7CPwI/Qj9CP4I/wj/CAAJAQkBCQIJAwkDCQQJBQkFCQYJ5wjnCOkI6wjrCO0I7wjvCPEI8wjzCPUI9wj3CPkI+wj7CP0I/wj/CAEJAwkDCQUJ5wjnCOsI7wjvCPMI9wj3CPsI/wj/CAMJ5wjnCO8I9wj3CP8I5wgHCQgJCQkHCQkJCgkLCQwJDQkLCQ0JDgkPCRAJEQkPCREJEgkTCRQJFQkTCRUJFgkXCRgJGQkXCRkJGgkbCRwJHQkbCR0JHgkfCSAJIQkfCSEJIgkjCSQJJQkjCSUJJgknCSgJKQknCSkJKgkrCSwJLQkrCS0JLgkvCTAJMQkvCTEJMgkzCTQJNQkzCTUJNgk3CTgJOQk3CTkJOgk7CTwJPQk7CT0JPgk/CUAJQQk/CUEJQglDCUQJRQlDCUUJRglHCUgJSQlHCUkJSglLCUwJTQlLCU0JTglPCVAJUQlPCVEJUglTCVQJVQlTCVUJVglXCVgJWQlXCVkJWglbCVwJXQlbCV0JXglfCWAJYQlfCWEJYgljCWQJZQljCWUJZglnCWgJaQlnCWkJaglrCWwJbQlrCW0JbglvCXAJcQlvCXEJcglzCXQJdQlzCXUJdgl3CXgJeQl3CXkJegl7CXwJfQl7CX0Jfgl/CYAJgQl/CYEJggmDCYQJhQmDCYUJhgmHCYgJiQmJCYoJiwmLCYwJjQmNCY4JjwmPCZAJkQmRCZIJkwmTCZQJlQmVCZYJlwmXCZgJmQmZCZoJmwmbCZwJnQmdCZ4JnwmfCaAJoQmhCaIJowmjCaQJpQmlCaYJhwmHCYkJiwmLCY0JjwmPCZEJkwmTCZUJlwmXCZkJmwmbCZ0JnwmfCaEJowmjCaUJhwmHCYsJjwmPCZMJlwmXCZsJnwmfCaMJhwmHCY8JlwmXCZ8JhwmnCagJqQmpCaoJqwmrCawJrQmtCa4JrwmvCbAJsQmxCbIJswmzCbQJtQm1CbYJtwm3CbgJuQm5CboJuwm7CbwJvQm9Cb4Jvwm/CcAJwQnBCcIJwwnDCcQJxQnFCcYJpwmnCakJqwmrCa0JrwmvCbEJswmzCbUJtwm3CbkJuwm7Cb0Jvwm/CcEJwwnDCcUJpwmnCasJrwmvCbMJtwm3CbsJvwm/CcMJpwmnCa8Jtwm3Cb8JpwnHCcgJyQnHCckJygnLCcwJzQnLCc0JzgnPCdAJ0QnPCdEJ0gnTCdQJ1QnTCdUJ1gnXCdgJ2QnXCdkJ2gnbCdwJ3QnbCd0J3gnfCeAJ4QnfCeEJ4gnjCeQJ5QnjCeUJ5gnnCegJ6QnnCekJ6gnrCewJ7QnrCe0J7gnvCfAJ8QnvCfEJ8gnzCfQJ9QnzCfUJ9gn3CfgJ+Qn3CfkJ+gn7CfwJ/Qn7Cf0J/gn/CQAKAQr/CQEKAgoDCgQKBQoDCgUKBgoHCggKCQoHCgkKCgoLCgwKDQoLCg0KDgoPChAKEQoPChEKEgoTChQKFQoTChUKFgoXChgKGQoXChkKGgobChwKHQobCh0KHgofCiAKIQofCiEKIgojCiQKJQojCiUKJgonCigKKQonCikKKgorCiwKLQorCi0KLgovCjAKMQovCjEKMgozCjQKNQozCjUKNgo3CjgKOQo3CjkKOgo7CjwKPQo7Cj0KPgo/CkAKQQo/CkEKQgpDCkQKRQpDCkUKRgpHCkgKSQpJCkoKSwpLCkwKTQpNCk4KTwpPClAKUQpRClIKUwpTClQKVQpVClYKVwpXClgKWQpZCloKWwpbClwKXQpdCl4KXwpfCmAKYQphCmIKYwpjCmQKZQplCmYKRwpHCkkKSwpLCk0KTwpPClEKUwpTClUKVwpXClkKWwpbCl0KXwpfCmEKYwpjCmUKRwpHCksKTwpPClMKVwpXClsKXwpfCmMKRwpHCk8KVwpXCl8KRwpnCmgKaQppCmoKawprCmwKbQptCm4KbwpvCnAKcQpxCnIKcwpzCnQKdQp1CnYKdwp3CngKeQp5CnoKewp7CnwKfQp9Cn4Kfwp/CoAKgQqBCoIKgwqDCoQKhQqFCoYKZwpnCmkKawprCm0KbwpvCnEKcwpzCnUKdwp3CnkKewp7Cn0Kfwp/CoEKgwqDCoUKZwpnCmsKbwpvCnMKdwp3CnsKfwp/CoMKZwpnCm8Kdwp3Cn8KZwqHCogKiQqHCokKigqLCowKjQqLCo0KjgqPCpAKkQqPCpEKkgqTCpQKlQqTCpUKlgqXCpgKmQqXCpkKmgqbCpwKnQqbCp0KngqfCqAKoQqfCqEKogqjCqQKpQqjCqUKpgqnCqgKqQqnCqkKqgqrCqwKrQqrCq0KrgqvCrAKsQqvCrEKsgqzCrQKtQqzCrUKtgq3CrgKuQq3CrkKugq7CrwKvQq7Cr0Kvgq/CsAKwQq/CsEKwgrDCsQKxQrDCsUKxgrHCsgKyQrHCskKygrLCswKzQrLCs0KzgrPCtAK0QrPCtEK0grTCtQK1QrTCtUK1grXCtgK2QrXCtkK2grbCtwK3QrbCt0K3grfCuAK4QrfCuEK4grjCuQK5QrjCuUK5grnCugK6QrnCukK6grrCuwK7QrrCu0K7grvCvAK8QrvCvEK8grzCvQK9QrzCvUK9gr3CvgK+Qr3CvkK+gr7CvwK/Qr7Cv0K/gr/CgALAQv/CgELAgsDCwQLBQsDCwULBgsHCwgLCQsJCwoLCwsLCwwLDQsNCw4LDwsPCxALEQsRCxILEwsTCxQLFQsVCxYLFwsXCxgLGQsZCxoLGwsbCxwLHQsdCx4LHwsfCyALIQshCyILIwsjCyQLJQslCyYLBwsHCwkLCwsLCw0LDwsPCxELEwsTCxULFwsXCxkLGwsbCx0LHwsfCyELIwsjCyULBwsHCwsLDwsPCxMLFwsXCxsLHwsfCyMLBwsHCw8LFwsXCx8LBwsnCygLKQspCyoLKwsrCywLLQstCy4LLwsvCzALMQsxCzILMwszCzQLNQs1CzYLNws3CzgLOQs5CzoLOws7CzwLPQs9Cz4LPws/C0ALQQtBC0ILQwtDC0QLRQtFC0YLJwsnCykLKwsrCy0LLwsvCzELMwszCzULNws3CzkLOws7Cz0LPws/C0ELQwtDC0ULJwsnCysLLwsvCzMLNws3CzsLPws/C0MLJwsnCy8LNws3Cz8LJwtHC0gLSQtHC0kLSgtLC0wLTQtLC00LTgtPC1ALUQtPC1ELUgtTC1QLVQtTC1ULVgtXC1gLWQtXC1kLWgtbC1wLXQtbC10LXgtfC2ALYQtfC2ELYgtjC2QLZQtjC2ULZgtnC2gLaQtnC2kLagtrC2wLbQtrC20LbgtvC3ALcQtvC3ELcgtzC3QLdQtzC3ULdgt3C3gLeQt3C3kLegt7C3wLfQt7C30Lfgt/C4ALgQt/C4ELgguDC4QLhQuDC4ULhguHC4gLiQuHC4kLiguLC4wLjQuLC40LjguPC5ALkQuPC5ELkguTC5QLlQuTC5ULlguXC5gLmQuXC5kLmgubC5wLnQubC50LngufC6ALoQufC6ELogujC6QLpQujC6ULpgunC6gLqQunC6kLqgurC6wLrQurC60LrguvC7ALsQuvC7ELsguzC7QLtQuzC7ULtgu3C7gLuQu3C7kLugu7C7wLvQu7C70Lvgu/C8ALwQu/C8ELwgvDC8QLxQvDC8ULxgvHC8gLyQvHC8kLygvLC8wLzQvLC80LzgvPC9AL0QvPC9EL0gvTC9QL1QvTC9UL1gvXC9gL2QvXC9kL2gvbC9wL3QvbC90L3gvfC+AL4QvfC+EL4gvjC+QL5QvjC+UL5gvnC+gL6QvnC+kL6gvrC+wL7QvrC+0L7gvvC/AL8QvvC/EL8gvzC/QL9QvzC/UL9gv3C/gL+Qv3C/kL+gv7C/wL/Qv7C/0L/gv/CwAMAQz/CwEMAgwDDAQMBQwDDAUMBgwHDAgMCQwHDAkMCgwLDAwMDQwLDA0MDgwPDBAMEQwPDBEMEgwTDBQMFQwTDBUMFgwXDBgMGQwXDBkMGgwbDBwMHQwbDB0MHgwfDCAMIQwfDCEMIgwjDCQMJQwjDCUMJgwnDCgMKQwnDCkMKgwrDCwMLQwrDC0MLgwvDDAMMQwvDDEMMgwzDDQMNQwzDDUMNgw3DDgMOQw3DDkMOgw7DDwMPQw7DD0MPgw/DEAMQQxBDEIMQwxDDEQMRQxFDEYMPww/DEEMQwxDDEUMPwxHDEgMSQxJDEoMSwxLDEwMTQxNDE4MRwxHDEkMSwxLDE0MRwxPDFAMUQxPDFEMUgxTDFQMVQxTDFUMVgxXDFgMWQxXDFkMWgxbDFwMXQxbDF0MXgxfDGAMYQxfDGEMYgxjDGQMZQxjDGUMZgxnDGgMaQxnDGkMagxrDGwMbQxrDG0MbgxvDHAMcQxxDHIMcwxzDHQMdQx1DHYMbwxvDHEMcwxzDHUMbwx3DHgMeQx5DHoMewx7DHwMfQx9DH4Mdwx3DHkMewx7DH0Mdwx/DIAMgQx/DIEMggyDDIQMhQyDDIUMhgyHDIgMiQyHDIkMigyLDIwMjQyLDI0MjgyPDJAMkQyPDJEMkgyTDJQMlQyTDJUMlgyXDJgMmQyXDJkMmgybDJwMnQybDJ0MngyfDKAMoQyhDKIMowyjDKQMpQylDKYMnwyfDKEMowyjDKUMnwynDKgMqQypDKoMqwyrDKwMrQytDK4MpwynDKkMqwyrDK0MpwyvDLAMsQyvDLEMsgyzDLQMtQyzDLUMtgy3DLgMuQy3DLkMugy7DLwMvQy7DL0Mvgy/DMAMwQy/DMEMwgzDDMQMxQzDDMUMxgzHDMgMyQzHDMkMygzLDMwMzQzLDM0MzgzPDNAM0QzRDNIM0wzTDNQM1QzVDNYMzwzPDNEM0wzTDNUMzwzXDNgM2QzZDNoM2wzbDNwM3QzdDN4M1wzXDNkM2wzbDN0M1wzfDOAM4QzfDOEM4gzjDOQM5QzjDOUM5gznDOgM6QznDOkM6gzrDOwM7QzrDO0M7gzvDPAM8QzvDPEM8gzzDPQM9QzzDPUM9gz3DPgM+Qz3DPkM+gz7DPwM/Qz7DP0M/gz/DAANAQ0BDQINAw0DDQQNBQ0FDQYN/wz/DAENAw0DDQUN/wwHDQgNCQ0JDQoNCw0LDQwNDQ0NDQ4NBw0HDQkNCw0LDQ0NBw0PDRANEQ0PDRENEg0TDRQNFQ0TDRUNFg0XDRgNGQ0XDRkNGg0bDRwNHQ0bDR0NHg0fDSANIQ0fDSENIg0jDSQNJQ0jDSUNJg0nDSgNKQ0nDSkNKg0rDSwNLQ0rDS0NLg0vDTANMQ0xDTINMw0zDTQNNQ01DTYNLw0vDTENMw0zDTUNLw03DTgNOQ05DToNOw07DTwNPQ09DT4NNw03DTkNOw07DT0NNw0/DUANQQ0/DUENQg1DDUQNRQ1DDUUNRg1HDUgNSQ1HDUkNSg1LDUwNTQ1LDU0NTg1PDVANUQ1PDVENUg1TDVQNVQ1TDVUNVg1XDVgNWQ1XDVkNWg1bDVwNXQ1bDV0NXg1fDWANYQ1hDWINYw1jDWQNZQ1lDWYNXw1fDWENYw1jDWUNXw1nDWgNaQ1pDWoNaw1rDWwNbQ1tDW4NZw1nDWkNaw1rDW0NZw1vDXANcQ1vDXENcg1zDXQNdQ1zDXUNdg13DXgNeQ13DXkNeg17DXwNfQ17DX0Nfg1/DYANgQ1/DYENgg2DDYQNhQ2DDYUNhg2HDYgNiQ2HDYkNig2LDYwNjQ2LDY0Njg2PDZANkQ2SDZMNlA2VDZYNlw2YDZkNmg2bDZwNnQ2eDZ8NoA2hDaINow2kDaUNpg2nDagNqQ2nDakNqg2rDawNrQ2rDa0Nrg2vDbANsQ2vDbENsg2zDbQNtQ2zDbUNtg23DbgNuQ23DbkNug27DbwNvQ27Db0Nvg2/DcANwQ2/DcENwg3DDcQNxQ3DDcUNxg3HDcgNyQ3HDckNyg3LDcwNzQ3LDc0Nzg3PDdAN0Q3PDdEN0g3TDdQN1Q3TDdUN1g3XDdgN2Q3XDdkN2g3bDdwN3Q3bDd0N3g3fDeAN4Q3fDeEN4g3jDeQN5Q3jDeUN5g3nDegN6Q3nDekN6g3rDewN7Q3tDe4N7w3vDfAN6w3tDe8N6w3xDfIN8w3xDfMN9A31DfYN9w31DfcN+A35DfoN+w35DfsN/A39Df4N/w39Df8NAA4BDgIOAw4BDgMOBA4FDgYOBw4HDggOCQ4JDgoOBQ4HDgkOBQ4LDgwODQ4LDg0ODg4PDhAOEQ4PDhEOEg4TDhQOFQ4TDhUOFg4XDhgOGQ4XDhkOGg4bDhwOHQ4bDh0OHg4fDiAOIQ4fDiEOIg4jDiQOJQ4jDiUOJg4nDigOKQ4nDikOKg4rDiwOLQ4rDi0OLg4vDjAOMQ4vDjEOMg4zDjQONQ4zDjUONg43DjgOOQ43DjkOOg47DjwOPQ47Dj0OPg4/DkAOQQ4/DkEOQg5DDkQORQ5DDkUORg5HDkgOSQ5HDkkOSg5LDkwOTQ5LDk0OTg5PDlAOUQ5PDlEOUg5TDlQOVQ5TDlUOVg5XDlgOWQ5XDlkOWg5bDlwOXQ5bDl0OXg5fDmAOYQ5fDmEOYg5jDmQOZQ5jDmUOZg5nDmgOaQ5nDmkOag5rDmwObQ5rDm0Obg5vDnAOcQ5vDnEOcg5zDnQOdQ5zDnUOdg53DngOeQ53DnkOeg57DnwOfQ57Dn0Ofg5/DoAOgQ5/DoEOgg6DDoQOhQ6DDoUOhg6HDogOiQ6HDokOig6LDowOjQ6LDo0Ojg6PDpAOkQ6PDpEOkg6TDpQOlQ6TDpUOlg6XDpgOmQ6XDpkOmg6bDpwOnQ6bDp0Ong6fDqAOoQ6fDqEOog6jDqQOpQ6jDqUOpg6nDqgOqQ6nDqkOqg6rDqwOrQ6rDq0Org6vDrAOsQ6vDrEOsg6zDrQOtQ6zDrUOtg63DrgOuQ63DrkOug67DrwOvQ67Dr0Ovg6/DsAOwQ6/DsEOwg7DDsQOxQ7DDsUOxg7HDsgOyQ7HDskOyg7LDswOzQ7ODs8O0A7RDtIO0w7UDtUO1g7XDtgO2Q7aDtsO3A7dDt4O3w7dDt8O4A7hDuIO4w7hDuMO5A7lDuYO5w7lDucO6A7pDuoO6w7pDusO7A7tDu4O7w7tDu8O8A7xDvIO8w7xDvMO9A71DvYO9w71DvcO+A75DvoO+w75DvsO/A79Dv4O/w79Dv8OAA8BDwIPAw8BDwMPBA8FDwYPBw8FDwcPCA8JDwoPCw8JDwsPDA8NDw4PDw8NDw8PEA8RDxIPEw8RDxMPFA8VDxYPFw8VDxcPGA8ZDxoPGw8ZDxsPHA8dDx4PHw8fDyAPIQ8hDyIPHQ8fDyEPHQ8jDyQPJQ8jDyUPJg8nDygPKQ8nDykPKg8rDywPLQ8rDy0PLg8vDzAPMQ8vDzEPMg8zDzQPNQ8zDzUPNg83DzgPOQ85DzoPOw87DzwPNw85DzsPNw89Dz4PPw8/D0APQQ8/D0EPPQ9CD0MPRA9ED0UPRg9ED0YPQg9HD0gPSQ9HD0kPSg9LD0wPTQ9LD00PTg9PD1APUQ9PD1EPUg9TD1QPVQ9TD1UPVg9XD1gPWQ9XD1kPWg9bD1wPXQ9bD10PXg9fD2APYQ9fD2EPYg9jD2QPZQ9jD2UPZg9nD2gPaQ9nD2kPag9rD2wPbQ9rD20Pbg9vD3APcQ9vD3EPcg9zD3QPdQ9zD3UPdg93D3gPeQ93D3kPeg97D3wPfQ97D30Pfg9/D4APgQ9/D4EPgg+DD4QPhQ+DD4UPhg+HD4gPiQ+HD4kPig+LD4wPjQ+LD40Pjg+PD5APkQ+PD5EPkg+TD5QPlQ+TD5UPlg+XD5gPmQ+XD5kPmg+bD5wPnQ+bD50Png+fD6APoQ+fD6EPog+jD6QPpQ+jD6UPpg+nD6gPqQ+nD6kPqg+rD6wPrQ+rD60Prg+vD7APsQ+vD7EPsg+zD7QPtQ+zD7UPtg+3D7gPuQ+3D7kPug+7D7wPvQ+9D74Pvw+/D8APwQ/BD8IPww/DD8QPxQ/FD8YPxw/HD8gPyQ/JD8oPyw/LD8wPzQ/ND84Pzw/PD9AP0Q/RD9IP0w/TD9QP1Q/VD9YP1w/XD9gP2Q/ZD9oPuw+7D70Pvw+/D8EPww/DD8UPxw/HD8kPyw/LD80Pzw/PD9EP0w/TD9UP1w/XD9kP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oxOzE7QTtROzE7UTthO3E7gTuRO3E7kTuhO7E7wTvRO7E70TvhO/E8ATwRO/E8ETwhPDE8QTxRPDE8UTxhPHE8gTyRPHE8kTyhPLE8wTzRPLE80TzhPPE9AT0RPPE9ET0hPTE9QT1RPTE9UT1hPXE9gT2RPXE9kT2hPbE9wT3RPbE90T3hPfE+AT4RPfE+ET4hPjE+QT5RPjE+UT5hPnE+gT6RPnE+kT6hPrE+wT7RPrE+0T7hPvE/AT8RPvE/ET8hPzE/QT9RP1E/YT9xP3E/gT+RP5E/oT+xP7E/wT/RP9E/4T/xP/EwAUARQBFAIU8xPzE/UT9xP3E/kT+xP7E/0T/xP/EwEU8xPzE/cT+xP7E/8T8xMDFAQUBRQFFAYUBxQHFAgUCRQJFAoUCxQLFAwUDRQNFA4UDxQPFBAUERQRFBIUAxQDFAUUBxQHFAkUCxQLFA0UDxQPFBEUAxQDFAcUCxQLFA8UAxQTFBQUFRQTFBUUFhQXFBgUGRQXFBkUGhQbFBwUHRQbFB0UHhQfFCAUIRQfFCEUIhQjFCQUJRQjFCUUJhQnFCgUKRQnFCkUKhQrFCwULRQrFC0ULhQvFDAUMRQvFDEUMhQzFDQUNRQzFDUUNhQ3FDgUORQ3FDkUOhQ7FDwUPRQ7FD0UPhQ/FEAUQRQ/FEEUQhRDFEQURRRDFEUURhRHFEgUSRRHFEkUShRLFEwUTRRLFE0UThRPFFAUURRPFFEUUhRTFFQUVRRVFFYUVxRXFFgUWRRZFFoUWxRbFFwUXRRdFF4UXxRfFGAUYRRhFGIUUxRTFFUUVxRXFFkUWxRbFF0UXxRfFGEUUxRTFFcUWxRbFF8UUxRjFGQUZRRlFGYUZxRnFGgUaRRpFGoUaxRrFGwUbRRtFG4UbxRvFHAUcRRxFHIUYxRjFGUUZxRnFGkUaxRrFG0UbxRvFHEUYxRjFGcUaxRrFG8UYxRzFHQUdRRzFHUUdhR3FHgUeRR3FHkUehR7FHwUfRR7FH0UfhR/FIAUgRR/FIEUghSDFIQUhRSDFIUUhhSHFIgUiRSHFIkUihSLFIwUjRSLFI0UjhSPFJAUkRSPFJEUkhSTFJQUlRSTFJUUlhSXFJgUmRSXFJkUmhSbFJwUnRSbFJ0UnhSfFKAUoRSfFKEUohSjFKQUpRSjFKUUphSnFKgUqRSnFKkUqhSrFKwUrRSrFK0UrhSvFLAUsRSvFLEUshSzFLQUtRSzFLUUthS3FLgUuRS3FLkUuhS7FLwUvRS7FL0UvhS/FMAUwRS/FMEUwhTDFMQUxRTDFMUUxhTHFMgUyRTHFMkUyhTLFMwUzRTLFM0UzhTPFNAU0RTPFNEU0hTTFNQU1RTTFNUU1hTXFNgU2RTXFNkU2hTbFNwU3RTbFN0U3hTfFOAU4RTfFOEU4hTjFOQU5RTjFOUU5hTnFOgU6RTnFOkU6hTrFOwU7RTtFO4U7xTvFPAU8RTxFPIU8xTzFPQU9RT1FPYU9xT3FPgU+RT5FPoU6xTrFO0U7xTvFPEU8xTzFPUU9xT3FPkU6xTrFO8U8xTzFPcU6xT7FPwU/RT9FP4U/xT/FAAVARUBFQIVAxUDFQQVBRUFFQYVBxUHFQgVCRUJFQoV+xT7FP0U/xT/FAEVAxUDFQUVBxUHFQkV+xT7FP8UAxUDFQcV+xQLFQwVDRULFQ0VDhUPFRAVERUPFREVEhUTFRQVFRUTFRUVFhUXFRgVGRUXFRkVGhUbFRwVHRUbFR0VHhUfFSAVIRUfFSEVIhUjFSQVJRUjFSUVJhUnFSgVKRUnFSkVKhUrFSwVLRUrFS0VLhUvFTAVMRUvFTEVMhUzFTQVNRUzFTUVNhU3FTgVORU3FTkVOhU7FTwVPRU7FT0VPhU/FUAVQRU/FUEVQhVDFUQVRRVDFUUVRhVHFUgVSRVHFUkVShVLFUwVTRVOFU8VUBVRFVIVUxVUFVUVVhVXFVgVWRVaFVsVXBVdFV4VXxVgFWEVYhVgFWIVYxVkFWUVZhVkFWYVZxVoFWkVahVoFWoVaxVsFW0VbhVsFW4VbxVwFXEVchVwFXIVcxV0FXUVdhV0FXYVdxV4FXkVehV4FXoVexV8FX0VfhV8FX4VfxWAFYEVghWAFYIVgxWEFYUVhhWEFYYVhxWIFYkVihWIFYoVixWMFY0VjhWMFY4VjxWQFZEVkhWQFZIVkxWUFZUVlhWUFZYVlxWYFZkVmhWYFZoVmxWcFZ0VnhWcFZ4VnxWgFaEVohWgFaIVoxWkFaUVphWkFaYVpxWoFakVqhWoFaoVqxWsFa0VrhWvFbAVsRWvFbEVshWzFbQVtRWzFbUVthW3FbgVuRW3FbkVuhW7FbwVvRW7Fb0VvhW/FcAVwRW/FcEVwhXDFcQVxRXDFcUVxhXHFcgVyRXHFckVyhXLFcwVzRXNFc4VzxXPFdAV0RXRFcsVzRXNFc8V0RXSFdMV1BXSFdQV1RXWFdcV2BXWFdgV2RXaFdsV3BXaFdwV3RXeFd8V4BXeFeAV4RXiFeMV5BXiFeQV5RXmFecV6BXmFegV6RXqFesV7BXqFewV7RXuFe8V8BXuFfAV8RXyFfMV9BXyFfQV9RX2FfcV+BX2FfgV+RX6FfsV/BX6FfwV/RX+Ff8VABb+FQAWARYCFgMWBBYCFgQWBRYGFgcWCBYGFggWCRYKFgsWDBYKFgwWDRYOFg8WEBYOFhAWERYSFhMWFBYSFhQWFRYWFhcWGBYWFhgWGRYaFhsWHBYaFhwWHRYeFh8WIBYeFiAWIRYiFiMWJBYiFiQWJRYmFicWKBYoFikWKhYoFioWJhYrFiwWLRYtFi4WLxYtFi8WKxYwFjEWMhYwFjIWMxY0FjUWNhY0FjYWNxY4FjkWOhY4FjoWOxY8Fj0WPhY+Fj8WQBZAFkEWQhZCFjwWPhY+FkAWQhZDFkQWRRZFFkYWRxZHFkgWSRZJFkoWSxZLFkwWTRZNFk4WTxZPFlAWURZRFlIWUxZTFlQWVRZVFlYWVxZXFlgWWRZZFloWWxZbFlwWXRZdFl4WXxZfFmAWYRZhFmIWQxZDFkUWRxZHFkkWSxZLFk0WTxZPFlEWUxZTFlUWVxZXFlkWWxZbFl0WXxZfFmEWQxZDFkcWSxZLFk8WUxZTFlcWWxZbFl8WQxZDFksWUxZTFlsWQxZjFmQWZRZlFmYWZxZnFmgWaRZpFmoWaxZrFmwWbRZtFm4WbxZvFnAWcRZxFnIWcxZzFnQWdRZ1FnYWdxZ3FngWeRZ5FnoWexZ7FnwWfRZ9Fn4WfxZ/FoAWgRaBFoIWYxZjFmUWZxZnFmkWaxZrFm0WbxZvFnEWcxZzFnUWdxZ3FnkWexZ7Fn0WfxZ/FoEWYxZjFmcWaxZrFm8WcxZzFncWexZ7Fn8WYxZjFmsWcxZzFnsWYxaDFoQWhRaDFoUWhhaHFogWiRaHFokWihaLFowWjRaLFo0WjhaPFpAWkRaPFpEWkhaTFpQWlRaTFpUWlhaXFpgWmRaXFpkWmhabFpwWnRabFp0WnhafFqAWoRafFqEWohajFqQWpRajFqUWphanFqgWqRanFqkWqharFqwWrRarFq0WrhavFrAWsRavFrEWshazFrQWtRazFrUWtha3FrgWuRa3FrkWuha7FrwWvRa7Fr0Wvha/FsAWwRa/FsEWwhbDFsQWxRbDFsUWxhbHFsgWyRbHFskWyhbLFswWzRbLFs0WzhbPFtAW0RbPFtEW0hbTFtQW1RbTFtUW1hbXFtgW2RbXFtkW2hbbFtwW3RbbFt0W3hbfFuAW4RbfFuEW4hbjFuQW5RbjFuUW5hbnFugW6RbnFukW6hbrFuwW7RbrFu0W7hbvFvAW8RbvFvEW8hbzFvQW9RbzFvUW9hb3FvgW+Rb3FvkW+hb7FvwW/Rb7Fv0W/hb/FgAXARf/FgEXAhcDFwQXBRcFFwYXBxcHFwgXCRcJFwoXCxcLFwwXDRcNFw4XDxcPFxAXERcRFxIXExcTFxQXFRcVFxYXFxcXFxgXGRcZFxoXGxcbFxwXHRcdFx4XHxcfFyAXIRchFyIXAxcDFwUXBxcHFwkXCxcLFw0XDxcPFxEXExcTFxUXFxcXFxkXGxcbFx0XHxcfFyEXAxcDFwcXCxcLFw8XExcTFxcXGxcbFx8XAxcDFwsXExcTFxsXAxcjFyQXJRclFyYXJxcnFygXKRcpFyoXKxcrFywXLRctFy4XLxcvFzAXMRcxFzIXMxczFzQXNRc1FzYXNxc3FzgXORc5FzoXOxc7FzwXPRc9Fz4XPxc/F0AXQRdBF0IXIxcjFyUXJxcnFykXKxcrFy0XLxcvFzEXMxczFzUXNxc3FzkXOxc7Fz0XPxc/F0EXIxcjFycXKxcrFy8XMxczFzcXOxc7Fz8XIxcjFysXMxczFzsXIxdDF0QXRRdDF0UXRhdHF0gXSRdHF0kXShdLF0wXTRdLF00XThdPF1AXURdPF1EXUhdTF1QXVRdTF1UXVhdXF1gXWRdXF1kXWhdbF1wXXRdbF10XXhdfF2AXYRdfF2EXYhdjF2QXZRdjF2UXZhdnF2gXaRdnF2kXahdrF2wXbRdrF20XbhdvF3AXcRdvF3EXchdzF3QXdRdzF3UXdhd3F3gXeRd3F3kXehd7F3wXfRd7F30Xfhd/F4AXgRd/F4EXgheDF4QXhReDF4UXhheHF4gXiReHF4kXiheLF4wXjReLF40XjhePF5AXkRePF5EXkheTF5QXlReTF5UXlheXF5gXmReXF5kXmhebF5wXnRebF50XnhefF6AXoRefF6EXohejF6QXpRejF6UXphenF6gXqRenF6kXqherF6wXrRerF60XrhevF7AXsRevF7EXshezF7QXtRezF7UXthe3F7gXuRe3F7kXuhe7F7wXvRe7F70Xvhe/F8AXwRe/F8EXwhfDF8QXxRfFF8YXxxfHF8gXyRfJF8oXyxfLF8wXzRfNF84XzxfPF9AX0RfRF9IX0xfTF9QX1RfVF9YX1xfXF9gX2RfZF9oX2xfbF9wX3RfdF94X3xffF+AX4RfhF+IXwxfDF8UXxxfHF8kXyxfLF80XzxfPF9EX0xfTF9UX1xfXF9kX2xfbF90X3xffF+EXwxfDF8cXyxfLF88X0xfTF9cX2xfbF98XwxfDF8sX0xfTF9sXwxfjF+QX5RflF+YX5xfnF+gX6RfpF+oX6xfrF+wX7RftF+4X7xfvF/AX8RfxF/IX8xfzF/QX9Rf1F/YX9xf3F/gX+Rf5F/oX+xf7F/wX/Rf9F/4X/xf/FwAYARgBGAIY4xfjF+UX5xfnF+kX6xfrF+0X7xfvF/EX8xfzF/UX9xf3F/kX+xf7F/0X/xf/FwEY4xfjF+cX6xfrF+8X8xfzF/cX+xf7F/8X4xfjF+sX8xfzF/sX4xcDGAQYBRgDGAUYBhgHGAgYCRgHGAkYChgLGAwYDRgLGA0YDhgPGBAYERgPGBEYEhgTGBQYFRgTGBUYFhgXGBgYGRgXGBkYGhgbGBwYHRgbGB0YHhgfGCAYIRgfGCEYIhgjGCQYJRgjGCUYJhgnGCgYKRgnGCkYKhgrGCwYLRgrGC0YLhgvGDAYMRgvGDEYMhgzGDQYNRgzGDUYNhg3GDgYORg3GDkYOhg7GDwYPRg7GD0YPhg/GEAYQRg/GEEYQhhDGEQYRRhDGEUYRhhHGEgYSRhHGEkYShhLGEwYTRhLGE0YThhPGFAYURhPGFEYUhhTGFQYVRhTGFUYVhhXGFgYWRhXGFkYWhhbGFwYXRhbGF0YXhhfGGAYYRhfGGEYYhhjGGQYZRhjGGUYZhhnGGgYaRhnGGkYahhrGGwYbRhrGG0YbhhvGHAYcRhvGHEYchhzGHQYdRhzGHUYdhh3GHgYeRh3GHkYehh7GHwYfRh7GH0Yfhh/GIAYgRh/GIEYghiDGIQYhRiFGIYYhxiHGIgYiRiJGIoYixiLGIwYjRiNGI4YjxiPGJAYkRiRGJIYkxiTGJQYlRiVGJYYlxiXGJgYmRiZGJoYmxibGJwYnRidGJ4YnxifGKAYoRihGKIYgxiDGIUYhxiHGIkYixiLGI0YjxiPGJEYkxiTGJUYlxiXGJkYmxibGJ0YnxifGKEYgxiDGIcYixiLGI8YkxiTGJcYmxibGJ8YgxiDGIsYkxiTGJsYgxijGKQYpRilGKYYpxinGKgYqRipGKoYqxirGKwYrRitGK4YrxivGLAYsRixGLIYsxizGLQYtRi1GLYYtxi3GLgYuRi5GLoYuxi7GLwYvRi9GL4Yvxi/GMAYwRjBGMIYoxijGKUYpxinGKkYqxirGK0YrxivGLEYsxizGLUYtxi3GLkYuxi7GL0Yvxi/GMEYoxijGKcYqxirGK8YsxizGLcYuxi7GL8YoxijGKsYsxizGLsYoxjDGMQYxRjDGMUYxhjHGMgYyRjHGMkYyhjLGMwYzRjLGM0YzhjPGNAY0RjPGNEY0hjTGNQY1RjTGNUY1hjXGNgY2RjXGNkY2hjbGNwY3RjbGN0Y3hjfGOAY4RjfGOEY4hjjGOQY5RjjGOUY5hjnGOgY6RjnGOkY6hjrGOwY7RjrGO0Y7hjvGPAY8RjvGPEY8hjzGPQY9RjzGPUY9hj3GPgY+Rj3GPkY+hj7GPwY/Rj7GP0Y/hj/GAAZARn/GAEZAhkDGQQZBRkDGQUZBhkHGQgZCRkHGQkZChkLGQwZDRkLGQ0ZDhkPGRAZERkPGREZEhkTGRQZFRkTGRUZFhkXGRgZGRkXGRkZGhkbGRwZHRkbGR0ZHhkfGSAZIRkfGSEZIhkjGSQZJRkjGSUZJhknGSgZKRknGSkZKhkrGSwZLRkrGS0ZLhkvGTAZMRkvGTEZMhkzGTQZNRkzGTUZNhk3GTgZORk3GTkZOhk7GTwZPRk7GT0ZPhk/GUAZQRk/GUEZQhlDGUQZRRlDGUUZRhlHGUgZSRlHGUkZShlLGUwZTRlLGU0ZThlPGVAZURlPGVEZUhlTGVQZVRlTGVUZVhlXGVgZWRlXGVkZWhlbGVwZXRlbGV0ZXhlfGWAZYRlfGWEZYhljGWQZZRljGWUZZhlnGWgZaRlnGWkZahlrGWwZbRlrGW0ZbhlvGXAZcRlvGXEZchlzGXQZdRlzGXUZdhl3GXgZeRl3GXkZehl7GXwZfRl7GX0Zfhl/GYAZgRl/GYEZghmDGYQZhRmDGYUZhhmHGYgZiRmHGYkZihmLGYwZjRmLGY0ZjhmPGZAZkRmPGZEZkhmTGZQZlRmTGZUZlhmXGZgZmRmXGZkZmhmbGZwZnRmbGZ0ZnhmfGaAZoRmfGaEZohmjGaQZpRmjGaUZphmnGagZqRmnGakZqhmrGawZrRmrGa0ZrhmvGbAZsRmvGbEZshmzGbQZtRmzGbUZthm3GbgZuRm3GbkZuhm7GbwZvRm9Gb4Zvxm/GcAZwRnBGcIZuxm7Gb0Zvxm/GcEZuxnDGcQZxRnFGcYZxxnHGcgZyRnJGcoZwxnDGcUZxxnHGckZwxnLGcwZzRnLGc0ZzhnPGdAZ0RnPGdEZ0hnTGdQZ1RnTGdUZ1hnXGdgZ2RnXGdkZ2hnbGdwZ3RnbGd0Z3hnfGeAZ4RnfGeEZ4hnjGeQZ5RnjGeUZ5hnnGegZ6RnnGekZ6hnrGewZ7RntGe4Z7xnvGfAZ8RnxGfIZ6xnrGe0Z7xnvGfEZ6xnzGfQZ9Rn1GfYZ9xn3GfgZ+Rn5GfoZ8xnzGfUZ9xn3GfkZ8xn7GfwZ/Rn7Gf0Z/hn/GQAaARr/GQEaAhoDGgQaBRoDGgUaBhoHGggaCRoHGgkaChoLGgwaDRoLGg0aDhoPGhAaERoPGhEaEhoTGhQaFRoTGhUaFhoXGhgaGRoXGhkaGhobGhwaHRodGh4aHxofGiAaIRohGiIaGxobGh0aHxofGiEaGxojGiQaJRolGiYaJxonGigaKRopGioaIxojGiUaJxonGikaIxorGiwaLRorGi0aLhovGjAaMRovGjEaMhozGjQaNRozGjUaNho3GjgaORo3GjkaOho7GjwaPRo7Gj0aPho/GkAaQRo/GkEaQhpDGkQaRRpDGkUaRhpHGkgaSRpHGkkaShpLGkwaTRpNGk4aTxpPGlAaURpRGlIaSxpLGk0aTxpPGlEaSxpTGlQaVRpVGlYaVxpXGlgaWRpZGloaUxpTGlUaVxpXGlkaUxpbGlwaXRpbGl0aXhpfGmAaYRpfGmEaYhpjGmQaZRpjGmUaZhpnGmgaaRpnGmkaahprGmwabRprGm0abhpvGnAacRpvGnEachpzGnQadRpzGnUadhp3GngaeRp3Gnkaehp7GnwafRp9Gn4afxp/GoAagRqBGoIaexp7Gn0afxp/GoEaexqDGoQahRqFGoYahxqHGogaiRqJGooagxqDGoUahxqHGokagxqLGowajRqLGo0ajhqPGpAakRqPGpEakhqTGpQalRqTGpUalhqXGpgamRqXGpkamhqbGpwanRqbGp0anhqfGqAaoRqfGqEaohqjGqQapRqjGqUaphqnGqgaqRqnGqkaqhqrGqwarRqtGq4arxqvGrAasRqxGrIaqxqrGq0arxqvGrEaqxqzGrQatRq1GrYatxq3GrgauRq5GroasxqzGrUatxq3Grkasxq7GrwavRq7Gr0avhq/GsAawRq/GsEawhrDGsQaxRrDGsUaxhrHGsgayRrHGskayhrLGswazRrLGs0azhrPGtAa0RrPGtEa0hrTGtQa1RrTGtUa1hrXGtga2RrXGtka2hrbGtwa3RrdGt4a3xrfGuAa4RrhGuIa2xrbGt0a3xrfGuEa2xrjGuQa5RrlGuYa5xrnGuga6RrpGuoa4xrjGuUa5xrnGuka4xrrGuwa7RrrGu0a7hrvGvAa8RrvGvEa8hrzGvQa9RrzGvUa9hr3Gvga+Rr3Gvka+hr7Gvwa/Rr7Gv0a/hr/GgAbARv/GgEbAhsDGwQbBRsDGwUbBhsHGwgbCRsHGwkbChsLGwwbDRsOGw8bEBsRGxIbExsUGxUbFhsXGxgbGRsaGxsbHBsdGx4bHxsgGyEbIhsjGyQbJRsjGyUbJhsnGygbKRsnGykbKhsrGywbLRsrGy0bLhsvGzAbMRsvGzEbMhszGzQbNRszGzUbNhs3GzgbORs3GzkbOhs7GzwbPRs7Gz0bPhs/G0AbQRs/G0EbQhtDG0QbRRtDG0UbRhtHG0gbSRtHG0kbShtLG0wbTRtLG00bThtPG1AbURtPG1EbUhtTG1QbVRtTG1UbVhtXG1gbWRtXG1kbWhtbG1wbXRtbG10bXhtfG2AbYRtfG2EbYhtjG2QbZRtjG2UbZhtnG2gbaRtpG2obaxtrG2wbZxtpG2sbZxttG24bbxttG28bcBtxG3IbcxtxG3MbdBt1G3Ybdxt1G3cbeBt5G3obext5G3sbfBt9G34bfxt9G38bgBuBG4IbgxuDG4QbhRuFG4YbgRuDG4UbgRuHG4gbiRuHG4kbihuLG4wbjRuLG40bjhuPG5AbkRuPG5EbkhuTG5QblRuTG5UblhuXG5gbmRuXG5kbmhubG5wbnRubG50bnhufG6AboRufG6EbohujG6QbpRujG6UbphunG6gbqRunG6kbqhurG6wbrRurG60brhuvG7AbsRuvG7EbshuzG7QbtRuzG7Ubthu3G7gbuRu3G7kbuhu7G7wbvRu7G70bvhu/G8AbwRu/G8EbwhvDG8QbxRvDG8UbxhvHG8gbyRvHG8kbyhvLG8wbzRvLG80bzhvPG9Ab0RvPG9Eb0hvTG9Qb1RvTG9Ub1hvXG9gb2RvXG9kb2hvbG9wb3RvbG90b3hvfG+Ab4RvfG+Eb4hvjG+Qb5RvjG+Ub5hvnG+gb6RvnG+kb6hvrG+wb7RvrG+0b7hvvG/Ab8RvvG/Eb8hvzG/Qb9RvzG/Ub9hv3G/gb+Rv3G/kb+hv7G/wb/Rv7G/0b/hv/GwAcARz/GwEcAhwDHAQcBRwDHAUcBhwHHAgcCRwHHAkcChwLHAwcDRwLHA0cDhwPHBAcERwPHBEcEhwTHBQcFRwTHBUcFhwXHBgcGRwXHBkcGhwbHBwcHRwbHB0cHhwfHCAcIRwfHCEcIhwjHCQcJRwjHCUcJhwnHCgcKRwnHCkcKhwrHCwcLRwrHC0cLhwvHDAcMRwvHDEcMhwzHDQcNRwzHDUcNhw3HDgcORw3HDkcOhw7HDwcPRw7HD0cPhw/HEAcQRw/HEEcQhxDHEQcRRxDHEUcRhxHHEgcSRxKHEscTBxNHE4cTxxQHFEcUhxTHFQcVRxWHFccWBxZHFocWxxZHFscXBxdHF4cXxxdHF8cYBxhHGIcYxxhHGMcZBxlHGYcZxxlHGccaBxpHGocaxxpHGscbBxtHG4cbxxtHG8ccBxxHHIccxxxHHMcdBx1HHYcdxx1HHcceBx5HHocexx5HHscfBx9HH4cfxx9HH8cgByBHIIcgxyBHIMchByFHIYchxyFHIcciByJHIocixyJHIscjByNHI4cjxyNHI8ckByRHJIckxyRHJMclByVHJYclxyVHJccmByZHJocmxybHJwcnRydHJ4cmRybHJ0cmRyfHKAcoRyfHKEcohyjHKQcpRyjHKUcphynHKgcqRynHKkcqhyrHKwcrRyrHK0crhyvHLAcsRyvHLEcshyzHLQctRy1HLYctxy3HLgcsxy1HLccsxy5HLocuxy7HLwcvRy7HL0cuRy+HL8cwBzAHMEcwhzAHMIcvhzDHMQcxRzDHMUcxhzHHMgcyRzHHMkcyhzLHMwczRzLHM0czhzPHNAc0RzPHNEc0hzTHNQc1RzTHNUc1hzXHNgc2RzXHNkc2hzbHNwc3RzbHN0c3hzfHOAc4RzfHOEc4hzjHOQc5RzjHOUc5hznHOgc6RznHOkc6hzrHOwc7RzrHO0c7hzvHPAc8RzvHPEc8hzzHPQc9RzzHPUc9hz3HPgc+Rz3HPkc+hz7HPwc/Rz7HP0c/hz/HAAdAR3/HAEdAh0DHQQdBR0DHQUdBh0HHQgdCR0HHQkdCh0LHQwdDR0LHQ0dDh0PHRAdER0PHREdEh0THRQdFR0THRUdFh0XHRgdGR0XHRkdGh0bHRwdHR0bHR0dHh0fHSAdIR0fHSEdIh0jHSQdJR0jHSUdJh0nHSgdKR0nHSkdKh0rHSwdLR0rHS0dLh0vHTAdMR0vHTEdMh0zHTQdNR0zHTUdNh03HTgdOR05HTodOx07HTwdPR09HT4dPx0/HUAdQR1BHUIdQx1DHUQdRR1FHUYdRx1HHUgdSR1JHUodSx1LHUwdTR1NHU4dTx1PHVAdUR1RHVIdUx1THVQdVR1VHVYdNx03HTkdOx07HT0dPx0/HUEdQx1DHUUdRx1HHUkdSx1LHU0dTx1PHVEdUx1THVUdNx03HTsdPx0/HUMdRx1HHUsdTx1PHVMdNx03HT8dRx1HHU8dNx1XHVgdWR1ZHVodWx1bHVwdXR1dHV4dXx1fHWAdYR1hHWIdYx1jHWQdZR1lHWYdZx1nHWgdaR1pHWodax1rHWwdbR1tHW4dbx1vHXAdcR1xHXIdcx1zHXQddR11HXYdVx1XHVkdWx1bHV0dXx1fHWEdYx1jHWUdZx1nHWkdax1rHW0dbx1vHXEdcx1zHXUdVx1XHVsdXx1fHWMdZx1nHWsdbx1vHXMdVx1XHV8dZx1nHW8dVx13HXgdeR13HXkdeh17HXwdfR17HX0dfh1/HYAdgR1/HYEdgh2DHYQdhR2DHYUdhh2HHYgdiR2HHYkdih2LHYwdjR2LHY0djh2PHZAdkR2PHZEdkh2THZQdlR2THZUdlh2XHZgdmR2XHZkdmh2bHZwdnR2bHZ0dnh2fHaAdoR2fHaEdoh2jHaQdpR2jHaUdph2nHagdqR2nHakdqh2rHawdrR2rHa0drh2vHbAdsR2vHbEdsh2zHbQdtR2zHbUdth23HbgduR23Hbkduh27HbwdvR27Hb0dvh2/HcAdwR2/HcEdwh3DHcQdxR3DHcUdxh3HHcgdyR3HHckdyh3LHcwdzR3LHc0dzh3PHdAd0R3PHdEd0h3THdQd1R3THdUd1h3XHdgd2R3XHdkd2h3bHdwd3R3bHd0d3h3fHeAd4R3fHeEd4h3jHeQd5R3jHeUd5h3nHegd6R3nHekd6h3rHewd7R3rHe0d7h3vHfAd8R3vHfEd8h3zHfQd9R3zHfUd9h33Hfgd+R35Hfod+x37Hfwd/R39Hf4d/x3/HQAeAR4BHgIeAx4DHgQeBR4FHgYeBx4HHggeCR4JHgoeCx4LHgweDR4NHg4eDx4PHhAeER4RHhIeEx4THhQeFR4VHhYe9x33Hfkd+x37Hf0d/x3/HQEeAx4DHgUeBx4HHgkeCx4LHg0eDx4PHhEeEx4THhUe9x33Hfsd/x3/HQMeBx4HHgseDx4PHhMe9x33Hf8dBx4HHg8e9x0XHhgeGR4ZHhoeGx4bHhweHR4dHh4eHx4fHiAeIR4hHiIeIx4jHiQeJR4lHiYeJx4nHigeKR4pHioeKx4rHiweLR4tHi4eLx4vHjAeMR4xHjIeMx4zHjQeNR41HjYeFx4XHhkeGx4bHh0eHx4fHiEeIx4jHiUeJx4nHikeKx4rHi0eLx4vHjEeMx4zHjUeFx4XHhseHx4fHiMeJx4nHiseLx4vHjMeFx4XHh8eJx4nHi8eFx43HjgeOR43HjkeOh47HjwePR47Hj0ePh4/HkAeQR4/HkEeQh5DHkQeRR5DHkUeRh5HHkgeSR5HHkkeSh5LHkweTR5LHk0eTh5PHlAeUR5PHlEeUh5THlQeVR5THlUeVh5XHlgeWR5XHlkeWh5bHlweXR5bHl0eXh5fHmAeYR5fHmEeYh5jHmQeZR5jHmUeZh5nHmgeaR5nHmkeah5rHmwebR5rHm0ebh5vHnAecR5vHnEech5zHnQedR5zHnUedh53HngeeR53Hnkeeh57HnwefR57Hn0efh5/HoAegR5/HoEegh6DHoQehR6DHoUehh6HHogeiR6HHokeih6LHowejR6LHo0ejh6PHpAekR6PHpEekh6THpQelR6THpUelh6XHpgemR6XHpkemh6bHpwenR6bHp0enh6fHqAeoR6fHqEeoh6jHqQepR6jHqUeph6nHqgeqR6nHqkeqh6rHqwerR6rHq0erh6vHrAesR6vHrEesh6zHrQetR6zHrUeth63HrgeuR66HrsevB69Hr4evx7AHsEewh7DHsQexR7GHsceyB7JHsoeyx7MHs0ezh7PHtAe0R7PHtEe0h7THtQe1R7THtUe1h7XHtge2R7XHtke2h7bHtwe3R7bHt0e3h7fHuAe4R7fHuEe4h7jHuQe5R7jHuUe5h7nHuge6R7nHuke6h7rHuwe7R7rHu0e7h7vHvAe8R7vHvEe8h7zHvQe9R7zHvUe9h73Hvge+R73Hvke+h77Hvwe/R77Hv0e/h7/HgAfAR//HgEfAh8DHwQfBR8DHwUfBh8HHwgfCR8HHwkfCh8LHwwfDR8LHw0fDh8PHxAfER8PHxEfEh8THxQfFR8THxUfFh8XHxgfGR8XHxkfGh8bHxwfHR8bHx0fHh8fHyAfIR8fHyEfIh8jHyQfJR8jHyUfJh8nHygfKR8nHykfKh8rHywfLR8rHy0fLh8vHzAfMR8xHzIfMx8zHzQfNR81HzYfNx83HzgfOR85HzofOx87HzwfPR89Hz4fPx8/H0AfQR9BH0IfQx9DH0QfRR9FH0YfRx9HH0gfSR9JH0ofSx9LH0wfTR9NH04fLx8vHzEfMx8zHzUfNx83HzkfOx87Hz0fPx8/H0EfQx9DH0UfRx9HH0kfSx9LH00fLx8vHzMfNx83HzsfPx8/H0MfRx9HH0sfLx8vHzcfPx8/H0cfLx9PH1AfUR9RH1IfUx9TH1QfVR9VH1YfVx9XH1gfWR9ZH1ofWx9bH1wfXR9dH14fXx9fH2AfYR9hH2IfYx9jH2QfZR9lH2YfZx9nH2gfaR9pH2ofax9rH2wfbR9tH24fTx9PH1EfUx9TH1UfVx9XH1kfWx9bH10fXx9fH2EfYx9jH2UfZx9nH2kfax9rH20fTx9PH1MfVx9XH1sfXx9fH2MfZx9nH2sfTx9PH1cfXx9fH2cfTx9vH3AfcR9vH3Efch9zH3QfdR9zH3Ufdh93H3gfeR93H3kfeh97H3wffR97H30ffh9/H4AfgR9/H4Efgh+DH4QfhR+DH4Ufhh+HH4gfiR+HH4kfih+LH4wfjR+LH40fjh+PH5AfkR+PH5Efkh+TH5QflR+TH5Uflh+XH5gfmR+XH5kfmh+bH5wfnR+bH50fnh+fH6AfoR+fH6Efoh+jH6QfpR+jH6Ufph+nH6gfqR+nH6kfqh+rH6wfrR+rH60frh+vH7AfsR+vH7Efsh+zH7QftR+zH7Ufth+3H7gfuR+3H7kfuh+7H7wfvR+7H70fvh+/H8AfwR+/H8Efwh/DH8QfxR/DH8Ufxh/HH8gfyR/HH8kfyh/LH8wfzR/LH80fzh/PH9Af0R/PH9Ef0h/TH9Qf1R/TH9Uf1h/XH9gf2R/XH9kf2h/bH9wf3R/bH90f3h/fH+Af4R/fH+Ef4h/jH+Qf5R/jH+Uf5h/nH+gf6R/nH+kf6h/rH+wf7R/rH+0f7h/vH/Af8R/xH/If8x/zH/Qf9R/1H/Yf9x/3H/gf+R/5H/of+x/7H/wf/R/9H/4f/x//HwAgASABIAIgAyADIAQgBSAFIAYgByAHIAggCSAJIAogCyALIAwgDSANIA4g7x/vH/Ef8x/zH/Uf9x/3H/kf+x/7H/0f/x//HwEgAyADIAUgByAHIAkgCyALIA0g7x/vH/Mf9x/3H/sf/x//HwMgByAHIAsg7x/vH/cf/x//Hwcg7x8PIBAgESARIBIgEyATIBQgFSAVIBYgFyAXIBggGSAZIBogGyAbIBwgHSAdIB4gHyAfICAgISAhICIgIyAjICQgJSAlICYgJyAnICggKSApICogKyArICwgLSAtIC4gDyAPIBEgEyATIBUgFyAXIBkgGyAbIB0gHyAfICEgIyAjICUgJyAnICkgKyArIC0gDyAPIBMgFyAXIBsgHyAfICMgJyAnICsgDyAPIBcgHyAfICcgDyAvIDAgMSAvIDEgMiAzIDQgNSAzIDUgNiA3IDggOSA3IDkgOiA7IDwgPSA7ID0gPiA/IEAgQSA/IEEgQiBDIEQgRSBDIEUgRiBHIEggSSBHIEkgSiBLIEwgTSBLIE0gTiBPIFAgUSBPIFEgUiBTIFQgVSBTIFUgViBXIFggWSBXIFkgWiBbIFwgXSBbIF0gXiBfIGAgYSBfIGEgYiBjIGQgZSBjIGUgZiBnIGggaSBnIGkgaiBrIGwgbSBrIG0gbiBvIHAgcSBvIHEgciBzIHQgdSBzIHUgdiB3IHggeSB3IHkgeiB7IHwgfSB7IH0gfiB/IIAggSB/IIEggiCDIIQghSCDIIUghiCHIIggiSCHIIkgiiCLIIwgjSCLII0gjiCPIJAgkSCPIJEgkiCTIJQglSCTIJUgliCXIJggmSCXIJkgmiCbIJwgnSCbIJ0gniCfIKAgoSCfIKEgoiCjIKQgpSCjIKUgpiCnIKggqSCnIKkgqiCrIKwgrSCrIK0griCvILAgsSCyILMgtCC1ILYgtyC4ILkguiC7ILwgvSC+IL8gwCDBIMIgwyDEIMUgxiDHIMggySDHIMkgyiDLIMwgzSDLIM0gziDPINAg0SDPINEg0iDTINQg1SDTINUg1iDXINgg2SDXINkg2iDbINwg3SDbIN0g3iDfIOAg4SDfIOEg4iDjIOQg5SDjIOUg5iDnIOgg6SDnIOkg6iDrIOwg7SDrIO0g7iDvIPAg8SDvIPEg8iDzIPQg9SDzIPUg9iD3IPgg+SD3IPkg+iD7IPwg/SD7IP0g/iD/IAAhASH/IAEhAiEDIQQhBSEDIQUhBiEHIQghCSEHIQkhCiELIQwhDSELIQ0hDiEPIRAhESERIRIhEyETIRQhFSEVIRYhFyEXIRghGSEZIRohGyEbIRwhHSEdIR4hDyEPIREhEyETIRUhFyEXIRkhGyEbIR0hDyEPIRMhFyEXIRshDyEfISAhISEhISIhIyEjISQhJSElISYhJyEnISghKSEpISohKyErISwhLSEtIS4hHyEfISEhIyEjISUhJyEnISkhKyErIS0hHyEfISMhJyEnISshHyEvITAhMSEvITEhMiEzITQhNSEzITUhNiE3ITghOSE3ITkhOiE7ITwhPSE7IT0hPiE/IUAhQSE/IUEhQiFDIUQhRSFDIUUhRiFHIUghSSFHIUkhSiFLIUwhTSFLIU0hTiFPIVAhUSFPIVEhUiFTIVQhVSFTIVUhViFXIVghWSFXIVkhWiFbIVwhXSFbIV0hXiFfIWAhYSFfIWEhYiFjIWQhZSFjIWUhZiFnIWghaSFnIWkhaiFrIWwhbSFrIW0hbiFvIXAhcSFxIXIhcyFzIXQhdSF1IXYhdyF3IXgheSF5IXoheyF7IXwhfSF9IX4hbyFvIXEhcyFzIXUhdyF3IXkheyF7IX0hbyFvIXMhdyF3IXshbyF/IYAhgSGBIYIhgyGDIYQhhSGFIYYhhyGHIYghiSGJIYohiyGLIYwhjSGNIY4hfyF/IYEhgyGDIYUhhyGHIYkhiyGLIY0hfyF/IYMhhyGHIYshfyGPIZAhkSGPIZEhkiGTIZQhlSGTIZUhliGXIZghmSGXIZkhmiGbIZwhnSGbIZ0hniGfIaAhoSGfIaEhoiGjIaQhpSGjIaUhpiGnIaghqSGnIakhqiGrIawhrSGrIa0hriGvIbAhsSGvIbEhsiGzIbQhtSGzIbUhtiG3IbghuSG3IbkhuiG7IbwhvSG7Ib0hviG/IcAhwSG/IcEhwiHDIcQhxSHDIcUhxiHHIcghySHHIckhyiHLIcwhzSHLIc0hziHPIdAh0SHRIdIh0yHTIdQh1SHVIdYh1yHXIdgh2SHZIdoh2yHbIdwh3SHdId4hzyHPIdEh0yHTIdUh1yHXIdkh2yHbId0hzyHPIdMh1yHXIdshzyHfIeAh4SHhIeIh4yHjIeQh5SHlIeYh5yHnIegh6SHpIeoh6yHrIewh7SHtIe4h3yHfIeEh4yHjIeUh5yHnIekh6yHrIe0h3yHfIeMh5yHnIesh3yHvIfAh8SHvIfEh8iHzIfQh9SHzIfUh9iH3Ifgh+SH3Ifkh+iH7Ifwh/SH7If0h/iH/IQAiASL/IQEiAiIDIgQiBSIDIgUiBiIHIggiCSIHIgkiCiILIgwiDSILIg0iDiIPIhAiESIPIhEiEiITIhQiFSITIhUiFiIXIhgiGSIXIhkiGiIbIhwiHSIbIh0iHiIfIiAiISIfIiEiIiIjIiQiJSIjIiUiJiInIigiKSInIikiKiIrIiwiLSIrIi0iLiIvIjAiMSIvIjEiMiIzIjQiNSIzIjUiNiI3IjgiOSI3IjkiOiI7IjwiPSI7Ij0iPiI/IkAiQSI/IkEiQiJDIkQiRSJDIkUiRiJHIkgiSSJHIkkiSiJLIkwiTSJLIk0iTiJPIlAiUSJPIlEiUiJTIlQiVSJTIlUiViJXIlgiWSJXIlkiWiJbIlwiXSJbIl0iXiJfImAiYSJfImEiYiJjImQiZSJjImUiZiJnImgiaSJpImoiayJrImwibSJtIm4ibyJvInAicSJxInIicyJzInQidSJ1InYiZyJnImkiayJrIm0ibyJvInEicyJzInUiZyJnImsibyJvInMiZyJ3IngieSJ5InoieyJ7InwifSJ9In4ifyJ/IoAigSKBIoIigyKDIoQihSKFIoYidyJ3InkieyJ7In0ifyJ/IoEigyKDIoUidyJ3InsifyJ/IoMidyKHIogiiSKHIokiiiKLIowijSKLIo0ijiKPIpAikSKPIpEikiKTIpQilSKTIpUiliKXIpgimSKXIpkimiKbIpwinSKbIp0iniKfIqAioSKfIqEioiKjIqQipSKjIqUipiKnIqgiqSKnIqkiqiKrIqwirSKrIq0iriKvIrAisSKvIrEisiKzIrQitSKzIrUitiK3IrgiuSK3IrkiuiK7IrwivSK7Ir0iviK/IsAiwSK/IsEiwiLDIsQixSLDIsUixiLHIsgiySLKIssizCLNIs4izyLQItEi0iLTItQi1SLWItci2CLZItoi2yLcIt0i3iLfIuAi4SLiIuMi5CLlIuYi5yLoIuki6iLrIuwi7SLuIu8i8CLxIvIi8yL0IvUi9iL3Ivgi+SL6Ivsi/CL9Iv4i/yIAIwEjAiMDIwQjBSMDIwUjBiMHIwgjCSMHIwkjCiMLIwwjDSMLIw0jDiMPIxAjESMPIxEjEiMTIxQjFSMTIxUjFiMXIxgjGSMXIxkjGiMbIxwjHSMbIx0jHiMfIyAjISMfIyEjIiMjIyQjJSMjIyUjJiMnIygjKSMnIykjKiMrIywjLSMrIy0jLiMvIzAjMSMvIzEjMiMzIzQjNSMzIzUjNiM3IzgjOSM3IzkjOiM7IzwjPSM7Iz0jPiM/I0AjQSM/I0EjQiNDI0QjRSNDI0UjRiNHI0gjSSNHI0kjSiNLI0wjTSNLI00jTiNPI1AjUSNPI1EjUiNTI1QjVSNTI1UjViNXI1gjWSNXI1kjWiNbI1wjXSNbI10jXiNfI2AjYSNfI2EjYiNjI2QjZSNjI2UjZiNnI2gjaSNnI2kjaiNrI2wjbSNrI20jbiNvI3AjcSNvI3EjciNzI3QjdSNzI3UjdiN3I3gjeSN3I3kjeiN7I3wjfSN7I30jfiN/I4AjgSN/I4EjgiODI4QjhSODI4UjhiOHI4gjiSOHI4kjiiOLI4wjjSOLI40jjiOPI5AjkSORI5IjkyOTI5QjlSOVI5YjjyOPI5EjkyOTI5UjjyOXI5gjmSOXI5kjmiObI5wjnSObI50jniOfI6AjoSOfI6EjoiOjI6QjpSOjI6UjpiOnI6gjqSOnI6kjqiOrI6wjrSOrI60jriOvI7AjsSOvI7EjsiOzI7QjtSOzI7UjtiO3I7gjuSO3I7kjuiO7I7wjvSO7I70jviO/I8AjwSO/I8EjwiPDI8QjxSPDI8UjxiPHI8gjySPHI8kjyiPLI8wjzSPLI80jziPPI9Aj0SPPI9Ej0iPTI9Qj1SPVI9Yj1yPXI9gj2SPZI9oj0yPTI9Uj1yPXI9kj0yPbI9wj3SPeI98j4CPhI+Ij4yPkI+Uj5iPnI+gj6SPqI+sj7CPtI+4j7yPwI/Ej8iPzI/Qj9SP2I/cj+CP5I/oj+yP8I/0j/iP/IwAkASQCJAMkBCQFJAYkByQIJAkkCiQLJAwkDSQLJA0kDiQPJBAkESQPJBEkEiQTJBQkFSQTJBUkFiQXJBgkGSQXJBkkGiQbJBwkHSQbJB0kHiQfJCAkISQfJCEkIiQjJCQkJSQjJCUkJiQnJCgkKSQnJCkkKiQrJCwkLSQrJC0kLiQvJDAkMSQvJDEkMiQzJDQkNSQzJDUkNiQ3JDgkOSQ3JDkkOiQ7JDwkPSQ7JD0kPiQ/JEAkQSQ/JEEkQiRDJEQkRSRDJEUkRiRHJEgkSSRHJEkkSiRLJEwkTSRLJE0kTiRPJFAkUSRPJFEkUiRTJFQkVSRTJFUkViRXJFgkWSRXJFkkWiRbJFwkXSRbJF0kXiRfJGAkYSRfJGEkYiRjJGQkZSRjJGUkZiRnJGgkaSRnJGkkaiRrJGwkbSRrJG0kbiRvJHAkcSRxJHIkcyRzJHQkdSR1JHYkbyRvJHEkcyRzJHUkbyR3JHgkeSR3JHkkeiR7JHwkfSR7JH0kfiR/JIAkgSR/JIEkgiSDJIQkhSSDJIUkhiSHJIgkiSSHJIkkiiSLJIwkjSSLJI0kjiSPJJAkkSSPJJEkkiSTJJQklSSVJJYklySXJJgkmSSZJJokkySTJJUklySXJJkkkySbJJwknSSeJJ8koCShJKIkoySkJKUkpiSnJKgkqSSqJKskrCStJK4krySwJLEksiSzJLQktSS2JLckuCS5JLokuyS8JL0kviS/JMAkwSS/JMEkwiTDJMQkxSTDJMUkxiTHJMgkySTHJMkkyiTLJMwkzSTLJM0kziTPJNAk0STPJNEk0iTTJNQk1STTJNUk1iTXJNgk2STXJNkk2iTbJNwk3STbJN0k3iTfJOAk4STfJOEk4iTjJOQk5STjJOUk5iTnJOgk6STnJOkk6iTrJOwk7STrJO0k7iTvJPAk8STvJPEk8iTzJPQk9STzJPUk9iT3JPgk+ST3JPkk+iT7JPwk/ST7JP0k/iT/JAAlASX/JAElAiUDJQQlBSUDJQUlBiUHJQglCSUHJQklCiULJQwlDSULJQ0lDiUPJRAlESUPJRElEiUTJRQlFSUTJRUlFiUXJRglGSUXJRklGiUbJRwlHSUdJR4lHyUfJSAlISUhJSIlGyUbJR0lHyUfJSElGyUjJSQlJSUjJSUlJiUnJSglKSUnJSklKiUrJSwlLSUrJS0lLiUvJTAlMSUvJTElMiUzJTQlNSUzJTUlNiU3JTglOSU3JTklOiU7JTwlPSU7JT0lPiU/JUAlQSVBJUIlQyVDJUQlRSVFJUYlPyU/JUElQyVDJUUlPyVHJUglSSVJJUolSyVLJUwlTSVNJU4lRyVHJUklSyVLJU0lRyVPJVAlUSVRJVIlUyVTJVQlVSVVJVYlTyVPJVElUyVTJVUlTyVXJVglWSVXJVklWiVbJVwlXSVbJV0lXiVfJWAlYSVfJWElYiVjJWQlZSVjJWUlZiVnJWglaSVnJWklaiVrJWwlbSVrJW0lbiVvJXAlcSVvJXElciVzJXQldSVzJXUldiV3JXgleSV5JXoleyV7JXwlfSV9JX4ldyV3JXkleyV7JX0ldyV/JYAlgSWBJYIlgyWDJYQlhSWFJYYlfyV/JYElgyWDJYUlfyWHJYgliSWHJYkliiWLJYwljSWLJY0ljiWPJZAlkSWPJZElkiWTJZQllSWTJZUlliWXJZglmSWXJZklmiWbJZwlnSWbJZ0lniWfJaAloSWfJaEloiWjJaQlpSWjJaUlpiWnJaglqSWpJaolqyWrJawlrSWtJa4lpyWnJaklqyWrJa0lpyWvJbAlsSWxJbIlsyWzJbQltSW1JbYlryWvJbElsyWzJbUlryW3JbgluSW3JbkluiW7JbwlvSW7Jb0lviW/JcAlwSW/JcElwiXDJcQlxSXDJcUlxiXHJcglySXHJcklyiXLJcwlzSXLJc0lziXPJdAl0SXPJdEl0iXTJdQl1SXTJdUl1iXXJdgl2SXZJdol2yXbJdwl1yXZJdsl1yXdJd4l3yXfJeAl4SXhJeIl3SXfJeEl3SXjJeQl5SXjJeUl5iXnJegl6SXnJekl6iXrJewl7SXrJe0l7iXvJfAl8SXvJfEl8iXzJfQl9SXzJfUl9iX3Jfgl+SX3Jfkl+iX7Jfwl/SX9Jf4l/yX/JQAmASYBJgImAyYDJgQmBSYFJgYmByYHJggmCSYJJgom+yX7Jf0l/yX/JQEmAyYDJgUmByYHJgkm+yX7Jf8lAyYDJgcm+yULJgwmDSYNJg4mDyYPJhAmESYRJhImEyYTJhQmFSYVJhYmFyYXJhgmGSYZJhomCyYLJg0mDyYPJhEmEyYTJhUmFyYXJhkmCyYLJg8mEyYTJhcmCyYbJhwmHSYbJh0mHiYfJiAmISYfJiEmIiYjJiQmJSYjJiUmJiYnJigmKSYnJikmKiYrJiwmLSYrJi0mLiYvJjAmMSYvJjEmMiYzJjQmNSYzJjUmNiY3JjgmOSY3JjkmOiY7JjwmPSY7Jj0mPiY/JkAmQSY/JkEmQiZDJkQmRSZDJkUmRiZHJkgmSSZHJkkmSiZLJkwmTSZLJk0mTiZPJlAmUSZPJlEmUiZTJlQmVSZTJlUmViZXJlgmWSZXJlkmWiZbJlwmXSZdJl4mXyZfJmAmYSZhJmImWyZbJl0mXyZfJmEmWyZjJmQmZSZlJmYmZyZnJmgmaSZpJmomYyZjJmUmZyZnJmkmYyZrJmwmbSZrJm0mbiZvJnAmcSZvJnEmciZzJnQmdSZzJnUmdiZ3JngmeSZ3JnkmeiZ7JnwmfSZ7Jn0mfiZ/JoAmgSZ/JoEmgiaDJoQmhSaDJoUmhiaHJogmiSaHJokmiiaLJowmjSaNJo4mjyaPJpAmkSaRJpImiyaLJo0mjyaPJpEmiyaTJpQmlSaVJpYmlyaXJpgmmSaZJpomkyaTJpUmlyaXJpkmkyabJpwmnSabJp0mniafJqAmoSafJqEmoiajJqQmpSajJqUmpianJqgmqSanJqkmqiarJqwmrSarJq0mriavJrAmsSavJrEmsiazJrQmtSazJrUmtia3JrgmuSa3Jrkmuia7JrwmvSa9Jr4mvya/JsAmwSbBJsImuya7Jr0mvya/JsEmuybDJsQmxSbFJsYmxybHJsgmySbJJsomwybDJsUmxybHJskmwybLJswmzSbLJs0mzibPJtAm0SbPJtEm0ibTJtQm1SbTJtUm1ibXJtgm2SbXJtkm2ibbJtwm3SbbJt0m3ibfJuAm4SbfJuEm4ibjJuQm5SbjJuUm5ibnJugm6SbnJukm6ibrJuwm7SbtJu4m7ybvJvAm6ybtJu8m6ybxJvIm8ybzJvQm9Sb1JvYm8SbzJvUm8Sb3Jvgm+Sb3Jvkm+ib7Jvwm/Sb7Jv0m/ib/JgAnASf/JgEnAicDJwQnBScDJwUnBicHJwgnCScHJwknCicLJwwnDScLJw0nDicPJxAnEScRJxInEycTJxQnFScVJxYnFycXJxgnGScZJxonGycbJxwnHScdJx4nDycPJxEnEycTJxUnFycXJxknGycbJx0nDycPJxMnFycXJxsnDycfJyAnISchJyInIycjJyQnJSclJyYnJycnJygnKScpJyonKycrJywnLSctJy4nHycfJyEnIycjJyUnJycnJyknKycrJy0nHycfJyMnJycnJysnHycvJzAnMScvJzEnMiczJzQnNSczJzUnNic3JzgnOSc3JzknOic7JzwnPSc7Jz0nPic/J0AnQSc/J0EnQidDJ0QnRSdDJ0UnRidHJ0gnSSdHJ0knSidLJ0wnTSdLJ00nTidPJ1AnUSdPJ1EnUidTJ1QnVSdTJ1UnVidXJ1gnWSdXJ1knWidbJ1wnXSdbJ10nXidfJ2AnYSdfJ2EnYidjJ2QnZSdjJ2UnZidnJ2gnaSdnJ2knaidrJ2wnbSdrJ20nbidvJ3AncSdvJ3EncidzJ3QndSdzJ3Undid3J3gneSd3J3kneid7J3wnfSd7J30nfid/J4AngSd/J4EngieDJ4QnhSeDJ4UnhieHJ4gniSeHJ4kniieLJ4wnjSeLJ40njiePJ5AnkSePJ5EnkieTJ5QnlSeTJ5UnlieXJ5gnmSeXJ5knmiebJ5wnnSebJ50nniefJ6AnoSefJ6EnoiejJ6QnpSejJ6UnpienJ6gnqSenJ6knqierJ6wnrSerJ60nrievJ7AnsSevJ7EnsiezJ7QntSezJ7Untie3J7gnuSe3J7knuie7J7wnvSe7J70nvie/J8AnwSe/J8EnwifDJ8QnxSfDJ8UnxifHJ8gnySfHJ8knyifLJ8wnzSfLJ80nzifPJ9An0SfPJ9En0ifTJ9Qn1SfTJ9Un1ifXJ9gn2SfXJ9kn2ifbJ9wn3SfbJ90n3iffJ+An4SffJ+En4ifjJ+Qn5SfjJ+Un5ifnJ+gn6SfnJ+kn6ifrJ+wn7SfrJ+0n7ifvJ/An8SfvJ/En8ifzJ/Qn9SfzJ/Un9if3J/gn+Sf3J/kn+if7J/wn/Sf7J/0n/if/JwAoASj/JwEoAigDKAQoBSgDKAUoBigHKAgoCSgHKAkoCigLKAwoDSgLKA0oDigPKBAoESgPKBEoEigTKBQoFSgTKBUoFigXKBgoGSgXKBkoGigbKBwoHSgbKB0oHigfKCAoISgfKCEoIigjKCQoJSgjKCUoJignKCgoKSgnKCkoKigrKCwoLSgrKC0oLigvKDAoMSgvKDEoMigzKDQoNSgzKDUoNig3KDgoOSg3KDkoOig7KDwoPSg7KD0oPig/KEAoQSg/KEEoQihDKEQoRShDKEUoRihHKEgoSShHKEkoSihLKEwoTShLKE0oTihPKFAoUShPKFEoUihTKFQoVShTKFUoVihXKFgoWShXKFkoWihbKFwoXShbKF0oXihfKGAoYShfKGEoYihjKGQoZShjKGUoZihnKGgoaShnKGkoaihrKGwobShrKG0obihvKHAocShvKHEocihzKHQodShzKHUodih3KHgoeSh3KHkoeih7KHwofSh7KH0ofih/KIAogSh/KIEogiiDKIQohSiDKIUohiiHKIgoiSiHKIkoiiiLKIwojSiLKI0ojiiPKJAokSiSKJMolCiVKJYolyiYKJkomiibKJwonSieKJ8ooCihKKIooyikKKUopiinKKgoqSiqKKsorCitKK4oryiwKLEosiizKLQotSi2KLcouCi5KLoouyi8KL0ovii/KMAowSi/KMEowijDKMQoxSjDKMUoxijHKMgoySjHKMkoyijLKMwozSjLKM0ozijPKNAo0SjPKNEo0ijTKNQo1SjTKNUo1ijXKNgo2SjXKNko2ijbKNwo3SjbKN0o3ijfKOAo4SjfKOEo4ijjKOQo5SjjKOUo5ijnKOgo6SjnKOko6ijrKOwo7SjrKO0o7ijvKPAo8SjvKPEo8ijzKPQo9SjzKPUo9ij3KPgo+Sj3KPko+ij7KPwo/Sj7KP0o/ij/KAApASn/KAEpAikDKQQpBSkDKQUpBikHKQgpCSkHKQkpCikLKQwpDSkLKQ0pDikPKRApESkPKREpEikTKRQpFSkTKRUpFikXKRgpGSkXKRkpGikbKRwpHSkbKR0pHikfKSApISkfKSEpIikjKSQpJSklKSYpJyknKSgpKSkpKSopIykjKSUpJyknKSkpIykrKSwpLSkrKS0pLikvKTApMSkvKTEpMikzKTQpNSkzKTUpNik3KTgpOSk3KTkpOik7KTwpPSk7KT0pPik/KUApQSk/KUEpQilDKUQpRSlDKUUpRilHKUgpSSlJKUopSylLKUwpTSlNKU4pRylHKUkpSylLKU0pRylPKVApUSlPKVEpUilTKVQpVSlTKVUpVilXKVgpWSlXKVkpWilbKVwpXSlbKV0pXilfKWApYSlfKWEpYiljKWQpZSljKWUpZilnKWgpaSlnKWkpailrKWwpbSlrKW0pbilvKXApcSlvKXEpcilzKXQpdSlzKXUpdil3KXgpeSl3KXkpeil7KXwpfSl7KX0pfil/KYApgSl/KYEpgimDKYQphSmDKYUphimHKYgpiSmHKYkpiimLKYwpjSmLKY0pjimPKZApkSmPKZEpkimTKZQplSmTKZUplimXKZgpmSmXKZkpmimbKZwpnSmbKZ0pnimfKaApoSmfKaEpoimjKaQppSmjKaUppimnKagpqSmnKakpqimrKawprSmrKa0primvKbApsSmvKbEpsimzKbQptSmzKbUptim3KbgpuSm3Kbkpuim7KbwpvSm7Kb0pvim/KcApwSm/KcEpwinDKcQpxSnDKcUpxinHKcgpySnHKckpyinLKcwpzSnLKc0pzinPKdAp0SnPKdEp0inTKdQp1SnTKdUp1inXKdgp2SnXKdkp2inbKdwp3SnbKd0p3infKeAp4SnfKeEp4injKeQp5SnjKeUp5innKegp6SnnKekp6inrKewp7SnrKe0p7invKfAp8SnvKfEp8inzKfQp9SnzKfUp9in3Kfgp+Sn3Kfkp+in7Kfwp/Sn7Kf0p/in/KQAqASr/KQEqAioDKgQqBSoDKgUqBioHKggqCSoHKgkqCioLKgwqDSoLKg0qDioPKhAqESoPKhEqEioTKhQqFSoTKhUqFioXKhgqGSoXKhkqGiobKhwqHSobKh0qHiofKiAqISofKiEqIiojKiQqJSojKiUqJionKigqKSonKikqKiorKiwqLSorKi0qLiovKjAqMSovKjEqMiozKjQqNSozKjUqNio3KjgqOSo3KjkqOio7KjwqPSo7Kj0qPio/KkAqQSo/KkEqQipDKkQqRSpDKkUqRipHKkgqSSpHKkkqSipLKkwqTSpLKk0qTipPKlAqUSpPKlEqUipTKlQqVSpTKlUqVipXKlgqWSpXKlkqWipbKlwqXSpbKl0qXipfKmAqYSpfKmEqYipjKmQqZSpjKmUqZipnKmgqaSpnKmkqaiprKmwqbSprKm0qbipvKnAqcSpxKnIqcypzKnQqdSp1KnYqdyp3KngqeSp5Knoqeyp7KnwqfSp9Kn4qfyp/KoAqgSqBKoIqgyqDKoQqhSqFKoYqhyqHKogqiSqJKooqiyqLKowqjSqNKo4qbypvKnEqcypzKnUqdyp3Knkqeyp7Kn0qfyp/KoEqgyqDKoUqhyqHKokqiyqLKo0qbypvKnMqdyp3Knsqfyp/KoMqhyqHKosqbypvKncqfyp/KocqbyqPKpAqkSqRKpIqkyqTKpQqlSqVKpYqlyqXKpgqmSqZKpoqmyqbKpwqnSqdKp4qnyqfKqAqoSqhKqIqoyqjKqQqpSqlKqYqpyqnKqgqqSqpKqoqqyqrKqwqrSqtKq4qjyqPKpEqkyqTKpUqlyqXKpkqmyqbKp0qnyqfKqEqoyqjKqUqpyqnKqkqqyqrKq0qjyqPKpMqlyqXKpsqnyqfKqMqpyqnKqsqjyqPKpcqnyqfKqcqjyqvKrAqsSqvKrEqsiqzKrQqtSqzKrUqtiq3KrgquSq3Krkquiq7KrwqvSq7Kr0qviq/KsAqwSq/KsEqwirDKsQqxSrDKsUqxirHKsgqySrHKskqyirLKswqzSrLKs0qzirPKtAq0SrPKtEq0irTKtQq1SrTKtUq1irXKtgq2SrXKtkq2irbKtwq3SrbKt0q3irfKuAq4SrfKuEq4irjKuQq5SrjKuUq5irnKugq6SrnKukq6irrKuwq7SrrKu0q7irvKvAq8SrvKvEq8irzKvQq9SrzKvUq9ir3Kvgq+Sr3Kvkq+ir7Kvwq/Sr7Kv0q/ir/KgArASv/KgErAisDKwQrBSsDKwUrBisHKwgrCSsHKwkrCisLKwwrDSsLKw0rDisPKxArESsPKxErEisTKxQrFSsTKxUrFisXKxgrGSsXKxkrGisbKxwrHSsbKx0rHisfKyArISsfKyErIisjKyQrJSsjKyUrJisnKygrKSsnKykrKisrKywrLSsrKy0rLisvKzArMSsxKzIrMyszKzQrNSs1KzYrNys3KzgrOSs5KzorOys7KzwrPSs9Kz4rPys/K0ArQStBK0IrQytDK0QrRStFK0YrRytHK0grSStJK0orSytLK0wrTStNK04rLysvKzErMyszKzUrNys3KzkrOys7Kz0rPys/K0ErQytDK0UrRytHK0krSytLK00rLysvKzMrNys3KzsrPys/K0MrRytHK0srLysvKzcrPys/K0crLytPK1ArUStRK1IrUytTK1QrVStVK1YrVytXK1grWStZK1orWytbK1wrXStdK14rXytfK2ArYSthK2IrYytjK2QrZStlK2YrZytnK2graStpK2oraytrK2wrbSttK24rTytPK1ErUytTK1UrVytXK1krWytbK10rXytfK2ErYytjK2UrZytnK2kraytrK20rTytPK1MrVytXK1srXytfK2MrZytnK2srTytPK1crXytfK2crTytvK3ArcStvK3ErcitzK3QrdStzK3Urdit3K3greSt3K3kreit7K3wrfSt7K30rfit/K4ArgSt/K4ErgiuDK4QrhSuDK4UrhiuHK4griSuHK4kriiuLK4wrjSuLK40rjiuPK5ArkSuPK5ErkiuTK5QrlSuTK5UrliuXK5grmSuXK5krmiubK5wrnSubK50rniufK6AroSufK6EroiujK6QrpSujK6UrpiunK6grqSunK6krqiurK6wrrSurK60rriuvK7ArsSuvK7ErsiuzK7QrtSuzK7Urtiu3K7gruSu3K7kruiu7K7wrvSu7K70rviu/K8ArwSu/K8ErwivDK8QrxSvDK8UrxivHK8grySvHK8kryivLK8wrzSvLK80rzivPK9Ar0SvPK9Er0ivTK9Qr1SvTK9Ur1ivXK9gr2SvXK9kr2ivbK9wr3SvbK90r3ivfK+Ar4SvfK+Er4ivjK+Qr5SvjK+Ur5ivnK+gr6SvnK+kr6ivrK+wr7SvrK+0r7ivvK/Ar8SvxK/Ir8yvzK/Qr9Sv1K/Yr9yv3K/gr+Sv5K/or+yv7K/wr/Sv9K/4r/yv/KwAsASwBLAIsAywDLAQsBSwFLAYsBywHLAgsCSwJLAosCywLLAwsDSwNLA4s7yvvK/Er8yvzK/Ur9yv3K/kr+yv7K/0r/yv/KwEsAywDLAUsBywHLAksCywLLA0s7yvvK/Mr9yv3K/sr/yv/KwMsBywHLAss7yvvK/cr/yv/Kwcs7ysPLBAsESwRLBIsEywTLBQsFSwVLBYsFywXLBgsGSwZLBosGywbLBwsHSwdLB4sHywfLCAsISwhLCIsIywjLCQsJSwlLCYsJywnLCgsKSwpLCosKywrLCwsLSwtLC4sDywPLBEsEywTLBUsFywXLBksGywbLB0sHywfLCEsIywjLCUsJywnLCksKywrLC0sDywPLBMsFywXLBssHywfLCMsJywnLCssDywPLBcsHywfLCcsDywvLDAsMSwvLDEsMiwzLDQsNSwzLDUsNiw3LDgsOSw3LDksOiw7LDwsPSw7LD0sPiw/LEAsQSw/LEEsQixDLEQsRSxDLEUsRixHLEgsSSxHLEksSixLLEwsTSxLLE0sTixPLFAsUSxPLFEsUixTLFQsVSxTLFUsVixXLFgsWSxXLFksWixbLFwsXSxbLF0sXixfLGAsYSxfLGEsYixjLGQsZSxjLGUsZixnLGgsaSxnLGksaixrLGwsbSxrLG0sbixvLHAscSxvLHEscixzLHQsdSxzLHUsdix3LHgseSx3LHkseix7LHwsfSx7LH0sfix/LIAsgSx/LIEsgiyDLIQshSyDLIUshiyHLIgsiSyHLIksiiyLLIwsjSyLLI0sjiyPLJAskSyPLJEskiyTLJQslSyTLJUsliyXLJgsmSyXLJksmiybLJwsnSybLJ0sniyfLKAsoSyfLKEsoiyjLKQspSyjLKUspiynLKgsqSynLKksqiyrLKwsrSyrLK0sriyvLLAssSyxLLIssyyzLLQstSy1LLYstyy3LLgsuSy5LLosuyy7LLwsvSy9LL4svyy/LMAswSzBLMIswyzDLMQsxSzFLMYsxyzHLMgsySzJLMosyyzLLMwszSzNLM4sryyvLLEssyyzLLUstyy3LLksuyy7LL0svyy/LMEswyzDLMUsxyzHLMksyyzLLM0sryyvLLMstyy3LLssvyy/LMMsxyzHLMssryyvLLcsvyy/LMcsryzPLNAs0SzRLNIs0yzTLNQs1SzVLNYs1yzXLNgs2SzZLNos2yzbLNws3SzdLN4s3yzfLOAs4SzhLOIs4yzjLOQs5SzlLOYs5yznLOgs6SzpLOos6yzrLOws7SztLO4szyzPLNEs0yzTLNUs1yzXLNks2yzbLN0s3yzfLOEs4yzjLOUs5yznLOks6yzrLO0szyzPLNMs1yzXLNss3yzfLOMs5yznLOsszyzPLNcs3yzfLOcszyzvLPAs8SzvLPEs8izzLPQs9SzzLPUs9iz3LPgs+Sz3LPks+iz7LPws/Sz7LP0s/iz/LAAtAS3/LAEtAi0DLQQtBS0DLQUtBi0HLQgtCS0HLQktCi0LLQwtDS0LLQ0tDi0PLRAtES0PLREtEi0TLRQtFS0TLRUtFi0XLRgtGS0XLRktGi0bLRwtHS0bLR0tHi0fLSAtIS0fLSEtIi0jLSQtJS0jLSUtJi0nLSgtKS0nLSktKi0rLSwtLS0rLS0tLi0vLTAtMS0vLTEtMi0zLTQtNS0zLTUtNi03LTgtOS03LTktOi07LTwtPS07LT0tPi0/LUAtQS0/LUEtQi1DLUQtRS1DLUUtRi1HLUgtSS1HLUktSi1LLUwtTS1LLU0tTi1PLVAtUS1PLVEtUi1TLVQtVS1TLVUtVi1XLVgtWS1XLVktWi1bLVwtXS1bLV0tXi1fLWAtYS1fLWEtYi1jLWQtZS1jLWUtZi1nLWgtaS1nLWktai1rLWwtbS1rLW0tbi1vLXAtcS1vLXEtci1zLXQtdS1zLXUtdi13LXgteS13LXktei17LXwtfS17LX0tfi1/LYAtgS1/LYEtgi2DLYQthS2DLYUthi2HLYgtiS2JLYotiy2LLYwtjS2NLY4tjy2PLZAtkS2RLZItky2TLZQtlS2VLZYthy2HLYktiy2LLY0tjy2PLZEtky2TLZUthy2HLYstjy2PLZMthy2XLZgtmS2ZLZotmy2bLZwtnS2dLZ4tny2fLaAtoS2hLaItoy2jLaQtpS2lLaYtly2XLZktmy2bLZ0tny2fLaEtoy2jLaUtly2XLZstny2fLaMtly2nLagtqS2nLaktqi2rLawtrS2rLa0tri2vLbAtsS2vLbEtsi2zLbQttS2zLbUtti23LbgtuS23Lbktui27LbwtvS27Lb0tvi2/LcAtwS2/LcEtwi3DLcQtxS3DLcUtxi3HLcgtyS3HLcktyi3LLcwtzS3LLc0tzi3PLdAt0S3PLdEt0i3TLdQt1S3TLdUt1i3XLdgt2S3XLdkt2i3bLdwt3S3bLd0t3i3fLeAt4S3fLeEt4i3jLeQt5S3jLeUt5i3nLegt6S3pLeot6y3rLewt7S3tLe4t7y3vLfAt8S3xLfIt8y3zLfQt9S31LfYt9y33Lfgt+S35Lfot+y37Lfwt/S39Lf4t/y3/LQAuAS4BLgIuAy4DLgQuBS4FLgYu5y3nLekt6y3rLe0t7y3vLfEt8y3zLfUt9y33Lfkt+y37Lf0t/y3/LQEuAy4DLgUu5y3nLest7y3vLfMt9y33Lfst/y3/LQMu5y3nLe8t9y33Lf8t5y0HLgguCS4JLgouCy4LLgwuDS4NLg4uDy4PLhAuES4RLhIuEy4TLhQuFS4VLhYuFy4XLhguGS4ZLhouGy4bLhwuHS4dLh4uHy4fLiAuIS4hLiIuIy4jLiQuJS4lLiYuBy4HLgkuCy4LLg0uDy4PLhEuEy4TLhUuFy4XLhkuGy4bLh0uHy4fLiEuIy4jLiUuBy4HLgsuDy4PLhMuFy4XLhsuHy4fLiMuBy4HLg8uFy4XLh8uBy4nLiguKS4nLikuKi4rLiwuLS4rLi0uLi4vLjAuMS4vLjEuMi4zLjQuNS4zLjUuNi43LjguOS43LjkuOi47LjwuPS47Lj0uPi4/LkAuQS4/LkEuQi5DLkQuRS5DLkUuRi5HLkguSS5HLkkuSi5LLkwuTS5LLk0uTi5PLlAuUS5PLlEuUi5TLlQuVS5TLlUuVi5XLlguWS5XLlkuWi5bLlwuXS5bLl0uXi5fLmAuYS5fLmEuYi5jLmQuZS5jLmUuZi5nLmguaS5nLmkuai5rLmwubS5rLm0ubi5vLnAucS5vLnEuci5zLnQudS5zLnUudi53LngueS53Lnkuei57LnwufS57Ln0ufi5/LoAugS5/LoEugi6DLoQuhS6DLoUuhi6HLoguiS6HLokuii6LLowujS6LLo0uji6PLpAukS6PLpEuki6TLpQulS6TLpUuli6XLpgumS6XLpkumi6bLpwunS6bLp0uni6fLqAuoS6fLqEuoi6jLqQupS6jLqUupi6nLqguqS6nLqkuqi6rLqwurS6rLq0uri6vLrAusS6vLrEusi6zLrQutS6zLrUuti63LrguuS63Lrkuui67LrwuvS67Lr0uvi6/LsAuwS7BLsIuwy7DLsQuxS7FLsYuxy7HLsguyS7JLsouyy7LLswuzS7NLs4uvy6/LsEuwy7DLsUuxy7HLskuyy7LLs0uvy6/LsMuxy7HLssuvy7PLtAu0S7RLtIu0y7TLtQu1S7VLtYu1y7XLtgu2S7ZLtou2y7bLtwu3S7dLt4uzy7PLtEu0y7TLtUu1y7XLtku2y7bLt0uzy7PLtMu1y7XLtsuzy7fLuAu4S7fLuEu4i7jLuQu5S7jLuUu5i7nLugu6S7nLuku6i7rLuwu7S7rLu0u7i7vLvAu8S7vLvEu8i7zLvQu9S7zLvUu9i73Lvgu+S73Lvku+i77Lvwu/S77Lv0u/i7/LgAvAS//LgEvAi8DLwQvBS8DLwUvBi8HLwgvCS8HLwkvCi8LLwwvDS8LLw0vDi8PLxAvES8PLxEvEi8TLxQvFS8TLxUvFi8XLxgvGS8XLxkvGi8bLxwvHS8bLx0vHi8fLyAvIS8hLyIvIy8jLyQvJS8lLyYvJy8nLygvKS8pLyovKy8rLywvLS8tLy4vLy8vLzAvMS8xLzIvMy8zLzQvNS81LzYvNy83LzgvOS85LzovOy87LzwvPS89Lz4vHy8fLyEvIy8jLyUvJy8nLykvKy8rLy0vLy8vLzEvMy8zLzUvNy83LzkvOy87Lz0vHy8fLyMvJy8nLysvLy8vLzMvNy83LzsvHy8fLycvLy8vLzcvHy8/L0AvQS9BL0IvQy9DL0QvRS9FL0YvRy9HL0gvSS9JL0ovSy9LL0wvTS9NL04vTy9PL1AvUS9RL1IvUy9TL1QvVS9VL1YvVy9XL1gvWS9ZL1ovWy9bL1wvXS9dL14vPy8/L0EvQy9DL0UvRy9HL0kvSy9LL00vTy9PL1EvUy9TL1UvVy9XL1kvWy9bL10vPy8/L0MvRy9HL0svTy9PL1MvVy9XL1svPy8/L0cvTy9PL1cvPy9fL2AvYS9fL2EvYi9jL2QvZS9jL2UvZi9nL2gvaS9nL2kvai9rL2wvbS9rL20vbi9vL3AvcS9vL3Evci9zL3QvdS9zL3Uvdi93L3gveS93L3kvei97L3wvfS97L30vfi9/L4AvgS9/L4Evgi+DL4QvhS+DL4Uvhi+HL4gviS+HL4kvii+LL4wvjS+LL40vji+PL5AvkS+PL5Evki+TL5QvlS+TL5Uvli+XL5gvmS+XL5kvmi+bL5wvnS+bL50vni+fL6AvoS+fL6Evoi+jL6QvpS+jL6Uvpi+nL6gvqS+nL6kvqi+rL6wvrS+rL60vri+vL7AvsS+vL7Evsi+zL7QvtS+zL7Uvti+3L7gvuS+3L7kvui+7L7wvvS+7L70vvi+/L8AvwS+/L8Evwi/DL8QvxS/DL8Uvxi/HL8gvyS/HL8kvyi/LL8wvzS/LL80vzi/PL9Av0S/PL9Ev0i/TL9Qv1S/TL9Uv1i/XL9gv2S/XL9kv2i/bL9wv3S/bL90v3i/fL+Av4S/hL+Iv4y/jL+Qv5S/lL+Yv5y/nL+gv6S/pL+ov6y/rL+wv7S/tL+4v7y/vL/Av8S/xL/Iv8y/zL/Qv9S/1L/Yv9y/3L/gv+S/5L/ov+y/7L/wv/S/9L/4v3y/fL+Ev4y/jL+Uv5y/nL+kv6y/rL+0v7y/vL/Ev8y/zL/Uv9y/3L/kv+y/7L/0v3y/fL+Mv5y/nL+sv7y/vL/Mv9y/3L/sv3y/fL+cv7y/vL/cv3y//LwAwATABMAIwAzADMAQwBTAFMAYwBzAHMAgwCTAJMAowCzALMAwwDTANMA4wDzAPMBAwETARMBIwEzATMBQwFTAVMBYwFzAXMBgwGTAZMBowGzAbMBwwHTAdMB4w/y//LwEwAzADMAUwBzAHMAkwCzALMA0wDzAPMBEwEzATMBUwFzAXMBkwGzAbMB0w/y//LwMwBzAHMAswDzAPMBMwFzAXMBsw/y//LwcwDzAPMBcw/y8fMCAwITAfMCEwIjAjMCQwJTAjMCUwJjAnMCgwKTAnMCkwKjArMCwwLTArMC0wLjAvMDAwMTAvMDEwMjAzMDQwNTAzMDUwNjA3MDgwOTA3MDkwOjA7MDwwPTA7MD0wPjA/MEAwQTA/MEEwQjBDMEQwRTBDMEUwRjBHMEgwSTBHMEkwSjBLMEwwTTBLME0wTjBPMFAwUTBPMFEwUjBTMFQwVTBTMFUwVjBXMFgwWTBXMFkwWjBbMFwwXTBbMF0wXjBfMGAwYTBfMGEwYjBjMGQwZTBjMGUwZjBnMGgwaTBnMGkwajBrMGwwbTBrMG0wbjBvMHAwcTBvMHEwcjBzMHQwdTBzMHUwdjB3MHgweTB3MHkwejB7MHwwfTB7MH0wfjB/MIAwgTB/MIEwgjCDMIQwhTCDMIUwhjCHMIgwiTCHMIkwijCLMIwwjTCLMI0wjjCPMJAwkTCPMJEwkjCTMJQwlTCTMJUwljCXMJgwmTCXMJkwmjCbMJwwnTCbMJ0wnjCfMKAwoTChMKIwozCjMKQwpTClMKYwpzCnMKgwqTCpMKowqzCrMKwwrTCtMK4wrzCvMLAwsTCxMLIwszCzMLQwtTC1MLYwtzC3MLgwuTC5MLowuzC7MLwwvTC9ML4wnzCfMKEwozCjMKUwpzCnMKkwqzCrMK0wrzCvMLEwszCzMLUwtzC3MLkwuzC7ML0wnzCfMKMwpzCnMKswrzCvMLMwtzC3MLswnzCfMKcwrzCvMLcwnzC/MMAwwTDBMMIwwzDDMMQwxTDFMMYwxzDHMMgwyTDJMMowyzDLMMwwzTDNMM4wzzDPMNAw0TDRMNIw0zDTMNQw1TDVMNYw1zDXMNgw2TDZMNow2zDbMNww3TDdMN4wvzC/MMEwwzDDMMUwxzDHMMkwyzDLMM0wzzDPMNEw0zDTMNUw1zDXMNkw2zDbMN0wvzC/MMMwxzDHMMswzzDPMNMw1zDXMNswvzC/MMcwzzDPMNcwvzDfMOAw4TDfMOEw4jDjMOQw5TDjMOUw5jDnMOgw6TDnMOkw6jDrMOww7TDrMO0w7jDvMPAw8TDvMPEw8jDzMPQw9TDzMPUw9jD3MPgw+TD3MPkw+jD7MPww/TD7MP0w/jD/MAAxATH/MAExAjEDMQQxBTEDMQUxBjEHMQgxCTEHMQkxCjELMQwxDTELMQ0xDjEPMRAxETEPMRExEjETMRQxFTETMRUxFjEXMRgxGTEXMRkxGjEbMRwxHTEbMR0xHjEfMSAxITEfMSExIjEjMSQxJTEjMSUxJjEnMSgxKTEnMSkxKjErMSwxLTErMS0xLjEvMTAxMTEvMTExMjEzMTQxNTEzMTUxNjE3MTgxOTE3MTkxOjE7MTwxPTE7MT0xPjE/MUAxQTE/MUExQjFDMUQxRTFDMUUxRjFHMUgxSTFHMUkxSjFLMUwxTTFLMU0xTjFPMVAxUTFPMVExUjFTMVQxVTFTMVUxVjFXMVgxWTFXMVkxWjFbMVwxXTFbMV0xXjFfMWAxYTFhMWIxYzFjMWQxZTFlMWYxZzFnMWgxaTFpMWoxazFrMWwxbTFtMW4xbzFvMXAxcTFxMXIxczFzMXQxdTF1MXYxdzF3MXgxeTF5MXoxezF7MXwxfTF9MX4xXzFfMWExYzFjMWUxZzFnMWkxazFrMW0xbzFvMXExczFzMXUxdzF3MXkxezF7MX0xXzFfMWMxZzFnMWsxbzFvMXMxdzF3MXsxXzFfMWcxbzFvMXcxXzF/MYAxgTGBMYIxgzGDMYQxhTGFMYYxhzGHMYgxiTGJMYoxizGLMYwxjTGNMY4xjzGPMZAxkTGRMZIxkzGTMZQxlTGVMZYxlzGXMZgxmTGZMZoxmzGbMZwxnTGdMZ4xfzF/MYExgzGDMYUxhzGHMYkxizGLMY0xjzGPMZExkzGTMZUxlzGXMZkxmzGbMZ0xfzF/MYMxhzGHMYsxjzGPMZMxlzGXMZsxfzF/MYcxjzGPMZcxfzGfMaAxoTGfMaExojGjMaQxpTGjMaUxpjGnMagxqTGnMakxqjGrMawxrTGrMa0xrjGvMbAxsTGvMbExsjGzMbQxtTGzMbUxtjG3MbgxuTG3MbkxujG7MbwxvTG7Mb0xvjG/McAxwTG/McExwjHDMcQxxTHDMcUxxjHHMcgxyTHHMckxyjHLMcwxzTHLMc0xzjHPMdAx0THPMdEx0jHTMdQx1THTMdUx1jHXMdgx2THXMdkx2jHbMdwx3THbMd0x3jHfMeAx4THfMeEx4jHjMeQx5THjMeUx5jHnMegx6THnMekx6jHrMewx7THrMe0x7jHvMfAx8THvMfEx8jHzMfQx9THzMfUx9jH3Mfgx+TH3Mfkx+jH7Mfwx/TH7Mf0x/jH/MQAyATL/MQEyAjIDMgQyBTIDMgUyBjIHMggyCTIHMgkyCjILMgwyDTILMg0yDjIPMhAyETIPMhEyEjITMhQyFTITMhUyFjIXMhgyGTIXMhkyGjIbMhwyHTIbMh0yHjIfMiAyITIhMiIyIzIjMiQyJTIlMiYyJzInMigyKTIpMioyKzIrMiwyLTItMi4yLzIvMjAyMTIxMjIyMzIzMjQyNTI1MjYyNzI3MjgyOTI5MjoyOzI7MjwyPTI9Mj4yHzIfMiEyIzIjMiUyJzInMikyKzIrMi0yLzIvMjEyMzIzMjUyNzI3MjkyOzI7Mj0yHzIfMiMyJzInMisyLzIvMjMyNzI3MjsyHzIfMicyLzIvMjcyHzI/MkAyQTJBMkIyQzJDMkQyRTJFMkYyRzJHMkgySTJJMkoySzJLMkwyTTJNMk4yTzJPMlAyUTJRMlIyUzJTMlQyVTJVMlYyVzJXMlgyWTJZMloyWzJbMlwyXTJdMl4yPzI/MkEyQzJDMkUyRzJHMkkySzJLMk0yTzJPMlEyUzJTMlUyVzJXMlkyWzJbMl0yPzI/MkMyRzJHMksyTzJPMlMyVzJXMlsyPzI/MkcyTzJPMlcyPzJfMmAyYTJfMmEyYjJjMmQyZTJjMmUyZjJnMmgyaTJnMmkyajJrMmwybTJrMm0ybjJvMnAycTJvMnEycjJzMnQydTJzMnUydjJ3MngyeTJ3MnkyejJ7MnwyfTJ7Mn0yfjJ/MoAygTJ/MoEygjKDMoQyhTKDMoUyhjKHMogyiTKHMokyijKLMowyjTKLMo0yjjKPMpAykTKPMpEykjKTMpQylTKTMpUyljKXMpgymTKXMpkymjKbMpwynTKbMp0ynjKfMqAyoTKfMqEyojKjMqQypTKjMqUypjKnMqgyqTKnMqkyqjKrMqwyrTKrMq0yrjKvMrAysTKvMrEysjKzMrQytTKzMrUytjK3MrgyuTK3MrkyujK7MrwyvTK7Mr0yvjK/MsAywTK/MsEywjLDMsQyxTLDMsUyxjLHMsgyyTLHMskyyjLLMswyzTLLMs0yzjLPMtAy0TLPMtEy0jLTMtQy1TLTMtUy1jLXMtgy2TLXMtky2jLbMtwy3TLbMt0y3jLfMuAy4TLhMuIy4zLjMuQy5TLlMuYy5zLnMugy6TLpMuoy6zLrMuwy7TLtMu4y7zLvMvAy8TLxMvIy8zLzMvQy9TL1MvYy9zL3Mvgy+TL5Mvoy+zL7Mvwy/TL9Mv4y3zLfMuEy4zLjMuUy5zLnMuky6zLrMu0y7zLvMvEy8zLzMvUy9zL3Mvky+zL7Mv0y3zLfMuMy5zLnMusy7zLvMvMy9zL3Mvsy3zLfMucy7zLvMvcy3zL/MgAzATMBMwIzAzMDMwQzBTMFMwYzBzMHMwgzCTMJMwozCzMLMwwzDTMNMw4zDzMPMxAzETMRMxIzEzMTMxQzFTMVMxYzFzMXMxgzGTMZMxozGzMbMxwzHTMdMx4z/zL/MgEzAzMDMwUzBzMHMwkzCzMLMw0zDzMPMxEzEzMTMxUzFzMXMxkzGzMbMx0z/zL/MgMzBzMHMwszDzMPMxMzFzMXMxsz/zL/MgczDzMPMxcz/zIfMyAzITMfMyEzIjMjMyQzJTMjMyUzJjMnMygzKTMnMykzKjMrMywzLTMrMy0zLjMvMzAzMTMvMzEzMjMzMzQzNTMzMzUzNjM3MzgzOTM3MzkzOjM7MzwzPTM7Mz0zPjM/M0AzQTM/M0EzQjNDM0QzRTNDM0UzRjNHM0gzSTNHM0kzSjNLM0wzTTNLM00zTjNPM1AzUTNPM1EzUjNTM1QzVTNTM1UzVjNXM1gzWTNXM1kzWjNbM1wzXTNbM10zXjNfM2AzYTNfM2EzYjNjM2QzZTNjM2UzZjNnM2gzaTNnM2kzajNrM2wzbTNrM20zbjNvM3AzcTNvM3EzcjNzM3QzdTNzM3UzdjN3M3gzeTN3M3kzejN7M3wzfTN7M30zfjN/M4AzgTN/M4EzgjODM4QzhTODM4UzhjOHM4gziTOHM4kzijOLM4wzjTOLM40zjjOPM5AzkTOPM5EzkjOTM5QzlTOTM5UzljOXM5gzmTOXM5kzmjObM5wznTObM50znjOfM6AzoTOhM6IzozOjM6QzpTOlM6YznzOfM6EzozOjM6UznzOnM6gzqTOpM6ozqzOrM6wzrTOtM64zpzOnM6kzqzOrM60zpzOvM7AzsTOvM7EzsjOzM7QztTOzM7UztjO3M7gzuTO3M7kzujO7M7wzvTO7M70zvjO/M8AzwTO/M8EzwjPDM8QzxTPDM8UzxjPHM8gzyTPHM8kzyjPLM8wzzTPLM80zzjPPM9Az0TPRM9Iz0zPTM9Qz1TPVM9YzzzPPM9Ez0zPTM9UzzzPXM9gz2TPZM9oz2zPbM9wz3TPdM94z1zPXM9kz2zPbM90z1zPfM+Az4TPfM+Ez4jPjM+Qz5TPjM+Uz5jPnM+gz6TPnM+kz6jPrM+wz7TPrM+0z7jPvM/Az8TPvM/Ez8jPzM/Qz9TPzM/Uz9jP3M/gz+TP3M/kz+jP7M/wz/TP7M/0z/jP/MwA0ATQBNAI0AzQDNAQ0BTQFNAY0/zP/MwE0AzQDNAU0/zMHNAg0CTQJNAo0CzQLNAw0DTQNNA40BzQHNAk0CzQLNA00BzQPNBA0ETQPNBE0EjQTNBQ0FTQTNBU0FjQXNBg0GTQXNBk0GjQbNBw0HTQbNB00HjQfNCA0ITQfNCE0IjQjNCQ0JTQjNCU0JjQnNCg0KTQnNCk0KjQrNCw0LTQrNC00LjQvNDA0MTQxNDI0MzQzNDQ0NTQ1NDY0LzQvNDE0MzQzNDU0LzQ3NDg0OTQ5NDo0OzQ7NDw0PTQ9ND40NzQ3NDk0OzQ7ND00NzQ/NEA0QTQ/NEE0QjRDNEQ0RTRDNEU0RjRHNEg0STRHNEk0SjRLNEw0TTRLNE00TjRPNFA0UTRPNFE0UjRTNFQ0VTRTNFU0VjRXNFg0WTRXNFk0WjRbNFw0XTRbNF00XjRfNGA0YTRhNGI0YzRjNGQ0ZTRlNGY0XzRfNGE0YzRjNGU0XzRnNGg0aTRpNGo0azRrNGw0bTRtNG40ZzRnNGk0azRrNG00ZzRvNHA0cTRvNHE0cjRzNHQ0dTRzNHU0djR3NHg0eTR3NHk0ejR7NHw0fTR7NH00fjR/NIA0gTR/NIE0gjSDNIQ0hTSDNIU0hjSHNIg0iTSHNIk0ijSLNIw0jTSLNI00jjSPNJA0kTSRNJI0kzSTNJQ0lTSVNJY0jzSPNJE0kzSTNJU0jzSXNJg0mTSZNJo0mzSbNJw0nTSdNJ40lzSXNJk0mzSbNJ00lzSfNKA0oTSfNKE0ojSjNKQ0pTSjNKU0pjSnNKg0qTSnNKk0qjSrNKw0rTSrNK00rjSvNLA0sTSvNLE0sjSzNLQ0tTSzNLU0tjS3NLg0uTS3NLk0ujS7NLw0vTS7NL00vjS/NMA0wTTBNMI0wzTDNMQ0xTTFNMY0vzS/NME0wzTDNMU0vzTHNMg0yTTJNMo0yzTLNMw0zTTNNM40xzTHNMk0yzTLNM00xzTPNNA00TTPNNE00jTTNNQ01TTTNNU01jTXNNg02TTXNNk02jTbNNw03TTbNN003jTfNOA04TTfNOE04jTjNOQ05TTjNOU05jTnNOg06TTnNOk06jTrNOw07TTrNO007jTvNPA08TTxNPI08zTzNPQ09TT1NPY07zTvNPE08zTzNPU07zT3NPg0+TT5NPo0+zT7NPw0/TT9NP409zT3NPk0+zT7NP009zT/NAA1ATX/NAE1AjUDNQQ1BTUDNQU1BjUHNQg1CTUHNQk1CjULNQw1DTULNQ01DjUPNRA1ETUPNRE1EjUTNRQ1FTUTNRU1FjUXNRg1GTUXNRk1GjUbNRw1HTUbNR01HjUfNSA1ITUhNSI1IzUjNSQ1JTUlNSY1HzUfNSE1IzUjNSU1HzUnNSg1KTUpNSo1KzUrNSw1LTUtNS41JzUnNSk1KzUrNS01JzUvNTA1MTUvNTE1MjUzNTQ1NTUzNTU1NjU3NTg1OTU3NTk1OjU7NTw1PTU7NT01PjU/NUA1QTU/NUE1QjVDNUQ1RTVDNUU1RjVHNUg1STVHNUk1SjVLNUw1TTVLNU01TjVPNVA1UTVRNVI1UzVTNVQ1VTVVNVY1TzVPNVE1UzVTNVU1TzVXNVg1WTVZNVo1WzVbNVw1XTVdNV41VzVXNVk1WzVbNV01VzVfNWA1YTVfNWE1YjVjNWQ1ZTVjNWU1ZjVnNWg1aTVnNWk1ajVrNWw1bTVrNW01bjVvNXA1cTVvNXE1cjVzNXQ1dTVzNXU1djV3NXg1eTV3NXk1ejV7NXw1fTV7NX01fjV/NYA1gTWBNYI1gzWDNYQ1hTWFNYY1fzV/NYE1gzWDNYU1fzWHNYg1iTWJNYo1izWLNYw1jTWNNY41hzWHNYk1izWLNY01hzWPNZA1kTWPNZE1kjWTNZQ1lTWTNZU1ljWXNZg1mTWXNZk1mjWbNZw1nTWbNZ01njWfNaA1oTWfNaE1ojWjNaQ1pTWjNaU1pjWnNag1qTWnNak1qjWrNaw1rTWrNa01rjWvNbA1sTWxNbI1szWzNbQ1tTW1NbY1rzWvNbE1szWzNbU1rzW3Nbg1uTW5Nbo1uzW7Nbw1vTW9Nb41tzW3Nbk1uzW7Nb01tzW/NcA1wTW/NcE1wjXDNcQ1xTXDNcU1xjXHNcg1yTXHNck1yjXLNcw1zTXLNc01zjXPNdA10TXPNdE10jXTNdQ11TXTNdU11jXXNdg12TXXNdk12jXbNdw13TXbNd013jXfNeA14TXhNeI14zXjNeQ15TXlNeY13zXfNeE14zXjNeU13zXnNeg16TXpNeo16zXrNew17TXtNe415zXnNek16zXrNe015zXvNfA18TXvNfE18jXzNfQ19TXzNfU19jX3Nfg1+TX3Nfk1+jX7Nfw1/TX7Nf01/jX/NQA2ATb/NQE2AjYDNgQ2BTYDNgU2BjYHNgg2CTYHNgk2CjYLNgw2DTYLNg02DjYPNhA2ETYRNhI2EzYTNhQ2FTYVNhY2DzYPNhE2EzYTNhU2DzYXNhg2GTYZNho2GzYbNhw2HTYdNh42FzYXNhk2GzYbNh02FzYfNiA2ITYfNiE2IjYjNiQ2JTYjNiU2JjYnNig2KTYnNik2KjYrNiw2LTYrNi02LjYvNjA2MTYvNjE2MjYzNjQ2NTYzNjU2NjY3Njg2OTY3Njk2OjY7Njw2PTY7Nj02PjY/NkA2QTZBNkI2QzZDNkQ2RTZFNkY2PzY/NkE2QzZDNkU2PzZHNkg2STZJNko2SzZLNkw2TTZNNk42RzZHNkk2SzZLNk02RzZPNlA2UTZPNlE2UjZTNlQ2VTZTNlU2VjZXNlg2WTZXNlk2WjZbNlw2XTZbNl02XjZfNmA2YTZfNmE2YjZjNmQ2ZTZjNmU2ZjZnNmg2aTZnNmk2ajZrNmw2bTZrNm02bjZvNnA2cTZxNnI2czZzNnQ2dTZ1NnY2bzZvNnE2czZzNnU2bzZ3Nng2eTZ5Nno2ezZ7Nnw2fTZ9Nn42dzZ3Nnk2ezZ7Nn02dzZ/NoA2gTZ/NoE2gjaDNoQ2hTaDNoU2hjaHNog2iTaHNok2ijaLNow2jTaLNo02jjaPNpA2kTaPNpE2kjaTNpQ2lTaTNpU2ljaXNpg2mTaXNpk2mjabNpw2nTabNp02njafNqA2oTaiNqM2pDalNqY2pzaoNqk2qjarNqw2rTauNq82sDaxNrI2sza0NrU2tja3Nrg2uTa6Nrs2vDa9Nr42vzbANsE2wjbDNsQ2xTbGNsc2yDbJNso2yzbMNs02zjbPNtA20TbPNtE20jbTNtQ21TbTNtU21jbXNtg22TbXNtk22jbbNtw23TbbNt023jbfNuA24TbfNuE24jbjNuQ25TbjNuU25jbnNug26TbnNuk26jbrNuw27TbrNu027jbvNvA28TbvNvE28jbzNvQ29TbzNvU29jb3Nvg2+Tb3Nvk2+jb7Nvw2/Tb7Nv02/jb/NgA3ATf/NgE3AjcDNwQ3BTcDNwU3BjcHNwg3CTcHNwk3CjcLNww3DTcLNw03DjcPNxA3ETcPNxE3EjcTNxQ3FTcTNxU3FjcXNxg3GTcXNxk3GjcbNxw3HTcbNx03HjcfNyA3ITcfNyE3IjcjNyQ3JTcjNyU3JjcnNyg3KTcnNyk3KjcrNyw3LTcrNy03LjcvNzA3MTcvNzE3MjczNzQ3NTc1NzY3Nzc3Nzg3OTc5Nzo3MzczNzU3Nzc3Nzk3Mzc7Nzw3PTc7Nz03Pjc/N0A3QTc/N0E3QjdDN0Q3RTdDN0U3RjdHN0g3STdHN0k3SjdLN0w3TTdLN003TjdPN1A3UTdPN1E3UjdTN1Q3VTdTN1U3VjdXN1g3WTdZN1o3WzdbN1w3XTddN143VzdXN1k3WzdbN103VzdfN2A3YTdhN2I3YzdjN2Q3ZTdlN2Y3ZzdnN2g3aTdpN2o3azdrN2w3bTdtN243bzdvN3A3cTdxN3I3czdzN3Q3dTd1N3Y3XzdfN2E3YzdjN2U3ZzdnN2k3azdrN203bzdvN3E3czdzN3U3XzdfN2M3ZzdnN2s3bzdvN3M3XzdnN283Xzd3N3g3eTd5N3o3ezd7N3w3fTd9N343fzd/N4A3gTeBN4I3gzeDN4Q3hTeFN4Y3hzeHN4g3iTeJN4o3izeLN4w3jTeNN443dzd3N3k3ezd7N303fzd/N4E3gzeDN4U3hzeHN4k3izeLN403dzd3N3s3fzd/N4M3hzeHN4s3dzd/N4c3dzePN5A3kTePN5E3kjeTN5Q3lTeTN5U3ljeXN5g3mTeXN5k3mjebN5w3nTebN503njefN6A3oTefN6E3ojejN6Q3pTejN6U3pjenN6g3qTenN6k3qjerN6w3rTerN603rjevN7A3sTevN7E3sjezN7Q3tTezN7U3tje3N7g3uTe3N7k3uje7N7w3vTe7N703vje/N8A3wTe/N8E3wjfDN8Q3xTfDN8U3xjfHN8g3yTfHN8k3yjfLN8w3zTfLN803zjfPN9A30TfPN9E30jfTN9Q31TfTN9U31jfXN9g32TfXN9k32jfbN9w33TfbN9033jffN+A34TffN+E34jfjN+Q35TfjN+U35jfnN+g36TfnN+k36jfrN+w37TfrN+037jfvN/A38TfxN/I38zfzN/Q39Tf1N/Y39zf3N/g3+Tf5N/o3+zf7N/w3/Tf9N/43/zf/NwA4ATgBOAI4AzgDOAQ4BTgFOAY47zfvN/E38zfzN/U39zf3N/k3+zf7N/03/zf/NwE4AzgDOAU47zfvN/M39zf3N/s3/zf/NwM47zf3N/837zcHOAg4CTgJOAo4CzgLOAw4DTgNOA44DzgPOBA4ETgROBI4EzgTOBQ4FTgVOBY4FzgXOBg4GTgZOBo4GzgbOBw4HTgdOB44BzgHOAk4CzgLOA04DzgPOBE4EzgTOBU4FzgXOBk4GzgbOB04BzgHOAs4DzgPOBM4FzgXOBs4BzgPOBc4BzgfOCA4ITgfOCE4IjgjOCQ4JTgjOCU4JjgnOCg4KTgnOCk4KjgrOCw4LTgrOC04LjgvODA4MTgvODE4MjgzODQ4NTgzODU4Njg3ODg4OTg3ODk4Ojg7ODw4PTg7OD04Pjg/OEA4QTg/OEE4QjhDOEQ4RThDOEU4RjhHOEg4SThHOEk4SjhLOEw4TThLOE04TjhPOFA4UThPOFE4UjhTOFQ4VThTOFU4VjhXOFg4WThXOFk4WjhbOFw4XThbOF04XjhfOGA4YThfOGE4YjhjOGQ4ZThjOGU4ZjhnOGg4aThnOGk4ajhrOGw4bThrOG04bjhvOHA4cThvOHE4cjhzOHQ4dThzOHU4djh3OHg4eTh3OHk4ejh7OHw4fTh7OH04fjh/OIA4gTiBOII4gziDOIQ4hTiFOIY4hziHOIg4iTiJOIo4iziLOIw4jTiNOI44jziPOJA4kTiROJI4kziTOJQ4lTiVOJY4fzh/OIE4gziDOIU4hziHOIk4iziLOI04jziPOJE4kziTOJU4fzh/OIM4hziHOIs4jziPOJM4fziHOI84fziXOJg4mTiZOJo4mzibOJw4nTidOJ44nzifOKA4oTihOKI4ozijOKQ4pTilOKY4pzinOKg4qTipOKo4qzirOKw4rTitOK44lziXOJk4mzibOJ04nzifOKE4ozijOKU4pzinOKk4qzirOK04lziXOJs4nzifOKM4pzinOKs4lzifOKc4lzivOLA4sTivOLE4sjizOLQ4tTizOLU4tji3OLg4uTi3OLk4uji7OLw4vTi7OL04vji/OMA4wTi/OME4wjjDOMQ4xTjDOMU4xjjHOMg4yTjHOMk4yjjLOMw4zTjLOM04zjjPONA40TjPONE40jjTONQ41TjTONU41jjXONg42TjXONk42jjbONw43TjbON043jjfOOA44TjfOOE44jjjOOQ45TjjOOU45jjnOOg46TjnOOk46jjrOOw47TjrOO047jjvOPA48TjvOPE48jjzOPQ49TjzOPU49jj3OPg4+Tj3OPk4+jj7OPw4/Tj7OP04/jj/OAA5ATn/OAE5AjkDOQQ5BTkDOQU5BjkHOQg5CTkHOQk5CjkLOQw5DTkLOQ05DjkPORA5ETkRORI5EzkTORQ5FTkVORY5FzkXORg5GTkZORo5GzkbORw5HTkdOR45HzkfOSA5ITkhOSI5IzkjOSQ5JTklOSY5DzkPORE5EzkTORU5FzkXORk5GzkbOR05HzkfOSE5IzkjOSU5DzkPORM5FzkXORs5HzkfOSM5DzkXOR85DzknOSg5KTkpOSo5KzkrOSw5LTktOS45LzkvOTA5MTkxOTI5MzkzOTQ5NTk1OTY5Nzk3OTg5OTk5OTo5Ozk7OTw5PTk9OT45JzknOSk5KzkrOS05LzkvOTE5MzkzOTU5Nzk3OTk5Ozk7OT05JzknOSs5LzkvOTM5Nzk3OTs5JzkvOTc5Jzk/OUA5QTk/OUE5QjlDOUQ5RTlDOUU5RjlHOUg5STlHOUk5SjlLOUw5TTlLOU05TjlPOVA5UTlPOVE5UjlTOVQ5VTlTOVU5VjlXOVg5WTlXOVk5WjlbOVw5XTlbOV05XjlfOWA5YTlfOWE5YjljOWQ5ZTljOWU5ZjlnOWg5aTlnOWk5ajlrOWw5bTlrOW05bjlvOXA5cTlvOXE5cjlzOXQ5dTlzOXU5djl3OXg5eTl3OXk5ejl7OXw5fTl7OX05fjl/OYA5gTl/OYE5gjmDOYQ5hTmDOYU5hjmHOYg5iTmHOYk5ijmLOYw5jTmLOY05jjmPOZA5kTmPOZE5kjmTOZQ5lTmTOZU5ljmXOZg5mTmXOZk5mjmbOZw5nTmbOZ05njmfOaA5oTmhOaI5ozmjOaQ5pTmlOaY5pzmnOag5qTmpOao5qzmrOaw5rTmtOa45rzmvObA5sTmxObI5szmzObQ5tTm1ObY5nzmfOaE5ozmjOaU5pzmnOak5qzmrOa05rzmvObE5szmzObU5nzmfOaM5pzmnOas5rzmvObM5nzmnOa85nzm3Obg5uTm5Obo5uzm7Obw5vTm9Ob45vzm/OcA5wTnBOcI5wznDOcQ5xTnFOcY5xznHOcg5yTnJOco5yznLOcw5zTnNOc45tzm3Obk5uzm7Ob05vzm/OcE5wznDOcU5xznHOck5yznLOc05tzm3Obs5vzm/OcM5xznHOcs5tzm/Occ5tznPOdA50TnPOdE50jnTOdQ51TnTOdU51jnXOdg52TnXOdk52jnbOdw53TnbOd053jnfOeA54TnfOeE54jnjOeQ55TnjOeU55jnnOeg56TnnOek56jnrOew57TnrOe057jnvOfA58TnvOfE58jnzOfQ59TnzOfU59jn3Ofg5+Tn3Ofk5+jn7Ofw5/Tn7Of05/jn/OQA6ATr/OQE6AjoDOgQ6BToDOgU6BjoHOgg6CToHOgk6CjoLOgw6DToLOg06DjoPOhA6EToPOhE6EjoTOhQ6FToTOhU6FjoXOhg6GToXOhk6GjobOhw6HTobOh06HjofOiA6ITofOiE6IjojOiQ6JTojOiU6JjonOig6KTonOik6KjorOiw6LTorOi06LjovOjA6MToxOjI6MzozOjQ6NTo1OjY6Nzo3Ojg6OTo5Ojo6Ozo7Ojw6PTo9Oj46Pzo/OkA6QTpBOkI6QzpDOkQ6RTpFOkY6LzovOjE6MzozOjU6Nzo3Ojk6Ozo7Oj06Pzo/OkE6QzpDOkU6LzovOjM6Nzo3Ojs6Pzo/OkM6Lzo3Oj86LzpHOkg6STpJOko6SzpLOkw6TTpNOk46TzpPOlA6UTpROlI6UzpTOlQ6VTpVOlY6VzpXOlg6WTpZOlo6WzpbOlw6XTpdOl46RzpHOkk6SzpLOk06TzpPOlE6UzpTOlU6VzpXOlk6WzpbOl06RzpHOks6TzpPOlM6VzpXOls6RzpPOlc6RzpfOmA6YTpfOmE6YjpjOmQ6ZTpjOmU6ZjpnOmg6aTpnOmk6ajprOmw6bTprOm06bjpvOnA6cTpvOnE6cjpzOnQ6dTpzOnU6djp3Ong6eTp3Onk6ejp7Onw6fTp7On06fjp/OoA6gTp/OoE6gjqDOoQ6hTqDOoU6hjqHOog6iTqHOok6ijqLOow6jTqLOo06jjqPOpA6kTqPOpE6kjqTOpQ6lTqTOpU6ljqXOpg6mTqXOpk6mjqbOpw6nTqbOp06njqfOqA6oTqfOqE6ojqjOqQ6pTqjOqU6pjqnOqg6qTqnOqk6qjqrOqw6rTqrOq06rjqvOrA6sTqvOrE6sjqzOrQ6tTqzOrU6tjq3Org6uTq3Ork6ujq7Orw6vTq7Or06vjq/OsA6wTrBOsI6wzrDOsQ6xTrFOsY6xzrHOsg6yTrJOso6yzrLOsw6zTrNOs46zzrPOtA60TrROtI60zrTOtQ61TrVOtY6vzq/OsE6wzrDOsU6xzrHOsk6yzrLOs06zzrPOtE60zrTOtU6vzq/OsM6xzrHOss6zzrPOtM6vzrHOs86vzrXOtg62TrZOto62zrbOtw63TrdOt463zrfOuA64TrhOuI64zrjOuQ65TrlOuY65zrnOug66TrpOuo66zrrOuw67TrtOu461zrXOtk62zrbOt063zrfOuE64zrjOuU65zrnOuk66zrrOu061zrXOts63zrfOuM65zrnOus61zrfOuc61zrvOvA68TrvOvE68jrzOvQ69TrzOvU69jr3Ovg6+Tr3Ovk6+jr7Ovw6/Tr7Ov06/jr/OgA7ATv/OgE7AjsDOwQ7BTsDOwU7BjsHOwg7CTsHOwk7CjsLOww7DTsLOw07DjsPOxA7ETsPOxE7EjsTOxQ7FTsTOxU7FjsXOxg7GTsXOxk7GjsbOxw7HTsbOx07HjsfOyA7ITsfOyE7IjsjOyQ7JTsjOyU7JjsnOyg7KTsnOyk7KjsrOyw7LTsrOy07LjsvOzA7MTsvOzE7MjszOzQ7NTszOzU7Njs3Ozg7OTs3Ozk7Ojs7Ozw7PTs7Oz07Pjs/O0A7QTs/O0E7QjtDO0Q7RTtDO0U7RjtHO0g7STtHO0k7SjtLO0w7TTtLO007TjtPO1A7UTtRO1I7UztTO1Q7VTtVO1Y7VztXO1g7WTtZO1o7WztbO1w7XTtdO147XztfO2A7YTthO2I7YztjO2Q7ZTtlO2Y7TztPO1E7UztTO1U7VztXO1k7WztbO107XztfO2E7YztjO2U7TztPO1M7VztXO1s7XztfO2M7TztXO187TztnO2g7aTtpO2o7aztrO2w7bTttO247bztvO3A7cTtxO3I7cztzO3Q7dTt1O3Y7dzt3O3g7eTt5O3o7ezt7O3w7fTt9O347ZztnO2k7aztrO207bztvO3E7cztzO3U7dzt3O3k7ezt7O307ZztnO2s7bztvO3M7dzt3O3s7ZztvO3c7Zzt/O4A7gTt/O4E7gjuDO4Q7hTuDO4U7hjuHO4g7iTuHO4k7ijuLO4w7jTuLO407jjuPO5A7kTuPO5E7kjuTO5Q7lTuTO5U7ljuXO5g7mTuXO5k7mjubO5w7nTubO507njufO6A7oTufO6E7ojujO6Q7pTujO6U7pjunO6g7qTunO6k7qjurO6w7rTurO607rjuvO7A7sTuvO7E7sjuzO7Q7tTuzO7U7tju3O7g7uTu3O7k7uju7O7w7vTu7O707vju/O8A7wTu/O8E7wjvDO8Q7xTvDO8U7xjvHO8g7yTvHO8k7yjvLO8w7zTvLO807zjvPO9A70TvPO9E70jvTO9Q71TvTO9U71jvXO9g72TvXO9k72jvbO9w73TvbO9073jvfO+A74TvfO+E74jvjO+Q75TvjO+U75jvnO+g76TvnO+k76jvrO+w77TvrO+077jvvO/A78TvvO/E78jvzO/Q79TvzO/U79jv3O/g7+Tv3O/k7+jv7O/w7/Tv7O/07/jv/OwA8ATz/OwE8AjwDPAQ8BTwDPAU8BjwHPAg8CTwHPAk8CjwLPAw8DTwLPA08DjwPPBA8ETwPPBE8EjwTPBQ8FTwTPBU8FjwXPBg8GTwXPBk8GjwbPBw8HTwbPB08HjwfPCA8ITwfPCE8IjwjPCQ8JTwjPCU8JjwnPCg8KTwnPCk8KjwrPCw8LTwrPC08LjwvPDA8MTwvPDE8MjwzPDQ8NTwzPDU8Njw3PDg8OTw3PDk8Ojw7PDw8PTw7PD08Pjw/PEA8QTw/PEE8QjxDPEQ8RTxDPEU8RjxHPEg8STxHPEk8SjxLPEw8TTxLPE08TjxPPFA8UTxPPFE8UjxTPFQ8VTxTPFU8VjxXPFg8WTxXPFk8WjxbPFw8XTxbPF08XjxfPGA8YTxfPGE8YjxjPGQ8ZTxjPGU8ZjxnPGg8aTxnPGk8ajxrPGw8bTxrPG08bjxvPHA8cTxvPHE8cjxzPHQ8dTxzPHU8djx3PHg8eTx3PHk8ejx7PHw8fTx7PH08fjx/PIA8gTx/PIE8gjyDPIQ8hTyDPIU8hjyHPIg8iTyHPIk8ijyLPIw8jTyLPI08jjyPPJA8kTyPPJE8kjyTPJQ8lTyTPJU8ljyXPJg8mTyXPJk8mjybPJw8nTybPJ08njyfPKA8oTyfPKE8ojyjPKQ8pTyjPKU8pjynPKg8qTynPKk8qjyrPKw8rTyrPK08rjyvPLA8sTyvPLE8sjyzPLQ8tTyzPLU8tjy3PLg8uTy3PLk8ujy7PLw8vTy7PL08vjy/PMA8wTy/PME8wjzDPMQ8xTzDPMU8xjzHPMg8yTzHPMk8yjzLPMw8zTzLPM08zjzPPNA80TzPPNE80jzTPNQ81TzTPNU81jzXPNg82TzXPNk82jzbPNw83TzbPN083jzfPOA84TzfPOE84jzjPOQ85TzjPOU85jznPOg86TznPOk86jzrPOw87TzrPO087jzvPPA88TzvPPE88jzzPPQ89TzzPPU89jz3PPg8+Tz3PPk8+jz7PPw8/Tz7PP08/jz/PAA9AT0CPQM9BD0FPQY9Bz0IPQk9Cj0LPQw9DT0OPQ89ED0RPRI9Ez0UPRU9Fj0XPRg9GT0XPRk9Gj0bPRw9HT0bPR09Hj0fPSA9IT0fPSE9Ij0jPSQ9JT0jPSU9Jj0nPSg9KT0nPSk9Kj0rPSw9LT0rPS09Lj0vPTA9MT0vPTE9Mj0zPTQ9NT0zPTU9Nj03PTg9OT03PTk9Oj07PTw9PT07PT09Pj0/PUA9QT0/PUE9Qj1DPUQ9RT1DPUU9Rj1HPUg9ST1HPUk9Sj1LPUw9TT1LPU09Tj1PPVA9UT1PPVE9Uj1TPVQ9VT1TPVU9Vj1XPVg9WT1XPVk9Wj1bPVw9XT1bPV09Xj1fPWA9YT1iPWM9ZD1lPWY9Zz1oPWk9aj1rPWw9bT1uPW89cD1xPXI9cz10PXU9dj13PXg9eT13PXk9ej17PXw9fT17PX09fj1/PYA9gT1/PYE9gj2DPYQ9hT2DPYU9hj2HPYg9iT2HPYk9ij2LPYw9jT2LPY09jj2PPZA9kT2PPZE9kj2TPZQ9lT2TPZU9lj2XPZg9mT2XPZk9mj2bPZw9nT2bPZ09nj2fPaA9oT2fPaE9oj2jPaQ9pT2jPaU9pj2nPag9qT2nPak9qj2rPaw9rT2rPa09rj2vPbA9sT2vPbE9sj2zPbQ9tT2zPbU9tj23Pbg9uT23Pbk9uj27Pbw9vT27Pb09vj2/PcA9wT2/PcE9wj3DPcQ9xT3DPcU9xj3HPcg9yT3HPck9yj3LPcw9zT3LPc09zj3PPdA90T3PPdE90j3TPdQ91T3TPdU91j3XPdg92T3XPdk92j3bPdw93T3bPd093j3fPeA94T3fPeE94j3jPeQ95T3jPeU95j3nPeg96T3nPek96j3rPew97T3rPe097j3vPfA98T3vPfE98j3zPfQ99T3zPfU99j33Pfg9+T33Pfk9+j37Pfw9/T37Pf09/j3/PQA+AT7/PQE+Aj4DPgQ+BT4DPgU+Bj4HPgg+CT4HPgk+Cj4LPgw+DT4LPg0+Dj4PPhA+ET4PPhE+Ej4TPhQ+FT4TPhU+Fj4XPhg+GT4XPhk+Gj4bPhw+HT4bPh0+Hj4fPiA+IT4fPiE+Ij4jPiQ+JT4jPiU+Jj4nPig+KT4nPik+Kj4rPiw+LT4rPi0+Lj4vPjA+MT4vPjE+Mj4zPjQ+NT4zPjU+Nj43Pjg+OT45Pjo+Oz47Pjw+PT49Pj4+Pz4/PkA+QT5BPkI+Qz5DPkQ+RT5FPkY+Nz43Pjk+Oz47Pj0+Pz4/PkE+Qz5DPkU+Nz43Pjs+Pz4/PkM+Nz5HPkg+ST5JPko+Sz5LPkw+TT5NPk4+Tz5PPlA+UT5RPlI+Uz5TPlQ+VT5VPlY+Rz5HPkk+Sz5LPk0+Tz5PPlE+Uz5TPlU+Rz5HPks+Tz5PPlM+Rz5XPlg+WT5XPlk+Wj5bPlw+XT5bPl0+Xj5fPmA+YT5fPmE+Yj5jPmQ+ZT5jPmU+Zj5nPmg+aT5nPmk+aj5rPmw+bT5rPm0+bj5vPnA+cT5vPnE+cj5zPnQ+dT5zPnU+dj53Png+eT53Pnk+ej57Pnw+fT57Pn0+fj5/PoA+gT5/PoE+gj6DPoQ+hT6DPoU+hj6HPog+iT6HPok+ij6LPow+jT6LPo0+jj6PPpA+kT6PPpE+kj6TPpQ+lT6TPpU+lj6XPpg+mT6XPpk+mj6bPpw+nT6bPp0+nj6fPqA+oT6fPqE+oj6jPqQ+pT6jPqU+pj6nPqg+qT6nPqk+qj6rPqw+rT6rPq0+rj6vPrA+sT6vPrE+sj6zPrQ+tT6zPrU+tj63Prg+uT63Prk+uj67Prw+vT67Pr0+vj6/PsA+wT6/PsE+wj7DPsQ+xT7DPsU+xj7HPsg+yT7HPsk+yj7LPsw+zT7LPs0+zj7PPtA+0T7PPtE+0j7TPtQ+1T7TPtU+1j7XPtg+2T7XPtk+2j7bPtw+3T7bPt0+3j7fPuA+4T7fPuE+4j7jPuQ+5T7jPuU+5j7nPug+6T7nPuk+6j7rPuw+7T7rPu0+7j7vPvA+8T7vPvE+8j7zPvQ+9T7zPvU+9j73Pvg++T73Pvk++j77Pvw+/T77Pv0+/j7/PgA/AT//PgE/Aj8DPwQ/BT8DPwU/Bj8HPwg/CT8HPwk/Cj8LPww/DT8LPw0/Dj8PPxA/ET8RPxI/Ez8TPxQ/FT8VPxY/Fz8XPxg/GT8ZPxo/Gz8bPxw/HT8dPx4/Dz8PPxE/Ez8TPxU/Fz8XPxk/Gz8bPx0/Dz8PPxM/Fz8XPxs/Dz8fPyA/IT8hPyI/Iz8jPyQ/JT8lPyY/Jz8nPyg/KT8pPyo/Kz8rPyw/LT8tPy4/Hz8fPyE/Iz8jPyU/Jz8nPyk/Kz8rPy0/Hz8fPyM/Jz8nPys/Hz8vPzA/MT8vPzE/Mj8zPzQ/NT8zPzU/Nj83Pzg/OT83Pzk/Oj87Pzw/PT87Pz0/Pj8/P0A/QT8/P0E/Qj9DP0Q/RT9DP0U/Rj9HP0g/ST9HP0k/Sj9LP0w/TT9LP00/Tj9PP1A/UT9PP1E/Uj9TP1Q/VT9TP1U/Vj9XP1g/WT9XP1k/Wj9bP1w/XT9bP10/Xj9fP2A/YT9fP2E/Yj9jP2Q/ZT9jP2U/Zj9nP2g/aT9nP2k/aj9rP2w/bT9rP20/bj9vP3A/cT9xP3I/cz9zP3Q/dT91P3Y/dz93P3g/eT95P3o/ez97P3w/fT99P34/bz9vP3E/cz9zP3U/dz93P3k/ez97P30/bz9vP3M/dz93P3s/bz9/P4A/gT+BP4I/gz+DP4Q/hT+FP4Y/hz+HP4g/iT+JP4o/iz+LP4w/jT+NP44/fz9/P4E/gz+DP4U/hz+HP4k/iz+LP40/fz9/P4M/hz+HP4s/fz+PP5A/kT+PP5E/kj+TP5Q/lT+TP5U/lj+XP5g/mT+XP5k/mj+bP5w/nT+bP50/nj+fP6A/oT+fP6E/oj+jP6Q/pT+jP6U/pj+nP6g/qT+nP6k/qj+rP6w/rT+rP60/rj+vP7A/sT+vP7E/sj+zP7Q/tT+zP7U/tj+3P7g/uT+3P7k/uj+7P7w/vT+7P70/vj+/P8A/wT+/P8E/wj/DP8Q/xT/DP8U/xj/HP8g/yT/HP8k/yj/LP8w/zT/LP80/zj/PP9A/0T/RP9I/0z/TP9Q/1T/VP9Y/zz/PP9E/0z/TP9U/zz/XP9g/2T/ZP9o/2z/bP9w/3T/dP94/1z/XP9k/2z/bP90/1z/fP+A/4T/fP+E/4j/jP+Q/5T/jP+U/5j/nP+g/6T/nP+k/6j/rP+w/7T/rP+0/7j/vP/A/8T/vP/E/8j/zP/Q/9T/zP/U/9j/3P/g/+T/3P/k/+j/7P/w//T/7P/0//j//PwBAAUABQAJA/z8BQABAA0AAQP8/BEAFQAZA/z//PwJABUD/PwZABEAHQANABEADQABABEAIQAlACkAKQAtACEAMQAhAC0ALQA1ADEAOQAxADUANQA9ADkAQQA5AD0APQBFAEEASQBBAEUARQBNAEkAUQBJAE0ATQBVAFEAWQBRAFUAVQBdAFkAYQBZAF0AXQBlAGEAaQBhAGUAZQBtAGkAcQBpAG0AbQB1AHEAeQBxAHUAdQB9AHkAfQCBAHkAhQB5AIEAgQCJAIUAjQCFAIkAiQCRAI0AlQCNAJEAkQCZAJUAnQCVAJkAmQChAJ0ApQCdAKEAoQCpAKUArQClAKkAqQCxAK0AtQCtALEAsQC5ALUAvQC1ALkAuQDBAL0AxQC9AMEAyQDNANEA1QDZAN0AzQDJAOEAyQDlAOEA6QDhAOUA7QDpAOUA8QDZAPUA+QD1ANkA2QDVAPkA6QDtAP0A7QEBAP0BBQD9AQEBAQEJAQUBDQEFAQkBEQENAQkBFQEZAR0BIQEdARkBGQDxASEA8QD1ASEBDQERASUBEQEpASUBLQElASkBKQExAS0BNQEtATEBMQE5ATUBPQE1ATkBOQFBAT0BRQFJAU0BUQFNAUkBSQFVAVEBWQFRAVUBVQFdAVkBYQFZAV0BXQFlAWEBaQFhAWUBZQEVAWkBFQEdAWkBPQFBAW0BQQFxAW0BdQFtAXEBcQF5AXUBfQF1AXkBeQGBAX0BhQF9AYEBgQGJAYUBjQGFAYkBiQGRAY0BlQGNAZEBkQGZAZUBnQGVAZkBoQGdAZkBmQGlAaEBqQGhAaUBpQGtAakBsQGpAa0BrQG1AbEBuQGxAbUBtQG9AbkBvQHBAbkBxQG5AcEBwQHJAcUBzQHFAckByQHRAc0B1QHNAdEB0QHZAdUB3QHVAdkB2QHhAd0AJQHdAeEAKQAlAeEAxQDBAeUB6QDFAeUB5QHtAekB8QHpAe0B7QH1AfEB+QHxAfUB9QH9AfkCAQH5Af0B/QIFAgECCQIBAgUCBQINAgkCEQIJAg0CDQIVAhECGQIRAhUCFQIdAhkCIQIZAh0CHQIlAiECKQIhAiUCJQItAikCMQIpAi0CLQI1AjECOQIxAjUCNQI9AjkCQQI5Aj0CPQJFAkECSQJBAkUCRQJNAkkCUQJJAk0CTQJVAlECWQJRAlUCVQFFAlkBRQFNAlkCXQJhAmUCZQJpAl0CbQJxAnUCeQJ1AnECfQKBAoUChQKJAn0CaQJlAoECgQJ9AmkCjQKRApUCkQKZApUCbQKVApkCcQJtApkCiQKFAp0CoQKJAp0CnQKlAqECjQKpAq0CrQKxAo0CkQKNArECoQKlArUCuQKhArUCtQK9ArkCwQK5Ar0CvQLFAsECyQLBAsUCxQLNAskC0QLJAs0CzQLVAtEC2QLRAtUC3QLhAuUC5QLpAt0C7QLdAukC6QLxAu0C9QLtAvEC8QL5AvUC/QL1AvkC+QMBAv0CqQL9AwECrQKpAwEDBQMJAw0DEQMNAwkDCQMVAxEDGQMRAxUDFQMdAxkDIQMZAx0DHQMlAyEDKQMhAyUDJQMtAykDMQMpAy0DLQM1AzEDOQMxAzUDNQM9AzkDQQM5Az0DPQNFA0EDSQNBA0UDRQNNA0kDUQNJA00DTQNVA1EDWQNRA1UDVQNdA1kDYQNZA10DZQNhA10DXQNpA2UDbQNlA2kDaQNxA20DdQNtA3EDcQN5A3UDfQN1A3kDeQOBA30DhQN9A4EDgQOJA4UDjQOFA4kDiQORA40DlQONA5EDkQOZA5UDnQOVA5kDmQOhA50DpQOdA6EDoQOpA6UC2QLVA60DsQLZA60DrQO1A7EDuQOxA7UDtQO9A7kDwQO5A70DvQPFA8EDyQPBA8UDxQPNA8kD0QPJA80DzQPVA9ED2QPRA9UD1QPdA9kD3QPhA9kD5QPZA+ED4QPpA+UD7QPlA+kD6QPxA+0D9QPtA/ED8QP5A/UD/QP1A/kD+QABB/0ABQf9AAEECQQFBAEEAQQNBAkEEQQJBA0EDQQVBBEEGQQRBBUEFQQdBBkEIQQZBB0EHQcFACEHBQMNACEHpQOpACUHqQApBCUELQQlBCkEKQQxBC0ENQQtBDEEMQQ5BDUEPQQ1BDkEOQRBBD0ERQQ9BEEEQQRJBEUETQRFBEkESQRRBE0EVQRNBFEEUQRZBFUEXQRVBFkEWQRhBF0EZQRdBGEEYQRpBGUEbQRlBGkEaQRxBG0EdQRtBHEEcQR5BHUEfQR1BHkEeQSBBH0EhQR9BIEEgQSJBIUEjQSFBIkEiQSRBI0ElQSNBJEEkQSZBJUG4QCVBJkG5QLhAJkE0QDNAmECYQJdANECdQJ5AJ0E3QCdBnkA1QDdAnkAoQSlBKkErQSpBKUEsQS1BLkEvQS5BLUEwQTFBMkEtQSxBMkEtQTJBM0EvQS1BNEEyQTFBM0E0QS1BM0E1QTZBN0E4QTdBNkE2QTVBOUE5QTpBNkE2QTpBO0E8QT1BPkE+QT9BPEE9QTxBQEFBQUBBPEFBQTxBQkFDQURBRUFGQURBQ0FDQUdBRkE6QURBO0E4QTZBO0FEQUZBO0E8QT9BQkFHQUNBQkFDQUFBQkFEQTpBRUFAQUFBRUFBQUNBRUE6QTlBRUFIQUlBSkFKQUtBSEFKQUlBTEFJQUhBTUFOQU9BSEFIQUtBTkFIQU9BTUFQQUxBTUFMQUlBTUFRQVJBU0FTQVRBUUFVQVFBVEFUQVZBVUFXQVVBVkFWQVhBV0FZQVdBWEFYQVpBWUFbQVlBWkFaQVxBW0FdQVtBXEFcQV5BXUFfQV1BXkFeQWBBX0FhQV9BYEFgQWJBYUFjQWFBYkFiQWRBY0FlQWNBZEFkQWZBZUFnQWVBZkFmQWhBZ0FoQWlBZ0FqQWdBaUFpQWtBakFsQWpBa0FrQW1BbEFuQWxBbUFtQW9BbkFwQW5Bb0FvQXFBcEFyQXBBcUFxQXNBckF0QXJBc0FzQXVBdEF2QXRBdUF1QXdBdkF4QXZBd0F3QXlBeEF6QXhBeUF7QXxBfUF+QX9BgEF8QXtBgUF7QYJBgUGDQYFBgkGEQYNBgkGFQX9BhkGHQYZBf0F/QX5Bh0GDQYRBiEGEQYlBiEGKQYhBiUGJQYtBikGMQYpBi0GNQYxBi0GOQY9BkEGRQZBBj0GPQYVBkUGFQYZBkUGMQY1BkkGNQZNBkkGUQZJBk0GTQZVBlEGWQZRBlUGVQZdBlkGYQZZBl0GXQZlBmEGaQZtBnEGdQZxBm0GbQZ5BnUGfQZ1BnkGeQaBBn0GhQZ9BoEGgQaJBoUGjQaFBokGiQY5Bo0GOQZBBo0GYQZlBpEGZQaVBpEGmQaRBpUGlQadBpkGoQaZBp0GnQalBqEGqQahBqUGpQatBqkGsQapBq0GrQa1BrEGuQaxBrUGtQa9BrkGwQa5Br0GxQbBBr0GvQbJBsUGzQbFBskGyQbRBs0G1QbNBtEG0QbZBtUG3QbVBtkG2QbhBt0G4QblBt0G6QbdBuUG5QbtBukG8QbpBu0G7Qb1BvEG+QbxBvUG9Qb9BvkHAQb5Bv0G/QcFBwEFSQcBBwUFTQVJBwUF6QXlBwkHDQXpBwkHCQcRBw0HFQcNBxEHEQcZBxUHHQcVBxkHGQchBx0HJQcdByEHIQcpByUHLQclBykHKQcxBy0HNQctBzEHMQc5BzUHPQc1BzkHOQdBBz0HRQc9B0EHQQdJB0UHTQdFB0kHSQdRB00HVQdNB1EHUQdZB1UHXQdVB1kHWQdhB10HZQddB2EHYQdpB2UHbQdlB2kHaQdxB20HdQdtB3EHcQd5B3UHfQd1B3kHeQZpB30GaQZxB30HgQeFB4kHiQeNB4EHkQeVB5kHnQeZB5UHoQelB6kHqQetB6EHjQeJB6UHpQehB40HsQe1B7kHtQe9B7kHkQe5B70HlQeRB70HrQepB8EHxQetB8EHwQfJB8UHsQfNB9EH0QfVB7EHtQexB9UHxQfJB9kH3QfFB9kH2QfhB90H5QfdB+EH4QfpB+UH7QflB+kH6QfxB+0H9QftB/EH8Qf5B/UH/Qf1B/kEAQgFCAkICQgNCAEIEQgBCA0IDQgVCBEIGQgRCBUIFQgdCBkIIQgZCB0IHQglCCELzQQhCCUL0QfNBCUIKQgtCDEINQgxCC0ILQg5CDUIPQg1CDkIOQhBCD0IRQg9CEEIQQhJCEUITQhFCEkISQhRCE0IVQhNCFEIUQhZCFUIXQhVCFkIWQhhCF0IZQhdCGEIYQhpCGUIbQhlCGkIaQhxCG0IdQhtCHEIcQh5CHUIfQh1CHkIeQiBCH0IhQh9CIEIiQiFCIEIgQiNCIkIkQiJCI0IjQiVCJEImQiRCJUIlQidCJkIoQiZCJ0InQilCKEIqQihCKUIpQitCKkIsQipCK0IrQi1CLEIuQixCLUItQi9CLkIwQi5CL0IvQjFCMEIyQjBCMUIxQjNCMkL/Qf5BNEI1Qv9BNEI0QjZCNUI3QjVCNkI2QjhCN0I5QjdCOEI4QjpCOUI7QjlCOkI6QjxCO0I9QjtCPEI8Qj5CPUI/Qj1CPkI+QkBCP0JAQkFCP0JCQj9CQUJBQkNCQkJEQkJCQ0JDQkVCREJGQkRCRUJFQkdCRkJIQkZCR0JHQklCSEJKQkhCSUJLQkpCSUJJQkxCS0JNQktCTEJMQk5CTUJPQk1CTkJOQlBCT0JRQk9CUEJQQgpCUUIKQgxCUUIyQjNCUkIzQlNCUkJUQlJCU0JTQlVCVEJWQlRCVUJVQldCVkJYQlZCV0JXQllCWEJaQlhCWUJZQltCWkJcQlpCW0JbQl1CXEJeQlxCXUJdQl9CXkJgQl5CX0JfQmFCYEJiQmBCYUJhQmNCYkJkQmJCY0JjQmVCZEJmQmRCZUJlQmdCZkJoQmZCZ0JnQmlCaEJqQmhCaUJpQmtCakJsQmpCa0JrQm1CbEJuQmxCbUJtQm9CbkIBQm5Cb0ICQgFCb0J9QXxB4UHhQeBBfUHmQedBcEKAQXBC50F+QYBB50FxQnJCc0J0QnNCckJ1QnZCd0J4QndCdkJ5QnpCe0J2QnVCe0J2QntCfEJ4QnZCfUJ7QnpCfEJ9QnZCfEJ+Qn9CgEKBQoBCf0J/Qn5CgkKCQoNCf0J/QoNChEKFQoZCh0KHQohChUKGQoVCiUKKQolChUKKQoVCi0KMQo1CjkKPQo1CjEKMQpBCj0KDQo1ChEKBQn9ChEKNQo9ChEKFQohCi0KQQoxCi0KMQopCi0KNQoNCjkKJQopCjkKKQoxCjkKDQoJCjkKRQpJCk0KTQpRCkUKTQpJClUKSQpFClkKXQphCkUKRQpRCl0KRQphClkKZQpVClkKVQpJClkKaQptCnEKcQp1CmkKeQppCnUKdQp9CnkKgQp5Cn0KfQqFCoEKiQqBCoUKhQqNCokKkQqJCo0KjQqVCpEKmQqRCpUKlQqdCpkKoQqZCp0KnQqlCqEKqQqhCqUKpQqtCqkKsQqpCq0KrQq1CrEKuQqxCrUKtQq9CrkKwQq5Cr0KvQrFCsEKxQrJCsEKzQrBCskKyQrRCs0K1QrNCtEK0QrZCtUK3QrVCtkK2QrhCt0K5QrdCuEK4QrpCuUK7QrlCukK6QrxCu0K9QrtCvEK8Qr5CvUK/Qr1CvkK+QsBCv0LBQr9CwELAQsJCwULDQsFCwkLEQsVCxkLHQshCyULFQsRCykLEQstCykLMQspCy0LNQsxCy0LOQshCz0LQQs9CyELIQsdC0ELMQs1C0ULNQtJC0ULTQtFC0kLSQtRC00LVQtNC1ELWQtVC1ELXQthC2ULaQtlC2ELYQs5C2kLOQs9C2kLVQtZC20LWQtxC20LdQttC3ELcQt5C3ULfQt1C3kLeQuBC30LhQt9C4ELgQuJC4ULjQuRC5ULmQuVC5ELkQudC5kLoQuZC50LnQulC6ELqQuhC6ULpQutC6kLsQupC60LrQtdC7ELXQtlC7ELhQuJC7ULiQu5C7ULvQu1C7kLuQvBC70LxQu9C8ELwQvJC8ULzQvFC8kLyQvRC80L1QvNC9EL0QvZC9UL3QvVC9kL2QvhC90L5QvdC+EL6QvlC+EL4QvtC+kL8QvpC+0L7Qv1C/EL+QvxC/UL9Qv9C/kIAQ/5C/0L/QgFDAEMBQwJDAEMDQwBDAkMCQwRDA0MFQwNDBEMEQwZDBUMHQwVDBkMGQwhDB0MJQwdDCEMIQwpDCUObQglDCkOcQptCCkPDQsJCC0MMQ8NCC0MLQw1DDEMOQwxDDUMNQw9DDkMQQw5DD0MPQxFDEEMSQxBDEUMRQxNDEkMUQxJDE0MTQxVDFEMWQxRDFUMVQxdDFkMYQxZDF0MXQxlDGEMaQxhDGUMZQxtDGkMcQxpDG0MbQx1DHEMeQxxDHUMdQx9DHkMgQx5DH0MfQyFDIEMiQyBDIUMhQyNDIkMkQyJDI0MjQyVDJEMmQyRDJUMlQydDJkMoQyZDJ0MnQ+NCKEPjQuVCKEMpQypDK0MrQyxDKUMtQy5DL0MwQy9DLkMxQzJDM0MzQzRDMUMsQytDMkMyQzFDLEM1QzZDN0M2QzhDN0MtQzdDOEMuQy1DOEM0QzNDOUM6QzRDOUM5QztDOkM1QzxDPUM9Qz5DNUM2QzVDPkM6QztDP0NAQzpDP0M/Q0FDQENCQ0BDQUNBQ0NDQkNEQ0JDQ0NDQ0VDRENGQ0RDRUNFQ0dDRkNIQ0ZDR0NJQ0pDS0NLQ0xDSUNNQ0lDTENMQ05DTUNPQ01DTkNOQ1BDT0NRQ09DUENQQ1JDUUM8Q1FDUkM9QzxDUkNTQ1RDVUNWQ1VDVENUQ1dDVkNYQ1ZDV0NXQ1lDWENaQ1hDWUNZQ1tDWkNcQ1pDW0NbQ11DXENeQ1xDXUNdQ19DXkNgQ15DX0NfQ2FDYENiQ2BDYUNhQ2NDYkNkQ2JDY0NjQ2VDZENmQ2RDZUNlQ2dDZkNoQ2ZDZ0NnQ2lDaENqQ2hDaUNrQ2pDaUNpQ2xDa0NtQ2tDbENsQ25DbUNvQ21DbkNuQ3BDb0NxQ29DcENwQ3JDcUNzQ3FDckNyQ3RDc0N1Q3NDdEN0Q3ZDdUN3Q3VDdkN2Q3hDd0N5Q3dDeEN4Q3pDeUN7Q3lDekN6Q3xDe0NIQ0dDfUN+Q0hDfUN9Q39DfkOAQ35Df0N/Q4FDgEOCQ4BDgUOBQ4NDgkOEQ4JDg0ODQ4VDhEOGQ4RDhUOFQ4dDhkOIQ4ZDh0OHQ4lDiEOJQ4pDiEOLQ4hDikOKQ4xDi0ONQ4tDjEOMQ45DjUOPQ41DjkOOQ5BDj0ORQ49DkEOQQ5JDkUOTQ5FDkkOUQ5NDkkOSQ5VDlEOWQ5RDlUOVQ5dDlkOYQ5ZDl0OXQ5lDmEOaQ5hDmUOZQ1NDmkNTQ1VDmkN7Q3xDm0N8Q5xDm0OdQ5tDnEOcQ55DnUOfQ51DnkOeQ6BDn0OhQ59DoEOgQ6JDoUOjQ6FDokOiQ6RDo0OlQ6NDpEOkQ6ZDpUOnQ6VDpkOmQ6hDp0OpQ6dDqEOoQ6pDqUOrQ6lDqkOqQ6xDq0OtQ6tDrEOsQ65DrUOvQ61DrkOuQ7BDr0OxQ69DsEOwQ7JDsUOzQ7FDskOyQ7RDs0O1Q7NDtEO0Q7ZDtUO3Q7VDtkO2Q7hDt0NKQ7dDuENLQ0pDuEPGQsVCKkMqQylDxkIvQzBDuUPJQrlDMEPHQslCMEO6Q7tDvEO9Q75Dv0O6Q7xDvUO6Q71Dv0PAQ8FDwkPDQ8RDxUPAQ8JDw0PAQ8NDxUPGQ8dDyEPGQ8hDyUPKQ8tDzEPKQ8xDzUPOQ89D0EPOQ9BD0UPSQ9ND1EPSQ9RD1UPWQ9dD2EPWQ9hD2UPaQ9tD3EPaQ9xD3UPeQ99D4EPhQ+JD40PeQ+BD4UPeQ+FD40PkQ+VD5kPnQ+hD6UPkQ+ZD50PkQ+dD6UPqQ+tD7EPqQ+xD7UPuQ+9D8EPuQ/BD8UPyQ/ND9EPyQ/RD9UP2Q/dD+EP2Q/hD+UP6Q/tD/EP6Q/xD/UP+Q/9DAET+QwBEAUQ='),bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      const split=4+10*new DataView(bytes.buffer).getUint32(0,true);
      function program(v,f){
        const p=gl.createProgram();
        for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
          const sh=gl.createShader(type);
          gl.shaderSource(sh,'precision highp float;\n'+src);gl.compileShader(sh);
          if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
          gl.attachShader(p,sh);gl.deleteShader(sh)
        }
        gl.linkProgram(p);
        if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
        const uni={};
        for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
          const key=gl.getActiveUniform(p,i).name;uni[key]=gl.getUniformLocation(p,key)
        }
        return {p,u:uni,locations:Object.create(null)}
      }
      const model=program(`
        attribute vec3 point,norm;
        attribute float ink;
        uniform vec3 pose,heel;
        uniform float mirror;
        varying vec3 N,W,P,C;
        varying float mat;
        mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
        vec3 rotate(vec3 v){
          v.yz=turn(heel.x)*v.yz;v.xz=turn(heel.y)*v.xz;
          v.xy=turn(pose.z)*v.xy;return v;
        }
        void main(){
          P=point*.0001;N=rotate(norm);mat=ink;
          W=rotate(P)+vec3(pose.xy,heel.z);
          float d=pose.y+58.;
          C=vec3(W.x,W.z*mirror-3.6,W.y+58.);
          vec2 a=(C.xy*d-vec2(pose.x,-3.6)*C.z)/vec2(3.6,1.8);
          gl_Position=vec4(a,(C.z-d)*C.z*.25,C.z);
        }`,`
        uniform float mirror,clock,scan,speedRatio;
        varying vec3 N,W,P,C;
        varying float mat;
        void main(){
          if(W.z<-.016)discard;
          vec3 n=normalize(N),view=normalize(vec3(-C.x,-C.z,-C.y*mirror));
          vec3 R=reflect(-view,n);
          float sun=max(0.,dot(n,normalize(vec3(-.47,-.35,.85))));
          float shine=pow(max(0.,dot(R,normalize(vec3(-.39,-.4,.83)))),26.);
          float fres=pow(1.-abs(dot(n,view)),3.);
          vec3 base=vec3(.77,.833,.831);
          if(mat>.5)base=vec3(.47,.57,.59);
          if(mat>1.5)base=vec3(.9,.95,.94);
          if(mat>2.5)base=vec3(.208,.29,.32);
          if(mat>3.5)base=vec3(.058,.12,.13);
          if(mat>4.5)base=vec3(.02,.36,.30);
          float shade=.65+.38*sun+.09*n.z;
          float contact=smoothstep(.015,.26,W.z);
          float roof=1.-.29*smoothstep(.66,.9,P.z)*(1.-step(.86,P.z));
          vec3 col=base*shade*roof*mix(vec3(.52,.75,.7),vec3(1.),contact)+shine*.36+fres*.078;
          if(mat>5.5){
            col=vec3(.023,.113,.131)+vec3(.14,.25,.26)*smoothstep(.14,.83,R.z)+vec3(.17,.36,.32)*exp(-abs(R.z-.24-.06*sin(R.x*6.))*41.)+fres*.27+shine*.47;
            float ridge=.22+.072*sin(17.*R.x)+.028*cos(41.*R.y);
            col+=vec3(.07,.116,.133)*smoothstep(ridge-.02,ridge+.09,R.z);
            col+=vec3(.09,.4,.27)*exp(-abs(R.x+.33)*24.);
          }
          if(mat>6.5)col=vec3(.18,.99,.78)+vec3(.58,.09,.15)*(.46+.44*sin(P.x*5.-clock*7.)+scan);
          if(mat>7.5)col=vec3(.91,1.,.98);
          if(mat>8.5)col=vec3(1.,.61,.18);
          float dwell=step(.001,scan)*(1.-smoothstep(.90,1.,scan));
          float sweep=exp(-abs(P.x-(2.36-4.72*scan))*3.4)*dwell;
          col+=vec3(.18,.85,.57)*(sweep+.23*sin(scan*3.14159));
          float grain=sin(39.*P.x+clock*21.)+.49*cos(83.*P.x+clock*35.)+.51*sin(164.*P.y+clock*24.);
          float lift=.027+.075*exp(-abs(P.x-1.17)*1.89)+.03*smoothstep(1.45,2.1,-P.x);
          float surf=1.-smoothstep(-.008,lift+.014,W.z-grain*lift*.24);
          col=mix(col,vec3(.53,.812,.758)+.087*grain,surf*(.115+.755*speedRatio));
          if(P.z>1.18)col+=vec3(.12,.78,.57)*pow(max(0.,dot(n.xy,vec2(sin(clock*4.),cos(clock*4.)))),10.);
          col=mix(col,vec3(.83,.907,.918),.36*smoothstep(32.,72.,C.z));
          gl_FragColor=vec4(col,1.);
        }`);
      const surface=program(`
        attribute vec2 point;
        varying vec2 pixel;
        void main(){
          pixel=(point*vec2(.5,-.5)+.5)*vec2(1920.,1080.);
          gl_Position=vec4(point,0.,1.);
        }`,`
        varying vec2 pixel;
        uniform sampler2D film,water;
        uniform vec3 pose;
        uniform vec4 stage;
        uniform float clock,drive,echo;
        float hash(vec2 p){
          vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
          a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
        }
        float noise(vec2 p){
          vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        vec4 sampleHull(vec2 q,float row){
          if(max(abs(q.x),abs(q.y))>.499)return vec4(0.);
          vec2 a=vec2(.5,row)+q*vec2(1.,.5);
          vec2 r=vec2(.00031,.00031)*clamp((58.+pose.y)/24.,1.,2.5);
          return .25*(texture2D(film,a+r)+texture2D(film,a-r)+texture2D(film,a+vec2(r.x,-r.y))+texture2D(film,a-vec2(r.x,-r.y)));
        }
        float band(float d,float w){return exp(-abs(d)/w);}
        void main(){
          float s=stage.x,vis=stage.y;
          float d=58.+pose.y,mag=2090.66667/d;
          vec2 origin=vec2(1253.76+pose.x*mag,584.4+3.6*mag);
          vec2 q=(pixel-origin)/mag;
          vec2 uv=q/vec2(7.2,-3.6);
          vec4 ship=sampleHull(uv,.75);
          float z=7526.4/max(.1,pixel.y-584.4);
          vec2 world=vec2((pixel.x-1253.76)*z/2090.66667,z-58.);
          vec2 f=vec2(cos(pose.z),sin(pose.z));
          vec2 offset=world-pose.xy;
          vec2 local=vec2(dot(offset,f),dot(offset,vec2(-f.y,f.x)));
          float wet=texture2D(water,pixel/vec2(1920.,1080.)).r;
          vec3 waterColor=vec3(.045,.205,.174);
          float a=0.;
          if(wet>.01){
            float shadow=length(local*vec2(.485,1.39));
            a=.75*(1.-smoothstep(.77,1.39,shadow));
            // Mirrored render uses the underside of the camera frustum, clipped at actual water level.
            if(abs(uv.x)<.54&&abs(uv.y)<.54){
              float h=smoothstep(-.21,1.5,q.y);
              float bend=noise(vec2(q.x*2.8+clock*.9,q.y*38.-clock*2.))-.5;
              vec2 rip=vec2(bend*.27+.035*sin(52.*q.y+clock*4.),.065*sin(q.x*6.+q.y*22.-clock*3.)+.085*bend);
              vec4 ref=sampleHull((q+h*rip)/vec2(7.2,-3.6),.25);
              float r=ref.a*(.58-.26*h+.18*bend);
              waterColor=mix(waterColor,ref.rgb/max(.01,ref.a)*vec3(.69,.87,.82),r/max(.001,a+r*(1.-a)));
              a+=r*(1.-a);
            }
            // Recover the closest point of the traversed centre line on the water plane.
// The wake remains in world space after the bow has changed course.
vec2 arm=world-vec2(6.96,-22.85);
float ang=atan(max(.0001,-arm.y),max(.0001,-arm.x));
float arc=32.85+12.*ang;
float crossTrack=12.-length(arm);
if(arm.y>=0.){arc=10.-world.y;crossTrack=world.x+5.04-.40*sin(.325*(arc-10.))*smoothstep(7.,13.,arc)*(1.-smoothstep(25.85,32.85,arc));}
else if(arm.x>=0.){arc=51.69956+arm.x;crossTrack=world.y+34.85;}
float back=s-arc;
float aft=max(0.,back-1.89);
float age=aft/3.48;
float taper=1.-smoothstep(10.,26.,back);
if(stage.z>.001&&back>-2.45&&taper>.001&&abs(crossTrack)<8.5){
  float side=abs(crossTrack);
  float life=stage.z*smoothstep(-2.15,-.96,back)*taper*smoothstep(3.6,8.,arc);
  vec2 drift=vec2(arc+clock*.51,crossTrack);
  float churn=noise(drift*vec2(3.5,6.)+vec2(0.,clock*.33));
  float grain=noise(drift*vec2(12.,22.)-vec2(age,clock*.49));
  float cell=noise(drift*vec2(1.15,2.7)+clock*.17)-.5;
  float jitter=(churn-.5)*.103+cell*(.17+age*.074);
  float width=.116+.15*age;
  float wakeDist=side-(.37+.31*max(0.,back+1.54))+jitter;
  float outer=band(wakeDist,.072+.07*age);
  float crest=band(wakeDist-.32-.14*age,.073+.035*age);
  float breaker=band(wakeDist+.32+.061*age,.17+.04*age);
  float fan=smoothstep(.1,.9,back)*taper;
  float jet=band(side-.45-.075*aft+jitter,width)*smoothstep(1.67,2.34,back)*exp(-age*.52);
  float wash=(1.-smoothstep(.34,.9+age*.47,side))*smoothstep(1.98,2.8,back)*exp(-age*.7);
  float fleck=smoothstep(.35,.75,.48*churn+.52*grain+.21*cell);
  float ripple=.5+.5*cos(wakeDist*19.-age*4.+1.8*cell);
  float swell=fan*band(wakeDist-.42,.89)*ripple;
  float trough=life*min(.57,.34*swell+.21*band(wakeDist-.16,.13)+.32*wash+.32*jet);
  float foam=(outer*(.74+.36*grain)+crest*.46*fan+breaker*.39+jet*1.16+wash*.69)*(.36+fleck*1.15);
  // Two pressure ridges flank the stem. The nearest eddy stays tied to the hull.
  float stem=band(abs(local.y)-.225-.319*(1.78-local.x)+.05*(churn-.5),.105);
  float bow=drive*stem*smoothstep(.28,1.2,local.x)*(1.-smoothstep(1.76,2.,local.x));
  float white=clamp(life*(foam+.16*swell)+bow*(.49+.47*fleck),0.,.91);
  waterColor=mix(waterColor,vec3(.012,.34,.31),trough/max(.001,a+trough*(1.-a)));
  a+=trough*(1.-a);
  waterColor=mix(waterColor,mix(vec3(.53,.889,.813),vec3(.968,1.,.983),.75*fleck+.19*outer),white/max(.001,a+white*(1.-a)));
  a+=white*(1.-a);
}
// Rings of light briefly reflect between the two gate shoes when the scanner passes.
float ping=1.-smoothstep(.04,1.,abs((s-10.)/4.));
float phase=distance(world,vec2(-5.04,0.))-(s-8.)*1.45;
float signal=ping*(.54*band(phase,.126)+.25*band(phase+.62,.22));
waterColor=mix(waterColor,vec3(.29,1.,.78),signal/max(.001,a+signal*(1.-a)));
a+=signal*(1.-a);

            // At rest a ripple travels out from the hull. A click adds two distinct sonar fronts.
float idle=1.-drive;
float range=length(offset);
float distanceToSide=length(local/vec2(2.01,.693));
float slosh=.5+.5*cos(13.*distanceToSide-2.8*clock+sin(3.*local.x+clock));
float edge=idle*band(distanceToSide-1.11,.29)*(.14+.24*slosh);
float aged=clamp(echo/2.48,0.,1.);
float travel=range-echo*3.36;
float pulse=(band(travel,.089)+.64*band(travel+.75,.058)+.23*band(travel+.13,.46))*smoothstep(.04,.32,echo)*(1.-smoothstep(.46,1.,aged));
float theta=atan(offset.y,offset.x+.00001)+echo*4.65;
float beam=pow(max(.0,cos(theta)),26.)*smoothstep(.01,.2,aged)*(1.-smoothstep(.46,.83,aged))*(1.-smoothstep(2.4,4.6,range));
float ticks=band(range-3.24,.043)*smoothstep(-.07,.11,sin(theta*18.))*smoothstep(.13,.36,aged)*(1.-smoothstep(.48,.85,aged));
float cyan=clamp(pulse+.37*beam+.75*ticks,0.,.96);
float tint=max(edge,cyan);
waterColor=mix(waterColor,mix(vec3(.68,.97,.89),vec3(.035,1.,.76),cyan),tint/max(.001,a+tint*(1.-a)));
a+=tint*(1.-a);

          }
          a*=wet;
          float alpha=ship.a+a*(1.-ship.a);
          gl_FragColor=vec4((ship.rgb+waterColor*a*(1.-ship.a))/max(.001,alpha),vis*alpha);
        }`);
      const vertices=gl.createBuffer(),indices=gl.createBuffer(),square=gl.createBuffer();
      function store(target,id,arr){
        gl.bindBuffer(target,id);gl.bufferData(target,arr,gl.STATIC_DRAW)
      }
      store(gl.ARRAY_BUFFER,vertices,bytes.subarray(4,split));
      store(gl.ELEMENT_ARRAY_BUFFER,indices,bytes.subarray(split));
      store(gl.ARRAY_BUFFER,square,new Float32Array([-1,-1,3,-1,-1,3]));
      const fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer(),film=gl.createTexture();
      const size=1024;
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.bindTexture(gl.TEXTURE_2D,film);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,film,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('WL07 framebuffer');
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,arcTexture);
      const attributes=[];
      function bind(obj,name,count,type,stride,offset,norm=false){
        const loc=obj.locations[name]??=gl.getAttribLocation(obj.p,name);
        gl.enableVertexAttribArray(loc);attributes.push(loc);
        gl.vertexAttribPointer(loc,count,type,norm,stride,offset)
      }
      function clear(){for(const i of attributes)gl.disableVertexAttribArray(i);attributes.length=0}
      const clamp=x=>Math.min(1,Math.max(x,0)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
      // Droplets leave the two chines and the two pump outlets in model coordinates.
      // Instances have different launch times, velocities and gravity-limited lifetimes.
      const droplets=program(`
        attribute float index;
        uniform vec3 pose;
        uniform vec2 timing;
        varying float opacity;
        float rand(float k){return fract(sin(k*128.351)*43758.55);}
        void main(){
          float j=index+1.,r=rand(j),r2=rand(j+91.8),r3=rand(j+44.);
          float side=mod(index,2.)*2.-1.;
          float stern=step(370.,index);
          float launch=.78+1.06*r2-.19*stern;
          float age=fract(timing.x*4.905/launch+r3);
          float t=age*launch/4.905;
          float start=1.84-r*.49;
          float x=mix(start,-1.87,stern)-t*(1.78+r*1.32+stern*1.72);
          float y=side*(mix(.27+(1.84-start)*.42,.435,stern)+(1.43+1.17*r3)*t);
          float z=.008+t*(launch-4.905*t);
          float u=cos(pose.z),v=sin(pose.z);
          vec2 world=pose.xy+vec2(u*x-v*y,v*x+u*y);
          float d=pose.y+58.,Z=world.y+58.;
          vec2 a=(vec2(world.x,z-3.6)*d-vec2(pose.x,-3.6)*Z)/vec2(3.6,1.8);
          gl_Position=vec4(a,(Z-d)*Z*.25,Z);
          gl_PointSize=2.7+5.17*r*r;
          opacity=timing.y*(.48+.49*r3)*(1.-smoothstep(.56,1.,age))*smoothstep(.0,.085,age);
        }`,`
        varying float opacity;
        void main(){
          float r=length(gl_PointCoord-.5);
          float o=(1.-smoothstep(.12,.5,r))*opacity;
          gl_FragColor=vec4(.89,.998,.97,o);
        }`);
      const sprayBuffer=gl.createBuffer();
      store(gl.ARRAY_BUFFER,sprayBuffer,Float32Array.from({length:570},(_,i)=>i));
      function spray(x,y,angle,t,drive){
        gl.viewport(0,size/2,size,size/2);
        gl.useProgram(droplets.p);
        gl.uniform3f(droplets.u.pose,x,y,angle);gl.uniform2f(droplets.u.timing,t,drive);
        gl.bindBuffer(gl.ARRAY_BUFFER,sprayBuffer);
        bind(droplets,'index',1,gl.FLOAT,0,0);
        gl.enable(gl.BLEND);gl.depthMask(false);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.POINTS,0,[570,420,285][level]);
        gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);clear();
      }

      // Follow the W camera. A bend in world space turns the bow before it displaces the hull.
      const sin=Math.sin,cos=Math.cos;
      const drift=u=>.40*sin(.325*(u-10))*ease((u-7)/6)*ease((32.85-u)/7);
      const end=44.69,duration=4.28,speed=3.48,slowAt=(end-4)/speed-duration/2;
      const berth=slowAt+duration;
      let started=null,previous=0,lastPing=-30,focus=0,round=-1;
      const sonar=document.createElement('button');
      sonar.className='land';sonar.id='skiff';sonar.hidden=true;sonar.inert=true;
      sonar.setAttribute('aria-label','巡检艇 · 启动水文扫描');
      sonar.style.cssText='position:absolute;left:58%;top:70%;width:18%;height:13%;pointer-events:none';
      const scene=document.getElementById('terrain');
      scene.append(sonar);
      const toPoint=(x,y,z)=>[1253.76+x*2090.66667/(y+58),584.4+(3.6-z)*2090.66667/(y+58)];
      let hit=[],hovered=false;
      const inside=(x,y)=>hit.some(poly=>{
        let odd=false;
        for(let i=0,j=poly.length-1;i<poly.length;j=i++){
          const [a,b]=poly[i],[c,d]=poly[j];
          if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd
        }
        return odd
      });
      function ping(){
        if(sonar.hidden||root.dataset.stage==='large'||!active()||elapsed-lastPing<2.48)return;
        lastPing=elapsed;
        window.dispatchEvent(new CustomEvent('wl-passage',{detail:'sonar'}))
      }
      sonar.onclick=ping;
      sonar.onfocus=()=>{if(window.wlBoat)window.wlBoat.hover=true};
      window.wlBoat={
        hit:(x,y)=>!sonar.hidden&&inside(x,y),
        ping,
        set hover(v){hovered=v},
        hide(){sonar.hidden=true;sonar.inert=true;hovered=false;focus=0;lastPing=-30;this.beacon=null}
      };
      return t=>{
        if(!intro.done)return;
        if(round!==intro.round){round=intro.round;started=t;previous=0}
        if(intro.park){
          started=t-berth-4;previous=end;intro.park=false
        }
        const age=t-started;
        const u=clamp((age-slowAt)/duration);
        // Integrate smoothstep velocity so the last frame of the glide has zero speed.
        const s=4+speed*(Math.min(age,slowAt)+duration*(u-u**3+.5*u**4));
        const drive=1-ease(u),still=1-drive;
        const foam=1-ease((age-slowAt-1)/(duration+2.1));
        passage=s;wash=foam;
        const angle=clamp((s-32.85)/(6*Math.PI))*Math.PI/2;
        const wait=Math.max(0,age-berth);
        const settle=still*Math.exp(-wait*1.25)*sin(wait*3.45);
        const x=-5.04+12*(1-cos(angle))+drift(s)+still*(.054*sin(t*.98)+.027*sin(1.58*t))+.092*settle;
        const y=Math.max(-22.85,10-s)-12*sin(angle)+still*.054*cos(.8*t);
        const course=Math.atan((drift(s+.035)-drift(s-.035))/.07);
        const yaw=angle-Math.PI/2+course+.015*sin(t*1.13)*drive+still*(.025*sin(.91*t)+.013*sin(.53*t))+.032*settle;
        const roll=ease((s-32.85)/3.8)*drive;
        const vis=ease(age/1.55);
        const pingAge=t-lastPing;
        const answering=pingAge<2.32;
        const scan=answering?clamp(pingAge/.95):clamp((s-7.66)/4.68);
        const kick=answering ? .018*sin(pingAge*6.3)*Math.exp(-pingAge*1.65) : 0;
        const bank=-.065*roll+.009*sin(3.1*t)+still*(.039*sin(1.65*t+.21)+.012*cos(2.27*t))+kick;
        const trim=.013*drive+.009*cos(t*3.4)+still*(.019*cos(1.44*t)-.01*sin(2.06*t))-.016*settle;
        const lift=.014*sin(t*3.4)+.006*sin(t*5.1)+still*(.047*sin(1.76*t)+.019*cos(2.29*t))+kick;
        if(previous<8.4&&s>=8.4)window.dispatchEvent(new CustomEvent('wl-passage',{detail:'gate'}));
        if(previous<43.2&&s>=43.2)window.dispatchEvent(new CustomEvent('wl-passage',{detail:'relay'}));
        window.wlAudio?.scene(age,drive,Math.min(1,.304+2.18*x/(y+58)),true);
        if(age>=berth&&!intro.landed){
          if(previous<end&&age<berth+.2)window.wlSound?.('dock');
          intro.landing()
        }
        previous=s;
        if(age>=berth-.35){
          // Same three rotations and camera as the shader. Independent outlines keep the
          // water between radar and cabin clickable and follow the pitch of the bow.
          const cb=cos(bank),sb=sin(bank),ct=cos(trim),st=sin(trim),cy=cos(yaw),sy=sin(yaw)
          const mark=(a,b,c)=>{
            const B=b*cb-c*sb,C=b*sb+c*cb;
            const A=a*ct-C*st;
            return toPoint(x+A*cy-B*sy,y+A*sy+B*cy,lift+a*st+C*ct)
          };
          hit=[
            [mark(-2.22,.34,.4),mark(-.78,.68,.57),mark(.9,.62,.55),mark(2.23,0,.67),mark(2.16,-.13,.12),mark(1.66,-.56,-.09),mark(-1.86,-.73,-.1),mark(-2.18,-.52,.02)],
            [mark(-1.05,.6,1.11),mark(.78,.62,1.1),mark(1.31,-.28,.38),mark(.88,-.67,.22),mark(-1.02,-.7,.25)],
            [mark(-1.57,.23,1.48),mark(-.81,.23,1.48),mark(-1.03,-.25,.36),mark(-1.72,-.24,.36)]
          ];
          if(sonar.hidden){sonar.hidden=false;sonar.inert=false}
          focus+=((hovered||sonar.matches(':focus-visible')?1:0)-focus)*(1-Math.exp(-Math.min(lastDt,64)/147));
          const radar=mark(-1.179,0,1.26);
          window.wlBoat.beacon=[...radar,focus,pingAge]
        }

        gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
        gl.useProgram(model.p);
        gl.uniform3f(model.u.pose,x,y,yaw);
        gl.uniform3f(model.u.heel,bank,trim,lift);gl.uniform1f(model.u.speedRatio,drive);
        gl.uniform1f(model.u.clock,t);gl.uniform1f(model.u.scan,scan);
        gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        bind(model,'point',3,gl.SHORT,10,0);bind(model,'norm',3,gl.BYTE,10,6,true);bind(model,'ink',1,gl.UNSIGNED_BYTE,10,9);
        for(const sign of [1,-1]){
          gl.viewport(0,sign>0?size/2:0,size,size/2);
          gl.uniform1f(model.u.mirror,sign);gl.drawElements(gl.TRIANGLES,(bytes.length-split)/2,gl.UNSIGNED_SHORT,0)
        }
        clear();if(drive>.004)spray(x,y,yaw,t,drive);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.viewport(0,0,layer.width,layer.height);
        gl.enable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
        gl.useProgram(surface.p);
        gl.uniform1i(surface.u.water,1);gl.uniform1i(surface.u.film,7);
        gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,film);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform1f(surface.u.clock,t);gl.uniform3f(surface.u.pose,x,y,yaw);
        gl.uniform4f(surface.u.stage,s,vis,foam,scan);
        gl.uniform1f(surface.u.drive,drive);gl.uniform1f(surface.u.echo,Math.min(5,pingAge));
        gl.bindBuffer(gl.ARRAY_BUFFER,square);bind(surface,'point',2,gl.FLOAT,0,0);
        gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.floor(layer.width*.35),0,Math.ceil(layer.width*.65),Math.ceil(layer.height*.45));
        gl.drawArrays(gl.TRIANGLES,0,3);clear();
        gl.disable(gl.SCISSOR_TEST);
        gl.bindTexture(gl.TEXTURE_2D,arcTexture);
      }
    }

    const terrain=geometry(worldVS,fragment,[[-1,-1,3,-1,-1,3],[0,1,2]],[['pos',2]]);
    const threads=geometry(guideVS,guideFS,guides(),[['xyz',3],['normal',3],['path',2]]);
    for (const [i,source] of [image,survey,...plates].entries()) {
      yield source;
      const src=i===1?shore():source;
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for (const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
      for (const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i===2);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);

    }
    if (gl.getError()!==gl.NO_ERROR) throw Error('Texture unavailable');

    let passBoat;
    try{passBoat=patrol()}catch(err){console.error('WL07',err);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    return t=>{
      const rect=intro.viewport;
      intro.camera(lastDt,t,rect.width,rect.height);
      const scale=Math.min(devicePixelRatio,budgets[level]/Math.max(1,rect.width));
      const w=Math.max(1,Math.round(rect.width*scale));
      const h=Math.max(1,Math.round(rect.height*scale));
      if(layer.width!==w || layer.height!==h){
        layer.width=w; layer.height=h;
        gl.viewport(0,0,layer.width,layer.height);
      }
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
      terrain(t);
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
      threads(t);
      if(passBoat)passBoat(t);

    };
  }
  // Cap *both* canvases together. Wait out shader compilation, tab switches and short stalls.
// Static poster, DOM text and the wheel never share the dynamic water resolution.
  const budgets=[2560,1920,1440]
  let level=0,cost=0,seen=0,stable=0,slowWindows=0,guard=false
  function budget(next){
    level=next;intro.limit=budgets[level];wlPerf.rank=level
    stable=slowWindows=cost=seen=slow=0
    root.dataset.tier=String(next)
  }
  function setPreset(){
    budget(Math.max(0,['high','balanced','eco'].indexOf(wlPrefs.quality)))
    if(guard){guard=false;failed=false;sync()}
  }
  let callback=0
  function adapt(dt){
    if(wlPrefs.quality!=='auto'||!intro.done||!dt||dt>240||document.getElementById('terminal').open){
      cost=seen=stable=slowWindows=0;return
    }
    cost+=dt;seen++
    if(cost<1400)return
    const mean=cost/seen
    // Two bad windows to drop, twelve steady seconds to return.
    slowWindows=mean>32?slowWindows+1:0
    stable=mean<20?stable+cost:0
    if(slowWindows>=2&&level<2)budget(level+1)
    else if(stable>=12000&&level>0)budget(level-1)
    cost=seen=0
  }

  let draw, frame=0, last=0, elapsed=0, slow=0, failed=false,lastDt=0;
  setPreset()
  window.addEventListener('wl-quality',setPreset)
  function stop() {
    window.wlBoat?.hide();if(!root.classList.contains('wl-cross'))intro.clear();intro.enable(false);
    window.wlAudio?.scene(-1,0,0,root.dataset.view==='home');
    cancelAnimationFrame(frame);
    mx=my=vx=vy=frame=last=callback=slow=0;
    cost=seen=stable=0;
    near=phase=0; aim=heading=Math.PI/2;
    drops.fill(0); flowBase.fill(-1.62*1.43); dam=wind=pulse=-10;
    if(!root.classList.contains('wl-cross')||failed||reduce.matches||root.dataset.motion==='off'||document.hidden)layer.style.display='none';
  }
  function tick(now) {
    const dt=now-last;
    adapt(callback?now-callback:0);callback=now
    if(!last || dt>=((level===2&&intro.done||document.getElementById('terminal').open&&intro.done)?30:12.4)) {
      if(last) elapsed+=Math.min(dt,100)/1000;
      slow=last && dt>115 ? slow+1 : 0;

      if(slow>10 && level<2 && wlPrefs.quality==='auto')budget(level+1)
      if(slow>10) { guard=true;failed=true;root.dataset.renderer='poster';intro.finish();stop();return; }
      const ease=1-Math.exp(-Math.min(dt,66)/145);
      vx+=(mx-vx)*ease; vy+=(my-vy)*ease;
      aim+=(heading-aim)*ease;
      near+=(Math.max(0,bounded(Number(window.wlNear)||0))-near)*ease;
      if(last)phase+=Math.min(dt,100)*.001*(1.93+1.6*near+6.5*Math.max(0,1-(elapsed-pulse)/1.46));
      lastDt=last?dt:16;last=now;
      if(!intro.live)intro.enable(true);
      intro.advance(now);
      draw(elapsed);
      layer.style.display='block';
    }
    frame=requestAnimationFrame(tick);
  }
  function active(){
    return !failed && !document.hidden && !reduce.matches && root.dataset.motion!=='off' &&
      root.dataset.view==='home';
  }
  function fallback(err) {
    if(failed)return;
    if(err && err.message!=='WebGL unavailable')console.warn('Water effects unavailable',err.message)
    root.dataset.renderer='poster';failed=true;preparation=null;intro.finish();stop()
  }
  // One iterator owns the GL state. Pause between uploads when the visitor
  // leaves home, and resume the same texture slot on return.
  let preparation=null,decoding=false
  function prepare(){
    frame=0
    if(!active())return
    try{
      preparation ||= init()
      const {value,done}=preparation.next()
      if(done){
        draw=value;preparation=null
        root.dataset.renderer='webgl'
        sync()
        document.dispatchEvent(new Event('wl-lake-ready'))
      }else{
        decoding=true
        value.decode().then(()=>{
          decoding=false
          sync()
        },fallback)
      }
    }catch(err){fallback(err)}
  }
  function sync() {
    if(!active()){stop();return}
    if(!frame&&!decoding)frame=requestAnimationFrame(draw?tick:prepare)
  }
  layer.addEventListener('webglcontextlost',()=>{guard=false;fallback()})
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-view','data-motion']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',sync);
  reduce.addEventListener('change',sync);
  sync();
})();

;(()=>{
 const root=document.querySelector('main'),s=root.dataset
 const menu=document.querySelector('#menu'),plate=menu.querySelector('img:not(.info)')
 const thumbs=[...menu.querySelectorAll('.thumb')], faces=[...menu.querySelectorAll('.info')]
 const make=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e}
 const stack=make('div','',menu);stack.id='copyStack';stack.ariaHidden='true'
 const spine=make('div','',menu);spine.id='spine'
 const staticMode=()=>s.motion==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches
 // Crop the original 1600 × 900 typography at its authored baselines.
 const strips=faces.map(face=>[[152,199],[201,351],[375,439],[439,480],[630,717],[720,780]].map(([a,b])=>{
   const strip=make('div','ribbon',stack),im=face.cloneNode()
   strip.style.top=a/9+'%';strip.style.height=(b-a)/9+'%'
   im.className='';im.alt='';im.style.top=-a/(b-a)*100+'%'
   if(a===375){
     strip.hidden=true
     strip.dataset.item=faces.indexOf(face)
     strip.style.top='40.4%'
     strip.style.height='13.55%'
   }else if(a!==439)strip.append(im)
   return strip
 }))
 thumbs.forEach((b,i)=>{
   const f=make('span','folio',b), c=make('span','crop',f),im=plate.cloneNode()
   im.style.left=-(80+164*i)/1.5+'%';c.append(im)
   make('i','',f)
   b.onpointermove=e=>{
     const r=b.getBoundingClientRect()
     f.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*28+'deg')
     f.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*26+'deg')
   }
 })
 const canvas=document.createElement('canvas')
 canvas.id='field';canvas.ariaHidden='true'
 menu.before(canvas)
 const ctx=canvas.getContext('2d')
let pick=-1,view='',over=-1,mouse=[-300,-300],raf=0,prev=0
 const strength=()=>({A:.53,B:1,C:1.34})[s.mode]||1
 function hover(j){
   if(over===j)return
   over=j
   thumbs.forEach((b,i)=>{
     b.classList.toggle('hot',i===j)
     b.style.setProperty('--yield',j<0?'0%':(i-j)*3.5+'%')
   })
 }
 // Snapshot all composited poses before the first write, including delayed strips.
 function sample(el){
   const cs=getComputedStyle(el)
   return {transform:cs.transform,opacity:+cs.opacity}
 }
 function update(){
   const v=s.view,n=+s.pick,opening=v==='dial'&&view==='home'
   const change=pick!==n,dir=(n-pick+3)%3===1?1:-1
   const reduced=staticMode()
   if(change||v!==view||reduced||document.hidden){
    const animate=!reduced&&v==='dial'&&(change||opening)
    ledger.select(n,dir,opening,animate&&!document.hidden)
    const poses=animate?strips.map(row=>row.map(sample)):null
    const photos=animate?thumbs.map(sample):null
    if(v!=='dial'||opening||reduced)release()
    if(animate)pressure=Math.min(1.2,pressure*.38+.74*strength())
    if(opening||reduced){fold=foldSpeed=0;prev=0}
    spine.style.transform='translateX('+n*109.33333+'%)'
    strips.forEach((group,i)=>group.forEach((el,k)=>{
     if(el.hidden)return
     const visible=n===i
     el.getAnimations().forEach(a=>a.cancel())
     el.style.opacity=visible?'1':'0'
     if(!animate)return
     if(k===1&&visible)ledger.heading(el,dir,opening)
     const old=poses[i][k]
     const vertical=k<2||k===4
     const vector=sign=>vertical?'translateY('+sign*dir*83+'%)':'translateX('+sign*dir*11+'%)'
     if(visible){
       const carry=!opening&&old.opacity>.001
       el.animate([carry?old:{opacity:0,transform:vector(1)},{opacity:1,transform:'none'}],
         {fill:'backwards',duration:carry?225:326,delay:carry?0:(opening?348:38)+k*(opening?32:23),easing:'cubic-bezier(.19,.78,.15,1)'})
     }else if(!opening&&old.opacity>.001){
       el.animate([old,{opacity:0,transform:vector(-1)}],{duration:142,easing:'ease-out'})
     }
    }))
    thumbs.forEach((b,i)=>{
      b.getAnimations().forEach(a=>a.cancel())
      if(!animate)return
      b.animate([opening?{transform:'translateY(45%)',opacity:0}:photos[i],
        {transform:'translateY('+(i===n?-13:-4)+'%)',opacity:1,offset:.42},{transform:'none',opacity:1}],
        {duration:385,delay:opening?490+i*41:0,fill:'backwards',easing:'cubic-bezier(.28,.66,.26,1)'})
    })
   }
   pick=n;view=v
   if(document.hidden||reduced||view==='home'||view==='projects'){
     cancelAnimationFrame(raf);raf=0;prev=0;release()
     if(reduced||document.hidden){pressure=air=energy=0}
     ctx.clearRect(0,0,canvas.width,canvas.height)
   }else if(!raf)raf=requestAnimationFrame(draw)
 }

 // Faceted jade crystals. Rotate a bipyramid in 3D, then depth-sort its faces.
 const colors=['#056753','#21c795','#d8fff6','#84d7c9','#007561','#c2fff3','#399b8c','#69af9c']
 // Reuse geometry and sort by depth, breaking ties in original face order.
 const vertices=[[0,-1.36,0],[0,1.36,0],[.79,0,0],[0,0,.79],[-.79,0,0],[0,0,-.79]]
 const points=vertices.map(()=>[0,0,0])
 const facets=Array.from({length:8},(_,i)=>({
   a:points[+(i>3)],b:points[2+i%4],c:points[2+(i+1)%4],z:0,i
 }))
 const compareDepth=(a,b)=>a.z-b.z||a.i-b.i
 function crystal(x,y,r,phase,alpha){
   const ca=Math.cos(phase),sa=Math.sin(phase)
   for(let i=0;i<vertices.length;i++){
     const [u,v,w]=vertices[i],p=points[i]
     const h=u*ca+w*sa,d=w*ca-u*sa,k=v*.92-d*.39
     p[0]=x+r*(h*.81-k*.58);p[1]=y+r*(k*.81+h*.58);p[2]=d*.92+v*.39
   }
   for(const face of facets)face.z=face.a[2]+face.b[2]+face.c[2]
   ctx.globalAlpha=alpha
   for(const {a,b,c,z,i} of facets.sort(compareDepth)){
     ctx.beginPath()
     ctx.lineTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1])
     ctx.closePath();ctx.fillStyle=colors[i];ctx.fill()
     ctx.strokeStyle=z>0?'#f4fffb':'#297c67';ctx.lineWidth=.58;ctx.stroke()
   }
 }
// Inertial jade field. All lengths use the artwork's 1600 x 900 design grid.
 const poses=[
   [[460,221,18],[546,157,9],[394,286,6],[560,283,12],[650,667,13],[539,708,7],[610,608,6],[368,222,4]],
   [[515,187,16],[452,227,11],[588,167,7],[407,277,9],[577,681,11],[487,694,5],[649,619,8],[361,264,6]],
   [[428,259,12],[571,229,16],[510,310,5],[477,166,7],[625,621,16],[486,688,9],[596,717,5],[358,191,7]]
 ]
 const cap=(x,a,b)=>Math.min(b,Math.max(a,x))
 const approach=(a,b,hz,dt)=>a+(b-a)*(1-Math.exp(-hz*dt))
 const phases=[0,0,0]
 const pieces=Array.from({length:43},(_,i)=>{
   const j=i%8,[x,y,r]=poses[0][j],ph=i*2.39996,fine=i>=8
   return {j,x,y,r,ph,fine,vx:0,vy:0,roll:ph,spin:0,hot:0,shine:0,
     weight:fine?14+(i%5):12-r*.26,drift:fine?23+(i%7)*6:11}
 })
 let air=0,pressure=0,energy=0,clock=0,turn=0,ray=0,fold=0,foldSpeed=0
 const stride=[1,2,3]
 let pointerX=0,pointerY=0,stamp=0,modal=false
 function pointer(e){
   const rect=menu.getBoundingClientRect()
   const x=(e.clientX-rect.left)*1600/rect.width,y=(e.clientY-rect.top)*900/rect.height
   const ms=e.timeStamp-stamp
   if(stamp&&ms>0&&ms<90){
    pointerX=cap(pointerX*.46+(x-mouse[0])*12/ms,-1,1)
    pointerY=cap(pointerY*.46+(y-mouse[1])*12/ms,-1,1)
   }
   mouse=[x,y];stamp=e.timeStamp
 }
 function release(){mouse=[-300,-300];stamp=pointerX=pointerY=0;hover(-1)}
 function draw(now){
   raf=0
   if(view!=='dial'&&view!=='detail'||document.hidden||staticMode())return
   const scale=wlPerf.rank, gate=scale===2?30:scale===1?15:6.5
   if(prev&&now-prev<gate){raf=requestAnimationFrame(draw);return}
   const dt=prev?cap((now-prev)*.001,0,.05):1/90
   prev=now
   const panel=canvas.parentElement
   const W=Math.ceil((panel.id==='panelFrame'?panel.clientWidth:root.clientWidth)*.56*Math.min(devicePixelRatio,1.65))
   if(W&&W!==canvas.width){canvas.width=W;canvas.height=Math.round(W*900/896)}
   ctx.setTransform(canvas.width/896,0,0,canvas.height/900,0,0)
   ctx.clearRect(0,0,896,900)
   if(view==='detail'&&fold>.998){fold=1;foldSpeed=0;prev=0;return}
   const k=strength(), rate=window.wlDialFlow||0
   // The rotor already has an inertial angle and a second, trailing bearing.
   // Their signed separation is continuous through drags and spring reversals.
   air=approach(air,cap(rate,-1,1)*k,13,dt)
   pressure*=Math.exp(-dt*4.5)
   energy=approach(energy,Math.min(1.2,pressure+Math.abs(air)*.62),16,dt)
   const steps=Math.ceil(dt*150)||1,h=dt/steps
   for(let i=0;i<steps;i++){
    foldSpeed+=((+(view==='detail')-fold)*414-foldSpeed*39)*h
    fold+=foldSpeed*h
   }
   clock+=dt*k;turn+=dt*(.16*k+air*2.65)
   for(let j=0;j<3;j++)phases[j]=approach(phases[j],+(j===pick),6,dt)
   ray=approach(ray,over>=0?.19:0,9,dt)
   pointerX*=Math.exp(-dt*9);pointerY*=Math.exp(-dt*9)
   const pulse=ledger.frame(now,scale,air)
   const nLines=scale===2?3:7
   for(let i=0;i<nLines;i++){
    const a=turn*.85+i*.39,y=638+i*10+16*Math.sin(a)
    ctx.beginPath();ctx.moveTo(178,900)
    ctx.bezierCurveTo(322,y-30-air*80,543,y+135+air*57,759,418+Math.cos(a)*90-air*55)
    ctx.lineWidth=.95
    ctx.globalAlpha=.105+energy*.23+ray*.2;ctx.strokeStyle='#098b78';ctx.stroke()
   }
   for(let i=0;i<pieces.length;i++){
    const p=pieces[i],{j,ph,fine,weight:w}=p
    const [ax,ay,r]=poses[pick][j]
    const u=ph+clock*(.48+.12*phases[1]+(i%5)*.029)
    const drift=p.drift*(.79+phases[1]*.6+.17*phases[2])
    const dx=p.x-mouse[0],dy=p.y-mouse[1],d=Math.hypot(dx,dy)
    const proximity=Math.max(0,1-d/148)**2
    p.hot=approach(p.hot,proximity,14,dt)
    p.shine=approach(p.shine,+(over===i%3),10,dt)
    const top=j<4||j===7
    const arc=(top?1:-1)*(fine?62:42)
    const travel=air*arc+pulse.sway*(fine?70:48)*(top?1:-1)
    const tx=cap(ax+Math.sin(u)*drift+travel+proximity*(.69*dx+pointerX*56),top?344:400,686)
    const ty=cap(ay+pulse.lift*(top?1:-1)*(fine?64:46)+Math.cos(u*1.09)*drift*.77-air*(fine?58:37)+Math.sin(ph)*travel*.4+
       proximity*(.69*dy+pointerY*56),top?114:612,top?325:744)
    for(let m=0;m<steps;m++){
     p.vx=cap(p.vx+((tx-p.x)*w*w-1.42*w*p.vx)*h,-390,390)
     p.vy=cap(p.vy+((ty-p.y)*w*w-1.42*w*p.vy)*h,-335,335)
     p.x+=p.vx*h;p.y+=p.vy*h
    }
    p.r=approach(p.r,r,6,dt)
    p.spin=approach(p.spin,(.35+.75*phases[2]+.15*Math.cos(u))*k+air*5+p.hot*2+pulse.sway*7,8,dt)
    p.roll+=p.spin*dt
    const x=p.x+(850-p.x)*fold*fold,y=p.y+(430-p.y)*fold*fold
    const a=Math.min(1,(fine?.35:.68)+energy*.22+p.shine*.19)*(1-fold**3)
    if(fine){
      if(i%stride[scale])continue
      ctx.globalAlpha=a;ctx.fillStyle='#109476'
      ctx.fillRect(x,y,2+i%4+energy*3,1.8)
    }else{
      const size=p.r*(1+.28*p.hot+.22*energy+.11*p.shine+.12*phases[2]*Math.cos(u*1.6))
      if(scale<2&&energy>.035){
       ctx.beginPath();ctx.moveTo(x,y)
       ctx.quadraticCurveTo(x-p.vx*.08,y-p.vy*.08,x-p.vx*.17-10*air,y-p.vy*.16)
       ctx.strokeStyle='#039575';ctx.lineWidth=1.4;ctx.globalAlpha=.28*energy*a;ctx.stroke()
      }
      crystal(x,y,size,p.roll,a)
      const gleam=energy*.54+p.shine*.47+p.hot*.36
      if(gleam>.03){
        ctx.globalAlpha=gleam*(1-fold)
        ctx.fillStyle='#cefff0'
        ctx.beginPath();ctx.arc(x+size*.68,y-size*.98,size*.12,0,2*Math.PI);ctx.fill()
      }
    }
   }
   ctx.globalAlpha=1
   raf=requestAnimationFrame(draw)
 }
 root.addEventListener('pointermove',e=>{
  if(view!=='dial'||staticMode()||e.pointerType==='touch'||modal)return
  pointer(e)
  const id=e.target.closest('.sector,.thumb')?.dataset.pick??e.target.closest('.lift')?.dataset.id
  hover(id==null||e.buttons?-1:+id)
 })
 for(const ev of ['pointerleave','pointercancel','wheel'])root.addEventListener(ev,release,{passive:true})
 window.addEventListener('blur',release)
 new MutationObserver(()=>{modal=document.getElementById('terminal').open;if(modal)release()})
   .observe(document.getElementById('terminal'),{attributes:true,attributeFilter:['open']})
 const ledger=makeLedger()
 document.addEventListener('visibilitychange',update)
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',update)
 // Compiled into the existing jade particle closure. This layer shares its clock,
// performance tiers, crystal renderer and pause conditions with the scene.
function makeLedger(){
 let data=Shelf.fields(wulingCatalog)
 const body=make('div','',menu);body.id='ledger'
 body.innerHTML='<div class="metrics" aria-hidden="true"></div>'+
  '<div class="signal" role="button" tabindex="0"><div class="brandGem"><svg viewBox="0 0 24 24"><path d="M2 12 12 2h8L10 12l4 4-4 4z" fill="#00745c"/><path d="M22 12 12 22H4l10-10-4-4 4-4z" fill="#009c7a"/></svg></div><div class="tape"></div></div>'+
  '<span class="announcement" aria-live="polite" aria-atomic="true"></span>'
 const signal=body.querySelector('.signal'), tape=body.querySelector('.tape')
 const narration=body.querySelector('.announcement'),gem=body.querySelector('.brandGem')
 const rolls=[],lanes=[],stats=[]
 const ease='cubic-bezier(.18,.78,.19,1)'
 const jobs=new Set()
 let eventTime=-1e5,headingDir=1,lastTime=0,focus=0,inside=false,awake=false
 const quiet={lift:0,sway:0}
 function run(el,keys,duration,delay=0,easing=ease){
  const job=el.animate(keys,{duration,delay,easing,fill:'backwards'})
  jobs.add(job)
  job.onfinish=job.oncancel=()=>jobs.delete(job)
 }
 function cancel(){
  for(const job of jobs)job.cancel()
  jobs.clear()
 }
 function heading(el,dir,opening){
  // The existing stack owns opacity and translation. Only reveal the ink here.
  const from=dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'
  run(el,[{clipPath:from},{clipPath:'inset(0 0 0 0)'}],350,opening?372:26)
 }
 function drum(parent,group,digit){
  const slot=make('span','slot',parent)
  const marks=Array.from({length:3},()=>make('i','',slot))
  let position=0,velocity=0,goal=0,wake=0,base=NaN
  function paint(){
   const mid=Math.round(position)
   for(let k=-1;k<=1;k++){
    const node=marks[k+1],offset=mid+k-position
    if(mid!==base)node.textContent=((mid+k)%10+10)%10
    node.style.transform='rotateX('+(-offset*72).toFixed(2)+'deg)'
    node.style.opacity=String(Math.max(0,1-Math.abs(offset)))
   }
   base=mid
  }
  function target(n,animate,opening,dir){
   if(!animate){position=goal=n;velocity=0;paint();return}
   const moving=Math.abs(velocity)>.01
   if(opening){position=0;velocity=0;paint()}
   // Keep the unwrapped wheel coordinate on an interrupted flick.
   goal=n+10*Math.round((position-n)/10)
   if(opening)goal=n
   if(position===goal&&velocity===0)paint()
   wake=eventTime+(moving?0:(dir>0?group:1-group)*64+digit*45)
  }
  function step(now,dt){
   if(now<wake||position===goal&&velocity===0)return
   // Exact damped-spring solution for the current target (seconds, digit steps).
   const error=position-goal,drag=12.8,frequency=8.2
   const u=Math.cos(frequency*dt),v=Math.sin(frequency*dt),decay=Math.exp(-drag*dt)
   const b=(velocity+drag*error)/frequency
   position=goal+decay*(error*u+b*v)
   velocity=decay*(velocity*u-(drag*b+frequency*error)*v)
   if(Math.abs(position-goal)<.002&&Math.abs(velocity)<.05){position=goal;velocity=0}
   paint()
  }
  return {step,target,finish(){position=goal;velocity=0;paint()}}
 }
 for(let i=0;i<2;i++){
  const stat=make('div','stat',body.firstElementChild)
  const spool=make('div','drum',stat),label=make('div','unit',stat)
  stats.push(stat)
  rolls.push([drum(spool,i,0),drum(spool,i,1)])
  lanes.push(data.map(item=>{
   const node=make('span','',label)
   node.innerHTML=item.stats[i][1]+'<small>'+item.stats[i][2]+'</small>'
   return node
  }))
 }
 lanes.push(data.map(({feature:[type,name,tail]})=>{
  const line=make('div','description',tape)
  line.innerHTML='<span></span><strong></strong><em></em>'
  ;[type,name,tail].forEach((s,j)=>line.children[j].textContent=s)
  return line
 }))
 function select(n,dir,opening,animate){
  const item=data[n]
  if(!item)return
  signal.hidden=!item.pick
  signal.setAttribute('aria-label',item.pick?item.feature[0]+' · '+item.pick.title:'')
  const old=animate&&!opening?lanes.map(row=>row.map(sample)):null
  cancel()
  awake=animate
  headingDir=opening?1:dir
  lastTime=performance.now();eventTime=lastTime+(opening?386:0)
  if(!animate){inside=false;focus=0;flights.length=0}else launch()
  body.dataset.item=n
  narration.textContent=[item.name,...item.stats.map(([value,label])=>label+Number(value)),...item.feature].join('，')
  const wait=opening?386:0
  for(let i=0;i<2;i++){
   const value=item.stats[i][0]
   if(rolls[i].length!==value.length){
    const spool=stats[i].firstElementChild
    spool.replaceChildren()
    spool.style.fontSize=Math.min(3.05,8/value.length)+'cqw'
    rolls[i]=Array.from(value,(_,k)=>drum(spool,i,k))
   }
   rolls[i].forEach((roll,k)=>roll.target(+value[k],animate,opening,dir))
   if(animate){
    const delay=wait+(headingDir>0?i:1-i)*70
    if(opening)run(stats[i],[{opacity:0,translate:'0 75%'},{}],445,delay)
    run(stats[i].firstElementChild,[
     {color:'#075d4e',scale:1},{color:'#009571',scale:1.135,offset:.46},{color:'#075d4e',scale:1}
    ],506,delay)
   }
  }
  lanes.forEach((row,k)=>row.forEach((el,i)=>{
   const visible=i===n,pose=old?.[k][i]
   el.setAttribute('aria-hidden',String(!visible))
   if(!animate)return
   const slide=k===2,sign=headingDir*(k===1?-1:1)
   const vector=(d)=>slide?'translateX('+d*sign*18+'%)':'translateY('+d*sign*100+'%)'
   if(visible){
    const carry=pose?.opacity>.005
    const start=carry?pose:{opacity:0,transform:vector(1)}
    run(el,[start,{opacity:1,transform:'none'}],carry?220:385,carry?0:wait+(slide?141:60+k*47))
    if(!carry&&slide)run(el,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],367,wait+139)
   }else if(pose?.opacity>.005){
    run(el,[pose,{opacity:0,transform:vector(-1)}],123,0,'ease-out')
   }
  }))
  if(animate){
   if(opening)run(signal,[{opacity:0},{}],360,wait+139)
   run(gem,[{transform:'rotate(0deg)'},{transform:'rotate('+headingDir*135+'deg) scale(1.68)',offset:.52},{transform:'rotate('+headingDir*360+'deg)'}],575,wait+73)
  }
 }
 signal.onpointermove=e=>{
  if(staticMode()||e.pointerType==='touch')return
  const r=signal.getBoundingClientRect()
  signal.style.setProperty('--hx',cap(100*(e.clientX-r.left)/r.width,0,100)+'%')
  inside=true
 }
 signal.onpointerleave=signal.onpointercancel=()=>inside=false

 // A live, bending stream joining the rotor to the C plate. The endpoints
 // stay outside the letterforms. Keep a few independent shards in flight
 // on reversal so the departing wave can finish without a jump.
 const flights=[]
 function launch(){
  if(flights.length===3)flights.shift()
  flights.push({t:eventTime,dir:headingDir})
 }
 function bead(x,y,r,opacity,color){
  ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 function wakeLine(x,y,dir,power){
  const g=ctx.createLinearGradient(x-dir*118,y,x,y)
  g.addColorStop(0,'#02c9a000');g.addColorStop(.79,'#00bd8f');g.addColorStop(1,'#91ffdd')
  ctx.fillStyle=g;ctx.globalAlpha=power
  ctx.fillRect(x-dir*118,y-1.65,dir*118,3.3)
  ctx.globalAlpha=power*.27;ctx.fillRect(x-dir*118,y-4,dir*118,8)
  bead(x,y,3,power,'#00785c')
 }
 function arc(t,d,i,now,air){
  // An arc of cut crystals above the horizontal divider.
  const k=i-2,across=d>0?t:1-t
  const bow=Math.sin(Math.PI*t),a=now*.003+k*.46
  const x=756-195*across+bow*(k*14+air*25+40*Math.sin(a)-46)
  const y=218+145*across+bow*(k*14+65*Math.cos(a)-35)
  return [x,y]
 }
 function drawPulse(now,rank,air,f){
  const elapsed=now-f.t,d=f.dir
  if(elapsed<0)return
  const age=elapsed/960
  const strength=Math.min(1,age*8)*Math.min(1,(1-age)*3.5)
  const count=[5,3,1][rank]||1
  for(let i=0;i<count;i++){
   const u=(elapsed-26*i)/570
   if(u<0||u>1.6)continue
   const head=Math.min(1,u),tail=Math.max(0,u-.73)
   if(head<=tail)continue
   const [x,y]=arc(head,d,i,now,air),[a,b]=arc(tail,d,i,now,air)
   const ink=ctx.createLinearGradient(a,b,x,y)
   ink.addColorStop(0,'#01d49e00');ink.addColorStop(.77,'#00a884');ink.addColorStop(1,'#7dffdb')
   ctx.beginPath()
   for(let j=0;j<=16;j++)ctx.lineTo(...arc(tail+(head-tail)*j/16,d,i,now,air))
   ctx.strokeStyle=ink
   if(rank!==2){
    ctx.lineWidth=i===0?17:9;ctx.globalAlpha=strength*.14;ctx.stroke()
    ctx.lineWidth=i===0?7:4;ctx.globalAlpha=strength*.28;ctx.stroke()
   }
   ctx.lineWidth=i===0?3.3:1.6;ctx.globalAlpha=strength*.89;ctx.stroke()
   const magnitude=strength*Math.sin(Math.PI*head)
   if(magnitude>.02)crystal(x,y,(i===0?19:8)*Math.sqrt(magnitude),u*8+i,magnitude)
  }
  const p=cap((elapsed-56)/640,0,1)
  const x=80+478*(d===1?(1-p)**2:1-(1-p)**2)
  ctx.save();ctx.beginPath();ctx.rect(79,341,482,113);ctx.clip()
  if(p>0&&p<1){
   const strength=Math.sin(p*Math.PI)**.55
   wakeLine(x,363,-d,strength)
   ctx.save()
   ctx.translate(x,364);ctx.transform(1,0,-.36,1,0,0)
   const tint=ctx.createLinearGradient(0,0,d*185,0)
   tint.addColorStop(0,'#3cf0bd');tint.addColorStop(.18,'#3deeb6a6');tint.addColorStop(1,'#04c49900')
   ctx.fillStyle=tint;ctx.globalAlpha=strength*.48
   ctx.fillRect(0,0,d*185,77)
   ctx.fillStyle='#009670';ctx.globalAlpha=strength*.45
   ctx.fillRect(0,0,1.4,77);ctx.fillRect(5*d,0,2,77)
   ctx.restore()
  }
  const q=cap((elapsed-224)/532,0,1)
  if(q>0&&q<1)wakeLine(80+478*(d===1?q:1-q),441,d,Math.sin(q*Math.PI)**.42)
  ctx.restore()
  // Short-lived radial fragments near the dial-side endpoint.
  for(let i=0;i<(rank===2?5:18);i++){
   const g=(elapsed-90-(i%6)*31)/640
   if(g<=0||g>=1)continue
   const phase=2.4*i+g*d*.72,spread=(1-(1-g)**3)*(32+(i*29%75))
   const dx=577+Math.cos(phase)*spread*.84,dy=360+Math.sin(phase)*spread-g*37
   if(dx<563&&dy>369)continue
   const power=Math.sin(Math.PI*g)**.8
   if(i%4===0)crystal(dx,dy,6*power,phase+g*6,power*.94)
   else bead(dx,dy,1.6+.55*Math.cos(i),power,'#009372')
  }
 }
 function frame(now,rank,air){
  const dt=cap((now-lastTime)/1000,0,.065)
  lastTime=now
  if(awake){
   rolls.forEach(pair=>pair.forEach(roll=>roll.step(now,dt)))
   if(now-eventTime>1120){awake=false;rolls.flat().forEach(roll=>roll.finish())}
  }
  if(!flights.length&&!inside&&focus<.001)return quiet
  ctx.save()
  let lift=0,sway=0
  for(let i=flights.length-1;i>=0;i--){
   const f=flights[i],age=(now-f.t)/960
   if(age>=1){flights.splice(i,1);continue}
   if(age<0)continue
   const charge=Math.sin(Math.PI*age)**2
   lift+=charge;sway+=f.dir*Math.sin(Math.PI*2*age)*Math.sin(Math.PI*age)
   drawPulse(now,rank,air,f)
  }
  focus=approach(focus,inside?1:0,10,dt)
  if(focus>.006){
   for(let j=0;j<6;j++){
    const t=(now*.00064+j*.173)%1
    const x=564+t*51,y=462-t*53+Math.sin(t*10+j)*10
    crystal(x,y,(j%3+2)*1.2,now*.003+j,Math.sin(t*Math.PI)*focus*.96)
   }
  }
  ctx.restore()
  return {lift:Math.min(1,lift),sway:cap(sway,-1,1)}
 }
 signal.id='featured'
 signal.addEventListener('click',()=>{
   const row=data[+body.dataset.item]
   if(row?.pick)window.visitShelf(+body.dataset.item,signal,row.pick.id)
 })
 signal.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)signal.click()}
 })
 window.shelfReady.then(front=>{
  data=Shelf.fields(front)
  lanes[2].forEach((line,i)=>data[i].feature.forEach((s,j)=>line.children[j].textContent=s))
  select(+(body.dataset.item||0),1,false,false)
 })
 return {frame,select,heading}
}

 new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-view','data-pick','data-motion']})
 update()

})()


;(()=>{
 const $=s=>document.querySelector(s),root=$('main'),st=root.dataset,land=$('#terrain'),gate=$('#explore')
 const layer=$('#signals'),c=layer.getContext('2d'),core=$('#core').getContext('2d')
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pi=Math.PI,tau=2*pi
 const px=(k,x)=>root.style.setProperty('--'+k,x+'px')
 const pack=(id,...els)=>{
   const box=document.createElement('div')
   box.id=id;els[0].before(box);box.append(...els);return box
 }
 const head=pack('headArea',$('#switches'),$('#radio'))
 $('#dial').append($('#exit'))
 const left=pack('panelFrame',$('#field'),$('#menu')),wheel=pack('discFrame',$('#wheel'))
 const points={tower:[733,456],relay:[1668,448],water:[1180,924],wind:[315,524],dam:[460,708],pulse:[1254,399]}
 const reader=document.createElement('div')
 reader.id='reader';reader.ariaHidden='true';$('#detail').append(reader)
 for(const original of document.querySelectorAll('.sample')){
   const box=document.createElement('div');box.className='sheet '+original.classList[1]
   for(const key of ['caption','photo','description']){
     const strip=document.createElement('div'),im=original.cloneNode()
     im.className='';im.alt='';strip.className=key;strip.append(im);box.append(strip)
   }
   reader.append(box)
 }
 let sw,sh,sx,sy,W,H,drag=null,pan=0
 function camera(){
   const center=W/H<.94?W*.5-sw*1254/1920:clamp((W-sw)*.8,W-sw,0)
   sx=clamp(center+pan,W-sw,0);pan=sx-center
   px('sx',sx);px('cx',sx+sw*1254/1920)
 }
 function layout(){
   W=root.clientWidth;H=root.clientHeight
   const ratio=W/H,headH=head.offsetHeight
   sw=Math.max(W,Math.min(H*16/9,W*(ratio<1?2.48:1.78)))
   sh=sw*9/16
   // Use the plate layout instead of forcing a reflow every frame.
   window.wlEntry.viewport={width:Math.round(sw),height:Math.round(sh)}
   sy=sh<H?H-sh:(H-sh)*clamp(.64-.26*(ratio-1.78),.51,.64)
   if(ratio>2.5)sy=H*.53-sh*.545
   px('sy',sy);px('sw',sw);px('sh',sh)
   px('cy',sy+sh*713/1080);px('gy',sy+sh*600/1080)
   px('gate',Math.min(sh*.23,H*.316,W*.41))
   px('iy',Math.max(headH+3,Math.min(H*.158,sy+sh*(ratio<1.58?.322:.432)-$('.intro').offsetHeight)))
   root.style.setProperty('--deckScale',Math.min((H-headH-12)/(W*.36),690/W*1.7))
   pan=0;camera()
   const stacked=ratio<.94
   const D=stacked?Math.min(W*.835,(H-headH)*.479):Math.min(W*.475,H*38/45)
   const x=(stacked?W*.5:W*.655625)-D/2
   const y=stacked?headH+Math.min(H*.018,15):(H-D)*.5+H/180
   Object.assign(wheel.style,{left:x+'px',top:y+'px',width:D/.475+'px'})
   let S=stacked?Math.min(W*2.62,(H-y-D-10)/.454):Math.min(W,(H-headH)*2.01)
   Object.assign(left.style,{width:S+'px',height:S*.5625+'px',
    left:(stacked?(W-S*.398)/2:Math.max(0,W*.197-S*.196))+'px',
    top:(stacked?y+D-S*.084:(H-S*.5625)*.5)+'px'})
 }
 new ResizeObserver(layout).observe(root)
 layout()
 // Coordinates are in artwork pixels. The mask and the rendered scene share one camera.
 const map=new Image()
 map.src=wlTexture('assets/world/survey.webp')
 let waterMap
 map.onload=()=>{
  const tmp=document.createElement('canvas');tmp.width=960;tmp.height=540
  // Reduce the entire matte to the picker grid. An unscaled upload crops the lower lake.
  const q=tmp.getContext('2d');q.drawImage(map,0,0,tmp.width,tmp.height)
  waterMap=q.getImageData(0,0,tmp.width,tmp.height).data
 }
 function place(x,y){
   if(window.wlBoat?.hit(x,y))return 'skiff'
   const dx=x-1254,dy=y-713,r=Math.hypot(dx,dy)
   if(dy<-13&&r>=279&&r<=371||y>536&&y<707&&Math.abs(dx)>198&&Math.abs(dx)<275)return 'pulse'
   const tx=x-11*opening.dx,ty=y-5.28*opening.dy
   if((tx>644&&tx<824&&ty>346&&ty<548)||(tx>467&&tx<919&&ty>456&&ty<534))return 'tower'
   if(x>1578&&x<1860&&y>174&&y<672)return 'relay'
   if(y>472&&y<598&&x<672||x>1828&&y>360&&y<720)return 'wind'
   if(waterMap?waterMap[((y>>1)*960+(x>>1))*4]>127:y>833)return 'water'
   if(x<765&&y>553&&y<943-x*.26)return 'dam'
   if(x<720&&y>812&&y<950)return 'wind'
   return ''
 }
 const opening=window.wlEntry
 function coords(e){
   const r=land.getBoundingClientRect()
   return [(e.clientX-r.x)*1920/r.width,(e.clientY-r.y)*1080/r.height]
 }
 const hover={tower:0,dam:0,wind:0,water:0,relay:0,pulse:0}
 const fades={tower:[350,650],relay:[320,560],dam:[280,500],wind:[280,520],water:[180,600],pulse:[320,550]}
 let markX=0,markY=0
 function fadesAt(dt){
   for(const [name,durations] of Object.entries(fades)){
     const active=over===name||zones[name]?.matches(':focus-visible')||
       (name==='pulse'&&gate.matches(':hover,:focus-visible'))
     const goal=active&&opening.done&&st.stage!=='large'?1:0
     hover[name]+=(goal-hover[name])*(1-Math.exp(-3.4*dt/durations[goal?0:1]))
   }
   if(over==='wind'||over==='water'){
     const a=hover.wind+hover.water<.03?1:1-Math.exp(-dt/47)
     markX+=(hotX-markX)*a;markY+=(hotY-markY)*a
   }
   if(window.wlBoat)window.wlBoat.hover=over==='skiff'&&st.stage!=='large'
   window.wlNear=hover.pulse
 }
 let over='',wake=0,hotX=0,hotY=0,shown=0,seq=[],ripples=[],clock=0,last=0,frame=0,tip=null
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 const moving=()=>!media.matches&&st.motion==='on'&&!document.hidden&&st.view==='home'
 const zones=Object.fromEntries([...land.querySelectorAll('[data-place]')].map(b=>[b.dataset.place,b]))
 const age=k=>clock-(zones[k]?.time??(k==='pulse'?wake:-1000))
 function run(kind,x,y){
   if(!moving())return
   window.wlLakeHit?.(kind,x,y)
   if(kind==='pulse')wake=clock
   if(kind==='water'){ripples.push([x,y,clock]);if(ripples.length>6)ripples.shift()}
   if(zones[kind])zones[kind].time=clock
 }
 let crossAt=-10
 window.addEventListener('wl-passage',e=>{
   if(e.detail==='gate'){window.wlSound?.('gate');crossAt=clock;run('pulse',952,687)}
   if(e.detail==='sonar'){
     window.wlSound?.('sonar')
     seq.push([clock+1.13,'relay',1614,519,'relay'],[clock+1.75,'pulse',1557,685])
   }
   if(e.detail==='relay'){window.wlSound?.('relay');run('relay',1669,446)}
 })
 function trigger(kind,x,y){
   if(!kind||st.view!=='home'||st.stage==='large')return
   if(kind==='tower'){
    if(window.wlEnterCity)window.wlEnterCity()
    else if(!window.wlEntryQueued){
     window.wlEntryQueued=true
     document.addEventListener('DOMContentLoaded',()=>{
      window.wlEntryQueued=false
      if(document.querySelector('main').dataset.view==='home')window.wlEnterCity?.()
     },{once:true})
    }
    return
   }
   if(kind==='skiff'){window.wlBoat?.ping();return}
   window.wlSound?.(({water:'water',tower:'enter',dam:'sluice',wind:'wind',pulse:'snap',relay:'relay'})[kind])
   if(!moving()){
    tip={x,y,kind};paint();clearTimeout(trigger.timer);trigger.timer=setTimeout(()=>{tip=null;if(!moving())paint()},800);return
   }
   run(kind,x,y)
   function after(dt,k,a,b){seq.push([clock+dt,k,a,b])}
   if(kind==='dam'){
     seq=[]
     for(let i=0;i<5;i++)after(.42+i*.158,'water',...[ [408,837],[504,805],[597,790],[663,766],[722,749] ][i])
     after(1.55,'water',807,802);after(1.88,'pulse',952,694);after(2.88,'tower',733,431)
   }
   if(kind==='relay')after(.84,'pulse',1557,685)
   if(kind==='tower')after(.66,'pulse',1200,430)
   if(kind==='wind')after(.64,'water',621,900)
 }
 for(const [k,b] of Object.entries(zones)){
   b.onclick=()=>trigger(k,...points[k])
   b.onfocus=()=>{
     const x=points[k][0]*sw/1920+sx
     if(x<.07*W||x>.93*W){pan+=W*.5-x;camera()}
   }
 }
 land.onpointerdown=e=>{land.classList.remove('sight')
   if(e.button!==0||e.target!==land)return
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,pan}
   if(e.isTrusted)land.setPointerCapture(e.pointerId)
 }
 land.onpointermove=e=>{
  if(drag&&drag.id===e.pointerId){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true
   if(drag.moved&&sw>W+1){pan=drag.pan+e.clientX-drag.x;camera();over='';return}
  }
  ;[hotX,hotY]=coords(e)
  over=place(hotX,hotY)
  land.classList.toggle('sight',over==='tower')
  land.style.cursor=over?'pointer':sw>W+1?'grab':'default'
 }
 land.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const [x,y]=coords(e)
   if(!drag.moved)trigger(place(x,y),x,y)
   drag=null
 }
 land.onlostpointercapture=land.onpointercancel=()=>drag=null
 land.onpointerleave=()=>{over='';land.classList.remove('sight')}
 gate.addEventListener('focus',()=>{if(pan){pan=0;camera()}})
 gate.addEventListener('mouseenter',()=>{if(moving()&&opening.done)run('pulse',1254,409)})
 // A split jade prism with independently bevelled faces.
 function jewel(t,h){
   const ctx=core
   ctx.clearRect(0,0,270,212);ctx.save()
   ctx.translate(135,103+Math.sin(t*1.78)*6)
   const a=.42*Math.sin(t*.86)+.15+h*.36,b=-.21+.15*Math.sin(t*1.4)
   const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
   const proj=([x,y,z])=>{
    const u=x*ca+z*sa,v=z*ca-x*sa
    return [u*5.98,(y*cb-v*sb)*5.98,v*cb+y*sb]
   }
   let mesh=[]
   for(const sign of [1,-1]){
    const points=[[-15,0],[-1,-14],[9,-14],[5,-10],[-5,0],[0,5],[-5,10]].map(([x,y])=>[x*sign,y*sign])
    const u=clamp((opening.time-2.87)/.41),split=(1-u)**2
    const face=z=>points.map(([x,y])=>proj([x-sign*split*12,y-sign*split*7,z+split*sign*3]))
    const front=face(3),back=face(-3)
    for(let i=0;i<points.length;i++){
     let j=(i+1)%points.length
     mesh.push([[front[i],front[j],back[j],back[i]],i%2?'#03443e':'#59edcd'])
    }
    let g=ctx.createLinearGradient(-40+Math.sin(t)*35,-80,55,95)
    ;['#aeffec','#088375','#063930','#12a186','#5dffce'].forEach((v,i)=>g.addColorStop(i/4,v))
    mesh.push([front,g])
   }
   for(const item of mesh)item.push(item[0].reduce((a,v)=>a+v[2],0)/item[0].length)
   for(const [f,col] of mesh.sort((a,b)=>a[2]-b[2])){
    ctx.beginPath();for(const v of f)ctx.lineTo(v[0],v[1]);ctx.closePath()
    ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#d0fff6';ctx.lineWidth=1.65;ctx.stroke()
   }
   ctx.restore()
 }

 function glow(x,y,r,v,wide=1){
  if(v<.008)return
  c.save();c.translate(x,y);c.scale(wide,1)
  let g=c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'#d7fff4');g.addColorStop(.25,'#39efbb94');g.addColorStop(1,'#00dba600')
  c.fillStyle=g;c.globalAlpha=clamp(v);c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 function line(pts,color,width,v){
  if(v<.005)return
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=clamp(v);c.stroke();c.globalAlpha=1
 }
 const env=(a,len)=>a<=0||a>len?0:Math.sin(pi*a/len)**.72
 function lead(t){
   const u=clamp((t-1.45)/1.41)
   return .62*u+.38*u*u*(3-2*u)
 }
 function ignition(t){
   // Main tower ignition and the two short signal paths feeding the piers.
   function trail(points,start,duration){
    const u=(t-start)/duration,n=points.length-1
    if(u<=0||u>=1.52)return
    const locate=v=>{
     let q=clamp(v)*n,i=Math.min(n-1,Math.floor(q)),f=q-i
     return points[i].map((x,j)=>x*(1-f)+points[i+1][j]*f)
    }
    for(let i=0;i<16;i++){
     const a=u-i*.031,v=(1-i/16)*env(a+.04,1.08)
     if(a>0&&a<1)line([locate(a),locate(a-.031)],'#00cfaa',3.5,v)
    }
    glow(...locate(u),24,.93*env(u,1.28))
   }
   const cue=env(t-.72,1.16)
   c.save();c.translate(11*opening.dx,5.28*opening.dy)
   glow(732,452,107,cue,.46);glow(732,389,55,cue,1.6)
   for(let j=-2;j<=2;j++)line([[732+j*5,391],[732+j*6,391-143*clamp((t-.72)/.85)]],'#46ffcf',1.65,cue*.6)
   c.restore()
   for(let i=0;i<5;i++)glow(...[[305,736],[422,716],[515,702],[591,691],[659,681]][i],37,env(t-.86-.068*i,.6))
   for(let i=0;i<3;i++)glow(...[[1788,271],[1669,446],[1614,519]][i],52,env(t-.9-.11*i,.7))
   trail([[313,592],[493,589],[687,583],[714,603],[807,676],[930,683]],.98,.61)
   trail([[1788,270],[1788,542],[1740,578],[1670,616],[1614,672],[1574,683]],1.01,.58)
   const crown=env(t-2.69,.65)
   for(const sign of [-1,1]){
    const x=1254+sign*322
    glow(x,685,66,env(t-1.28,.67),1.3)
    if(t>1.43&&t<3.17){
     for(let i=0;i<3;i++){
      const a=.105+1.466*lead(t-.044*i),r=[313,330,344][i]
      const edge=env(t-1.43,1.74)**.52
      const xy=d=>[1254+sign*r*Math.cos(d),713-r*Math.sin(d)]
      glow(...xy(a),i?21:49,edge*(i?.74:.94))
      line(Array.from({length:12},(_,j)=>xy(Math.max(.105,a-j*.012))),i?'#00eec2':'#e6fffa',i?2:4,edge)
      for(let k=0;k<4;k++){
       let [xx,yy]=xy(a+.039*k)
       const s=2.6+1.4*Math.cos(t*10+i+k)
       line([[xx-s,yy+s],[xx+s,yy-s]],'#56ffdc',s,edge*.77)
      }
     }
    }
    const angle=Math.PI*.5-1.45*clamp((t-2.87)/.73)
    glow(1254+sign*327*Math.cos(angle),713-327*Math.sin(angle),67,env(t-2.87,.81))
    for(let i=0;i<8;i++){
      const u=clamp((t-2.69-.015*i)/.51),h=env(t-2.69-.015*i,.52)
      const a=(1-u)*(i*.09+.28),r=(1-u)**1.5*(192+15*i)
      const X=1254+sign*r*Math.cos(a),Y=580-r*Math.sin(a)
      const w=2+i%3
      line([[X-w,Y],[X+w,Y-w*1.7]],i%2?'#00a086':'#61ffda',w,h)
      glow(X,Y,17,h*.54)
    }
   }
   glow(1254,384,95,crown,1.5)
   line([[1254-143*crown,385],[1254+143*crown,385]],'#9affea',1.6,crown)
 }
 // Crystal grains follow projected structures. All paths use the 09C camera's 1920-unit coordinates.
const drawFlow=(()=>{
 const {sin,cos,exp,atan2}=Math
 // The long axis stays tangent to the current. Project a rotating four-sided
 // crystal around that axis, caching each phase to keep the draw cost bounded.
 const facets=Array.from({length:48},(_,i)=>{
   const a=tau*i/48, verts=Array.from({length:4},(_,k)=>{
     const v=a+k*pi/2
     return {x:.17*sin(v),y:.69*cos(v),z:sin(v)}
   })
   const out=[]
   verts.forEach((p,k)=>{
     const q=verts[(k+1)%4]
     if(p.z+q.z<=0)return
     const poly=new Path2D()
     poly.moveTo(-1,0);poly.lineTo(p.x,p.y);poly.lineTo(.94,0)
     poly.lineTo(q.x,q.y);poly.closePath()
     const light=clamp(.44*(p.z+q.z)-.28*(p.y+q.y))
     out.push([poly,light])
   })
   return out
 })
 const colors=['#00574e','#007f6c','#04ac89','#1cdfa4','#56fbc8','#a9ffe4','#e3fff7']
 const fract=x=>x-Math.floor(x)
 const rand=x=>fract(sin(78.233*x+37.12)*43758.5453)
 // Curves are sampled once. Uniform arc length prevents bunching at bends.
 function stream(kind,count,sec,radius,width,opacity,path,seed){
   const pts=[],dist=[0]
   for(let i=0;i<=240;i++){
     const u=i/240,a=1-u,p=[0,1].map(k=>path[k]*a**3+path[k+2]*3*a*a*u+path[k+4]*3*a*u*u+path[k+6]*u**3)
     if(i)dist.push(dist[i-1]+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]))
     pts.push(p)
   }
   let n=1
   const samples=Array.from({length:241},(_,j)=>{
     const d=j/240*dist[240]
     while(n<240&&dist[n]<d)n++
     const a=pts[n-1],b=pts[n],m=(d-dist[n-1])/(dist[n]-dist[n-1])
     return [a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,atan2(b[1]-a[1],b[0]-a[0])]
   })
   const grains=Array.from({length:count},(_,i)=>{
     const k=i*10+seed*1000
     return {u:(i+rand(k))/count,f:.82+rand(k+1)*.37,a:rand(k+2)*tau,
       d:rand(k+3)*2-1,r:.44+rand(k+4)**2*.91,hero:i%8===2}
   })
   return {kind,sec,radius,width,opacity,seed,samples,grains,distance:dist[240],phase:0}
 }
 const streams=[
   stream('tower',34,3.8,3.2,11,.84,[732,514,704,477,760,439,732,399],1),
   stream('tower',24,4.6,3,19,.78,[732,371,724,326,764,301,735,213],2),
   stream('wind',38,6.3,3.9,14,.8,[57,552,212,480,340,584,544,515],3),
   stream('wind',24,5.1,2.9,9,.68,[362,545,502,491,551,581,685,535],4),
   stream('dam',32,4.6,3,3.5,.84,[97,618,348,611,571,605,710,591],5),
   stream('relay',33,4.3,3.7,8,.95,[1788,553,1784,448,1796,351,1789,263],6),
   stream('relay',30,4.5,3.7,8,.87,[1786,259,1747,323,1682,316,1669,427],7),
   stream('relay',17,3,3.1,5,.83,[1667,434,1665,469,1623,475,1611,511],8),
   stream('relay',23,3.1,3.4,4,.87,[1669,448,1669,526,1671,598,1671,643],9),
   stream('relay',23,4,3.4,4,.88,[1811,732,1727,709,1649,686,1581,677],10),
   stream('wind',21,5.5,3.8,15,.77,[1903,579,1815,511,1854,433,1887,322],11)
 ]
 let last=0,show=0
 return (t,on,cam)=>{
   const dt=clamp(t-last,0,.067);last=t
   show+=(on-show)*(1-exp(-dt*7))
   if(show<.002)return
   const budget=cam.limit||2560
   c.save()
   for(const s of streams){
     const {kind,seed,grains,samples}=s
     const hit=env(age(kind)-.085*(seed%5),2.05)
     const active=hover[kind]*.68+hit
     s.phase+=dt/s.sec*(1+active*.61)
     const pulse=fract(s.phase*1.33+seed*.31)
     const cloud=.76+.24*sin(t*1.14+seed*.74)
     const tower=kind==='tower',wind=kind==='wind'
     const stride=budget<1900?3:budget<2000?2:1
     c.save()
     if(tower)c.translate(cam.dx*11,cam.dy*5.28)
     // Light passing between the two substations appears behind the roofs.
     if(seed===7||seed===8){
       c.beginPath();c.rect(0,0,1920,1080)
       c.rect(1662,198,247,35);c.rect(1587,394,166,26);c.rect(1550,477,108,18)
       c.clip('evenodd')
     }
     for(let i=0;i<grains.length;i+=stride){
       const p=grains[i],u=fract(p.u+s.phase*p.f),v=u*240,j=v|0,l=v-j
       const a=samples[j],b=samples[j+1],theta=a[2]+(b[2]-a[2])*l
       const sine=sin(theta),cosine=cos(theta),sway=sin(u*7.3+p.a+t*1.28)
       const edge=clamp(Math.min(u,1-u)*6)
       const burst=exp(-((u-pulse)**2)*91)*cloud
       const beat=.5+.5*cos(p.a+t*2.43-u*9)
       const orbit=tau*(u*1.55-t*.12)+p.a*.19
       const coil=seed===6||seed===9
       const wide=s.width*(.58*p.d+.51*sway+.26*sin(12*u+t*1.52))*(1+active*.36)
       const d=wide*(tower?(.33+.87*u):1)
       const x=a[0]+(b[0]-a[0])*l-d*sine+(coil?sin(orbit)*(seed===6?23:14):0),y=a[1]+(b[1]-a[1])*l+d*cosine
       const depth=coil ? clamp(.52+cos(orbit)*1.84):1
       const alpha=clamp((.54+.31*beat+.42*burst+.38*active)*s.opacity*edge*show*depth)
       if(alpha<.05)continue
       const r=s.radius*p.r*(.88+beat*.24+.46*burst+.34*active)
       const hero=p.hero||burst>.7
       c.save();c.translate(x,y);c.rotate(theta+(coil ? .63*cos(orbit) : .21*sway))
       if(hero||active>.48){
         const tail=r*(2.2+2.5*burst+active*1.6)
         c.beginPath();c.moveTo(-tail,0);c.lineTo(0,0)
         c.strokeStyle='#00d6a2';c.lineWidth=2.3;c.globalAlpha=alpha*.34;c.stroke()
         c.strokeStyle='#c0ffdf';c.lineWidth=.72;c.globalAlpha=alpha*.84;c.stroke()
       }
       // Dark jade on mist, brighter facets in shade. No screen-wide additive blend.
       c.scale(r,r*(hero?1.17:.87))
       c.globalAlpha=alpha
       for(const [poly,light] of facets[Math.floor(fract(t*.41+p.a+u)*48)]){
         c.fillStyle=colors[Math.floor(clamp(light*.94+(hero ? .15 : 0)-((wind||seed===2) ? .22 : 0))*6)]
         c.fill(poly)
       }
       c.restore()
     }
     c.globalAlpha=1
     // Short moving filaments. Their tips fade before leaving the guided path.
     if(seed!==6&&seed!==9){
       for(let k=0;k<3;k++){
         const end=Math.floor(pulse*240),span=26+14*k
         c.beginPath()
         for(let j=Math.max(0,end-span);j<=end;j+=2){
           const [x,y,angle]=samples[j],w=s.width*(.37*sin(j*.042+t*1.52+k*.58)+.16*(k-1))
           c.lineTo(x-sin(angle)*w,y+cos(angle)*w)
         }
         c.strokeStyle=k===0?'#9bffe0':'#00c295'
         c.lineWidth=k===0?1.65:.82
         c.globalAlpha=show*sin(pi*pulse)*(.36+.25*active)
         c.stroke()
       }
       c.globalAlpha=1
     }
     const head=samples[Math.floor(240*pulse)]
     glow(head[0],head[1],wind?21:15,show*sin(pi*pulse)*(.17+.18*active),wind?1.65:1)
     c.restore()
   }
   c.restore()
 }
})()

 let phase=0
 window.addEventListener('wl-restart',()=>{
   phase=0;wake=crossAt=-20;over='';seq=[];ripples=[];tip=null
   for(const b of Object.values(zones))delete b.time
   for(const k of Object.keys(hover))hover[k]=0
   window.wlNear=0
 })
 function paint(){
   const res=Math.min(opening.limit||2560,Math.max(16,Math.round(sw*devicePixelRatio/16)*16))
   if(layer.width!==res){
     layer.width=res;layer.height=res*9/16
     c.scale(res/1920,res/1920)
   }
   c.clearRect(0,0,1920,1080)
   const t=clock,near=window.wlNear||0,flash=env(t-wake,1.53)
   jewel(t,near)
   if(!moving()){
     if(tip){const {x,y}=tip;glow(x,y,68,.72);line([[x-16,y],[x,y-16],[x+16,y],[x,y+16],[x-16,y]],'#0d775d',3,1)}
     return
   }
   const time=opening.time
   if(time>2.36)drawFlow(t,st.stage==='large'?0:clamp((time-2.36)/1.52),opening)
   if(!opening.done){
    ignition(time)
    if(!phase&&time>=1.45){
      phase=1
      if(time<1.86)window.wlSound?.('charge')
      for(const x of [933,1575])window.wlLakeHit?.('water',x,725)
    }
    if(phase===1&&time>=2.89){
      phase=2
      if(time<3.19)window.wlSound?.('circle')
      window.wlLakeHit?.('pulse',1254,385)
      window.wlLakeHit?.('water',1254,943)
    }
   }
   const pulse=flash+.54*near
   for(const side of [-1,1]){
    const path=[]
    for(let j=0;j<88;j++){
     const a=.485+j*.0064,r=334+([0,1,2,1,0,0,0,-1,-2,-1,0,0][j%12])*1.06
      path.push([1254+side*r*Math.cos(a),713-r*Math.sin(a)])
    }
    const u=(t*.33+.17*side+Math.sin(t*.76)*.1)%1
    const shown=Math.floor(clamp((lead(time-.16)*1.571-.485)/.563)*88)
    if(shown>1)line(path.slice(0,shown),'#005946',1.5,.55)
    let idx=Math.max(0,Math.floor(104*u)-13)
    const light=path.slice(idx,Math.min(shown,idx+14))
    line(light,'#08fab9',5,.53+.46*pulse);line(light,'#ccfff4',2,.75)
    if(light.length)glow(...light[0],18,.6+pulse)
    for(let j=0;j<10;j++){
      let x=1254+side*(278-j*5.85),y=659-j*11.6
      let l=(.5+.5*Math.cos(t*3.7-j*.83+side*.83))**3
      let a=(.16+.45*l+pulse*.65)*clamp((time-1.88-.024*j)/.26)
      line([[x+side*6,y+2],[x-side*5,y-2]],'#54ffda',3.8,a)
      glow(x,y,12,a*.79,1.6)
    }
   }
   if(flash>.01){
    const u=clamp((clock-wake)/1.5)
    for(const d of [-1,1]){
      const a=.118+1.42*u
      glow(1254+d*312*Math.cos(a),713-312*Math.sin(a),49,flash)
      glow(1254+d*312*Math.cos(a),713+312*Math.sin(a),30,flash*.44,2.2)
    }
   }
const beacon=window.wlBoat?.beacon
   if(beacon&&st.stage!=='large'&&$('[data-wl-lake]')?.style.display==='block'){
     const [x,y,focus,a]=beacon,hit=env(a,1.62)
     glow(x,y,29,.6*focus+hit)
     // Short segmented sweep around the actual radar head, followed by a reply on shore.
     for(let i=0;i<3;i++){
       let theta=i*tau/3+.72*t+Math.min(1,a/1.45)*tau
       let r=20+hit*22+(1-focus)*5
       c.beginPath();c.ellipse(x,y,r,r*.44,0,theta,theta+1.39)
       c.lineWidth=1.8;c.strokeStyle='rgba(0,133,110,'+clamp(focus*.83+hit)+')';c.stroke()
       glow(x+r*Math.cos(theta),y+.44*r*Math.sin(theta),5,hit+.67*focus)
     }
     for(let i=0;i<3;i++){
       let k=(a-.18-.093*i)/1.02
       if(k<=0||k>=1)continue
       const along=z=>[x+(1614-x)*(1-(1-z)**1.72),y+(519-y)*z**3+12*Math.sin(z*pi)]
       let pt=along(k)
       line([along(Math.max(0,k-.075)),pt],'#079779',2.1,env(k,1))
       glow(...pt,12,env(k,1))
       const [u,v]=pt
       line([[u-4,v+4],[u+4,v-4]],'#63ffcc',4,env(k,1))
     }
   }

   const passTime=clock-crossAt
   if(passTime>=0 && passTime<1.39 && st.stage!=='large'){
     const v=env(passTime,1.39),h=clamp(passTime/.97)
     const x=1072,y=683
     glow(x,y,59,v*.66,1.22)
     glow(x,y+28,13,v*.85,4.8)
     for(const d of [-1,1]){
       const xx=x+d*(33+21*h),yy=y+25-43*h
       line([[xx-7*d,yy-6],[xx,yy],[xx-7*d,yy+6]],'#24dcb4',2,v*.9)
       glow(xx,yy,12,v)
     }
   }
   const tower=age('tower'),beam=env(tower-.27,2.38)
   c.save()
   c.translate(11*opening.dx,5.28*opening.dy)
   glow(733,462,87,hover.tower*.53+beam*.8,.4)
   if(tower<3){
    const h=clamp(tower/.65)
    for(let i=0;i<10;i++){
     const y=513-116*h+i*7
     if(y<513)glow(733-12*Math.sin((y-426)*.117),y,25,(1-i/11)*env(tower,1.63))
    }
    glow(734,390,61,beam*1.1,1.5)
    const top=387-395*clamp((tower-.37)/.73)
    const grad=c.createLinearGradient(0,top,0,399)
    grad.addColorStop(0,'#00f7c300');grad.addColorStop(.74,'#47fcd9a8');grad.addColorStop(1,'#efffff')
    for(let i=-9;i<=9;i++){
     const x=733+i*1.73,y=top+9*(1+Math.sin(8*i+t*5))
     line([[x,389],[x+i*2,y]],grad,1+Math.cos(i*8+t*4),beam)
    }
    for(let i=0;i<3;i++){
     const u=clamp((tower-.48-i*.19)/1.45),r=16+110*u
     c.beginPath();c.ellipse(734,390-u*48,r,r*.17,0,0,tau);c.strokeStyle='rgba(7,199,152,'+(.8*env(u,1))+')';c.lineWidth=2;c.stroke()
    }
   }
   c.restore()
   ;[[1788,271],[1669,446],[1614,519]].forEach(([x,y],i)=>{
    const a=age('relay')-i*.25,v=env(a,1.32),l=[366,216,151][i],w=[23,17,14][i]
    glow(x,y,51,v+.57*hover.relay+.06*clamp(time-1))
    if(v>0){
     let yy=y+l*clamp(a/.78)
     for(const d of [-1,1])line([[x+d*w*.7,y],[x+d*w*.7,yy]],'#55ffd2',2.8,v)
     glow(x,yy,w,v,1.45)
    }
   })
   const dam=age('dam')
   ;[[306,736,406,825],[422,716,504,796],[515,702,591,771],[591,691,656,747],[659,681,710,730]].forEach(([x,y,u,v],i)=>{
     const a=dam-i*.157,f=env(a,2.15)
     glow(x,y,42,hover.dam*.5+f*1.25)
     line([[x-17,y-3],[x+20,y-8]],'#4fffd2',3.2,f+hover.dam*.62)
     if(f>0){
      for(let k=0;k<32;k++){
       const j=(a*1.68+k*.317)%1
       const X=u+(k%9-4)*6+j*(27+Math.sin(k)*38),Y=v-78*j*(1-j)*(.6+.5*Math.sin(k*3))+12*j
       line([[X,Y],[X-2,Y-1.7]],'#f3fffe',1+(k%4)*.54,f*(1-j))
      }
     }
   })
   if(dam<2.25){
     const u=clamp((dam-.36)/1.69)
     for(let i=0;i<3;i++){
      let x=431+510*u-i*24,y=836-115*u+Math.sin(u*13)*9
      glow(x,y,6+i*3,.8*env(u,1),2.1)
      line([[x-56,y+10],[x-24,y+3],[x,y]],'#acfbe5',1.7,env(u,1))
     }
   }
   glow(markX,markY,19,.32*Math.max(hover.wind,hover.water),1.6)
   if($('[data-wl-lake]')?.style.display==='block')return
   for(const [x,y,start] of ripples){
    let a=t-start
    if(a>2.6)continue
    for(let j=0;j<3;j++){
     const u=(a-j*.15)/1.95
     if(u<=0||u>=1)continue
     const r=5+156*u**.71
     c.beginPath();c.ellipse(x,y,r,r*clamp((y-635)/875,.14,.43),-.023,t+j,t+j+4.85)
     c.strokeStyle='rgba(221,255,243,'+(.55*(1-u)**2)+')';c.lineWidth=1.5;c.stroke()
    }
   }
 }
 function loop(now){
  if(!moving()){frame=0;return}
  if(now-last>=(wlPerf.rank===2||document.getElementById('terminal').open?30:15)){
    const dt=Math.min(65,now-last)
    clock+=dt/1000;last=now
    if(seq.length){
      const due=seq.filter(e=>e[0]<=clock);seq=seq.filter(e=>e[0]>clock)
      for(const [,k,x,y,tone] of due){run(k,x,y);if(tone)window.wlSound?.(tone)}
    }
    fadesAt(dt)
    paint()
  }
  frame=requestAnimationFrame(loop)
 }
 function reset(){
   if(!moving()){
    cancelAnimationFrame(frame);frame=0;clock=0;crossAt=-10;seq=[];ripples=[];wake=-20
    for(const b of Object.values(zones))delete b.time
    for(const k of Object.keys(hover))hover[k]=0
    over='';tip=null;window.wlNear=0;paint()
   }else if(!frame){last=performance.now();frame=requestAnimationFrame(loop)}
   if((st.view!=='home'||st.stage!=='hidden')&&pan){pan=0;camera()}
 }
 window.wlNear=0;wake=-20;reset()
 new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['data-view','data-motion','data-stage']})
 media.addEventListener('change',reset)
 document.addEventListener('visibilitychange',reset)
})()


;(()=>{
 const id=k=>document.getElementById(k), dialog=id('terminal'), opener=id('prefsOpen')
 const q=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)]
 const sys=matchMedia('(prefers-reduced-motion:reduce)')
 const hint=q('.saveHint'),tip=hint.textContent
 const soundKeys=['fx','amb'],music=id('music'),gain=id('gain')
 const switches={fx:'界面音效',amb:'环境音',music:'背景音乐'}
 let storeOK=true
 function save(){
   try{localStorage.setItem(wlKey,JSON.stringify(wlPrefs));storeOK=true}catch{storeOK=false}
   hint.textContent=storeOK?tip:'浏览器未允许存储，设置仅本次有效。'
 }
 q('#prefTitle').prepend(opener.querySelector('svg').cloneNode(true))
 const sky=document.querySelector('#home .valley')
 q('.vista').style.backgroundImage='url("'+sky.src+'")'
 q('.contours').innerHTML=Array.from({length:31},(_,i)=>'<path transform="translate('+(i*9-116)+' '+(-2*i)+')" d="M-28 250C40 100 152 230 116 117S287 63 263-55"/>').join('')
 const manuals={
  city:[
   ['空格','跳过','跳过入城运镜，点城中主塔进入观赏'],
   ['1|–|5','机位','切换机位，双击主塔聚焦细节'],
   ['空格','环绕','开关自动环绕，在设置中调速'],
   ['E','息壤共鸣','唤醒盘龙，也可点玉色中轴'],
   ['Esc','返回','逐层返回城阙和首页']
  ],
  home:[
   ['Tab','水环','切换焦点，找到「开始探索」'],
   ['Enter','栏目名','打开转盘或进入选中的分区'],
   ['单击','轻触','点远城或盘龙塔入城，点主塔环绕观龙'],
   ['单击','轻触','点湖面起涟漪，点水坝看泄流'],
   ['巡检艇','巡检艇','开启音效，点船听声呐回响'],
   ['左上标志','左上标志','跳过或重播开场动画']
  ],
  dial:[
   ['←|→','轻触','切换选中的栏目'],
   ['拖动','滑动','沿圆周拨动转盘，松手定位'],
   ['单击','轻触','点圆心进入当前栏目'],
   ['Esc','返回按钮','从详情回到转盘，再回首页']
  ],
  pass:[
   ['头像','头像','展开或收起通行证'],
   ['单击','轻触','点证件放大，再点一次翻面'],
   ['拖动','拖动','拉动挂绳上的证件，松手回摆'],
   ['Esc','收起','收起放大的通行证']
  ],
  music:[
   ['封面','封面','展开播放列表，选择曲目'],
   ['播放键','播放键','播放或暂停当前曲目'],
   ['音量键','音量键','打开音量滑杆，调整音乐音量'],
   ['模式键','模式键','切换顺序、列表循环、随机或单曲循环'],
   ['齿轮','齿轮','设置下次访问时要开启的声音']
  ]
 }
 let device=matchMedia('(pointer:coarse)').matches?'touch':'keys',section='home'
 function guide(){
  for(const b of all('[data-section],[data-device],button[data-pane]')){
   const {section:s,device:d,pane:p}=b.dataset
   b.setAttribute('aria-pressed',String(s===section||d===device||p===dialog.dataset.pane))
  }
  const keys=device==='keys'
  q('dl').innerHTML=manuals[section].map(([a,b,c])=>{
   const action=keys?c:({'水环':'轻触「开始探索」，打开转盘','栏目名':'直达项目、随笔或影像分区'})[b]||c
   return '<dt>'+(keys?a.split('|').map(key=>'<kbd>'+key+'</kbd>').join(''):b)+'</dt><dd>'+action+'</dd>'
  }).join('')
 }
 for(const b of all('[data-section],[data-device],button[data-pane]'))b.onclick=()=>{
  section=b.dataset.section||section;device=b.dataset.device||device
  dialog.dataset.pane=b.dataset.pane||dialog.dataset.pane
  guide();window.wlSound?.('press')
 }
 function paintLevel(k){
  const slider=id('level-'+k)
  slider.value=k==='music'?gain.value:wlPrefs[k+'Vol']
  slider.style.setProperty('--level',slider.value+'%')
  slider.setAttribute('aria-valuetext',slider.value+'%')
  slider.nextElementSibling.value=slider.value+'%'
 }
 function setLevel(k,n){
  if(k==='music'){gain.value=n;gain.dispatchEvent(new Event('input'))}
  else{wlPrefs[k+'Vol']=n;wlAudio.refreshLevel(k)}
  paintLevel(k);save()
 }
 for(const [k,name] of Object.entries(switches)){
  const row=document.createElement('div')
  row.className='channel'
  row.innerHTML='<label for="level-'+k+'">'+name+'</label><div class="level"><input type="range" id="level-'+k+'" min="0" max="100" step="1" aria-label="'+name+'音量"><output></output></div><button data-toggle="'+k+'" role="switch" aria-label="'+name+'默认开启"></button>'
  id('channels').append(row)
  const slider=row.querySelector('input')
  slider.oninput=()=>setLevel(k,+slider.value)
  if(k==='fx')slider.onchange=()=>wlSound('snap')
 }
  const speed=id('orbitSpeed')
 function paintOrbit(){
  speed.value=wlPrefs.orbitSpeed
  speed.style.setProperty('--level',((wlPrefs.orbitSpeed-.25)*100/2.75)+'%')
  speed.nextElementSibling.value=wlPrefs.orbitSpeed+'×'
  speed.setAttribute('aria-valuetext',wlPrefs.orbitSpeed+' 倍')
  speed.title='约 '+Math.round(60/(.72*wlPrefs.orbitSpeed))+' 秒 / 圈'
  q('#orbitLabel').textContent=sys.matches||wlPrefs.reduce?'观龙自动环绕（已减弱）':'观龙自动环绕'
 }
 window.wlOrbit=(x,enabled)=>{
  if(Number.isFinite(x))wlPrefs.orbitSpeed=Math.max(.25,Math.min(3,Math.round(x*4)/4))
  if(typeof enabled==='boolean')wlPrefs.orbitAuto=enabled
  save();refresh()
 }
 speed.oninput=()=>wlOrbit(speed.valueAsNumber)

 const modes=all('[data-quality]')
 for(const b of modes)b.onclick=()=>{
   wlPrefs.quality=b.dataset.quality
   window.dispatchEvent(new Event('wl-quality'))
   save();refresh();wlSound('press')
 }
 function refresh(){
  paintOrbit()
  for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.quality===wlPrefs.quality))
  dialog.dataset.move=id('motion').getAttribute('aria-pressed')==='true'?'yes':'no'
  for(const b of all('[data-toggle]')){
   const k=b.dataset.toggle
   b.setAttribute('aria-checked',String(k==='orbitAuto'&&(sys.matches||wlPrefs.reduce)?false:wlPrefs[k]||k==='reduce'&&sys.matches))
   b.disabled=k==='reduce'?sys.matches:['parallax','orbitAuto'].includes(k)&&(sys.matches||wlPrefs.reduce)
  }
  q('#reduceLabel').textContent=sys.matches?'减少动态效果（跟随系统）':'减少动态效果'
  for(const k of Object.keys(switches))paintLevel(k)
  q('.full span').textContent=document.fullscreenElement?'退出全屏':'进入全屏'
  q('.full').disabled=!document.fullscreenEnabled
 }
 for(const k of [...soundKeys,'motion'])id(k).addEventListener('click',()=>{
  if(k!=='motion')wlPrefs[k]=wlAudio[k]
  save();refresh()
 })
 function play(on){
  if(on===music.paused)document.querySelector('#radio .mini [data-cmd=play]').click()
 }
 // Restore on the first user action. Direct clicks on playback controls take precedence.
 function unlock(e){
  if(!e.isTrusted||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||
    (e.type==='keydown'&&!['Enter',' '].includes(e.key)))return
  document.removeEventListener('click',unlock,true)
  document.removeEventListener('keydown',unlock,true)
  for(const k of soundKeys)if(wlPrefs[k]&&!e.target.closest('#'+k)&&!wlAudio[k])id(k).click()
  if(wlPrefs.music&&!e.target.closest('[data-cmd=play],[data-cmd=prev],[data-cmd=next],.queue'))play(true)
 }
 document.addEventListener('click',unlock,true)
 document.addEventListener('keydown',unlock,true)
 for(const b of all('[data-toggle]'))b.onclick=()=>{
  const k=b.dataset.toggle
  if(soundKeys.includes(k))id(k).click()
  else if(k==='reduce')id('motion').click()
  else{
   wlPrefs[k]=!wlPrefs[k]
   if(k==='music')play(wlPrefs.music)
   save();refresh();wlSound('press')
  }
 }
 q('.restore').onclick=()=>{
  for(const k of soundKeys)if(wlAudio[k])id(k).click()
  if(wlPrefs.reduce)id('motion').onclick()
  Object.assign(wlPrefs,wlDefaults);window.dispatchEvent(new Event('wl-quality'))
  play(false);setLevel('music',32);refresh()
  if(storeOK)hint.textContent='已恢复默认设置，当前曲目和播放顺序已保留。'
 }
 q('.full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{hint.textContent='当前窗口无法切换全屏。'}
  refresh()
 }
 document.addEventListener('fullscreenchange',refresh)
 sys.addEventListener('change',refresh)
 opener.onclick=()=>{
  dialog.dataset.pane='prefs'
  section=document.querySelector('main').dataset.view==='home'?'home':'dial'
  if(storeOK)hint.textContent=tip
  guide();refresh();dialog.showModal()
  q('.manual').scrollTop=q('.prefScroll').scrollTop=0
  wlSound('press')
 }
 const done=()=>{dialog.close();opener.focus({preventScroll:true});wlSound('press')}
 q('.apply').onclick=q('.dismiss').onclick=done
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();done()}
 })
 dialog.addEventListener('click',e=>{if(e.target===dialog)done()})
 refresh()
})()
