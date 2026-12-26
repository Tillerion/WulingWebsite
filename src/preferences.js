window.ReadPrefs=(()=>{
 const key='skr:notes:style:v1'
 let values=[18,1.95]
 try{
  const [a,b]=JSON.parse(localStorage.getItem(key))
  if(Number.isInteger(a)&&a>=15&&a<=24&&Number.isFinite(b)&&b>=1.5&&b<=2.4)values=[a,b]
 }catch{}
 function save(a,b){
  values=[a,b]
  sync()
  try{localStorage.setItem(key,JSON.stringify(values));return true}catch{return false}
 }
 const inputs=['readSize','readLine'].map(id=>document.getElementById(id))
 function sync(){
  inputs.forEach((el,i)=>{
   if(!el)return
   el.value=values[i]
   el.style.setProperty('--level',100*(values[i]-el.min)/(el.max-el.min)+'%')
   el.nextElementSibling.textContent=i?values[i].toFixed(2)+'×':values[i]+' px'
  })
 }
 if(inputs.every(Boolean)){
  sync()
  for(const el of inputs)el.addEventListener('input',()=>{
   if(!save(...inputs.map(x=>+x.value)))document.querySelector('#terminal .saveHint').textContent='阅读设置仅本次有效'
  })
  document.querySelector('#terminal .restore')?.addEventListener('click',()=>save(18,1.95))
 }
 return {get:()=>values,save}
})()
