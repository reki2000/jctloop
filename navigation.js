export function demoLimit(plan,d,v,dt,wet){
 const from=Math.floor(d/plan.step),to=Math.ceil((d+v*(dt+.18))/plan.step)
 let limit=Infinity
 for(let i=from;i<=to;i++)limit=Math.min(limit,plan.speed[Math.min(plan.speed.length-1,i)])
 return plan.fast?limit:limit*(1-wet*.18)
}
export const accelerate=(plan,v,limit,fast,dt)=>v+Math.min((fast?16:9)*dt,Math.max(-(plan.brake+3)*dt,limit-v))
// Three showers per ten minutes, with dry gaps between them.
const showers=[[105,131],[282,316],[513,537]]
export function rainTarget(weather,run){
 if(weather!==0)return weather===1?0:1
 const t=run%600
 for(const [a,b] of showers)if(t>a&&t<b)return Math.min(1,(t-a)/6,(b-t)/7)
 return 0
}

// Predict on the simulation clock, including the same acceleration and weather
// transitions as the actual demo. Pausing the simulation also freezes the ETA.
export function arrivals(events,plan,d,v,run,wet,weather,fast){
 let t=0
 const parkingSpeed=plan.parking?.predict(d)
 return events.map(([goal])=>{
  while(d<goal&&t<86400){
   const dt=.05
   v=accelerate(plan,v,demoLimit(plan,d,v,dt,wet),fast,dt)
   if(parkingSpeed)v=parkingSpeed(d,v,dt)
   d+=v*dt;t+=.05
   wet+=(rainTarget(weather,run+t)-wet)*.05*1.25
  }
  return t-(d-goal)/Math.max(.1,v)
 })
}
export function itinerary(ev,extra,L,reverse,west){
 const rest=extra.filter(r=>!r[3]||r[3]===(reverse?-1:1)).map(([s,j,e])=>[reverse?L-s:s,j,e,'rest'])
 const data=ev.filter(a=>!rest.some(b=>Math.abs(a[0]-b[0])<400&&/[SP]A/.test(a[1])))
 return [...data,...rest].filter(a=>a[0]>0&&a[0]<L-20).sort((a,b)=>a[0]-b[0]).concat([[L,...west?reverse?['東京IC','Tokyo IC']:['博多駅','Hakata']:['ゴール','Finish'],'goal']])
}
function duration(t){
 const s=Math.max(1,Math.ceil(t)),two=x=>String(x).padStart(2,'0')
 return (s>=3600?Math.floor(s/3600)+':':'')+two(Math.floor(s/60)%60)+':'+two(s%60)
}
// A point at a transfer belongs to the incoming leg. The navigator also
// includes the first few points of the following lap.
export function nextPoint(guidance,d,length,tour,loop){
 const position=tour?tour.distance(d):d
 const row=(tour?.ahead??guidance).find(e=>e[0]>position)
 if(!row)return null
 if(!tour){
  const wrap=loop&&row[0]>=length
  return {row,station:wrap?0:Math.min(length,row[0]),wrap}
 }
 const wrap=row[0]>=tour.length
 const distance=row[0]%tour.length
 const index=tour.legs.findLastIndex(l=>l.base<=distance)
 const leg=tour.legs[index]
 return {row,index,station:leg.start+(distance-leg.base),wrap}
}

export function navigatorPanel(panel,onNextPoint){
 let key='',last=-1,rows=[],times=[],oldPlan
 return (all,plan,d,v,run,wet,weather,fast,en,auto)=>{
  const coming=all.filter(e=>e[0]>d).slice(0,4)
  const id=[coming[0]?.[0],weather,fast,en,auto].join()
  if(key!==id||plan!==oldPlan){
   oldPlan=plan;key=id;last=-1
   panel.replaceChildren()
   const top=document.createElement('div');top.className='navHeading'
   top.textContent=en?'UP NEXT':'この先'
   const sub=document.createElement('span')
   sub.textContent=en?'DIST.　 DEMO ETA':'距離　 デモ所要'
   const btn=document.createElement('button')
   btn.id='nextPoint';btn.title=en?'Go to next waypoint':'次の地点へ進む'
   btn.setAttribute('aria-label',btn.title)
   btn.innerHTML='<svg viewBox="0 0 20 16"><path d="M2 1v14l11-7zM14 1h3v14h-3z"/></svg>'
   btn.onclick=onNextPoint
   top.append(btn,sub);panel.append(top)
   rows=coming.map(e=>{
    const row=document.createElement('div')
    row.className='upcoming'
    const title=document.createElement('strong')
    title.textContent=e[1+en];row.title=title.textContent
    if(e[3]==='rest'||/[SP]A/.test(e[1]))row.classList.add('rest')
    const range=document.createElement('span'),time=document.createElement('span')
    row.append(title,range,time);panel.append(row)
    return {range,time}
   })
  }
  panel.hidden=!coming.length
  if(last<0||run-last>=.5||last>run){
   last=run
   times=arrivals(coming,plan,d,v,run,wet,weather,fast)
  }
  rows.forEach(({range,time},i)=>{
   const diff=coming[i][0]-d
   const distance=diff>=1000?(diff/1000).toFixed(1)+' km':Math.ceil(diff/10)*10+' m'
   const eta=duration(times[i]-(run-last))
   if(range.textContent!==distance)range.textContent=distance
   if(time.textContent!==eta)time.textContent=eta
  })
 }
}
