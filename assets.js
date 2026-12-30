// The downloadable page contains all runtime resources, including music.
export function asset(name){
 return globalThis.jctFiles?.[name]??'./'+name
}
