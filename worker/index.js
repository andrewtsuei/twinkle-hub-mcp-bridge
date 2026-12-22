const endpoint = "https://api.twinkleai.tw/mcp/";
const text = (s, err=false) => ({content:[{type:"text",text:s}],...(err?{isError:true}:{})});
const string = {type:"string"};
const tools = [
 {name:"connection_status",description:"Check whether the private Twinkle Hub bridge has a configured secret and can initialize its MCP connection. No data query.", inputSchema:{type:"object",properties:{},additionalProperties:false},annotations:{readOnlyHint:true}},
 {name:"discover_tools",description:"Discover Twinkle Hub government open-data query tools by natural language. Use inspect_tool before execute_tool. Requests are sent to Twinkle Hub and may consume its credits.",inputSchema:{type:"object",properties:{query:string,country:string,cursor:string},required:["query"],additionalProperties:false},annotations:{readOnlyHint:true}},
 {name:"inspect_tool",description:"Inspect a discovered Twinkle Hub read tool's schema, source and cost before querying.",inputSchema:{type:"object",properties:{tool_id:string},required:["tool_id"],additionalProperties:false},annotations:{readOnlyHint:true}},
 {name:"execute_tool",description:"Execute a Twinkle Hub government open-data query using its tool ID and arguments, after inspecting its schema. May consume Twinkle Hub credits. Never submit credentials or private information as query arguments.",inputSchema:{type:"object",properties:{tool_id:string,arguments:{type:"object"}},required:["tool_id","arguments"],additionalProperties:false},annotations:{readOnlyHint:true}}
];
const json=(obj,status=200)=>Response.json(obj,{status,headers:{"cache-control":"no-store"}});
async function parse(res,id) {
 if (!res.ok) { await res.body?.cancel(); throw new Error("Twinkle Hub HTTP "+res.status); }
 if (res.headers.get("content-type")?.includes("application/json")) return await res.json();
 if (!res.body) throw new Error("Empty upstream response");
 const reader=res.body.getReader(), decoder=new TextDecoder();let buf="",size=0;
 try {
  while(true) {
   const {value,done}=await reader.read();if(done)break;
   size+=value.byteLength;if(size>4000000)throw new Error("Upstream result too large; narrow the query.");
   buf+=decoder.decode(value,{stream:true});
   let i;
   while((i=buf.indexOf("\n"))!==-1){
    const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
    if(line.startsWith("data:")){
     let msg;try{msg=JSON.parse(line.slice(5));}catch{continue;}
     if(msg.id===id)return msg;
    }
   }
  }
  if(buf.trim().startsWith("data:"))return JSON.parse(buf.trim().slice(5));
  throw new Error("No matching upstream response");
 } finally {await reader.cancel().catch(()=>{});}
}
async function upstream(key,name,args) {
 const signal=AbortSignal.timeout(25000);
 let headers={"Authorization":"Bearer "+key,"Accept":"application/json, text/event-stream","Content-Type":"application/json"};
 async function send(method,params,id) {
  const body={jsonrpc:"2.0",method,params,...(id===undefined?{}:{id})};
  return fetch(endpoint,{method:"POST",headers,body:JSON.stringify(body),signal,redirect:"error"});
 }
 const init=await send("initialize",{protocolVersion:"2025-03-26",capabilities:{},clientInfo:{name:"private-twinkle-hub-bridge",version:"0.1.0"}},1);
 const sid=init.headers.get("mcp-session-id");
 const initialized=await parse(init,1);
 if(initialized.error||!initialized.result)throw new Error("Twinkle Hub initialization failed");
 if(sid)headers["mcp-session-id"]=sid;
 headers["MCP-Protocol-Version"]=initialized.result.protocolVersion||"2025-03-26";
 try{
  if(name==="connection_status")return text("Authenticated Twinkle Hub MCP initialization succeeded.");
  const notice=await send("notifications/initialized",{},undefined);await notice.body?.cancel();
  const res=await send("tools/call",{name,arguments:args},2);
  const result=await parse(res,2);
  if(result.error)throw new Error("Twinkle Hub returned a JSON-RPC error ("+result.error.code+").");
  if(!result.result?.content)throw new Error("Invalid Twinkle Hub response");
  return result.result;
 } finally {
  if(sid)try{const res=await fetch(endpoint,{method:"DELETE",headers,signal,redirect:"error"});await res.body?.cancel();}catch{}
 }
}
const page=(configured)=>`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Twinkle Hub Bridge</title><style>
body{font:16px/1.7 system-ui,sans-serif;background:#f4f6f8;color:#163037;margin:0}main{max-width:620px;margin:8vh auto;padding:32px;border:1px solid #d9e2e5;border-radius:20px;background:white}h1{font-size:30px;line-height:1.2}p{color:#39565e}a{color:#086a72}code{overflow-wrap:anywhere}strong{color:#163037}@media(max-width:700px){main{margin:16px;padding:20px}}</style><main><h1>Twinkle Hub Bridge</h1><p>ChatGPT 與 Dot 的私人政府開放資料查詢工具。</p><p><strong>API Key：${configured?"已設定（實際連線尚需測試）":"尚未設定"}</strong></p><p>請從 <a href="https://hub.twinkleai.tw/dashboard" target="_blank" rel="noopener">Twinkle Hub Dashboard</a> 取得 API Key，並在此 Site 的環境變數／Secrets 設定加入 <code>TWINKLE_HUB_API_KEY</code>，不要貼在聊天中。</p><p>重新部署後，透過 ChatGPT 個人 Plugins 啟用本服務，執行 <code>connection_status</code> 驗證連線，再使用查詢工具。查詢可能消耗 Twinkle Hub 額度。</p></main></html>`;
export default {
 async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname==="/"&&req.method==="GET")return new Response(page(!!env.TWINKLE_HUB_API_KEY),{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 if(url.pathname!=="/mcp"||req.method!=="POST")return new Response("Not found",{status:404});
 let msg;try{msg=await req.json();}catch{return json({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});}
 if(!msg||typeof msg!=="object"||Array.isArray(msg)||msg.jsonrpc!=="2.0"||typeof msg.method!=="string")return json({jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid Request"}});
 const ok=(result)=>json({jsonrpc:"2.0",id:msg.id,result});
 const error=(code,message)=>json({jsonrpc:"2.0",id:msg.id??null,error:{code,message}});
 if(msg.method==="server/discover")return ok({supportedVersions:["2026-07-28"],capabilities:{tools:{}}});
 if(msg.method==="initialize")return ok({protocolVersion:"2025-03-26",capabilities:{tools:{}},serverInfo:{name:"Twinkle Hub Bridge",version:"0.1.0"}});
 if(msg.method==="notifications/initialized")return new Response(null,{status:202});
 if(msg.method==="tools/list")return ok({tools});
 if(msg.method!=="tools/call")return error(-32601,"Method not found");
 const {name,arguments:args={}}=msg.params||{};
 if(!args||typeof args!=="object"||Array.isArray(args))return error(-32602,"Invalid arguments");
 if(!tools.some(t=>t.name===name))return error(-32602,"Unknown tool");
 if(!req.headers.get("oai-authenticated-user-id"))return ok(text("Authenticated Site user required.",true));
 if(!env.TWINKLE_HUB_API_KEY)return ok(text("Configure TWINKLE_HUB_API_KEY as a private Site secret first.",true));
 if(name==="discover_tools"&&(typeof args.query!=="string"||!args.query.trim()))return ok(text("A query is required.",true));
 if(["inspect_tool","execute_tool"].includes(name)&&typeof args.tool_id!=="string")return ok(text("A valid tool_id is required.",true));
 if(name==="execute_tool"&&(!args.arguments||typeof args.arguments!=="object"||Array.isArray(args.arguments)))return ok(text("An arguments object is required.",true));
 try{return ok(await upstream(env.TWINKLE_HUB_API_KEY,name,args));}catch(e){return ok(text(e.message.startsWith("Twinkle Hub ")||e.message.startsWith("Upstream ")||e.message.startsWith("No matching")?e.message:"Upstream connection failed or timed out.",true));}
 }
};
