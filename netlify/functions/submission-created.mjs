// Invocado exclusivamente por el evento firmado de Netlify "submission-created".
export default async (req) => {
  const {payload} = await req.json();
  if (payload?.form_name !== "diagnostico") return new Response(null,{status:204});
  if (typeof payload.id!=="string" || !payload.data || typeof payload.data!=="object") return new Response("Invalid event",{status:400});
  const secret=process.env.DIAGNOSTIC_INGEST_SECRET;
  if (!secret || secret.length<32) {
    console.error("Diagnostic synchronization not configured; submission remains in Netlify");
    return new Response("Synchronization not configured",{status:503});
  }
  const endpoint="https://tyxccydojqqcgotbuoru.supabase.co/functions/v1/diagnostic-intake";
  try{
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","x-diagnostic-secret":secret},body:JSON.stringify({id:payload.id,form:payload.form_name,data:payload.data}),signal:AbortSignal.timeout(10000)});
    if(!response.ok){console.error("Diagnostic synchronization failed",response.status);return new Response("Synchronization failed",{status:502});}
    return new Response(null,{status:204});
  }catch{console.error("Diagnostic synchronization failed");return new Response("Synchronization failed",{status:502});}
};
