import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const rpc = async (method, params = {}, env = {}, auth = true) => {
  const response = await worker.fetch(new Request('https://example.test/mcp', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', ...(auth ? {'oai-authenticated-user-id': 'mock-owner'} : {})},
    body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params}),
  }), env);
  return response.json();
};

test('discovery, auth and input validation', async () => {
  assert.equal((await rpc('server/discover')).result.supportedVersions[0], '2026-07-28');
  assert.equal((await rpc('tools/list')).result.tools.length, 4);
  assert.equal((await rpc('tools/call', {name:'connection_status'})).result.isError, true);
  assert.equal((await rpc('tools/call', {name:'connection_status'}, {TWINKLE_HUB_API_KEY:'test-only'}, false)).result.isError, true);
  assert.equal((await rpc('tools/call', {name:'discover_tools', arguments:{query:''}}, {TWINKLE_HUB_API_KEY:'test-only'})).result.isError, true);
  const invalid = await worker.fetch(new Request('https://example.test/mcp',{method:'POST',body:'null'}), {});
  assert.equal((await invalid.json()).error.code,-32600);
});

test('upstream authentication, initialization, streaming and cleanup', async (t) => {
  const seen=[];
  t.mock.method(globalThis,'fetch',async (url, options) => {
    assert.equal(url,'https://api.twinkleai.tw/mcp/');
    assert.equal(options.headers.Authorization,'Bearer test-only');
    if(options.method==='DELETE'){seen.push('DELETE');return new Response(null,{status:204});}
    const msg=JSON.parse(options.body);
    seen.push(msg.method);
    if(msg.method==='initialize')return Response.json({jsonrpc:'2.0',id:1,result:{protocolVersion:'2025-03-26'}},{headers:{'mcp-session-id':'mock-session'}});
    assert.equal(options.headers['mcp-session-id'],'mock-session');
    if(msg.method==='notifications/initialized')return new Response(null,{status:202});
    assert.equal(msg.params.name,'discover_tools');
    return new Response('event: message\ndata: {"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"mock result"}]}}\n\n',{headers:{'content-type':'text/event-stream'}});
  });
  const env={TWINKLE_HUB_API_KEY:'test-only'};
  assert.match((await rpc('tools/call',{name:'connection_status'},env)).result.content[0].text,/succeeded/);
  assert.deepEqual(seen,['initialize','DELETE']);
  seen.length=0;
  const response=await rpc('tools/call',{name:'discover_tools',arguments:{query:'空氣品質'}},env);
  assert.equal(response.result.content[0].text,'mock result');
  assert.deepEqual(seen,['initialize','notifications/initialized','tools/call','DELETE']);
});
