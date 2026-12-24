export default async function pnr(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const fail=(status,error)=>res.status(status).json({error})
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return fail(405,'JSON POST required.')
 const code=req.body?.pnr
 if(typeof code!=='string'||!/^\d{10}$/.test(code)||req.body?.consent!==true)return fail(400,'Enter your ten-digit PNR and confirm sharing.')
 const key=process.env.RAILRADAR_API_KEY?.trim()
 if(!key)return fail(503,'RailRadar is not configured. Use Indian Railways enquiry.')
 try{
 const reply=await fetch('https://api.railradar.in/v1/pnr/'+code,{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(9000)})
 if(!reply.ok)return fail(502,'PNR lookup unavailable. Check the official enquiry page.')
 const {success,data}=await reply.json()
 if(!success||!Array.isArray(data?.passengers))return fail(502,'No passenger status received.')
 return res.json({train:data.train?.name,date:data.journey?.date,chart:data.charting?.status,statuses:data.passengers.map(p=>p.currentStatus)})
 }catch{return fail(502,'Provider unavailable.')}
}
