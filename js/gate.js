/* Pantalla de acceso con contraseña (se valida en el navegador) */
(function () {
  'use strict';
  const SALT = '1a0976f5fade83de6c4408fc60425384', ITER = 600000, HASH = '04b40fa8981eec79a833ecf76d1745616e9f53471e3cd040319fbfb536485c4c';
  const hex = (b) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  const fromHex = (s) => new Uint8Array(s.match(/../g).map((x) => parseInt(x, 16)));
  async function derive(pw) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(SALT), iterations: ITER }, k, 256));
  }
  let ok = false; try { ok = localStorage.getItem('hp_auth') === HASH; } catch (e) { /* noop */ }
  let release; const ready = ok ? Promise.resolve() : new Promise((r) => { release = r; });
  window.Gate = { ready: () => ready, logout() { try { localStorage.removeItem('hp_auth'); } catch (e) { /* noop */ } location.reload(); } };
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
      if (h === HASH) { if (o.querySelector('#gr').checked) { try { localStorage.setItem('hp_auth', HASH); } catch (e) { /* noop */ } } o.remove(); if (b) b.style.display = ''; release(); }
      else { o.querySelector('#ge').textContent = 'Contraseña incorrecta'; btn.disabled = false; btn.textContent = 'Entrar'; inp.select(); }
    };
  });
})();
