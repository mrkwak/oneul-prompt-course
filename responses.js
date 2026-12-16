const responseEndpoint='https://script.google.com/macros/s/AKfycbwbsJKvdmDI2oqGfmELWUygOhYeRJhEMh90fkeo5akFHHbPnagZifFsfNyWdKV7boRTZw/exec'
// 제출할 때에만 이 대화상자의 검토 항목을 보낸다.
const responseIds=new Map()
function maskAnswer(value){
 return String(value??'').trim().replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[a-z]+|(?:[\w-]+\.)+[a-z]{2,}(?:\/\S*)?|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|주문\s*번호\s*[:#-]?\s*[a-z0-9-]+/gi,'[제외]')
}
function reviewAnswers(title,rows,notice,page,steps=[]){
 const anonymous=page==='mindset'
 const dialog=document.createElement('dialog')
 dialog.style.cssText='box-sizing:border-box;width:min(650px,94%);border:0;border-radius:18px;padding:22px;max-height:85dvh;color:#153731;background:white;overflow-wrap:anywhere'
 dialog.setAttribute('aria-labelledby','answerHeading')
 dialog.innerHTML=`<h2 id="answerHeading"></h2><p></p>
 <p style="padding:12px;background:#fff2d2">제출은 선택입니다. 업무와 교육 개선을 위해 아래 내용을 Google 스프레드시트에 1년간 보관합니다. 소유자만 열람하며 매일 만료된 행을 삭제합니다. Google 버전 기록에는 남을 수 있습니다.</p>
 <dl></dl>
 ${anonymous?'':`<p>답변에 고객 정보나 내부 자료가 있으면 돌아가서 지워 주세요. 부서와 이름은 본인 정보만 적어 주세요.</p>
 <label>부서<input id="answerDept" maxlength="60" autocomplete="off"></label>
 <label>이름<input id="answerName" maxlength="40" autocomplete="off"></label>
 <label>이 화면에서 불편했던 점 · 선택<textarea id="answerFeedback" rows="2" maxlength="600" autocomplete="off" placeholder="업무 자체의 문제와 구분해서 적어 주세요."></textarea></label>`}
 <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:20px;height:20px;flex:none" id="answerConsent">위 항목의 수집과 1년 보관에 동의합니다.</label>
 <p role="status"></p><button class="go btn pri" type="button">제출하기</button>
 <button type="button" class="btn soft">작성 화면으로 돌아가기</button>`
 const get=s=>dialog.querySelector(s)
 get('h2').textContent=title
 get('p').textContent=notice
 for(const input of dialog.querySelectorAll('input:not([type=checkbox]),textarea')){
  input.style.cssText='display:block;box-sizing:border-box;width:100%;padding:10px;margin:6px 0 14px;font:inherit;border:1px solid #789990;border-radius:8px;background:white;color:#153731'
  input.onchange=()=>{input.value=maskAnswer(input.value)}
 }
 const list=get('dl')
 for(const [question,answer] of rows){
  if(!maskAnswer(answer))continue
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.style.cssText='padding-top:12px;font-weight:700;border-top:1px solid #cbdad1'
  dd.style.cssText='white-space:pre-wrap;margin:4px 0 14px'
  dt.textContent=maskAnswer(question)
  dd.textContent=maskAnswer(answer)
  list.append(dt,dd)
 }
 const values=rows.map(r=>maskAnswer(r[1]))
 const answers=page==='try-ai'?[...values.slice(0,5),...values.slice(-6)]:values
 const [send,back]=dialog.querySelectorAll('button'),status=get('[role=status]')
 if(!values.some(Boolean)||(anonymous&&values.some(x=>!x))||(page==='practice'&&!values[1])){
  status.textContent=anonymous?'두 항목을 모두 선택한 후 제출할 수 있어요.':page==='practice'?'써 본 결과를 먼저 작성해 주세요.':'먼저 답변을 작성해 주세요.'
  send.disabled=true
 }
 back.onclick=()=>dialog.close()
 dialog.oncancel=e=>{if(back.disabled)e.preventDefault()}
 send.onclick=async()=>{
  if(send.disabled)return
  const payload={page,answers,consent:get('#answerConsent').checked}
  if(!anonymous){
   payload.dept=maskAnswer(get('#answerDept').value)
   payload.name=maskAnswer(get('#answerName').value)
   payload.feedback=maskAnswer(get('#answerFeedback').value)
   if(!payload.dept||!payload.name){status.textContent='부서와 이름을 입력해 주세요.';return}
  }
  if(!payload.consent){status.textContent='제출하려면 수집과 보관에 동의해 주세요.';return}
  if(page==='try-ai')payload.steps=steps.map(s=>s.map(maskAnswer))
  const controls=dialog.querySelectorAll('input,textarea,button')
  controls.forEach(x=>x.disabled=true)
  status.textContent='제출 중입니다…'
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000)
  try{
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)))
   const key=Array.from(new Uint8Array(digest)).join('.')
   if(!responseIds.has(key))responseIds.set(key,crypto.randomUUID())
   payload.id=responseIds.get(key)
   const response=await fetch(responseEndpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),signal:controller.signal})
   const result=await response.json()
   if(!response.ok||!result.ok||result.id!==payload.id){
    if(result.invalid){status.textContent='입력값을 확인해 주세요. 각 답변은 4,000자, 업무 단계는 150개까지 가능합니다.';return}
    throw Error()
   }
   status.textContent='제출을 확인했습니다.'
   send.hidden=true
  }catch{status.textContent='저장 여부를 확인하지 못했어요. 이 창에서 내용을 바꾸지 말고 잠시 후 다시 제출해 주세요.'}
  finally{clearTimeout(timer);controls.forEach(x=>x.disabled=send.hidden&&x!==back)}
 }
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog)
 dialog.showModal()
}
