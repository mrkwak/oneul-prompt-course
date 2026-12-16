// 다음 방문에 필요한 최소 항목만 사용자가 선택해 이 브라우저에 보관한다.
function followupPanel(target,work,practice,source){
 const prefix='oneul-return-v1-'
 const panel=document.createElement('details')
 panel.className='sample'
 panel.innerHTML='<summary>다음에 이어서 기록하기</summary><p>업무 이름, 적용 전 시간과 연결용 업무 번호를 이 기기에 남깁니다. 공용 기기에서는 저장하지 마세요.</p><label>다시 찾을 이름<input maxlength="60" placeholder="업무 이름"></label><label><input type="checkbox" style="width:auto"> 시도할 방법도 이 기기에 기억하기 · 선택</label><small>고객 정보와 내부 자료를 빼 주세요. 체크를 풀고 다시 저장하면 이전 방법은 지워집니다.</small><button type="button">이 기기에 기억하기</button><p role="status"></p>'
 const name=panel.querySelector('input'),status=panel.querySelector('[role=status]')
 name.value=work.workName||work.name||''
 const include=panel.querySelector('input[type=checkbox]')
 include.checked=!!work.rememberPlan
 const planField=source||document.getElementById(practice?'planRecall':'change')
 if(!source)planField.addEventListener('input',()=>{include.checked=false;work.rememberPlan=false})
 let previous
 const list=document.createElement('div')
 const entries=[]
 try{
  for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
   const row=JSON.parse(localStorage.getItem(key))
   if(row&&typeof row.name==='string'&&typeof row.minutes==='string')entries.push({...row,key})
  }
 }catch{status.textContent='이 기기에서는 이전 기록을 불러올 수 없습니다.'}
 const render=()=>{
  list.replaceChildren()
  for(const row of entries){
   const line=document.createElement('p'),load=document.createElement('button'),drop=document.createElement('button')
   load.textContent=row.name+(row.minutes?' · '+row.minutes+'분':'')+' 불러오기'
   load.className='soft'
   load.onclick=()=>{
    if((work.workName||work.change||work.minutes||work.effect||work.after||work.savedWork||work.problem||work.again)&&!confirm('기억한 업무로 바꾸고 지금 적은 방법과 결과를 비울까요?'))return
    Object.assign(work,{method:'',change:typeof row.plan==='string'?row.plan:'',rememberPlan:!!row.plan,workName:row.name,minutes:row.minutes,flowRef:row.ref,ref:'',after:'',effect:'',again:'',savedWork:'',problem:'',returnKey:row.key})
    resultPanel()
   }
   if(practice)line.append(load)
   else line.append(row.name+' ')
   drop.textContent='기억 지우기';drop.className='danger'
   drop.onclick=()=>{
    if(!confirm(row.name+'의 이 기기용 기억만 지울까요?'))return
    try{localStorage.removeItem(row.key);entries.splice(entries.indexOf(row),1);render()
     if(previous)previous.querySelector('summary').textContent='지난 업무 불러오기 · '+entries.length+'건'}
    catch{status.textContent='지우지 못했습니다.'}
   }
   line.append(drop);list.append(line)
  }
 }
 panel.querySelector('button').onclick=()=>{
  if(!name.value.trim()){name.focus();status.textContent='업무 이름을 적어 주세요.';return}
  if(!validTimes(work))return
  const ref=practice?work.flowRef||'':work.ref
  const key=(work.returnKey?.startsWith(prefix)?work.returnKey:null)||prefix+(ref||crypto.randomUUID())
  const row={name:name.value.trim(),minutes:work.minutes||'',ref}
  if(include.checked&&!work.change?.trim()){status.textContent='먼저 방법을 한 줄 적어 주세요.';planField.focus();return}
  if(include.checked&&work.change?.trim())row.plan=work.change.trim().slice(0,700)
  try{
   const existing=localStorage.getItem(key)
   if(existing&&JSON.parse(existing).plan!==row.plan&&!confirm('이 기기에 기억한 방법을 새 선택으로 바꿀까요?'))return
   localStorage.setItem(key,JSON.stringify(row))
   work.rememberPlan=!!row.plan
   work.returnKey=key
   if(practice){if(previous){previous.remove();panel.append(list);previous=null}work.workName=row.name;document.getElementById('workName').value=row.name}
   const prior=entries.find(x=>x.key===key)
   if(prior)entries[entries.indexOf(prior)]={key,...row};else entries.unshift({key,...row})
   render();status.textContent=(row.plan?'방법까지 기억했어요.':'이름과 적용 전 시간을 기억했어요.')+' 다음에는 메인의 ‘써 본 뒤 기록’을 여세요.'
  }catch{status.textContent='저장하지 못했습니다. 업무 이름과 시간을 따로 남겨 주세요.'}
 }
 if(source){
  panel.querySelector('p').textContent='업무 이름·기존 시간'+(work.minutes?'('+work.minutes+'분)':'')+'·번호만 저장해요. 공용 기기는 피하세요.'
 }
 panel.append(list);render()
 target.prepend(panel)
 if(practice&&entries.length&&!work.workName&&!work.flowRef){
  previous=document.createElement('details')
  previous.innerHTML='<summary>지난 업무 불러오기 · '+entries.length+'건</summary>'
  previous.open=true;previous.append(list);target.prepend(previous)
 }
 if(practice&&!entries.length&&!work.workName&&!work.flowRef){
  const empty=document.createElement('p')
  empty.innerHTML='기억한 업무가 없어요. <a href="../" target="_blank" rel="noopener">오늘 업무부터 시작 ↗</a>하거나 아래에 기록하세요.'
  target.prepend(empty)
 }
}
