// Only one unpublished window is retained. A late frame completes the same
// generator instead of skipping a junction or repeating completed work.
export function stream(create,dispose,now=()=>performance.now()){
 let job
 function cancel(){
  if(!job)return
  job.steps.return()
  dispose(job.track)
  job=null
 }
 function request(key,origin,make){
  if(job&&key===job.key&&origin===job.origin)return
  cancel()
  job={key,origin,...create(...make())}
 }
 function advance(budget){
  if(!job||job.ready)return
  const end=now()+budget
  do{
   const step=job.steps.next()
   if(step.done){job.ready=step.value;return}
  }while(now()<end)
 }
 function takeReady(){
  if(!job?.ready)return null
  const result=job.ready
  job=null
  return result
 }
 function take(){
  advance(Infinity)
  return takeReady()
 }
 return {request,cancel,advance,take,takeReady,ready:()=>!!job?.ready}
}

// A 4800 m window normally rolls after 3600 m. Move its boundary away
// from junctions without exhausting the overlap or changing the sampling grid.
export function rollover(origin,events){
 const target=origin+3600
 const clear=m=>events.every(([at,name])=>!name?.includes('JCT')||Math.abs(m-at)>=400)
 for(const delta of [0,450,-450,750,-900]){
  if(clear(target+delta))return target+delta
 }
 return target
}
