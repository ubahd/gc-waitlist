import express from 'express';
import {registerRoutes} from './server/routes.ts';
import assert from 'node:assert/strict';
const app=express(),server=await registerRoutes(app);
server.listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));
try {
const url='http://127.0.0.1:'+server.address().port+'/api/waitlist/';
const post=email=>fetch(url+'signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,firstName:'Sam',zipCode:'12345'})});
let a=await post('sam@example.org'),b=await post('Sam@example.org');
assert.equal(a.status,200);assert.equal(b.status,200);assert.deepEqual(await a.json(),await b.json());
assert.equal((await post('invalid')).status,400);
assert.equal((await (await fetch(url+'stats')).json()).count,0);
console.log('Route tests passed')
}finally{server.close()}
