// Run node tests/version-assets.mjs --write after changing a visitor script or stylesheet.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const root=new URL('../',import.meta.url)
export function stamp(html,read=path=>readFileSync(new URL(path,root))){
 const versions=new Map()
 const digest=path=>{
  if(!versions.has(path))versions.set(path,createHash('sha256').update(read(path)).digest('hex').slice(0,12))
  return versions.get(path)
 }
 // Inline only identifiers. Loading the site must never fetch a scene by itself.
 html=html.replace(/window\.wlWorldVersions=\{[^\n]*?\}/,()=>{
  const world={}
  for(const file of ['city.js','tower.js','view1.js','view2.js','view3.js','flight.mp4','bearing.webp']){
   world[file]=digest('assets/world/'+file)
  }
  return 'window.wlWorldVersions='+JSON.stringify(world)
 })
 return html.replace(/((?:src|href)=")(src\/[\w./-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g,(_,attr,path)=>{
  return attr+path+'?v='+digest(path)+'"'
 })
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const file=new URL('index.html',root)
 const html=readFileSync(file,'utf8'),next=stamp(html)
 if(html!==next){
  if(!process.argv.includes('--write'))throw Error('Run node tests/version-assets.mjs --write')
  writeFileSync(file,next)
 }
}
