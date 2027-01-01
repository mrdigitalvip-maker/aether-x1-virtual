// Ponte segura login Kivryn -> X1 (checkpoint v32). Sem tocar producao/RLS:
// usa Auth oficial Supabase (signInWithPassword) com anon key SO no servidor.
// Envs Vercel: KIVRYN_SUPABASE_URL, KIVRYN_SUPABASE_ANON_KEY.
// Sem env: 501 honesto. Senha nunca gravada/logada; retorna so perfil/plano.
const hits=new Map();
function limited(ip){const now=Date.now();const a=(hits.get(ip)||[]).filter(t=>now-t<600000);a.push(now);hits.set(ip,a);return a.length>8}
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).json({error:'method_not_allowed'});
 const url=process.env.KIVRYN_SUPABASE_URL, anon=process.env.KIVRYN_SUPABASE_ANON_KEY;
 if(!url||!anon)return res.status(501).json({configured:false,error:'kivryn_bridge_not_configured',hint:'Falta ligar a ponte no servidor (2 variaveis). Login local e e-mail X1 funcionam normal.'});
 const origin=req.headers.origin||req.headers.referer;
 try{if(!origin||new URL(origin).host!==req.headers.host)return res.status(403).json({error:'cross_origin_not_allowed'})}catch(e){return res.status(403).json({error:'cross_origin_not_allowed'})}
 const ip=String(req.headers['x-forwarded-for']||'local').split(',')[0].trim().slice(0,64);
 if(limited(ip))return res.status(429).json({error:'too_many_attempts'});
 const {email,password}=req.body||{};
 if(!email||!password||String(password).length<4)return res.status(400).json({error:'missing_credentials'});
 try{
  const r=await fetch(url.replace(/\/$/,'')+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:anon,'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok||!data.user)return res.status(401).json({error:'invalid_credentials'});
  const meta=data.user.user_metadata||{};
  // plano: le perfil via RLS com token do proprio usuario (so leitura, sem tocar nada)
  let plan=meta.plan||null;
  try{const pr=await fetch(url.replace(/\/$/,'')+'/rest/v1/profiles?select=plan&id=eq.'+data.user.id,{headers:{apikey:anon,Authorization:'Bearer '+data.access_token}});
   if(pr.ok){const rows=await pr.json();if(rows&&rows[0]&&rows[0].plan)plan=rows[0].plan}}catch(e){}
  return res.status(200).json({ok:true,email:data.user.email,name:meta.name||meta.full_name||null,plan:plan||'free',bridge:'kivryn'});
 }catch(e){return res.status(502).json({error:'bridge_unreachable'})}
};
