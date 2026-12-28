// Full-screen switch for a button. Phones that only allow videos to fill the
// screen have no such call, so the button stays hidden there.
const page=document.documentElement
const enter=page.requestFullscreen||page.webkitRequestFullscreen
const leave=document.exitFullscreen||document.webkitExitFullscreen
export const filled=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
const icon=out=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+
 (out?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')+'"/></svg>'

export function toggleFullscreen(){
 if(!enter)return
 // A refused request leaves the page as it was.
 const asked=filled()?leave.call(document):enter.call(page,{navigationUI:'hide'})
 asked?.catch?.(()=>{})
}
export function fullscreenButton(button){
 const show=()=>{button.innerHTML=icon(filled())}
 button.hidden=!enter
 button.onclick=()=>{toggleFullscreen();button.blur()}
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,show)
 show()
}
