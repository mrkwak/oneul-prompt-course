// Each section stays alive in this tab. Only route names enter browser history.
(()=>{
 const root=new URL('.',document.currentScript.src)
 const own=new URL(location.href)
 const routes=[['','AI에게 물어보기'],['automate/','내 업무 자동화하기']]
 const url=path=>new URL(path,root)
 const pathOf=u=>u.pathname.replace(/index\.html$/,'')
 const paths=new Set(routes.map(([path])=>url(path).pathname))
 for(const path of ['try-ai/','practice/','course/','mindset/','executive/'])paths.add(url(path).pathname)
 const bar=document.createElement('div')
 bar.className='siteBar'
 bar.innerHTML='<a class="siteBrand" href="'+root.href+'"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M1 14 31 2 20 30l-6-11L1 14Z"/><path stroke="white" stroke-width="2" fill="none" d="M14 20 30 3"/></svg>AI와 일하기</a><details><summary>메뉴 <span aria-hidden="true">☰</span></summary><div role="navigation" aria-label="전체 메뉴"></div></details>'
 const menu=bar.querySelector('details')
 const simple=document.body.hasAttribute('data-chat')
 const links=menu.lastChild
 if(simple)menu.replaceWith(links)
 for(const [path,label] of routes){
  const a=document.createElement('a')
  a.href=url(path);a.textContent=label;if(pathOf(url(path))===pathOf(own))a.setAttribute('aria-current','page')
  links.append(a)
 }
 document.body.prepend(bar)
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstChild.focus()}})
 const isChild=window!==parent&&window.frameElement?.classList.contains('studyView')&&typeof parent.showStudy==='function'
 const host=isChild?parent:window
 window.studyGo=(path,data)=>host.showStudy(new URL(path,own).href,data)
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]')
  if(!link||link.hasAttribute('download')||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const raw=link.getAttribute('href')
  if(raw.startsWith('#'))return
  const next=new URL(raw,own)
  if(next.origin!==root.origin||!paths.has(pathOf(next)))return
  e.preventDefault();menu.open=false
  window.studyGo(next.href)
 })
 if(isChild)return
 const views=new Map([[pathOf(own),{win:window,title:document.title,hash:own.hash}]])
 let active=views.get(pathOf(own))
 const original=[...document.body.children].filter(e=>!['SCRIPT','STYLE','LINK'].includes(e.tagName))
 let serial=0
 window.showStudy=async(href,data,back=false)=>{
  const u=new URL(href),path=pathOf(u)
  if(u.origin!==root.origin||!paths.has(path))return
  const ticket=++serial
  let view=views.get(path)
  if(!view){
   const frame=document.createElement('iframe')
   frame.className='studyView';frame.hidden=true
   view={frame};views.set(path,view)
   view.ready=new Promise(resolve=>frame.onload=resolve)
   frame.src=u.href
   document.body.append(frame)
  }
  if(view.ready){
   await view.ready
   if(ticket!==serial)return
   view.win=view.frame.contentWindow
   view.title=view.win.document.title
   view.frame.title=view.title
   view.hash=u.hash
   view.ready=null
  }
  active.win.document.querySelector('dialog[open]')?.close()
  if(active.frame)active.frame.hidden=true
  for(const node of original)node.inert=!!view.frame
  document.documentElement.classList.toggle('inSection',!!view.frame)
  if(view.frame)view.frame.hidden=false
  active=view
  if(!back&&location.href!==u.href)history.pushState(null,'',u.href)
  document.title=view.title
  view.win.focus()
  if(!back||view.hash!==u.hash)view.win.onStudyVisit?.(u.hash,data)
  view.hash=u.hash
 }
 window.addEventListener('popstate',()=>window.showStudy(location.href,null,true))
 if(own.hash==='#lessons')menu.open=true
})()
