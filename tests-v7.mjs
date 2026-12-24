import assert from 'node:assert/strict'
import pnr from './api/pnr.js'
import services from './api/services.js'
const call=async(h,req,status)=>{
 const res={code:200,status(n){this.code=n;return this},json(v){this.result=v},setHeader(){}}
 await h(req,res)
 assert.equal(res.code,status)
 return res.result
}
const post={method:'POST',headers:{'content-type':'application/json'},body:{pnr:'0000000000',consent:true}}
delete process.env.RAILRADAR_API_KEY
await call(pnr,post,503)
await call(pnr,{method:'GET'},405)
await call(pnr,{...post,body:{...post.body,consent:false}},400)
await call(pnr,{...post,body:{...post.body,pnr:'bad'}},400)
const req=query=>({method:'GET',query})
assert.equal((await call(services,req({op:'config'}),200)).data.configured,false)
process.env.RAILRADAR_API_KEY='fixture'
global.fetch=async()=>({ok:true,json:async()=>({success:true,data:{passengers:[{currentStatus:'CNF',berthNumber:8}],pnrNumber:'0000000000'}})})
const safe=await call(pnr,post,200)
assert.deepEqual(safe.statuses,['CNF'])
assert(!JSON.stringify(safe).includes('0000000000'))
assert(!JSON.stringify(safe).includes('berth'))
for(let q of [{op:'directory'},{op:'board',from:'GKP'},{op:'exceptions',q:'cancelled'},{op:'exceptions',q:'rescheduled'},{op:'exceptions',q:'diverted'}])await call(services,req(q),200)
await call(services,req({op:'board',from:'a/b'}),400)
console.log('V7 service fixture tests passed')
