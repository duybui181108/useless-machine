// CDP helpers: Chrome launcher, static server, page driver. Dynamic ports so parallel runs never clash.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve, extname, sep } from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };

export function serve(root) {
  root = resolve(root);
  const srv = createServer((req, res) => {
    const p = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (p !== root && !p.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    try { const b = readFileSync(p); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(b); }
    catch { res.writeHead(p.endsWith('favicon.ico') ? 204 : 404).end('not found'); } // browsers always ask for a favicon; don't count it as an error
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () =>
    ok({ origin: `http://127.0.0.1:${srv.address().port}`, close: () => new Promise(r => { srv.closeAllConnections(); srv.close(r); }) })));
}

export async function launch({ headed = false, autoplay = false } = {}) {
  const prof = mkdtempSync(join(tmpdir(), 'ub-'));
  const args = ['--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'];
  if (autoplay) args.push('--autoplay-policy=no-user-gesture-required'); // off by default so tests see the real first-gesture unlock (criterion 5)
  if (!headed) args.push('--headless=new');
  const ch = spawn(CHROME, [...args, 'about:blank'], { stdio: 'ignore' });
  const portFile = join(prof, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) { ch.kill(); throw new Error('Chrome did not start (set env CHROME to its path)'); }
  const [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const pend = new Map(), listeners = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else listeners.forEach(f => f(m));
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const i = ++id; pend.set(i, m => m.error ? no(new Error(method + ': ' + m.error.message)) : ok(m.result));
    ws.send(JSON.stringify({ id: i, method, params, sessionId }));
  });

  async function open(url, { width = 1280, height = 800, mobile = false, dpr = 1, reduced = false, cpu = 1 } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => send(m, p, sessionId);
    const errors = [];
    listeners.push(m => {
      if (m.sessionId !== sessionId) return;
      const p = m.params;
      if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('console.error: ' + p.args.map(a => a.value ?? a.description).join(' '));
      else if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text));
      else if (m.method === 'Log.entryAdded' && p.entry.level === 'error') errors.push('log: ' + p.entry.text + ' ' + (p.entry.url || ''));
    });
    await Promise.all([S('Runtime.enable'), S('Log.enable'), S('Page.enable')]);
    await send('Target.activateTarget', { targetId });
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
    if (mobile) await S('Emulation.setTouchEmulationEnabled', { enabled: true });
    await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    if (cpu !== 1) await S('Emulation.setCPUThrottlingRate', { rate: cpu });
    await S('Page.navigate', { url });
    const evalx = async expr => {
      const r = await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const mouse = (type, x, y) => S('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    const KEYS = { Enter: { key: 'Enter', code: 'Enter', vk: 13, text: '\r' }, ' ': { key: ' ', code: 'Space', vk: 32, text: ' ' }, Space: { key: ' ', code: 'Space', vk: 32, text: ' ' } };
    return {
      errors, send: S, eval: evalx,
      async click(x, y) { await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); },
      async tap(x, y) {
        await S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      },
      // repeat = number of keydowns; the 2nd onward carry autoRepeat, like holding the key
      async key(name, { repeat = 1 } = {}) {
        const k = KEYS[name] || { key: name, code: name, vk: 0 };
        for (let i = 0; i < repeat; i++)
          await S('Input.dispatchKeyEvent', { type: k.text ? 'keyDown' : 'rawKeyDown', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk, text: k.text, autoRepeat: i > 0 });
        await S('Input.dispatchKeyEvent', { type: 'keyUp', key: k.key, code: k.code, windowsVirtualKeyCode: k.vk });
      },
      async shot(path) { writeFileSync(path, Buffer.from((await S('Page.captureScreenshot', { format: 'png' })).data, 'base64')); },
      close: () => send('Target.closeTarget', { targetId }).catch(() => {}),
    };
  }
  async function close() {
    try { await send('Browser.close'); } catch {}
    ws.close(); ch.kill();
    await sleep(300); try { rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  return { open, close };
}
