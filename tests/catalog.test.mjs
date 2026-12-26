import {stamp} from './version-assets.mjs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync, statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve, relative, isAbsolute} from 'node:path'
import {runInNewContext} from 'node:vm'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=path=>readFileSync(resolve(root,path),'utf8')
const text=read('content/catalog.js')
assert.match(text,/^window\.wulingCatalog = \{[\s\S]+\};\s*$/)
const catalog=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1))
const {items,media,site,directory,columns}=catalog
function unique(rows){
 const set=new Set(rows)
 assert.equal(set.size,rows.length,'duplicate ID')
 return set
}
test('visitor CSS and JS version keys match their contents',()=>{
 const html=read('index.html')
 assert(stamp(html)===html,'Run node tests/version-assets.mjs --write')
 const sceneKeys=source=>JSON.parse(source.match(/window\.wlWorldVersions=(\{[^\n]*?\})/)[1])
 const original=sceneKeys(html)
 const changed=sceneKeys(stamp(html,path=>path.endsWith('/tower.js')?'new model':readFileSync(resolve(root,path))))
 assert.notEqual(changed['tower.js'],original['tower.js'])
 assert.equal(changed['city.js'],original['city.js'])
 const fixture='<script src="src/a.js"></script><link href="src/b.css"><script src="content/catalog.js"></script>'
 const before=stamp(fixture,p=>p)
 const after=stamp(before,p=>p.endsWith('.js')?'updated':p)
 assert.notEqual(before,after)
 assert.equal(before.slice(before.indexOf('<link')),after.slice(after.indexOf('<link')))
 assert(after.endsWith('<script src="content/catalog.js"></script>'))
})
function asset(path){
 const rel=relative(root,resolve(root,path))
 assert(!rel.startsWith('..')&&!isAbsolute(rel)&&/^(assets|content|src|images)\//.test(path),path)
 const stat=statSync(resolve(root,path))
 assert(stat.isFile()&&stat.size>0,path)
}
function link(s){
 const u=new URL(s)
 assert(u.protocol==='https:'&&!u.username&&!u.password)
}
test('catalog contains only published records with resolvable media',()=>{
 assert.equal(catalog.version,1)
 const ids=unique(items.map(x=>x.id))
 const pictures=unique(media.map(row=>row[0]))
 for(const [, ,full,thumb] of media){asset(full);if(thumb)asset(thumb)}
 for(const item of items){
  assert.match(item.id,/^[A-Za-z0-9_-]+$/)
  assert(['project','essay','post','photo'].includes(item.type))
  assert(item.pub>0 && item.title && !('draft' in item))
  for(const key of [item.cover,item.poster,...(item.extra||[]).map(x=>x.id),...(item.refs||[]).map(x=>x.id)]){
   if(key)assert(pictures.has(key),key)
  }
  if(item.type==='project'){
   link(item.url)
   if(item.details){
    const {story,images={},tabs}=item.details
    if(story)assert(ids.has(story))
    for(const key of Object.values(images))assert(pictures.has(key),key)
    if(Object.keys(images).length)for(const [, ,desk,phone] of tabs){
     assert(images[desk])
     if(phone)assert(images[phone])
    }
   }
  }
  if(item.type==='essay'){
   for(const [,path] of item.body.matchAll(/!\[[^\]]*]\(([^)]+)\)/g))
    assert(item.refs?.some(x=>x.path===path),path)
  }
 }
 assert.equal(columns.length,3)
 for(const col of columns)if(col.pin&&col.pin!=='-')assert(ids.has(col.pin))
 for(const row of directory.links.concat(directory.marks))link(row.url)
 for(const game of directory.games)assert(game.name&&game.handle)
 for(const t of site.tracks){asset(t.url);asset(t.cover);asset(t.thumb)}
})
test('all dial covers resolve and menu counts follow the same catalog',()=>{
 const window={}
 runInNewContext(read('src/shared.js'),{wulingCatalog:catalog,window})
 const {resolve,fields}=window.Shelf
 for(const pair of resolve(catalog))pair.forEach(asset)
 for(const group of fields(catalog)){
  assert(!group.missing)
  assert(group.pick && group.all.includes(group.pick))
 }
})
test('the visitor site has no editor entry or automatic audio preload',()=>{
 const html=read('index.html')
 for(const [,path] of html.matchAll(/(?:src|href)="((?:assets|content|src)\/[^"]+)"/g))asset(path.replace(/\?v=[a-f0-9]{12}$/,""))
 assert.doesNotMatch(html,/admin\.html|studio\.js|desk\/drafts|sample\.js|\.mp3"/)
 assert.doesNotMatch(read('src/reader.js'),/indexedDB/)
 assert.match(read('src/radio.js'),/preload='none'/)
})

test('city only ships the first full view on arrival, all four views are usable',()=>{
 const scene=read('assets/world/city.js')
 assert(Buffer.byteLength(scene)<3200000, 'city should not block on all four cameras')
 const script={}
 runInNewContext(scene,{document:{currentScript:{receive:value=>script.html=value}}})
 const data=name=>JSON.parse(script.html.split('const '+name+'=')[1].split('\n')[0].replace(/;$/,''))
 const views=data('views'),maps=data('maps')
 assert.equal(views.length,4)
 for(let i=0;i<4;i++){
  const v=views[i]
  let frame=i===0?{...v,plate:maps[i].plate}:null
  if(i){
   assert(!v.img&&!maps[i].plate&&v.thumb.length<60000)
   runInNewContext(read('assets/world/view'+i+'.js'),{document:{currentScript:{receive:value=>frame=value}}})
  }
  for(const [key,magic] of [['img','RIFF'],['mask','PNG'],['plate','PNG']]){
   const bytes=Buffer.from(frame[key],'base64')
   assert(bytes.length>10000&&bytes.subarray(0,8).includes(magic))
  }
 }
})

// The editor supplies original dimensions for the browser's decoded-pixel limit.
// Check the image header independently and never rewrite a contributor's art.
function dimensions(data){
 if(data.toString('ascii',1,4)==='PNG')return [data.readUInt32BE(16),data.readUInt32BE(20)]
 assert.equal(data.toString('ascii',0,4),'RIFF')
 assert.equal(data.toString('ascii',8,12),'WEBP')
 assert.equal(data.readUInt32LE(4)+8,data.length,'Incomplete WebP')
 switch(data.toString('ascii',12,16)){
  case 'VP8X':return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1]
  case 'VP8L':{
   const bits=data.readUInt32LE(21)
   return [(bits&16383)+1,((bits>>>14)&16383)+1]
  }
  case 'VP8 ':return [data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383]
  default:assert.fail('Unknown WebP encoding')
 }
}
test('published image dimensions match the catalogue and thumbnails resolve',t=>{
 for(const [id,,full,thumb,w,h] of media){
  const file=readFileSync(resolve(root,full)),actual=dimensions(file)
  // Managed uploads supply pixel counts to warm.js. Legacy built-in artwork
  // can instead specify a layout size, but its aspect ratio must agree.
  if(full.startsWith('content/'))assert.deepEqual(actual,[w,h],id)
  else if(w||h){
   assert.equal(actual[0]*h,actual[1]*w,id)
   if(actual[0]!==w)t.diagnostic(id+' layout '+w+'×'+h+' / actual '+actual.join('×'))
  }
  if(file.length>2*1024*1024||actual[0]*actual[1]>8*1024*1024)t.diagnostic(id+' large original '+actual.join('×')+' / '+file.length+' bytes')
  if(thumb){
   const small=readFileSync(resolve(root,thumb)),[x,y]=dimensions(small)
   assert(x>0&&y>0,id)
   if(small.length>256*1024)t.diagnostic(id+' large preview '+small.length+' bytes')
  }
 }
})
test('pass plates are complete, the dial cache is lossless and the tower keeps its fast decoder',()=>{
 for(let n=11;n<=31;n++){
  const [w,h]=dimensions(readFileSync(resolve(root,'assets/world/'+n+'.webp')))
  assert(w>0&&w*5===h*4,'Unexpected pass aspect ratio '+n)
 }
 const rim=readFileSync(resolve(root,'assets/world/bearing.webp'))
 assert.equal(rim.toString('ascii',12,16),'VP8L')
 for(const n of ['05','06'])assert.deepEqual(dimensions(rim),dimensions(readFileSync(resolve(root,'assets/world/'+n+'.webp'))))
 const tower=read('assets/world/tower.js')
 assert(tower.includes('Uint8Array.fromBase64')&&tower.includes('if(kr)return'),'Check tower decoding and disposal after export')
})
