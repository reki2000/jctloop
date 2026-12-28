// The cross section every carriageway is built, painted and driven from.
// Metres from the centre line of the two through lanes, mirrored for the
// left. Extra lanes widen the left side outwards by laneWidth each.
// Widths are visual estimates rather than survey values.
const laneWidth=3.5
export const carriageway={
 laneWidth,
 lane:2,          // centre of either through lane, for cars and the demo
 line:4,          // inside of the solid edge line
 lineWidth:.16,
 shoulder:3.6,    // centre of a car that has its wheels on the edge line
 limit:3.62,      // furthest a car's centre may go
 wall:4.73,       // face of the parapet at road level
 trim:4.79,       // dark strip along the parapet foot
 delineator:4.83, // reflectors on the parapet
 half:5,          // edge of the slab, posts and street lights
 lining:5.57,     // middle of a tunnel's side wall
 liningPanel:5.28,
 spacing:11.25,   // to the opposite carriageway, unless a survey differs
 // Opposite and branch carriageways are only seen across the barrier.
 far:{wall:4.8,lineWidth:.15,girder:4.55},
 // Short access roads and rotaries are built from boxes.
 access:{line:4.55,width:10.8}
}
// Left of the through lanes, n counts outwards from zero.
export const extraLine=n=>carriageway.line+n*laneWidth
export const outerLane=(extra,n=0)=>carriageway.line+extra-laneWidth*(n+.5)
