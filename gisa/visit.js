// 방문 수: 하루에 한 번만 세고, 화면에 [data-visit] 요소가 있으면 숫자를 채운다.
// 세는 기능이 있으면 제보·합격 소식 기능(fb.js)도 불러온다.
// 세는 기능이 없는 곳(예: github.io 사본)에서는 조용히 아무것도 하지 않는다.
(function(){
var api=new URL('api/visit',document.currentScript.src).href,K='jpc-visit-day',
day=new Date(Date.now()+9*3600e3).toISOString().slice(0,10),seen=null;
try{seen=localStorage.getItem(K)}catch(e){}
fetch(api,{method:seen===day?'GET':'POST'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
if(typeof d.total!=='number')return;
try{localStorage.setItem(K,d.day)}catch(e){}
var f=document.createElement('script');f.src=new URL('fb.js',api.replace('api/visit','')).href;document.body.appendChild(f);
var el=document.querySelector('[data-visit]');if(!el)return;
el.innerHTML='오늘 <b>'+d.today.toLocaleString('ko-KR')+'</b>명 · 지금까지 <b>'+d.total.toLocaleString('ko-KR')+'</b>명이 다녀갔습니다';el.hidden=false
}).catch(function(){});
})();
