// 대화는 화면 메모리에만 둔다. 응답 조사와 별도 배포한다.
(()=>{
 const chat=newConversation()
 const get=id=>document.getElementById(id)
 const panel=get('coach'),work=get('myWork')
 const send=get('coachSend'),reset=get('coachReset'),reply=get('myReply')
 const log=get('coachLog'),status=get('coachStatus')
 const wrap=get('coachWrap')
 panel.hidden=false
 function update(){
  send.disabled=chat.busy
  work.disabled=chat.busy
  if(chat.count)get('reflection').hidden=false
  get('lessonInput').hidden=get('stuck').hidden=!!chat.count
  send.textContent=chat.busy?'답변을 기다리는 중…':chat.count?'답변 보내기':'동의하고 보내기 ↑'
  reset.hidden=!chat.busy&&!chat.count
  reply.disabled=chat.busy
  wrap.hidden=get('coachReply').hidden=!chat.count
  wrap.disabled=send.disabled
 }
 function clear(){
  chat.clear();get('firstLesson').classList.remove('completed')
  reply.value='';log.replaceChildren()
  status.textContent=''
  update()
 }
 function line(title,text,ai){
  const p=document.createElement('p')
  p.className=ai?'feedback':'userLine'
  p.textContent=title+'\n'+text
  log.append(p)
 }
 work.addEventListener('input',clear)
 reply.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&chat.count){e.preventDefault();ask(false)}}
 reset.onclick=()=>{if(confirm('대화를 지우고 다시 시작할까요?')){clear();work.focus()}}
 send.onclick=()=>ask(false)
 wrap.onclick=()=>ask(true)
 async function ask(summarize){
  if(chat.busy)return
  const text=(chat.count?reply:work).value.trim()||(summarize?'여기까지 정리해 주세요.':'')
  if(!text||text.length>300){
   status.textContent='1~300자로 적어 주세요.'
   return
  }
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(text)){
   status.textContent='주소, 연락처, 인증 정보는 지우고 행동만 적어 주세요.'
   return
  }
  get('otherWays').open=false
  status.textContent='AI가 답변을 준비하고 있어요.'
  const request=chat.send(text,summarize)
  update()
  const data=await request
  if(!data)return
  if(data.error)status.textContent=data.error
  else{
   get('firstLesson').classList.toggle('completed',data.ready)
   line('나',text,false)
   line('AI',data.text,true)
   reply.value=''
   status.textContent=data.ready?'아래에서 내 역할을 정해 보세요.':''
   log.scrollTop=log.scrollHeight
  }
  update()
  reply.focus({preventScroll:true})
 }
 clear()
})()
