// 틀린 곳 알리기 · 합격 소식 알리기 · 명예의 전당. visit.js 가 받는 곳이 있을 때만 불러온다.
(function(){
var base=new URL('api/',document.currentScript.src).href;
var css='.fbar{max-width:1000px;margin:0 auto;padding:18px 18px 40px;display:flex;gap:8px 18px;flex-wrap:wrap;justify-content:center;font:14.5px/1.5 "Noto Sans KR",system-ui,sans-serif;border-top:1px solid var(--line,#e1e5ec)}'
+'.fbar button{background:none;border:0;padding:8px 4px;min-height:40px;color:var(--mute,#555d6b);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
+'.fbar button:hover{color:var(--acc,#2459c4)}'
+'dialog.fb{border:1px solid var(--line,#e1e5ec);border-radius:16px;padding:22px;width:min(460px,calc(100vw - 28px));background:var(--bg,#fff);color:var(--ink,#111);font:16px/1.6 "Noto Sans KR",system-ui,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.3)}'
+'dialog.fb::backdrop{background:rgba(0,0,0,.45)}'
+'dialog.fb h2{font-size:20px;margin:0 0 4px;font-weight:800;line-height:1.3}'
+'dialog.fb p{margin:0 0 12px;color:var(--mute,#555d6b);font-size:14.5px}'
+'dialog.fb label{display:block;font-weight:700;font-size:14.5px;margin:10px 0 4px}'
+'dialog.fb input,dialog.fb select,dialog.fb textarea{width:100%;box-sizing:border-box;min-height:44px;padding:9px 11px;border:1px solid var(--line,#e1e5ec);border-radius:8px;background:var(--bg,#fff);color:var(--ink,#111);font:inherit}'
+'dialog.fb textarea{min-height:120px;resize:vertical}'
+'dialog.fb .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
+'dialog.fb .msg{min-height:1.6em;margin:10px 0 0;font-weight:700;color:var(--bad,#c8231b)}'
+'dialog.fb .msg.ok{color:var(--ok,#0f7a43)}'
+'dialog.fb .act{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}'
+'dialog.fb .act button{min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid var(--line,#e1e5ec);background:var(--bg,#fff);color:var(--ink,#111);font:inherit;font-weight:700;cursor:pointer}'
+'dialog.fb .act button[type=submit]{background:var(--acc,#2459c4);border-color:var(--acc,#2459c4);color:#fff}'
+'dialog.fb .act button:disabled{opacity:.6;cursor:default}'
+'dialog.fb :focus-visible{outline:3px solid var(--acc,#2459c4);outline-offset:2px}'
+'.hall ul{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}'
+'.hall li{border:1px solid var(--line,#e1e5ec);border-radius:12px;padding:12px 14px}'
+'.hall li b{display:block}.hall li span{display:block;color:var(--acc,#2459c4);font-size:13.5px;font-weight:700}.hall li q{display:block;color:var(--mute,#555d6b);font-size:14.5px;quotes:none;margin-top:2px}'
+'@media print{.fbar{display:none}}';
var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);

// 문제은행에서 지금 풀고 있는 문제 번호(있을 때만). 문제은행이 body 에 적어 둔다.
function curQ(){var d=document.body.dataset;return d.view==='quiz'&&d.q?d.q:''}
function page(){return location.pathname+location.hash.slice(0,60)}

var FORMS={
report:{title:'틀린 곳 알리기',lead:'문제, 정답, 해설, 노트에서 틀리거나 이상한 곳을 알려 주세요. 확인하고 고치겠습니다.',send:'보내기',done:'고맙습니다. 확인하고 고치겠습니다.',
 html:function(){var q=curQ();return (q?'<p>지금 보는 문제('+q+')가 함께 전달됩니다.</p>':'')+'<label for="fb-body">어디가 어떻게 틀렸나요?</label><textarea id="fb-body" name="body" maxlength="1000" required></textarea>'},
 data:function(f){return {body:f.body.value,qid:curQ(),page:page()}}},
hall:{title:'합격 소식 알리기',lead:'합격하셨다면 알려 주세요. 확인한 뒤 첫 화면 명예의 전당에 올립니다. 실명·수험번호 같은 개인정보는 적지 마세요.',send:'보내기',done:'축하합니다! 확인한 뒤 명예의 전당에 올리겠습니다.',
 html:function(){return '<label for="fb-name">닉네임</label><input id="fb-name" name="name" maxlength="20" required autocomplete="off">'
 +'<label for="fb-round">회차</label><input id="fb-round" name="round" maxlength="20" required placeholder="예: 2027년 1회" autocomplete="off">'
 +'<label for="fb-exam">합격한 시험</label><select id="fb-exam" name="exam"><option>필기 합격</option><option>최종 합격</option></select>'
 +'<label for="fb-msg">한마디 (선택)</label><input id="fb-msg" name="msg" maxlength="80" autocomplete="off">'},
 data:function(f){return {name:f.name.value,round:f.round.value,exam:f.exam.value,msg:f.msg.value}}}};

function open(kind){
 var F=FORMS[kind],d=document.createElement('dialog');d.className='fb';
 d.innerHTML='<form method="dialog"><h2>'+F.title+'</h2><p>'+F.lead+'</p>'+F.html()
 +'<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
 +'<div class="msg" role="status"></div><div class="act"><button type="button" value="x">닫기</button><button type="submit">'+F.send+'</button></div></form>';
 document.body.appendChild(d);
 var f=d.querySelector('form'),m=d.querySelector('.msg'),sub=d.querySelector('[type=submit]');
 d.querySelector('[value=x]').onclick=function(){d.close()};
 d.addEventListener('close',function(){d.remove()});
 f.addEventListener('submit',function(e){e.preventDefault();
  var o=F.data(f);o.website=f.website.value;sub.disabled=true;m.className='msg';m.textContent='보내는 중…';
  fetch(base+kind,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)})
  .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
  .then(function(r){if(!r.ok)throw new Error(r.j&&r.j.error||'보내지 못했습니다.');
   m.className='msg ok';m.textContent=F.done;sub.hidden=true;
   [].forEach.call(f.querySelectorAll('input,select,textarea'),function(x){x.disabled=true})})
  .catch(function(err){sub.disabled=false;m.textContent=(err&&err.message&&!/fetch|JSON|token/i.test(err.message))?err.message:'보내지 못했습니다. 잠시 뒤 다시 해 주세요.'})});
 d.showModal();
}

var bar=document.createElement('footer');bar.className='fbar';
bar.innerHTML='<button type="button" data-k="report">틀린 곳 알리기</button><button type="button" data-k="hall">합격 소식 알리기</button>';
bar.addEventListener('click',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-k');if(k)open(k)});
document.body.appendChild(bar);

// 첫 화면: 승인된 합격 소식이 있으면 명예의 전당을 보여 준다
var box=document.querySelector('[data-hall]');
if(box)fetch(base+'hall').then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j||!j.list||!j.list.length)return;var ul=box.querySelector('ul');
 j.list.forEach(function(x){var li=document.createElement('li'),b=document.createElement('b'),sp=document.createElement('span');
  b.textContent=x.name;sp.textContent=x.exam;li.appendChild(sp);li.appendChild(b);
  if(x.msg){var q=document.createElement('q');q.textContent=x.msg;li.appendChild(q)}ul.appendChild(li)});
 box.hidden=false}).catch(function(){});
})();
