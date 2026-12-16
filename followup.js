// 다음 방문에 필요한 최소 항목만 사용자가 선택해 이 브라우저에 보관한다.
function followupPanel(target,work,practice){
 const prefix='oneul-return-v1-'
 const panel=document.createElement('details')
 panel.className='sample'
 panel.innerHTML='<summary>나중에 결과 기록하기</summary><p>업무 이름, 적용 전 시간, 연결용 업무 번호만 이 기기에 남깁니다. 공용 기기에서는 저장하지 마세요.</p><label>다시 찾을 이름<input maxlength="60" placeholder="업무 이름"></label><button type="button">이 기기에 기억하기</button><p role="status"></p>'
 const name=panel.querySelector('input'),status=panel.querySelector('[role=status]')
 name.value=work.workName||work.name||''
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
    if((work.workName||work.minutes||work.effect||work.after||work.savedWork||work.problem||work.again)&&!confirm('이름과 적용 전 시간을 불러오고 현재 결과 입력을 비울까요?'))return
    Object.assign(work,{workName:row.name,minutes:row.minutes,flowRef:row.ref,ref:'',after:'',effect:'',again:'',savedWork:'',problem:'',returnKey:row.key})
    resultPanel()
   }
   if(practice)line.append(load)
   else line.append(row.name+' ')
   drop.textContent='기억 지우기';drop.className='danger'
   drop.onclick=()=>{
    if(!confirm(row.name+'의 이 기기용 기억만 지울까요?'))return
    try{localStorage.removeItem(row.key);entries.splice(entries.indexOf(row),1);render()}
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
  try{
   localStorage.setItem(key,JSON.stringify(row))
   work.returnKey=key
   if(practice){work.workName=row.name;document.getElementById('workName').value=row.name}
   const prior=entries.find(x=>x.key===key)
   if(prior)Object.assign(prior,row);else entries.unshift({key,...row})
   render();status.textContent='저장했습니다. 다음에는 메인에서 ‘결과 기록’을 열어 주세요.'
  }catch{status.textContent='저장하지 못했습니다. 업무 이름과 시간을 따로 남겨 주세요.'}
 }
 panel.append(list);render()
 if(practice&&entries.length&&!work.workName&&!work.flowRef){panel.open=true;panel.querySelector('summary').textContent='지난 업무 불러오기 · '+entries.length+'건';panel.querySelector('summary').after(list)}
 target.prepend(panel)
}
