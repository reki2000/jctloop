import {renderScore} from './road-music.js'
self.onmessage=({data:{music,kit}})=>{
 const result=renderScore(music,kit)
 self.postMessage(result,[result.left.buffer,result.right.buffer])
}
