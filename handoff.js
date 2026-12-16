// Send only the topic selected by the learner.
function passLine(path,kind,text,status){
 if(!text.trim()){status.textContent='업무 이름을 적어 주세요.';return}
 window.studyGo(path+'#'+kind,{topic:text.slice(0,300)})
}
