// Markdown renderer for the reading room.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const picture=id=>window.libraryData.media.find(r=>r[0]===id)?.[2]
function decodePath(value){try{return decodeURIComponent(value)}catch{return value}}
const baseName=name=>name.split(/[\\/]/).pop().normalize('NFC').toLowerCase()
const remote=src=>/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(src)
function connectImages(parser){
 // Register alongside the normal Markdown image parser, leaving code spans/fences alone.
 parser.inline.ruler.before('image','local-wiki-image',(state,silent)=>{
  if(!state.src.startsWith('![[',state.pos))return false
  const match=/^!\[\[([^\]\n|]+)(?:\|([^\]\n]*))?\]\]/.exec(state.src.slice(state.pos))
  if(!match)return false
  if(!silent){
   const token=state.push('image','img',0)
   token.attrs=[['src',match[1]]];token.content=match[2]||'';token.children=[]
  }
  state.pos+=match[0].length
  return true
 })
 parser.renderer.rules.image=(tokens,i,opts,env)=>{
  const t=tokens[i],path=decodePath(t.attrGet('src')),numeric=/^\d{1,5}$/.test(t.content||''),description=numeric?'':t.content||''
  const id=env.doc?.refs?.find(r=>r.path===path)?.id
  env.paths?.add(path)
  if(!id||!picture(id))return '<span class="unresolved">'+(remote(path)?'外链图片未加载':'待补图')+'　'+esc(path.slice(0,96))+'</span>'
  return '<span class="inlinepic"><img '+(numeric?'width="'+Math.max(1,Number(t.content))+'" ':'')+'src="'+esc(picture(id))+'" alt="'+esc(description)+'" data-inline="'+esc(id)+'" tabindex="0" role="button">'+(description?'<small>'+esc(description)+'</small>':'')+'</span>'
 }
}

const md=window.markdownit({html:false,breaks:true})
connectImages(md)
md.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
 if(!/^https?:[/][/]/i.test(tokens[i].attrGet('href')))return '<a>'
 tokens[i].attrSet('target','_blank');tokens[i].attrSet('rel','noopener noreferrer')
 return self.renderToken(tokens,i,opts)
}
window.articleDimensions=Object.fromEntries(libraryData.media.filter(x=>x[4]&&x[5]).map(([id,,,,w,h])=>[id,w+'/'+h]))
