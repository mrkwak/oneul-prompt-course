// 수집 보류 중에는 이 대화상자 안에서만 응답을 구성한다. 저장소와 통신 기능은 사용하지 않는다.
function reviewAnswers(title, rows, notice, anonymous=false){
 const dialog=document.createElement('dialog')
 dialog.style.cssText='width:min(650px,94%);border:0;border-radius:18px;padding:24px;max-height:85dvh;color:#153731;background:white;overflow-wrap:anywhere'
 dialog.setAttribute('aria-labelledby','answerHeading')
 dialog.innerHTML='<h2 id="answerHeading"></h2><p></p><p style="padding:12px;background:#fff2d2">현재는 응답을 수집하지 않습니다. 내용은 이 화면에서만 확인하세요.</p><dl></dl><form method="dialog"><button class="go btn pri">작성 화면으로 돌아가기</button></form>'
 dialog.querySelector('h2').textContent=title
 dialog.querySelector('p').textContent=notice
 const list=dialog.querySelector('dl')
 for(const [question,answer] of rows){
  if(!String(answer??'').trim())continue
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.style.cssText='padding-top:12px;font-weight:700;border-top:1px solid #cbdad1'
  dd.style.cssText='white-space:pre-wrap;margin:4px 0 14px'
  dt.textContent=question
  dd.textContent=String(answer).replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[a-z]+|0\d{1,2}[- .]?\d{3,4}[- .]?\d{4}|(?:주문\s*번호|주문번호)\s*[:#-]?\s*[a-z0-9-]+/gi,'[제외]')
  list.append(dt,dd)
 }
 if(!list.childElementCount)list.textContent='아직 작성한 응답이 없어요.'
 if(!anonymous){
  const label=document.createElement('label'),feedback=document.createElement('textarea')
  label.textContent='이 화면에서 불편했던 점 · 선택'
  feedback.style.cssText='display:block;width:100%;margin:8px 0 16px;font:inherit;resize:vertical'
  feedback.rows=2
  feedback.maxLength=600
  feedback.autocomplete='off'
  feedback.placeholder='업무 자체의 문제와 구분해서 적어 주세요. 창을 닫으면 지워집니다.'
  label.append(feedback)
  list.after(label)
 }
 dialog.onclose=()=>dialog.remove()
 document.body.append(dialog)
 dialog.showModal()
}
