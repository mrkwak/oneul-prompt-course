// 한 화면의 대화만 메모리에 남긴다. 시트와 수첩은 여기서 접근하지 않는다.
function newConversation(mode){
 const endpoint='https://script.google.com/macros/s/AKfycbw9sR89E5aF8yWDtlcpCcl11aX8qM67C_N-yOHk4Xf8E1Ser8MxJ2cxEerrszygOkUdsA/exec'
 let recent=[],memory='',id='',day=-1,turn=0,count=0,active=null
 async function send(q,wrap=false){
  if(active)return
  const today=Math.floor((Date.now()+9*3600000)/86400000)
  if(!id||day!==today){id=crypto.randomUUID();day=today;turn=0}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000)
  active=controller
  try{
   const payload={mode,id,follow:true,consent:true,turn:turn+1,wrap,memory,messages:[...recent,q]}
   // 긴 업무도 현재 질문은 온전히 보내고 오래된 문답만 요약으로 대체한다.
   while(payload.messages.length>1&&JSON.stringify(payload).length>78000)payload.messages.splice(0,2)
   if(JSON.stringify(payload).length>78000)return {error:'특수 문자가 많아 전송할 수 없어요. 내용을 나눠 주세요.'}
   const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    body:JSON.stringify(payload),signal:controller.signal})
   const data=await res.json()
   if(active!==controller)return
   if(data.error==='busy'||data.error==='limit')return {error:data.error==='busy'?'잠시 후 다시 보내 주세요.':'공용 호출 한도에 도달했어요. 한도가 풀리면 이어서 보내세요.'}
   if(!res.ok||data.id!==id||data.turn!==turn+1||typeof data.text!=='string'||!data.text.trim()||
      typeof data.memory!=='string'||typeof data.ready!=='boolean'||
      (mode==='guide'&&(!Array.isArray(data.steps)||!Number.isInteger(data.card)||data.card<1||data.card>7)))throw Error()
   turn++;count++
   recent=[...recent,q,data.text].slice(-24)
   memory=data.memory
   return data
  }catch{
   if(active!==controller)return
   // 응답 유실 시 이미 차감됐을 수 있다. 자동 재전송 없이 다음 수동 요청부터 새 번호로 시작한다.
   id=''
   return {error:'답변을 확인하지 못했어요. 대화는 그대로입니다. 입력을 확인하고 다시 보내 주세요.'}
  }finally{
   clearTimeout(timer)
   if(active===controller)active=null
  }
 }
 return {send,get count(){return count},get busy(){return !!active},
  clear(){active?.abort();active=null;recent=[];memory='';id='';count=turn=0}}
}
