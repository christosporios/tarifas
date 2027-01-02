// The web's page lives here, beside the game, and is only made believe (browser.js). The one that is seen and pressed is a real one, in the system's web view (page.js there): it is told of every change, once for each picture, and tells back what was pressed.
{
  const byId = new Map(), rects = new Map(), pics = new Map(), { told } = globalThis;
  let ids = 3, open = false, size = '';
  /** Where something is on the screen: from now on the page keeps this up to date. The first answer is nothing. */
  globalThis.asksFor = (e) => { if (!rects.has(e.n)) rects.set(e.n, [0, 0, 0, 0]), moves.push(['r', e.n]); return rects.get(e.n); };
  /** A picture that the game has made or fetched is only known on this side by its address. */
  const abroad = (v) => { const b = typeof v === 'string' && v.startsWith('blob:') && URL.blobs.get(v); return b ? `data:${b.type || 'image/png'};base64,${b.b.toBase64()}` : v; };
  const whole = (e) => {
    (e.n = ++ids), byId.set(e.n, e);
    if (e.nodeType === 3) return [e.n, e.data];
    if (e.localName === 'canvas' && e.id !== 'view') pics.set(e, 0);
    const styles = e.style, looks = {};
    for (const k of Object.keys(styles)) looks[k] = styles[k];
    return [e.n, e.localName, Object.fromEntries([...e.names].map(([k, v]) => [k, abroad(v)])), looks, e.typed ?? null, e.childNodes.map(whole)];
  };
  const forget = (e) => { byId.delete(e.n), rects.delete(e.n), pics.delete(e), (e.n = 0); for (const c of e.childNodes ?? []) if (c.n) forget(c); };
  globalThis.mirror = () => {
    const view = document.getElementById('view'), now = view && `size ${view.width} ${view.height}`;
    if (now && now !== size && !globalThis.asideOf?.(view.width, view.height)) host.wish((size = now));
    if (!open) return;
    const out = [];
    for (const e of told.kids) if (e.n && e.isConnected) out.push(['k', e.n, (e === document.head ? e.childNodes.filter((c) => c.localName === 'style') : e.childNodes).map((c) => c.n || whole(c))]); // of the head the looks alone: a script is none of the other side's business
    for (const e of told.gone) if (e.n && !e.isConnected) out.push(['d', e.n]), forget(e);
    for (const [e, all] of told.names) if (e.n) for (const k of all) out.push(k[0] === '.' ? ['p', e.n, k.slice(1), e[k.slice(1)]] : ['a', e.n, k, abroad(e.names.get(k)) ?? null]);
    for (const [e, all] of told.styles) if (e.n) for (const k of all) out.push(['s', e.n, k, e.style.getPropertyValue(k)]);
    for (const e of told.texts) if (e.n) out.push(['t', e.n, e.data]);
    for (const k in told) told[k].clear();
    out.push(...moves.splice(0));
    const t = performance.now();
    for (const [e, last] of pics) if (e.fresh && t - last > 250) {
      // a film as it is made: large, thirty of them a second, and only to be looked at
      const c = new OffscreenCanvas(360, 640);
      c.getContext('2d').drawImage(e, 0, 0, 360, 640), (e.fresh = false), pics.set(e, t), out.push(['c', e.n, 360, 640, host.png(c.drawn().id)]);
    } else if (e.c.pen?.ops.length && t - last > 60) { const b = e.drawn(); if (b) pics.set(e, t), out.push(['c', e.n, e.width, e.height, host.png(b.id)]); }
    if (out.length) host.page(JSON.stringify(out));
  };
  const near = (n) => byId.get(n) ?? document.body;
  const send = (e, type, more) => { const ev = new Event(type, { bubbles: true, ...more }); e.dispatchEvent(ev); return ev; };
  /** What the page in the web view has to say. */
  globalThis.fromPage = (text) => {
    for (const [what, ...a] of JSON.parse(text)) {
      if (what === 'here') {
        const { body, head, documentElement: html } = document;
        for (const e of byId.values()) e.n = 0;
        byId.clear(), rects.clear(), pics.clear(), (html.n = 1), (body.n = 2), (head.n = 3), byId.set(1, html), byId.set(2, body), byId.set(3, head), (open = true);
        for (const k in told) told[k].clear();
        told.kids.add(body).add(head), told.names.set(html, new Set(html.names.keys())), told.names.set(body, new Set(body.names.keys()));
      } else if (what === 'r') for (const [n, ...r] of a[0]) rects.has(n) && rects.set(n, r);
      else if (what === 'v') { const e = near(a[0]); (e.typed = a[1]), (e.ticked = a[2]); }
      else if (what === 'o') { const e = near(a[0]); (e.scrollTop = a[1]), (e.scrollHeight = a[2]), send(e, 'scroll'); }
      else if (what === 'e') {
        const [type, n, more, r] = a, e = near(n);
        for (let k = e, i = 0; k && i < r.length; k = k.parentNode, i++) if (k.n) rects.has(k.n) || moves.push(['r', k.n]), rects.set(k.n, r[i]);
        if (type === 'submit') more.submitter = near(more.by);
        const ev = send(e, type, more), link = type === 'click' && !ev.defaultPrevented && e.closest('a[href]');
        if (link && !/^#/.test(link.getAttribute('href'))) link.dataset.city ? location.assign(link.getAttribute('href')) : host.wish('open ' + (/^mailto:/.test(link.getAttribute('href')) ? link.getAttribute('href') : new URL(link.getAttribute('href'), 'https://tarifas.cab/').href));
      } else if (what === 'w') { const e = near(a[0]); if (e.open !== a[1]) (e.open = a[1]), send(e, 'toggle', { bubbles: false }); }
      else if (what === 'k') key(...a);
      else if (what === 'h') fromSound(...a);
      else if (what === 'g') { const had = navigator.getGamepads().length; navigator.getGamepads = () => a[0]; if (a[0].length > had) dispatchEvent(new Event('gamepadconnected', { gamepad: a[0].at(-1) })); }
    }
  };
  let mods = {};
  const key = (type, code, name, repeat, more = mods, n = 0) => {
    if (code === 'Escape' && document.pointerLockElement) return type === 'keydown' && document.exitPointerLock(); // a browser keeps this one for itself
    send(n ? near(n) : document.activeElement?.isConnected ? document.activeElement : document.body, type, { code, key: name, repeat, ...more });
  };
  let x = 0, y = 0, down = 0;
  /** From the window itself: what happens over the street and the keys. */
  globalThis.fromWindow = (text) => {
    for (const [what, ...a] of JSON.parse(text)) {
      const view = document.getElementById('view'), at = (more) => ({ clientX: x, clientY: y, offsetX: x, offsetY: y, pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: down, button: 0, ...more });
      if (what === 'key') key(...a);
      else if (what === 'mods') mods = { shiftKey: a[0], ctrlKey: a[1], altKey: a[2], metaKey: a[3] };
      else if (what === 'move') { const [X, Y] = a, m = at({ clientX: X, clientY: Y, movementX: X - x, movementY: Y - y }); (x = X), (y = Y); if (view && !document.pointerLockElement) send(view, 'pointermove', m); }
      else if (what === 'turn') view && document.pointerLockElement && send(view, 'pointermove', at({ movementX: a[0], movementY: a[1] }));
      else if (what === 'press') { const [button, on] = a, bit = [1, 4, 2][button] ?? 0; down = on ? down | bit : down & ~bit; if (view) send(view, on ? 'pointerdown' : 'pointerup', at({ button })), on || button || send(view, 'click', at({ detail: 1 })); }
      else if (what === 'wheel') view && send(view, 'wheel', at({ deltaX: a[0], deltaY: a[1], deltaMode: 0 }));
      else if (what === 'focus') a[0] ? dispatchEvent(new Event('focus')) : dispatchEvent(new Event('blur'));
      else if (what === 'seen') (document.hidden = !a[0]), (document.visibilityState = a[0] ? 'visible' : 'hidden'), document.dispatchEvent(new Event('visibilitychange'));
      else if (what === 'full') (document.fullscreenElement = a[0] ? document.documentElement : null), document.dispatchEvent(new Event('fullscreenchange'));
      else if (what === 'resize') { const [w, h, dpr] = a; Object.assign(globalThis, { innerWidth: w, innerHeight: h, outerWidth: w, outerHeight: h, devicePixelRatio: dpr }), Object.assign(visualViewport, { width: w, height: h }), dispatchEvent(new Event('resize')); }
      else if (what === 'bye') document.visibilityState = 'hidden', document.dispatchEvent(new Event('visibilitychange')), dispatchEvent(new Event('pagehide'));
    }
  };
  document.fullscreenEnabled = true, (document.documentElement.requestFullscreen = async () => {
    host.wish('full');
    // the game asks at once whether it was given, and if not, again with the next key: with that one nobody could leave
    if (!document.fullscreenElement) await new Promise((ok) => { document.addEventListener('fullscreenchange', ok, { once: true }), setTimeout(ok, 3000); });
  });
}
