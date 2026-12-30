const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)]
const page=$('#page'),modal=$('#view'), enc=encodeURIComponent
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const icon=name=>`<i data-lucide="${esc(name)}" aria-hidden="true"></i>`
const button=(act,name,label,prop='')=>`<button type="button" title="${esc(label)}" aria-label="${esc(label)}" data-act="${act}" ${prop}>${icon(name)}</button>`
const draw=()=>window.lucide?.createIcons({attrs:{'stroke-width':1.65}})
const reader=document.documentElement.dataset.reader
const ls=(()=>{try{const db=window.localStorage;db.getItem('blade-and-beyond-public.theme');return db}catch{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}}})()
let db,notes,route='',id='',params,seq=0,timer,searchFocus=false
const date=s=>s.replaceAll('-','.')
const tags=arr=>[...new Set(arr.filter(Boolean))]
const compact=s=>s.normalize('NFKC').toLowerCase()
const pattern=w=>/^[a-z]{2,4}$/i.test(w)?'(?<![a-z])'+w+'(?![a-z])':w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const position=(s,w)=>/^[a-z]{2,4}$/.test(w)?s.search(new RegExp(pattern(w))):s.indexOf(w)
const has=(s,w)=>position(s,w)>=0
const uniqueList=(list,fn)=>list.map(fn).join('')
const pathFor=(url,obj={})=>'#/'+url+(Object.keys(obj).length?'?'+new URLSearchParams(obj):'')
const read=(d,lang)=>pathFor('read/'+d.id,lang?{lang}:{})
const find=id=>db.docs.find(d=>d.id===id)
const lib=(q,other={})=>pathFor('library',q?{...other,q}:other)
const lab=d=>d.type
const stateKey='blade-and-beyond-public.favorites'
const saved=()=>new Set(JSON.parse(ls.getItem(stateKey)||'[]'))
const mark=d=>button('bookmark','bookmark',saved().has(d.id)?'取消收藏':'收藏笔记',`data-key="${d.id}" class="bookmark ${saved().has(d.id)?'on':''}"`)
const languages={zh:'中文',en:'English'}
const langs=(d,lang)=>Object.keys(d.variants).length>1?`<span class="langs">${uniqueList(Object.keys(languages).filter(l=>d.variants[l]),l=>`<a class="${lang===l?'active':''}" href="${read(d,l)}">${languages[l]}</a>`)}</span>`:''
const publicView=`<span class="edition">${icon('globe')} 公开阅读</span>`
const section=(name,en,extra='')=>`<div class="section"><h2>${name}</h2><em>${en}</em><span></span>${extra}</div>`
const toList=`<a class="more" href="#/library">查看全部 ${icon('chevron-right')}</a>`
const tagLink=t=>`<a href="${lib(t)}" class="tag">${esc(t)}</a>`
const tIcons=['file-text','book-open','file-chart-column','calendar-days','circle-help','lightbulb','square-terminal']
const simple=s=>s.length>22?s.slice(0,21)+'…':s
function flash(msg){
  const el=$('#toast'); el.textContent=msg;el.classList.add('show')
  clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),3200)
}
function theme(){
  const dark=ls.getItem('blade-and-beyond-public.theme')==='dark'
  document.documentElement.dataset.theme=dark?'dark':'light'
  $('[data-act=theme]').innerHTML=icon(dark?'sun':'moon')
}
theme()
async function request(key){
  const result=await fetch('./reader/'+key+'.json?v='+reader)
  if(!result.ok||!result.headers.get('content-type')?.includes('json'))throw Error('暂时无法读取文章，请刷新页面重试。')
  return result.json()
}
async function load(){
  db=await request('catalog')
  notes=db.docs
}
function menu(){
  const links={home:'Home',research:'Research',library:'Library',insights:'Blade Notes',archive:'Archive',about:'About'}
  const cur=route==='read'?'research':route
  $('#nav').innerHTML=uniqueList(Object.entries(links),([key,value])=>`<a href="#/${key==='home'?'':key}" ${cur===key?'aria-current="page"':''}>${value}</a>`)
  $('#nav').classList.remove('open')
}
function box(query='',home=false){
  return `<form class="search ${home?'mainsearch':''}" role="search">${icon('search')}<input name="q" type="search" autocomplete="off" aria-label="搜索问题、文章或关键词" placeholder="搜索问题、文章或关键词" value="${esc(query)}">${home?'<kbd>Ctrl K</kbd>':''}<button type="submit" aria-label="提交搜索">搜索</button></form>`
}
function banner(label,en,extras=''){
  return `<section class="band"><div class="wrap"><div class="line"><h1>${label}</h1><em>${en}</em>${publicView}</div>${extras}</div></section>`
}
function home(){
  const curated=['1086ac96685fd3','5a957c536b36ff','f90b932f125ad5'].map(find)
  const recent=notes
  const slots=curated.map((d,i)=>d||recent[i]).filter(Boolean)
  return `<div class="hero"><div class="wrap"><div class="intro"><div class="eyebrow">RESEARCH JOURNAL</div>
   <h1>Blade <span>&amp;</span> Beyond</h1><p>记录风机叶片、结构健康监测与可靠性研究中的问题与思考。</p>
   ${box('',true)}</div></div></div>
   <div class="wrap home">${section('精选笔记','Featured Notes',toList)}
   <div class="cards">${uniqueList(slots,(d,i)=>`<a href="${read(d)}"><div class="photo art${i}"></div>
   <div class="cap">${esc(db.topics[d.topic]?.[0]||d.topic)}<span>${date(d.date)}</span></div>
   <h3>${esc(d.title)}</h3></a>`)}</div>
   ${section('最近更新','Recent Notes',toList)}
   ${listRows(recent.slice(0,5))}
   ${section('研究专题','Research','<a class="more" href="#/research">全部专题 '+icon('chevron-right')+'</a>')}
   <div class="cloud">${uniqueList(activeTopics(),t=>`<a class="tag" href="${lib('',{topic:t})}">${icon(db.topics[t]?.[1]||'book')}${esc(t)}</a>`)}</div>
   </div>`
}
function listRows(items){
  return uniqueList(items,d=>`<div class="item"><time>${date(d.updated||d.date)}</time><a href="${read(d)}">${esc(d.title)}</a><span>${esc(d.topic)}</span>${mark(d)}</div>`)
}
function activeTopics(){
  const all=notes.flatMap(d=>d.topics)
  return tags([...Object.keys(db.topics).filter(t=>all.includes(t)),...all])
}
function results(query){
  const words=compact(query).trim().split(/\s+/).filter(Boolean)
  const kind=params.get('kind'), topic=params.get('topic'), favorites=saved()
  let list=[]
  for(const d of notes){
    if(topic&&!d.topics.includes(topic))continue
    if(kind&&!(kind==='我的收藏'?favorites.has(d.id):kind==='旧博客'?d.origin==='post':d.type===kind))continue
    let pick
    const common=compact([d.title,d.titleEn,d.type,d.source,...d.topics,...d.tags,...d.aliases].join(' '))
    for(const [lang,v] of Object.entries(d.variants).sort(([a],[b])=>['zh','en','alt'].indexOf(a)-['zh','en','alt'].indexOf(b))){
      const body=compact(v.plain)
      if(!words.every(w=>has(common,w)||has(body,w)||has(compact(v.title),w)))continue
      const score=words.reduce((s,w)=>s+(has(compact(v.title),w)?20:has(common,w)?7:0)+(has(body,w)?3:0),0)
      const ix=words.map(w=>position(body,w)).filter(n=>n>=0).sort((a,b)=>a-b)[0]||0
      const sample=(ix>24?'…':'')+v.plain.slice(Math.max(0,ix-24),ix+74)
      if(!pick||score>pick.score)pick={d,score,sample,lang,v}
    }
    if(pick)list.push(pick)
  }
  if(params.get('sort')==='old')list.sort((a,b)=>a.d.date.localeCompare(b.d.date))
  else if(params.get('sort')!=='new')list.sort((a,b)=>b.score-a.score)
  return list
}
function hl(str,q){
  const words=q.trim().split(/\s+/).filter(Boolean).map(pattern)
  if(!words.length)return esc(str)
  return str.split(new RegExp('('+words.join('|')+')','gi')).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('')
}
function filters(){
  const kinds=['全部',...db.types,'我的收藏','旧博客']
  const icons=['layers',...tIcons,'bookmark','archive']
  return `<aside class="filters"><h3>${icon('sliders-horizontal')}内容类型</h3>
  ${uniqueList(kinds,(k,i)=>`<button class="pick ${(params.get('kind')||'全部')===k?'selected':''}" data-kind="${i?k:''}">${icon(icons[i])}${k}</button>`)}
  <h3>${icon('crosshair')}研究方向</h3>
  ${uniqueList(activeTopics(),t=>`<label><input type="checkbox" name="topic" ${params.get('topic')===t?'checked':''} value="${esc(t)}">${esc(t)}</label>`)}</aside>`
}
function graph(key,terms){
  const coords=[[84,77],[285,79],[310,214],[190,282],[66,218]]
  const txt=s=>s.length>12?s.slice(0,11)+'…':s
  return `<svg viewBox="0 0 380 335" class="graph" role="group" aria-label="按关联词检索">
  <defs><linearGradient id="center" x2="0.6" y2="1"><stop stop-color="#16a1a3"/><stop offset="1" stop-color="#006a72"/></linearGradient></defs>
  ${uniqueList(terms.slice(0,5),(t,i)=>{
    const [x,y]=coords[i],c=['#259e9c','#306071','#259e9c','#306071','#306071'][i]
    return `<a href="${lib(t)}" aria-label="${esc(t)}"><title>${esc(t)}</title><path d="M190 160 L${x} ${y}"/>
    <circle cx="${x}" cy="${y}" r="10" fill="${c}"/>
    <text x="${x}" y="${y+(i===3?-21:28)}">${esc(txt(t))}</text></a>`
  })}<circle cx="190" cy="160" r="42" fill="url(#center)"/><text x="190" y="166" class="graph-center" style="font-size:${key.length>4?13:19}px">${esc(key.length>5?key.slice(0,5)+'…':key)}</text></svg>`
}
function relatedPanel(q,list){
  if(!list.length)return ''
  const terms=new Map(),key=q||params.get('topic')||params.get('kind')||'全部笔记'
  for(const {d} of list)for(const t of tags([...d.tags,...d.topics,...d.aliases])){
    if(compact(t)!==compact(key))terms.set(t,(terms.get(t)||0)+1)
  }
  const keys=[...terms.keys()].sort((a,b)=>terms.get(b)-terms.get(a))
  return `<aside class="relations"><h3>${icon('share-2')}知识关联<span class="push"></span>${button('expand','maximize-2','放大关联图')}</h3>
  ${graph(key,keys)}<h3>相关关键词</h3><div class="cloud">${uniqueList(keys.slice(5,15).length?keys.slice(5,15):keys.slice(0,5),tagLink)}</div></aside>`
}
function library(){
  const q=params.get('q')||'',list=results(q),ord=params.get('sort')||'rel'
  return banner('知识库','Library',box(q))+`<div class="wrap library columns">${filters()}
    <section class="results"><div class="line resulthead"><h2>${q?'搜索结果':esc(params.get('kind')||'全部笔记')}</h2><span>共 ${list.length} 条</span>
    <button data-act="filters" class="filterButton">${icon('sliders-horizontal')} 筛选</button>
    <label class="order push"><select aria-label="排序" id="sort">${uniqueList([['rel','相关度'],['new','最新更新'],['old','最早发布']],([k,v])=>`<option value="${k}" ${ord===k?'selected':''}>${v}</option>`)}</select>${icon('chevron-down')}</label></div>
    ${params.get('topic')||params.get('kind')?`<div class="line chips">${uniqueList(['kind','topic'].filter(k=>params.get(k)),k=>`<button class="tag" data-clear="${k}">${esc(params.get(k))} ${icon('x')}</button>`)}</div>`:''}
    ${uniqueList(list,({d,lang,sample,v})=>`<div class="result">${mark(d)}<a class="resultLink" href="${read(d,lang)}"><h3>${hl(v.title,q)}</h3>
     <p>${hl(sample,q)}</p><div class="meta"><b>${esc(lab(d))}</b> · ${date(d.date)}${lang!=='zh'?' · '+languages[lang]:''}${d.origin==='notes'?' · 研究笔记':''}</div></a></div>`)||`<div class="empty">${icon('search')}<h2>没有找到匹配的笔记</h2><p>试试更短的关键词，或清除筛选。</p><a class="tag" href="#/library">全部笔记</a></div>`}</section>
    ${relatedPanel(q,list)}</div>`
}
function topicTree(d){
  return `<aside class="tree"><h3>${icon('book-open')}研究专题</h3>${uniqueList(activeTopics(),t=>{
    const list=notes.filter(a=>a.topics.includes(t))
    return `<details ${t===d.topic?'open':''}><summary>${icon(db.topics[t]?.[1]||'book')}${esc(t)}${icon('chevron-right')}</summary>
     ${uniqueList(list,a=>`<a title="${esc(a.title)}" class="${a===d?'selected':''}" href="${read(a)}">${esc(a.title)}</a>`)}</details>`
  })}<div class="sketch"></div></aside>`
}
function related(d){
  const linked=notes.filter(a=>a.links.includes(d.id)||d.links.includes(a.id))
  const score=a=>a.topics.filter(t=>d.topics.includes(t)).length+a.tags.filter(t=>d.tags.includes(t)).length*2
  return tags([...linked,...notes.filter(a=>a!==d&&score(a)>0).sort((a,b)=>score(b)-score(a))]).slice(0,6)
}
async function article(d,lang){
  if(!d)return empty()
  if(!Object.hasOwn(d.variants,lang))lang=Object.keys(d.variants)[0]
  const v=d.variants[lang]||Object.values(d.variants)[0]
  const info=await request(v.page)
  const size=Math.ceil((v.plain.match(/\p{Script=Han}/gu)||[]).length/380+(v.plain.match(/\b[a-z]+\b/gi)||[]).length/200)
  const title=lang==='en'&&d.titleEn?d.titleEn:v.title
  const subtitle=lang==='en'&&d.title!==title?d.title:lang==='zh'?d.titleEn:''
  const toc=info.headings.filter(h=>h.level<=3&&h.label.trim())
  const rootLevel=Math.min(...toc.map(h=>h.level))
  const src=/^10\.\d{4,9}\//.test(d.source)?'https://doi.org/'+d.source:d.source
  const source=src&&/^https?:\/\//i.test(src)?`<a rel="noreferrer" target="_blank" href="${esc(src)}">${esc(d.source)}</a>`:esc(d.source)
  const other=related(d)
  document.title=title+' · Blade & Beyond'
  return `<div class="reading columns">${topicTree(d)}
    <section class="paper"><div class="line tools"><a href="#/research">Research</a><span>/</span><a href="${lib('',{topic:d.topic})}">${esc(db.topics[d.topic]?.[0]||d.topic)}</a>
      <span class="push"></span>${mark(d)}${button('copy','link','复制文章链接')}
    </div>
    <h1>${esc(title)}</h1>${subtitle?`<em>${esc(subtitle)}</em>`:''}
    <div class="line info"><span>${icon('calendar-days')}${date(d.date)}</span><span>${icon('clock')}${Math.max(1,size)} 分钟阅读</span>
    ${uniqueList(d.tags.slice(0,2),t=>`<a href="${lib(t)}">#${esc(t)}</a>`)}
    ${langs(d,lang)}</div>
    ${source?`<div class="source">来源　${source}</div>`:''}
    <article class="prose">${info.html}</article>
    <div class="cloud endtags">${uniqueList(tags([...d.tags,...d.category]),tagLink)}</div>
    <div class="line end"><a href="#/library">返回知识库</a></div>
    </section>
    <aside class="contents"><h3>${icon('list')}本文目录</h3><div class="toc">${uniqueList(toc,h=>`<button data-anchor="${h.anchor}" style="--indent:${Math.min(2,h.level-rootLevel)}" title="${esc(h.label)}">${esc(h.label)}</button>`)||'<small>本文没有分节标题</small>'}</div>
    ${other.length?`<h3>${icon('link')}相关笔记</h3>${uniqueList(other,n=>`<a class="relitem" href="${read(n)}">${icon('file-text')}${esc(n.title)}</a>`)}`:''}</aside>
    </div>`
}
function research(){
  return banner('研究专题','Research')+`<div class="wrap topics">${uniqueList(activeTopics(),t=>{
    const matches=notes.filter(n=>n.topics.includes(t))
    return `<section><a href="${lib('',{topic:t})}">${icon(db.topics[t]?.[1]||'book')}<h2>${esc(t)}</h2><em>${esc(db.topics[t]?.[0])}</em><span>${matches.length} 篇 ${icon('chevron-right')}</span></a>
    ${uniqueList(matches.slice(0,3),d=>`<a href="${read(d)}">${esc(d.title)}</a>`)}</section>`
  })}</div>`
}
function archive(series){
  if(series){
    const diagramById={"24a25d364c6e16":"01","2049e8ea158268":"02","f22d1c188fd12a":"03"}
    const set=notes.filter(d=>diagramById[d.id]||d.title.startsWith('风电叶片技术笔记')||d.aliases.includes('风电叶片技术笔记')).sort((a,b)=>a.title.localeCompare(b.title))
    return banner('风电叶片技术笔记','Blade Notes')+`<div class="wrap listing">${set.map((d,i)=>{
      const num=diagramById[d.id]
      return section('<a href="'+read(d)+'">'+esc(d.title)+'</a>','')+
        '<div class="cloud"><a class="tag" href="'+read(d)+'">阅读笔记</a>'+(num?'<a class="tag" href="./blade-notes/'+num+'.html">打开图文交互版</a>':'')+'</div>'
    }).join('')}</div>`
  }
  const years=tags(notes.map(d=>d.date.slice(0,4))).sort().reverse()
  return banner('时间归档','Archive')+`<div class="wrap listing">${years.map(year=>{
    const docs=notes.filter(d=>d.date.startsWith(year)).sort((a,b)=>b.date.localeCompare(a.date))
    return section(year,docs.length+' 篇')+listRows(docs)
  }).join('')}</div>`
}
function about(){
  return banner('关于本站','About')+`<div class="wrap about"><article class="prose">
    <h2>Blade &amp; Beyond</h2>
    <p>这里记录我在学习风电叶片、结构健康监测与可靠性分析时遇到的问题。从叶根连接的结构细节，到海上风机的运维决策，文章沿着载荷、损伤和监测数据之间的联系展开。</p>
    <p>初次阅读可以从<a href="#/insights">风电叶片技术笔记</a>开始。前 3 篇配有交互图表，可以切换截面、对照结构和查看原始文献。</p>
    <p>在<a href="#/library">知识库</a>中，可以用中英文关键词检索标题与正文。收藏记录和显示偏好保存在当前浏览器。</p>
    </article></div>`
}
function empty(){return '<div class="empty"><h2>找不到这篇笔记</h2><a class="tag" href="#/library">浏览知识库</a></div>'}
function dialog(body){
  $('div',modal).innerHTML=body
  modal.showModal();draw()
}
function change(key,val){
  const p=new URLSearchParams(params)
  if(val)p.set(key,val);else p.delete(key)
  location.hash=pathFor('library',Object.fromEntries(p))
}
function search(){
  const input=$('.search input')
  if(input){input.focus();input.select();return}
  searchFocus=true;location.hash='#/library'
}
async function handleClick(e){
  const a=e.target.closest('a')
  if(a&&modal.open)modal.close()
  const pic=e.target.closest('.prose img')
  if(pic)return dialog(`<img alt="${esc(pic.alt)}" src="${esc(pic.src)}">`)
  const b=e.target.closest('button')
  if(!b)return
  const ds=b.dataset
  if(ds.kind!==undefined)return change('kind',ds.kind)
  if(ds.clear)return change(ds.clear,'')
  if(ds.anchor)return document.getElementById(ds.anchor)?.scrollIntoView({behavior:'smooth'})
  switch(ds.act){
    case 'theme': ls.setItem('blade-and-beyond-public.theme',ls.getItem('blade-and-beyond-public.theme')==='dark'?'light':'dark');theme();draw();break
    case 'menu':$('#nav').classList.toggle('open');break
    case 'search':search();break
    case 'close':modal.close();break
    case 'expand':dialog($('.relations svg.graph').outerHTML);break
    case 'filters':$('.filters').classList.toggle('show');break
    case 'bookmark':{
      const set=saved(),on=!set.has(ds.key)
      if(on)set.add(ds.key);else set.delete(ds.key)
      ls.setItem(stateKey,JSON.stringify([...set]))
      $$('[data-key="'+ds.key+'"]').forEach(el=>{el.classList.toggle('on',on);el.title=on?'取消收藏':'收藏笔记';el.setAttribute('aria-label',el.title)})
      flash(on?'已加入我的收藏':'已取消收藏')
      if(params.get('kind')==='我的收藏')await show()
      break
    }
    case 'copy': await navigator.clipboard.writeText(location.href);flash('文章链接已复制');break
  }
}
function tocSync(){
  if(route!=='read')return
  const links=$$('[data-anchor]')
  const current=links.filter(el=>document.getElementById(el.dataset.anchor)?.getBoundingClientRect().top<140).at(-1)||links[0]
  if(current&&!current.classList.contains('selected')){
    links.forEach(a=>a.classList.toggle('selected',a===current))
    const parent=current.parentNode
    parent.scrollTop=Math.max(0,current.offsetTop-parent.offsetTop-66)
  }
}
async function show(){
  const token=++seq
  if(modal.open)modal.close()
  const [path,query]=location.hash.slice(2).split('?')
  ;[route,id]=path.split('/');route=route||'home'
  params=new URLSearchParams(query)
  if(!db)await load()
  if(token!==seq)return
  menu()
  document.title=($('#nav [aria-current]')?.textContent||'Home')+' · Blade & Beyond'
  let html
  switch(route){
    case 'home':html=home();break
    case 'read':html=await article(find(id),params.get('lang')||'zh');break
    case 'research':html=research();break
    case 'about':html=await about();break
    case 'archive':case 'insights':html=archive(route==='insights');break
    case 'library':html=library();break
    default:html=empty()
  }
  if(token!==seq)return
  page.innerHTML=(db.warnings.length?`<details class="warn wrap"><summary>${db.warnings.length} 个文件未能解析</summary>${esc(db.warnings.join(' · '))}</details>`:'')+html
  draw()
  window.scrollTo(0,0)
  if(searchFocus){$('.search input')?.focus();searchFocus=false}
  tocSync()
}
function notify(e){console.error(e);flash(e.message||String(e))}
document.addEventListener('click',e=>handleClick(e).catch(notify))
document.addEventListener('submit',e=>{
  e.preventDefault()
  const q=e.target.elements.q.value.trim()
  if(route==='library')change('q',q)
  else location.hash=lib(q)
})
document.addEventListener('change',e=>{
  const el=e.target
  if(el.name==='topic'&&el.type==='checkbox')change('topic',el.checked?el.value:'')
  if(el.id==='sort')change('sort',el.value)
})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
  if(e.key==='Escape')$('#nav').classList.remove('open')
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
window.addEventListener('scroll',tocSync,{passive:true})
window.addEventListener('hashchange',()=>show().catch(notify))
show().catch(e=>{page.innerHTML='<p class="wrap wait">加载失败，请刷新重试。</p>';notify(e)})
