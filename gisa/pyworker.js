// Python 코드를 브라우저 안에서 실행하는 작업자. 멈추지 않는 코드는 부른 쪽에서 작업자를 끝낸다.
importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
const ready = loadPyodide();
const RUN = `
import sys, io, traceback
_out = io.StringIO()
_old = sys.stdout
sys.stdout = _out
_err = ''
try:
    exec(compile(__src, 'main.py', 'exec'), {'__name__': '__main__'})
except SystemExit:
    pass
except BaseException:
    _t = traceback.format_exc().splitlines()
    _err = '\\n'.join([l for i, l in enumerate(_t) if i == 0 or 'main.py' in l or not l.startswith('  ')][-6:])
finally:
    sys.stdout = _old
(_out.getvalue(), _err)
`;
onmessage = async (e) => {
  try {
    const py = await ready;
    if (e.data.warm) { postMessage({ warm: true }); return; }
    py.globals.set('__src', e.data.code);
    const r = py.runPython(RUN).toJs();
    postMessage({ out: r[0], err: r[1] });
  } catch (x) {
    postMessage({ out: '', err: String(x) });
  }
};
