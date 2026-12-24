export default async function trains(req,res){
 res.setHeader('Cache-Control','no-store');
 const fail=(code,error)=>res.status(code).json({error});
 if(req.method!=='GET')return fail(405,'GET required');
 const {from,to,date}=req.query;
 if(![from,to].every(x=>typeof x==='string'&&/^[A-Z0-9]{1,10}$/.test(x))||from===to||
 typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
 new Date(date).toISOString().slice(0,10)!==date)return fail(400,'Check your station codes and date.');
 const key=process.env.RAILRADAR_API_KEY?.trim();
 if(!key)return fail(503,'RailRadar key missing on this deployment. Timetable search is unavailable.');
 try{
 const r=await fetch('https://api.railradar.in/v1/trains/between/'+from+'/'+to+'?date='+date,{
 headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(9000),redirect:'error'});
 if([401,403].includes(r.status))return fail(502,'RailRadar rejected access. Check key activation and plan permissions.');
 if(r.status===404)return fail(404,'Station code not found.');
 if(r.status===429)return fail(429,'Search limit reached. Try later.');
 if(!r.ok)return fail(502,'Timetable provider unavailable. Check API access.');
 const result=await r.json();
 if(!result.success||!Array.isArray(result.data?.trains))throw Error();
 const trains=result.data.trains.map(({train,from:a,to:b,duration,distance})=>({
 number:train.number,name:train.name,from:a.name,to:b.name,departure:a.departure,arrival:b.arrival,
 days:Math.max(0,b.day-a.day)||0,minutes:duration,distance:Number(distance)||0
 }));
 res.setHeader('Cache-Control','public, s-maxage=600');
 return res.json({trains})
 }catch{return fail(502,'RailRadar did not return a usable timetable. Try again later.')}
}
