(()=>{
 const mode=document.body.dataset.chat,auto=mode==='automation'
 const chat=newConversation(mode),el=id=>document.getElementById(id)
 const host=el('mentor')
 const choices=auto?['매일 엑셀 파일을 합쳐요','SCM에서 같은 내용을 두 번 입력해요']:['AI는 어떻게 써?','AI를 잘 쓰려면?','어떤 일을 도와줄 수 있어?']
 const routes={program:['자동화 프로그램 개발','개발 요청서'],scm:['SCM 기능 수정','SCM 개선 요청서'],gpt:['필요할 때마다 GPT에 요청','다시 쓸 질문']}
 host.innerHTML=`
 <div class="conversation">
  <div class="coachTop" id="bar" hidden><b>${auto?'업무 자동화 상담':'AI에게 물어보기'}</b><button id="restart">새 대화</button></div>
  <img class="flight" alt="" src="${auto?'../':'./'}flight.svg">
  <h1>${auto?'어떤 일을 반복하고 있나요?':'AI에게 무엇이든 물어보세요'}</h1>
  <p class="sub">${auto?'업무 순서를 정리하고 알맞은 자동화 방법을 찾아드려요.':'AI 쓰는 법도 AI에게 물어보면 돼요.'}</p>
  <div id="thread" role="log" aria-label="대화" tabindex="0"></div>
  <div id="report" hidden>
   <span class="eyebrow">현재 업무 흐름</span><ol id="steps"></ol>
   <span class="eyebrow">추천 방법</span><h2 id="route" tabindex="-1"></h2>
   <p id="why"></p><p><b>기대 효과</b> <span id="effect"></span></p><p><b>직접 확인</b> <span id="check"></span></p>
   <label for="request" id="kind"></label><textarea id="request" rows="6" maxlength="2000"></textarea>
   <div class="coachTop"><button id="copy" class="accent">복사</button><button id="save">결과 내려받기</button><button id="review">분석 결과 제출 · 선택</button></div>
   <p id="copied" role="status"></p>
  </div>
  <div id="composer"><div class="composeBox">
   <textarea id="say" aria-label="${auto?'업무 설명':'질문'}" rows="3" maxlength="16000" placeholder="${auto?'평소 하는 일을 한 줄로 적어 주세요.':'궁금한 내용을 적어 주세요.'}"></textarea>
   <div class="coachTop"><span id="chars"></span><button id="sendChat" class="accent" disabled>동의하고 보내기 ↑</button></div>
  </div><p class="sendNotice">OpenAI로 전송됩니다. 고객 정보와 내부 자료는 빼 주세요.</p></div>
  <p id="notice" role="status"></p><div id="startHelp"></div>
 </div>`
 const input=el('say'),send=el('sendChat'),log=el('thread'),report=el('report')
 let result,ref
 function sync(){
  input.disabled=send.disabled=el('restart').disabled=chat.busy
  send.disabled=chat.busy||!input.value.trim()
  send.textContent=chat.busy?'답변 기다리는 중…':chat.count?'보내기 ↑':'동의하고 보내기 ↑'
  el('chars').textContent=input.value.length>14000?input.value.length+' / 16000':''
  for(const b of el('startHelp').children)b.disabled=chat.busy
  el('review').disabled=chat.busy
 }
 for(const question of choices){
  const b=document.createElement('button')
  b.textContent=question
  b.onclick=()=>{input.value=question;sync();input.focus()}
  el('startHelp').append(b)
 }
 function message(text,cls){
  const line=document.createElement('div'),p=document.createElement('p')
  line.className=cls;p.textContent=text;line.append(p);log.append(line)
  log.scrollTop=log.scrollHeight
  return line
 }
 function render(data){
  result=data
  const [label,title]=routes[data.route]
  el('steps').replaceChildren(...data.steps.map(step=>{
   const li=document.createElement('li');li.textContent=step;return li
  }))
  el('route').textContent=label
  el('why').textContent=data.reason
  el('effect').textContent=data.effect
  el('check').textContent=data.check
  el('kind').textContent=title+' 초안 · 수정 가능'
  el('request').value=data.request
  el('copy').textContent=title+' 복사'
  el('copied').textContent=''
  report.hidden=false
  report.scrollIntoView({block:'start'})
  el('route').focus({preventScroll:true})
 }
 async function ask(){
  const q=input.value.trim()
  if(chat.busy||!q)return
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(q)){
   el('notice').textContent='주소, 연락처, 인증 정보는 빼고 적어 주세요.';return
  }
  if(result&&el('request').value!==result.request&&!confirm('새 결과로 교체하면 직접 고친 초안이 사라집니다. 계속할까요?'))return
  el('notice').textContent=''
  el('request').readOnly=true
  const request=chat.send(q)
  sync()
  const data=await request
  el('request').readOnly=false
  sync()
  if(!data||data.error||(auto&&data.ready&&(!Object.hasOwn(routes,data.route)||!data.steps?.length||!data.request))){
   el('notice').textContent=data?.error||'결과를 확인하지 못했습니다. 다시 보내 주세요.';return
  }
  host.classList.add('started');el('bar').hidden=false
  input.value='';sync()
  message(q,'mine');const answer=message(data.text,'answer')
  if(auto&&data.ready){
   render(data)
   input.placeholder='업무 순서나 조건이 다르면 알려 주세요.'
  }else{
   result=null;report.hidden=true
   input.placeholder=auto?'AI의 질문에 답해 주세요.':'더 물어보거나 “더 쉽게 알려 줘”라고 해보세요.'
   if(!auto){
    const b=document.createElement('button')
    b.textContent='답변 복사';b.onclick=()=>copy(data.text,b)
    answer.append(b)
   }
   log.scrollTop=log.scrollHeight
   input.focus()
  }
 }
 async function copy(text,b){
  try{await navigator.clipboard.writeText(text);b.textContent='복사 완료'}
  catch{el('notice').textContent='글을 선택한 뒤 직접 복사해 주세요.'}
 }
 el('copy').onclick=async()=>{
  if(!el('request').value.trim()){el('request').focus();return}
  await copy(el('request').value,el('copy'))
  if(el('copy').textContent==='복사 완료')el('copied').textContent=result.route==='gpt'?'허용된 GPT 대화에 붙여넣고 자료를 확인하세요.':'담당자에게 보낼 요청에 붙여넣으세요. 자동 접수되지 않습니다.'
 }
 el('request').oninput=()=>{el('copied').textContent='';el('copy').textContent=routes[result.route][1]+' 복사'}
 el('save').onclick=()=>{
  const d=result
  const lines=[d.name,d.steps.map((v,i)=>(i+1)+'. '+v).join('\n'),routes[d.route][0],d.reason,'기대 효과 · '+d.effect,'직접 확인 · '+d.check,routes[d.route][1],el('request').value]
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff',lines.join('\n\n')],{type:'text/plain;charset=utf-8'}))
  a.download='업무 자동화 제안.txt';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 el('review').onclick=()=>{
  if(!result||chat.busy)return
  ref=ref||workRef()
  const d=result,steps=d.steps.map((s,i)=>[(i+1)+'단계',s,'',''])
  const rows=[['업무 이름',d.name],['빈도',d.frequency],['소요 시간',''],['추천 이유',d.reason],['확인 기준',d.check],
   ...steps.map(s=>s.slice(0,2)),['번거로운 단계',''],['불편 유형',''],['기대 효과',d.effect],['추천 방법',routes[d.route][0]],
   ['요청 초안',el('request').value],['구분','중간 · 업무번호 '+ref+'\n자동화 검토 제안']]
  reviewAnswers('자동화 제안 검토',rows,'대화 원문은 제외됩니다. 아래 내용을 확인하세요. 개발 요청은 별도로 접수해 주세요.','try-ai',steps)
 }
 el('restart').onclick=()=>{
  if(!chat.busy&&confirm('현재 대화와 결과를 지우고 다시 시작할까요?')){
   chat.clear();result=null;ref=null;log.replaceChildren();host.classList.remove('started')
   report.hidden=el('bar').hidden=true;input.value='';input.placeholder=auto?'반복하는 일을 적어 주세요.':'궁금한 내용을 적어 주세요.'
   el('notice').textContent='';sync();input.focus()
  }
 }
 send.onclick=ask
 input.oninput=sync
 input.onkeydown=e=>{if(chat.count&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask()}}
 window.onStudyVisit=(_,data)=>{if(data?.topic&&!chat.count&&!input.value){input.value=data.topic;sync()}}
 sync()
})()
