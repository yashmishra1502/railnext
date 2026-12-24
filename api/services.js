export default async function services(req,res){
 res.setHeader('Cache-Control','no-store')
 const fail=(status,error)=>res.status(status).json({error})
 if(req.method!=='GET')return fail(405,'GET required')
 const {op,n,q,from,to,date,cls}=req.query
 const valid=(x,r)=>typeof x==='string'&&r.test(x)
 const station=x=>valid(x,/^[A-Z0-9]{1,10}$/)
 const key=process.env.RAILRADAR_API_KEY?.trim()
 if(op==='config')return res.json({data:{configured:Boolean(key)}})
 let path
 if(op==='board'&&station(from))path='stations/'+from+'/live?hours=4'
 if(op==='exceptions'&&['cancelled','diverted','rescheduled'].includes(q))path='trains/exceptions?type='+q
 if(op==='directory')path='lookup/stations'
 if(op==='stations'&&valid(q,/^[a-zA-Z0-9 .-]{2,50}$/))path='lookup/search/stations?'+new URLSearchParams({q,limit:10})
 else if(valid(n,/^\d{4,6}$/)){
 const base='trains/'+n
 if(op==='schedule')path=base+'?haltsOnly=true'
 if(op==='live'||op==='delay')path=base+'/'+op
 if(op==='coaches'&&station(from))path=base+'/coaches/'+from
 if(['fare','seats'].includes(op)&&station(from)&&station(to)&&from!==to&&valid(date,/^\d{4}-\d{2}-\d{2}$/)&&valid(cls,/^(1A|2A|3A|3E|SL|CC|EC|2S|EA)$/))
 path=base+'/'+op+'?'+new URLSearchParams({source:from,destination:to,journeyDate:date,classCode:cls,quotaCode:'GN'})
 }
 if(!path)return fail(400,'Check the train number, station codes and date.')
 if(!key)return fail(503,'RailRadar is not configured on this deployment.')
 try{
 const r=await fetch('https://api.railradar.in/v1/'+path,{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(9000)})
 if(!r.ok)return fail(r.status===429?429:502,({401:'API key rejected.',403:'Plan or key does not allow this lookup.',404:'No matching railway record.',429:'Request limit reached. Try later.'})[r.status]||'No result for these details.')
 const x=await r.json()
 if(!x.success||x.data==null)return fail(502,'No railway data returned.')
 if(!['live','seats','fare','board','exceptions'].includes(op))res.setHeader('Cache-Control','public, s-maxage=900')
 return res.json({data:x.data})
 }catch{return fail(502,'RailRadar unavailable. Try again later.')}
}
