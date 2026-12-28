import {cam} from './stage.js'

// Chase and driver's views, or one of the demo's outside shots.
export function aim({at,point,d,x,v,hood,shot,f}){
 const back=hood?.3:cam.aspect<.85?10:7.55
 cam.position.copy(at(d-back,x*.87,hood?1.34:2.45,false,true))
 cam.lookAt(at(d+13,x*.88,hood?1.15:-.11,false,true))
 if(point){
  cam.position.copy(point(d-back,hood?1.34:2.45))
  cam.lookAt(point(d+9,hood?1.16:.12))
 }
 cam.fov=(cam.aspect<.9?68:54)+Math.min(v,95)*.14
 if(shot>=0){
  const portrait=cam.aspect<.95
  const [distance,side,y,focus,level]=[
    [6.6-f*.85,-2.15+f,1.22+f*.34,-.35,.95],
    [8-f*1.4,3.75,3.4-f*1.2,.5,1.2],
    [12+f*3,-2,7+f*2,6,.7],
    [6.5+f,-2.85,1.08,0,.87],
    [9-f*2,3,1.7+f,.3,1.2]
  ][shot]
  cam.position.copy(at(d-distance*(portrait?1.45:1),side,y))
  cam.lookAt(at(d+focus,x,level))
  cam.fov=portrait?57:45
 }
 cam.updateProjectionMatrix()
}
