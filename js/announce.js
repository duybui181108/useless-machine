// Live-region writer: merges writes within mergeMs (last text wins) and re-announces identical text.
export function createAnnouncer(el, { mergeMs = 500, repeatGapMs = 100, now = () => performance.now(), setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
  let last = -Infinity, pending = null, timer = null;
  const put = t => { last = now(); el.textContent = t; };
  const write = t => {
    if (t !== '' && el.textContent === t) { // identical text is not re-read: clear, then rewrite
      el.textContent = ''; last = now(); pending = t;
      timer = setTimer(() => { timer = null; const x = pending; pending = null; put(x); }, repeatGapMs);
    } else put(t);
  };
  return function say(text) {
    if (timer !== null) { pending = text; return; }
    const wait = last + mergeMs - now();
    if (wait <= 0) return write(text);
    pending = text;
    timer = setTimer(() => { timer = null; const x = pending; pending = null; write(x); }, wait);
  };
}
