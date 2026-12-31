// Wraps index.html for the Android app: starts the newest copy it has, and quietly fetches newer ones from main.
// Usage: node android/app-page.js <output file>
const fs = require('fs'), crypto = require('crypto');
const page = fs.readFileSync(__dirname + '/../index.html', 'utf8'), stamp = crypto.createHash('sha256').update(page).digest('hex').slice(0, 16);
const SOURCE = 'https://raw.githubusercontent.com/ike49285-alt/Claudegame/main/index.html';

/* Runs inside the app. Keys: page (downloaded copy), base (which APK it came with), trying (a copy that hasn't proved it starts), bad (one that didn't). */
function starter(builtIn, stamp, source) {
  const K = 'city-app-', get = k => { try { return localStorage.getItem(K + k); } catch (e) { return null; } }, set = (k, v) => { try { v === null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, v); return true; } catch (e) { return false; } };
  const mark = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h + '.' + t.length; };
  if (get('base') !== stamp) { set('page', null); set('trying', null); set('base', stamp); }         // a newer APK beats an older download
  if (get('trying')) { set('bad', get('trying')); set('trying', null); set('page', null); }           // the last update never started: go back
  let current = get('page') || builtIn, last = 0;
  const looksRight = t => t.startsWith('<!DOCTYPE html>') && t.trimEnd().endsWith('</html>') && /<title>(Haven City Stories|City Survival)<\/title>/.test(t) && t.length > 50000;
  const show = t => {
    current = t; if (t !== builtIn) set('trying', mark(t));
    document.open(); document.write(t); document.close();
    const proof = () => {                                    // did it start? if not, go straight back to the built-in copy
      if (current !== t) return;
      if (document.querySelector('#story button')) return set('trying', null);
      if (document.readyState !== 'complete') return setTimeout(proof, 500);      // still loading on a slow connection
      if (t !== builtIn) { set('bad', mark(t)); set('trying', null); set('page', null); show(builtIn); }
    };
    setTimeout(proof, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setTimeout(check, 3000);
  };
  const offer = t => {
    document.getElementById('app-update')?.remove();
    const b = document.createElement('button'); b.id = 'app-update'; b.textContent = 'New version ready. Tap to update';
    b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;width:auto;z-index:9;text-align:center;background:#e08a5b;color:#1d1a22;border:0';
    b.onclick = () => show(t); document.body.append(b);
  };
  async function check() {
    if (Date.now() - last < 10 * 60000) return; last = Date.now();
    try {
      const r = await fetch(source, { cache: 'no-cache' }); if (!r.ok) return;
      const t = await r.text(); if (!looksRight(t) || t === current || mark(t) === get('bad')) return;
      if (t === builtIn) set('page', null); else if (!set('page', t)) return;
      offer(t);
    } catch (e) { /* offline: carry on with what we have */ }
  }
  setTimeout(() => show(current), 0);
}
const safe = JSON.stringify(page).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
fs.writeFileSync(process.argv[2], `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#1d1a22}</style></head><body><script>(${starter})(${safe}, ${JSON.stringify(stamp)}, ${JSON.stringify(SOURCE)});</script></body></html>\n`);
