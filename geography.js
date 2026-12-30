// Geographic positions use GeoJSON order [longitude, latitude, metres].
// Hubeny displacement on GRS80, with south positive in the renderer.
const rad=Math.PI/180,e2=.0066943800229
function scales(lat){
 const w=Math.sqrt(1-e2*Math.sin(lat*rad)**2)
 return [6378137*rad*Math.cos(lat*rad)/w,6378137*rad*(1-e2)/(w*w*w)]
}
export function hubeny([lon,lat],[x,y]){
 const [east,north]=scales((lat+y)/2)
 return [(x-lon)*east,(lat-y)*north]
}
// Keep the Tokyo grid registered to existing buildings, waterways and ramps.
// From the Komaki meridian use the local ellipsoid scale to the west.
const seam=139.75-257100/90500
export function projectMetres([lon,lat]){
 const z=(35.68-lat)*111000
 const x=lon>=seam?(lon-139.75)*90500:-257100+hubeny([seam,lat],[lon,lat])[0]
 return [x,z]
}
export function project([lon,lat,h]){
 const [x,z]=projectMetres([lon,lat])
 return [Math.round(x),Math.round(z),h]
}
export function geographic(x,z,west=false){
 if(west)return [139.626402+x/91300,35.627268-z/111000]
 const lat=35.68-z/111000
 return [x>=-257100?139.75+x/90500:seam+(x+257100)/scales(lat)[0],lat]
}
