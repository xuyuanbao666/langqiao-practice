(() => {
  "use strict";
  const paths = {
    dashboard:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/><rect x="14" y="11" width="7" height="10" rx="1.5"/>',
    library:'<path d="M3 5h4v15H3zM10 5h4v15h-4zM16 6l3-1 3 14-3 1z"/>',
    bookmark:'<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
    history:'<path d="M3 11a9 9 0 1 1 2.6 7M3 5v6h6M12 7v5l3 2"/>',
    git:'<path d="M9 20c-4 1-4-2-6-2m12 4v-4c0-1 .1-1.5-.6-2 3-.4 5.6-1.4 5.6-6a5 5 0 0 0-1.3-3.5c.3-1 .3-2.1-.2-3.5-1.6 0-2.8.7-3.7 1.4a11 11 0 0 0-6 0A6 6 0 0 0 5.1 3c-.5 1.4-.5 2.5-.1 3.5A5 5 0 0 0 3.6 10c0 4.5 2.7 5.6 5.7 6-.7.5-.8 1-.8 2v4"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    spark:'<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
    play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke-width="1"/>',
    list:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
    basic:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-15-2 18"/>',
    prefix:'<path d="m3 8 9-5 9 5-9 5-9-5zm0 5 9 5 9-5m-18 5 9 5 9-5"/>',
    sequence:'<path d="M4 18h16M6 15V9m6 6V4m6 11v-4"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>',
    dp:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h8a1 1 0 0 1 1 1v5M6 9v8a1 1 0 0 0 1 1h5"/>',
    graph:'<circle cx="5" cy="17" r="2.5"/><circle cx="12" cy="5" r="2.5"/><circle cx="20" cy="15" r="2.5"/><path d="m6.2 14.8 4.6-7.6m2.8.1 4.9 5.7M8 17l9.5-1.4"/>',
    check:'<path d="m4 12 5 5L20 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">'+(paths[key]||"")+'</svg>';
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = id => document.getElementById(id);
  const topics={basic:"基础模拟",sequence:"排序与序列",prefix:"前缀与差分",search:"查找与优化",dp:"动态规划",graph:"图论搜索"};
  const levels=["全部","入门","进阶","挑战"];
  const nav=[["home","dashboard","训练总览"],["bank","library","全部题库"],["favorites","bookmark","我的收藏"],["history","history","练习记录"]];
  const templates={
    py:"# 使用 input() 读取题目给出的输入\n# 用 print() 输出你的答案\n",
    js:"function solve(input) {\n  const tokens = input.trim().split(/\\s+/);\n  // 根据题意处理输入，返回答案\n  return \"\";\n}\n"
  };
  const portable=window.Q_ASSETS?"https://github.com/xuyuanbao666/langqiao-practice/raw/refs/heads/main/dist/downloads/Qiaolian-Windows-x64.zip":"./downloads/Qiaolian-Windows-x64.zip";
  const primary=$("content"), dialog=$("install-dialog");
  let problems=[], byId=new Map(), page="home", current=null, selectedLevel=0, controller=null, installEvent=null, swReady=false, toastTimer;
  const transient=new Map(), prefix="qiaolian.v1.";
  let storage;
  try {storage=window.localStorage;storage.setItem(prefix+"probe","1");storage.removeItem(prefix+"probe");} catch {}
  function value(key, fallback) {
    try {
      const raw = transient.has(key) ? transient.get(key) : storage?.getItem(prefix+key);
      return raw==null ? fallback : JSON.parse(raw);
    } catch {return fallback;}
  }
  function save(key,v) {
    const raw=JSON.stringify(v);
    try {if(!storage)throw new Error();storage.setItem(prefix+key,raw);transient.delete(key);}
    catch {transient.set(key,raw);toast("设备存储不可用，本次修改仅保留到关闭页面");}
  }
  function toast(message){
    $("toast").textContent=message;clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{$("toast").textContent="";},2600);
  }
  function recordList(){
    const keys=new Set(transient.keys());
    if(storage) for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith(prefix+"run."))keys.add(k.slice(prefix.length));}
    return [...keys].filter(k=>k.startsWith("run.")).map(k=>value(k,null)).filter(r=>r && byId.has(r.id)).sort((a,b)=>b.at-a.at);
  }
  function dayStamp(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");}
  function stats(){
    const records=recordList(),solved=new Set(records.filter(r=>r.pass).map(r=>r.id));
    const days=new Set(records.map(r=>dayStamp(new Date(r.at))));
    return {records,solved,days};
  }
  function navLinks(key,mobile=false) {
    const link=([id,sym,title])=>'<a href="#'+id+'" class="nav-link '+(id===key?'active':'')+'" '+(id===key?'aria-current="page"':'')+'>'+icon(sym)+'<span>'+title+'</span></a>';
    return mobile?nav.map(link).join(""):'<div class="nav-label">训练空间</div>'+nav.slice(0,2).map(link).join("")+'<div class="nav-label">个人练习</div>'+nav.slice(2).map(link).join("");
  }
  function title(h,sub){return '<div class="page-title"><div><h1>'+h+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div></div>';}
  const levelBadge=p=>'<span class="level lv'+p.level+'">'+levels[p.level]+'</span>';
  function star(p){
    const on=value("star."+p.id,false), label=(on?"取消收藏":"收藏")+p.title;
    return '<button type="button" class="bookmark '+(on?"saved":"")+'" data-star="'+p.id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-pressed="'+on+'">'+icon("bookmark")+'</button>';
  }
  function row(p,solved){return '<div class="problem-row"><a class="row-main" href="#p/'+p.id+'"><span class="tile '+p.topic+'">'+icon(p.topic)+'</span><span><span class="row-name">'+p.title+'</span><span class="row-sub"><span class="id-code">'+p.id+'</span>· '+p.method+(solved.has(p.id)?'<span class="passed">已通过</span>':'')+'</span></span></a>'+levelBadge(p)+star(p)+'</div>';}
  function empty(sym,h,body,link){return '<div class="empty">'+icon(sym)+'<b>'+h+'</b><p>'+body+'</p>'+(link?'<a class="btn" href="#bank">浏览题库</a>':'')+'</div>';}
  function daily(){
    const d=new Date(), serial=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
    const anchor=Math.floor(Date.UTC(2026,11,2)/864e5);
    return problems[((serial-anchor+13)%problems.length+problems.length)%problems.length];
  }
  function progressCard(s){
    const pc=Math.round(s.solved.size/problems.length*100);
    return '<section class="card progress-card"><h2>我的进度</h2><div class="progress-upper"><div class="ring" style="--part:'+pc+'%"><b>'+pc+'%</b></div><div class="stat-total"><b>'+s.solved.size+' <small>/ '+problems.length+'</small></b><span>已通过题目</span></div></div><div class="metrics"><div><b>'+s.records.length+'</b><small>累计提交</small></div><div><b>'+s.days.size+'</b><small>练习天数</small></div></div></section>';
  }
  function topicCard(s){
    return '<section class="card topics-card"><h2>按专题练习</h2>'+Object.entries(topics).map(([t,label])=>{
      const ps=problems.filter(p=>p.topic===t),n=ps.filter(p=>s.solved.has(p.id)).length;
      return '<a class="topic-row" href="#bank?topic='+t+'"><span class="topic-dot '+t+'"></span>'+label+'<small aria-label="已通过 '+n+' 题，共 '+ps.length+' 题">'+n+' / '+ps.length+'</small></a>';
    }).join("")+'</section>';
  }
  function recommended(s){
    const order=[0,1,6,12,15,2,10,7,3,13,9,4,5,11,14,8,16,17];
    const picked=order.map(i=>problems[i]).filter(p=>!selectedLevel||p.level===selectedLevel).slice(0,5);
    return '<div class="card-head"><h2>'+icon("list")+'推荐练习</h2><a href="#bank" class="text-link">全部题库</a></div><div class="tabs" aria-label="按难度筛选推荐题">'+levels.map((l,i)=>'<button class="chip '+(i===selectedLevel?'on':'')+'" data-level="'+i+'" aria-pressed="'+(i===selectedLevel)+'">'+l+'</button>').join("")+'</div>'+picked.map(p=>row(p,s.solved)).join("");
  }
  function home(){
    const s=stats(), p=daily();
    primary.innerHTML=title("训练总览","蓝桥杯算法备赛，从今天的一道题开始。")+'<section class="hero" aria-label="每日挑战"><canvas id="bridge" aria-hidden="true"></canvas><div class="hero-copy"><div class="hero-label">'+icon("spark")+'每日挑战</div><h2>'+p.title+'</h2><p>'+p.brief+'</p><div class="hero-actions"><a href="#p/'+p.id+'" class="btn hero-start">'+icon("play")+'开始挑战</a><span class="hero-meta">'+p.method+' · '+levels[p.level]+'</span></div></div></section><div class="cols"><section id="recommend" class="card">'+recommended(s)+'</section><div class="stack">'+progressCard(s)+topicCard(s)+'</div></div>';
    window.drawBridge($("bridge"));
  }
  let listing=null;
  function updateList(){
    if(!listing)return;
    const topic=$("topic").value,level=$("level").value,state=$("status").value,q=$("search").value.toLowerCase().trim(),s=stats();
    const ps=problems.filter(p=>(!listing.fav||value("star."+p.id,false))&&(!topic||p.topic===topic)&&(!level||p.level===Number(level))&&(!state||(state==="yes")===s.solved.has(p.id))&&(!q||[p.id,p.title,p.method,topics[p.topic]].join(" ").toLowerCase().includes(q)));
    $("filter-info").textContent="共 "+ps.length+" 道题";
    $("problem-list").innerHTML=ps.length?ps.map(p=>row(p,s.solved)).join(""):empty(listing.fav?"bookmark":"search",listing.fav&&!problems.some(p=>value("star."+p.id,false))?"还没有收藏的题目":"没有符合条件的题目",listing.fav&&!problems.some(p=>value("star."+p.id,false))?"在题目旁点击书签，即可在这里继续练习。":"换一个关键词，或调整筛选条件。",listing.fav);
  }
  function bank(fav,params){
    listing={fav}; const topic=params.get("topic")||"";
    primary.innerHTML=title(fav?"我的收藏":"全部题库",fav?"集中复习你标记的题目。":"按算法专题、难度和完成状态查找练习。")+'<section class="card"><div class="filters"><label class="filter-search">'+icon("search")+'<input id="search" aria-label="搜索题目" placeholder="搜索题名、题号或知识点" type="search"></label><select class="select" id="topic" aria-label="专题"><option value="">全部专题</option>'+Object.entries(topics).map(([k,v])=>'<option value="'+k+'" '+(k===topic?'selected':'')+'>'+v+'</option>').join("")+'</select><select class="select" id="level" aria-label="难度"><option value="">全部难度</option>'+levels.slice(1).map((v,i)=>'<option value="'+(i+1)+'">'+v+'</option>').join("")+'</select><select class="select" id="status" aria-label="完成状态"><option value="">全部状态</option><option value="yes">已通过</option><option value="no">未通过</option></select></div><div id="filter-info" class="filter-info" aria-live="polite"></div><div id="problem-list"></div></section>';
    $("search").addEventListener("input",updateList);
    ["topic","level","status"].forEach(id=>$(id).addEventListener("change",updateList));
    updateList();
  }
  function history(){
    const s=stats();
    primary.innerHTML=title("练习记录","每次提交的判题结果都会保存在当前设备。")+'<div class="cols" style="margin-top:0"><section class="card"><div class="card-head"><h2>'+icon("history")+'最近提交 <span class="count">'+s.records.length+'</span></h2></div>'+(s.records.length?s.records.map(r=>{
      const p=byId.get(r.id),time=new Date(r.at).toLocaleString("zh-CN",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
      return '<div class="history-row"><a href="#p/'+p.id+'"><b>'+p.title+'</b><span class="row-sub">'+esc(time)+' · '+(r.lang==="py"?"Python":"JavaScript")+'</span></a><span class="result-pill '+(r.pass?"":"fail")+'">'+(r.pass?"已通过":"未通过")+' '+r.good+'/'+r.total+'</span></div>';
    }).join(""):empty("history","还没有提交记录","完成代码后点击「提交评测」，即可在这里查看结果。",true))+'</section><div>'+progressCard(s)+'</div></div>';
  }
  const codeBlock=v=>'<pre class="code-block">'+esc(v)+'</pre>';
  function showProblem(p){
    const lang=value("language","py")==="js"?"js":"py";
    current={p,lang}; const sample=p.samples.map((s,i)=>'<h2>样例 '+(i+1)+'</h2><div class="sample-grid"><div><label>输入</label>'+codeBlock(s.input)+'</div><div><label>输出</label>'+codeBlock(s.output)+'</div></div>').join("");
    primary.innerHTML='<div class="detail-top"><a class="text-link" href="#bank">返回题库</a></div><div class="editor-layout"><article class="card statement"><div class="badge-line"><span class="id-code">'+p.id+'</span>'+levelBadge(p)+'<span class="row-sub">'+topics[p.topic]+' · '+p.method+'</span>'+star(p)+'</div><h1>'+p.title+'</h1><h2>题目描述</h2><p>'+esc(p.statement)+'</p><h2>输入格式</h2><p>'+esc(p.input)+'</p><h2>输出格式</h2><p>'+esc(p.output)+'</p>'+sample+'<details><summary>解题提示</summary><p>'+esc(p.hint)+'</p></details><details><summary>查看参考解法（Python）</summary>'+codeBlock(p.solution)+'</details><details><summary>查看参考解法（JavaScript）</summary>'+codeBlock(p.solutionJs)+'</details></article><section class="card editor-card"><div class="editor-head"><h2>代码编辑器</h2><select class="select" id="language" aria-label="编程语言"><option value="py">Python 3</option><option value="js">JavaScript</option></select></div><p class="small-note" id="lang-help"></p><textarea id="source" aria-label="代码编辑器" class="editor-field" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><div class="actions editor-actions"><button class="btn" id="sample">'+icon("play")+'运行样例</button><button class="btn primary" id="submit">'+icon("check")+'提交评测</button><button class="btn" id="cancel" hidden>停止</button></div><span class="save-text" id="draft-note">草稿自动保存在本设备</span><details class="custom-details"><summary>自定义输入</summary><textarea id="custom-in" class="custom" aria-label="自定义输入" placeholder="在这里输入测试数据"></textarea><button class="btn" id="custom-run">运行自定义输入</button></details><div class="output-area" id="out" aria-live="polite"><span class="empty-inline">运行后将在这里显示结果。</span></div></section></div>';
    const editor=$("source");
    function loadEditor(){
      editor.value=value("draft."+p.id+"."+current.lang,templates[current.lang]);
      $("lang-help").textContent=current.lang==="py"?"使用 input() 读取输入，print() 输出结果。内置 Skulpt 支持常用 Python 3 语法。":"编写 solve(input) 函数，input 是完整输入字符串，返回需要输出的内容。";
    }
    $("language").value=lang;loadEditor();
    $("language").onchange=e=>{current.lang=e.target.value;save("language",current.lang);loadEditor();$("out").textContent="运行后将在这里显示结果。";};
    editor.oninput=()=>{save("draft."+p.id+"."+current.lang,editor.value);$("draft-note").textContent=storage?"草稿已保存到本设备":"草稿保存在本次页面中";};
    editor.onkeydown=e=>{
      if(e.key==="Tab"&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();editor.setRangeText("    ",editor.selectionStart,editor.selectionEnd,"end");editor.dispatchEvent(new Event("input"));}
      if(e.key==="Escape"){e.preventDefault();$("sample").focus();}
      if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();runCode("sample");}
    };
    $("sample").onclick=()=>runCode("sample");$("submit").onclick=()=>runCode("submit");$("custom-run").onclick=()=>runCode("custom");$("cancel").onclick=()=>controller?.abort();
  }
  function results(rows,mode,total,done){
    const good=rows.filter(r=>r.pass).length;
    let html='<p><b>'+(done?(mode==="custom"?(rows[0]?.pass?"运行完成":"运行失败"):((good===total?"全部通过":"未通过全部测试")+' · '+good+' / '+total)):'正在运行 · '+rows.length+' / '+total)+'</b></p>';
    html+=rows.map((r,i)=>{
      const label=mode==="custom"?"自定义输入":i<current.p.samples.length?"样例 "+(i+1):"测试 "+(i+1);
      return '<details class="case-result '+(r.pass?"good":"bad")+'" '+(!r.pass||mode==="custom"?'open':'')+'><summary>'+label+' · '+(r.pass?(mode==="custom"?"完成":"通过"):r.error?"运行错误":"答案不一致")+' · '+r.ms+' ms</summary><label>输入</label>'+codeBlock(r.input)+(r.expected===undefined?'':'<label>期望输出</label>'+codeBlock(r.expected))+'<label>'+(r.error?"错误信息":"实际输出")+'</label>'+codeBlock(r.error||r.output||"（空输出）")+'</details>';
    }).join("");
    $("out").innerHTML=html;
  }
  async function runCode(mode){
    if(controller||!current)return;
    const {p,lang}=current,src=$("source").value;
    if(!src.trim()){toast("先写一点代码再运行");return;}
    const cases=mode==="submit"?[...p.samples,...p.tests]:mode==="custom"?[{input:$("custom-in").value}]:p.samples;
    const ac=new AbortController();controller=ac;
    const controls=["sample","submit","custom-run","language"];controls.forEach(id=>$(id).disabled=true);$("cancel").hidden=false;
    try {
      results([],mode,cases.length,false);
      const rows=await QJudge.run(lang,src,cases,r=>{if(controller===ac)results(r,mode,cases.length,false);},ac.signal);
      if(ac.signal.aborted||controller!==ac)return;
      const good=rows.filter(r=>r.pass).length;
      if(mode==="submit"){
        const at=Date.now(),id=globalThis.crypto?.randomUUID?.()||at+"-"+Math.random().toString(36).slice(2);
        save("run."+id,{at,id:p.id,lang,good,total:cases.length,pass:good===cases.length});
      }
      results(rows,mode,cases.length,true);
    } catch(e){if(controller===ac&&$("out"))$("out").textContent=ac.signal.aborted?"已停止运行。":"运行失败："+String(e.message||e);}
    finally{if(controller===ac){controller=null;controls.forEach(id=>{if($(id))$(id).disabled=false;});if($("cancel"))$("cancel").hidden=true;}}
  }
  function openInstall(){
    const standalone=window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const offline=!!window.Q_ASSETS;
    $("install-body").innerHTML='<div class="dialog-head"><h2>安装桥练</h2><button class="btn close" id="close-dialog" aria-label="关闭">'+icon("close")+'</button></div><h3>Windows 10 / 11（64 位）</h3><p>下载并解压，双击 Qiaolian.exe。内置题库和判题组件，可直接离线练习。</p><a class="btn primary" href="'+portable+'" download="Qiaolian-Windows-x64.zip" rel="noreferrer">'+icon("download")+'下载 Windows 版</a><h3>手机或浏览器应用</h3><p>'+(offline?'在联网版网页中，可将桥练安装到主屏幕。':standalone?'已在独立应用窗口中打开。':installEvent?'把桥练添加到设备，之后可以从应用图标打开。':'Android 或电脑可在 Chrome / Edge 菜单中选择「安装应用」或「添加到主屏幕」。iPhone 可在 Safari 的分享菜单选择「添加到主屏幕」。')+'</p>'+(installEvent&&!standalone?'<button id="install-pwa" class="btn">安装到本设备</button>':'')+(!offline?'<p class="small-note" id="offline-state">'+(swReady?'本设备的离线题库已就绪。':'首次联网打开后会准备离线题库。')+'</p>':'')+'<p class="small-note">题库随应用提供。代码草稿和提交记录按设备及打开方式分别保存。</p>';
    $("close-dialog").onclick=()=>dialog.close();
    if($("install-pwa"))$("install-pwa").onclick=async()=>{const prompt=installEvent;if(!prompt)return;installEvent=null;await prompt.prompt();await prompt.userChoice;dialog.close();};
    if(!dialog.open)dialog.showModal();
  }
  function route(){
    const hash=location.hash.slice(1)||"home";if(hash==="content"){primary.focus();return;}
    if(controller){controller.abort();controller=null;}
    const [name,query=""]=hash.split("?"); const detail=name.startsWith("p/")?byId.get(name.slice(2)):null;
    current=null;listing=null;page=detail?"p":nav.some(n=>n[0]===name)?name:"home";
    const active=page==="p"?"bank":page;
    $("side-nav").innerHTML=navLinks(active);$("mobile-nav").innerHTML=navLinks(active,true);
    const nameText=page==="p"?detail.title:nav.find(n=>n[0]===page)[2];
    $("crumb-current").textContent=nameText;document.title=nameText+" · 桥练";
    if(page==="home")home();else if(page==="p")showProblem(detail);else if(page==="history")history();else bank(page==="favorites",new URLSearchParams(query));
    window.scrollTo(0,0);
  }
  document.addEventListener("click",e=>{
    const starButton=e.target.closest("[data-star]");
    if(starButton){const p=byId.get(starButton.dataset.star);const on=!value("star."+p.id,false);save("star."+p.id,on);if(page==="favorites"){updateList();}else{starButton.outerHTML=star(p);document.querySelector('[data-star="'+p.id+'"]')?.focus({preventScroll:true});}toast(on?"已加入收藏":"已取消收藏");return;}
    const b=e.target.closest("[data-level]");if(b){selectedLevel=Number(b.dataset.level);$("recommend").innerHTML=recommended(stats());$("recommend").querySelector('[data-level="'+selectedLevel+'"]').focus({preventScroll:true});}
  });
  $("install-side").onclick=openInstall;$("install-mobile").onclick=openInstall;
  dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close();};
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;});
  window.addEventListener("appinstalled",()=>{installEvent=null;toast("桥练已安装");});
  window.addEventListener("resize",()=>{if($("bridge"))window.drawBridge($("bridge"));});
  window.addEventListener("storage",e=>{if(!e.key?.startsWith(prefix)||page==="p"||!problems.length)return;if(listing)updateList();else if(page==="home")home();else if(page==="history")history();});
  document.querySelectorAll("[data-icon]").forEach(n=>{n.innerHTML=icon(n.dataset.icon);});
  $("today-date").innerHTML=icon("calendar")+esc(new Date().toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric",weekday:"short"}));
  async function boot(){
    try{
      if(window.Q_BANK)problems=window.Q_BANK;else {const r=await fetch("./problems.json");if(!r.ok)throw new Error();problems=await r.json();}
      byId=new Map(problems.map(p=>[p.id,p]));route();window.addEventListener("hashchange",route);
      if("serviceWorker" in navigator && !window.Q_ASSETS && ["https:","http:"].includes(location.protocol)){
        navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{swReady=true;if($("offline-state"))$("offline-state").textContent="本设备的离线题库已就绪。";}).catch(()=>{});
      }
    }catch{primary.innerHTML='<div class="empty"><b>题库暂时无法打开</b><p>请重新加载页面，或打开下载包中的离线版。</p><button class="btn" id="retry">重新加载</button></div>';$("retry").onclick=()=>location.reload();}
  }
  boot();
})();
