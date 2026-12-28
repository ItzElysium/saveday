// Solo en la copia de pruebas: entrar sin escribir la clave y cambiar de perfil con un toque.
// La clave no está aquí: llega una sola vez en el enlace (#k=...) y se queda en ese navegador.
// Cada pestaña guarda su propia sesión, así que puedes tener a Ana en una y a Carlos en otra.
(function () {
  const PERF = [['ana', 'Ana', 'Cliente'], ['luis', 'Luis', 'Cliente'], ['carlos', 'Carlos', 'Gasfitero · S/ 110'], ['rosa', 'Rosa', 'Gasfitera · S/ 110'], ['elena', 'Elena', 'Limpieza · S/ 110'], ['miguel', 'Miguel', 'Gasfitero sin saldo'], ['jorge', 'Jorge', 'Sin verificar'], ['admin', 'Equipo', 'Administrador'], ['sara', 'Sara', 'Cliente'], ['diego', 'Diego', 'Cliente'], ['marta', 'Marta', 'Cliente'], ['pedro', 'Pedro', 'Cliente'], ['oscar', 'Óscar', 'Gasfitero · S/ 110'], ['bruno', 'Bruno', 'Electricista · S/ 110'], ['lucia', 'Lucía', 'Limpieza · S/ 110'], ['nora', 'Nora', 'Limpieza · S/ 110']];
  const LK = 'saveday.pruebas.k', DOM = '@pruebas.saveday.test'; let k = null, sb = null;
  const h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search);
  try { if (h.get('k')) { localStorage.setItem(LK, h.get('k')); history.replaceState(null, '', location.pathname + location.search); } k = localStorage.getItem(LK); } catch (e) {}
  if (window.supabase) { const crear = window.supabase.createClient; window.supabase = { ...window.supabase, createClient: (u, c, o = {}) => (sb = crear(u, c, { ...o, auth: { ...(o.auth || {}), storage: window.sessionStorage, storageKey: 'saveday.pruebas.sesion', detectSessionInUrl: false } })) }; }
  const quien = async () => ((await sb.auth.getSession()).data.session || { user: {} }).user.email || '';
  const irA = () => { location.replace(location.pathname + '?app=1'); };
  async function entrar(a) { if (!k) return alerta('Abre primero el enlace de ENTRAR.md en este navegador.'); const { error } = await sb.auth.signInWithPassword({ email: a + DOM, password: k }); if (error) return alerta('No se pudo entrar: ' + error.message); irA(); }
  function alerta(t) { const m = document.querySelector('#pp-msg'); if (m) m.textContent = t; else { abrir(t); } }
  let caja;
  async function abrir(msg) {
    const yo = await quien(); caja.innerHTML = `<div class="pp-lista"><b>Entrar como</b>${PERF.map(p => `<button data-p="${p[0]}" ${yo === p[0] + DOM ? 'aria-current="true"' : ''}><span>${p[1]}</span><small>${p[2]}</small></button>`).join('')}<button data-r="1" class="pp-r">Empezar de cero<small>Borra pedidos, chats y citas de prueba</small></button><p id="pp-msg" role="status">${msg || ''}</p></div>`;
    caja.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { b.disabled = true; entrar(b.dataset.p).finally(() => { b.disabled = false; }); });
    let seguro = false; caja.querySelector('[data-r]').onclick = async e => { if (!seguro) { seguro = true; return alerta('Toca otra vez para borrar todo lo de prueba.'); } const { error } = await sb.rpc('reiniciar_pruebas'); if (error) return alerta(error.message); irA(); };
  }
  addEventListener('DOMContentLoaded', async () => {
    const st = document.createElement('style'); st.textContent = `.pp-btn{position:fixed;right:10px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:60;border:2px solid #131416;background:#FFD952;color:#131416;font:700 13px Figtree,sans-serif;border-radius:99px;padding:9px 14px;min-height:44px;box-shadow:0 3px 12px #0006;cursor:pointer}
      .pp-caja{position:fixed;right:10px;bottom:calc(144px + env(safe-area-inset-bottom));z-index:61;width:min(290px,calc(100vw - 20px))}.pp-caja[hidden],body:has(#modal:not(:empty)) .pp-btn{display:none}.pp-lista{background:#fff;color:#131416;border:2px solid #131416;border-radius:16px;padding:12px;display:grid;gap:4px;max-height:62vh;overflow:auto;font:15px Figtree,sans-serif;box-shadow:0 8px 30px #0007}
      .pp-lista button{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;border:0;border-radius:10px;background:#F4F1EA;color:#131416;padding:8px 12px;font:600 15px Figtree,sans-serif;cursor:pointer;text-align:left}.pp-lista button[aria-current]{background:#FFD952}.pp-lista small{font-weight:500;color:#55524B;text-align:right}.pp-lista .pp-r{margin-top:6px;background:none;border:1px solid #131416}.pp-lista p{margin:4px 0 0;font-size:13px;min-height:1em}`;
    document.head.append(st); caja = document.createElement('div'); caja.className = 'pp-caja'; caja.hidden = true; const bt = document.createElement('button'); bt.className = 'pp-btn'; bt.type = 'button'; document.body.append(caja, bt);
    const yo = await quien(), p = PERF.find(x => yo === x[0] + DOM); bt.textContent = p ? 'Eres ' + p[1] + ' · cambiar' : 'Elegir perfil'; bt.onclick = async () => { caja.hidden = !caja.hidden; if (!caja.hidden) await abrir(); };
    const app = /SaveDayApp/.test(navigator.userAgent); let ult = null; try { ult = localStorage.getItem('saveday.pruebas.ultimo'); if (p) localStorage.setItem('saveday.pruebas.ultimo', p[0]); } catch (e) {}
    const como = q.get('como') || (app && !p ? ult : null);
    // en la app se vuelve a entrar con el último perfil
    if (como && PERF.some(x => x[0] === como)) { if (yo !== como + DOM) return entrar(como); return irA(); }
    if (!p) { caja.hidden = false; abrir(k ? '' : 'Abre primero el enlace de ENTRAR.md en este navegador.'); }
  });
})();
