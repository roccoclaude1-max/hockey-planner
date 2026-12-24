/* Pantalla de acceso con contraseña (se valida en el navegador) */
(function () {
  'use strict';
  const SALT = 'b7ea2b7cef6389ae18027ff334e71562', ITER = 600000, HASH = '1d48c5b46a0db3e7288fd1d35f41cdf8d34b0561971bd51c42e157cfa2172a6b', SALT2 = 'b86507dab2f909c706e3ca7914b3eccc', SEED = 'RkoKXYzp8BXo60XMl8+6l3iYXprQ/4DekRe3xr8MdRccI+qyYNY12CO4B5Zp2EeYXmqSphxvqTSHkcDosnAzVYEkb9nXG4uxiUBtbNN4cIKk9LJaJgn4Lx7evPQhjeilXxP+9/4xWDt/oglM7aOvfA7mS4VNqb3YvE/L9mBRrXjJxavHe71AL+RTy/nj40to3SUPZOZwFfclU9PamYOVYCVuXIZAwtBOYJ0MVuOwruNrxPLhXks9pjoTsu6jEdOd8Y4WrKIVKzFf5xBfD+THDzWnjcEEb79RTR71GZy8T75Vkyv+IRrMrnrixFKAcrn15Z8kF/4824dGV8G1q+JP7O487LFqxtB7JGJt3Qt9gcwFtBkGS7VZdv2mUDa/0eXCXjOfsTUg3sxGPB7YEf7Qow==';
  const hex = (b) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  const fromHex = (s) => new Uint8Array(s.match(/../g).map((x) => parseInt(x, 16)));
  async function derive(pw) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(SALT), iterations: ITER }, k, 256));
  }
  let ok = false; try { ok = localStorage.getItem('hp_auth') === HASH; } catch (e) { /* noop */ }
  // Enlace "conectar": #conectar=<datos> deja este navegador con la sesion iniciada y la nube conectada
  let conn = null; try { const m = /^#conectar=([\w-]+)$/.exec(location.hash); if (m) { const b = m[1].replace(/-/g, '+').replace(/_/g, '/'); conn = JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); } } catch (e) { conn = null; }
  if (location.hash.indexOf('#conectar=') === 0) {
    window.Gate = { ready: () => new Promise(() => {}), seed: async () => null, logout() { /* noop */ } };
    (async () => {
      try { if (conn && conn.a && (await derive(String(conn.a))) === HASH) { localStorage.setItem('hp_auth', HASH); localStorage.setItem('hp_connpending', JSON.stringify({ r: conn.r || '', t: conn.t || '', p: conn.p || '' })); } } catch (e) { /* noop */ }
      history.replaceState(null, '', location.pathname + location.search); location.reload();
    })();
    return;
  }
  // Enlace de QR de un ejercicio: se muestra solo ese ejercicio (datos publicos), sin pedir contraseña ni sincronizar
  try { if (!ok) { const sp = new URLSearchParams(location.search); const mm = /^open=(.+)$/.exec(sp.get('p') || ''); if (sp.get('go') === 'biblioteca' && mm) { window.__visor = decodeURIComponent(mm[1]); ok = true; } } } catch (e) { /* noop */ }
  let release; const ready = ok ? Promise.resolve() : new Promise((r) => { release = r; });
  let PW = '';
  async function seed() {
    if (!PW) return null;
    try {
      const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(PW), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(SALT2), iterations: 200000 }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const raw = Uint8Array.from(atob(SEED), (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12))));
    } catch (e) { return null; }
  }
  window.Gate = { ready: () => ready, seed, logout() { try { localStorage.removeItem('hp_auth'); } catch (e) { /* noop */ } location.reload(); } };
  if (ok) return;
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('boot'); if (b) b.style.display = 'none';
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f3d24;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,Segoe UI,Arial,sans-serif';
    o.innerHTML = '<form style="background:#fff;border-radius:16px;padding:28px;max-width:360px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.4)"><h1 style="margin:0 0 4px;font-size:22px;color:#14231b">Hockey Planner</h1><p style="margin:0 0 16px;color:#4a5d52;font-size:14px">Ingresá la contraseña para continuar.</p><input id="gp" type="password" autocomplete="current-password" placeholder="Contraseña" style="width:100%;box-sizing:border-box;padding:11px 12px;font-size:16px;border:1px solid #b9c9bf;border-radius:10px"><label style="display:flex;gap:8px;align-items:center;margin:12px 0;font-size:13px;color:#4a5d52"><input id="gr" type="checkbox" checked> Recordar en este dispositivo</label><div id="ge" style="color:#b42318;font-size:13px;min-height:18px"></div><button id="gb" type="submit" style="width:100%;padding:11px;border:0;border-radius:10px;background:#15803d;color:#fff;font-weight:700;font-size:15px;cursor:pointer">Entrar</button></form>';
    document.body.appendChild(o);
    const f = o.querySelector('form'), inp = o.querySelector('#gp'); inp.focus();
    f.onsubmit = async (ev) => {
      ev.preventDefault(); const btn = o.querySelector('#gb'); btn.disabled = true; btn.textContent = 'Verificando…';
      let h = ''; try { h = await derive(inp.value.trim()); } catch (e) { h = ''; }
      if (h === HASH) { PW = inp.value.trim(); if (o.querySelector('#gr').checked) { try { localStorage.setItem('hp_auth', HASH); } catch (e) { /* noop */ } } o.remove(); if (b) b.style.display = ''; release(); }
      else { o.querySelector('#ge').textContent = 'Contraseña incorrecta'; btn.disabled = false; btn.textContent = 'Entrar'; inp.select(); }
    };
  });
})();
