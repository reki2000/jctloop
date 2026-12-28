// A chat-style log beside the map. New lines enter at the bottom and push the
// older ones up until they fade out level with the top of the map.
const rise=420
export function createLog(root){
 const list=document.createElement('div')
 root.append(list)
 let live=null
 // Start from where the list is now, so quick successions stay smooth.
 function shift(change){
  const from=new DOMMatrix(getComputedStyle(list).transform).m42,before=list.offsetHeight
  change()
  const grown=list.offsetHeight-before
  while(list.children.length>14)list.firstChild.remove()
  if(!grown&&!from)return
  for(const a of list.getAnimations())a.cancel()
  list.animate([{transform:`translateY(${from+grown}px)`},{transform:'none'}],{duration:rise,easing:'cubic-bezier(.2,.7,.3,1)'})
 }
 function say(text){
  const line=document.createElement('p')
  line.textContent=text
  shift(()=>list.append(line))
  return line
 }
 return {
  say,
  // One guidance line counts down in place. A new subject starts a new line.
  guide(text){
   const subject=text.replace(/[\d.,]+\s*k?m\b/g,'')
   if(live?.subject!==subject)live={subject,line:say(text)}
   else if(live.line.textContent!==text)shift(()=>{live.line.textContent=text})
  },
  clear(){
   for(const a of list.getAnimations())a.cancel()
   list.replaceChildren();live=null
  }
 }
}
