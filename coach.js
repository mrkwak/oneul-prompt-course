(()=>{
 const host=document.getElementById('mentor')
 const mode=host.dataset.mode,guide=mode==='guide'
 const endpoint='https://script.google.com/macros/s/AKfycbw9sR89E5aF8yWDtlcpCcl11aX8qM67C_N-yOHk4Xf8E1Ser8MxJ2cxEerrszygOkUdsA/exec'
 const cards=['','AI가 먼저 질문하게 하기','질문에 상황과 목적 더하기','답변의 형식 정하기','필요한 자료만 고르기','답변을 구체적으로 고치기','원문과 대조하기','긴 대화 정리하기']
 const tips=['','막막할 때는 AI에게 한 번에 하나씩 질문해 달라고 해보세요.','무엇을, 왜, 어떤 상황에서 하는지 알려 주세요.','누가 읽을지, 얼마나 길게, 어떤 형식으로 받을지 정하세요.','필요한 부분과 뽑아낼 항목을 먼저 정하세요.','남길 부분과 바꾸고 싶은 부분을 따로 말해 보세요.','날짜와 수량은 원문에서 다시 확인하세요.','결정한 것과 남은 일을 나눠 정리해 달라고 해보세요.']
 const root=guide?'./':'../'
 host.innerHTML=`
 <div class="conversation">
  <div class="coachTop"><b><span aria-hidden="true">✳</span> ${guide?'AI 업무 코치':'AI 질문 연습'}</b>
  <button id="restart" hidden>다시 시작</button>${guide?'':'<button id="dismiss">닫기 ×</button>'}</div>
  <${guide?'h1':'h2'}>${guide?'오늘 반복해서 한 일은<br>무엇인가요?':'이 질문으로 연습해 볼까요?'}</${guide?'h1':'h2'}>
  <p class="sub">${guide?'평소 말투로 한 줄만 적어 보세요. AI가 하나씩 묻고 업무 순서를 그려 드려요.':'보낼 내용을 확인하세요. 답을 받은 뒤 같은 대화에서 수정도 요청할 수 있어요.'}</p>
  <div id="thread" role="log" aria-label="나와 AI의 대화" tabindex="0"></div>
  <div id="composer">
   <label for="say" id="sayLabel">${guide?'내가 하는 일':'보낼 질문'}</label>
   <div class="composeBox"><textarea id="say" rows="3" autocomplete="off" placeholder="${guide?'무슨 일을 했는지부터 적어 주세요.':'질문을 입력하세요.'}"></textarea>
   <div class="coachTop"><span id="chars"></span><button id="sendChat" class="accent" disabled>보내기 ↑</button></div></div>
   <label class="approval"><input type="checkbox" id="agreeChat"> 이 대화를 OpenAI로 보내는 데 동의합니다.</label>
   <small>회사에서 허용한 경우에만 사용하세요. 고객명·연락처·내부 자료는 빼 주세요.</small>
   <details><summary>전송 범위와 보관 안내</summary>보낼 때마다 현재 대화가 Google Apps Script를 거쳐 OpenAI에 전달됩니다. OpenAI는 악용 방지를 위해 일반적으로 최대 30일간 내용을 보관할 수 있습니다. 대화 원문은 설문 시트로 보내지 않습니다. 수첩에 직접 저장한 문답만 이 브라우저에 남습니다.</details>
  </div>
  <p id="chatStatus" role="status"></p>
  <div class="coachTop"><small id="round">AI 응답 0 / 3</small><a href="${root}practice/" target="_blank" rel="noopener">질문 연습장 · 수첩 ↗</a></div>
 </div>
 ${guide?`<div class="workmap">
  <div class="coachTop"><b>내 업무 흐름</b><span id="draftTag">초안</span></div>
  <p id="mapHint">첫 답변이 오면 여기에 업무 순서가 나타나요.</p>
  <ol id="stepList"></ol>
  <div id="editFlow" hidden>
   <label for="stepText">빠진 일은 더하고 순서가 다르면 고쳐 주세요.</label>
   <textarea id="stepText" rows="5" placeholder="한 줄에 한 단계씩 입력"></textarea>
   <small>한 줄에 한 단계씩 적으세요. 확인한 순서만 새 탭에 임시 보관하며, 설문은 따로 제출합니다.</small>
   <button class="accent" id="toFlow">확인한 순서로 흐름도 열기 ↗</button>
   <button id="toPractice">이 순서로 질문 연습하기 ↗</button>
   <p id="mapError" role="alert"></p>
  </div>
  <div id="lessonTip" hidden><b>지금 필요한 요령</b><p></p><a target="_blank" rel="noopener"></a></div>
  <a href="./try-ai/" id="manual">직접 흐름도 작성하기 →</a>
 </div>`:''}`
 const el=id=>host.querySelector('#'+id)
 const input=el('say'),consent=el('agreeChat'),send=el('sendChat'),thread=el('thread'),status=el('chatStatus')
 let history=[],id='',pending=null,finished=false
 function update(){
  const n=history.length/2
  host.classList.toggle('started',!!n||!!pending||finished)
  el('round').textContent='AI 응답 '+n+' / 3'
  el('chars').textContent=input.value.length+' / 300자'
  el('restart').hidden=!n&&!pending&&!finished
  el('composer').hidden=finished
  input.disabled=!!pending
  send.disabled=!!pending||finished||!consent.checked
  send.textContent=pending?'답변 기다리는 중…':n?'답하기 ↑':'보내기 ↑'
  if(n)el('sayLabel').textContent='내 답변'
 }
 function reset(){
  pending?.abort();pending=null;history=[];finished=false;id=''
  thread.replaceChildren();input.value='';consent.checked=false;status.textContent=''
  el('sayLabel').textContent=guide?'내가 하는 일':'보낼 질문'
  if(guide){
   el('editFlow').hidden=el('lessonTip').hidden=true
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
 }
 function draw(steps){
  el('stepList').replaceChildren(...steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}))
 }
 function map(data){
  draw(data.steps)
  el('mapHint').textContent=finished?'AI가 정리한 초안을 확인하세요.':data.steps.length?'대화를 마치면 직접 수정할 수 있어요.':'어떤 행동부터 시작했는지 알려 주세요.'
  const tip=el('lessonTip'),link=tip.querySelector('a')
  tip.hidden=false;tip.querySelector('p').textContent=tips[data.card]
  link.textContent='카드 '+data.card+' · '+cards[data.card]+' ↗';link.href='./course/#tip-'+data.card
  if(finished){el('stepText').value=data.steps.join('\n');el('editFlow').hidden=false}
 }
 async function ask(){
  if(!consent.checked||pending||finished)return
  const q=input.value.trim()
  if(!q||input.value.length>300){status.textContent='보낼 내용을 1~300자로 적어 주세요.';input.focus();return}
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(q)){
   status.textContent='주소, 연락처, 인증 정보는 빼 주세요.';return
  }
  if(!id)id=crypto.randomUUID()
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000)
  pending=controller
  const mine=message('나',q)
  input.value='';thread.scrollTop=thread.scrollHeight
  status.textContent='AI가 답변을 준비하고 있어요.';update()
  try{
   const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
    body:JSON.stringify({mode,id,consent:true,messages:[...history,q]})})
   const data=await res.json()
   if(controller!==pending)return
   if(data.error==='busy'||data.error==='limit'){
    mine.remove();input.value=q
    status.textContent=data.error==='busy'?'잠시 후 다시 보내 주세요.':'공용 호출 한도에 도달했어요. 잠시 후 다시 시도하거나 직접 연습하세요.'
    return
   }
   if(!res.ok||data.id!==id||data.turn!==history.length/2+1||typeof data.text!=='string'||!data.text.trim()||
      (guide&&(!Array.isArray(data.steps)||!cards[data.card])))throw Error()
   history.push(q,data.text)
   finished=data.turn===3
   const box=message('AI',data.text);note(box,q,data.text)
   if(guide)map(data)
   status.textContent=finished?(guide?'대화를 마쳤어요. 업무 흐름에서 빠진 단계를 확인하세요.':'답을 원문과 대조하고 필요한 문답을 수첩에 저장하세요.'):''
   thread.scrollTop=thread.scrollHeight
  }catch{
   if(controller!==pending)return
   finished=true
   status.textContent='답변을 받지 못했어요. 위 내용을 복사해 직접 연습하거나 다시 시작하세요.'
  }finally{
   clearTimeout(timer)
   if(controller===pending){pending=null;update();if(!finished)input.focus({preventScroll:true})}
  }
 }
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&consent.checked){e.preventDefault();ask()}}
 consent.onchange=()=>{if(!consent.checked&&(pending||history.length))reset();else update()}
 send.onclick=ask
 el('restart').onclick=()=>{if(confirm('현재 대화를 지우고 다시 시작할까요? 저장한 문답은 남아요.')){reset();input.focus()}}
 if(guide){
  const steps=()=>el('stepText').value.split('\n').map(s=>s.trim()).filter(Boolean)
  el('stepText').oninput=()=>draw(steps())
  el('toFlow').onclick=()=>transfer(false)
  el('toPractice').onclick=()=>transfer(true)
  function transfer(practice){
   const list=steps()
   if(!list.length||list.length>30||list.some(s=>s.length>350)){el('mapError').textContent='1~30단계를 한 줄에 350자 이내로 적어 주세요.';return}
   try{
    const ref=(practice?'flow-':'guide-')+crypto.randomUUID(),ch=new BroadcastChannel(ref)
    const parts=['이 업무에서 반복을 줄이는 방법을 하나 제안해 주세요.\n'+list.join(' → '),'','','']
    const payload=practice?{parts,ref,cat:'업무 개선',name:'업무 흐름 개선'}:list
    el('mapError').textContent='새 탭으로 보내는 중입니다.'
    const timer=setTimeout(()=>{ch.close();el('mapError').textContent='새 탭을 열 수 없으면 위 순서를 복사해 직접 작성하세요.'},10000)
    ch.onmessage=({data})=>{
     if(data==='ready'){
      ch.postMessage(payload)
      if(practice){clearTimeout(timer);ch.close();el('mapError').textContent='새 탭에서 질문을 고치고 AI와 직접 대화해 보세요.'}
     }
     if(data==='done'){clearTimeout(timer);ch.close();el('mapError').textContent='새 탭에서 업무 흐름도를 확인하세요.'}
    }
    window.open((practice?'./practice/#':'./try-ai/#')+ref,'_blank','noopener')
   }catch{el('mapError').textContent='임시 보관이 안 됩니다. 위 순서를 복사해 직접 작성해 주세요.'}
  }
 }else{
  const dialog=document.getElementById('askDialog')
  el('dismiss').onclick=()=>dialog.close()
  dialog.onclose=reset
  window.openCoach=text=>{reset();input.value=text;update();dialog.showModal();input.focus()}
 }
 update()
})()
