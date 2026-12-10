---
title: "지적 한 번이 규칙이 되기까지 — 내 AI 세팅의 세 흐름"
date: 2026-12-11 00:50:00 +0900
category: ai
order: 3
summary: "AI에게 한 지적이 기록을 거쳐 규칙과 훅이 되는 길, 에이전트에게 맡긴 태스크가 완료가 되는 길, jigkit에서 거절이 규칙 후보가 되는 길. 상자로 그렸고 색은 누가 그 칸을 맡는지입니다."
tags: [Claude Code, 하네스, 에이전트]
redirect_from: /made/ai-loops/
---
<style>
.lp .lp-lead { font-size: 17px; color: var(--sub); }
.lp .legend { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 20px; font-size: 13.5px; color: var(--sub); }
.lp .legend span::before { content: ""; display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; border: 1px solid var(--border); }
.lp .l-ai::before { background: var(--c-ai); } .lp .l-human::before { background: var(--c-human); } .lp .l-ok::before { background: var(--c-ok); } .lp .l-stop::before { background: var(--c-stop); }
.lp { --c-ai: #e3eef6; --c-human: #f6e9db; --c-ok: #e2f1e8; --c-stop: #f7e3e3; }
@media (prefers-color-scheme: dark) { .lp { --c-ai: #1d2f3d; --c-human: #3a2a18; --c-ok: #1c3326; --c-stop: #3d1f1f; } }
.lp .flow { display: flex; flex-wrap: wrap; align-items: stretch; gap: 6px 0; margin-top: 16px; padding: 14px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); }
.lp .flow + .flow { margin-top: 10px; }
.lp .step { flex: 1 1 150px; min-width: 0; display: grid; gap: 3px; align-content: start; padding: 10px 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); }
.lp .step b { font-size: 14px; font-weight: 600; }
.lp .step small { color: var(--sub); font-size: 12.5px; line-height: 1.45; }
.lp .step.ai { background: var(--c-ai); border-color: transparent; }
.lp .step.human { background: var(--c-human); border-color: transparent; }
.lp .step.ok { background: var(--c-ok); border-color: transparent; }
.lp .step.stop { background: var(--c-stop); border-color: transparent; }
.lp .arrow { flex: 0 0 26px; display: flex; align-items: center; justify-content: center; color: var(--weak); font-family: var(--mono); }
@media (max-width: 560px) { .lp .flow { flex-direction: column; } .lp .arrow { transform: rotate(90deg); height: 22px; flex-basis: 22px; } }
.lp .ba { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
@media (max-width: 680px) { .lp .ba { grid-template-columns: 1fr; } }
.lp .ba > div { border: 1px solid var(--border); border-radius: 6px; padding: 10px 12px; font-size: 14px; line-height: 1.6; color: var(--sub); }
.lp .ba .k { font-family: var(--mono); font-size: 11.5px; letter-spacing: .06em; color: var(--weak); display: block; margin-bottom: 4px; }
.lp code { font-family: var(--mono); font-size: 0.86em; padding: 1px 5px; border-radius: 4px; background: var(--surface); }
.lp .grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 16px; }
.lp .grid3 > div { border: 1px solid var(--border); border-radius: 6px; padding: 12px 14px; background: var(--surface); display: grid; gap: 4px; }
.lp .grid3 b { font-size: 15px; font-weight: 600; }
.lp .grid3 small { color: var(--sub); font-size: 13px; line-height: 1.5; }
.lp h2 { margin-top: 56px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
.lp .eyebrow { display: block; margin-top: 56px; font-family: var(--mono); font-size: 11.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--weak); }
.lp .eyebrow + h2 { margin-top: 4px; }
.lp p.body { margin-top: 12px; color: var(--sub); font-size: 15.5px; line-height: 1.7; max-width: 44em; }
</style>
<div class="lp">
<p class="lp-lead">AI와 일하면서 "이건 이렇게 하지 마"라고 한 말이 어디로 가는지, 에이전트에게 맡긴 태스크가 어떻게 "완료"가 되는지를 상자로 그렸습니다. 세 흐름 모두 실제 파일과 명령 그대로이고, 색은 그 칸을 누가 맡는지입니다.</p>
<div class="legend"><span class="l-ai">AI·코드가 한다</span><span class="l-human">사람이 정한다</span><span class="l-ok">통과</span><span class="l-stop">막힘·멈춤</span></div>

<span class="eyebrow">원칙</span>
<h2>세 흐름이 공유하는 세 가지</h2>
<div class="grid3">
  <div><b>① 사람이 쥘 지점은 두 곳</b><small>무엇을 넣을지, 그리고 머지(승인). 나머지는 검사가 통과하면 넘어간다. 코드는 싸니 잘못되면 닫는다.</small></div>
  <div><b>② 지적 → 기록 → 규칙 → 훅</b><small>한 번은 고치고 기록만, 두 번이면 규칙 후보, 그래도 안 지켜지면 훅으로 강제. 승격은 항상 사람이 고른다.</small></div>
  <div><b>③ 하네스는 다시 자란다</b><small>규칙·스킬·도구는 쓰다 보면 늘어난다. 모델이 바뀔 때 하나 빼고 돌려 보고, 결과가 같으면 뺀다.</small></div>
</div>
<p class="body">셋 다 2026년 12월 <a href="/2026/12/06/devfest-seoul-2026/">DevFest Seoul</a>에서 가져왔습니다. 그 전엔 지적을 세션 안에서 고치고 버렸고, 승인은 태스크마다 했고, 규칙은 늘기만 했습니다.</p>

<span class="eyebrow">흐름 1 · 내 규칙 (<a href="https://github.com/kimdonghuyn/dotfiles">dotfiles</a> + 메모리)</span>
<h2>지적 한 번이 규칙이 되기까지</h2>
<div class="flow">
  <div class="step human"><b>지적</b><small>"이건 이렇게 하지 마"</small></div><div class="arrow">→</div>
  <div class="step ai"><b>그 세션에서 고침</b><small>바로 반영. 아직 규칙 아님</small></div><div class="arrow">→</div>
  <div class="step ai"><b>기록 파일</b><small>날짜 + 한 줄만. 메모리 폴더</small></div><div class="arrow">→</div>
  <div class="step ai"><b>같은 지적 두 번째?</b><small>기록을 보고 센다</small></div><div class="arrow">→</div>
  <div class="step human"><b>"규칙으로 올릴까요?"</b><small>한 줄 질문. 사용자가 결정</small></div><div class="arrow">→</div>
  <div class="step ok"><b>AGENTS.md 한 줄</b><small>모든 PC 공통. 날짜 붙임</small></div>
</div>
<div class="ba">
  <div><span class="k">전</span>지적받으면 세션에서 고치고 버림. 두 번째인지 알 방법이 없어 "같은 실수 두 번이면 규칙"을 지킬 수 없었음.</div>
  <div><span class="k">후</span>기록 칸이 생김. 두 달 지난 줄은 지우고, 모델이 바뀌면 규칙 하나 빼고 돌려 보는 점검이 트리거에 추가됨.</div>
</div>

<span class="eyebrow">흐름 2 · 에이전트 팀 템플릿 (dotfiles/templates/team-project)</span>
<h2>태스크 하나가 완료되기까지</h2>
<div class="flow">
  <div class="step ai"><b>/build Tn</b><small>builder가 구현. 테스트 먼저</small></div><div class="arrow">→</div>
  <div class="step ai"><b>/qa Tn</b><small>결정적 검사 → <b>실제 실행</b> → 버그 → <b>개선 제안</b> 한 줄</small></div><div class="arrow">→</div>
  <div class="step ok"><b>QA PASS 기록</b><small>검수 보고서에 "## Tn — PASS"</small></div><div class="arrow">→</div>
  <div class="step ai"><b>상태판 "완료"</b><small>개입 칸에 사람이 끼어든 횟수</small></div><div class="arrow">→</div>
  <div class="step stop"><b>Stop 훅 대조</b><small>완료인데 PASS 없으면 턴을 막음. ★승인 메모가 있으면 통과</small></div><div class="arrow">→</div>
  <div class="step human"><b>★ 머지</b><small>사람. 되돌리기 비싼 것만</small></div>
</div>
<div class="ba">
  <div><span class="k">전</span>태스크마다 ★승인. "QA PASS 없이 완료 금지"는 문서에만 있었음. 세미나에서 들은 수치로는 그런 규칙은 30건 중 11건만 지켜짐.</div>
  <div><span class="k">후</span>★는 기술 선택·범위·디자인 방향·머지에만. 완료 ↔ PASS 대조는 훅이 함. QA가 낸 개선 제안은 사람이 고른 것만 규칙 파일에.</div>
</div>

<span class="eyebrow">흐름 3 · <a href="https://github.com/kimdonghuyn/jigkit">jigkit</a></span>
<h2>거절이 규칙 후보가 되고, 저니가 실제 주소에서 돈다</h2>
<div class="flow">
  <div class="step ai"><b>jk done</b><small>진짜 검사만 승인</small></div><div class="arrow">→</div>
  <div class="step stop"><b>REJECTED</b><small>이유가 이력 파일에 남음</small></div><div class="arrow">→</div>
  <div class="step ai"><b>같은 이유 ×2</b><small>출력에 <code>lesson:</code> 줄</small></div><div class="arrow">→</div>
  <div class="step ai"><b>jk lessons</b><small>반복 이유 + 쉬운 제안</small></div><div class="arrow">→</div>
  <div class="step human"><b>--decide promoted | dismissed</b><small>사람의 말 그대로 기록. 한 번만 보임</small></div><div class="arrow">→</div>
  <div class="step ok"><b>프로젝트 규칙 파일</b><small>어시스턴트는 제안만, 승격은 못 함</small></div>
</div>
<div class="flow">
  <div class="step human"><b>배포 버튼</b><small>사람이 누름</small></div><div class="arrow">→</div>
  <div class="step ai"><b>jk deploy --url</b><small>출시 검사 + <b>e2e를 실제 주소에</b></small></div><div class="arrow">→</div>
  <div class="step stop"><b>저니 실패</b><small>마지막 줄 보여 주고 후속 PR</small></div><div class="arrow">↺</div>
  <div class="step stop"><b>두 번째 실패</b><small><code>journey-repeat</code>. 멈추고 사람에게</small></div><div class="arrow">→</div>
  <div class="step ai"><b>jk doctor</b><small>지난 7일: done 횟수·판정·"끝났다" 틀린 횟수·결정 대기 규칙</small></div>
</div>
<div class="ba">
  <div><span class="k">전</span>거절 이유는 쌓이기만 하고 아무도 다시 읽지 않음. 배포 뒤 검사는 제목·sitemap 같은 메타 점검뿐.</div>
  <div><span class="k">후</span>같은 이유로 두 번 거절되면 규칙 후보로 올라오고, 배포 뒤에는 실제 사이트에서 핵심 동선을 다시 걷는다. 두 번 연속 실패면 멈추고 사람에게.</div>
</div>

<p class="body">세 흐름의 공통점은 "AI가 제안하고 사람이 고른다"는 칸이 꼭 하나 있고, 규칙으로 안 지켜지는 건 훅이 막는다는 것입니다. 지금은 세 군데에 따로 있는데, 같은 모양이 네 번째로 나오면 하나로 합칠 생각입니다.</p>
</div>
