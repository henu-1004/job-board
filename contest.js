/* 채용 / 대회 / 부업 모드 전환. people.json의 contests·sidegigs 플래그로 버튼을 열고, data/<P>/contests.json · sidegigs.json을 읽는다. app.js의 P, $, esc, dday, MISS를 그대로 쓴다. */
(function(){
const CATS=['IT·해커톤','창업·지원사업','지자체·기관 공모','디자인·영상','글쓰기·수기','음악','운동','기타'];
const CST=['관심','참가함','제출함','패스'],CICON={'관심':'⭐','참가함':'🙋','제출함':'📤','패스':'⏭️'};
const CKEY='contest-status-'+P,MKEY='jobboard-mode-'+P;let cs=JSON.parse(localStorage.getItem(CKEY)||'{}');
let C=[],CA=null,ctab='open',asOf=null,CTOPSRC=null,ctopOpen=localStorage.getItem('contestboard-top')!=='0';const box=$('contest');
let hasContests=false,hasSidegigs=false,hasBenefits=false;
function cn(j,i){const d=dday(j.deadline);return{...j,_i:i,_id:j.id||j.url||('c'+i),_d:d,_g:({S:0,A:1,B:2}[j.grade]??3),_closed:d!==null&&d<0,
 _hay:[j.title,j.host,j.category,j.prize,j.eligibility,j.reason,j.recommend_reason,j.source].join(' ').toLowerCase()}}
function dl(d,s){return d===null?esc(s||'기한 미기재'):d<0?'마감':d===0?'오늘 마감':d===1?'내일 마감':'D-'+d}
function dcls(d){return d!==null&&d>=0&&d<=1?'urgent':d!==null&&d>=2&&d<=3?'soon':'dd'}
function hideArchControls(){const arch=ctab==='arch';$('csort').style.display=$('cst').style.display=arch?'none':'';if($('crec'))$('crec').parentElement.style.display=arch?'none':''}
function shell(){box.innerHTML=`<nav class="ctabs"><button type="button" data-ct="open" class="on">진행 중</button><button type="button" data-ct="arch">지난 대회</button></nav>
<div class="cfil"><input id="cq" type="search" placeholder="대회명·주최·상금 검색">
<div class="row"><select id="cgrade"><option value="">전체 등급</option><option>S</option><option>A</option><option>B</option></select>
<select id="ccat"><option value="">전체 분야</option>${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
<select id="cst"><option value="">전체 상태</option><option value="none">미분류</option>${CST.map(s=>`<option>${s}</option>`).join('')}</select>
<select id="csort"><option value="dl">마감 임박순</option><option value="grade">등급순</option></select></div>
<label><input type="checkbox" id="crec"> 👍 추천만 보기</label></div>
<section id="ctop5"></section>
<main id="clist"></main>`;
 ['cgrade','ccat','cst','csort','crec'].forEach(id=>$(id).addEventListener('input',crender));let t;$('cq').addEventListener('input',()=>{clearTimeout(t);t=setTimeout(crender,200)});
 box.querySelector('.ctabs').addEventListener('click',e=>{const b=e.target.closest('[data-ct]');if(!b)return;ctab=b.dataset.ct;box.querySelectorAll('[data-ct]').forEach(x=>x.classList.toggle('on',x===b));hideArchControls();
  if(ctab==='arch'&&!CA){$('clist').textContent='지난 대회 불러오는 중…';fetch('data/'+P+'/contests-archive.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{items:[]}).then(d=>{CA=(d.items||[]).map((j,i)=>({...cn(j,1e4+i),_ca:j.closed_at||'',_ar:j.archive_reason||''}));crender()}).catch(()=>{CA=[];crender()})}else crender()});
 $('clist').addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b)return;const c=e.target.closest('[data-ci]');const j=C.find(x=>x._i===+c.dataset.ci);if(!j)return;
  const s=b.dataset.cs;if(cs[j._id]===s)delete cs[j._id];else cs[j._id]=s;localStorage.setItem(CKEY,JSON.stringify(cs));crender()});
 $('ctop5').addEventListener('click',e=>{if(e.target.closest('.toph')){ctopOpen=!ctopOpen;localStorage.setItem('contestboard-top',ctopOpen?'1':'0');renderCTop();return}
  const row=e.target.closest('.ti5');if(!row||e.target.closest('a'))return;cgoTo(+row.dataset.ci)})}
function match(j){const q=$('cq').value.trim().toLowerCase(),g=$('cgrade').value,c=$('ccat').value;return(!g||j.grade===g)&&(!c||j.category===c)&&(!q||j._hay.includes(q))}
function card(j){const f=[['주최',j.host],['분야',j.category],['상금',j.prize],['마감',j.deadline],['참가 자격',j.eligibility],['지역 제한',j.region_limit],['출처',j.source],['추천 이유',j.reason]].filter(([k,v])=>v&&!MISS.test(String(v)));
 return `<div class="card" id="cc${j._i}" data-ci="${j._i}"><div class="top"><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b ${dcls(j._d)}">${dl(j._d,j.deadline)}</span><span class="b cat">${esc(j.category||'기타')}</span>${j.new_today?'<span class="b new">📌 신규</span>':''}${j.recommended?'<span class="b rec">👍 추천</span>':''}${cs[j._id]?'<span class="b">'+CICON[cs[j._id]]+' '+esc(cs[j._id])+'</span>':''}</div>
 ${j.recommended&&j.recommend_reason?'<div class="recr">👍 '+esc(j.recommend_reason)+'</div>':''}
 <div class="ti"><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(j.title)} ↗</a></div>
 <dl>${f.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <div class="st">${CST.map(s=>`<button type="button" data-cs="${s}" class="${cs[j._id]===s?'on':''}">${s}</button>`).join('')}</div></div>`}
function cautoWhy(j){const p=[j.grade+'급'];if(j.recommended)p.push('추천');if(j._d!==null)p.push(j._d===0?'오늘 마감':j._d===1?'내일 마감':'D-'+j._d);if(j.new_today)p.push('신규');return p.join('·')}
function ctopList(){const ok=j=>!j._closed&&!['패스','제출함'].includes(cs[j._id]);
 if(CTOPSRC&&CTOPSRC.length){const L=[];for(const t of CTOPSRC){const k=t.link||t.url||t.id;const j=C.find(x=>x.url===k||x.id===k||x._id===k);if(j&&ok(j)&&!L.some(y=>y.j===j))L.push({j,why:t.why||cautoWhy(j)})}if(L.length)return L.slice(0,5)}
 return C.filter(j=>ok(j)&&j._d!==null&&j._d>=2).sort((a,b)=>((b.recommended?1:0)-(a.recommended?1:0))||(a._g-b._g)||((a._d??1e4)-(b._d??1e4))).slice(0,5).map(j=>({j,why:cautoWhy(j)}))}
function renderCTop(){const el=$('ctop5');if(!el)return;if(ctab==='arch'){el.hidden=true;el.innerHTML='';return}
 const L=ctopList();el.hidden=!L.length;if(!L.length){el.innerHTML='';return}
 el.innerHTML=`<button type="button" class="toph">🔥 오늘 꼭 볼 TOP ${L.length} <span>${ctopOpen?'접기 ▲':'펼치기 ▼'}</span></button>`+(ctopOpen?L.map(({j,why},n)=>{const d=j._d;
  return `<div class="ti5" data-ci="${j._i}"><span class="rk">${n+1}</span><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b ${dcls(d)}">${dl(d,j.deadline)}</span>
 <div class="rm"><div class="rt"><b>${esc(j.title)}</b>${j.new_today?' 📌':''}${j.recommended?' 👍':''}</div><div class="rs why">${esc(why)}</div></div>
 <a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`}).join(''):'')}
function cgoTo(i){const j=C.find(x=>x._i===i);if(!j)return;if(ctab!=='open'){ctab='open';box.querySelectorAll('[data-ct]').forEach(x=>x.classList.toggle('on',x.dataset.ct==='open'));hideArchControls();crender()}
 const vis=()=>$('clist').querySelector('[data-ci="'+i+'"]');
 if(!vis()){$('cq').value='';$('cgrade').value='';$('ccat').value='';$('cst').value='';if($('crec'))$('crec').checked=false;crender()}
 const el=vis();if(el){el.style.contentVisibility='visible';el.scrollIntoView({block:'start'});requestAnimationFrame(()=>requestAnimationFrame(()=>el.scrollIntoView({block:'start'})));setTimeout(()=>{el.scrollIntoView({block:'start'});el.style.contentVisibility=''},350);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1500)}}
function crender(){const el=$('clist');if(!el)return;renderCTop();
 if(ctab==='arch'){if(!CA)return;const L=[...C.filter(j=>j._closed),...CA].filter(match);const G={};
  L.forEach(j=>{const m=String(j.deadline||j._ca).match(/(\d{4})-(\d{2})/);const k=m?`${m[1]}년 ${+m[2]}월`:'기한 미상';(G[k]=G[k]||[]).push(j)});const ks=Object.keys(G).sort().reverse();
  el.innerHTML=`<p class="ainfo">지난 대회 ${L.length}건 (마감 지난 대회는 자동으로 여기로 옮겨져요)</p>`+(ks.length?ks.map(k=>`<h3 class="mon">${k} <small>${G[k].length}건</small></h3>`+G[k].sort((a,b)=>String(b.deadline).localeCompare(String(a.deadline))).map(j=>
  `<div class="rowc closedrow"><span class="b g-${esc(j.grade)}">${esc(j.grade||'-')}</span><div class="rm"><div class="rt"><b>${esc(j.title)}</b>${cs[j._id]?' '+CICON[cs[j._id]]:''}</div><div class="rs">${esc(j.category||'')} · 마감 ${esc(j.deadline||'-')}${j.prize?' · '+esc(j.prize):''}</div></div><a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`).join('')).join(''):'<div class="empty">📭 아직 지난 대회가 없어요</div>');return}
 const st=$('cst').value,so=$('csort').value,rc=$('crec')&&$('crec').checked;
 const L=C.filter(j=>!j._closed&&match(j)&&(!rc||j.recommended)&&(!st||(st==='none'?!cs[j._id]:cs[j._id]===st)))
  .sort(so==='grade'?(a,b)=>a._g-b._g||(a._d??1e4)-(b._d??1e4):(a,b)=>(a._d??1e4)-(b._d??1e4)||a._g-b._g);
 el.innerHTML=L.length?L.map(card).join(''):(C.some(j=>!j._closed)?'<p>조건에 맞는 대회가 없어요.</p>':'<div class="empty">📭 지금 진행 중인 대회가 없어요</div>')}
function info(){const O=C.filter(j=>!j._closed),g=k=>O.filter(j=>j.grade===k).length,w=O.filter(j=>j._d!==null&&j._d<=7).length,r=O.filter(j=>j.recommended).length;
 $('cinfo').innerHTML=`<div>마지막 업데이트: ${asOf?esc(new Date(asOf).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}))+' (KST)':'알 수 없음'}</div><div>진행 중 ${O.length}건 · S${g('S')} / A${g('A')} / B${g('B')} · 👍 추천 ${r} · 7일 내 마감 ${w}</div>`}

const SST=['관심','지원함','패스'],SICON={'관심':'⭐','지원함':'📨','패스':'⏭️'};
const SKEY='sidegig-status-'+P;let ss=JSON.parse(localStorage.getItem(SKEY)||'{}');
let S=[],SA=null,stab='open',sasOf=null,STOPSRC=null,stopOpen=localStorage.getItem('sidegigboard-top')!=='0';const sbox=$('sidegig');
function sn(j,i){const raw=j.deadline_now||j.deadline||'';const d=dday(raw);const plat=j.source||j.company||'';
 return{...j,_i:i,_id:j.job_id||j.id||j.url||('s'+i),_d:d,_g:({S:0,A:1,B:2}[j.grade]??3),_closed:(j.status&&j.status!=='open')||(d!==null&&d<0),
  _plat:plat,_sal:j.salary||'',_hay:[j.title,plat,j.company,j.reason,j.caution,j.salary,j.stack,j.desc,j['한줄설명']].join(' ').toLowerCase()}}
function sshell(){if(!sbox)return;sbox.innerHTML=`<nav class="ctabs"><button type="button" data-st="open" class="on">진행 중</button><button type="button" data-st="arch">지난 부업</button></nav>
<div class="cfil"><input id="sq" type="search" placeholder="제목·플랫폼·이유 검색">
<div class="row"><select id="sgrade"><option value="">전체 등급</option><option>S</option><option>A</option><option>B</option></select>
<select id="ssrc"><option value="">전체 플랫폼</option></select>
<select id="sst"><option value="">전체 상태</option><option value="none">미분류</option>${SST.map(s=>`<option>${s}</option>`).join('')}</select>
<select id="ssort"><option value="dl">마감 임박순</option><option value="grade">등급순</option></select></div></div>
<section id="stop5"></section>
<main id="slist"></main>`;
 [...new Set(S.map(j=>j._plat).filter(Boolean))].sort().forEach(p=>$('ssrc').add(new Option(p,p)));
 ['sgrade','ssrc','sst','ssort'].forEach(id=>$(id).addEventListener('input',srender));let t;$('sq').addEventListener('input',()=>{clearTimeout(t);t=setTimeout(srender,200)});
 sbox.querySelector('.ctabs').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;stab=b.dataset.st;sbox.querySelectorAll('[data-st]').forEach(x=>x.classList.toggle('on',x===b));$('ssort').style.display=$('sst').style.display=stab==='arch'?'none':'';
  if(stab==='arch'&&!SA){$('slist').textContent='지난 부업 불러오는 중…';fetch('data/'+P+'/sidegigs-archive.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{items:[]}).then(d=>{SA=(d.items||[]).map((j,i)=>({...sn(j,2e4+i),_ca:j.closed_at||'',_ar:j.archive_reason||''}));srender()}).catch(()=>{SA=[];srender()})}else srender()});
 $('slist').addEventListener('click',e=>{const b=e.target.closest('[data-ss]');if(!b)return;const c=e.target.closest('[data-si]');const j=S.find(x=>x._i===+c.dataset.si);if(!j)return;
  const s=b.dataset.ss;if(ss[j._id]===s)delete ss[j._id];else ss[j._id]=s;localStorage.setItem(SKEY,JSON.stringify(ss));srender()});
 $('stop5').addEventListener('click',e=>{if(e.target.closest('.toph')){stopOpen=!stopOpen;localStorage.setItem('sidegigboard-top',stopOpen?'1':'0');renderSTop();return}
  const row=e.target.closest('.ti5');if(!row||e.target.closest('a'))return;sgoTo(+row.dataset.si)})}
function smatch(j){const q=$('sq').value.trim().toLowerCase(),g=$('sgrade').value,c=$('ssrc').value;return(!g||j.grade===g)&&(!c||j._plat===c)&&(!q||j._hay.includes(q))}
function scard(j){const f=[['플랫폼',j._plat],['수입·기간',j._sal],['마감',j.deadline_now||j.deadline],['추천 이유',j.reason],['주의',j.caution]].filter(([k,v])=>v&&!MISS.test(String(v)));
 return `<div class="card" data-si="${j._i}"><div class="top"><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b ${dcls(j._d)}">${dl(j._d,j.deadline_now||j.deadline)}</span>${j._plat?'<span class="b cat">'+esc(j._plat)+'</span>':''}${j.new_today?'<span class="b new">📌 신규</span>':''}${ss[j._id]?'<span class="b">'+SICON[ss[j._id]]+' '+esc(ss[j._id])+'</span>':''}</div>
 <div class="ti"><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(j.title)} ↗</a></div>
 <dl>${f.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <div class="st">${SST.map(s=>`<button type="button" data-ss="${s}" class="${ss[j._id]===s?'on':''}">${s}</button>`).join('')}</div></div>`}
function sautoWhy(j){const p=[j.grade+'급'];if(j._d!==null)p.push(j._d===0?'오늘 마감':j._d===1?'내일 마감':'D-'+j._d);if(j.new_today)p.push('신규');return p.join('·')}
function stopList(){const ok=j=>!j._closed&&!['패스','지원함'].includes(ss[j._id]);
 if(STOPSRC&&STOPSRC.length){const L=[];for(const t of STOPSRC){const k=t.link||t.url||t.id||t.job_id;const j=S.find(x=>x.url===k||x.link===k||x.job_id===k||x.id===k||x._id===k);if(j&&ok(j)&&!L.some(y=>y.j===j))L.push({j,why:t.why||sautoWhy(j)})}if(L.length)return L.slice(0,5)}
 const sc=j=>({S:30,A:20,B:10}[j.grade]||0)+(j._d!==null&&j._d>=0&&j._d<=7?10-j._d:0)+(j.new_today?5:0);
 return S.filter(ok).map(j=>({j,s:sc(j)})).sort((a,b)=>b.s-a.s||((a.j._d??1e4)-(b.j._d??1e4))).slice(0,5).map(x=>({j:x.j,why:sautoWhy(x.j)}))}
function renderSTop(){const el=$('stop5');if(!el)return;if(stab==='arch'){el.hidden=true;el.innerHTML='';return}
 const L=stopList();el.hidden=!L.length;if(!L.length){el.innerHTML='';return}
 el.innerHTML=`<button type="button" class="toph">🔥 오늘 꼭 볼 TOP ${L.length} <span>${stopOpen?'접기 ▲':'펼치기 ▼'}</span></button>`+(stopOpen?L.map(({j,why},n)=>{const d=j._d;
  return `<div class="ti5" data-si="${j._i}"><span class="rk">${n+1}</span><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b ${dcls(d)}">${dl(d,j.deadline_now||j.deadline)}</span>
 <div class="rm"><div class="rt"><b>${esc(j.title)}</b>${j.new_today?' 📌':''}</div><div class="rs why">${esc(why)}</div></div>
 <a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`}).join(''):'')}
function sgoTo(i){const j=S.find(x=>x._i===i);if(!j)return;if(stab!=='open'){stab='open';sbox.querySelectorAll('[data-st]').forEach(x=>x.classList.toggle('on',x.dataset.st==='open'));$('ssort').style.display=$('sst').style.display='';srender()}
 const vis=()=>$('slist').querySelector('[data-si="'+i+'"]');
 if(!vis()){$('sq').value='';$('sgrade').value='';$('ssrc').value='';$('sst').value='';srender()}
 const el=vis();if(el){el.style.contentVisibility='visible';el.scrollIntoView({block:'start'});requestAnimationFrame(()=>requestAnimationFrame(()=>el.scrollIntoView({block:'start'})));setTimeout(()=>{el.scrollIntoView({block:'start'});el.style.contentVisibility=''},350);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1500)}}
function srender(){const el=$('slist');if(!el)return;renderSTop();
 if(stab==='arch'){if(!SA)return;const L=[...S.filter(j=>j._closed),...SA].filter(smatch);const G={};
  L.forEach(j=>{const m=String(j.deadline_now||j.deadline||j._ca).match(/(\d{4})-(\d{2})/);const k=m?`${m[1]}년 ${+m[2]}월`:'기한 미상';(G[k]=G[k]||[]).push(j)});const ks=Object.keys(G).sort().reverse();
  el.innerHTML=`<p class="ainfo">지난 부업 ${L.length}건 (마감 지난 건은 자동으로 여기로 옮겨져요)</p>`+(ks.length?ks.map(k=>`<h3 class="mon">${k} <small>${G[k].length}건</small></h3>`+G[k].sort((a,b)=>String(b.deadline||'').localeCompare(String(a.deadline||''))).map(j=>
  `<div class="rowc closedrow"><span class="b g-${esc(j.grade)}">${esc(j.grade||'-')}</span><div class="rm"><div class="rt"><b>${esc(j.title)}</b>${ss[j._id]?' '+SICON[ss[j._id]]:''}</div><div class="rs">${esc(j._plat||'')} · ${esc(j._sal||'')} · 마감 ${esc(j.deadline_now||j.deadline||'-')}</div></div><a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`).join('')).join(''):'<div class="empty">📭 아직 지난 부업이 없어요</div>');return}
 const st=$('sst').value,so=$('ssort').value;
 const L=S.filter(j=>!j._closed&&smatch(j)&&(!st||(st==='none'?!ss[j._id]:ss[j._id]===st)))
  .sort(so==='grade'?(a,b)=>a._g-b._g||(a._d??1e4)-(b._d??1e4):(a,b)=>(a._d??1e4)-(b._d??1e4)||a._g-b._g);
 el.innerHTML=L.length?L.map(scard).join(''):(S.some(j=>!j._closed)?'<p>조건에 맞는 부업이 없어요.</p>':'<div class="empty">📭 지금 진행 중인 부업이 없어요</div>')}
function sinfo(){const O=S.filter(j=>!j._closed),g=k=>O.filter(j=>j.grade===k).length,w=O.filter(j=>j._d!==null&&j._d<=7).length;
 $('cinfo').innerHTML=`<div>마지막 업데이트: ${sasOf?esc(new Date(sasOf).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}))+' (KST)':'알 수 없음'}</div><div>진행 중 ${O.length}건 · S${g('S')} / A${g('A')} / B${g('B')} · 7일 내 마감 ${w}</div>`}

/* ───── 🏛️ 지원사업 모드 (data/<P>/benefits.json) ───── */
const BST=['관심','확인함','신청함','패스'],BICON={'관심':'⭐','확인함':'👀','신청함':'✅','패스':'⏭️'};
const BAPT={'개인':'ind','회사':'corp','개인→회사':'both'},BSB={'확정':'ok','예상':'est','미확정':'unk'},BTM={'지금 바로':0,'회사 문의':1,'2027 예정':2,'조건부·주거':3};
const BKEY=id=>'benefit-status-'+id;
let B=[],BA=null,btab='open',basOf=null,BTOPSRC=null,btopOpen=localStorage.getItem('benefitboard-top')!=='0';const bbox=$('benefit');
function bstat(id){return localStorage.getItem(BKEY(id))||''}
function bset(id,v){if(v)localStorage.setItem(BKEY(id),v);else localStorage.removeItem(BKEY(id))}
function bn(j,i){const d=dday(j.deadline);return{...j,_i:i,_id:j.id||('b'+i),_d:d,_g:({S:0,A:1,B:2}[j.grade]??3),_t:(BTM[j.timing]??9),
 _hay:[j.title,j.category,j.applicant_type,j.status_badge,j.timing,j.benefit,j.reason,j.check_needed,j.overlap,j.how_to,j.what,j.deadline,j.note].join(' ').toLowerCase()}}
function bshell(){if(!bbox)return;
 bbox.innerHTML=`<nav class="ctabs"><button type="button" data-bt="open" class="on">진행 중·예정</button><button type="button" data-bt="arch">지난·종료</button></nav>
<div class="cfil"><input id="bq" type="search" placeholder="사업명·혜택·확인 요건 검색">
<div class="row"><select id="bapt"><option value="">전체 주체</option><option>개인</option><option>회사</option><option>개인→회사</option></select>
<select id="btm"><option value="">전체 시점</option><option>지금 바로</option><option value="2027 예정">2027·예정</option><option>조건부·주거</option><option>회사 문의</option></select>
<select id="bsb"><option value="">전체 상태</option><option>확정</option><option>예상</option><option>미확정</option></select></div>
<div class="row"><select id="bmy"><option value="">전체 내 상태</option><option value="none">미분류</option>${BST.map(s=>`<option>${s}</option>`).join('')}</select>
<select id="bsort"><option value="pri">우선순위순</option><option value="dl">마감 임박순</option><option value="name">가나다순</option></select></div></div>
<section id="btop5"></section><main id="blist"></main>`;
 ['bapt','btm','bsb','bmy','bsort'].forEach(id=>$(id).addEventListener('input',bcrender));let t;$('bq').addEventListener('input',()=>{clearTimeout(t);t=setTimeout(bcrender,200)});
 bbox.querySelector('.ctabs').addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;btab=b.dataset.bt;bbox.querySelectorAll('[data-bt]').forEach(x=>x.classList.toggle('on',x===b));
  ['bmy','bsort','bsb'].forEach(x=>$(x).style.display=btab==='arch'?'none':'');
  if(btab==='arch'&&!BA){$('blist').textContent='지난 지원사업 불러오는 중…';fetch('data/'+P+'/benefits-archive.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{items:[]}).then(d=>{BA=(d.items||[]).map((j,i)=>({...bn(j,3e4+i),_ca:j.closed_at||'',_ar:j.archive_reason||''}));bcrender()}).catch(()=>{BA=[];bcrender()})}else bcrender()});
 $('blist').addEventListener('click',e=>{const c=e.target.closest('[data-bi]');if(!c)return;const j=B.find(x=>x._i===+c.dataset.bi);if(!j)return;
  const sb=e.target.closest('[data-bs]');if(sb){const s=sb.dataset.bs;bset(j._id,bstat(j._id)===s?'':s);bcrender();return}
  if(e.target.closest('a'))return;
  if(e.target.closest('.bfold')){open.has(j._id)?open.delete(j._id):open.add(j._id);bcrender()}});
 $('btop5').addEventListener('click',e=>{if(e.target.closest('.toph')){btopOpen=!btopOpen;localStorage.setItem('benefitboard-top',btopOpen?'1':'0');renderBTop();return}
  const row=e.target.closest('.ti5');if(!row||e.target.closest('a'))return;bgoTo(+row.dataset.bi)})}
function bmatch(j){const q=$('bq').value.trim().toLowerCase(),a=$('bapt').value,tm=$('btm').value,s=$('bsb').value;
 return(!a||j.applicant_type===a)&&(!tm||j.timing===tm)&&(!s||j.status_badge===s)&&(!q||j._hay.includes(q))}
function bcard(j){const st=bstat(j._id),op=open.has(j._id);
 const f=[['금액·혜택',j.benefit],['신청 주체',j.applicant_type],['시기·마감',j.deadline],['판단 근거',j.reason]].filter(([k,v])=>v&&!MISS.test(String(v)));
 return `<div class="card" id="bc${j._i}" data-bi="${j._i}"><div class="top"><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b sb-${BSB[j.status_badge]||'unk'}">${esc(j.status_badge)}</span><span class="b apt-${BAPT[j.applicant_type]||'ind'}">${esc(j.applicant_type)}</span><span class="b tm">${esc(j.timing)}</span>${j.category?'<span class="b cat">'+esc(j.category)+'</span>':''}${st?'<span class="b myb">'+BICON[st]+' '+esc(st)+'</span>':''}</div>
 <div class="ti"><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(j.title)} ↗</a></div>
 <dl>${f.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 ${op?`<div class="bdet"><ol class="b8">`+
  `<li><b>사업명·지원 내용</b> ${esc(j.what||j.title)}</li>`+
  `<li><b>금액·혜택</b> ${esc(j.benefit)}</li>`+
  `<li><b>판단 근거</b> ${esc(j.reason)}</li>`+
  `<li><b>추가 확인 요건</b> ${esc(j.check_needed)}</li>`+
  `<li><b>신청 기간·마감</b> ${esc(j.deadline)}</li>`+
  `<li><b>신청 방법·공식 링크</b> ${esc(j.how_to)} <a href="${esc(j.url)}" target="_blank" rel="noopener">공식 안내 열기 ↗</a></li>`+
  `<li><b>중복 수혜 여부</b> ${esc(j.overlap)}</li>`+
  `<li><b>개인/회사 신청</b> ${esc(j.applicant_type)} 신청</li></ol>${j.note?'<div class="bnote">※ '+esc(j.note)+'</div>':''}</div>`:''}
 <button type="button" class="fold bfold">${op?'필수 8항목 접기 ▲':'필수 8항목 자세히 ▼'}</button>
 <div class="st">${BST.map(s=>`<button type="button" data-bs="${s}" class="${st===s?'on':''}">${s}</button>`).join('')}</div></div>`}
function bautoWhy(j){const p=[];if(j.grade==='S')p.push('S급');p.push(j.status_badge);if(j.timing)p.push(j.timing);return p.join('·')}
function btopList(){const ok=j=>!['패스','신청함'].includes(bstat(j._id));
 if(BTOPSRC&&BTOPSRC.length){const L=[];for(const t of BTOPSRC){const k=t.id||t.link||t.url;const j=B.find(x=>x.id===k||x._id===k||x.url===k);if(j&&ok(j)&&!L.some(y=>y.j===j))L.push({j,why:t.why||bautoWhy(j)})}if(L.length)return L.slice(0,5)}
 return B.filter(ok).sort((a,b)=>a._g-b._g||a._t-b._t).slice(0,5).map(j=>({j,why:bautoWhy(j)}))}
function renderBTop(){const el=$('btop5');if(!el)return;if(btab==='arch'){el.hidden=true;el.innerHTML='';return}
 const L=btopList();el.hidden=!L.length;if(!L.length){el.innerHTML='';return}
 el.innerHTML=`<button type="button" class="toph">🔥 지금 우선 확인 TOP ${L.length} <span>${btopOpen?'접기 ▲':'펼치기 ▼'}</span></button>`+(btopOpen?L.map(({j,why},n)=>
  `<div class="ti5" data-bi="${j._i}"><span class="rk">${n+1}</span><span class="b g-${esc(j.grade)}">${esc(j.grade)}</span><span class="b sb-${BSB[j.status_badge]||'unk'}">${esc(j.status_badge)}</span>
 <div class="rm"><div class="rt"><b>${esc(j.title)}</b></div><div class="rs why">${esc(why)}</div></div>
 <a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`).join(''):'')}
function bgoTo(i){const j=B.find(x=>x._i===i);if(!j)return;if(btab!=='open'){btab='open';bbox.querySelectorAll('[data-bt]').forEach(x=>x.classList.toggle('on',x.dataset.bt==='open'));['bmy','bsort','bsb'].forEach(x=>$(x).style.display='');bcrender()}
 const vis=()=>$('blist').querySelector('[data-bi="'+i+'"]');
 if(!vis()){$('bq').value='';$('bapt').value='';$('btm').value='';$('bsb').value='';$('bmy').value='';bcrender()}
 const el=vis();if(el){el.style.contentVisibility='visible';el.scrollIntoView({block:'start'});requestAnimationFrame(()=>requestAnimationFrame(()=>el.scrollIntoView({block:'start'})));setTimeout(()=>{el.scrollIntoView({block:'start'});el.style.contentVisibility=''},350);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1500)}}
function bcrender(){const el=$('blist');if(!el)return;renderBTop();
 if(btab==='arch'){const L=BA||[];el.innerHTML=`<p class="ainfo">지난·종료 지원사업 ${L.length}건</p>`+(L.length?L.map(j=>
  `<div class="rowc closedrow"><span class="b g-${esc(j.grade||'B')}">${esc(j.grade||'-')}</span><div class="rm"><div class="rt"><b>${esc(j.title)}</b></div><div class="rs">${esc(j.category||'')} · ${esc(j.deadline||'')}${j._ar?' · '+esc(j._ar):''}</div></div><a class="rl" href="${esc(j.url)}" target="_blank" rel="noopener">↗</a></div>`).join(''):'<div class="empty">📭 아직 종료·보관된 지원사업이 없어요</div>');return}
 const st=$('bmy').value,so=$('bsort').value;
 const L=B.filter(j=>bmatch(j)&&(!st||(st==='none'?!bstat(j._id):bstat(j._id)===st)))
  .sort(so==='name'?(a,b)=>a.title.localeCompare(b.title,'ko'):so==='dl'?((a,b)=>((a._d===null?1e5:a._d<0?9e4:a._d)-(b._d===null?1e5:b._d<0?9e4:b._d))||a._g-b._g):((a,b)=>a._g-b._g||a._t-b._t||a.title.localeCompare(b.title,'ko')));
 el.innerHTML=L.length?L.map(bcard).join(''):'<p>조건에 맞는 지원사업이 없어요.</p>'}
function binfo(){const g=k=>B.filter(j=>j.grade===k).length,c=s=>B.filter(j=>j.status_badge===s).length;
 $('cinfo').innerHTML=`<div>마지막 업데이트: ${basOf?esc(new Date(basOf).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}))+' (KST)':'알 수 없음'}</div><div>지원사업 ${B.length}건 · S${g('S')} / A${g('A')} / B${g('B')} · 확정 ${c('확정')} / 예상 ${c('예상')} / 미확정 ${c('미확정')}</div>`}

function setMode(m){if(m==='contest'&&!hasContests)m='job';if(m==='sidegig'&&!hasSidegigs)m='job';if(m==='benefit'&&!hasBenefits)m='job';
 window.MODE=m;localStorage.setItem(MKEY,m);const con=m==='contest',side=m==='sidegig',ben=m==='benefit',extra=con||side||ben;
 $('m-job').classList.toggle('on',!extra);$('m-job').setAttribute('aria-pressed',!extra);
 if($('m-con')){$('m-con').classList.toggle('on',con);$('m-con').setAttribute('aria-pressed',con)}
 if($('m-side')){$('m-side').classList.toggle('on',side);$('m-side').setAttribute('aria-pressed',side)}
 if($('m-ben')){$('m-ben').classList.toggle('on',ben);$('m-ben').setAttribute('aria-pressed',ben)}
 document.body.classList.toggle('cmode',extra);document.body.classList.toggle('smode',side);document.body.classList.toggle('bmode',ben);
 box.hidden=!con;if(sbox)sbox.hidden=!side;if(bbox)bbox.hidden=!ben;$('cinfo').hidden=!extra;$('updated').hidden=$('counts').hidden=extra;document.querySelector('.vt').style.display=extra?'none':'';
 const h=document.querySelector('header h1'),ttl=con?'대회 보드':side?'부업 보드':ben?'지원사업 보드':'채용 공고 보드';h.textContent=ttl;
 document.title=document.title.replace(/채용 공고 보드|대회 보드|부업 보드|지원사업 보드/,ttl);
 const u=new URL(location.href);if(con)u.searchParams.set('m','contest');else if(side)u.searchParams.set('m','sidegig');else if(ben)u.searchParams.set('m','benefit');else u.searchParams.delete('m');history.replaceState(null,'',u);
 if(con){info();crender()}if(side){sinfo();srender()}if(ben){binfo();bcrender()}}

fetch('data/people.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(L=>{
 const person=L.find(x=>x.id===P)||{};hasContests=!!person.contests;hasSidegigs=!!person.sidegigs;hasBenefits=!!person.benefits;
 if(!hasContests&&!hasSidegigs&&!hasBenefits)return Promise.reject('no extra modes');
 const tasks=[];
 if(hasContests)tasks.push(fetch('data/'+P+'/contests.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{asOf=d.as_of||null;C=(d.items||[]).map(cn);CTOPSRC=Array.isArray(d.top5)?d.top5:null;return 'c'}).catch(()=>{hasContests=false;C=[];CTOPSRC=null;return null}));
 if(hasSidegigs)tasks.push(fetch('data/'+P+'/sidegigs.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{sasOf=d.as_of||null;S=(d.items||[]).map(sn);STOPSRC=Array.isArray(d.top5)?d.top5:null;return 's'}).catch(()=>{hasSidegigs=false;S=[];STOPSRC=null;return null}));
 if(hasBenefits)tasks.push(fetch('data/'+P+'/benefits.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{basOf=d.as_of||null;B=(d.items||[]).map(bn);BTOPSRC=Array.isArray(d.top5)?d.top5:null;return 'b'}).catch(()=>{hasBenefits=false;B=[];BTOPSRC=null;return null}));
 return Promise.all(tasks)}).then(()=>{
 if(!hasContests&&!hasSidegigs&&!hasBenefits)return;
 if(hasContests){shell();info()}
 if(hasSidegigs)sshell();
 if(hasBenefits)bshell();
 $('modes').hidden=false;if($('m-con'))$('m-con').hidden=!hasContests;if($('m-side'))$('m-side').hidden=!hasSidegigs;if($('m-ben'))$('m-ben').hidden=!hasBenefits;
 $('m-job').onclick=()=>setMode('job');if(hasContests)$('m-con').onclick=()=>setMode('contest');if(hasSidegigs)$('m-side').onclick=()=>setMode('sidegig');if(hasBenefits)$('m-ben').onclick=()=>setMode('benefit');
 const want=new URLSearchParams(location.search).get('m')||localStorage.getItem(MKEY);
 if(want==='contest'&&hasContests)setMode('contest');else if(want==='sidegig'&&hasSidegigs)setMode('sidegig');else if(want==='benefit'&&hasBenefits)setMode('benefit');else setMode('job')}).catch(()=>{});
})();
