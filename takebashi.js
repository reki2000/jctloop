import {carriageway} from './cross-section.js'
import {sections} from './junction-data.js'
export {approaches} from './junction-build.js'

// The leg taken when the car passes the decision point in lane position x.
export function follow(fork,before,after,x){
 if(!fork||fork.closed||before>=fork.at||after<fork.at)return
 if(fork.only)return fork.left
 if(fork.shared)return x< -carriageway.line?fork.left:fork.right
 if(fork.shift)return x< -fork.shift?fork.left:undefined
 const {addedLane,centre}=sections[fork.section]||{}
 if(addedLane)return x< -carriageway.line?fork.left:undefined
 if(x===0)return centre==='right'?fork.right:fork.left&&fork.right?fork.left:undefined
 return x>0?fork.right:fork.left
}
