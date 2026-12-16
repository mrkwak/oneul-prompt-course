(()=>{
 const host=document.getElementById('mentor')
 const mode=host.dataset.mode,guide=mode==='guide'
 const chat=newConversation(mode)
 const maxChars=guide?300:16000
 const cards=['','AI가 먼저 질문하게 하기','질문에 상황과 목적 더하기','답변의 형식 정하기','필요한 자료만 고르기','답변을 구체적으로 고치기','원문과 대조하기','긴 대화 정리하기']
 const tips=['','막막할 때는 AI에게 한 번에 하나씩 질문해 달라고 해보세요.','무엇을, 왜, 어떤 상황에서 하는지 알려 주세요.','누가 읽을지, 얼마나 길게, 어떤 형식으로 받을지 정하세요.','필요한 부분과 뽑아낼 항목을 먼저 정하세요.','남길 부분과 바꾸고 싶은 부분을 따로 말해 보세요.','날짜와 수량은 원문에서 다시 확인하세요.','결정한 것과 남은 일을 나눠 정리해 달라고 해보세요.']
 host.innerHTML=`
 <div class="conversation">
  <div class="coachTop"><b><span aria-hidden="true">✳</span> ${guide?'AI 업무 코치':'AI 질문 연습'}</b>
  <button id="restart" hidden>다시 시작</button>${guide?'':'<button id="dismiss">닫기 ×</button>'}</div>
  <${guide?'h1':'h2'}>${guide?'오늘 어떤 일을 하셨나요?':'이 질문으로 연습해 볼까요?'}</${guide?'h1':'h2'}>
  <p class="sub">${guide?'최근 한 일을 한 줄로 적어 보세요. 오늘은 바꿔 볼 방법 하나만 정하면 됩니다.':'보낼 내용을 확인하세요. 답을 받은 뒤 같은 대화에서 수정도 요청할 수 있어요.'}</p>
  ${guide?'<div class="startOptions"><button type="button" id="unsure">뭘 적을지 모르겠어요</button><a href="./try-ai/" id="manual" target="_blank" rel="noopener">AI 없이 직접 작성 ↗</a></div><p id="recall" hidden>방금 끝낸 일에서 처음 열었던 화면이나 자주 확인한 항목을 떠올려 보세요. 이름과 실제 자료는 빼 주세요.</p>':''}
  <div id="thread" role="log" aria-label="나와 AI의 대화" tabindex="0"></div>
  ${guide?'<div id="nextActions" hidden><button id="jumpDraft" class="accent">방법 정하기 ↓</button></div>':''}
  <div id="composer">
   <label for="say" id="sayLabel">${guide?'내가 하는 일':'보낼 질문'}</label>
   <div class="composeBox"><textarea id="say" rows="3" autocomplete="off" placeholder="${guide?'무슨 일을 했는지부터 적어 주세요.':'질문을 입력하세요.'}"></textarea>
   <div class="coachTop"><span id="chars"></span><button id="summarize" hidden>여기까지 정리</button><button id="sendChat" class="accent" disabled>보내기 ↑</button></div></div>
   <label class="approval"><input type="checkbox" id="agreeChat"> 이 대화를 OpenAI로 보내는 데 동의합니다.</label>
   <small>회사에서 허용한 경우에만 사용하세요. 고객명·연락처·내부 자료는 빼 주세요.</small>
   <details><summary>전송 범위와 보관 안내</summary>보낼 때마다 입력 내용, 이전 대화 요약과 최근 문답 최대 12쌍이 Google Apps Script를 거쳐 OpenAI에 전달됩니다. OpenAI는 악용 방지를 위해 일반적으로 최대 30일간 내용을 보관할 수 있습니다. 대화 원문은 설문 시트로 보내지 않습니다. 수첩에 직접 저장한 문답만 이 브라우저에 남습니다.</details>
  </div>
  <p id="chatStatus" role="status"></p>
  <div class="coachTop"><small id="round">AI 응답 0회</small>${guide?'':'<a href="../practice/#book" target="_blank" rel="noopener">내 수첩 ↗</a>'}</div>
 </div>
 ${guide?`<div class="workmap">
  <div class="coachTop"><b>내 업무 흐름</b><span id="draftTag">초안</span></div>
  <p id="mapHint">첫 답변이 오면 여기에 업무 순서가 나타나요.</p>
  <ol id="stepList"></ol>
  <div id="editFlow" hidden>
   <label for="workPlan">다음에 시도할 방법 한 가지</label>
   <textarea id="workPlan" rows="3" maxlength="300" placeholder="AI 제안을 고치거나 직접 적어 주세요."></textarea>
   <small>아래 내용을 확인한 뒤 새 탭에서 확정하세요. 아직 결과는 필요 없어요.</small>
   <label for="workTitle">업무 이름</label><input id="workTitle" maxlength="60">
   <label for="workBefore">기존 소요 시간(분) · 선택</label><input id="workBefore" type="number" min="0" max="100000" step="any">
   <details id="contextBox"><summary>함께 넘길 업무 정보 확인·수정</summary>
    <label for="workWhy">목적과 이유</label><textarea id="workWhy" rows="2" maxlength="300"></textarea>
    <label for="workKeep">직접 확인할 조건</label><textarea id="workKeep" rows="2" maxlength="300"></textarea>

    <label for="workWish">바꾸고 싶은 점</label><input id="workWish" maxlength="300">
    <label for="workAI">AI에 맡길 일</label><input id="workAI" maxlength="300">
    <label for="workFreq">업무 빈도</label><input id="workFreq" maxlength="20">
    <label for="workIssue">불편 유형</label><input id="workIssue" maxlength="20">
   </details>
   <label for="stepText">빠진 일은 더하고 순서가 다르면 고쳐 주세요.</label>
   <details id="latest" hidden><summary>새 AI 초안과 비교하기</summary><p id="latestText" style="white-space:pre-wrap"></p></details>
   <textarea id="stepText" rows="5" placeholder="한 줄에 한 단계씩 입력"></textarea>
   <small>한 줄에 한 단계씩 적으세요. 방법과 업무 정보는 흐름도 탭에 임시 저장됩니다. 설문은 따로 제출합니다.</small>
   <button class="accent" id="toFlow">업무 흐름도에서 방법 확정하기 ↗</button>
   <p id="mapError" role="alert"></p>
  </div>
  <details id="lessonTip" hidden><summary>추천 요령과 추가 연습</summary><p></p><a target="_blank" rel="noopener"></a><button id="withTopic" hidden>업무 이름으로 추천 카드 연습 ↗</button><small id="tipStatus" role="status"></small>
   <button id="toPractice" hidden>이 순서로 질문 연습하기 ↗</button>
  </details>

 </div>`:''}`
 const el=id=>host.querySelector('#'+id)
 const input=el('say'),consent=el('agreeChat'),send=el('sendChat'),thread=el('thread'),status=el('chatStatus')
 let edited=false
 const fields={name:'workTitle',why:'workWhy',keep:'workKeep',minutes:'workBefore',plan:'workPlan',wish:'workWish',ai:'workAI',freq:'workFreq',issue:'workIssue'}
 const changed=new Set()
 function update(){
  const n=chat.count
  host.classList.toggle('started',!!n||chat.busy)
  el('round').textContent='AI 응답 '+n+'회'
  el('chars').textContent=input.value.length+' / '+maxChars+'자'
  el('restart').hidden=!n&&!chat.busy
  input.disabled=chat.busy
  send.disabled=chat.busy||!consent.checked
  el('summarize').hidden=!n
  el('summarize').disabled=send.disabled
  send.textContent=chat.busy?'답변 기다리는 중…':n?'이어 보내기 ↑':'보내기 ↑'
  if(n)el('sayLabel').textContent='답변이나 추가할 내용'
 }
 function reset(){
  chat.clear();edited=false
  thread.replaceChildren();input.value='';consent.checked=false;status.textContent=''
  el('sayLabel').textContent=guide?'내가 하는 일':'보낼 질문'
  if(guide){
   changed.clear()
   for(const field of Object.values(fields))el(field).value=''
   el('lessonTip').open=false;el('tipStatus').textContent=''
   el('nextActions').hidden=el('toPractice').hidden=true
   el('latest').hidden=el('editFlow').hidden=el('lessonTip').hidden=true
   el('latestText').textContent=''
   el('mapHint').textContent='첫 답변이 오면 여기에 업무 순서가 나타나요.'
   el('stepList').replaceChildren();el('stepText').value='';el('mapError').textContent=''
  }
  update()
 }
 function message(role,text){
  const box=document.createElement('div'),label=document.createElement('b'),body=document.createElement('p')
  box.className=role==='나'?'mine':'answer'
  label.textContent=role;body.textContent=text
  box.append(label,body);thread.append(box)
  return box
 }
 function note(box,q,a){
  const button=document.createElement('button')
  button.textContent='이 문답 수첩에 저장'
  button.onclick=()=>{
   try{
    const key='oneul-work-notes-v2',list=JSON.parse(localStorage.getItem(key)||'[]')
    if(!Array.isArray(list))throw Error()
    const text=q+'\n\nAI 답변\n'+a
    if(!list.some(x=>x.text===text)){
     const item={id:crypto.randomUUID(),name:q.slice(0,36),text,cat:'AI 대화',effect:'',star:false}
     localStorage.setItem(key,JSON.stringify([item,...list]))
    }
    window.dispatchEvent(new Event('coach-note'))
    button.disabled=true;button.textContent='수첩에 저장됨'
   }catch{button.textContent='저장 실패 · 다시 시도'}
  }
  box.append(button)
  const field=document.querySelector('textarea[data-f="aiv"]')
  if(field){
   const use=document.createElement('button')
   use.textContent='첨삭 칸에 가져오기'
   use.onclick=()=>{
    const target=document.querySelector('textarea[data-f="aiv"]')
    if(!target||target.value&&!confirm('기존 첨삭 내용을 이 답으로 바꿀까요?'))return
    target.value=a
    target.dispatchEvent(new Event('input',{bubbles:true}))
    host.closest('dialog').close()
    target.focus()
   }
   box.append(use)
  }
 }
 function draw(steps){
  el('stepList').replaceChildren(...steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}))
 }
 function map(data){
  const draft=data.steps.join('\n')
  if(!edited){
   draw(data.steps)
   el('stepText').value=draft
  }
  el('latest').hidden=!edited||el('stepText').value===draft||!draft
  el('latestText').textContent=draft
  for(const [k,field] of Object.entries(fields)){
   if(!changed.has(k)&&typeof data.work?.[k]==='string'&&(k!=='plan'||data.ready))el(field).value=data.work[k]
  }
  if(data.ready){
   el('nextActions').hidden=el('editFlow').hidden=el('toPractice').hidden=false
   if(!data.steps.length)el('contextBox').open=true
  }
  el('mapHint').textContent=edited?'직접 수정한 순서를 유지했어요.':data.ready?'정리한 순서를 확인하거나 계속 설명해 주세요.':data.steps.length?'필요할 때 ‘여기까지 정리’를 눌러 보세요.':'어떤 행동부터 시작했는지 알려 주세요.'
  const tip=el('lessonTip'),link=tip.querySelector('a')
  tip.hidden=false;tip.querySelector('p').textContent=tips[data.card]
  link.textContent='카드 '+data.card+' · '+cards[data.card]+' ↗';link.href='./course/#tip-'+data.card
  el('withTopic').hidden=![1,2,3].includes(data.card)||!data.ready
  el('withTopic').onclick=()=>passLine('./course/','tip-'+data.card,el('workTitle').value.trim(),el('tipStatus'))
 }
 async function ask(wrap=false){
  if(!consent.checked||chat.busy)return
  const q=input.value.trim()||(wrap?'여기까지 정리해 주세요.':'')
  if(!q||input.value.length>maxChars){status.textContent='보낼 내용을 1~'+maxChars+'자로 적어 주세요.';input.focus();return}
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(q)){
   status.textContent='주소, 연락처, 인증 정보는 빼 주세요.';return
  }
  const original=input.value
  const mine=message('나',q)
  input.value='';thread.scrollTop=thread.scrollHeight
  status.textContent='AI가 답변을 준비하고 있어요.'
  const request=chat.send(q,wrap)
  update()
  const data=await request
  if(!data)return
  if(data.error){
   mine.remove();input.value=original;status.textContent=data.error
  }else{
   const box=message('AI',data.text);note(box,q,data.text)
   if(guide)map(data)
   status.textContent=data.ready?(guide?'지금 흐름도를 확인하거나, 빠진 내용을 더 알려 주세요.':'수정할 점이나 다음 질문을 이어서 적어 주세요.'):''
   thread.scrollTop=thread.scrollHeight
  }
  update();input.focus({preventScroll:true})
 }
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&consent.checked){e.preventDefault();ask()}}
 consent.onchange=()=>{if(!consent.checked&&(chat.busy||chat.count))reset();else update()}
 send.onclick=()=>ask()
 el('summarize').onclick=()=>ask(true)
 el('restart').onclick=()=>{if(confirm('현재 대화를 지우고 다시 시작할까요? 저장한 문답은 남아요.')){reset();input.focus()}}
 if(guide){
  if(/^#intro-[a-f0-9-]{36}$/.test(location.hash)&&window.BroadcastChannel){
   const link=new BroadcastChannel(location.hash.slice(1))
   link.onmessage=({data})=>{
    if(typeof data==='string'&&data.length<=300&&!input.value&&!chat.count&&!chat.busy){
     input.value=data;update();input.focus();link.postMessage('done')
    }
    link.close()
   }
   link.postMessage('ready')
   setTimeout(()=>link.close(),30000)
   history.replaceState(null,'',location.pathname)
  }
  el('unsure').onclick=()=>{el('recall').hidden=!el('recall').hidden;input.focus()}
  document.getElementById('planLink')?.addEventListener('click',event=>{
   event.preventDefault()
   if(!el('editFlow').hidden)return el('jumpDraft').click()
   if(!chat.busy)status.textContent=chat.count?'‘여기까지 정리’를 누르면 방법을 정할 수 있어요.':'하는 일을 먼저 한 줄 보내거나 ‘AI 없이 직접 작성’을 선택하세요.'
   input.focus({preventScroll:true});status.scrollIntoView({block:'center'})
  })
  el('jumpDraft').onclick=()=>{el('editFlow').scrollIntoView({block:'start'});el('workPlan').focus({preventScroll:true})}
  for(const [k,field] of Object.entries(fields))el(field).oninput=()=>changed.add(k)
  const steps=()=>el('stepText').value.split('\n').map(s=>s.trim()).filter(Boolean)
  el('stepText').oninput=()=>{edited=true;draw(steps())}
  el('toFlow').onclick=()=>transfer(false)
  el('toPractice').onclick=()=>transfer(true)
  function transfer(practice){
   const list=steps()
   const work=Object.fromEntries(Object.entries(fields).map(([k,field])=>[k,el(field).value.trim()]))
   if(!el('workBefore').checkValidity()){el('workBefore').reportValidity();return}
   if(!list.length||list.length>30||list.some(s=>s.length>350)){el('mapError').textContent='1~30단계를 한 줄에 350자 이내로 적어 주세요.';return}
   try{
    const ref=(practice?'flow-':'guide-')+crypto.randomUUID(),ch=new BroadcastChannel(ref)
    const parts=['이 업무에서 반복을 줄이는 방법을 하나 제안해 주세요.\n'+list.join(' → '),[work.name,work.why].filter(Boolean).join('\n'),'',work.keep]
    const payload=practice?{parts,ref:'',before:work.minutes,workName:work.name,cat:'업무 개선',name:work.name||'업무 흐름 개선'}:{list,work}
    el('mapError').textContent='새 탭으로 보내는 중입니다.'
    const timer=setTimeout(()=>{ch.close();el('mapError').textContent='새 탭을 열 수 없으면 위 순서를 복사해 직접 작성하세요.'},10000)
    ch.onmessage=({data})=>{
     if(data==='ready'){
      ch.postMessage(payload)
      if(practice){clearTimeout(timer);ch.close();el('mapError').textContent='새 탭에서 질문을 고치고 AI와 직접 대화해 보세요.'}
     }
     if(data==='done'){clearTimeout(timer);ch.close();el('mapError').textContent='새 탭에서 방법을 확정하세요. 이 탭에는 대화가 남아 있어요.'}
    }
    window.open((practice?'./practice/#':'./try-ai/#')+ref,'_blank','noopener')
   }catch{el('mapError').textContent='임시 보관이 안 됩니다. 위 순서를 복사해 직접 작성해 주세요.'}
  }
 }else{
  const dialog=document.getElementById('askDialog')
  el('dismiss').textContent='접어 두기 ×'
  el('dismiss').title='페이지를 떠나기 전까지 대화가 유지됩니다.'
  el('dismiss').onclick=()=>dialog.close()
  let source=null
  window.openCoach=text=>{
   if(source!==text){
    if(source!==null&&(chat.busy||chat.count||input.value!==source)&&!confirm('기존 대화가 있습니다. 새 질문으로 바꾸면 현재 대화가 지워집니다. 바꿀까요?')){
     dialog.showModal();return
    }
    reset();source=text;input.value=text;update()
   }
   dialog.showModal()
   if(!chat.busy)input.focus()
  }
 }
 update()
})()
