// 코드 실행기. Python·SQL 은 브라우저 안에서, C·Java 는 공개 컴파일 서비스(Compiler Explorer)로 보내 실행한다.
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/run\.js.*$/, '');
  var CM = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
  var SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  var NAMES = { c: 'C', java: 'Java', python: 'Python', sql: 'SQL' };
  var MODES = { c: 'text/x-csrc', java: 'text/x-java', python: 'python', sql: 'text/x-sql' };
  var TIMEOUT = 20000;

  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { no(new Error('불러오지 못했습니다: ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadCss(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  var cmReady = null;
  function loadEditor() {
    if (!cmReady) {
      loadCss(CM + 'codemirror.min.css');
      cmReady = loadScript(CM + 'codemirror.min.js').then(function () {
        // 편집 보조 기능은 못 불러와도 편집기는 쓸 수 있게 실패를 넘긴다
        var opt = function (f) { return loadScript(CM + f).catch(function () {}); };
        return Promise.all([loadScript(CM + 'mode/clike/clike.min.js'), loadScript(CM + 'mode/python/python.min.js'), loadScript(CM + 'mode/sql/sql.min.js'),
          opt('addon/edit/closebrackets.min.js'), opt('addon/edit/matchbrackets.min.js'), opt('addon/comment/comment.min.js'), opt('addon/search/searchcursor.min.js')]);
      }).then(function () { return loadScript(CM + 'keymap/sublime.min.js').catch(function () {}); });
    }
    return cmReady;
  }

  // ---- C, Java: Compiler Explorer ----
  var GB = { c: 'cg141', java: 'java2100' };
  var clean = function (a) { return (a || []).map(function (x) { return x.text; }).join('\n').replace(/\x1b\[[0-9;]*[A-Za-z]/g, ''); };
  function remote(lang, code) {
    // 파일 이름이 정해져 있어 public 클래스는 컴파일되지 않는다. 맨 앞의 public 만 뗀다.
    if (lang === 'java') code = code.replace(/^(\s*)public\s+((?:final\s+|abstract\s+)?(?:class|interface|enum)\b)/mg, '$1$2');
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, TIMEOUT);
    return fetch('https://godbolt.org/api/compiler/' + GB[lang] + '/compile', {
      method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ source: code, lang: lang, allowStoreCodeDebug: false,
        options: { userArguments: '', executeParameters: { args: [], stdin: '' }, compilerOptions: { executorRequest: true }, filters: { execute: true } } })
    }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error('실행 서비스가 응답하지 않습니다 (' + r.status + ')');
      return r.json();
    }).then(function (j) {
      if (!j.didExecute) return { out: '', err: clean(j.buildResult && j.buildResult.stderr) || clean(j.stderr) || '컴파일하지 못했습니다.' };
      var err = clean(j.stderr);
      if (j.timedOut) err += (err ? '\n' : '') + '시간이 너무 오래 걸려 멈췄습니다. 반복문이 끝나는지 확인하세요.';
      else if (j.code !== 0 && !err) err = '프로그램이 오류로 끝났습니다 (종료 코드 ' + j.code + ')';
      return { out: clean(j.stdout), err: err };
    }, function (e) {
      clearTimeout(t);
      throw new Error(e.name === 'AbortError' ? '실행 서비스가 제시간에 응답하지 않았습니다. 잠시 뒤 다시 눌러 보세요.' : (e.message || '실행 서비스에 연결하지 못했습니다.'));
    });
  }

  // ---- Python: 작업자 안의 Pyodide ----
  var worker = null;
  function python(code) {
    return new Promise(function (ok) {
      if (!worker) worker = new Worker(BASE + 'pyworker.js');
      var w = worker, t = setTimeout(function () {
        w.terminate(); worker = null;
        ok({ out: '', err: '시간이 너무 오래 걸려 멈췄습니다. 반복문이 끝나는지 확인하세요. (처음 실행은 준비에 시간이 걸릴 수 있으니 한 번 더 눌러 보세요.)' });
      }, 45000);
      w.onmessage = function (e) { clearTimeout(t); ok(e.data); };
      w.onerror = function (e) { clearTimeout(t); w.terminate(); worker = null; ok({ out: '', err: 'Python 실행 환경을 불러오지 못했습니다. ' + (e.message || '') }); };
      w.postMessage({ code: code });
    });
  }

  // ---- SQL: sql.js ----
  var sqlReady = null;
  function cell(v) { return v === null ? 'NULL' : (typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v)); }
  function sql(code) {
    if (!sqlReady) sqlReady = loadScript(SQLJS + 'sql-wasm.js').then(function () { return window.initSqlJs({ locateFile: function (f) { return SQLJS + f; } }); });
    return sqlReady.then(function (SQL) {
      var db = new SQL.Database();
      try {
        var res = db.exec(code);
        if (!res.length) return { out: '', err: '', note: '실행했습니다. 조회 결과를 보려면 SELECT 문을 넣으세요.' };
        return { out: res.map(function (r) {
          return [r.columns.join(' | ')].concat(r.values.map(function (v) { return v.map(cell).join(' | '); })).join('\n') + '\n(' + r.values.length + '행)';
        }).join('\n\n'), err: '' };
      } catch (e) { return { out: '', err: String(e.message || e) }; } finally { db.close(); }
    });
  }

  function run(lang, code) {
    if (!code.trim()) return Promise.resolve({ out: '', err: '코드가 비어 있습니다.' });
    if (lang === 'python') return python(code);
    if (lang === 'sql') return sql(code);
    return remote(lang, code).catch(function (e) { return { out: '', err: e.message }; });
  }

  // 문제에 글로 적힌 표([이름] 아래에 "열 | 열" 과 값 줄)를 CREATE·INSERT 문으로 바꾼다.
  function tablesToSql(text) {
    var lines = text.replace(/\r/g, '').split('\n'), out = [], rest = [], i = 0;
    var val = function (v) { v = v.trim(); return /^-?\d+(\.\d+)?$/.test(v) ? v : (/^null$/i.test(v) ? 'NULL' : "'" + v.replace(/'/g, "''") + "'"); };
    while (i < lines.length) {
      var m = /^\[([^\]]+)\]\s*$/.exec(lines[i].trim());
      if (m && i + 1 < lines.length && lines[i + 1].trim()) {
        var cols = lines[i + 1].split('|').map(function (s) { return s.trim(); }), rows = [], j = i + 2;
        while (j < lines.length && lines[j].trim() && !/^\[/.test(lines[j].trim()) && lines[j].split('|').length === cols.length && !/^\s*(select|insert|update|delete|create|alter|drop|with)\b/i.test(lines[j])) {
          rows.push('(' + lines[j].split('|').map(val).join(', ') + ')'); j++;
        }
        out.push('CREATE TABLE ' + m[1] + ' (' + cols.join(', ') + ');');
        if (rows.length) out.push('INSERT INTO ' + m[1] + ' VALUES\n  ' + rows.join(',\n  ') + ';');
        out.push(''); i = j;
      } else { rest.push(lines[i]); i++; }
    }
    return { setup: out.join('\n').trim(), rest: rest.join('\n').trim() };
  }

  // ---- 편집기와 실행 화면 ----
  var styled = false;
  function style() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent = '.rn{border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:10px 0;background:var(--bg)}' +
      '.rn-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--line);background:var(--card)}' +
      '.rn-bar b{margin-right:auto;font-size:14px}' +
      '.rn-btn{min-height:36px;padding:6px 14px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}' +
      '.rn-go{background:#2459c4;border-color:#2459c4;color:#fff}.rn-btn:disabled{opacity:.6;cursor:default}' +
      '.rn .CodeMirror{height:auto;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:14px;line-height:1.6;background:var(--bg);color:var(--ink)}' +
      '.rn .CodeMirror-scroll{min-height:120px;max-height:70vh}.rn .CodeMirror-gutters{background:var(--card);border-right:1px solid var(--line)}' +
      '.rn .CodeMirror div.CodeMirror-cursor{border-left-color:var(--ink)}.rn .CodeMirror .CodeMirror-matchingbracket{color:inherit;background:rgba(36,89,196,.25);border-radius:2px}.rn .CodeMirror-linenumber{color:var(--mute)}.rn .CodeMirror-cursor{border-left-color:var(--ink)}' +
      '.rn .CodeMirror-selected,.rn .CodeMirror-focused .CodeMirror-selected{background:rgba(36,89,196,.28)}' +
      '.rn .CodeMirror .cm-keyword{color:#7b2fbf}.rn .CodeMirror .cm-number{color:#0a6b55}.rn .CodeMirror .cm-string{color:#b3261e}.rn .CodeMirror .cm-comment{color:#6b7280}.rn .CodeMirror .cm-def{color:#1d4fb0}.rn .CodeMirror .cm-builtin,.rn .CodeMirror .cm-type,.rn .CodeMirror .cm-variable-3{color:#0b6e99}.rn .CodeMirror .cm-variable,.rn .CodeMirror .cm-variable-2,.rn .CodeMirror .cm-operator,.rn .CodeMirror .cm-meta,.rn .CodeMirror .cm-atom{color:inherit}' +
      '@supports (color:light-dark(#000,#fff)){.rn .CodeMirror .cm-keyword{color:light-dark(#7b2fbf,#c9a2ff)}.rn .CodeMirror .cm-number{color:light-dark(#0a6b55,#7ddfc3)}.rn .CodeMirror .cm-string{color:light-dark(#b3261e,#ffa198)}.rn .CodeMirror .cm-comment{color:light-dark(#6b7280,#8b96a8)}.rn .CodeMirror .cm-def{color:light-dark(#1d4fb0,#9dbcff)}.rn .CodeMirror .cm-builtin,.rn .CodeMirror .cm-type,.rn .CodeMirror .cm-variable-3{color:light-dark(#0b6e99,#7fd3f7)}}' +
      '.rn-ta{display:block;width:100%;min-height:180px;border:0;padding:10px;background:var(--bg);color:var(--ink);font:14px/1.6 ui-monospace,Consolas,monospace;resize:vertical}' +
      '.rn-out{border-top:1px solid var(--line);padding:10px 12px;min-height:44px}' +
      '.rn-out pre{margin:0;padding:0;background:none;border:0;white-space:pre-wrap;word-break:break-word;font:14px/1.6 ui-monospace,Consolas,monospace}' +
      '.rn-lab{font-size:13px;font-weight:700;color:var(--mute);margin:0 0 4px}.rn-err{color:var(--bad,#c8231b)}.rn-note{color:var(--mute);font-size:13px;margin:6px 0 0}' +
      '.rn-ok{color:var(--ok,#0f7a43);font-weight:700}.rn-no{color:var(--bad,#c8231b);font-weight:700}';
    document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var norm = function (v) { return String(v).replace(/[\s|,]/g, ''); };

  // host 안에 편집기를 만든다. o: {lang, code, title, expected}
  function mount(host, o) {
    style();
    var lang = o.lang, first = o.code, cm = null;
    var box = el('div', 'rn'), bar = el('div', 'rn-bar'), name = el('b', '', o.title || NAMES[lang]);
    var reset = el('button', 'rn-btn', '처음 코드로'), go = el('button', 'rn-btn rn-go', '실행');
    reset.type = go.type = 'button';
    bar.appendChild(name); bar.appendChild(reset); bar.appendChild(go);
    var ta = el('textarea', 'rn-ta'); ta.value = first; ta.spellcheck = false; ta.setAttribute('aria-label', '코드 편집');
    var out = el('div', 'rn-out'); out.setAttribute('aria-live', 'polite');
    out.appendChild(el('p', 'rn-note', lang === 'c' || lang === 'java'
      ? '실행을 누르면 코드가 외부 컴파일 서비스(Compiler Explorer)로 전송되어 실행됩니다.'
      : '이 브라우저 안에서 실행됩니다.' + (lang === 'python' ? ' 처음 실행은 준비에 10초쯤 걸립니다.' : '')));
    box.appendChild(bar); box.appendChild(ta); box.appendChild(out); host.appendChild(box);
    loadEditor().then(function () {
      var CMx = window.CodeMirror;
      // 줄 앞 공백에서 지우면 들여쓰기 한 단(4칸)씩 지운다
      var back = function (c) {
        if (c.somethingSelected()) return CMx.Pass;
        var p = c.getCursor(), before = c.getLine(p.line).slice(0, p.ch);
        if (!before || /\S/.test(before)) return CMx.Pass;
        var n = before.length % 4 || 4;
        c.replaceRange('', { line: p.line, ch: p.ch - Math.min(n, before.length) }, p);
      };
      cm = CMx.fromTextArea(ta, { mode: MODES[lang], lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, viewportMargin: Infinity,
        keyMap: CMx.keyMap.sublime ? 'sublime' : 'default', autoCloseBrackets: true, matchBrackets: true,
        extraKeys: { Tab: function (c) { if (c.somethingSelected()) c.indentSelection('add'); else c.replaceSelection('    ', 'end'); },
          'Shift-Tab': 'indentLess', Backspace: back, 'Ctrl-Enter': exec, 'Cmd-Enter': exec,
          'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment',
          'Alt-Up': 'swapLineUp', 'Alt-Down': 'swapLineDown', 'Shift-Alt-Down': 'duplicateLine', 'Shift-Alt-Up': 'duplicateLine',
          'Shift-Ctrl-K': 'deleteLine', 'Shift-Cmd-K': 'deleteLine' } });
    }).catch(function () { /* 편집기를 못 불러오면 기본 입력 칸을 그대로 쓴다 */ });
    var get = function () { return cm ? cm.getValue() : ta.value; };
    var set = function (v) { if (cm) cm.setValue(v); else ta.value = v; };
    function show(r) {
      out.textContent = '';
      if (r.out) { out.appendChild(el('p', 'rn-lab', lang === 'sql' ? '결과' : '출력')); out.appendChild(el('pre', '', r.out)); }
      if (r.err) { out.appendChild(el('p', 'rn-lab rn-err', '오류')); var p = el('pre', 'rn-err', r.err); out.appendChild(p); }
      if (!r.out && !r.err) out.appendChild(el('p', 'rn-note', r.note || '출력이 없습니다.'));
      if (o.expected != null && !r.err && get().trim() === first.trim()) {
        out.appendChild(el('p', 'rn-note', '예상한 출력과 견주어 보세요.'));
      }
    }
    function exec() {
      if (go.disabled) return;
      go.disabled = true; go.textContent = '실행 중…'; out.textContent = ''; out.appendChild(el('p', 'rn-note', '실행하고 있습니다…'));
      run(lang, get()).then(show, function (e) { show({ out: '', err: String(e.message || e) }); }).then(function () { go.disabled = false; go.textContent = '실행'; });
    }
    go.onclick = exec;
    reset.onclick = function () { set(first); out.textContent = ''; };
    return { run: exec, get: get, set: function (v, l) { first = v; if (l && l !== lang) { lang = l; name.textContent = o.title || NAMES[l]; if (cm) cm.setOption('mode', MODES[l]); } set(v); out.textContent = ''; }, focus: function () { if (cm) cm.focus(); else ta.focus(); } };
  }

  window.GisaRun = { run: run, mount: mount, tablesToSql: tablesToSql, names: NAMES, norm: norm };
})();
