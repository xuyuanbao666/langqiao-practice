/** Run all reference solutions through the worker shipped to users. */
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
// Generate large cases here so they do not inflate the offline bank or student submissions.
const repeat = (value, n, sep = " ") => Array(n).fill(value).join(sep);
const edge = {
  "LQ-001": { input: "9".repeat(1000), output: "9000" },
  "LQ-002": {
    input: "10000 10000\n" + repeat("10000", 10000) + "\n" + repeat("1 10000", 10000, "\n"),
    output: repeat("100000000", 10000, "\n")
  },
  "LQ-003": {
    input: "10000\n" + Array.from({length: 10000}, (_, i) => -90001 - i).join(" "),
    output: Array.from({length: 10000}, (_, i) => i - 100000).join(" ")
  },
  "LQ-005": { input: "S".repeat(9999) + "R", output: "9999" },
  "LQ-006": { input: "100000 1000000\n" + repeat("0", 99999) + " 1000000", output: "100000" },
  "LQ-010": {
    input: "10000 10000\n" + repeat("1 10000 -1000", 10000, "\n"),
    output: repeat("-10000000", 10000)
  },
  "LQ-018": {
    input: "80 80 1000\n" + repeat(repeat("1000", 80), 80, "\n") + "\n" + repeat("1 1 80 80", 1000, "\n"),
    output: repeat("6400000", 1000, "\n")
  }
};
let checked = 0;
for (const p of problems) {
  assert.ok(p.samples.length >= 2 && p.tests.length >= 3);
  const cases = [...p.samples, ...p.tests];
  if (edge[p.id]) cases.push(edge[p.id]);
  for (const [language, source] of [["py", p.solution], ["js", p.solutionJs]]) {
    assert.ok(source, p.id + " missing " + language);
    for (const [i, c] of cases.entries()) {
      const label = p.id + " " + language + " case " + (i + 1);
      const got = await execute(language, source, c.input);
      assert.equal(got.ok, true, label + " " + got.error);
      assert.equal(normalize(got.output), normalize(c.output), label);
      checked++;
    }
  }
}
const overflow = await execute("js", "function solve(){ return 'x'.repeat(262145); }", "");
assert.equal(overflow.ok, false);
const js=await execute("js","function solve(input) { return [...input].reduce((s,n)=>s+Number(n),0); }","30205");
assert.equal(js.output,"10");
const pyError=await execute("py","print(1//0)","");
assert.equal(pyError.ok,false);
const jsError=await execute("js","function solve(input){ throw new Error('sample error'); }","");
assert.equal(jsError.ok,false);
console.log(problems.length + " problems / " + checked + " Python and JavaScript cases passed, including boundaries and runtime checks.");
