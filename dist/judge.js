/* User code executes in an opaque-origin frame's worker. The host can terminate it. */
window.QJudge = (() => {
  const cache = new Map();
  async function sourceFile(path) {
    if (window.Q_ASSETS && Object.hasOwn(window.Q_ASSETS,path)) return window.Q_ASSETS[path];
    if (!cache.has(path)) cache.set(path, fetch("./"+path).then(r => {
      if (!r.ok) throw new Error("无法读取判题组件，请重新打开应用");
      return r.text();
    }).catch(e=>{cache.delete(path);throw e;}));
    return cache.get(path);
  }

  // This frame holds no app data or same-origin permission. It only relays the result.
  function frameMain() {
    window.addEventListener("message", e => {
      if (e.source !== parent || !e.ports[0]) return;
      const channel = e.ports[0];
      let worker, url;
      const stop = () => {
        if (worker) worker.terminate();
        if (url) URL.revokeObjectURL(url);
      };
      channel.onmessage = ({data}) => {
        if (data.stop) { stop(); return; }
        stop();
        try {
          url = URL.createObjectURL(new Blob([data.runtime],{type:"text/javascript"}));
          worker = new Worker(url);
          worker.onerror = event => { channel.postMessage({ok:false,error:event.message || "运行环境启动失败"}); stop(); };
          worker.onmessage = event => { channel.postMessage(event.data); stop(); };
          worker.postMessage(data.task);
        } catch (error) { channel.postMessage({ok:false,error:String(error)}); }
      };
      channel.postMessage({ready:true});
    },{once:true});
  }
  const frameDoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:; connect-src \'none\'"><script>('+frameMain.toString()+')();<\/script>';
  const normalize = s => String(s).trim().split(/\s+/u).join(" ");

  async function run(language, source, cases, onCase=()=>{}, signal) {
    if (signal?.aborted) throw new Error("已停止运行");
    const files = language === "py" ? ["vendor/skulpt.min.js","vendor/skulpt-stdlib.js","worker.js"] : ["worker.js"];
    const runtime = (await Promise.all(files.map(sourceFile))).join("\n");
    if (signal?.aborted) throw new Error("已停止运行");
    const frame=document.createElement("iframe");
    frame.setAttribute("sandbox","allow-scripts"); frame.title="本地代码运行环境"; frame.hidden=true;
    const pipe=new MessageChannel();
    let rejectActive, timer;
    function waitFor(timeout) {
      return new Promise((resolve,reject)=>{
        rejectActive=reject;
        timer=setTimeout(()=>reject(new Error("运行超时")),timeout);
        pipe.port1.onmessage=e=>{clearTimeout(timer);rejectActive=null;resolve(e.data);};
      });
    }
    const abort=()=>{pipe.port1.postMessage({stop:true});rejectActive?.(new Error("已停止运行"));};
    signal?.addEventListener("abort",abort,{once:true});
    try {
      const ready=waitFor(6000);
      frame.onload=()=>frame.contentWindow?.postMessage("connect","*",[pipe.port2]);
      frame.srcdoc=frameDoc;
      document.body.append(frame);
      if (!(await ready)?.ready) throw new Error("判题环境无法启动");
      const rows=[];
      for (const item of cases) {
        if (signal?.aborted) throw new Error("已停止运行");
        const start=performance.now();
        const pending=waitFor(3500);
        pipe.port1.postMessage({runtime,task:{language,source,input:item.input}});
        let result;
        try { result=await pending; }
        catch(error) {
          if(signal?.aborted) throw error;
          pipe.port1.postMessage({stop:true});
          result={ok:false,error:"运行超时（每组限时 3.5 秒）"};
        }
        const output=typeof result?.output === "string" ? result.output.slice(0,262144) : "";
        const row={input:item.input,expected:item.output,output,error:result?.error || "",pass:result?.ok===true && (item.output===undefined || normalize(output)===normalize(item.output)),ms:Math.round(performance.now()-start)};
        rows.push(row); onCase(rows.slice());
        if(result?.error?.includes("运行超时")) break;
      }
      return rows;
    } finally {
      clearTimeout(timer); signal?.removeEventListener("abort",abort);
      pipe.port1.close(); frame.remove();
    }
  }
  return {run};
})();
