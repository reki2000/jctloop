import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap} from './road-map.js'
import {records,takebashiRecords,kandaRecords} from './junction-data.js'
import {checkJunctions} from './junction-check.js'
const raw=JSON.parse(readFileSync('public/network.json')),roads=buildRoadMap(raw)
const tables=[records,takebashiRecords,...Object.values(kandaRecords).map(kanda=>({kanda}))]
for(const network of [raw,roads])for(const table of tables)assert.deepEqual(checkJunctions(network,table),[])

// Each kind of mistake is reported with the record it belongs to.
const {taniIn,hamaIn,itaOut,shibaUp}=records
for(const [change,expected] of [
 [{...taniIn,from:{...taniIn.from,sample:200}},/lies \d+ m from 谷町JCT/],
 [{...taniIn,from:{...taniIn.from,road:'C9'}},/unknown road C9/],
 [{...taniIn,name:'谷町'},/not on road C1/],
 [{...taniIn,colour:1},/unknown field colour/],
 [{...taniIn,signs:[['C1','芝公園']]},/signs need two rows/],
 [{...taniIn,right:{...taniIn.right,turn:[[-1028,1400,18]]}},/samples .* m apart/],
 [{...hamaIn,right:{start:hamaIn.right.start}},/turn or blend/],
 [{...shibaUp,ja:undefined},/forced merge needs/],
 [{...itaOut,shared:true,section:'taniIn'},/two lanes on both legs/]
])assert.match(checkJunctions(roads,{taniIn:change}).join('\n'),expected)
console.log(Object.keys(records).length+Object.keys(takebashiRecords).length+1,'junction records agree with the network')
