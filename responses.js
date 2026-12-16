const responseEndpoint='https://script.google.com/macros/s/AKfycbwbsJKvdmDI2oqGfmELWUygOhYeRJhEMh90fkeo5akFHHbPnagZifFsfNyWdKV7boRTZw/exec'
// 제출할 때에만 이 대화상자의 검토 항목을 보낸다.
const responseIds=new Map()
function maskAnswer(value){
 return String(value??'').trim().replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[a-z]+|(?:[\w-]+\.)+[a-z]{2,}(?:\/\S*)?|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|주문\s*번호\s*[:#-]?\s*[a-z0-9-]+/gi,'[제외]')
}
function workRef(){
 return Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>String.fromCharCode(65+v%26)).join('')
}
function validTimes(x){
 if([x.minutes,x.after].some(v=>v!==''&&v!=null&&(!Number.isFinite(+v)||+v<0||+v>100000))){
  alert('시간은 0~100000분 사이로 적어 주세요.');return false
 }
 return true
}
function effectFields(x,target){
 const time=(key,label)=>'<label for="'+key+'">'+label+' (분) · 선택</label><input type="number" min="0" step="any" id="'+key+'" value="'+esc(x[key]||'')+'" oninput="'+target+'.'+key+'=this.value">'
 const area=(key,label)=>'<label for="'+key+'">'+label+' · 선택</label><textarea id="'+key+'" rows="2" maxlength="500" oninput="'+target+'.'+key+'=this.value">'+esc(x[key]||'')+'</textarea>'
 return '<h2>무엇이 달라졌나요?</h2><p>같은 분량의 업무로 비교하세요. 검토와 수정 시간도 포함해 주세요.</p>'+
 time('minutes','적용 전')+time('after','적용 후')+area('savedWork','줄어든 작업')+area('problem','남은 문제')+
 '<label for="again">다시 사용할까요?</label><select id="again" onchange="'+target+'.again=this.value">'+['','예','조건을 바꿔서','아니요','아직 모름'].map(v=>'<option value="'+v+'" '+(x.again===v?'selected':'')+'>'+(v||'선택 안 함')+'</option>').join('')+'</select>'
}
function workResult(x,stage){
 const before=x.minutes||'',after=x.after||''
 const delta=before&&after?Math.round((before-after)*100)/100:''
 return [stage+' · 업무번호 '+(x.ref||'미연결'),'적용 전(분) '+(before||'미기록'),'적용 후(분) '+(after||'미기록'),
 delta!==''?'절약(분) '+delta:'절약(분) 미계산',x.workName&&'대상 업무 '+x.workName,
 x.savedWork&&'줄어든 작업 '+x.savedWork,x.problem&&'남은 문제 '+x.problem,x.again&&'재사용 '+x.again,
 x.result&&'결과 '+x.result].filter(Boolean).join('\n')
}
function reviewAnswers(title,rows,notice,page,steps=[],onSent){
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
  if(anonymous){back.textContent=values[0]?'두 번째 선택으로 돌아가기':'첫 번째 선택으로 돌아가기';dialog.addEventListener('close',()=>show(values[0]?3:0),{once:true})}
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
   status.textContent='제출을 확인했습니다. '+({mindset:'이제 업무 흐름도에서 한 가지 일을 골라 보세요.',course:'학습 기록의 질문을 내 수첩에 남겨 보세요.',practice:'질문을 보관하려면 수첩에도 따로 저장하세요.',executive:'회의에서 확인할 근거와 다음 행동을 정해 보세요.'}[page]||'다른 업무는 각각 따로 제출해 주세요. 기록은 내려받아 보관할 수 있어요.')
   send.hidden=true
   if(onSent)onSent()
  }catch{status.textContent='저장 여부를 확인하지 못했어요. 이 창에서 내용을 바꾸지 말고 잠시 후 다시 제출해 주세요.'}
  finally{clearTimeout(timer);controls.forEach(x=>x.disabled=send.hidden&&x!==back)}
 }
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog)
 dialog.showModal()
}
