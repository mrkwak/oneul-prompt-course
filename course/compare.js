(()=>{
 const box=document.getElementById('compareDialog'),agree=box.querySelector('input'),run=box.querySelector('#runCompare')
 const inputs=[...box.querySelectorAll('textarea')],results=box.querySelectorAll('span'),status=box.querySelector('[role=status]')
 let source='',busy=false
 function refresh(){
  const remaining=inputs.filter((_,i)=>!results[i].textContent).length
  inputs.forEach(x=>x.disabled=busy)
  agree.disabled=busy
  run.disabled=busy||!agree.checked||!remaining
  run.textContent=busy?'답변을 기다리는 중…':remaining===2?'두 답변 받기 · AI 2회':remaining?'빠진 답변 받기 · AI 1회':'비교 완료'
 }
 window.openComparison=(a,b)=>{
  const key=JSON.stringify([a,b])
  if(source!==key&&!busy){
   source=key;agree.checked=false;status.textContent=''
   inputs.forEach((x,i)=>{x.value=[a,b][i];results[i].textContent=''})
  }
  refresh();box.showModal()
 }
 inputs.forEach((x,i)=>x.oninput=()=>{results[i].textContent='';status.textContent='';refresh()})
 agree.onchange=refresh
 run.onclick=async()=>{
  if(busy||!agree.checked)return
  const questions=inputs.map(x=>x.value.trim())
  if(questions.some(q=>!q||q.length>16000||/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|\bsk-[a-z0-9_-]{12,})/i.test(q))){
   status.textContent='두 질문을 모두 입력하고 주소·연락처·키를 빼 주세요. 질문당 최대 16,000자입니다.';return
  }
  busy=true;refresh();status.textContent=''
  await Promise.all(questions.map(async(q,i)=>{
   if(results[i].textContent)return
   const answer=await newConversation('practice').send(q)
   if(answer.error)status.textContent=answer.error
   else results[i].textContent=answer.text
  }))
  busy=false;refresh()
  if(!status.textContent)status.textContent='어느 쪽이 바로 쓸 만했나요? 창을 닫고 선택해 보세요.'
 }
})()
