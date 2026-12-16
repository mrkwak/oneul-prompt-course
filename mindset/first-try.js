// 대화는 화면 메모리에만 둔다. 응답 조사와 별도 배포한다.
(()=>{
 const endpoint='https://script.google.com/macros/s/AKfycbw9sR89E5aF8yWDtlcpCcl11aX8qM67C_N-yOHk4Xf8E1Ser8MxJ2cxEerrszygOkUdsA/exec'
 if(!endpoint)return
 const get=id=>document.getElementById(id)
 const panel=get('coach'),work=get('myWork'),consent=get('coachConsent')
 const send=get('coachSend'),reset=get('coachReset'),reply=get('myReply')
 const log=get('coachLog'),status=get('coachStatus')
 let messages=[],id='',active=null,ended=false
 panel.hidden=false
 function update(){
  const count=messages.length/2
  send.disabled=!!active||!consent.checked||ended
  send.hidden=ended
  send.textContent=active?'답변을 기다리는 중…':count?'답변 보내기':'업무 한 줄 보내기'
  reset.hidden=!active&&!count&&!ended
  reply.disabled=!!active
  get('coachReply').hidden=!count||ended
 }
 function clear(){
  active?.abort()
  active=null;messages=[];id='';ended=false
  consent.checked=false;reply.value='';log.replaceChildren()
  status.textContent=''
  update()
 }
 function line(title,text,ai){
  const p=document.createElement('p')
  if(ai)p.className='feedback'
  p.textContent=title+'\n'+text
  log.append(p)
 }
 work.addEventListener('input',clear)
 consent.onchange=()=>{if(consent.checked)update();else clear()}
 reset.onclick=clear
 send.onclick=async()=>{
  if(active||ended||!consent.checked)return
  const text=(messages.length?reply:work).value.trim()
  if(!text||text.length>300){
   status.textContent='1~300자로 적어 주세요.'
   return
  }
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(text)){
   status.textContent='주소, 연락처, 인증 정보는 지우고 행동만 적어 주세요.'
   return
  }
  if(!id)id=crypto.randomUUID()
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),30000)
  active=controller
  status.textContent='AI가 답변을 준비하고 있어요.'
  update()
  try{
   const response=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    body:JSON.stringify({id,consent:true,messages:[...messages,text]}),signal:controller.signal})
   const data=await response.json()
   if(active!==controller)return
   if(data.error==='limit'){
    ended=true
    status.textContent='체험 한도에 도달했어요. 아래에서 첫 질문을 복사하거나 예시로 연습하세요.'
    return
   }
   const turn=messages.length/2+1
   if(!response.ok||data.id!==id||data.turn!==turn||typeof data.text!=='string'||!data.text.trim())throw Error()
   messages.push(text,data.text)
   line('나',text,false)
   line('AI · '+turn+'/3',data.text,true)
   reply.value=''
   ended=turn===3
   status.textContent=ended?'AI의 제안을 직접 확인하고 다음 단계에서 내 역할을 정해 보세요.':''
  }catch{
   if(active!==controller)return
   ended=true
   status.textContent='AI 응답을 확인하지 못했어요. 아래 첫 질문 복사나 예시 연습을 이용해 주세요.'
  }finally{
   clearTimeout(timer)
   if(active===controller){active=null;update()}
  }
 }
 clear()
})()
