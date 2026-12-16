// 사용자가 고른 한 줄만 새 탭으로 전달한다. 주소에는 임시 연결 번호만 남긴다.
function passLine(path,kind,text,status){
 if(!text||!window.BroadcastChannel){status.textContent='내용을 한 줄 적어 주세요. 새 탭 연결이 안 되면 직접 복사해 주세요.';return}
 const ref=kind+'-'+crypto.randomUUID(),channel=new BroadcastChannel(ref)
 status.textContent='새 탭을 열고 있어요.'
 const timer=setTimeout(()=>{channel.close();status.textContent='새 탭에서 직접 입력해 주세요.'},20000)
 channel.onmessage=({data})=>{
  if(data==='ready')channel.postMessage(text)
  if(data==='done'){clearTimeout(timer);channel.close();status.textContent='새 탭에 한 줄을 옮겼어요.'}
 }
 window.open(path+'#'+ref,'_blank','noopener')
}
function takeLine(kind,accept){
 const ref=location.hash.slice(1)
 if(!ref.startsWith(kind+'-')||!/^[a-f0-9-]{36}$/.test(ref.slice(kind.length+1))||!window.BroadcastChannel)return
 const channel=new BroadcastChannel(ref)
 channel.onmessage=({data})=>{
  if(typeof data==='string'&&data.trim()&&data.length<=300){accept(data);channel.postMessage('done')}
  channel.close()
 }
 channel.postMessage('ready')
 setTimeout(()=>channel.close(),20000)
 history.replaceState(null,'',location.pathname+(kind.startsWith('tip-')?'#'+kind:''))
}
