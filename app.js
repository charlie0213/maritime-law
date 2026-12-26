'use strict';
(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NAME='海商法隨身讀',NCH=24,KEY='hsf-reader-v1';
const S=Object.assign({read:{},marks:[],books:[],quiz:{},mc:{},exam:{},sa:{},draft:{},size:0,theme:'',last:null,pen:'y',hide:false,shut:{},side:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}})());
let canSave=true;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(canSave){canSave=false;toast('這個瀏覽器不讓網頁存資料，關掉頁面後紀錄會消失')}}};
const cache={};
const load=p=>cache[p]||(cache[p]=fetch(p).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{delete cache[p];throw e}));
const D=n=>load(`data/${n}.json`);
const I={mark:'<svg viewBox="0 0 24 24"><path d="M7 4h10v16l-5-4-5 4Z"/></svg>',down:'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',pen:'<svg viewBox="0 0 24 24"><path d="m4 20 4-1L19 8l-3-3L5 16l-1 4Z"/></svg>',law:'<svg viewBox="0 0 24 24"><path d="M12 4v16M6 20h12M5 7h14M5 7l-2.5 6h5L5 7Zm14 0-2.5 6h5L19 7Z"/></svg>',hide:'<svg viewBox="0 0 24 24"><path d="M4 8h16v8H4zM8 12h3"/></svg>'};
const COL={y:'黃色',g:'綠色',u:'藍色',p:'粉紅色'};
const LV=['','延伸','常考','必練'];
let X,LAW={},LAWN={},cur={},main=$('#main');
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
const chap=n=>X.ch[n-1], cid=n=>'ch'+String(n).padStart(2,'0');
const secName=id=>{const m=/^ch(\d+)-s(\d+)/.exec(id);const s=m&&chap(+m[1]).secs[m[2]-1];return s?s[1]:''};
const chLink=n=>`<a class="chl" href="#${cid(n)}">第 ${n} 章　${esc(chap(n).name)}</a>`;
const TAIL=[['quiz','章末練習'],['sa','本章簡答題'],['exam','這章怎麼考']];

/* ---------- 目錄 ---------- */
const nRead=()=>Object.keys(S.read).filter(k=>S.read[k]).length;
function sideHTML(){
  const n=nRead();let h=`<div class="sh"><b>課程目錄</b><button type="button" class="ib" data-a="closeSide" aria-label="收合目錄">${I.x}</button></div><div class="prog">已讀 ${n} / ${NCH} 章<div><i style="width:${n/NCH*100}%"></i></div></div>`;
  let part='';
  X.ch.forEach(c=>{
    if(c.part!==part){if(part)h+='</div></div>';part=c.part;h+=`<div class="part${S.shut[part]?' shut':''}"><button type="button" data-a="part" data-p="${esc(part)}" aria-expanded="${!S.shut[part]}">${esc(part)}${I.down}</button><div>`}
    const on=cur.ch===c.n;
    h+=`<div class="ci${on?' on':''}"><a href="#${cid(c.n)}"${on?' aria-current="page"':''}><span class="wp${S.read[c.n]?' d':''}">${c.n}</span><span class="nm">${esc(c.name)}${S.read[c.n]?'<span class="vh">（已讀）</span>':''}</span></a><button type="button" data-a="subs" data-n="${c.n}" aria-label="第 ${c.n} 章小節目錄" aria-expanded="${on}">${I.down}</button></div><div class="subs" id="subs${c.n}"${on?'':' hidden'}>${c.secs.map((s,i)=>`<a href="#${cid(c.n)}-s${i+1}" data-s="${cid(c.n)}-s${i+1}">${s[0]}　${esc(s[1])}</a>`).join('')}</div>`;
  });
  h+=`</div></div><div class="slinks">${PAGES.map(p=>`<a href="#${p[0]}">${p[1]}</a>`).join('')}</div>`;
  $('#side').innerHTML=h;
}
const PAGES=[['home','首頁'],['points','考點預測'],['sa','簡答題'],['exams','申論考題'],['mc','歷屆選擇題'],['quiz','章末練習'],['laws','查法條'],['cases','裁判索引'],['notes','我的重點'],['about','關於本站']];
const wide=()=>matchMedia('(min-width:1000px)').matches;
let lastFocus;
function openSide(){
  if(wide()){S.side=!S.side;save();applySide();return}
  lastFocus=document.activeElement;$('#side').classList.add('open');$('#scrim').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');
  const a=$('#side .on');a&&a.scrollIntoView({block:'center'});$('#side button').focus({preventScroll:true});
}
function closeSide(){if(wide()){S.side=false;save();applySide();return}$('#side').classList.remove('open');$('#scrim').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})}
function applySide(){$('.shell').classList.toggle('nos',!S.side);$('#menuBtn').setAttribute('aria-expanded',String(wide()?S.side:false))}

/* ---------- 路由 ---------- */
let seq=0;
async function route(){
  let h;try{h=decodeURIComponent(location.hash.slice(1))||'home'}catch(e){h='home'}
  const my=++seq;hidePop();hidePen();
  $('#side').classList.remove('open');$('#scrim').hidden=true;
  const m=/^ch(\d\d)(?:-(.+))?$/.exec(h);
  try{
    if(m&&+m[1]>=1&&+m[1]<=NCH){
      const n=+m[1];
      if(cur.ch!==n||!$('.secbar')){const d=await D(cid(n));if(my!==seq)return;cur={page:'read',ch:n};renderChapter(n,d);sideHTML()}
      tabs('read');
      if(m[2])jump(h);else if(!pendingText)scrollTo(0,0);
      if(pendingText){const t=pendingText;pendingText=null;findIn(h,t)}
      return;
    }
    const law=/^law-(\w+?)(?:-(\d+(?:-\d+)?))?$/.exec(h),x=/^x-(\w+-\d+)$/.exec(h),q=/^m(\d{3}-\d\d)$/.exec(h),s=/^s(\d\d)-(\d+)$/.exec(h);
    const P={home:pHome,notes:pNotes,quiz:pQuiz,exams:pExams,mc:pMC,sa:pSA,points:pPoints,laws:pLaws,cases:pCases,about:pAbout};
    const page=law?'laws':x?'exams':q?'mc':s?'sa':P[h]?h:'home';
    cur={page};main.innerHTML='<p class="load">載入中…</p>';
    if(law)await pLaw(law[1],law[2],my);else if(x)await pExam1(x[1],my);else if(q)await pMC1(h,my);else if(s)await pSA1(h,my);else await P[page](my);
    if(my!==seq)return;
    tabs(page);sideHTML();if(!(law&&law[2]))scrollTo(0,0);
  }catch(e){if(my===seq)main.innerHTML=`<div class="wrap"><h1>這一頁沒有載入成功</h1><p>可能是網路中斷。</p><p><button type="button" class="btn pri" data-a="retry">再試一次</button></p></div>`;console.error(e)}
}
function tabs(t){$$('[data-t]').forEach(a=>a.dataset.t===t||(a.dataset.t==='read'&&t==='home')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const T=t==='read'?(cur.ch?chap(cur.ch).name:''):t==='home'?'':(PAGES.find(p=>p[0]===t)||[])[1];document.title=(T?T+'｜':'')+NAME}
function jump(id){const e=document.getElementById(id);if(!e)return;for(let p=e.closest('details');p;p=p.parentElement&&p.parentElement.closest('details'))p.open=true;e.scrollIntoView({block:'start'});requestAnimationFrame(()=>e.scrollIntoView({block:'start'}))}

/* ---------- 章節 ---------- */
function renderChapter(n,d){
  const c=d[0],R=d.slice(1),id=cid(n);
  let h=`<div class="secbar"><button type="button" class="cur" data-a="secs" aria-haspopup="true"><span id="curSec">第 ${n} 章　${esc(c.name)}</span>${I.down}</button><button type="button" class="sb" data-a="lookup" aria-label="查法條">${I.law}<span class="t">法條</span></button><button type="button" class="sb" data-a="hide" aria-pressed="${!!S.hide}" aria-label="挖空自測">${I.hide}<span class="t">挖空</span></button><button type="button" class="sb" data-a="pen" aria-label="畫線">${I.pen}<span class="t">畫線</span></button><i class="bar2" id="bar2"></i></div>`;
  h+=`<div class="paper"><header class="ch-h"><p class="pt">${esc(c.part)}　${c.cn}</p><h1>${esc(c.name)}</h1><p class="lead">${c.leadh}</p><p class="meta"><span>${R.length} 個小節</span><span>約 ${c.min} 分鐘</span><span>${c.quiz} 題練習</span><span id="mSa"></span><span id="mEx"></span></p><ol class="toc">${R.map(s=>`<li><a href="#${s.id}"><i>${s.num}</i>${esc(s.name)}</a></li>`).join('')}${TAIL.map(t=>`<li><a href="#${id}-${t[0]}"><i></i>${t[1]}</a></li>`).join('')}</ol></header>`;
  R.forEach(s=>{const b=S.books.includes(s.id);
    h+=`<section class="sec" id="${s.id}" data-n="${esc(s.num+'　'+s.name)}"><header><h2><i>${s.num}</i><span>${esc(s.name)}</span></h2><div class="sh2"><button type="button" class="lk" data-a="book" data-id="${s.id}" aria-pressed="${b}">${I.mark}<span>${b?'已加書籤':'加書籤'}</span></button></div></header><div class="body" data-sid="${s.id}">${s.html}</div></section>`});
  h+=`<section class="sec" id="${id}-quiz" data-n="章末練習"><header><h2><span>章末練習</span></h2><div class="sh2"><button type="button" class="lk" data-a="redo" data-n="${n}">重做這一章</button></div></header><div id="cq"><p class="load">載入中…</p></div></section>`;
  h+=`<section class="sec" id="${id}-sa" data-n="本章簡答題"><header><h2><span>本章簡答題</span></h2></header><p class="small">題目和參考答案都由本站撰寫，不是歷屆試題。先在心裡或紙上答完，再打開對照評分點。</p><div id="csa"><p class="load">載入中…</p></div></section>`;
  h+=`<section class="sec" id="${id}-exam" data-n="這章怎麼考"><header><h2><span>這章怎麼考</span></h2></header><div id="cex"><p class="load">載入中…</p></div></section>`;
  h+=`<div class="pn">${n>1?`<a class="btn" href="#${cid(n-1)}">上一章</a>`:'<span></span>'}<button type="button" class="btn pri" data-a="read" data-n="${n}">${S.read[n]?'已讀完，點一下取消':'標記為已讀'}</button>${n<NCH?`<a class="btn" href="#${cid(n+1)}">下一章</a>`:'<span></span>'}</div><p class="small" style="margin-top:22px">章節順序參考許忠信《海商法要義》（元照，2024 年 9 月二版）的目錄。本站沒有收錄書中內容，文字、例子和見解整理都是另外寫的，不代表作者的看法。</p></div>`;
  main.innerHTML=h;document.body.classList.toggle('hideb',!!S.hide);markBlanks();blanksA11y();
  $$('.body').forEach(paint);
  const bad=(q,t)=>()=>{const e=$(q);if(e)e.innerHTML=`<p>${t}沒有載入成功，請重新整理。</p>`};
  D('quiz').then(q=>{const e=$('#cq');if(e&&cur.ch===n)e.innerHTML=q.filter(x=>x.ch===n).map((x,i)=>quizHTML(x,i+1)).join('')}).catch(bad('#cq','練習題'));
  D('sa').then(q=>{const e=$('#csa');if(!e||cur.ch!==n)return;const l=q.filter(x=>x.ch===n).sort((a,b)=>b.s-a.s);e.innerHTML=l.map(x=>saHTML(x)).join('');$('#mSa').textContent=`${l.length} 題簡答`}).catch(bad('#csa','簡答題'));
  Promise.all([D('exams'),D('mc'),D('points')]).then(([E,M,P])=>{const e=$('#cex');if(!e||cur.ch!==n)return;const l=E.filter(x=>x.ch===n),m=M.filter(x=>x.ch===n),p=P.filter(x=>x.ch===n);$('#mEx').textContent=l.length?`${l.length} 題申論考題`:'';
    e.innerHTML=(p.length?`<h3 class="h3">可能的考點</h3>${p.map(ptHTML).join('')}`:'')+`<h3 class="h3">106 到 115 年的申論題</h3>${l.length?`<ul class="xl">${l.map(xRow).join('')}</ul>`:'<p>這十年收錄的申論題沒有以這章為主的題目。</p>'}<h3 class="h3">歷屆選擇題</h3>${m.length?`<p>海事保險公證人考試有 ${m.length} 題考這章。</p><p><button type="button" class="btn" data-a="mcCh" data-n="${n}">練這章的 ${m.length} 題選擇題</button></p>`:'<p>海事保險公證人考試的選擇題沒有以這章為主的題目。</p>'}`}).catch(bad('#cex','考題'));
  S.last={ch:n,sec:null};save();onScroll();
}
let raf;function onScroll(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const b=$('.secbar');if(!b)return;
  const y=b.getBoundingClientRect().bottom+40;let c=null;for(const s of $$('.sec')){if(s.getBoundingClientRect().top<=y)c=s;else break}
  $('#curSec').textContent=c?c.dataset.n:`第 ${cur.ch} 章　${chap(cur.ch).name}`;
  const H=document.documentElement;$('#bar2').style.width=Math.min(100,H.scrollTop/Math.max(1,H.scrollHeight-H.clientHeight)*100)+'%';
  if((c&&c.id)!==cur.sec){cur.sec=c&&c.id;$$('.subs a').forEach(a=>a.dataset.s===cur.sec?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(cur.sec){S.last={ch:cur.ch,sec:cur.sec};save()}}
})}
const markBlanks=()=>$$('.body strong').forEach(b=>{if(!b.closest('summary,h3,h4,figcaption,th')&&b.textContent.trim().length>1)b.classList.add('blank')});
function blanksA11y(){$$('.blank').forEach(b=>{if(S.hide){b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',b.classList.contains('shown')?b.textContent:'填空，點一下看答案')}else{b.removeAttribute('tabindex');b.removeAttribute('role');b.removeAttribute('aria-label');b.classList.remove('shown')}})}

/* ---------- 章末練習 ---------- */
function quizHTML(q,i){
  const a=S.quiz[q.id],done=a!=null,ok=a===q.a,L='ABCD';
  return `<div class="qz" id="${q.id}"><p>${i}. ${q.q}</p>${q.o.map((o,k)=>`<button type="button" class="opt${done?(k===q.a?' r':k===a?' x':''):''}" data-a="ans" data-q="${q.id}" data-k="${k}"${done?' disabled':''}><i>${L[k]}</i><span>${o}</span></button>`).join('')}${done?`<div class="fb" role="status"><b class="${ok?'y':'n'}">${ok?'答對了。':`答案是 ${L[q.a]}。`}</b> ${q.why}<div><button type="button" class="lk" data-a="again" data-q="${q.id}">再做一次</button></div></div>`:''}</div>`;
}
async function redrawQ(id){const Q=await D('quiz'),q=Q.find(x=>x.id===id),e=document.getElementById(id);if(!e)return;const i=+/-q(\d+)/.exec(id)[1];e.outerHTML=quizHTML(q,i);quizSum(Q)}
function quizSum(Q){const e=$('#qsum');if(!e)return;const d=Q.filter(q=>S.quiz[q.id]!=null),r=d.filter(q=>S.quiz[q.id]===q.a);e.textContent=`已作答 ${d.length} / ${Q.length}，答對 ${r.length} 題`}
async function pQuiz(my){const Q=await D('quiz');if(my!==seq)return;
  main.innerHTML=`<div class="wrap"><h1>章末練習</h1><p class="lead"><span id="qsum"></span>。這些是本站自擬的觀念題，選了立刻看解析。</p><div class="seg" role="group" aria-label="篩選"><button type="button" data-a="qf" data-f="all" aria-pressed="true">全部</button><button type="button" data-a="qf" data-f="todo" aria-pressed="false">還沒做</button><button type="button" data-a="qf" data-f="bad" aria-pressed="false">答錯的</button><button type="button" data-a="redoAll">全部重做</button></div><div id="ql"></div></div>`;
  drawQ('all',Q)}
function drawQ(f,Q){const e=$('#ql');let h='';X.ch.forEach(c=>{const l=Q.filter(q=>q.ch===c.n&&(f==='all'||(f==='todo'?S.quiz[q.id]==null:S.quiz[q.id]!=null&&S.quiz[q.id]!==q.a)));if(l.length)h+=`<h2><a href="#${cid(c.n)}">${c.n}　${esc(c.name)}</a></h2>${l.map(q=>quizHTML(q,+/-q(\d+)/.exec(q.id)[1])).join('')}`});
  e.innerHTML=h||`<div class="empty">${f==='bad'?'目前沒有答錯的題目。':'全部都做完了。'}</div>`;quizSum(Q)}

/* ---------- 共用篩選 ---------- */
const F={sa:{ch:0,s:0,st:'all',n:20,one:null},ex:{g:'',y:0,ch:0},mc:{y:0,ch:0,st:'all',n:20}};
const opts=(l,v)=>l.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`).join('');
const chOpts=(L,v)=>opts([[0,'全部章節'],...X.ch.map(c=>[c.n,`${c.n} ${c.name.split('：')[0]}（${L.filter(x=>x.ch===c.n).length}）`]).filter(o=>!/（0）$/.test(o[1]))],v);
const yOpts=(L,v)=>opts([[0,'全部年度'],...[...new Set(L.map(x=>x.y))].sort((a,b)=>b-a).map(y=>[y,`${y} 年`])],v);
const fsel=(p,k,lab,o)=>`<label class="fs"><span>${lab}</span><select class="fld" id="f-${p}-${k}" data-f="${p}.${k}">${o}</select></label>`;
const seg=(p,k,lab,l,v)=>`<div class="seg" role="group" aria-label="${lab}">${l.map(([a,t])=>`<button type="button" data-a="fset" data-f="${p}.${k}" data-v="${a}" aria-pressed="${String(a)===String(v)}">${t}</button>`).join('')}</div>`;
const redrawF=p=>({sa:drawSA,ex:drawEx,mc:drawMC})[p]();
const more=(p,l,n)=>l.length>n?`<p class="mr"><button type="button" class="btn" data-a="fmore" data-p="${p}">再看 ${Math.min(20,l.length-n)} 題（還有 ${l.length-n} 題）</button></p>`:'';

/* ---------- 簡答題 ---------- */
const saSt=q=>S.sa[q.id];
function saHTML(q,o={}){const v=saSt(q),dr=S.draft[q.id]||'';
  return `<article class="sa" id="${o.p||''}${q.id}" data-q="${q.id}"><div class="sat"><span class="lv l${q.s}">${LV[q.s]}</span>${o.ch?chLink(q.ch):''}<span class="sv" data-sv="${q.id}">${v==='y'?'答得出來':v==='n'?'還不熟':''}</span></div><h3>${q.q}</h3><details class="wr"${dr?' open':''}><summary>先寫下自己的答案</summary><textarea class="fld" data-dr="${q.id}" aria-label="我的答案" placeholder="兩三行就好，寫結論、條文和理由">${esc(dr)}</textarea></details><details class="an"><summary>看參考答案</summary><div class="ab"><div class="aa2">${q.a}</div><div class="bs"><b>依據</b>${q.b}</div><div class="gr"><b>評分點</b><ul>${q.g.map(g=>`<li>${g}</li>`).join('')}</ul></div><div class="go sg"><button type="button" class="btn" data-a="saSet" data-q="${q.id}" data-v="y" aria-pressed="${v==='y'}">答得出來</button><button type="button" class="btn" data-a="saSet" data-q="${q.id}" data-v="n" aria-pressed="${v==='n'}">還不熟</button></div></div></details></article>`}
let SA=[];
async function pSA(my){SA=await D('sa');if(my!==seq)return;const f=F.sa;
  main.innerHTML=`<div class="wrap"><h1>簡答題</h1><p class="lead">${SA.length} 題，涵蓋 24 章。題目和參考答案都是本站依可能的考點自己出的，不是歷屆試題。每題先給要背的重點，再給完整解答，附依據和評分點。</p><div class="fbar">${fsel('sa','ch','章節',chOpts(SA,f.ch))}</div>${seg('sa','s','重要性',[[0,'全部'],[3,'必練'],[2,'常考'],[1,'延伸']],f.s)}${seg('sa','st','練習狀態',[['all','不限'],['todo','還沒練'],['n','還不熟'],['y','答得出來']],f.st)}<div class="go"><button type="button" class="btn pri" data-a="saRand">隨機抽一題</button></div><p class="cnt" id="cnt" role="status"></p><div id="fl"></div></div>`;drawSA()}
const saList=()=>{const f=F.sa;return SA.filter(q=>(!f.ch||q.ch===+f.ch)&&(!f.s||q.s===+f.s)&&(f.st==='all'||(f.st==='todo'?!saSt(q):saSt(q)===f.st)))};
function drawSA(){const f=F.sa,l=saList(),e=$('#fl');if(!e)return;const y=SA.filter(q=>saSt(q)==='y').length,n=SA.filter(q=>saSt(q)==='n').length;
  if(f.one){const q=SA.find(x=>x.id===f.one);$('#cnt').textContent=`從符合條件的 ${l.length} 題裡抽出`;e.innerHTML=`${saHTML(q,{ch:1})}<div class="go"><button type="button" class="btn pri" data-a="saRand">換一題</button><button type="button" class="btn" data-a="saAll">回到列表</button></div>`;return}
  $('#cnt').textContent=`符合條件 ${l.length} 題。全部題目裡，答得出來 ${y} 題，還不熟 ${n} 題。`;
  e.innerHTML=l.length?l.slice(0,f.n).map(q=>saHTML(q,{ch:1})).join('')+more('sa',l,f.n):'<div class="empty">沒有符合條件的題目。放寬一個篩選條件再看。</div>'}
async function pSA1(id,my){SA=await D('sa');if(my!==seq)return;const q=SA.find(x=>x.id===id);if(!q)return pSA(my);
  main.innerHTML=`<div class="wrap nar"><a class="lk bk" href="#sa">所有簡答題</a>${saHTML(q,{ch:1})}<div class="go"><a class="btn" href="#${cid(q.ch)}-sa">看第 ${q.ch} 章的簡答題</a></div></div>`}

/* ---------- 申論考題 ---------- */
let EX=[];
const xRow=e=>`<li><a href="#x-${e.id}"><b>${esc(e.t)}</b><small>${esc(e.src)}</small>${S.exam[e.id]?'<em>練過</em>':''}</a></li>`;
async function pExams(my){EX=await D('exams');if(my!==seq)return;const f=F.ex,gs=[...new Set(EX.map(e=>e.g))];
  main.innerHTML=`<div class="wrap"><h1>申論考題</h1><p class="lead">106 到 115 年共 ${EX.length} 題，題目照考選部公布的試題抄錄。每題附本站寫的「擬答」，照國考申論的寫法；另有「拆解與評分點」，用白話說明爭點在哪裡。考選部沒有公布這些題目的標準答案。</p><div class="fbar">${fsel('ex','g','考試',opts([['','全部考試'],...gs.map(g=>[g,`${g}（${EX.filter(e=>e.g===g).length}）`])],f.g))}${fsel('ex','y','年度',yOpts(EX,f.y))}${fsel('ex','ch','章節',chOpts(EX,f.ch))}</div><p class="cnt" id="cnt" role="status"></p><div id="fl"></div></div>`;drawEx()}
function drawEx(){const f=F.ex,e=$('#fl');if(!e)return;const l=EX.filter(x=>(!f.g||x.g===f.g)&&(!+f.y||x.y===+f.y)&&(!+f.ch||x.ch===+f.ch));
  $('#cnt').textContent=`符合條件 ${l.length} 題，練過 ${l.filter(x=>S.exam[x.id]).length} 題。`;let h='';[...new Set(l.map(x=>x.y))].forEach(y=>{h+=`<h2>${y} 年</h2><ul class="xl">${l.filter(x=>x.y===y).map(xRow).join('')}</ul>`});e.innerHTML=h||'<div class="empty">沒有符合條件的題目。放寬一個篩選條件再看。</div>'}
async function pExam1(id,my){EX=await D('exams');if(my!==seq)return;const i=EX.findIndex(e=>e.id===id),e=EX[i];if(!e)return pExams(my);
  const pk='<div class="peek"><button type="button" class="pk" aria-expanded="false">再看一次題目</button><div class="pkq" hidden></div></div>';
  main.innerHTML=`<div class="wrap nar"><a class="lk bk" href="#exams">所有申論題</a><h1 class="h1s">${esc(e.t)}</h1><p class="from">${esc(e.src)}${e.p?`，配分 ${e.p} 分`:''}</p><p>${chLink(e.ch)}</p><section class="exam"><div class="q">${e.q}</div><details class="wr"${S.draft['x-'+id]?' open':''}><summary>先寫自己的答案或架構</summary><textarea class="fld tall" data-dr="x-${id}" aria-label="我的答案" placeholder="先列爭點，再寫條文和結論">${esc(S.draft['x-'+id]||'')}</textarea></details><details class="ans"><summary>看擬答（本站撰寫）</summary>${pk}<div class="body2">${e.a}</div></details><details class="ans"><summary>看白話拆解與評分點</summary>${pk}<div class="body body3">${e.tip}</div></details></section><div class="go"><button type="button" class="btn" data-a="exDone" data-q="${id}" aria-pressed="${!!S.exam[id]}">${S.exam[id]?'已標記練過':'標記為練過'}</button>${i>0?`<a class="btn" href="#x-${EX[i-1].id}">上一題</a>`:''}${i<EX.length-1?`<a class="btn" href="#x-${EX[i+1].id}">下一題</a>`:''}</div></div>`}

/* ---------- 歷屆選擇題 ---------- */
let MC=[];
const mcOK=q=>{const a=S.mc[q.id];return a==null?null:q.a.includes('ABCD'[a])};
function mcHTML(q){const a=S.mc[q.id],done=a!=null,L='ABCD',ok=mcOK(q);
  return `<div class="qz mc" id="${q.id}"><div class="sat"><span>${q.y} 年第 ${q.n} 題</span>${chLink(q.ch)}</div><p>${q.q}</p>${q.o.map((o,k)=>`<button type="button" class="opt${done?(q.a.includes(L[k])?' r':k===a?' x':''):''}" data-a="mans" data-q="${q.id}" data-k="${k}"${done?' disabled':''}><i>${L[k]}</i><span>${o}</span></button>`).join('')}${done?`<div class="fb" role="status"><b class="${ok?'y':'n'}">${ok?'答對了。':''}官方答案是 ${esc(q.a)}。</b><div class="why">${q.why}</div><div><button type="button" class="lk" data-a="magain" data-q="${q.id}">再做一次</button></div></div>`:''}</div>`}
async function pMC(my){MC=await D('mc');if(my!==seq)return;const f=F.mc;
  main.innerHTML=`<div class="wrap"><h1>歷屆選擇題</h1><p class="lead">普考海事保險公證人「海商法概要」106 到 115 年，每年 40 題，共 ${MC.length} 題。題目和答案依考選部公布的版本，解析是本站寫的。</p><div class="fbar">${fsel('mc','y','年度',yOpts(MC,f.y))}${fsel('mc','ch','章節',chOpts(MC,f.ch))}</div>${seg('mc','st','作答狀態',[['all','不限'],['todo','還沒做'],['bad','答錯的'],['ok','答對的']],f.st)}<p class="cnt" id="cnt" role="status"></p><div id="fl"></div><div class="go"><button type="button" class="btn" data-a="mcReset">清掉選擇題作答</button></div></div>`;drawMC()}
function drawMC(){const f=F.mc,e=$('#fl');if(!e)return;const l=MC.filter(q=>(!+f.y||q.y===+f.y)&&(!+f.ch||q.ch===+f.ch)&&(f.st==='all'||(f.st==='todo'?mcOK(q)===null:f.st==='bad'?mcOK(q)===false:mcOK(q)===true)));
  mcCnt(l);e.innerHTML=l.length?l.slice(0,f.n).map(mcHTML).join('')+more('mc',l,f.n):'<div class="empty">沒有符合條件的題目。放寬一個篩選條件再看。</div>';e.L=l}
function mcCnt(l){const e=$('#cnt');if(!e||!l)return;const d=l.filter(q=>S.mc[q.id]!=null);e.textContent=`符合條件 ${l.length} 題，已作答 ${d.length} 題，答對 ${d.filter(mcOK).length} 題。`}
async function pMC1(id,my){MC=await D('mc');if(my!==seq)return;const i=MC.findIndex(q=>q.id===id);if(i<0)return pMC(my);
  main.innerHTML=`<div class="wrap nar"><a class="lk bk" href="#mc">所有選擇題</a>${mcHTML(MC[i])}<div class="go">${i>0?`<a class="btn" href="#${MC[i-1].id}">上一題</a>`:''}${i<MC.length-1?`<a class="btn" href="#${MC[i+1].id}">下一題</a>`:''}</div></div>`}

/* ---------- 考點預測 ---------- */
const PL=['','可以留意','值得準備','優先準備'];
const ptHTML=p=>`<article class="pt2"><h3>${esc(p.t)}</h3><p class="ty">依據：${p.ty.map(esc).join('、')}</p><div class="ptb">${p.h}</div></article>`;
async function pPoints(my){const P=await D('points');if(my!==seq)return;
  main.innerHTML=`<div class="wrap"><h1>考點預測</h1><p class="lead">這 ${P.length} 個考點是本站的預測，不保證會考。判斷依據寫在每一項裡：近十年出現的次數、最近的裁判、學說和實務有沒有爭議、修法有沒有動靜。</p>${[3,2,1].map(s=>{const l=P.filter(p=>p.s===s);return l.length?`<h2>${PL[s]}（${l.length}）</h2>${l.map(p=>ptHTML(p).replace('</article>',`<div class="go"><a class="btn" href="#${cid(p.ch)}">讀第 ${p.ch} 章</a><button type="button" class="btn" data-a="saCh" data-n="${p.ch}">練這章的簡答題</button></div></article>`)).join('')}`:''}).join('')}</div>`}

/* ---------- 首頁 ---------- */
async function pHome(){
  const l=S.last;let part='',rows='';
  X.ch.forEach(c=>{if(c.part!==part){rows+=`${part?'</div></section>':''}<section class="leg"><h2>${esc(c.part.replace(/^第.+?編 /,''))}</h2><div>`;part=c.part}
    rows+=`<a class="crow" href="#${cid(c.n)}"><i class="wp${S.read[c.n]?' d':''}">${c.n}</i><span><b>${esc(c.name)}</b><small>${S.read[c.n]?'已讀':'約 '+c.min+' 分鐘'}</small><p>${esc(c.lead.replace(/\*\*/g,''))}</p></span></a>`});
  main.innerHTML=`<section class="hero" id="hero"><svg id="chart" role="group" aria-label="24 章航線圖"></svg><div class="ht" id="ht"><h1>海商法<br>隨身讀</h1><p>從買賣契約一路讀到海上保險，24 章講解，接上 106 到 115 年的國家考題。</p><p class="hp">${l?`上次讀到第 ${l.ch} 章${l.sec&&secName(l.sec)?'「'+esc(secName(l.sec))+'」':''}。`:'圖上每個圓圈是一章，讀完會塗滿。'}</p><div class="go"><a class="btn pri" href="#${l?(l.sec||cid(l.ch)):'ch01'}">${l?'繼續閱讀':'開始讀第 1 章'}</a><button type="button" class="btn" data-a="search">搜尋</button></div></div></section>
  <div class="wrap"><nav class="ent" aria-label="練習與查詢"><a href="#sa"><b>${X.sa}</b><span>簡答題<small>附答案、依據和評分點</small></span></a><a href="#exams"><b>${X.ex}</b><span>申論考題<small>擬答照國考寫法</small></span></a><a href="#mc"><b>${X.mc}</b><span>歷屆選擇題<small>官方答案，逐題解析</small></span></a><a href="#points"><b>${X.pts}</b><span>考點預測<small>每一點寫出判斷依據</small></span></a><a href="#cases"><b>${X.dec}</b><span>裁判索引<small>標明有沒有讀過原文</small></span></a><a href="#laws"><b>${X.law.length}</b><span>部法規全文<small>點條號就能看</small></span></a></nav><div class="legs">${rows}</div></section></div><p class="small">內容是讀書筆記，不是法律意見。<a href="#about">看資料來源和收錄範圍</a></p></div>`;
  drawChart();if(!cur.ro){cur.ro=new ResizeObserver(()=>{if($('#hero'))drawChart()});cur.ro.observe($('#hero'))}
}
let cw='';
function drawChart(){
  const H=$('#hero'),s=$('#chart'),t=$('#ht');if(!H)return;const W=H.clientWidth,h=H.clientHeight,k=W+'x'+h;if(s.dataset.k===k)return;s.dataset.k=k;
  s.setAttribute('viewBox',`0 0 ${W} ${h}`);const side=W>=820,b=t.getBoundingClientRect(),o=H.getBoundingClientRect();
  const P=[];if(side){const x=b.right-o.left+34;P.push([x+26,-90],[x+40,0],[x-6,h*.2],[x+20,h*.38],[x-14,h*.55],[x+30,h*.74],[x+4,h*.9],[x+46,h+90])}
  else{const y=b.bottom-o.top+22;P.push([W+90,y+14],[W,y+6],[W*.82,y-8],[W*.62,y+8],[W*.44,y-6],[W*.26,y+10],[W*.1,y-4],[-90,y+12])}
  const cr=L=>{let d=`M${L[0]}`;for(let i=0;i<L.length-1;i++){const a=L[i-1]||L[i],b=L[i],c=L[i+1],e=L[i+2]||c;d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}return d};
  const coast=cr(P),land=coast+(side?`L-90 ${h+90}L-90 -90Z`:`L-90 -90L${W+90} -90Z`);
  const isl=side?[[W*.985,h*.98]]:[[W*.99,h*.99]],R=side?54:26;
  const ip=c=>{const L=[];for(let i=0;i<=9;i++){const a=i/9*6.283,r=R*(1+.22*Math.sin(i*2.3+1));L.push([c[0]+r*1.25*Math.cos(a),c[1]+r*Math.sin(a)])}L[9]=L[0];return cr(L)+'Z'};
  const is=isl.map(ip).join(''),bw=side?[128,64]:[64,30];
  const x0=side?b.right-o.left+146:34,x1=W-(side?92:34),y0=side?h*.2:b.bottom-o.top+66,y1=side?h*.84:h-44,V=[];
  for(let r=0;r<3;r++)for(let i=0;i<8;i++){const u=i/7,q=r%2?1-u:u;V.push([x0+(x1-x0)*q,y0+(y1-y0)*r/2+Math.sin(i*1.05+r*2)*(side?h*.035:7)])}
  const last=S.last&&S.last.ch,rr=side?17:13;let svg=`<g aria-hidden="true"><g class="b1" stroke-width="${bw[0]}"><path d="${coast}"/><path d="${is}"/></g><g class="b1c" stroke-width="${bw[0]-2}"><path d="${coast}"/><path d="${is}"/></g><g class="b2" stroke-width="${bw[1]}"><path d="${coast}"/><path d="${is}"/></g><g class="b2c" stroke-width="${bw[1]-2}"><path d="${coast}"/><path d="${is}"/></g><path class="ld" d="${land}"/><path class="ld" d="${is}"/>`;
  const sg=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v)));return Math.hypot(a[0]+t*u-x,a[1]+t*v-y)},far=(x,y)=>V.every((v,i)=>Math.hypot(v[0]-x,v[1]-y)>rr+18&&(!i||sg(x+6,y-5,V[i-1],v)>22));
  if(side){const N=[31,18,46,27,52,39,24,61,33,44,58,21,37,49,29,55,42,36,63,26,48,34,57,40];let n=0;for(let y=h*.07;y<h*.97;y+=h*.148)for(let x=x0-34+(n%2)*31;x<x1+60;x+=83){const X1=x+((n*37)%23)-11,Y=y+((n*53)%19)-9;if(far(X1,Y)&&!labHit(X1,Y,V)&&(X1<W-190||Y<h-150))svg+=`<text class="sd" x="${X1.toFixed(0)}" y="${Y.toFixed(0)}">${N[n%24]}<tspan dy="4" font-size="9">${(n*7)%9+1}</tspan></text>`;n++}}
  svg+=`<path class="rt" d="${cr(V)}"/>`;
  for(let i=1;i<24;i++)if(S.read[i]&&S.read[i+1]){const a=V[i-2]||V[i-1],b=V[i-1],c=V[i],e=V[i+1]||c;svg+=`<path class="rd" d="M${b}C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c}"/>`}
  if(side){let p='';X.ch.forEach((c,i)=>{if(c.part!==p){p=c.part;const q=labPos(V,i);svg+=`<text class="pl" x="${q[0]}" y="${q[1]}" text-anchor="${q[2]}">${esc(c.part.replace(/^第.+?編 /,''))}</text>`}})}
  svg+='</g>';
  X.ch.forEach((c,i)=>{const v=V[i];svg+=`<a href="#${cid(c.n)}" aria-label="第 ${c.n} 章 ${esc(c.name)}${S.read[c.n]?'，已讀':''}" class="wy${S.read[c.n]?' d':''}${last===c.n?' now':''}"><title>第 ${c.n} 章　${esc(c.name)}</title><circle class="hit" cx="${v[0]}" cy="${v[1]}" r="22"/>${last===c.n?`<circle class="rg" cx="${v[0]}" cy="${v[1]}" r="${rr+5}"/>`:''}<circle cx="${v[0]}" cy="${v[1]}" r="${rr}"/><text x="${v[0]}" y="${v[1]+(side?5.5:5)}" font-size="${side?15:13.5}">${c.n}</text></a>`});
  s.innerHTML=svg;
}
const labPos=(V,i)=>{const r=Math.floor(i/8),e=r%2&&i%8<6;return [V[i][0]+(e?18:-18),V[i][1]-29,e?'end':'start']};
const labHit=(x,y,V)=>{let p='';return X.ch.some((c,i)=>{if(c.part===p)return false;p=c.part;const q=labPos(V,i),w=c.part.replace(/^第.+?編 /,'').length*16+14,a=q[2]==='end'?q[0]-w:q[0]-14;return x>a-16&&x<a+w+24&&y>q[1]-24&&y<q[1]+16})};

/* ---------- 我的重點 ---------- */
async function pNotes(){
  const M=S.marks.slice().sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:a.a-b.a),B=S.books.slice().sort();
  main.innerHTML=`<div class="wrap"><h1>我的重點</h1><p class="lead">畫線、筆記和書籤只存在這台裝置的這個瀏覽器，換裝置或清除瀏覽資料就看不到。</p>
  <h2>書籤（${B.length}）</h2>${B.length?B.map(id=>`<div class="card"><b>${esc(secName(id))}</b><div class="bd">第 ${+id.slice(2,4)} 章　${esc(chap(+id.slice(2,4)).name)}</div><div class="go"><a class="btn" href="#${id}">繼續閱讀</a><button type="button" class="btn" data-a="unbook" data-id="${id}">移除</button></div></div>`).join(''):'<div class="empty">還沒有書籤。在每一節標題下按「加書籤」，就會出現在這裡。</div>'}
  <h2>畫線重點（${M.length}）</h2>${M.length?`<div class="seg" role="group" aria-label="依顏色篩選"><button type="button" data-a="mf" data-f="" aria-pressed="true">全部</button>${Object.keys(COL).map(k=>`<button type="button" data-a="mf" data-f="${k}" aria-pressed="false">${COL[k]}</button>`).join('')}<button type="button" data-a="copyAll">複製全部</button></div>${M.map(m=>`<div class="card" data-c="${m.c}"><p><mark class="${m.c}" style="cursor:default">${esc(m.t)}</mark></p>${m.n?`<p>筆記：${esc(m.n)}</p>`:''}<div class="bd">第 ${+m.s.slice(2,4)} 章　${esc(secName(m.s))}</div><div class="go"><a class="btn" href="#${m.s}" data-a="toMark" data-id="${m.id}">回到原文</a><button type="button" class="btn" data-a="unmark" data-id="${m.id}">移除</button></div></div>`).join('')}`:'<div class="empty">還沒有畫線。在章節內文選取文字，就會出現四種顏色可以選。</div>'}</div>`;
}

/* ---------- 法條頁、裁判頁 ---------- */
const dt=s=>s&&s.length===8?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`:s;
async function pLaws(){
  const c=l=>`<a href="#law-${l.p}"><b>${esc(l.n)}</b><small>${l.c} 條，最新異動 ${dt(l.d)}</small></a>`;
  main.innerHTML=`<div class="wrap"><h1>查法條</h1><p class="lead">輸入法規名稱和條號，例如「海商法第 69 條第 3 款」。只打數字就查海商法。</p><form id="lf" class="lf"><input class="fld" id="lq" aria-label="法規和條號" placeholder="海商法第 69 條" autocomplete="off" enterkeyhint="search"><button class="btn pri" type="submit">查詢</button></form><h2>主要法規</h2><div class="lgrid">${X.law.filter(l=>l.m).map(c).join('')}</div><h2>內文也引用的法規</h2><div class="lgrid">${X.law.filter(l=>!l.m).map(c).join('')}</div><p class="small" style="margin-top:20px">條文來自全國法規資料庫的開放資料，2026 年 12 月取得。作答或辦事前，請按「核對官方條文」看最新版本。</p></div>`;
  $('#lf').onsubmit=e=>{e.preventDefault();const q=parseLaw($('#lq').value);if(q&&q.num)openLaw(q.p,q.ref);else if(q)go('law-'+q.p);else toast('找不到這部法規，試試完整名稱')};
}
async function pLaw(p,num,my){const L=LAW[p];if(!L){return pLaws()}const A=await load(`law/${p}.json`);if(my!==seq)return;
  main.innerHTML=`<div class="wrap nar"><a class="lk bk" href="#laws">所有法規</a><h1>${esc(L.n)}</h1><p class="lead">共 ${L.c} 條，最新異動 ${dt(L.d)}</p><form id="af" class="lf"><input class="fld" id="aq" inputmode="text" aria-label="條號" placeholder="輸入條號，例如 ${L.c>68?69:8}" autocomplete="off" enterkeyhint="go"><button class="btn pri" type="submit">跳到</button></form><div>${A.map(a=>`<div class="art" id="a-${a.n}">${(a.c||[]).map(c=>`<h3>${esc(c)}</h3>`).join('')}<b>${lab(a.n)}</b>${artHTML(a.t)}</div>`).join('')}</div></div>`;
  $('#af').onsubmit=e=>{e.preventDefault();const n=normN($('#aq').value);const el=document.getElementById('a-'+n);el?(el.scrollIntoView({block:'center'}),flash(el)):toast('這部法規沒有這一條')};
  if(num){const el=document.getElementById('a-'+num);el&&el.scrollIntoView({block:'center'})}
}
const OK={ok:['ok','讀過原文'],轉載:['md','讀過轉載全文'],轉引:['uv','轉引，未讀原文']};
const okB=d=>`<span class="${OK[d.ok][0]}">${OK[d.ok][1]}</span>`;
const WT={ch:(w)=>[`#${w[1]}`,`第 ${w[2]} 章　${w[3]}`],ex:w=>[`#x-${w[1]}`,`考題　${w[3]}`],mc:w=>[`#${w[1]}`,`選擇題　${w[3]}`],sa:w=>[`#${w[1]}`,`第 ${w[2]} 章簡答題`],pt:()=>['#points','考點預測']};
const whereH=(l,n=99)=>l.length?`<div class="where">${l.slice(0,n).map(w=>{const r=WT[w[0]](w);return `<a href="${r[0]}" data-a="shutGo">${esc(r[1])}</a>`}).join('')}${l.length>n?`<span>另有 ${l.length-n} 處</span>`:''}</div>`:'';
const JUD='https://judgment.judicial.gov.tw/FJUD/default.aspx';
const srcH=d=>`<p class="srcs">${d.u.map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener">看來源${d.u.length>1?' '+(i+1):''}（${esc((/^https?:\/\/([^/]+)/.exec(u)||[])[1]||'')}）</a>`).join('')}<a href="${JUD}" target="_blank" rel="noopener">到司法院裁判書系統查</a></p>`;
async function pCases(my){const L=await D('dec');if(my!==seq)return;const n=k=>L.filter(d=>d.ok===k).length;
  main.innerHTML=`<div class="wrap"><h1>裁判索引</h1><p class="lead">站內引用的 ${L.length} 則裁判。每一則都標明本站讀到什麼程度，引用到報告或書狀前請自己再查一次。</p><div class="seg" role="group" aria-label="查證程度">${[['','全部',L.length],['ok','讀過原文',n('ok')],['轉載','讀過轉載全文',n('轉載')],['轉引','轉引',n('轉引')]].map((x,i)=>`<button type="button" data-a="cf" data-f="${x[0]}" aria-pressed="${!i}">${x[1]}（${x[2]}）</button>`).join('')}</div><ul class="small expl"><li>讀過原文：在司法院系統公開的判決檔讀過。</li><li>讀過轉載全文：在法學網站轉載的全文或理由讀過。</li><li>轉引：只在其他文章或判決裡看到它的見解，還沒讀到原文。</li></ul>${L.map(d=>`<div class="card dc" data-c="${d.ok}"><h3>${esc(d.c)}</h3><p class="bd">${d.d?esc(d.d)+'　':''}${okB(d)}</p><p><b>${esc(d.g)}</b></p>${d.h}${srcH(d)}${d.w.length?`<details><summary>站內哪裡提到（${d.w.length}）</summary>${whereH(d.w)}</details>`:''}</div>`).join('')}</div>`}
async function openCase(k){const L=await D('dec'),j=L.find(d=>d.k===k);if(!j){go('cases');return}const d=$('#dlg');
  d.innerHTML=`<div class="dh"><h2>${esc(j.c)}</h2><button type="button" class="ib" data-a="shut" aria-label="關閉">${I.x}</button></div><div class="db body2" tabindex="-1"><p class="bd">${j.d?esc(j.d)+'　':''}${okB(j)}</p><p><b>${esc(j.g)}</b></p>${j.h}${srcH(j)}<p class="small" style="margin-top:14px">站內提到這則裁判的地方</p>${whereH(j.w,12)}</div><div class="df"><a class="btn" href="#cases" data-a="shutGo">看全部裁判</a></div>`;
  if(!d.open)d.showModal();$('.db',d).scrollTop=0}

/* ---------- 關於本站 ---------- */
async function pAbout(){
  main.innerHTML=`<div class="wrap nar"><div class="body body3"><h1>關於本站</h1>
  <p class="lead">這是一份讀書筆記，<strong>不是法律意見</strong>。遇到真實案件，請找律師、法律扶助基金會或航政主管機關。</p>
  <h3>章節和書的關係</h3><p>章節順序參考許忠信《海商法要義》（元照，2024 年 9 月二版）公開的目錄，方便你一邊讀書一邊對照。本站沒有讀到書的內文，也<strong>沒有收錄書中的文字、圖表或作者見解</strong>。內文裡的說明、例子、表格和擬答，都是依法條、裁判、公約和公開資料另外寫的。要知道作者怎麼說，請直接看書。</p>
  <h3>考題從哪裡來</h3><p>題目和選擇題答案都來自考選部公布的試題與更正答案，範圍是民國 106 到 115 年。</p>
  <figure class="tb c3"><div class="tw"><table><thead><tr><th scope="col">考試</th><th scope="col">科目</th><th scope="col">收錄</th></tr></thead><tbody>
  <tr><th scope="row">司法官、律師二試</th><td data-l="科目">海商法與海洋法（只收海商法的第一、二題）</td><td data-l="收錄">申論 20 題，十年全收</td></tr>
  <tr><th scope="row">普考 海事保險公證人</th><td data-l="科目">海商法概要</td><td data-l="收錄">申論 20 題、選擇 400 題，十年全收</td></tr>
  <tr><th scope="row">司法三等公證人、調查局三等、民間公證人</th><td data-l="科目">商事法裡的海商法題</td><td data-l="收錄">申論 15 題</td></tr>
  <tr><th scope="row">高考、地方特考、升官等、身心障礙特考</th><td data-l="科目">商事法裡的海商法題</td><td data-l="收錄">申論 21 題</td></tr>
  <tr><th scope="row">高考、普考 航運行政、航海技術</th><td data-l="科目">航港法規裡的海商法題</td><td data-l="收錄">申論 10 題</td></tr>
  <tr><th scope="row">普考 海事保險公證人</th><td data-l="科目">海事查勘鑑定裡和海商法、海上保險有關的題目</td><td data-l="收錄">申論 32 題</td></tr>
  <tr><th scope="row">專技高考 甲種引水人</th><td data-l="科目">航政法規裡和引水人責任有關的題目</td><td data-l="收錄">申論 4 題</td></tr></tbody></table></div></figure>
  <h3>沒有收的部分</h3><ul><li>海事查勘鑑定十年都看過，採樣、量油、危險品分類這類純技術題不收。引水人「航政法規」五次考試都看過，避碰規則、商港管理的題目不收。</li><li>驗船師的科目都是船體、輪機等技術科目，港務升資考試也沒有海商法科目，沒有題目可收。兩項都是看 114 年的科目表判斷。</li><li>海洋法、航政管理這類不屬於海商法的題目不收。</li><li>高考法制和地方特考從 113 年起沒有單獨的「商事法」科目，所以沒有那幾年的題目。</li><li>考選部另外公布過部分科目的評分要點，本站沒能打開那些檔案，擬答沒有參考它。</li></ul>
  <h3>哪些是本站自己寫的</h3><ul><li><strong>申論擬答</strong>、<strong>拆解與評分點</strong>、<strong>選擇題解析</strong>：本站撰寫，不是考選部或補習班的標準答案。見解有爭議時，擬答會寫出不同說法再選一說；你可以選另一說，把理由寫足。</li><li><strong>簡答題</strong> ${X.sa} 題和<strong>章末練習</strong> ${X.quiz} 題：本站自己出的練習題，不是歷屆試題。</li><li><strong>考點預測</strong> ${X.pts} 個：依出題次數、近期裁判、學說爭議和修法動態推估，不保證會考。</li></ul>
  <h3>標籤的意思</h3><ul>
  <li><span class="uv">未查證</span>　本站還沒能對照到原始文件的內容，引用前請自己再查。</li>
  <li><span class="ok">讀過原文</span>　在司法院系統公開的判決檔讀過。</li>
  <li><span class="md">讀過轉載全文</span>　在法學網站轉載的全文或理由讀過。</li>
  <li><span class="uv">轉引，未讀原文</span>　只在別的文章或判決裡看到。</li></ul>
  <p>「進階研讀」提到的外國判決只作比較法參考。本站是用公開的摘要或一般介紹整理，沒有讀過判決全文，也不列入裁判索引。</p>
  <h3>現行法、公約和草案分開寫</h3><ul><li>現行海商法是民國 98 年 7 月 8 日修正公布的版本，共 153 條。</li><li>「國際比較」欄講的是國際公約，臺灣沒有簽署，只能當作比較或法理。</li><li>「修法動態」欄講的是交通部 114 年預告的修正草案，<strong>還不是法律</strong>，考試要先答現行法。</li></ul>
  <h3>法條版本</h3><p>條文來自全國法規資料庫的開放資料，2026 年 12 月取得，共 ${X.law.length} 部。每一條都有「核對官方條文」的按鈕。</p>
  <h3>你的紀錄存在哪裡</h3><p>已讀、畫線、筆記、書籤、作答和自己寫的答案，都只存在<strong>這台裝置的這個瀏覽器</strong>，不會傳到別的地方，其他人也看不到。換裝置、用無痕視窗或清除瀏覽資料，就會不見。</p>
  <p><button type="button" class="btn wipe" data-a="wipe">清除我的全部紀錄</button></p>
  <h3>怎麼用</h3><ul><li><strong>畫線</strong>：在章節內文選取文字，按顏色。點已畫的線可以換色、寫筆記或移除。</li><li><strong>挖空</strong>：在章節上方按「挖空」，粗體的關鍵字會遮起來，點一下看答案。</li><li><strong>法條</strong>：點條號直接看條文，可以翻上一條、下一條。</li><li><strong>搜尋</strong>：電腦按 Ctrl K 或 ⌘ K，內容、法條、題目、裁判一起找。</li><li><strong>字級和深色模式</strong>：在右上角。</li></ul></div></div>`;
}
/* ---------- 法條查詢 ---------- */
const lab=n=>{const a=String(n).split('-');return `第 ${a[0]} 條${a[1]?'之 '+a[1]:''}`};
const CNN={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
const cn2n=s=>{if(/^\d+$/.test(s))return +s;let t=0,c=0;for(const ch of s){if(CNN[ch])c=CNN[ch];else if(ch==='十'){t+=(c||1)*10;c=0}else if(ch==='百'){t+=(c||1)*100;c=0}}return t+c};
const normN=s=>{s=String(s).replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\s|第/g,'');const m=/([\d一二三四五六七八九十百]+)(?:條)?(?:(?:之|-|－)([\d一二三四五六七八九十]+))?/.exec(s);return m?cn2n(m[1])+(m[2]?'-'+cn2n(m[2]):''):''};
function parseLaw(q){q=q.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\s/g,'');
  const AL={涉民法:'涉外民事法律適用法',強執法:'強制執行法',民訴法:'民事訴訟法',民訴:'民事訴訟法',消保法:'消費者保護法',動擔法:'動產擔保交易法',國賠法:'國家賠償法'};
  if(/^(第?[\d一二三四五六七八九十百]+條?)/.test(q))q='海商法'+q;
  let n=Object.keys(LAWN).sort((a,b)=>b.length-a.length).find(k=>q.startsWith(k)),r=n&&q.slice(n.length);
  if(!n){const k=Object.keys(AL).find(k=>q.startsWith(k));if(k){n=AL[k];r=q.slice(k.length)}}
  if(!n)return null;
  const D='[\\d一二三四五六七八九十百]+',m=new RegExp(`^第?(${D})條?(?:(?:之|-)(${D}))?(?:第?(${D})項)?(?:第?(${D})款)?`).exec(r);
  if(!m)return{p:LAWN[n],n};const num=cn2n(m[1])+(m[2]?'-'+cn2n(m[2]):'');
  return{p:LAWN[n],n,num,ref:num+(m[3]||m[4]?'.'+(m[3]?cn2n(m[3]):''):'')+(m[4]?'.'+cn2n(m[4]):'')}}
function artHTML(t,x,k){let p=0,h='<div class="at">',L=t.split('\n').map(s=>s.trim()).filter(Boolean);const many=L.filter(l=>!/^([一二三四五六七八九十]+、|[（(][一二三四五六七八九十]+[)）]|\d+[.、])/.test(l)).length>1;let kk=0;
  L.forEach(l=>{const m=/^([一二三四五六七八九十]+)、/.exec(l);
    if(m){kk=cn2n(m[1]);h+=`<p class="k${k&&+k===kk&&(!x||+x===p)?' hit':''}">${esc(l)}</p>`}
    else if(/^([（(][一二三四五六七八九十]+[)）]|\d+[.、])/.test(l))h+=`<p class="m">${esc(l)}</p>`;
    else{p++;kk=0;h+=`<p class="${x&&!k&&+x===p?'hit':''}">${many?`<span class="n">第 ${p} 項</span>`:''}${esc(l)}</p>`}});
  return h+'</div>'}
async function openLaw(p,ref){
  const [num,x,k]=String(ref||'').split('.');let A;try{A=await load(`law/${p}.json`)}catch(e){toast('條文沒有載入成功，請再點一次');return}
  const L=LAW[p],i=Math.max(0,A.findIndex(a=>a.n===num)),a=A[i],d=$('#dlg');
  d.innerHTML=`<div class="dh"><h2>${esc(L.n)}</h2><button type="button" class="ib" data-a="shut" aria-label="關閉">${I.x}</button></div><div class="db" tabindex="-1"><label class="small" for="selA">選擇條號</label><select class="fld" id="selA" style="margin:2px 0 14px">${A.map((q,j)=>`<option value="${q.n}"${j===i?' selected':''}>${lab(q.n)}</option>`).join('')}</select>${(a.c||[]).length?`<p class="small">${esc(a.c.join('　'))}</p>`:''}<b style="color:var(--law);font-size:1.1em">${lab(a.n)}${x?`第 ${x} 項`:''}${k?`第 ${k} 款`:''}</b>${artHTML(a.t,x,k)}</div><div class="df"><button type="button" class="btn" data-a="law" data-p="${p}" data-r="${i?A[i-1].n:''}"${i?'':' disabled hidden'}>上一條</button><button type="button" class="btn" data-a="law" data-p="${p}" data-r="${i<A.length-1?A[i+1].n:''}"${i<A.length-1?'':' disabled hidden'}>下一條</button><a class="btn" target="_blank" rel="noopener" href="https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=${p}&flno=${a.n}">核對官方條文</a><button type="button" class="btn" data-a="full" data-p="${p}" data-r="${a.n}">看整部</button></div>`;
  $('#selA').onchange=e=>openLaw(p,e.target.value);
  if(!d.open)d.showModal();const hit=$('.hit',d);hit&&hit.scrollIntoView({block:'nearest'});
}
/* ---------- 搜尋 ---------- */
let IDX;const plainOf=h=>{const t=document.createElement('template');t.innerHTML=h.replace(/<\/(p|li|h3|h4|td|th|figcaption|summary|div)>/g,'$& ');$$('.lab',t.content).forEach(e=>e.remove());return t.content.textContent.replace(/\s+/g,' ')};
function buildIdx(){return IDX||(IDX=(async()=>{const c=[];for(const m of X.ch){const d=await D(cid(m.n));d.slice(1).forEach(s=>c.push({id:s.id,ch:m.n,n:s.name,t:plainOf(s.html)}))}const l=[];for(const L of X.law.filter(l=>l.m)){const A=await load(`law/${L.p}.json`);A.forEach(a=>l.push({p:L.p,l:L.n,n:a.n,t:a.t.replace(/\s+/g,'')}))}
  const [sa,ex,mc,dc]=await Promise.all([D('sa'),D('exams'),D('mc'),D('dec')]);
  return{c,l,sa:sa.map(q=>({h:q.id,b:plainOf(q.q),t:plainOf(q.a),s:`第 ${q.ch} 章簡答題`})),ex:ex.map(q=>({h:'x-'+q.id,b:q.t,t:plainOf(q.q),s:q.src})),mc:mc.map(q=>({h:q.id,b:'',t:plainOf(q.q+' '+q.o.join(' ')),s:`${q.y} 年第 ${q.n} 題`})),dc:dc.map(d=>({k:d.k,b:d.c,t:d.g+' '+plainOf(d.h),s:''}))}})().catch(e=>{IDX=null;throw e}))}
function openSearch(){const d=$('#sdlg');if(!d.innerHTML){d.innerHTML=`<div class="dh"><input class="fld" id="sq" type="search" aria-label="搜尋" placeholder="搜尋內容、法條、題目、裁判" autocomplete="off" enterkeyhint="search"><button type="button" class="ib" data-a="shut" aria-label="關閉">${I.x}</button></div><div class="db" id="sres" aria-live="polite"></div>`;let t;$('#sq').oninput=()=>{clearTimeout(t);t=setTimeout(doSearch,160)};doSearch()}
  hidePop();if(!d.open)d.showModal();$('#sq').focus();$('#sq').select();buildIdx().catch(()=>{})}
let sn=0;async function doSearch(){const q=$('#sq').value.trim(),e=$('#sres'),my=++sn;
  if(!q){e.innerHTML=`<p class="small">可以打關鍵字，例如「無單放貨」，也可以打「海商法第 69 條」。</p><p class="srh">章節</p>${X.ch.map(c=>`<a class="sr" href="#${cid(c.n)}" data-a="shutGo">第 ${c.n} 章　${esc(c.name)}</a>`).join('')}`;return}
  let h='';const L=parseLaw(q);if(L)h+=`<p class="srh">法條</p><a class="sr" href="#law-${L.p}" ${L.num?`data-a="law" data-p="${L.p}" data-r="${L.ref}"`:'data-a="shutGo"'}><b>${esc(L.n)}${L.num?' '+lab(L.num):''}</b></a>`;
  const w=q.split(/\s+/).filter(Boolean),hit=t=>w.every(k=>t.includes(k));
  X.ch.forEach(c=>{if(hit(c.name))h+=`<a class="sr" href="#${cid(c.n)}" data-a="shutGo"><b>第 ${c.n} 章　${esc(c.name)}</b></a>`});
  e.innerHTML=h+'<p class="small" style="padding:10px 4px">搜尋中…</p>';let G;try{G=await buildIdx()}catch(x){e.innerHTML=h+'<p>內容沒有載入成功，請檢查網路後再試。</p>';return}if(my!==sn)return;
  const snip=t=>{const i=Math.max(0,t.indexOf(w[0]));let s=(i>24?'…':'')+t.slice(Math.max(0,i-24),i+70)+'…';s=esc(s);w.forEach(k=>{s=s.split(esc(k)).join(`<em>${esc(k)}</em>`)});return s};
  const cnt=t=>w.reduce((a,k)=>a+t.split(k).length-1,0);
  const C=G.c.filter(s=>hit(s.n+' '+s.t)).map(s=>({s,k:(hit(s.n)?1000:0)+cnt(s.t)})).sort((a,b)=>b.k-a.k);
  const grp=(t,l,n,f)=>l.length?`<p class="srh">${t}（${l.length}${l.length>n?`，先列 ${n} 筆`:''}）</p>${l.slice(0,n).map(f).join('')}`:'';
  const row=x=>`<a class="sr" href="#${x.h}" data-a="shutGo">${x.b?`<b>${esc(x.b)}</b>`:''}<span>${hit(x.t)||x.t.includes(w[0])?snip(x.t):''}</span><small>${esc(x.s)}</small></a>`,ht=x=>hit(x.b+' '+x.t);
  h+=grp('章節內容',C,24,({s})=>`<a class="sr" href="#${s.id}" data-a="hitGo" data-id="${s.id}"><b>${esc(s.n)}</b><span>${s.t.includes(w[0])?snip(s.t):''}</span><small>第 ${s.ch} 章</small></a>`)
   +grp('簡答題',G.sa.filter(ht),10,row)+grp('申論考題',G.ex.filter(ht),10,row)+grp('歷屆選擇題',G.mc.filter(ht),10,row)
   +grp('裁判',G.dc.filter(ht),10,x=>`<a class="sr" href="#cases" data-case="${esc(x.k)}"><b>${esc(x.b)}</b><span>${snip(x.t)}</span></a>`)
   +grp('條文',G.l.filter(a=>hit(a.t)),20,a=>`<a class="sr" href="#law-${a.p}-${a.n}" data-a="law" data-p="${a.p}" data-r="${a.n}"><b>${esc(a.l)} ${lab(a.n)}</b><span>${snip(a.t)}</span></a>`);
  e.innerHTML=h||'<p>找不到。試試短一點的詞，或換一種說法。</p>';e.dataset.q=w[0]}
let pendingText=null;
function flash(e){e.style.outline='3px solid var(--mag)';e.style.outlineOffset='4px';setTimeout(()=>{e.style.outline='';e.style.outlineOffset=''},1600)}
function findIn(id,t){const b=$(`#${CSS.escape(id)} .body`);if(!b)return;const w=document.createTreeWalker(b,4);let n;while(n=w.nextNode()){if(n.data.includes(t)){let d=n.parentElement.closest('details');while(d){d.open=true;d=d.parentElement.closest('details')}const p=n.parentElement;requestAnimationFrame(()=>{p.scrollIntoView({block:'center'});flash(p)});return}}}

/* ---------- 畫線 ---------- */
const nodesOf=b=>{const w=document.createTreeWalker(b,4),r=[];let n,p=0;while(n=w.nextNode()){r.push([n,p]);p+=n.length}return r};
function offset(b,node,off){if(node.nodeType===1){const c=node.childNodes[off]||null;const N=nodesOf(b);for(const [n,p] of N){if(c?(c===n||c.contains(n)||c.compareDocumentPosition(n)&4):!node.contains(n)&&(node.compareDocumentPosition(n)&4))return p}const l=N[N.length-1];return l?l[1]+l[0].length:0}for(const [n,p] of nodesOf(b))if(n===node)return p+off;return -1}
function paint(b){$$('mark[data-m]',b).forEach(m=>{const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);m.remove();p.normalize()});
  const sid=b.dataset.sid,L=S.marks.filter(m=>m.s===sid);if(!L.length)return;const full=nodesOf(b).map(x=>x[0].data).join('');
  L.forEach(m=>{let a=m.a,e=m.e;if(full.slice(a,e)!==m.t){let best=-1,i=-1;while((i=full.indexOf(m.t,i+1))>=0)if(best<0||Math.abs(i-a)<Math.abs(best-a))best=i;if(best<0)return;a=best;e=best+m.t.length}
    let last;for(const [n,p] of nodesOf(b)){const s=Math.max(a,p),t=Math.min(e,p+n.length);if(s>=t||!n.data.slice(s-p,t-p).trim())continue;let x=n;if(s>p)x=x.splitText(s-p);if(t-s<x.length)x.splitText(t-s);const k=document.createElement('mark');k.className=m.c==='y'?'':m.c;k.dataset.m=m.id;x.parentNode.insertBefore(k,x);k.appendChild(x);last=k}
    if(last&&m.n)last.classList.add('has')})}
let sel=null;
function readSel(){const s=getSelection();if(!s.rangeCount||s.isCollapsed)return null;const r=s.getRangeAt(0);const el=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement;const b=el&&el.closest('.body[data-sid]');if(!b)return null;
  let a=offset(b,r.startContainer,r.startOffset),e=b.contains(r.endContainer)?offset(b,r.endContainer,r.endOffset):nodesOf(b).reduce((q,x)=>x[1]+x[0].length,0);if(a<0||e<=a)return null;
  const full=nodesOf(b).map(x=>x[0].data).join('');while(/\s/.test(full[a]||''))a++;while(e>a&&/\s/.test(full[e-1]))e--;if(e<=a)return null;return{b,a,e,t:full.slice(a,e),rect:r.getBoundingClientRect()}}
function hidePen(){$('#pen').hidden=true}
function showPen(q){sel=q;const p=$('#pen');p.innerHTML=Object.keys(COL).map(k=>`<button type="button" data-c="${k}" aria-label="畫${COL[k]}"><span class="dot ${k}"></span></button>`).join('')+'<button type="button" data-c="copy">複製</button>';p.hidden=false;
  const w=p.offsetWidth,h=p.offsetHeight;if(matchMedia('(pointer:coarse)').matches){p.style.left=(innerWidth-w)/2+'px';p.style.top='';p.style.bottom=(innerWidth<760?72:18)+'px'}else{p.style.bottom='';p.style.left=Math.max(8,Math.min(innerWidth-w-8,q.rect.left+q.rect.width/2-w/2))+'px';const t=q.rect.top-h-10;p.style.top=(t>112?t:Math.min(innerHeight-h-8,q.rect.bottom+10))+'px'}}
function addMark(q,c){S.pen=c;const o=S.marks.filter(m=>m.s===q.b.dataset.sid&&m.a<q.e&&m.e>q.a);let a=q.a,e=q.e,n='';if(o.length){o.forEach(m=>{a=Math.min(a,m.a);e=Math.max(e,m.e);if(m.n)n+=(n?'\n':'')+m.n});S.marks=S.marks.filter(m=>!o.includes(m))}
  const full=nodesOf(q.b).map(x=>x[0].data).join('');S.marks.push({id:'m'+Date.now().toString(36)+Math.floor(Math.random()*1e3),s:q.b.dataset.sid,a,e,t:full.slice(a,e),c,n});save();getSelection().removeAllRanges();hidePen();paint(q.b);toast('已加入「我的重點」')}
let penMode=false,st;
document.addEventListener('selectionchange',()=>{clearTimeout(st);st=setTimeout(()=>{if(down)return;const q=readSel();if(q){if(penMode&&!matchMedia('(pointer:coarse)').matches)addMark(q,S.pen);else showPen(q)}else setTimeout(()=>{if(getSelection().isCollapsed)hidePen()},300)},250)});
let down=false;document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')down=true;if(!e.target.closest('#pop,[data-a=secs],[data-a=pen],#sizeBtn,#bMore,mark'))hidePop()});
document.addEventListener('pointerup',()=>{if(!down)return;down=false;setTimeout(()=>{const q=readSel();if(q&&!q.b.closest('dialog')){if(penMode)addMark(q,S.pen);else showPen(q)}},10)});
$('#pen').addEventListener('pointerdown',e=>e.preventDefault());
$('#pen').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sel)return;if(b.dataset.c==='copy'){copy(sel.t);hidePen();getSelection().removeAllRanges()}else addMark(sel,b.dataset.c)});
async function copy(t){try{await navigator.clipboard.writeText(t);toast('已複製')}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();toast(ok?'已複製':'這個瀏覽器不讓網頁複製，請手動選取')}}

/* ---------- 浮出選單 ---------- */
const pop=$('#pop');let popFor=null;
function hidePop(){pop.hidden=true;popFor=null;$('#sizeBtn').setAttribute('aria-expanded','false')}
function showPop(btn,html){if(popFor===btn){hidePop();return}pop.innerHTML=html;pop.hidden=false;popFor=btn;const r=btn.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left))+'px';let t=r.bottom+6;if(t+h>innerHeight-10)t=Math.max(10,r.top-h-6);pop.style.top=t+'px'}
function markPop(el){const m=S.marks.find(x=>x.id===el.dataset.m);if(!m)return;popFor=null;showPop(el,`<div class="row" style="flex-wrap:wrap">${Object.keys(COL).map(k=>`<button type="button" data-a="recolor" data-id="${m.id}" data-c="${k}" class="${m.c===k?'on':''}" aria-label="改成${COL[k]}"><span class="dot ${k}"></span></button>`).join('')}<button type="button" data-a="unmark" data-id="${m.id}">移除</button></div><textarea id="mn" aria-label="筆記" placeholder="寫一句自己的話">${esc(m.n||'')}</textarea><button type="button" class="btn pri" data-a="saveNote" data-id="${m.id}">存筆記</button>`)}

/* ---------- 點擊 ---------- */
const setTheme=()=>{const d=document.documentElement,now=getComputedStyle(d).colorScheme.includes('dark');S.theme=now?'light':'dark';d.dataset.reader=S.theme;save()};
const repaintAll=()=>$$('.body[data-sid]').forEach(paint);
const A={
  closeSide,retry:route,search:openSearch,lookup:()=>{const s=cur.sec&&$(`#${CSS.escape(cur.sec)}`);const L=s?[...new Map($$('.lw',s).map(b=>[b.dataset.law+b.dataset.ref,b])).values()]:[];showPop($('[data-a=lookup]'),`${L.length?`<div class="small" style="padding:4px 10px">這一節的條文</div>${L.slice(0,30).map(b=>`<button type="button" class="li" data-law="${b.dataset.law}" data-ref="${b.dataset.ref}">${esc(LAW[b.dataset.law].n)}　${esc(b.textContent)}</button>`).join('')}`:''}<button type="button" class="li" data-a="goLaws">查其他條文</button>`)},
  goLaws:()=>go('laws'),
  part(b){const p=b.dataset.p;S.shut[p]=!S.shut[p];save();b.parentElement.classList.toggle('shut',S.shut[p]);b.setAttribute('aria-expanded',String(!S.shut[p]))},
  subs(b){const e=$('#subs'+b.dataset.n);e.hidden=!e.hidden;b.setAttribute('aria-expanded',String(!e.hidden))},
  secs(b){showPop(b,chap(cur.ch).secs.map((s,i)=>{const id=`${cid(cur.ch)}-s${i+1}`;return`<a class="li" href="#${id}" data-a="popGo"${id===cur.sec?' aria-current="true"':''}><i>${s[0]}</i>${esc(s[1])}</a>`}).join('')+TAIL.map(t=>`<a class="li" href="#${cid(cur.ch)}-${t[0]}" data-a="popGo"${`${cid(cur.ch)}-${t[0]}`===cur.sec?' aria-current="true"':''}><i></i>${t[1]}</a>`).join(''))},
  popGo(b,e){e.preventDefault();hidePop();go(b.getAttribute('href').slice(1))},
  hide(b){S.hide=!S.hide;save();document.body.classList.toggle('hideb',S.hide);b.setAttribute('aria-pressed',String(S.hide));$$('.blank.shown').forEach(x=>x.classList.remove('shown'));blanksA11y();toast(S.hide?'關鍵字已遮起來，點一下看答案':'關鍵字全部顯示')},
  pen(b){const fine=!matchMedia('(pointer:coarse)').matches;showPop(b,`<div style="padding:4px 8px">${fine?'選一個顏色，接著選取的文字會直接畫上。':'選取文字後，下方會出現顏色。先選一個常用色：'}</div><div class="row">${Object.keys(COL).map(k=>`<button type="button" data-a="penC" data-c="${k}" class="${penMode&&S.pen===k?'on':''}" aria-label="${COL[k]}"><span class="dot ${k}"></span></button>`).join('')}${penMode?'<button type="button" data-a="penOff">收筆</button>':''}</div>`)},
  penC(b){S.pen=b.dataset.c;save();const fine=!matchMedia('(pointer:coarse)').matches;penMode=fine;$('[data-a=pen]').setAttribute('aria-pressed',String(fine));hidePop();toast(fine?`${COL[S.pen]}畫線中，選取文字就會畫上`:'選取文字後按顏色就會畫上')},
  penOff(){penMode=false;$('[data-a=pen]').setAttribute('aria-pressed','false');hidePop()},
  book(b){const id=b.dataset.id,i=S.books.indexOf(id);i<0?S.books.push(id):S.books.splice(i,1);save();b.setAttribute('aria-pressed',String(i<0));$('span',b).textContent=i<0?'已加書籤':'加書籤';toast(i<0?'已加入「我的重點」':'已移除書籤')},
  unbook(b){S.books=S.books.filter(x=>x!==b.dataset.id);save();pNotes()},
  unmark(b){S.marks=S.marks.filter(x=>x.id!==b.dataset.id);save();hidePop();cur.page==='notes'?pNotes():repaintAll();toast('已移除')},
  recolor(b){const m=S.marks.find(x=>x.id===b.dataset.id);m.c=b.dataset.c;save();hidePop();repaintAll()},
  saveNote(b){const m=S.marks.find(x=>x.id===b.dataset.id);m.n=$('#mn').value.trim();save();hidePop();repaintAll();toast('筆記已存')},
  toMark(b){const m=S.marks.find(x=>x.id===b.dataset.id);let n=0;const f=()=>{const k=$(`mark[data-m="${m.id}"]`);if(!k)return false;let d=k.closest('details');while(d){d.open=true;d=d.parentElement.closest('details')}k.scrollIntoView({block:'center'});k.classList.add('flash');setTimeout(()=>k.classList.remove('flash'),1500);return true};setTimeout(()=>{const t=setInterval(()=>{if(f()||++n>20)clearInterval(t)},150)},100)},
  mf(b){$$('[data-a=mf]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.card[data-c]').forEach(c=>c.hidden=!!b.dataset.f&&c.dataset.c!==b.dataset.f)},
  cf(b){$$('[data-a=cf]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('.dc').forEach(c=>c.hidden=!!b.dataset.f&&c.dataset.c!==b.dataset.f)},
  copyAll(){copy(S.marks.map(m=>`第 ${+m.s.slice(2,4)} 章 ${secName(m.s)}\n${m.t}${m.n?'\n筆記：'+m.n:''}`).join('\n\n'))},
  read(b){const n=b.dataset.n;S.read[n]=!S.read[n];save();b.textContent=S.read[n]?'已讀完，點一下取消':'標記為已讀';sideHTML();onScroll();toast(S.read[n]?`第 ${n} 章已讀`:'已取消')},
  ans(b){S.quiz[b.dataset.q]=+b.dataset.k;save();redrawQ(b.dataset.q)},
  again(b){delete S.quiz[b.dataset.q];save();redrawQ(b.dataset.q)},
  async redo(b){const Q=await D('quiz');Q.filter(q=>q.ch===+b.dataset.n).forEach(q=>delete S.quiz[q.id]);save();$('#cq').innerHTML=Q.filter(x=>x.ch===cur.ch).map((x,i)=>quizHTML(x,i+1)).join('')},
  async qf(b){$$('[data-a=qf]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawQ(b.dataset.f,await D('quiz'))},
  async redoAll(b){if(!arm(b,'再按一次，清掉全部作答'))return;S.quiz={};save();pQuiz(seq)},
  mans(b){S.mc[b.dataset.q]=+b.dataset.k;save();redrawM(b.dataset.q)},
  magain(b){delete S.mc[b.dataset.q];save();redrawM(b.dataset.q)},
  mcReset(b){if(!arm(b,'再按一次，清掉 400 題作答'))return;S.mc={};save();pMC(seq)},
  mcCh(b){F.mc={y:0,ch:+b.dataset.n,st:'all',n:20};go('mc')},
  saCh(b){F.sa={ch:+b.dataset.n,s:0,st:'all',n:20,one:null};go('sa')},
  saSet(b){const id=b.dataset.q,v=S.sa[id]===b.dataset.v?null:b.dataset.v;v?S.sa[id]=v:delete S.sa[id];save();
    $$(`[data-a=saSet][data-q="${id}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===v)));$$(`[data-sv="${id}"]`).forEach(x=>x.textContent=v==='y'?'答得出來':v==='n'?'還不熟':'')},
  saRand(){const l=saList(),o=l.filter(q=>q.id!==F.sa.one);if(!o.length){toast(l.length?'符合條件的只有這一題':'沒有符合條件的題目');return}F.sa.one=o[Math.floor(Math.random()*o.length)].id;drawSA();const e=$('#cnt');e&&e.scrollIntoView({block:'center'})},
  saAll(){F.sa.one=null;drawSA()},
  exDone(b){const q=b.dataset.q;S.exam[q]?delete S.exam[q]:S.exam[q]=1;save();b.setAttribute('aria-pressed',String(!!S.exam[q]));b.textContent=S.exam[q]?'已標記練過':'標記為練過'},
  fset(b){const [p,k]=b.dataset.f.split('.');F[p][k]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;F[p].n=20;if(p==='sa')F.sa.one=null;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));redrawF(p)},
  fmore(b){const p=b.dataset.p,y=scrollY;F[p].n+=20;redrawF(p);scrollTo(0,y)},
  wipe(b){if(!arm(b,'再按一次，全部清除'))return;try{localStorage.removeItem(KEY)}catch(e){}Object.assign(S,{read:{},marks:[],books:[],quiz:{},mc:{},exam:{},sa:{},draft:{},last:null});save();sideHTML();b.textContent='已清除';toast('紀錄已清除')},
  shut(b){b.closest('dialog').close()},
  shutGo(b,e){e.preventDefault();$$('dialog[open]').forEach(d=>d.close());go(b.getAttribute('href').slice(1))},
  hitGo(b,e){e.preventDefault();pendingText=$('#sres').dataset.q;$('#sdlg').close();go(b.dataset.id)},
  law(b,e){e.preventDefault();openLaw(b.dataset.p,b.dataset.r)},
  full(b){$$('dialog[open]').forEach(d=>d.close());go(`law-${b.dataset.p}-${b.dataset.r}`)},
  size(b){S.size=+b.dataset.v;save();document.documentElement.style.setProperty('--fs',S.size+'px');$$('[data-a=size]').forEach(x=>x.setAttribute('aria-current',String(x===b)))},
};
async function redrawM(id){MC=await D('mc');const e=document.getElementById(id),q=MC.find(x=>x.id===id);if(e&&q)e.outerHTML=mcHTML(q);const l=$('#fl');if(l)mcCnt(l.L)}
let armed;function arm(b,t){if(armed===b){armed=null;return true}armed=b;const o=b.textContent;b.textContent=t;setTimeout(()=>{if(armed===b){armed=null;b.textContent=o}},4000);return false}
document.addEventListener('click',e=>{
  const bl=e.target.closest('.hideb .blank');if(bl&&!bl.classList.contains('shown')){e.preventDefault();bl.classList.add('shown');bl.setAttribute('aria-label',bl.textContent);return}
  const l=e.target.closest('[data-law]');if(l){e.preventDefault();hidePop();openLaw(l.dataset.law,l.dataset.ref);return}
  const j=e.target.closest('[data-case]');if(j){e.preventDefault();openCase(j.dataset.case);return}
  const pk=e.target.closest('.pk');if(pk){const q=pk.nextElementSibling;if(!q.innerHTML)q.innerHTML=pk.closest('.exam').querySelector('.q').innerHTML;q.hidden=!q.hidden;pk.setAttribute('aria-expanded',String(!q.hidden));pk.textContent=q.hidden?'再看一次題目':'收起題目';return}
  const mk=e.target.closest('mark[data-m]');if(mk&&getSelection().isCollapsed){markPop(mk);return}
  const a=e.target.closest('[data-a]');if(a&&A[a.dataset.a]){A[a.dataset.a](a,e);return}
  const h=e.target.closest('a[href^="#"]');if(h&&h.id!=='skip'&&(h.getAttribute('href')===location.hash)){e.preventDefault();route()}
  if(e.target.classList.contains('dlg'))e.target.close();
});
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f&&e.target.tagName==='SELECT'){const [p,k]=f.split('.');F[p][k]=e.target.value;F[p].n=20;if(p==='sa')F.sa.one=null;redrawF(p)}});
let dT;document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.dr;if(!k)return;const v=e.target.value;v.trim()?S.draft[k]=v:delete S.draft[k];clearTimeout(dT);dT=setTimeout(save,400)});
addEventListener('pagehide',save);
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
  if(e.key==='Escape'){hidePop();hidePen();if($('#side').classList.contains('open'))closeSide()}
  if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('blank')){e.preventDefault();e.target.click()}
});
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
$('#menuBtn').onclick=openSide;$('#bMenu').onclick=openSide;$('#scrim').onclick=closeSide;$('#findBtn').onclick=openSearch;$('#themeBtn').onclick=setTheme;
$('#sizeBtn').onclick=()=>{const b=$('#sizeBtn'),c=S.size||17;showPop(b,`<div class="small" style="padding:4px 10px">字級</div><div class="row">${[16,18,20,22].map(v=>`<button type="button" class="li" style="width:52px;justify-content:center;font-size:${v}px" data-a="size" data-v="${v}" aria-label="${v} 級" aria-current="${v===c}">字</button>`).join('')}</div>`);b.setAttribute('aria-expanded',String(!pop.hidden))};
$('#bMore').onclick=()=>showPop($('#bMore'),PAGES.filter(p=>!['sa','exams','laws'].includes(p[0])).map(x=>`<a class="li" href="#${x[0]}" data-a="popGo">${x[1]}</a>`).join(''));
addEventListener('scroll',()=>{onScroll();if(popFor&&!pop.contains(document.activeElement))hidePop()},{passive:true});addEventListener('resize',()=>{hidePop();applySide()});
addEventListener('hashchange',route);
D('index').then(d=>{X=d[0];X.law.forEach(l=>{LAW[l.p]=l;LAWN[l.n]=l.p});applySide();sideHTML();route()}).catch(e=>{console.error(e);main.innerHTML='<div class="wrap"><h1>網站沒有載入成功</h1><p>請檢查網路後重新整理。</p></div>'});
})();
