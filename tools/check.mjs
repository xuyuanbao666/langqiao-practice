/** Run every supplied reference solution in the same Python engine shipped to users. */
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

const web = new URL("../dist/", import.meta.url);
const read = path => readFile(new URL(path,web),"utf8");
const [bankText,core,library,worker] = await Promise.all(["problems.json","vendor/skulpt.min.js","vendor/skulpt-stdlib.js","worker.js"].map(read));
const problems=JSON.parse(bankText);
const pythonScript=new vm.Script([core,library,worker].join("\n"));
const jsScript=new vm.Script(worker);
const runCase=new vm.Script("self.onmessage({data: task})");
const normalize=v=>v.trim().split(/\s+/).join(" ");
async function execute(language,source,input) {
  let result;
  const ctx=vm.createContext({setTimeout,clearTimeout,setInterval,clearInterval,setImmediate,clearImmediate,performance,console,task:{language,source,input},
    postMessage(value){result=value;}});
  vm.runInContext("self=this;global=this;",ctx);
  (language==="py"?pythonScript:jsScript).runInContext(ctx,{timeout:3500});
  await runCase.runInContext(ctx,{timeout:3500});
  return result;
}
assert.equal(new Set(problems.map(p=>p.id)).size,problems.length);
let checked=0;
for(const p of problems){
  assert.ok(p.samples.length>=2 && p.tests.length>=3);
  for (const [i,c] of [...p.samples,...p.tests].entries()){
    const got=await execute("py",p.solution,c.input);
    assert.equal(got.ok,true,p.id+" case "+(i+1)+" "+got.error);
    assert.equal(normalize(got.output),normalize(c.output),p.id+" case "+(i+1));
    checked++;
  }
}
const js=await execute("js","function solve(input) { return [...input].reduce((s,n)=>s+Number(n),0); }","30205");
assert.equal(js.output,"10");
const pyError=await execute("py","print(1//0)","");
assert.equal(pyError.ok,false);
const jsError=await execute("js","function solve(input){ throw new Error('sample error'); }","");
assert.equal(jsError.ok,false);
console.log(problems.length+" problems / "+checked+" Python cases passed; JavaScript and runtime-error checks passed.");
