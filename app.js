// SaveDay · interfaz v2. Usa window.API (demo o Supabase), window.avatarSVG y window.SAVEDAY_CONFIG.
(function () {
const C = window.SAVEDAY_CONFIG;
if (!window.API) { document.getElementById('app').innerHTML = '<div class="empty" style="margin-top:48px">No pudimos conectar con SaveDay. Revisa tu internet y recarga la página.</div>'; return; }

// ---------------- Íconos ----------------
const P = {
  home:'<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  heart:'<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  verified:'<path d="M12 2.6c2.3 1.3 4.6 1.9 7.2 1.9.3 0 .6.3.6.6v5.4c0 5-3.2 8.6-7.6 10.9a.5.5 0 0 1-.4 0C7.4 19.1 4.2 15.5 4.2 10.5V5.1c0-.3.3-.6.6-.6 2.6 0 4.9-.6 7.2-1.9z" fill="currentColor" stroke="none"/><path d="M8.3 11.6l2.6 2.6 5.6-6.4" stroke="#fff" stroke-width="2.4"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>',
  shield:'<path d="M12 2.8c2.3 1.3 4.6 1.9 7.2 1.9v5.8c0 5-3.2 8.6-7.2 10.7-4-2.1-7.2-5.7-7.2-10.7V4.7c2.6 0 4.9-.6 7.2-1.9z" fill="currentColor" fill-opacity=".14"/><path d="M9 12.2l2.1 2.1 4-4.6"/>',
  crown:'<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 10H5z" fill="currentColor"/>',
  sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  doc:'<path d="M18.8 16.2V7.8l-4.6-4.6H6.4c-.7 0-1.2.5-1.2 1.2v15c0 .7.5 1.2 1.2 1.2h5.6"/><path d="M14.2 3.2v4.6h4.6M8.2 11.2h6M8.2 14.4h3.4"/><circle cx="16.6" cy="16.2" r="3" fill="currentColor" fill-opacity=".14"/><path d="M15.2 18.8l-.6 2.8 2-1 2 1-.6-2.8"/>',
  idcard:'<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="2.6" fill="currentColor" fill-opacity=".14"/><circle cx="8.6" cy="11" r="2.1"/><path d="M5.6 15.6c.7-1.4 1.7-2 3-2s2.3.6 3 2M14.2 9.8h4M14.2 12.6h2.6"/>',
  face:'<path d="M4 8.2V5.4C4 4.6 4.6 4 5.4 4h2.8M15.8 4h2.8c.8 0 1.4.6 1.4 1.4v2.8M20 15.8v2.8c0 .8-.6 1.4-1.4 1.4h-2.8M8.2 20H5.4C4.6 20 4 19.4 4 18.6v-2.8"/><circle cx="12" cy="12" r="4.6" fill="currentColor" fill-opacity=".14"/><path d="M10.4 11.2h.01M13.6 11.2h.01M10.6 13.6c.8.7 2 .7 2.8 0"/>',
  wa:'<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.6 4.6 0 0 1-2.8-2.8l.8-1-1-2z" fill="currentColor" stroke="none"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  pin:'<path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  flame:'<path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.6 2.8-5.6 3.8-9.3 2.2 1.4 3 3.4 3 5 1.1-.5 1.8-1.6 2-3 2.5 2 4.2 4.4 4.2 7.3 0 3.6-2.5 6.2-6.5 6.2z" fill="currentColor"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sos:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.4 6.5-5.4s5.9 2 6.5 5.4M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.7 2.8 2.4 3 5.2"/>',
  cap:'<path d="M2 8.5 12 4l10 4.5L12 13 2 8.5Z"/><path d="M6 10.5V16c2 2 10 2 12 0v-5.5M22 8.5V14"/>',
  pulse:'<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/><path d="M8 12h2.2l1.2-2.4 1.6 4.4 1.2-2H16"/>',
  tool:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.4-.4-2.3 2.9-2.1Z"/>',
  logout:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  spark:'<path d="M12 3c.8 4.2 2.8 6.2 7 7-4.2.8-6.2 2.8-7 7-.8-4.2-2.8-6.2-7-7 4.2-.8 6.2-2.8 7-7z"/><path d="M19 3v4M17 5h4"/>',
  chef:'<path d="M6 14a4 4 0 1 1 2.2-7.4 4 4 0 0 1 7.6 0A4 4 0 1 1 18 14v6H6z"/><path d="M6 17h12"/>',
  hammer:'<path d="M14 4.5 19.5 10l-2.5 2.5L11.5 7z"/><path d="M12.8 11.2 4.5 19.5a1.6 1.6 0 0 0 2.2 2.2L15 13.4"/>',
  glass:'<path d="M7 3h10l-1.2 7.5a3.8 3.8 0 0 1-7.6 0z"/><path d="M12 14v6M8 21h8"/>',
  bag:'<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  truck:'<path d="M2 6h12v10H2zM14 10h4.5L22 13.5V16h-8"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  car:'<path d="M5 15v-4l2-5h10l2 5v4"/><path d="M3 15h18v3H3z"/><circle cx="7.5" cy="12.5" r=".8"/><circle cx="16.5" cy="12.5" r=".8"/>',
  scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.8 20 18M8.5 16.2 20 6"/>',
  shirt:'<path d="M8 4 3.5 7l2 3.5L8 9.5V20h8V9.5l2.5 1 2-3.5L16 4a4 4 0 0 1-8 0z"/>',
  gift:'<rect x="3.6" y="8.4" width="16.8" height="4" rx="1.2" fill="currentColor" fill-opacity=".14"/><path d="M5 12.4v7.2c0 .5.4.9.9.9h12.2c.5 0 .9-.4.9-.9v-7.2M12 8.4v12.1M12 8.4C10.6 5 7.2 4.4 7.2 6.6c0 1.3 2 1.8 4.8 1.8zM12 8.4c1.4-3.4 4.8-4 4.8-1.8 0 1.3-2 1.8-4.8 1.8z"/>',
  video:'<rect x="3" y="6" width="13" height="12" rx="2.4" fill="currentColor" fill-opacity=".14"/><path d="M16 10.4l4.2-2.4c.4-.2.8 0 .8.5v7c0 .5-.4.7-.8.5L16 13.6"/>',
  book:'<path d="M4 5.6c0-.9.7-1.6 1.6-1.6H11v16H5.6c-.9 0-1.6-.7-1.6-1.6z" fill="currentColor" fill-opacity=".14"/><path d="M11 4h7.4c.9 0 1.6.7 1.6 1.6v12.8c0 .9-.7 1.6-1.6 1.6H11M11 4v16M14 8.4h3M14 11.6h3"/>',
  trash:'<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/>'
};
const I = (n, cls = 'i') => `<svg class="${cls}" data-ic="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

const CATS = [
  {id:"hogar",name:"Hogar y limpieza",desc:"Limpieza, lavado, jardinería",icon:"home",color:"#D97706",subs:["Limpieza del hogar", "Lavado de ropa", "Lavado de zapatillas", "Lavado y planchado de prendas", "Cuidado de niños", "Jardinería"]},
  {id:"belleza",name:"Belleza y cuidado personal",desc:"Cabello, uñas, pestañas",icon:"spark",color:"#DB2777",subs:["Corte de cabello", "Tintes y retoque de raíces", "Hidratación capilar", "Peinados", "Manicure y pedicure", "Pestañas", "Estilismo a domicilio"]},
  {id:"cocina",name:"Cocina y gastronomía",desc:"Cocina, repostería, eventos",icon:"chef",color:"#EA580C",subs:["Cocina a domicilio", "Ayudante de cocina", "Preparación de alimentos", "Apoyo en preparación de eventos", "Ayudante de repostería"]},
  {id:"construccion",name:"Construcción y reparaciones",desc:"Gasfitería, pintura, electricidad",icon:"hammer",color:"#A16207",subs:["Gasfitería", "Reparaciones y mantenimiento del hogar", "Construcción y obras", "Obreros y ayudantes de construcción", "Pintores", "Carpintería", "Electricista", "Técnicos de electrodomésticos", "Técnico de PC"]},
  {id:"educacion",name:"Educación y apoyo académico",desc:"Clases, refuerzo, tareas",icon:"cap",color:"#2563EB",subs:["Profesores a domicilio", "Reforzamiento escolar", "Apoyo en tareas y proyectos escolares", "Clases particulares", "Pre-U", "Inglés", "Quechua", "Música"]},
  {id:"eventos",name:"Eventos y personal temporal",desc:"Mozos, ventas, campañas",icon:"glass",color:"#7C3AED",subs:["Mozos para eventos", "Vendedoras", "Personal de atención al cliente", "Personal de apoyo para campañas", "Ayudantes de cocina para eventos"]},
  {id:"salud",name:"Salud y enfermería",desc:"Solo colegiados",icon:"pulse",color:"#059669",subs:["Enfermería a domicilio", "Aplicación de inyectables", "Curaciones", "Atención y cuidados básicos de enfermería", "Psicología", "Nutrición"]},
  {id:"mandados",name:"Mandados, compras y trámites",desc:"Mercado, documentos, encargos",icon:"bag",color:"#0891B2",subs:["Compras en mercados", "Compras de supermercado", "Recojo y entrega de documentos", "Trámites documentarios", "Gestiones y diligencias personales", "Recojo de encargos"]},
  {id:"transporte",name:"Cargas",desc:"Carga, mudanzas, almacén",icon:"truck",color:"#4F46E5",subs:["Carga y descarga de cajas", "Ayudantes de mudanza", "Apoyo en almacenes"]},
  {id:"automotriz",name:"Automotriz",desc:"Lavado y detallado",icon:"car",color:"#DC2626",subs:["Lavado de autos", "Limpieza interior de vehículos", "Lavado de motos", "Limpieza y detallado automotriz"]},
  {id:"manualidades",name:"Manualidades y creatividad",desc:"Maquetas, regalos, detalles",icon:"scissors",color:"#C026D3",subs:["Trabajos escolares y maquetas", "Cartas personalizadas", "Arreglos y detalles", "Regalos personalizados", "Manualidades", "Decoración artesanal"]},
  {id:"costura",name:"Confección y costura",desc:"Arreglos, cierres, a medida",icon:"shirt",color:"#E11D48",subs:["Costura de prendas", "Arreglos de ropa", "Cambio de cierres", "Ajustes y entallados", "Confección personalizada"]},
  {id:"cerrajeria",name:"Cerrajería",desc:"Chapas y llaves",icon:"key",color:"#475569",subs:["Apertura de cerraduras con autorización", "Cambio de chapas", "Reparación de cerraduras", "Duplicado y programación de llaves"]},
  {id:"reciclaje",name:"Reciclaje y retiro de objetos",desc:"Chatarra, muebles, voluminosos",icon:"trash",color:"#16A34A",subs:["Chatarreros", "Recojo de fierros", "Retiro de electrodomésticos antiguos", "Recojo de muebles en desuso", "Retiro de objetos voluminosos"]}
];
// Colores por categoría (se generan aquí para no repetir 14 bloques de CSS)
(() => { const st = document.createElement('style'); st.textContent = CATS.map(c => `[data-cat="${c.id}"]{--c:${c.color};--cs:color-mix(in srgb,${c.color} 13%,var(--surface))}
:root[data-theme="dark"] [data-cat="${c.id}"]{--c:color-mix(in srgb,${c.color} 65%,#fff)}`).join('\n'); document.head.appendChild(st); })();
const DISTRITOS = null; // v8: ver LIMA_D, CALLAO_D y REGION_D más abajo
const DIAS = ['D','L','M','M','J','V','S'];
const ROT = ['limpiar tu casa','tu manicure','clases de matemática','tu mudanza','lavar tu auto','arreglar tu ropa'];
const TAGS = { rapido:['bolt','Responde rápido'], puntual:['clock','Puntual'], amable:['smile','Amable'], igual:['eye','Igual que en el perfil'] };
// Formación del proveedor: el color de sus estrellas lo identifica rápido
const FORM = { independiente:'Independiente', tecnico:'Técnico', profesional:'Profesional', estudiante:'Estudiante' };
const FORM_PL = { independiente:'Independientes', tecnico:'Técnicos', profesional:'Profesionales', estudiante:'Estudiantes' };
const FORM_K = ['independiente','tecnico','profesional','estudiante'];
// "egresado" (datos antiguos) se separa en técnico (instituto) o profesional (universidad)
const normForm = (f, det) => f === 'egresado' ? (/(instituto|senati|sencico|tecsup|cetpro|isil|ipad|cibertec|idat|toulouse|técnic|tecnic|carrión|carrion|montalvo)/i.test(det || '') ? 'tecnico' : 'profesional') : f;
const formOf = s => { const f = normForm(s && s.formacion, s && s.formacionDet); return FORM[f] ? f : 'independiente'; };
function fstars(s, big){
  const f = formOf(s), r = s.n ? s.rating : 0, full = Math.round(r);
  return `<span class="fstars f-${f}${big?' big':''}" title="${FORM[f]}" aria-label="${FORM[f]}${s.n?', nota '+r.toFixed(1):''}">${[1,2,3,4,5].map(i=>`<i class="${i<=full?'on':''}">★</i>`).join('')}${s.n?`<b>${r.toFixed(1)}</b><small>(${s.n})</small>`:'<small>Nuevo</small>'}</span>`;
}
const trab = s => s == null || s.trabajos == null ? '' : `<span class="trab${s.trabajos ? '' : ' nuevo'}">${s.trabajos ? I('check') + ' ' + s.trabajos + (s.trabajos === 1 ? ' trabajo' : ' trabajos') : 'Nuevo en SaveDay'}</span>`;
const formChip = s => { const f = formOf(s); return (s.empresa ? `<span class="fchip empresa">${I('verified')} Empresa verificada · ${esc(s.empresa)}</span>` : '') + `<span class="fchip f-${f}"><i></i>${FORM[f]}${s.formacionDet?` · ${esc(s.formacionDet)}`:''}${s.formacionOk&&f!=='independiente'?' '+I('check'):''}</span>`; };
const formLegend = (sel) => `<div class="flegend" role="group" aria-label="Formación">${FORM_K.map(f=>`<button class="fchip f-${f}" data-form="${f}" aria-pressed="${sel===f}"><i></i>${FORM_PL[f]}</button>`).join('')}</div>`;
const CTAGS = { puntual:'Puntual', respetuoso:'Respetuoso', pago:'Pagó lo acordado' };

const S = { view:'inicio', cat:null, sub:null, q:'', dist:'', filter:null, form:null, user:null, wallet:{credits:0}, services:[], favs:[], seen:new Set(), after:null, safety:null };
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const soles = n => 'S/ ' + Number(n).toFixed(2).replace(/\.00$/, '');
const catOf = id => CATS.find(c => c.id === id);
const FORM_BG = { independiente:'#FFE48A', tecnico:'#A9E2CF', profesional:'#D3C4FA', estudiante:'#BBCEF6' };
const avatar = p => avatarSVG({ seed: p.seed, g: p.g, age: p.age, bg: p.formacion ? FORM_BG[formOf(p)] || FORM_BG.independiente : undefined });
const av = (p, cls = '') => `<span class="av ${cls}">${avatar(p)}</span>`;
const daysTo = d => Math.ceil((new Date(d + 'T12:00') - Date.now()) / 864e5);
const daysAgo = d => Math.floor((Date.now() - new Date(d + 'T12:00')) / 864e5);
function toast(t, son){ if (son) sonar(son); const el=$('#toast'); el.textContent=t; el.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>el.hidden=true,3200); }
const run = fn => async (...a) => { try { return await fn(...a) } catch (e) { console.error(e); toast(e.message || 'Algo salió mal. Intenta otra vez.', 'error') } };
const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

// ---------------- Prestigio ----------------
function nivel(s){
  if (!s.verified) return 'pendiente';
  const rp = s.n ? (s.tags?.rapido || 0) / s.n : 0;
  const culOk = !s.culVence || daysTo(s.culVence) >= 0;
  const [, c, d, o] = C.NIVELES;
  if (s.oro && culOk && !s.reportes && s.n >= o.n && s.rating >= o.nota && rp >= o.rapido) return 'oro';
  if (!s.reportes && s.n >= d.n && s.rating >= d.nota && rp >= d.rapido) return 'destacado';
  if (s.n >= c.n && s.rating >= c.nota) return 'confiable';
  return 'nuevo';
}
const LV = { pendiente:['flag','En revisión'], nuevo:['sparkle','Nuevo'], confiable:['shield','Confiable'], destacado:['star','Destacado'], oro:['crown','Oro'] };
const lvlBadge = id => `<span class="lvl ${id}">${I(LV[id][0])}${LV[id][1]}</span>`;
const LORDER = { oro:4, destacado:3, confiable:2, nuevo:1, pendiente:0 };
function badgesOf(s){
  const b = [];
  const pct = k => s.n ? (s.tags?.[k] || 0) / s.n : 0;
  if (s.respMin != null && s.respMin <= 15) b.push(['bolt', `Responde en ~${s.respMin} min`]);
  else if (pct('rapido') >= .6) b.push(['bolt', 'Responde rápido']);
  if (pct('puntual') >= .6) b.push(['clock', 'Puntual']);
  if (pct('igual') >= .7) b.push(['eye', 'Igual que en el perfil']);
  if (s.colegiatura) b.push(['idcard', 'Colegiatura verificada']);
  if (s.culVence && daysTo(s.culVence) >= 0) b.push(['doc', 'CUL vigente']);
  if (s.n >= 100) b.push(['users', `+${Math.floor(s.n / 10) * 10} clientes`]);
  if (s.video) b.push(['play', 'Con video']);
  return b;
}
const bdg = ([i, t]) => `<span class="bdg">${I(i)}${esc(t)}</span>`;
const score = s => (s.penalizado ? -400 : 0) + (s.boosted ? 1000 : 0) + (s.featured ? 500 : 0) + LORDER[nivel(s)] * 50 + s.rating * Math.log10(s.n + 1) * 10 + (s.online ? 25 : 0) + (s.respMin && s.respMin <= 15 ? 15 : 0);

// ---------------- Navegación ----------------
let adelantado = null;
async function refreshUser(){ S.user = await API.getUser(); [S.wallet, S.favs, S.dirs] = await Promise.all([API.wallet(), API.favorites(), S.user && API.misDirecciones ? API.misDirecciones().catch(() => []) : []]); renderNav(); registrarPush();
  if (S.user && S.user.completo !== false && adelantado !== S.user.id) { adelantado = S.user.id; const prov = S.user.role === 'proveedor'; setTimeout(() => { if (S.user && API.adelantar) API.adelantar(prov); }, 900); } if (!S.user) adelantado = null; }
function renderNav(){
  const u = S.user;
  $('#tabs').innerHTML = [
    ['inicio', I('home'), 'Inicio'], ['buscar', I('search'), 'Buscar'], ['cotizaciones', I('quote'), 'Panel'], ...(UCF().TIPOS.length ? [['urgente', I('bolt'), 'Urgente']] : []), ['mensajes', I('chat'), 'Mensajes'], ['guardados', I('heart'), 'Guardados'],
    ['cuenta', u ? `<span class="me">${fotoU(u)}</span>` : I('user'), u ? 'Perfil' : 'Ingresar']
  ].map(([v, ic, l]) => `<button data-view="${v}" aria-current="${S.view===v}">${ic}<span>${l}</span>${v==='guardados'&&S.favs.length?`<span class="dot">${S.favs.length}</span>`:''}${v==='mensajes'&&S.unread?.msgs?`<span class="dot">${S.unread.msgs}</span>`:''}${v==='cotizaciones'&&S.unread?.cot?`<span class="dot">${S.unread.cot}</span>`:''}</button>`).join('');
  const bb = $('#bellBtn'); if (bb) { bb.innerHTML = I('bell') + (S.unread?.notis ? `<span class="dot">${S.unread.notis}</span>` : ''); bb.onclick = abrirNotis; }
  contarNoLeidos().then(n => { const k = JSON.stringify(n || {}); if (k !== JSON.stringify(S.unread || {})) { S.unread = n; renderNav(); } });
  $$('#tabs button').forEach(b => b.onclick = () => go(b.dataset.view));
  const prov = u && (u.role === 'proveedor' || (S.services||[]).some(x => x.providerId === u.id));
  $('#wallet').innerHTML = prov ? `<span class="k">${I('key')}</span>${soles((S.wallet||{}).saldo||0)}<span class="lbl2">&nbsp;saldo</span>` : '';
  $('#wallet').hidden = !prov;
  $('#modeTag').textContent = API.mode === 'demo' ? 'Demo' : 'Beta';
}
function go(v){ S.view = v; renderNav(); render(); window.scrollTo(0, 0); }
function requireLogin(next, msg){ if (S.user) return true; S.after = next; close(); go('cuenta'); toast(msg || 'Inicia sesión para continuar'); return false; }
const VIEWS = {};
let rotTimer;
// Pinta la vista con lo último que se vio, la actualiza si algo cambió y muestra una barra si demora. Si la persona ya tocó algo, no se vuelve a pintar.
let nRender = 0, renderListo = 0, vistaTocada = false;
['pointerdown', 'input', 'keydown', 'change'].forEach(ev => document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('#app')) vistaTocada = true; }, { capture: true, passive: true }));
function barraCarga(on){ let b = $('#carga'); if (!b) { b = document.createElement('div'); b.id = 'carga'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Cargando'); document.body.appendChild(b); } b.hidden = !on; }
async function render(){ clearInterval(rotTimer); if (S.user && S.user.completo === false) { document.body.classList.remove('en-portada'); return completarDatos(); }
  const n = ++nRender, v = S.view, fin = API.vistaRapida ? API.vistaRapida() : null; vistaTocada = false; document.body.classList.toggle('en-portada', v === 'portada');
  const tm = setTimeout(() => { if (n === nRender) barraCarga(true); }, 150); let cambio = null;
  try { await VIEWS[v](); } finally { cambio = fin && fin(); clearTimeout(tm); if (n === nRender) { barraCarga(false); renderListo = n; } }
  if (n !== nRender) { if (renderListo === nRender && S.view !== v && !vistaTocada) await VIEWS[S.view](); return; }   // una vista lenta terminó después de cambiar a otra
  if (cambio && await cambio && n === nRender && S.view === v && !vistaTocada && !$('#modal').innerHTML) { const y = scrollY; await VIEWS[v](); if (n === nRender) scrollTo(0, y); } }

// ---------------- Inicio ----------------

function bindCards(root = document){
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => perfil(S.services.find(s => s.id === b.dataset.open)));
  root.querySelectorAll('[data-fav]').forEach(b => b.onclick = run(async e => { e.stopPropagation(); if (!requireLogin(null, 'Inicia sesión para guardar')) return;
    const on = await API.toggleFavorite(b.dataset.fav); S.favs = await API.favorites(); b.setAttribute('aria-pressed', on); renderNav(); toast(on ? 'Guardado en tus favoritos' : 'Quitado de guardados');
    if (!on && S.view === 'guardados') quitarDeGuardados(b.dataset.fav); }));
}
const FILTERS = [['online','En línea ahora','eye'],['oro','Nivel Oro','crown'],['rapido','Responde rápido','bolt'],['top','Mejor valorados','star'],['barato','Más económicos','key'],['video','Con video','play']];
VIEWS.inicio = async function(){
  S.q = ''; S.cat = S.sub = null; S.dist = ''; S.verTodos = false;   // la búsqueda vive en la pestaña Buscar
  [S.services, S.works] = await Promise.all([API.listServices(), API.listWorks().catch(() => [])]);
  drawInicio();
};
function drawInicio(){
  const all = S.services.filter(s => s.active);
  const km = s => { const g = geoOf(s); return g ? kmEntre(miLugar(), g) : 9999; };
  const cerca = all.filter(s => km(s) <= 25).sort((a,b) => score(b) - score(a));
  const list = cerca.length ? cerca : [...all].sort((a,b) => km(a) - km(b));
  const online = all.filter(s => s.online).sort((a,b) => score(b) - score(a));
  const top = [...all].sort((a,b) => b.rating * Math.log10(b.n+1) - a.rating * Math.log10(a.n+1)).slice(0, 3);
  $('#app').innerHTML = `
  <section class="caja" id="caja">${cajaPedir()}</section>
  <div id="pidebox"></div>
  <div class="rubros">${CATS.map(rubroBtn).join('')}</div>
  ${online.length ? `<div class="section-h"><h2>En línea ahora</h2></div>${filaEnLinea(online.slice(0, 8))}` : ''}
  ${(S.works||[]).length ? `<div class="section-h"><h2>Recién hechos</h2><button class="link" id="gowork">Ver todos</button></div><div class="obras">${S.works.slice(0,8).map(w=>{ const s = S.services.find(x => x.id === w.serviceId); return `<button class="obra" data-open="${s ? s.id : ''}">${trabajoImg(w)}<span>${s ? `<span class="avr">${avatar(s)}</span>` : ''}<b>${esc(w.title)}</b></span></button>`; }).join('')}</div>` : ''}
  ${top.length > 2 ? `<section class="mejores"><div><h2>Los mejores de la semana</h2></div>
    <ol>${top.map((s,i)=>`<li><button data-open="${s.id}"><span class="n">${i+1}</span><span class="avr">${avatar(s)}</span><span class="t"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></span><span class="r"><b>${s.rating.toFixed(1)}</b><small>de 5</small></span></button></li>`).join('')}</ol></section>` : ''}
  <div class="section-h"><h2>Cerca de ti</h2></div>
  <div class="gente">${list.slice(0, 6).map(filaServicio).join('')}</div>
  ${list.length > 6 ? `<button class="btn line ancho" id="vermas">Ver a todos</button>` : ''}
  ${legal()}`;
  bindCaja(); pintarCajaPedir();
  { const vm = $('#vermas'); if (vm) vm.onclick = () => { S.verTodos = true; S.ordB = 'cerca'; go('buscar'); }; }
  { const gw = $('#gowork'); if (gw) gw.onclick = () => go('trabajos'); }
  $$('.rub').forEach(b => b.onclick = () => { S.cat = b.dataset.c; S.sub = null; S.q = ''; S.modo = 'lista'; go('buscar'); });
  bindCards();
}
function legal(){ return `<footer class="legal"><span>SaveDay · Lima, Perú</span><button class="link" data-act="reclamo">${I('book')} Libro de Reclamaciones</button><span>Datos protegidos según Ley N.º 29733</span><button class="link" data-act="seguridad">Seguridad</button><button class="link" data-act="portada">Conoce SaveDay</button></footer>`; }
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'reclamo') reclamo(); if (a.dataset.act === 'seguridad') go('seguridad'); if (a.dataset.act === 'portada') go('portada'); });

// ---------------- Modal ----------------
function openModal(html, cat){ $('#modal').innerHTML = `<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" ${cat?`data-cat="${cat}"`:''}><button class="x" aria-label="Cerrar">${I('x')}</button>${html}</div></div>`;
  const sc = $('.scrim'); sc.onclick = e => { if (e.target === sc) close(); }; $$('.x').forEach(x => x.onclick = close); }
function close(){ setTimeout(() => { if (S.user) { S.unread = null; renderNav(); if (S.view === 'mensajes' && !$('#modal .sheet')) VIEWS.mensajes(); } }, 0); if (typeof stopCam === 'function') stopCam(); try { clearInterval(chatPoll); } catch (e) {} if (typeof payPoll !== 'undefined') clearInterval(payPoll); $('#modal').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

// ---------------- Perfil ----------------
async function perfil(s){
  if (!s) return;
  API.addView(s.id);
  const c = catOf(s.cat); const lv = nivel(s);
  const [ct, revs, wks] = await Promise.all([API.getContact(s.providerId), API.reviews(s.providerId), API.listWorks(s.id).catch(() => [])]);
  const fav = S.favs.includes(s.id);
  const po = s.portada || {}, conPortada = po.foto || (po.estilo && po.estilo !== 'rubro');
  const dato = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  const cifra = [[s.n ? s.rating.toFixed(1) : '—', s.n ? `${s.n} ${s.n === 1 ? 'reseña' : 'reseñas'}` : 'sin reseñas'], [s.trabajos != null ? s.trabajos : '—', s.trabajos === 1 ? 'trabajo' : 'trabajos'], ...(s.respMin ? [[`${s.respMin} min`, 'en responder']] : [])];
  openModal(`<div class="perf">
    <div class="banda b-perf"><button class="b-fav" id="pfav" aria-pressed="${fav}" aria-label="Guardar">${I('heart')}<span class="sr">${fav ? 'Guardado' : 'Guardar'}</span></button>
      <div><h2>${esc(s.name)}</h2><p>${esc(s.sub)}${s.formacionDet ? `, ${esc(s.formacionDet)}` : `, ${FORM[formOf(s)].toLowerCase()}`}</p>${s.online ? '<p class="enl">En línea ahora</p>' : ''}</div><span class="avr">${avatar(s)}</span></div>
    ${conPortada ? coverHtml(s, true) : ''}
    <div class="pad">
      <div class="cifras">${cifra.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
      <dl class="datos">${dato('Servicios', subsDe(s).length > 1 ? subsDe(s).map(esc).join(', ') : '')}${dato('Zona', geoOf(s) && s.dist !== 'Online' ? `${esc(s.dist)}, ${distTxt(s)}` : distTxt(s))}${dato('Atiende', [diasTxt(s.days), esc(s.hours || '')].filter(Boolean).join(', '))}
        ${dato('Verificado', s.verified ? `DNI, rostro y antecedentes${s.culVence && daysTo(s.culVence) >= 0 ? '' : s.culVence ? '. Certificado por renovar' : ''}` : 'Revisión en curso')}
        ${dato('Colegiatura', s.colegiatura ? esc(s.colegiatura) : '')}${dato('Empresa', s.empresa ? esc(s.empresa) : '')}${dato('Nivel', LV[lv][1])}</dl>
      <h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p>
      ${!conPortada && po.lema ? `<p><b>${esc(po.lema)}</b></p>` : ''}
      <div id="presBox" data-pid="${esc(s.providerId||'')}"></div>
      ${subsDe(s).some(x => x === 'Niñera' || x === 'Cuidado de niños') ?`<div class="alert"><b>Cuidado de niños:</b> exigimos certificado sin antecedentes renovado cada 90 días, verificación de rostro y referencias. Recomendamos una entrevista previa con tus hijos presentes.</div>`:''}
      ${s.video?`<h3>En video</h3><video class="video" src="${esc(s.video)}" controls playsinline></video>`:''}
      ${wks.length ? `<h3>Trabajos anteriores</h3><div class="hscroll thumbs">${wks.map(w=>`<figure class="wthumb">${trabajoImg(w)}<figcaption>${esc(w.title)}</figcaption></figure>`).join('')}</div>` : ''}
      <h3>Lo que dicen</h3>${revs.length ? `<ul class="dicen">${revs.slice(0,6).map(r=>`<li>${r.comment ? `<p>${esc(r.comment)}</p>` : ''}<small><b>${r.rating} de 5</b> ${esc(r.author)}, ${/^\d{4}-/.test(r.date || '') ? new Date(r.date + 'T12:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'long' }) : esc(r.date)}${(r.tags||[]).filter(t=>TAGS[t]).length ? `. ${r.tags.filter(t=>TAGS[t]).map(t=>TAGS[t][1]).join(', ')}` : ''}</small>${r.respuesta?`<div class="resp"><b>Respuesta de ${esc(primerNombre(s))}</b>${esc(r.respuesta.texto)}</div>`:''}</li>`).join('')}</ul>` : '<p class="note">Aún no tiene reseñas.</p>'}
      <button class="link" id="prep">Reportar a ${esc(primerNombre(s))}</button>
    </div>
    <div class="cta" id="cta"></div></div>`, s.cat);
  drawCta(s, ct); pintarPresentacion(s);
  $('#pfav').onclick = run(async () => { if (!requireLogin(() => perfil(s))) return; const on = await API.toggleFavorite(s.id); S.favs = await API.favorites(); renderNav();
    const b = $('#pfav'); if (b) { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Quitar de guardados' : 'Guardar'); b.querySelector('span').textContent = on ? 'Guardado' : 'Guardar'; }
    toast(on ? 'Guardado en tus favoritos' : 'Quitado de guardados');
    document.querySelectorAll(`[data-fav="${s.id}"]`).forEach(x => x.setAttribute('aria-pressed', on));
    if (S.view === 'guardados') { if (on) VIEWS.guardados(); else quitarDeGuardados(s.id); } });
  $('#prep').onclick = () => { if (requireLogin(() => perfil(s))) reportar(s); };
}
// [1,2,3,4,5,6] → "Lunes a sábado"
function diasTxt(ds){
  const N = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']; const v = [1,2,3,4,5,6,0].map(d => (ds || []).includes(d)); const n = v.filter(Boolean).length;
  if (!n) return ''; if (n === 7) return 'Todos los días'; const a = v.indexOf(true), b = v.lastIndexOf(true);
  if (n > 2 && b - a + 1 === n) return `${N[a]} a ${N[b].toLowerCase()}`; const l = N.filter((_, i) => v[i]).map((x, i) => i ? x.toLowerCase() : x); return l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0];
}
const waLink = (num, s) => `https://wa.me/51${String(num).replace(/\D/g,'').slice(-9)}?text=${encodeURIComponent(`Hola ${s.name.replace(/^(Ps\.|Lic\.|Don)\s/,'').split(' ')[0]}, te vi en SaveDay (${s.sub}). ¿Tienes disponibilidad?`)}`;
function drawCta(s, ct){
  const box = $('#cta'); if (!box) return;
  const mine = S.user && s.providerId === S.user.id;
  box.innerHTML = mine ? '<span class="note">Este es tu anuncio.</span>' : `<button class="btn line" id="pchat">Chatear</button><button class="btn aji" id="pbook">Reservar</button>`;

  const pc = $('#pchat'); if (pc) pc.onclick = () => abrirChatCon(s);
  const pb = $('#pbook'); if (pb) pb.onclick = () => reservar(s);
}
function drawCta0(s, ct){
  const box = $('#cta'); if (!box) return;
  if (ct.unlocked) {
    box.innerHTML = `<div class="contact-open grow"><span class="lbl">WhatsApp de ${esc(s.name.split(' ')[0])}</span><span class="num">${esc(ct.whatsapp)}</span><span class="note" style="overflow-wrap:anywhere">${esc(ct.email)}</span></div>
      <div style="display:flex;flex-direction:column;gap:8px;flex:1 1 200px">
        <a class="btn wa" href="${waLink(ct.whatsapp, s)}" target="_blank" rel="noopener">${I('wa')} Escribir por WhatsApp</a>
        <div class="row"><button class="btn ghost sm" id="cp">${I('copy')} Copiar</button><button class="btn ghost sm" id="rv">${I('star')} Calificar</button></div></div>`;
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(ct.whatsapp.replace(/\s/g,'')); toast('Número copiado'); } catch (e) { toast('Mantén presionado el número para copiarlo'); } };
    $('#rv').onclick = () => calificar(s);
    return;
  }
  const cr = S.wallet.credits || 0;
  box.innerHTML = `<div class="grow"><span class="price">S/ ${s.price}<small> /${esc(s.unit)}</small></span><br><span class="note">${I('lock')} WhatsApp ${esc(ct.whatsapp)}</span></div>
    ${!S.user ? `<button class="btn big" id="unl">${I('key')} Ingresa para ver su contacto</button>` :
      cr > 0 ? `<button class="btn big aji" id="unl">${I('key')} Ver WhatsApp · usa 1 de tus ${cr}</button>` :
      `<button class="btn big" id="unl">${I('key')} Elegir un plan para ver su contacto</button>`}`;
  $('#unl').onclick = run(async () => {
    if (!requireLogin(() => perfil(s), 'Inicia sesión para ver contactos')) return;
    if (!(S.wallet.credits > 0)) { close(); go('planes'); toast('Te quedaste sin contactos. Elige un plan.'); return; }
    const r = await API.unlock(s.providerId);
    if (r === 'ok') { S.wallet = await API.wallet(); renderNav(); confetti(); toast('¡Contacto desbloqueado!', 'exito'); drawCta(s, await API.getContact(s.providerId)); }
    else if (r === 'sin_creditos') { close(); go('planes'); }
    else if (r === 'reputacion') toast(`Tu nota como cliente está bajo ${C.CLIENTE_NOTA_MIN}. Por ahora no puedes desbloquear contactos.`);
    else requireLogin(() => perfil(s));
  });
}

// ---------------- Calificar / reportar ----------------
function starPicker(id, init = 5){ return `<div class="starpick" id="${id}" data-v="${init}">${[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" class="${n<=init?'on':''}" aria-label="${n} estrellas">${I('star')}</button>`).join('')}</div>`; }
function bindStars(id){ const el = $('#'+id); el.querySelectorAll('button').forEach(b => b.onclick = () => { el.dataset.v = b.dataset.n; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.n <= +b.dataset.n)); }); }
function bindTags(id){ $('#'+id).querySelectorAll('button').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); }
const pickedTags = id => [...$('#'+id).querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.t);
function calificar(s){
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">¿Cómo te fue con ${esc(s.name.split(' ')[0])}?</h2>
    <p class="note">Tu reseña ayuda a otros y suma a su nivel en SaveDay.</p>
    ${starPicker('st')}
    <div class="field" style="margin-top:12px"><span class="lbl">¿Qué destacas?</span><div class="tagpick" id="tg">${Object.entries(TAGS).map(([k,[i,t]])=>`<button type="button" data-t="${k}" aria-pressed="false">${I(i)} ${t}</button>`).join('')}</div></div>
    <div class="field" style="margin-top:12px"><label for="cm">Comentario (opcional)</label><textarea id="cm" maxlength="300"></textarea></div>
    <button class="btn big" id="send" style="width:100%;margin-top:14px">Publicar reseña</button></div>`, s.cat);
  bindStars('st'); bindTags('tg');
  $('#send').onclick = run(async () => { await API.reviewProvider(s.providerId, { rating: +$('#st').dataset.v, tags: pickedTags('tg'), comment: $('#cm').value.trim() }); S.services = await API.listServices(); toast('¡Gracias! Tu reseña ya está publicada.'); close(); if (S.view !== 'inicio') render(); });
}
function reportar(s){
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">Reportar a ${esc(s.name)}</h2>
    <p class="note">El equipo revisa cada reporte en menos de 24 horas. Si hay un delito, lo derivamos a la PNP.</p>
    <div class="field"><label for="rr">Motivo</label><select id="rr"><option>Pidió o insinuó servicios íntimos</option><option>No es la persona de las fotos</option><option>Pidió pagos por adelantado sospechosos</option><option>Fue agresivo o irrespetuoso</option><option>Otro</option></select></div>
    <div class="field" style="margin-top:10px"><label for="rd">Detalle</label><textarea id="rd"></textarea></div>
    <button class="btn big" id="rs" style="width:100%;margin-top:14px">Enviar reporte</button></div>`);
  $('#rs').onclick = run(async () => { await API.report(s.providerId, $('#rr').value + ': ' + $('#rd').value.trim()); close(); toast('Reporte enviado. Gracias por cuidar la comunidad.'); });
}

// ---------------- Descubrir (swipe) ----------------
VIEWS.descubrir = async function(){
  S.services = await API.listServices();
  drawDeck();
};
function drawDeck(){
  const pool = S.services.filter(s => s.active && !S.seen.has(s.id) && (!S.cat || s.cat === S.cat)).sort((a,b) => score(b) - score(a));
  $('#app').innerHTML = `<div class="deck-wrap"><div style="text-align:center"><h1 style="font-size:30px">Descubrir</h1><p class="lead" style="margin:4px 0 0">Desliza a la derecha para guardar, a la izquierda para pasar.</p></div>
    <div class="chips" style="justify-content:center">${[{id:'',name:'Todo'},...CATS].map(k=>`<button class="chip" data-dc="${k.id}" aria-pressed="${(S.cat||'')===k.id}">${k.name}</button>`).join('')}</div>
    <div class="deck" id="deck">${pool.length ? pool.slice(0,3).reverse().map((s,i,arr)=>deckCard(s, i === arr.length-1)).join('') : `<div class="empty" style="position:absolute;inset:0;display:grid;place-items:center">Viste a todos por ahora.<br><br><button class="btn" id="again">Volver a empezar</button></div>`}</div>
    ${pool.length?`<div class="deck-actions"><button class="round pass" id="bp" aria-label="Pasar">${I('x')}</button><button class="round go" id="bg" aria-label="Ver perfil">${I('key')}</button><button class="round save" id="bs" aria-label="Guardar">${I('heart')}</button></div>
    <span class="deck-hint">Usa ← y → del teclado</span>`:''}</div>`;
  $$('[data-dc]').forEach(b => b.onclick = () => { S.cat = b.dataset.dc || null; drawDeck(); });
  const ag = $('#again'); if (ag) ag.onclick = () => { S.seen.clear(); drawDeck(); };
  if (!pool.length) return;
  const top = $('#deck .dcard:last-child'); const s = pool[0];
  const decide = run(async dir => {
    top.style.transform = `translateX(${dir*130}%) rotate(${dir*22}deg)`; top.style.opacity = 0;
    S.seen.add(s.id);
    if (dir > 0 && S.user && !S.favs.includes(s.id)) { await API.toggleFavorite(s.id); S.favs = await API.favorites(); renderNav(); toast(`${s.name.split(' ')[0]} guardado`); }
    else if (dir > 0 && !S.user) toast('Ingresa para guardar tus favoritos');
    setTimeout(drawDeck, 260);
  });
  $('#bp').onclick = () => decide(-1); $('#bs').onclick = () => decide(1); $('#bg').onclick = () => perfil(s);
  document.onkeydown = e => { if (S.view !== 'descubrir' || $('#modal').innerHTML) return; if (e.key === 'ArrowLeft') decide(-1); if (e.key === 'ArrowRight') decide(1); };
  let x0 = null, dx = 0;
  top.onpointerdown = e => { x0 = e.clientX; dx = 0; top.classList.add('drag'); top.setPointerCapture(e.pointerId); };
  top.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; top.style.transform = `translateX(${dx}px) rotate(${dx/18}deg)`;
    top.querySelector('.stamp.save').style.opacity = Math.max(0, dx/120); top.querySelector('.stamp.pass').style.opacity = Math.max(0, -dx/120); };
  top.onpointerup = () => { top.classList.remove('drag'); if (Math.abs(dx) > 110) decide(Math.sign(dx)); else { top.style.transform = ''; top.querySelectorAll('.stamp').forEach(x => x.style.opacity = 0); if (Math.abs(dx) < 6) perfil(s); } x0 = null; };
}
function deckCard(s, isTop){
  const c = catOf(s.cat);
  return `<div class="dcard" data-cat="${s.cat}" style="${isTop?'':'transform:scale(.95) translateY(14px);filter:brightness(.97)'}">
    <span class="stamp save">GUARDAR</span><span class="stamp pass">PASAR</span>
    <div class="top"><div class="pattern"></div><span class="big">${avatar(s)}</span></div>
    <div class="info"><div style="display:flex;gap:6px;flex-wrap:wrap">${lvlBadge(nivel(s))}${s.online?'<span class="pill ok">En línea</span>':''}<span class="pill">${esc(c.name)}</span></div>
      <h2>${esc(s.name.split(' ').slice(0,2).join(' '))}, ${s.age}</h2>
      <span class="note">${esc(s.sub)} · ${esc(s.dist)} · ${I('star')} ${s.rating.toFixed(1)}</span>
      <p>${esc(s.title)}. ${esc(s.desc)}</p></div></div>`;
}

// ---------------- Guardados ----------------
VIEWS.guardados = async function(){
  S.services = await API.listServices();
  const list = S.services.filter(s => S.favs.includes(s.id));
  $('#app').innerHTML = `<div class="page"><div class="banda"><h1>Guardados</h1></div>
    ${!S.user ? `<div class="empty">Ingresa para guardar a tus favoritos.<br><br><button class="btn" id="li">Ingresar</button></div>` :
      list.length ? `<div class="gente uno">${list.map(filaServicio).join('')}</div>` : `<div class="empty">Aún no guardas a nadie. Toca el corazón en un perfil o desliza a la derecha en Descubrir.<br><br><button class="btn" id="dc">${I('compass')} Ir a Descubrir</button></div>`}
    ${legal()}</div>`;
  const li = $('#li'); if (li) li.onclick = () => go('cuenta');
  const dc = $('#dc'); if (dc) dc.onclick = () => go('descubrir');
  bindCards();
};

// ---------------- Planes ----------------
VIEWS.planes = async function(){
  const w = S.wallet; const maxC = Math.max(w.credits, w.plan ? w.plan.contactos : 5);
  $('#app').innerHTML = `<div style="max-width:1100px">
    <div class="panel" style="flex-direction:row;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:28px">
      <div class="meter-ring" style="--p:${S.user ? Math.min(100, w.credits / maxC * 100) : 0}"><div><b>${S.user ? w.credits : '—'}</b><span>contactos<br>disponibles</span></div></div>
      <div style="flex:1 1 260px"><h1 style="font-size:30px">Elige cuántas personas quieres contactar</h1>
        <p class="lead" style="margin:6px 0 0">Cada contacto te muestra el WhatsApp y el correo de una persona verificada, para siempre. El servicio lo coordinan y lo pagan directo entre ustedes.${S.user && w.plan ? ` Tu plan <b>${esc(w.plan.nombre)}</b> se renueva el ${esc(w.renews || '')}.` : S.user ? '' : ` Al registrarte te regalamos ${C.CONTACTOS_BIENVENIDA} contacto.`}</p></div>
    </div>
    <div class="plans">${C.PLANES.map(p=>`<div class="plan ${p.top?'top':''}">${p.top?`<span class="flag">${esc(p.nota)}</span>`:''}
      <b style="font-size:18px">${esc(p.nombre)}</b>
      <div class="big">${p.contactos}<small> ${p.contactos===1?'contacto':'contactos'}</small></div>
      <ul><li>${I('check')} WhatsApp y correo visibles</li><li>${I('check')} ${p.periodo?'Se renuevan cada mes':'Sin suscripción'}</li>${(p.extras||[]).map(x=>`<li>${I('check')} ${esc(x)}</li>`).join('')}</ul>
      <div class="pr">${soles(p.precio)}<small>${p.periodo?' / '+p.periodo:''}</small><br><small>${(p.precio/p.contactos).toFixed(2).replace('.',',')} soles por contacto</small></div>
      <button class="btn ${p.top?'':'ghost'}" data-buy="${p.id}">${p.periodo?'Suscribirme':'Comprar'}</button></div>`).join('')}</div>
    <div class="section-h"><h2>¿Ofreces servicios?</h2><small>Para quien publica</small></div>
    <div class="two">${C.IMPULSOS.map(p=>`<div class="panel"><b style="font-size:18px;display:flex;gap:8px;align-items:center">${I(p.id==='boost'?'flame':'star')} ${esc(p.nombre)} · ${soles(p.precio)}</b><span class="note">${esc(p.desc)}</span><button class="btn line sm" data-imp="${p.id}" style="align-self:flex-start">Activar desde mi panel</button></div>`).join('')}</div>
    <p class="note" style="margin-top:18px">Pagas con Yape o Plin y confirmamos en minutos. Publicar tu perfil siempre es gratis.</p>
    ${legal()}</div>`;
  $$('[data-buy]').forEach(b => b.onclick = () => { const p = C.PLANES.find(x => x.id === b.dataset.buy); if (requireLogin(() => go('planes'), 'Crea tu cuenta para comprar un plan')) comprar(p); });
  $$('[data-imp]').forEach(b => b.onclick = () => { if (requireLogin(() => go('cuenta'))) go('cuenta'); });
};
const METODO_TXT = { yape_codigo: 'Yape con código', qr: 'QR Yape o Plin', manual: 'Código de operación' };
let payPoll = null;
function comprar(p, serviceId){
  const metodos = (C.PAGOS && C.PAGOS.METODOS) || ['manual'];
  let actual = metodos[0];
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">${esc(p.nombre)} · ${soles(p.precio)}</h2>
    <p class="note">${p.saldo ? `Recibes ${soles(p.saldo)} de saldo para tus citas` : p.contactos ? `${p.contactos} ${p.contactos===1?'contacto':'contactos'}${p.periodo?' cada mes':''}` : esc(p.desc)}</p>
    ${metodos.length > 1 ? `<div class="seg seg${metodos.length}" style="margin-top:10px">${metodos.map(m=>`<button type="button" data-m="${m}" aria-pressed="${m===actual}">${METODO_TXT[m]}</button>`).join('')}</div>` : ''}
    <div id="paybox" style="margin-top:14px"></div></div>`);
  const draw = () => { clearInterval(payPoll); ({ yape_codigo: pagoCodigo, qr: pagoQR, manual: pagoManual })[actual](p, serviceId); };
  $$('[data-m]').forEach(b => b.onclick = () => { actual = b.dataset.m; $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();
}
async function pagoExitoso(){ clearInterval(payPoll); close(); S.wallet = await API.wallet(); renderNav(); confetti(); toast('¡Pago confirmado!', 'pago'); if (['planes','cuenta'].includes(S.view)) render(); }
function pagoCodigo(p, serviceId){
  $('#paybox').innerHTML = `<ol class="paysteps"><li>Abre Yape y entra al menú.</li><li>Toca <b>Código de aprobación</b> y copia los 6 dígitos.</li><li>Escríbelos aquí: vence en 2 minutos.</li></ol>
    <div class="row"><div class="field"><label for="yc">Celular con Yape</label><input id="yc" inputmode="tel" maxlength="9" placeholder="9XX XXX XXX" autocomplete="tel"></div>
      <div class="field"><label for="yo">Código de aprobación</label><input id="yo" inputmode="numeric" maxlength="6" placeholder="6 dígitos" autocomplete="one-time-code"></div></div>
    <button class="btn big" id="ypay" style="width:100%;margin-top:14px">Pagar ${soles(p.precio)} con Yape</button>
    <p class="note" style="margin-top:8px">El pago se confirma al instante. Máximo S/ 2,000 por pago.</p>`;
  $('#ypay').onclick = run(async () => {
    const cel = $('#yc').value.replace(/\s/g,''), cod = $('#yo').value.trim();
    if (!/^9\d{8}$/.test(cel)) return toast('Escribe tu celular de 9 dígitos');
    if (!/^\d{6}$/.test(cod)) return toast('El código de aprobación tiene 6 dígitos');
    const b = $('#ypay'); b.disabled = true; b.textContent = 'Cobrando…';
    try { await API.payYapeCode(p.id, { phone: cel, code: cod, serviceId }); await pagoExitoso(); }
    catch (e) { b.disabled = false; b.textContent = `Pagar ${soles(p.precio)} con Yape`; toast(e.message, 'error'); }
  });
}
function pagoQR(p, serviceId){
  $('#paybox').innerHTML = `<ol class="paysteps"><li>Generamos un QR con un monto exacto solo para ti.</li><li>Págalo con Yape, Plin o la app de tu banco.</li><li>Se confirma solo en segundos. No necesitas enviar captura.</li></ol>
    <button class="btn big" id="qgo" style="width:100%">Generar mi QR</button>`;
  $('#qgo').onclick = run(async () => {
    const r = await API.createQR(p.id, { serviceId });
    const fin = Date.now() + (C.PAGOS.QR_MINUTOS || 20) * 60e3;
    $('#paybox').innerHTML = `<div class="qrpay"><canvas id="qr" width="168" height="168"></canvas>
      <div style="display:flex;flex-direction:column;gap:6px;min-width:0"><span class="lbl">Paga exactamente</span><span class="amount">${soles(r.amount)}</span>
        <span class="note">A ${esc(C.YAPE_TITULAR)} · ${esc(C.YAPE_NUMERO)}</span>
        <span class="note">Los céntimos identifican tu compra: si pagas otro monto no se confirmará solo.</span></div></div>
      <div class="waiting"><span class="spin"></span><span id="qwait">Esperando tu pago…</span><span class="note" id="qtime" style="margin-left:auto"></span></div>`;
    drawQR(168);
    payPoll = setInterval(run(async () => {
      const left = fin - Date.now(); const t = $('#qtime'); if (!t) return clearInterval(payPoll);
      t.textContent = left > 0 ? `${Math.floor(left/60e3)}:${String(Math.floor(left%60e3/1e3)).padStart(2,'0')}` : 'Vencido';
      if (left <= 0) { clearInterval(payPoll); $('#qwait').textContent = 'El QR venció. Genera uno nuevo.'; return; }
      const st = await API.purchaseStatus(r.id);
      if (st === 'pagado') { $('#qwait').textContent = '¡Pago recibido!'; setTimeout(pagoExitoso, 600); clearInterval(payPoll); }
    }), 3000);
  });
}
function pagoManual(p, serviceId){
  let method = 'yape'; const num = String(C.YAPE_NUMERO).replace(/\D/g, '');
  $('#paybox').innerHTML = `<div class="seg"><button type="button" data-p="yape" aria-pressed="true">Yape</button><button type="button" data-p="plin" aria-pressed="false">Plin</button></div>
    <div class="pagoa"><span class="note" id="pnum">Yapea exactamente</span><b class="s-big">${soles(p.precio)}</b>
      <div class="pagoa-n"><span><b>${esc(C.YAPE_NUMERO)}</b><small>${esc(C.YAPE_TITULAR)}</small></span><button type="button" class="btn sm line" id="pcopy">Copiar número</button></div></div>
    <div class="field" style="margin-top:12px"><label for="op">Código de operación</label><input id="op" inputmode="numeric" maxlength="12" placeholder="Ej. 04821937" autocomplete="off"><span class="note" id="pdonde">Sale en la constancia de Yape como "Nro. de operación".</span></div>
    <button class="btn big" id="paid" style="width:100%;margin-top:14px">Ya pagué</button>
    <p class="note" style="margin-top:8px">Una persona del equipo confirma tu pago y te llega un aviso.</p>`;
  $('#pcopy').onclick = async () => { try { await navigator.clipboard.writeText(num); toast('Número copiado'); } catch (e) { toast('Mantén presionado el número para copiarlo'); } };
  $$('[data-p]').forEach(b => b.onclick = () => { method = b.dataset.p; $$('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); const y = method === 'yape';
    $('#pnum').textContent = y ? 'Yapea exactamente' : 'Plinea exactamente'; $('#pdonde').textContent = y ? 'Sale en la constancia de Yape como "Nro. de operación".' : 'Sale en la constancia de tu banco como código o número de operación.'; });
  $('#op').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); };
  $('#paid').onclick = run(async () => { const op = $('#op').value.trim();
    if (!/^\d{6,12}$/.test(op)) { toast('El código de operación tiene entre 6 y 12 dígitos'); $('#op').focus(); return; }
    const b = $('#paid'); b.disabled = true;
    try { await API.buyPlan(p.id, { method, op, serviceId }); } catch (e) { b.disabled = false; throw e; }
    close(); toast('Recibimos tu código. Te avisamos cuando confirmemos el pago.'); });
}
function drawQR(size = 84){ const c = $('#qr'); if (!c) return; const x = c.getContext('2d'); const u = size / 21; x.fillStyle = '#fff'; x.fillRect(0,0,size,size); x.fillStyle = '#231A2B';
  let seed = Math.random()*1e6; const r = () => (seed = (seed*9301+49297) % 233280) / 233280;
  for (let i=0;i<21;i++) for (let j=0;j<21;j++){ const f=(i<7&&j<7)||(i<7&&j>13)||(i>13&&j<7);
    if (f){ const a=i%14,b=j%14; if(a===0||a===6||b===0||b===6||(a>1&&a<5&&b>1&&b<5)) x.fillRect(j*u,i*u,u,u); } else if (r()>.52) x.fillRect(j*u,i*u,u,u); } }
window.addEventListener('saveday:wallet', run(async () => { const before = S.wallet.saldo || 0; S.wallet = await API.wallet(); renderNav(); if ((S.wallet.saldo || 0) > before) { confetti(); toast(`Recarga confirmada: tu saldo es ${soles(S.wallet.saldo)}`, 'pago'); } if (['planes','cuenta'].includes(S.view)) render(); }));

// ---------------- Cuenta ----------------
VIEWS.cuenta = async function(){
  if (!S.user) return login();
  if (S.user.role === 'admin') return panelAdmin();
  if (S.user.role === 'proveedor') return panelProveedor();
  return panelCliente();
};
const EN_APP = /SaveDayApp\//.test(navigator.userAgent);   // Google no permite su ingreso dentro de la app de Android
function login(modo, rolIni){
  let mode = modo || 'in';
  const draw = () => {
    if (mode === 'olvide') return olvideClave();
    $('#app').innerHTML = `<div class="auth"><h1 style="font-size:32px;margin-bottom:6px">${mode==='in'?'Hola de nuevo':'Únete a SaveDay'}</h1>
    <p class="lead">${mode==='in'?'Ingresa para pedir cotizaciones, agendar y chatear.':'Es gratis y toma un minuto.'}</p>
    <form class="panel" id="af" novalidate>
      <div class="seg"><button type="button" data-m="in" aria-pressed="${mode==='in'}">Ingresar</button><button type="button" data-m="up" aria-pressed="${mode==='up'}">Registrarme</button></div>
      ${mode==='up' ? `<div class="field"><label for="an">Nombre y apellido</label><input id="an" required autocomplete="name" maxlength="80"></div>
        <div class="field"><label for="adni">DNI</label><input id="adni" required inputmode="numeric" maxlength="8" pattern="\\d{8}" autocomplete="off" placeholder="8 dígitos"><span class="note">Una cuenta por persona. Lo guardamos cifrado y nunca se muestra completo.</span></div>
        <div class="field"><label for="anac">Fecha de nacimiento</label><input id="anac" type="date" required max="${(() => { const t = new Date(); t.setFullYear(t.getFullYear() - 18); return t.toLocaleDateString('en-CA'); })()}" min="1920-01-01" autocomplete="bday"><span class="note">Debes tener 18 años o más.</span></div>
        <div class="field"><span class="lbl">Quiero</span><div class="seg"><button type="button" data-r="cliente" aria-pressed="true">Contratar</button><button type="button" data-r="proveedor" aria-pressed="false">Ofrecer servicios</button></div></div>
        <div class="field" id="atipo" hidden><span class="lbl">Ofrezco como</span><div class="seg"><button type="button" data-t="persona" aria-pressed="true">Persona</button><button type="button" data-t="empresa" aria-pressed="false">Empresa</button></div></div>
        <div id="aemp" hidden><div class="field"><label for="aruc">RUC</label><input id="aruc" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="11 dígitos (empieza con 20 o 10)"><span class="note" id="arucok"></span></div>
          <div class="field"><label for="arazon">Razón social</label><input id="arazon" maxlength="120" autocomplete="organization" placeholder="Como figura en SUNAT"></div>
          <p class="note">El nombre y el DNI de arriba son del representante legal. Después subirás la ficha RUC y la vigencia de poder para obtener el sello Empresa verificada.</p></div>` : ''}
      <div class="field"><label for="ae">Correo</label><input id="ae" type="email" required autocomplete="email"></div>
      <div class="field"><label for="ap">Contraseña</label><div class="pwd"><input id="ap" type="password" required minlength="${mode==='up'?8:1}" autocomplete="${mode==='up'?'new-password':'current-password'}"><button type="button" class="iconbtn" id="apv" aria-label="Mostrar contraseña">${I('eye')}</button></div>
        ${mode==='up' ? '<div class="fuerza" id="afz"><i></i><span>8 caracteres o más, con letras y números</span></div>' : '<button type="button" class="link" id="olv" style="align-self:flex-end;margin-top:6px">¿Olvidaste tu contraseña?</button>'}</div>
      ${mode==='up' ? `<label class="check acep" id="acepbox"><input type="checkbox" id="acep"> <span>He leído y acepto los <button type="button" class="link" data-legal="terminos">términos y condiciones de uso</button> y la <button type="button" class="link" data-legal="privacidad">política de datos personales</button> (Ley 29733). Mi DNI se usa solo para verificar que soy una sola persona.</span></label><span class="note bad-t" id="acepmsg" role="alert"></span>
        <div id="captcha"></div>` : ''}
      <button class="btn big" type="submit">${mode==='in'?'Ingresar':'Crear cuenta'}</button>
      ${EN_APP && mode === 'in' ? '<p class="note">¿Te registraste con Google? Entra a la web de SaveDay, abre Perfil › Seguridad y cuenta, crea una contraseña y úsala aquí con tu mismo correo.</p>' : ''}${C.GOOGLE_ACTIVO && !EN_APP ? '<div class="or">o</div><div id="ggbox" class="ggbox"><button class="btn line gg" type="button" id="gg"><span class="glogo" aria-hidden="true"></span>Continuar con Google</button></div>' : ''}
      ${mode==='up' ? `<div class="field"><label for="aref">Código de invitación (opcional)</label><input id="aref" maxlength="12" autocomplete="off" value="${esc(refGuardado()||'')}" placeholder="Ej. LUIS42"></div>` : ''}
    </form></div>`;
    let role = 'cliente';
    $$('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; if (mode === 'up' && !S.vioUnete) return unete(); draw(); });
    let tipo = 'persona';
    $$('[data-r]').forEach(b => b.onclick = () => { role = b.dataset.r; $$('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); const at = $('#atipo'); if (at) at.hidden = role !== 'proveedor'; if (role !== 'proveedor') { tipo = 'persona'; $('#aemp').hidden = true; } });
    $$('[data-t]').forEach(b => b.onclick = () => { tipo = b.dataset.t; $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#aemp').hidden = tipo !== 'empresa'; const l = $('label[for="an"]'); if (l) l.textContent = tipo === 'empresa' ? 'Nombre del representante legal' : 'Nombre y apellido'; });
    { const r = $('#aruc'); if (r) r.oninput = () => { r.value = r.value.replace(/\D/g, '').slice(0, 11); const ok = r.value.length === 11 && rucValido(r.value); $('#arucok').textContent = r.value.length === 11 ? (ok ? '✓ RUC válido' : 'Este RUC no es válido') : ''; $('#arucok').className = 'note ' + (ok ? 'ok-t' : r.value.length === 11 ? 'bad-t' : ''); }; }
    if (mode === 'up' && rolIni === 'proveedor') { const rb = $('[data-r="proveedor"]'); if (rb) rb.click(); }
    $('#apv').onclick = () => { const i = $('#ap'); i.type = i.type === 'password' ? 'text' : 'password'; };
    { const o = $('#olv'); if (o) o.onclick = () => { mode = 'olvide'; draw(); }; }
    { const i = $('#ap'), f = $('#afz'); if (f) i.oninput = () => { const v = i.value; const n = (v.length >= 8) + /[a-z]/i.test(v) + /\d/.test(v) + (v.length >= 12 || /[^a-z0-9]/i.test(v)); f.dataset.n = n; f.querySelector('span').textContent = n >= 4 ? 'Contraseña fuerte' : n === 3 ? 'Bien. Más largo es más seguro' : '8 caracteres o más, con letras y números'; }; }
    { const d = $('#adni'); if (d) d.oninput = () => { d.value = d.value.replace(/\D/g, '').slice(0, 8); }; }
    if (mode === 'up') montarCaptcha();
    if ($('#gg')) $('#gg').onclick = run(async () => { if (mode === 'up' && !$('#acep').checked) return faltaAceptar(); await entrarConGoogle(); });
    { const ac = $('#acep'); if (ac) ac.onchange = () => { if (ac.checked) { $('#acepmsg').textContent = ''; $('#acepbox').classList.remove('falta'); } }; }
    if (C.GOOGLE_ACTIVO && !EN_APP && C.GOOGLE_CLIENT_ID) prepararGoogle();
    $('#af').onsubmit = run(async e => { e.preventDefault();
      if (mode === 'in') { await API.signIn({ email: $('#ae').value, password: $('#ap').value }); return loggedIn(); }
      if (!$('#acep').checked && $('#an').value.trim().split(/\s+/).length > 1 && /^\d{8}$/.test($('#adni').value.trim()) && edadDe(($('#anac') || {}).value) >= 18 && $('#ap').value.length >= 8 && /[a-z]/i.test($('#ap').value) && /\d/.test($('#ap').value) && /@/.test($('#ae').value)) return faltaAceptar();
      const rf = ($('#aref') || {}).value; if (rf) refGuardado(rf.trim());
      const r = await API.signUp({ name: $('#an').value.trim(), email: $('#ae').value, password: $('#ap').value, role, dni: $('#adni').value.trim(), nacimiento: ($('#anac') || {}).value || '', acepta: $('#acep').checked, captcha: S.captcha || null,
        tipo, ruc: tipo === 'empresa' ? ($('#aruc') || {}).value : null, razon: tipo === 'empresa' ? ($('#arazon') || {}).value : null });
      await refreshUser(); if (S.user) return loggedIn(); if (r && r.pendiente) return revisaCorreo(r.email); toast('Cuenta creada. Ya puedes ingresar.'); login('in'); });
  };
  draw();
}
function revisaCorreo(email){
  $('#app').innerHTML = `<div class="auth"><h1 style="font-size:32px;margin-bottom:6px">Revisa tu correo</h1><p class="lead">Enviamos un enlace a <b>${esc(email)}</b>. Ábrelo para activar tu cuenta y luego ingresa.</p>
    <div class="panel"><button class="btn big" id="rcin">Ya lo abrí, ingresar</button><button class="link" id="rcre">Enviar otra vez</button></div></div>`;
  $('#rcin').onclick = () => login('in'); $('#rcre').onclick = run(async () => { await API.resendVerification(email); toast('Correo enviado'); });
}
// Cloudflare Turnstile (si hay TURNSTILE_SITE_KEY): frena registros automáticos
function montarCaptcha(){ const k = C.TURNSTILE_SITE_KEY; const box = $('#captcha'); if (!k || !box) return; S.captcha = null;
  const pintar = () => window.turnstile && window.turnstile.render(box, { sitekey: k, language: 'es', callback: t => { S.captcha = t; } });
  if (window.turnstile) return pintar(); const sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; sc.async = true; sc.onload = pintar; document.head.appendChild(sc); }
function olvideClave(){
  let paso = 1, email = '', codigo = '';
  const draw = () => {
    $('#app').innerHTML = `<div class="auth"><h1 style="font-size:30px;margin-bottom:6px">Recupera tu cuenta</h1>
      <p class="lead">${paso === 1 ? 'Escribe el correo de tu cuenta y te enviaremos ' + (API.mode === 'demo' ? 'un código.' : 'un enlace para crear una nueva contraseña.') : paso === 2 ? `Si <b>${esc(email)}</b> tiene una cuenta, te llegó un código. Escríbelo con tu nueva contraseña.` : `Revisa <b>${esc(email)}</b>: si tiene una cuenta, te llegó un enlace para crear una nueva contraseña.`}</p>
      <form class="panel" id="rf" novalidate>${paso === 1 ? `<div class="field"><label for="re">Correo</label><input id="re" type="email" required autocomplete="email" value="${esc(email)}"></div><button class="btn big">Enviar</button>`
        : paso === 2 ? `<div class="field"><label for="rc">Código</label><input id="rc" class="codigo-in" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
          <div class="field"><label for="rn">Nueva contraseña</label><input id="rn" type="password" autocomplete="new-password" minlength="8"><span class="note">8 caracteres o más, con letras y números.</span></div><button class="btn big">Cambiar contraseña</button>
          ${codigo ? `<span class="note">Demo: tu código es <b>${esc(codigo)}</b></span>` : ''}`
        : `<button type="button" class="btn big" id="rvolver">Volver a ingresar</button>`}
        <button type="button" class="link" id="rback">${paso === 1 ? 'Volver' : 'Usar otro correo'}</button></form></div>`;
    $('#rback').onclick = () => { if (paso === 1) login('in'); else { paso = 1; draw(); } };
    const rv = $('#rvolver'); if (rv) rv.onclick = () => login('in');

    $('#rf').onsubmit = run(async e => { e.preventDefault();
      if (paso === 1) { email = $('#re').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return toast('Escribe un correo válido'); await API.requestPasswordReset(email); if (API.codigoDemo) codigo = await API.codigoDemo(email); paso = API.mode === 'demo' ? 2 : 3; return draw(); }
      await API.resetPassword(email, $('#rc').value, $('#rn').value); toast('Contraseña cambiada. Ya puedes ingresar.'); login('in'); });
  };
  draw();
}
// Supabase: al abrir el enlace de recuperación la app pide la nueva contraseña
function nuevaClave(){
  openModal(`<div class="pad"><h2>Crea una nueva contraseña</h2><div class="field"><label for="nc1">Nueva contraseña</label><input id="nc1" type="password" autocomplete="new-password"></div>
    <div class="field"><label for="nc2">Repítela</label><input id="nc2" type="password" autocomplete="new-password"></div><button class="btn big aji" id="ncok">Guardar</button></div>`);
  $('#ncok').onclick = run(async () => { const a = $('#nc1').value; if (a !== $('#nc2').value) return toast('No coinciden'); await API.updatePassword(a); close(); toast('Contraseña actualizada'); await refreshUser(); render(); });
}
// Quien entra con Google no pasó por el formulario: antes de usar SaveDay confirma su DNI, su edad y los términos
function completarDatos(){
  let role = S.uneteRol || 'cliente';
  $('#app').innerHTML = `<div class="auth"><h1 style="font-size:32px;margin-bottom:6px">Falta poco, ${esc(S.user.name.split(' ')[0] || '')}</h1><p class="lead">Dos datos y tu cuenta queda lista.</p>
    <form class="panel" id="cf" novalidate>
      <div class="field"><label for="cdni">DNI</label><input id="cdni" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="8 dígitos"><span class="note">Una cuenta por persona. Lo guardamos cifrado y nunca se muestra completo.</span></div>
      <div class="field"><label for="cnac">Fecha de nacimiento</label><input id="cnac" type="date" min="1920-01-01" autocomplete="bday"><span class="note">Debes tener 18 años o más.</span></div>
      <div class="field"><span class="lbl">Quiero</span><div class="seg"><button type="button" data-cr="cliente" aria-pressed="${role === 'cliente'}">Contratar</button><button type="button" data-cr="proveedor" aria-pressed="${role === 'proveedor'}">Ofrecer servicios</button></div></div>
      <label class="check acep" id="cacb"><input type="checkbox" id="cac"> <span>He leído y acepto los <button type="button" class="link" data-legal="terminos">términos y condiciones de uso</button> y la <button type="button" class="link" data-legal="privacidad">política de datos personales</button> (Ley 29733).</span></label>
      <button class="btn big" type="submit">Continuar</button>
      <button type="button" class="link" id="csal">Salir</button></form></div>`;
  $('#cdni').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); };
  $$('[data-cr]').forEach(b => b.onclick = () => { role = b.dataset.cr; $$('[data-cr]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#csal').onclick = run(async () => { await API.signOut(); await refreshUser(); go('inicio'); });
  $('#cf').onsubmit = run(async e => { e.preventDefault(); const dni = $('#cdni').value.trim(), nac = $('#cnac').value;
    if (!/^\d{8}$/.test(dni)) return toast('El DNI debe tener 8 dígitos');
    if (edadDe(nac) < 0) return toast('Escribe tu fecha de nacimiento'); if (edadDe(nac) < 18) return toast('Debes tener 18 años o más para usar SaveDay');
    if (!$('#cac').checked) { $('#cacb').classList.add('falta'); return toast('Lee y acepta los términos para continuar'); }
    await API.completeSignup({ dni, nacimiento: nac, role, acepta: true }); await loggedIn(); });
}
async function loggedIn(){ await refreshUser(); if (S.user.completo === false) { S.view = 'cuenta'; renderNav(); return render(); } toast('Hola, ' + S.user.name.split(' ')[0]); const n = S.after; S.after = null;
  if (n) { S.view = 'inicio'; renderNav(); await VIEWS.inicio(); n(); } else go(S.user.role === 'cliente' ? 'inicio' : 'cuenta'); }
const PALETAS = [['saveday','B · Cálida','#131416','#FFD952'], ['azul','Azul','#1C21A8','#4160E3'],['contraste','A · Contraste','#000000','#FFF351'],['educativa','C · Educativa','#2B3647','#FDC010'],['social','D · Social','#151400','#FAE305'],['rojonegro','E · Rojo y negro','#0E0E10','#E10600'],['rojoblanco','F · Rojo y blanco','#FFFFFF','#D90429'],['marron','G · Blanco y marrón','#FFFFFF','#7A4A2A'],['cafe','H · Café y crema','#2A1D15','#C89B6D'],['marino','I · Azul marino y blanco','#FFFFFF','#14306B'],['dorado','J · Negro y dorado','#0D0D0D','#C9A227'],['verde','K · Verde y crema','#F6F1E6','#1F6B4A'],['terracota','L · Terracota y arena','#FBF6EF','#C2552D']];
function paletaActual(){ let v; try { v = localStorage.getItem('saveday.paleta'); } catch (e) {} return PALETAS.some(p => p[0] === v) ? v : (C.PALETA || 'saveday'); }
function aplicarPaleta(id){ document.documentElement.dataset.palette = id; const FIJO = { rojonegro: 'oscuro', cafe: 'oscuro', dorado: 'oscuro', rojoblanco: 'claro', marron: 'claro', marino: 'claro', verde: 'claro', terracota: 'claro' }; if (FIJO[id]) { try { aplicarTema(FIJO[id]); } catch (e) {} } try { localStorage.setItem('saveday.paleta', id); } catch (e) {} }
function temaActual(){ try { return localStorage.getItem('saveday.tema') || 'oscuro'; } catch (e) { return 'oscuro'; } }
function aplicarTema(t){ const r = document.documentElement; if (t === 'claro') r.dataset.theme = 'light'; else if (t === 'sistema') r.removeAttribute('data-theme'); else r.dataset.theme = 'dark';
  try { localStorage.setItem('saveday.tema', t); } catch (e) {}
  const oscuro = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = oscuro ? '#131416' : '#FFD952';
  const b = document.getElementById('themeBtn'); if (b) { b.innerHTML = I(oscuro ? 'sun' : 'moon'); b.setAttribute('aria-label', oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); } }
const TEMAS = [['oscuro','Oscuro'],['claro','Claro'],['sistema','Como mi celular']];
function temaPicker(){ const cur = temaActual(); return `<div class="field" style="margin-top:18px"><span class="lbl">Modo de pantalla</span><div class="palpick">${TEMAS.map(([id,n])=>`<button type="button" data-tema="${id}" aria-pressed="${id===cur}">${n}</button>`).join('')}</div></div>`; }
function palPicker(){ const cur = paletaActual(); return temaPicker() + `<div class="field" style="margin-top:18px"><span class="lbl">Paleta de colores</span><div class="palpick">${PALETAS.map(([id,n,a,b])=>`<button type="button" data-pal="${id}" aria-pressed="${id===cur}"><i><b style="background:${a}"></b><b style="background:${b}"></b></i>${n}</button>`).join('')}</div></div>`; }
const acord = (id, t, det, html) => `<details class="acc" data-acc="${id}" ${(S.acc ||= new Set()).has(id) ? 'open' : ''}><summary><b>${t}</b><small id="acc-${id}">${det || ''}</small></summary><div class="acc-in">${html}</div></details>`;
function accountFoot(){ const u = S.user, prov = u.role === 'proveedor' || (S.services||[]).some(x => x.providerId === u.id);
  return `<div class="ajustes">${acord('dir', 'Mis direcciones', (S.dirs||[]).map(x => esc(x.etiqueta)).slice(0, 3).join(', '), '<div id="misdirs"></div>')}
    ${acord('seg', 'Seguridad y cuenta', u.dni ? '' : '<em>Falta tu DNI</em>', '<div id="seguridad"></div>')}
    ${acord('rec', prov ? 'Presentación, premios e invitados' : 'Premios e invitados', '', '<div id="cuentaExtra"></div>')}
    ${acord('ver', 'Sonidos, colores y pantalla', '', sonPicker() + palPicker())}
    <button class="ps" id="irayuda"><b>Ayuda</b><small></small></button>
    <button class="ps" id="out"><b>Cerrar sesión</b><small></small></button></div>${legal()}`; }
function bindFoot(){
  $$('[data-acc]').forEach(d => d.ontoggle = () => S.acc[d.open ? 'add' : 'delete'](d.dataset.acc)); $('#irayuda').onclick = () => soporte();
  $$('[data-tema]').forEach(b => b.onclick = () => { aplicarTema(b.dataset.tema); $$('[data-tema]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $$('[data-pal]').forEach(b => b.onclick = () => { aplicarPaleta(b.dataset.pal); $$('[data-pal]').forEach(x => x.setAttribute('aria-pressed', x === b)); toast('Paleta ' + b.textContent.trim()); });
  $$('[data-son]').forEach(b => b.onclick = () => { ponerSonido(b.dataset.son === 'si'); $$('[data-son]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#out').onclick = run(async () => { await API.signOut(); await refreshUser(); go('inicio'); toast('Sesión cerrada'); });
  pintarCuentaExtra(); pintarDirecciones(); pintarSeguridad().then(pintarSeguridadExtra);
}

async function panelCliente(){
  const u = S.user; const [rep, unl] = await Promise.all([API.clientReputation(), API.myUnlocks()]);
  S.services = S.services.length ? S.services : await API.listServices();
  const [bks, needs] = await Promise.all([API.myBookings().catch(() => []), API.myNeeds().catch(() => [])]);
  const prox = bks.filter(b => ['pendiente','confirmada','en_camino','llego'].includes(b.status)).sort((a, b) => String(a.date).localeCompare(b.date))[0]; const ab = needs.filter(n => n.status === 'abierta').length;
  $('#app').innerHTML = `<div class="page mio">
    <div class="banda b-perf"><div><h1>${esc(u.name)}</h1><p>${rep.n ? `${rep.rating.toFixed(1)} de 5 como cliente, según ${rep.n} ${rep.n === 1 ? 'persona' : 'personas'}` : 'Aún sin calificaciones como cliente'}</p></div><span class="avr">${fotoU(u)}</span></div>
    ${rep.n && rep.rating < C.CLIENTE_NOTA_MIN ? `<p class="alert bad">Tu calificación está bajo ${C.CLIENTE_NOTA_MIN}. Algunas personas podrían no aceptar tus pedidos.</p>` : ''}
    ${prox ? `<h2 class="p-tit">Tu próxima cita</h2><div class="prox"><span class="avr">${avatar(prox.other)}</span><span><b>${esc(fechaLarga(prox.date))}, ${esc(prox.slot)}</b><span>${esc(prox.other.name)}, ${esc((prox.desc || prox.other.sub || '').slice(0, 60))}</span></span></div><button class="btn aji ancho" id="vcita">Ver la cita</button>`
      : `<h2 class="p-tit">No tienes citas pendientes</h2><button class="btn aji ancho" id="gp">Pedir cotizaciones</button>`}
    <div class="ajustes"><button class="ps" data-ir2="pedi"><b>Mis pedidos</b><small>${ab ? `${ab} ${ab === 1 ? 'abierto' : 'abiertos'}` : ''}</small></button>
      <button class="ps" data-ir2="citas"><b>Mis citas</b><small>${bks.length || ''}</small></button>
      <button class="ps" data-ir2="guardados"><b>Guardados</b><small>${S.favs.length ? `${S.favs.length} ${S.favs.length === 1 ? 'persona' : 'personas'}` : ''}</small></button>
      <button class="ps" id="bp"><b class="am">Quiero ofrecer mis servicios</b><small></small></button></div>
    ${accountFoot()}</div>`;
  { const g = $('#gp'); if (g) g.onclick = () => publicarNecesidad(); const v = $('#vcita'); if (v) v.onclick = () => { S.cotSeg = 'citas'; S.citaAbierta = prox.id; go('cotizaciones'); }; }
  $$('[data-ir2]').forEach(b => b.onclick = () => { if (b.dataset.ir2 === 'guardados') return go('guardados'); S.cotSeg = b.dataset.ir2; go('cotizaciones'); });
  $$('[data-ver]').forEach(b => b.onclick = () => perfil(S.services.find(s => s.id === b.dataset.ver)));
  $$('[data-rv]').forEach(b => b.onclick = () => calificar(S.services.find(s => s.id === b.dataset.rv)));
  $('#bp').onclick = () => panelProveedor();
  bindFoot();
}


// ---------------- Panel del proveedor ----------------
async function panelProveedor(){
  const [v, mine, fans] = await Promise.all([API.myVerification(), API.myServices(), API.whoUnlockedMe()]);
  const s0 = mine[0] || { verified: false, n: 0, rating: 0, tags: {}, views: 0 };
  const lv = nivel(s0); const idx = C.NIVELES.findIndex(l => l.id === lv); const next = C.NIVELES[Math.max(1, idx + 1)];
  const rp = s0.n ? (s0.tags.rapido || 0) / s0.n : 0;
  const reqs = next ? [
    ['Reseñas', s0.n, next.n, `${s0.n}/${next.n}`],
    ['Nota promedio', s0.rating, next.nota, `${s0.n ? s0.rating.toFixed(2) : '—'} / ${next.nota}`],
    ...(next.rapido ? [['Dicen que respondes rápido', rp, next.rapido, `${Math.round(rp*100)}% / ${next.rapido*100}%`]] : [])
  ] : [];
  const culD = s0.culVence ? daysTo(s0.culVence) : null;
  $('#app').innerHTML = `<div class="page">
    <div class="banda b-perf"><div><h1>${esc(S.user.name)}</h1><p>${mine.length ? `${esc(s0.sub)}, nivel ${LV[lv][1].toLowerCase()}` : 'Publicar y cotizar es gratis'}</p></div><span class="avr">${fotoU(S.user)}</span></div>
    ${mine.length ? '' : `<p class="lead">Solo cuando confirmas una cita retenemos el ${Math.round((C.COMISION||.07)*100)} % del monto acordado, y se cobra al terminar el trabajo.</p>`}
    <div id="vbox"></div>
    ${mine.length ? `
    <div class="level-card ${lv==='oro'?'oro':''}"><div style="width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.15);display:grid;place-items:center">${I(LV[lv][0]).replace('class="i"','class="i" style="width:38px;height:38px"')}</div>
      <div style="flex:1 1 220px"><span class="lbl" style="color:inherit;opacity:.8">Tu nivel</span><h2>${lv==='pendiente'?'En revisión':C.NIVELES.find(l=>l.id===lv)?.nombre||'Nuevo'}</h2>
      <p>${lv==='oro'?'Estás en lo más alto. Mantén tu nota y tu CUL al día.':next?`Siguiente: <b>${esc(next.nombre)}</b> · ${esc(next.req)}.`:''} Los niveles se recalculan cada mes.</p></div></div>
    ${reqs.length && lv!=='oro' ? `<div class="panel prog" style="margin-top:12px">${reqs.map(([l,a,b,t])=>`<div class="row"><span>${l}</span><b>${t}</b><div class="bar"><i class="${a>=b?'done':''}" style="width:${Math.min(100,(b?a/b:0)*100)}%"></i></div></div>`).join('')}</div>` : ''}
    <div class="kpis" style="margin-top:12px">
      <div class="kpi"><b>${mine.reduce((a,s)=>a+(s.views||0),0)}</b><span>Visitas a tu perfil</span></div>
      <button class="kpi" id="kpisaldo"><b>${soles((S.wallet||{}).saldo||0)}</b><span>Saldo. Recargar</span></button>
      <div class="kpi"><b>${s0.n?s0.rating.toFixed(1):'—'}</b><span>Nota (${s0.n} reseñas)</span></div>
      <div class="kpi"><b style="color:${culD!==null&&culD<15?'var(--bad)':'inherit'}">${culD===null?'—':Math.max(0,culD)+' d'}</b><span>Para que venza tu CUL</span></div>
    </div>
    ${culD !== null && culD < 15 ? `<div class="alert bad" style="margin-top:10px">Tu CUL vence ${culD<=0?'hoy':'en '+culD+' días'}. Descarga uno nuevo en empleosperu.gob.pe y súbelo para no perder la insignia "CUL vigente".</div>` : ''}
    <div class="ajustes"><button class="ps" data-ir="cotizaciones"><b>Mis citas y pedidos por cotizar</b><small></small></button><button class="ps" data-ir="guardados"><b>Guardados</b><small>${S.favs.length || ''}</small></button>
      ${acord('zon', 'Zonas y horario', '', '<div id="provExtra"></div>')}</div>
    <div class="section-h"><h2>Mis anuncios</h2><button class="link" id="pubw2">${I('img')} Publicar un trabajo</button></div>
    <div class="list">${mine.map(s=>`<div class="row-item" data-cat="${s.cat}">${av(s)}<div class="info"><b>${esc(s.title)}</b><br><span class="note">${esc(subsDe(s).join(', '))} · ${s.views||0} visitas</span><br>
      <span class="pill ${s.active?'ok':'warn'}">${s.active?'Publicado':'Esperando verificación'}</span> <button class="btn sm line" data-portada="${s.id}">${I('img')} Portada</button> ${s.boosted?'<span class="pill bad">Boost activo</span>':''} ${s.featured?'<span class="pill m">Destacado</span>':''}</div>
      ${s.active?`<div class="row" style="flex:0 1 auto">${C.IMPULSOS.map(p=>`<button class="btn sm ${p.id==='boost'?'aji':'ghost'}" data-imp="${p.id}" data-sid="${s.id}">${I(p.id==='boost'?'flame':'star')} ${esc(p.nombre)} · ${soles(p.precio)}</button>`).join('')}</div>`:''}</div>`).join('')}</div>

    ` : ''}
    <div class="section-h"><h2>${mine.length?'Nuevo anuncio':'Tu anuncio'}</h2></div><div id="sf"></div>
    ${accountFoot()}</div>`;
  if (!v) verifWizard(); else verifStatus(v);
  serviceForm(!!v);
  $$('[data-imp]').forEach(b => b.onclick = () => comprar(C.IMPULSOS.find(p => p.id === b.dataset.imp), b.dataset.sid));
  $$('[data-rc]').forEach(b => b.onclick = () => calificarCliente(fans.find(f => f.id === b.dataset.rc)));
  bindFoot();
  { const pw = $('#pubw2'); if (pw) pw.onclick = publicarTrabajo; }
  if (mine.length) { $$('[data-ir]').forEach(b => b.onclick = () => { S.cotSeg = null; go(b.dataset.ir); }); $('#kpisaldo').onclick = () => go('planes'); pintarProvExtra().then(pintarResenas); }
}
function calificarCliente(f){
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">¿Cómo fue ${esc(f.name.split(' ')[0])} como cliente?</h2>
    <p class="note">Solo lo ven otras personas que ofrecen servicios. Quien ofrece servicios ve esta nota antes de aceptar.</p>
    ${starPicker('st')}<div class="tagpick" id="tg" style="margin-top:12px">${Object.entries(CTAGS).map(([k,t])=>`<button type="button" data-t="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
    <button class="btn big" id="send" style="width:100%;margin-top:14px">Guardar calificación</button></div>`);
  bindStars('st'); bindTags('tg');
  $('#send').onclick = run(async () => { await API.rateClient(f.id, { rating: +$('#st').dataset.v, tags: pickedTags('tg') }); close(); toast('Calificación guardada'); render(); });
}
function verifStatus(v){
  const st = { pendiente:['','En revisión','Revisamos tus documentos en menos de 24 horas.'], aprobado:['ok','Verificado','Tu identidad, tu rostro y tu CUL están verificados.'], rechazado:['bad','Rechazado','No pudimos validar tus documentos. ' + (v.notes || '')] }[v.status];
  $('#vbox').innerHTML = `<div class="alert ${st[0]}" style="margin-bottom:14px"><b>Verificación: ${st[1]}.</b> ${esc(st[2])}${v.status==='rechazado'?' <button class="link" id="again">Enviar de nuevo</button>':''}</div>`;
  const a = $('#again'); if (a) a.onclick = verifWizard;
}
function verifWizard(){
  const data = { liveness: false }; const maxDate = new Date().toISOString().slice(0,10);
  $('#vbox').innerHTML = `<div class="panel" style="margin-bottom:18px"><div><h2 style="font-size:22px">Verifica tu identidad</h2><p class="note" style="margin:4px 0 0">Toma unos 2 minutos: leemos tu DNI, escaneamos tu rostro y los comparamos. Solo el equipo de revisión ve tus documentos.</p></div>
    <div class="steps">
      <div class="step" id="st1"><span class="n">1</span><div class="body"><h3>DNI</h3>
        <div class="row"><div class="field"><label for="vn">Nombre como figura en tu DNI</label><input id="vn" value="${esc(S.user.name)}"></div><div class="field"><label for="vd">N.º de DNI</label><input id="vd" inputmode="numeric" maxlength="8" placeholder="8 dígitos"></div></div>
        <div class="upl"><span class="thumb" id="t-dni">Foto del DNI</span><label class="btn sm line adj">Elegir o tomar foto<input type="file" id="f-dni" accept="image/*" aria-label="Foto del DNI"></label></div>
        <div class="bio-checks" id="ocr-st"></div>
        <div class="row"><div class="field"><label for="vform">Tu formación (define el color de tus estrellas)</label><select id="vform"><option value="independiente">Independiente · amarillo</option><option value="tecnico">Técnico (instituto, SENATI, CETPRO) · verde</option><option value="profesional">Profesional (universidad) · morado</option><option value="estudiante">Estudiante · azul</option></select></div>
          <div class="field"><label for="vfdet">Carrera e institución (si estudias o terminaste)</label><input id="vfdet" maxlength="120" placeholder="Ej.: Enfermería · Instituto Carrión"></div></div>
        <p class="note" style="margin:0">El equipo lo confirma: estudiante con carné o constancia; técnico con título del instituto o certificado; profesional con el grado en SUNEDU.</p></div></div>
      <div class="step" id="st2"><span class="n">2</span><div class="body"><h3>Escaneo de rostro con prueba de vida</h3>
        <p class="note" style="margin:0">Te pediremos mirar al frente, parpadear y girar la cabeza. Así sabemos que eres una persona real y no una foto.</p>
        <div class="row" style="align-items:center"><button type="button" class="btn" id="scan" style="flex:0 1 auto">${I('face')} Escanear mi rostro</button>
          <label class="note" style="flex:1 1 220px">¿Sin cámara? <span class="link" style="cursor:pointer" id="upsel">Sube una selfie</span> (pasará a revisión humana)<input type="file" id="f-selfie" accept="image/*" hidden aria-label="Selfie"></label></div>
        <div id="bio-res"></div></div></div>
      <div class="step" id="st3"><span class="n">3</span><div class="body"><h3>Certificado Único Laboral (CUL)</h3>
        <details class="cul-ayuda"><summary>${I('doc')} ¿Cómo saco mi CUL?</summary><ol>
          <li>Entra a <b>gob.pe/47089</b> (Ministerio de Trabajo) desde el celular o la computadora. Es <b>gratis</b>.</li>
          <li>Ingresa tu <b>DNI</b> y su <b>fecha de emisión</b> (está en tu DNI) y valida tu identidad.</li>
          <li>Descarga el <b>PDF</b> tal cual: trae tus antecedentes policiales, penales y judiciales, y un código QR.</li>
          <li>Súbelo aquí antes de que cumpla ${C.CUL_VIGENCIA_DIAS} días. Si no puedes por internet, pídelo en un Centro de Empleo.</li></ol></details>
        <p class="note" style="margin:0">Reúne tus antecedentes policiales, penales y judiciales. Debe tener menos de ${C.CUL_VIGENCIA_DIAS} días. Sube el <b>PDF original</b>: una persona del equipo lo valida con el Ministerio de Trabajo.</p>
        <div class="row"><div class="field"><label for="vcn">N.º del certificado</label><input id="vcn"></div><div class="field"><label for="vcf">Fecha de emisión</label><input id="vcf" type="date" max="${maxDate}"></div></div>
        <div class="upl"><span class="thumb" id="t-cul">PDF</span><label class="btn sm line adj">Elegir archivo<input type="file" id="f-cul" accept="application/pdf,image/*" aria-label="Archivo del CUL"></label></div></div></div>
      <div class="step" id="st4"><span class="n">4</span><div class="body"><h3>Último paso</h3>
        <div class="field"><label for="vcol">Colegiatura (solo salud)</label><input id="vcol" placeholder="Ej. C.Ps.P. 34521"></div>
        <label class="check"><input type="checkbox" id="vok"> Autorizo a SaveDay a tratar mis datos personales y biométricos (foto del DNI y de mi rostro) para verificar mi identidad de forma automática, con revisión humana si lo pido (Ley N.º 29733).</label></div></div>
    </div><button class="btn big" id="vsend">Enviar verificación</button></div>`;
  const mark = (id, on) => $('#'+id).classList.toggle('done', on);
  const chk = (ok, txt) => `<span class="bdg ${ok===null?'':ok?'okc':'badc'}">${I(ok===null?'clock':ok?'check':'x')}${esc(txt)}</span>`;
  async function leerDNI(){
    if (!data.dniFrontUrl) return;
    const st = $('#ocr-st'); st.innerHTML = chk(null, 'Leyendo tu DNI…');
    try {
      const [ocr, rostro] = await Promise.all([
        BIO.ocrDNI(data.dniFrontUrl, $('#vd').value.trim(), $('#vn').value.trim()).catch(() => null),
        BIO.rostroDeFoto(data.dniFrontUrl).catch(() => null)
      ]);
      data.ocr = ocr; data.dniFace = rostro && rostro.embedding;
      if (ocr && ocr.dniLeido && !/^\d{8}$/.test($('#vd').value)) { $('#vd').value = ocr.dniLeido; ocr.dniOk = true; }
      st.innerHTML = [
        ocr ? chk(ocr.dniOk, ocr.dniOk ? `Número ${ocr.dniLeido} leído` : ocr.dniLeido ? `Leímos ${ocr.dniLeido}, no coincide` : 'No pudimos leer el número') : chk(false, 'No pudimos leer el DNI'),
        ocr ? chk(ocr.nombreOk, ocr.nombreOk ? 'Nombre coincide' : 'Nombre no encontrado') : '',
        chk(!!rostro, rostro ? 'Rostro del DNI detectado' : 'No vemos el rostro en la foto')
      ].join('');
      mark('st1', /^\d{8}$/.test($('#vd').value)); evaluar();
    } catch (e) { st.innerHTML = chk(false, 'No pudimos analizar la foto. La revisará una persona.'); }
  }
  function evaluar(){
    const box = $('#bio-res'); if (!box || !data.vivo) return;
    data.parecido = data.dniFace && data.vivo.embedding && data.vivo.embedding.length ? BIO.similarity(data.dniFace, data.vivo.embedding) : null;
    const d = BIO.decidir({ ocr: data.ocr, parecido: data.parecido, vivo: data.vivo }); data.auto = d;
    const pct = data.parecido == null ? null : Math.round(data.parecido * 100);
    const tone = d.decision === 'aprobado' ? 'ok' : d.decision === 'rechazado' ? 'bad' : '';
    box.innerHTML = `<div class="bio-card"><div class="face-sm">${data.selfieUrl?`<img alt="Tu selfie" src="${data.selfieUrl}">`:''}</div>
      <div style="flex:1 1 240px;display:flex;flex-direction:column;gap:8px">
        <span class="lbl">Parecido con tu DNI ${pct!=null?`· ${pct}%`:''}</span>
        <div class="meter"><i style="width:${pct||0}%;background:${(data.parecido||0) >= C.BIOMETRIA.PARECIDO_MIN ? 'var(--ok)' : 'var(--warn)'}"></i></div>
        <div class="bio-checks">${chk(!!data.vivo.desafios, data.vivo.desafios ? 'Prueba de vida completa' : 'Sin prueba de vida')}${data.vivo.real!=null?chk(data.vivo.real >= C.BIOMETRIA.ANTISPOOF_MIN, 'Persona real ' + Math.round(data.vivo.real*100) + '%'):''}</div>
        <div class="alert ${tone}">${d.decision==='aprobado' ? '<b>Tu rostro coincide con tu DNI.</b> El equipo confirma tus documentos en menos de 24 horas.' : d.decision==='rechazado' ? '<b>No coincide.</b> ' + esc(d.motivos.join('. ')) + '. Puedes intentar otra vez o pedir revisión humana.' : '<b>Pasará a revisión humana.</b> ' + esc(d.motivos.join('. ')) + '.'}</div>
      </div></div>`;
    mark('st2', true);
  }
  $('#f-dni').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; data.dniFrontUrl = await fotoDoc(f); $('#t-dni').innerHTML = `<img alt="DNI" src="${data.dniFrontUrl}">`; leerDNI(); });
  $('#vd').oninput = () => { mark('st1', /^\d{8}$/.test($('#vd').value) && !!data.dniFrontUrl); if (data.ocr && data.ocr.dniLeido) { data.ocr.dniOk = data.ocr.dniLeido === $('#vd').value.trim(); evaluar(); } };
  $('#upsel').onclick = () => $('#f-selfie').click();
  $('#f-selfie').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; data.selfieUrl = await fotoDoc(f);
    $('#bio-res').innerHTML = chk(null, 'Analizando tu selfie…');
    const r = await BIO.rostroDeFoto(data.selfieUrl).catch(() => null);
    data.vivo = { selfie: data.selfieUrl, embedding: r && r.embedding, real: r && r.real, live: null, desafios: false }; data.liveness = false; evaluar(); });
  $('#scan').onclick = () => escanear(res => { data.vivo = res; data.selfieUrl = res.selfie; data.liveness = true; evaluar(); });
  $('#f-cul').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 8e6) return toast('El archivo pesa más de 8 MB'); data.culFileUrl = await readFile(f); $('#t-cul').textContent = f.name.slice(0,14); mark('st3', true);
    if (f.type !== 'application/pdf') toast('Es una imagen. Si puedes, sube el PDF original.'); });
  $('#vsend').onclick = run(async () => {
    const dni = $('#vd').value.trim(), fecha = $('#vcf').value;
    if (!/^\d{8}$/.test(dni)) return toast('El DNI debe tener 8 dígitos');
    if (!data.dniFrontUrl) return toast('Sube la foto de tu DNI');
    if (!data.selfieUrl) return toast('Falta el escaneo de rostro');
    if (!$('#vcn').value.trim() || !fecha) return toast('Ingresa el número y la fecha de emisión del CUL');
    if (daysAgo(fecha) > C.CUL_VIGENCIA_DIAS) return toast(`Tu CUL tiene ${daysAgo(fecha)} días. Descarga uno nuevo en Empleos Perú.`);
    if (!data.culFileUrl) return toast('Sube el PDF del CUL');
    if (!$('#vok').checked) return toast('Debes autorizar el tratamiento de tus datos');
    const auto = data.auto || { decision: 'revision', motivos: ['Sin análisis automático'] };
    await API.submitVerification({ ...data, vivo: undefined, dniFace: undefined, name: $('#vn').value.trim(), dni, culNumero: $('#vcn').value.trim(), culFecha: fecha, whatsapp: '', colegiatura: $('#vcol').value.trim(), formacion: $('#vform').value, formacionDet: $('#vfdet').value.trim(),
      auto: { decision: auto.decision, motivos: auto.motivos, parecido: data.parecido ?? null, real: data.vivo ? data.vivo.real : null, live: data.vivo ? data.vivo.live : null, desafios: !!(data.vivo && data.vivo.desafios), ocrDni: data.ocr ? data.ocr.dniLeido : null, checkedBy: 'navegador' } });
    toast('Enviado. Una persona lo revisa en menos de 24 h.'); panelProveedor();
  });
}
let camStream = null;
function stopCam(){ if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; } }
function escanear(onDone){
  const ctl = new AbortController();
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">${I('face')} Escaneo de rostro</h2>
    <div class="cam"><video id="cam" playsinline muted autoplay></video><div class="oval"></div><div class="cam-msg" id="cam-msg">Cargando la cámara…</div></div>
    <div class="live" id="cam-steps"><span>Frente</span><span>Parpadea</span><span>Izquierda</span><span>Derecha</span><span>Frente</span></div>
    <p class="note" style="text-align:center">Buena luz, sin lentes de sol ni gorra. El video no se guarda: solo una foto final.</p>
    <button class="btn ghost" id="cam-x" style="width:100%">Cancelar</button></div>`);
  $('#cam-x').onclick = () => { ctl.abort(); close(); };
  (async () => {
    try {
      if (!(await BIO.camaraDisponible())) throw new Error('Este navegador no permite usar la cámara. Sube una selfie.');
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      const v = $('#cam'); v.srcObject = camStream; await v.play();
      $('#cam-msg').textContent = 'Preparando el reconocimiento…';
      await BIO.getHuman();
      const res = await BIO.escaneoEnVivo(v, st => { const m = $('#cam-msg'); if (!m) return; m.textContent = st.texto; $$('#cam-steps span').forEach((x, k) => x.classList.toggle('on', k < st.i + (st.hecho ? 1 : 0))); }, ctl.signal);
      close(); onDone(res); toast('Prueba de vida completada');
    } catch (e) { if (ctl.signal.aborted) return; const m = $('#cam-msg'); if (m) m.textContent = e.message || 'No se pudo usar la cámara'; else toast(e.message, 'error'); stopCam(); }
  })();
}
// Rango de horas con dos cuadros de hora y un botón para "libre" (mismo estilo que el pedido de cotización)
function rangoHoras(id, v, libre){
  return `<div class="rangoh" id="${id}"><div class="horaexacta"><label for="${id}-a">De</label><input type="time" id="${id}-a" step="300" value="${v.libre ? '' : v.desde}"></div>
    <div class="horaexacta"><label for="${id}-b">a</label><input type="time" id="${id}-b" step="300" value="${v.libre ? '' : v.hasta}"></div>
    <button type="button" class="chip" aria-pressed="${!!v.libre}">${libre}</button></div>`; }
function bindRango(id, v, alCambiar){
  const c = $('#' + id), a = $(`#${id}-a`), b = $(`#${id}-b`), l = c.querySelector('.chip');
  const pinta = () => { l.setAttribute('aria-pressed', !!v.libre); a.value = v.libre ? '' : v.desde || ''; b.value = v.libre ? '' : v.hasta || ''; [a, b].forEach(x => x.classList.toggle('vacio', !x.value)); }; pinta();
  a.onchange = () => { v.libre = false; v.desde = a.value; pinta(); alCambiar && alCambiar(); }; b.onchange = () => { v.libre = false; v.hasta = b.value; pinta(); alCambiar && alCambiar(); };
  l.onclick = () => { v.libre = !v.libre; pinta(); alCambiar && alCambiar(); }; }
// Devuelve el texto del rango ("3 pm – 5 pm"), el de libre, o null si falta algo o está al revés
function rangoTxt(v, libre){ if (v.libre) return libre; if (!v.desde || !v.hasta || v.hasta <= v.desde) return null; return `${horaTxtMin(v.desde)} – ${horaTxtMin(v.hasta)}`; }
function serviceForm(hasVerif){
  const days = new Set([1,2,3,4,5]); let video = null; const subs = new Set(); const hv = { libre: false, desde: '08:00', hasta: '18:00' };
  $('#sf').innerHTML = `<form class="panel" id="pf" novalidate>
    <div class="field"><label for="pc">Categoría</label><select id="pc">${CATS.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
    <div class="field"><span class="lbl" id="psl">¿Qué servicios ofreces? <span class="note">Elige uno o varios</span></span><div class="chips wrap" id="ps" role="group" aria-labelledby="psl"></div></div>
    <div class="field"><label for="pt">Título</label><input id="pt" placeholder="Ej. Clases de guitarra criolla para principiantes"></div>
    <div class="field"><label for="pde">Descripción</label><textarea id="pde" placeholder="Tu experiencia y cómo trabajas. No pongas tu número ni redes: los clientes te escriben por el chat de SaveDay."></textarea></div>
    <div class="field"><label for="pdi">Distrito</label><select id="pdi">${distOptions('Miraflores', false)}</select></div>
    <div class="field"><span class="lbl">Días disponibles</span><div class="daypick" id="dp">${DIAS.map((d,i)=>`<button type="button" data-d="${i}" aria-pressed="${days.has(i)}">${d}</button>`).join('')}</div></div>
    <div class="field"><span class="lbl">Horario</span>${rangoHoras('ph', hv, 'Horario libre')}</div>
    <div class="field"><span class="lbl">Video de presentación (opcional, 15 s)</span><div class="upl"><span class="thumb">${I('play')}</span><label class="btn sm line adj">Elegir o grabar video<input type="file" id="pv" accept="video/*" aria-label="Video de presentación"></label></div></div>
    <div class="alert" id="rules">Está prohibido ofrecer servicios sexuales, íntimos o ilegales. En Salud solo pueden publicar profesionales colegiados. Revisamos cada anuncio.</div>
    <button class="btn big aji" type="submit">Guardar anuncio</button></form>`;
  const sync = () => { subs.clear(); $('#ps').innerHTML = catOf($('#pc').value).subs.map(x => `<button type="button" class="chip" data-psub="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('');
    $$('[data-psub]').forEach(b => b.onclick = () => { const x = b.dataset.psub; subs.has(x) ? subs.delete(x) : subs.add(x); b.setAttribute('aria-pressed', subs.has(x)); }); };
  sync(); $('#pc').onchange = sync; bindRango('ph', hv);
  $$('#dp button').forEach(b => b.onclick = () => { const d = +b.dataset.d; days.has(d) ? days.delete(d) : days.add(d); b.setAttribute('aria-pressed', days.has(d)); });
  $('#pv').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 25e6) return toast('El video pesa más de 25 MB'); video = await readFile(f); toast('Video listo'); });
  $('#pf').onsubmit = run(async e => { e.preventDefault();
    const title = $('#pt').value.trim(), desc = $('#pde').value.trim(), hours = rangoTxt(hv, 'Horario libre');
    if (!subs.size) return toast('Elige al menos un servicio'); if (!title) return toast('Escribe un título'); if (!desc) return toast('Escribe una descripción'); if (!days.size) return toast('Marca al menos un día');
    if (!hours) return toast('Revisa el horario: la hora final debe ser después de la inicial');
    if (/\b9\d{2}\s?\d{3}\s?\d{3}\b|@\w+\./.test(title + ' ' + desc)) return toast('Quita tu número o correo del anuncio: los clientes te escriben por el chat');
    await API.createService({ cat: $('#pc').value, sub: [...subs][0], subs: [...subs], title, desc, price: null, unit: null, dist: $('#pdi').value, extras: [], days: [...days].sort(), hours, videoUrl: video });
    toast(hasVerif ? 'Anuncio guardado' : 'Anuncio guardado. Se publica cuando aprobemos tu verificación.'); panelProveedor(); });
}

// ---------------- Admin ----------------
async function panelAdmin(){ return panelControl(); }
async function panelRevision(){
  const [vs, ps0, st, nts, canc] = await Promise.all([API.pendingVerifications(), API.pendingPurchases(), API.stats(), API.paymentNotices(), API.cancelStats ? API.cancelStats().catch(() => []) : []]);
  const ps = ps0.filter(x => !x.channel || x.channel === 'manual');
  const NST = { cruzado: ['ok','Confirmó una compra'], sin_cruce: ['warn','Sin compra con ese monto'], duplicado: ['','Aviso repetido'] };
  $('#app').innerHTML = `<div class="page" style="max-width:960px"><h1>Revisión</h1><p class="lead">Compara cada pago con tu Yape o Plin, y cada identidad con sus documentos, antes de aprobar.</p>
    <div class="kpis"><div class="kpi"><b>${soles(st.ingresos)}</b><span>Recargas cobradas</span></div><div class="kpi"><b>${st.ventas}</b><span>Recargas de saldo</span></div><div class="kpi"><b>${ps.length}</b><span>Pagos por confirmar</span></div><div class="kpi"><b>${st.pendientes}</b><span>Verificaciones pendientes</span></div></div>
    ${!C.PAGOS.METODOS.includes('qr') ? '' : '<div class="section-h"><h2>Avisos de pago automáticos</h2><small>Leídos por la app SaveDay Cobros</small></div>' + (nts.length ? `<div class="list">${nts.map(n=>`<div class="row-item"><div class="info"><b>${soles(n.amount)}</b> · ${esc(n.payer || 'Sin nombre')}<br><span class="note">${esc(n.sourceName)} · ${esc(n.when)}${n.purchaseUser?` · ${esc(n.purchaseUser)} (${esc(n.plan)})`:''}</span></div><span class="pill ${NST[n.status][0]}">${NST[n.status][1]}</span></div>`).join('')}</div>`
      : '<div class="empty" style="padding:18px">Aún no llegan avisos. Instala SaveDay Cobros en el celular que recibe los Yape.</div>')}
    <div class="section-h"><h2>Pagos manuales por confirmar</h2></div>
    ${ps.length ? `<div class="list">${ps.map(x=>`<div class="row-item"><div class="info"><b>${esc(x.user)}</b> · ${esc(x.plan)}<br><span class="note">${x.method==='yape'?'Yape':'Plin'} · op. ${esc(x.op)} · ${soles(x.amount)}</span></div><div class="row" style="flex:0 1 auto"><button class="btn sm" data-pay="${x.id}">Confirmar</button><button class="btn sm ghost" data-nopay="${x.id}">Rechazar</button></div></div>`).join('')}</div>`
      : '<div class="empty" style="padding:18px">No hay pagos pendientes. Compara cada código con tu app de Yape antes de confirmar.</div>'}
    <div id="reclamosAdmin"></div>
    <div class="section-h"><h2>Cancelaciones e intentos de compartir contacto</h2><small>Para detectar a quien cancela seguido o intenta saltarse la comisión</small></div>
    ${canc.length ? `<div class="list">${canc.sort((a,b)=>(b.cancelaCli+b.cancelaProv+b.strikes)-(a.cancelaCli+a.cancelaProv+a.strikes)).map(x=>`<div class="row-item"><div class="info"><b>${esc(x.name)}</b><br><span class="note">Canceló como cliente: ${x.cancelaCli} · como proveedor: ${x.cancelaProv} · datos de contacto ocultados: ${x.strikes}</span></div>${(x.cancelaCli+x.cancelaProv>=3||x.strikes>=3)?'<span class="pill bad">Revisar</span>':''}</div>`).join('')}</div>`
      : '<div class="empty" style="padding:18px">Nadie ha cancelado ni intentado compartir datos de contacto.</div>'}
    <div class="section-h"><h2>Verificaciones</h2></div>
    <div class="list">${vs.length ? vs.map(reviewCard).join('') : '<div class="empty" style="padding:18px">Todo revisado.</div>'}</div>
    ${accountFoot()}</div>`;
  $$('[data-pay]').forEach(b => b.onclick = run(async () => { await API.confirmPurchase(b.dataset.pay, true); toast('Pago confirmado'); render(); }));
  $$('[data-nopay]').forEach(b => b.onclick = run(async () => { await API.confirmPurchase(b.dataset.nopay, false); toast('Pago rechazado'); render(); }));
  $$('.rvw').forEach(card => {
    const id = card.dataset.v; const boxes = card.querySelectorAll('input[type=checkbox]'); const ap = card.querySelector('[data-ap]');
    const upd = () => ap.disabled = ![...boxes].every(b => b.checked); boxes.forEach(b => b.onchange = upd); upd();
    ap.onclick = run(async () => { await API.reviewVerification(id, 'aprobado', ''); toast('Identidad aprobada. Sus anuncios ya están publicados.'); render(); });
    card.querySelector('[data-rj]').onclick = run(async () => { const n = card.querySelector('textarea').value.trim(); if (!n) return toast('Escribe el motivo del rechazo'); await API.reviewVerification(id, 'rechazado', n); toast('Verificación rechazada'); render(); });
  });
  pintarReclamosAdmin();
  bindFoot();
}
function reviewCard(v){
  const dniImg = API.file(v.id,'dniFront'), selfie = API.file(v.id,'selfie');
  const draw = (img, label) => img ? `<a href="${esc(img)}" target="_blank" rel="noopener"><img alt="${label}" src="${esc(img)}"></a>` : avatar(v);
  const age = v.cul && v.cul.fecha ? daysAgo(v.cul.fecha) : null; const culOk = age !== null && age <= C.CUL_VIGENCIA_DIAS;
  const a = v.auto || {}; const autoOk = a.decision === 'aprobado';
  const sc = a.parecido ?? v.score; const pct = sc != null ? Math.round(sc * 100) : null;
  const tone = autoOk ? 'ok' : a.decision === 'rechazado' ? 'bad' : '';
  return `<div class="panel rvw" data-v="${esc(v.id)}">
    <div style="display:flex;gap:12px;align-items:center">${av(v)}<div><b>${esc(v.name)}</b><br><span class="note">DNI ${esc(v.dni || '—')}${v.sub?' · '+esc(v.sub):''} · ${esc(v.created)}</span></div></div>
    <div class="alert ${tone}"><b>${autoOk ? 'DNI y rostro aprobados automáticamente' : a.decision === 'rechazado' ? 'El sistema sugiere rechazar' : 'Revisión humana de DNI y rostro'}</b>${a.checkedBy ? ` · por ${a.checkedBy === 'deepface' ? 'el servidor (DeepFace)' : 'el navegador'}` : ''}${(a.motivos||[]).length ? '<br>' + esc(a.motivos.join('. ')) : ''}</div>
    <div class="cmp"><figure><span class="ph">${draw(dniImg,'DNI')}</span>Foto del DNI</figure><figure><span class="ph">${draw(selfie,'Selfie')}</span>Selfie</figure><figure><span class="ph" style="font-size:11px;padding:6px;text-align:center">CUL<br>${esc(v.cul?.numero || '')}</span>${API.file(v.id,'cul') ? `<a class="link" href="${esc(API.file(v.id,'cul'))}" target="_blank" rel="noopener">Abrir el CUL</a>` : 'Certificado'}</figure></div>
    <div class="field"><span class="lbl">Parecido selfie–DNI ${pct!=null?`· ${pct}%`:''}</span><div class="meter"><i style="width:${pct||0}%;background:${(sc||0) >= C.BIOMETRIA.PARECIDO_MIN?'var(--ok)':'var(--bad)'}"></i></div>
      <div class="bio-checks"><span class="bdg ${a.desafios?'okc':'badc'}">${I(a.desafios?'check':'x')}${a.desafios?'Prueba de vida con cámara':'Sin prueba de vida'}</span>${a.real!=null?`<span class="bdg ${a.real>=C.BIOMETRIA.ANTISPOOF_MIN?'okc':'badc'}">${I('face')}Persona real ${Math.round(a.real*100)}%</span>`:''}${a.ocrDni?`<span class="bdg ${a.ocrDni==='coincide'?'okc':'badc'}">${I('idcard')}${a.ocrDni==='coincide'?'El número de la foto coincide':'El número de la foto no coincide'}</span>`:''}</div></div>
    <div class="cul"><span>N.º CUL</span><span>${esc(v.cul?.numero)}</span><span>Emitido</span><span>${esc(v.cul?.fecha)} ${age!==null?`(hace ${age} días)`:''} ${culOk?'':'<b style="color:var(--bad)">· vencido</b>'}</span><span>Ant. policiales</span><span>${esc(v.cul?.policiales)}</span><span>Ant. penales</span><span>${esc(v.cul?.penales)}</span><span>Ant. judiciales</span><span>${esc(v.cul?.judiciales)}</span>${v.colegiatura?`<span>Colegiatura</span><span>${esc(v.colegiatura)}</span>`:''}</div>
    <div class="field"><span class="lbl">Antes de aprobar</span>
      ${v.culAuto==='aprobado'?'<span class="bdg okc">'+I('check')+'Firma digital del Ministerio y QR verificados</span>':'<label class="check"><input type="checkbox"> Validé el CUL en empleosperu.gob.pe con su número y el DNI.</label>'}
      <label class="check"><input type="checkbox"> El CUL no muestra antecedentes policiales, penales ni judiciales.</label>
      ${v.colegiatura?'<label class="check"><input type="checkbox"> La colegiatura está activa en el registro del colegio profesional.</label>':''}
      ${autoOk?'':'<label class="check"><input type="checkbox"> Revisé a mano: el DNI es legible y la selfie es la misma persona.</label>'}</div>
    <textarea placeholder="Motivo si rechazas (lo verá el usuario)" aria-label="Motivo del rechazo"></textarea>
    <div class="row"><button class="btn" data-ap>Aprobar</button><button class="btn ghost" data-rj>Rechazar</button></div></div>`;
}

// ---------------- Seguridad ----------------
VIEWS.seguridad = async function(){
  $('#app').innerHTML = `<div class="page"><h1>Seguridad en SaveDay</h1><p class="lead">Así cuidamos a quienes contratan y a quienes ofrecen.</p>
  <div class="two">
    ${[['idcard','DNI y escaneo de rostro',`Foto del DNI y selfie con prueba de vida. Si la coincidencia es menor a ${C.PUNTAJE_ROSTRO_MIN*100}%, se rechaza.`],
      ['doc','Certificado Único Laboral',`Reúne antecedentes policiales, penales y judiciales. Lo validamos en Empleos Perú con su número y DNI. Vence a los ${C.CUL_VIGENCIA_DIAS} días.`],
      ['star','Niveles por desempeño','Nuevo, Confiable, Destacado y Oro según reseñas reales, puntualidad y reportes. Se recalculan cada mes.'],
      ['users','Reputación del cliente',`Quien ofrece servicios también te califica. Así todos saben con quién tratan.`],
      ['shield','Seguimiento de la cita','Estados de la cita con hora, ubicación en vivo opcional mientras va en camino y registro de salida y llegada.'],
      ['lock','Contacto protegido','Todo se coordina por el chat de SaveDay: ocultamos teléfonos, correos y redes, aunque los escriban en letras o separados.']]
      .map(([i,h,p])=>`<div class="panel"><b style="display:flex;gap:8px;align-items:center;font-size:16px">${I(i)} ${h}</b><span class="note">${p}</span></div>`).join('')}
  </div>
  <div class="panel" style="margin-top:14px;background:var(--hero-bg);color:var(--hero-fg);border:0"><b>¿Te sientes en riesgo?</b><span>Policía: 105 · Violencia: Línea 100 · Salud mental: Línea 113, opción 5.</span></div>
  ${legal()}</div>`;
};
function reclamo(){ return libroReclamaciones(); }

// ---------------- Confeti ----------------
function confetti(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); const W = cv.width = innerWidth, H = cv.height = innerHeight;
  const cs = getComputedStyle(document.documentElement); const cols = ['--aji','--morado','--c-hogar','--c-tutoria','--c-salud'].map(v => cs.getPropertyValue(v).trim());
  const ps = Array.from({length: 140}, () => ({ x: W/2, y: H*0.55, vx: (Math.random()-.5)*14, vy: -Math.random()*15-5, r: Math.random()*6+3, c: cols[Math.floor(Math.random()*cols.length)], a: Math.random()*6 }));
  let f = 0; (function step(){ ctx.clearRect(0,0,W,H); ps.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += .2; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*.6); ctx.restore(); });
    if (++f < 90) requestAnimationFrame(step); else cv.remove(); })();
}

// ==== v6 ====
// SaveDay v6: búsqueda con mapa, trabajos (feed), chat protegido con cotizaciones, reservas con calendario,
// publicar necesidad, podio del Top y modo exprés (urgencias). Todo funciona en demo y en Supabase.

// ---------- Ubicación aproximada por distrito ----------
const LIMA_D = {'Ancón':[-11.773,-77.176],'Ate':[-12.026,-76.920],'Barranco':[-12.1497,-77.0216],'Breña':[-12.059,-77.051],'Carabayllo':[-11.850,-77.030],'Cercado de Lima':[-12.0464,-77.0428],
  'Chaclacayo':[-11.975,-76.770],'Chorrillos':[-12.169,-77.015],'Cieneguilla':[-12.110,-76.810],'Comas':[-11.933,-77.050],'El Agustino':[-12.043,-76.997],'Independencia':[-11.993,-77.054],
  'Jesús María':[-12.078,-77.045],'La Molina':[-12.079,-76.942],'La Victoria':[-12.073,-77.016],'Lince':[-12.085,-77.035],'Los Olivos':[-11.970,-77.070],'Lurigancho-Chosica':[-11.937,-76.697],
  'Lurín':[-12.274,-76.870],'Magdalena del Mar':[-12.091,-77.069],'Miraflores':[-12.1211,-77.0297],'Pachacámac':[-12.230,-76.860],'Pucusana':[-12.481,-76.797],'Pueblo Libre':[-12.074,-77.063],
  'Puente Piedra':[-11.866,-77.075],'Punta Hermosa':[-12.335,-76.823],'Punta Negra':[-12.366,-76.795],'Rímac':[-12.029,-77.036],'San Bartolo':[-12.389,-76.779],'San Borja':[-12.108,-77.0025],
  'San Isidro':[-12.097,-77.0365],'San Juan de Lurigancho':[-11.980,-77.000],'San Juan de Miraflores':[-12.157,-76.973],'San Luis':[-12.075,-76.995],'San Martín de Porres':[-12.010,-77.085],
  'San Miguel':[-12.077,-77.090],'Santa Anita':[-12.046,-76.966],'Santa María del Mar':[-12.405,-76.774],'Santa Rosa':[-11.799,-77.165],'Santiago de Surco':[-12.1459,-76.9915],
  'Surquillo':[-12.112,-77.020],'Villa El Salvador':[-12.213,-76.937],'Villa María del Triunfo':[-12.162,-76.938]};
const CALLAO_D = {'Callao':[-12.056,-77.118],'Bellavista':[-12.062,-77.106],'Carmen de la Legua':[-12.040,-77.091],'La Perla':[-12.068,-77.114],'La Punta':[-12.072,-77.165],'Ventanilla':[-11.875,-77.130],'Mi Perú':[-11.854,-77.123]};
const REGION_D = {'Amazonas · Chachapoyas':[-6.231,-77.869],'Áncash · Huaraz':[-9.528,-77.528],'Áncash · Chimbote':[-9.075,-78.594],'Apurímac · Abancay':[-13.634,-72.881],'Arequipa · Cercado':[-16.3989,-71.535],
  'Ayacucho · Huamanga':[-13.160,-74.225],'Cajamarca · Cajamarca':[-7.164,-78.500],'Cusco · Cercado':[-13.532,-71.967],'Cusco · Wanchaq':[-13.526,-71.967],'Huancavelica · Huancavelica':[-12.787,-74.973],
  'Huánuco · Huánuco':[-9.930,-76.242],'Ica · Ica':[-14.068,-75.726],'Ica · Chincha':[-13.418,-76.132],'Junín · Huancayo':[-12.065,-75.205],'La Libertad · Trujillo':[-8.112,-79.029],
  'Lambayeque · Chiclayo':[-6.771,-79.841],'Lima provincias · Huacho':[-11.107,-77.605],'Lima provincias · Cañete':[-13.078,-76.388],'Lima provincias · Huaral':[-11.495,-77.208],
  'Loreto · Iquitos':[-3.749,-73.253],'Madre de Dios · Puerto Maldonado':[-12.593,-69.189],'Moquegua · Moquegua':[-17.194,-70.935],'Moquegua · Ilo':[-17.640,-71.338],'Pasco · Cerro de Pasco':[-10.683,-76.256],
  'Piura · Piura':[-5.195,-80.632],'Puno · Puno':[-15.840,-70.022],'Puno · Juliaca':[-15.500,-70.133],'San Martín · Tarapoto':[-6.487,-76.360],'San Martín · Moyobamba':[-6.034,-76.972],
  'Tacna · Tacna':[-18.006,-70.246],'Tumbes · Tumbes':[-3.567,-80.451],'Ucayali · Pucallpa':[-8.379,-74.554]};
const GEO = { ...LIMA_D, ...CALLAO_D, ...REGION_D, 'Surco':LIMA_D['Santiago de Surco'], 'Magdalena':LIMA_D['Magdalena del Mar'], 'Trujillo · Centro':REGION_D['La Libertad · Trujillo'] };
// Lista de ubicaciones para los selectores (agrupada). Valores especiales: @lima, @callao, @regiones
function distOptions(sel, conTodos = true){
  const o = arr => arr.map(d => `<option ${d===sel?'selected':''}>${d}</option>`).join('');
  return (conTodos ? `<option value="">Todo el Perú</option><option value="@lima" ${sel==='@lima'?'selected':''}>Toda Lima Metropolitana</option><option value="@callao" ${sel==='@callao'?'selected':''}>Todo el Callao</option>` : '')
    + `<optgroup label="Lima Metropolitana">${o(Object.keys(LIMA_D))}</optgroup><optgroup label="Callao">${o(Object.keys(CALLAO_D))}</optgroup>`
    + `<optgroup label="Regiones">${o(Object.keys(REGION_D))}</optgroup><optgroup label="Otros">${o(['Online'])}</optgroup>`;
}
function enDist(s, d){
  if (!d) return true; if (d === '@lima') return s.dist in LIMA_D || s.dist === 'Surco' || s.dist === 'Magdalena';
  if (d === '@callao') return s.dist in CALLAO_D; return s.dist === d;
}
const jit = (seed, k) => (((seed * (k ? 9301 : 4973) + 49297) % 233280) / 233280 - .5) * 0.012;
function geoOf(s){ const g = GEO[s.dist]; if (!g) return null; return [g[0] + jit(s.seed||1, 0), g[1] + jit(s.seed||1, 1)]; }
function kmEntre(a, b){ const R = 6371, r = x => x * Math.PI / 180; const dLa = r(b[0]-a[0]), dLo = r(b[1]-a[1]);
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dLa/2)**2 + Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dLo/2)**2)); }
function miLugar(){ return S.loc || GEO['Miraflores']; }
function distTxt(s){ const g = geoOf(s); if (!g) return s.dist === 'Online' ? 'En línea' : esc(s.dist); const k = kmEntre(miLugar(), g); return k < 1 ? 'a menos de 1 km' : `a ${k < 10 ? k.toFixed(1) : Math.round(k)} km`; }
function pedirUbicacion(after){
  if (!navigator.geolocation) return toast('Tu navegador no comparte ubicación');
  navigator.geolocation.getCurrentPosition(p => { S.loc = [p.coords.latitude, p.coords.longitude]; S.locReal = true; toast('Usando tu ubicación'); after && after(); },
    () => toast('No pudimos obtener tu ubicación. Usamos Miraflores como referencia.'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

// ---------- Protección de datos de contacto en el chat ----------
// Oculta teléfonos, correos, usuarios (@), enlaces y nombres de apps con su usuario. El servidor hace lo mismo.
// Palabras y símbolos que valen como dígito (incluye faltas comunes y dígitos "disfrazados")
const DIG_PAL = { cero:0, zero:0, sero:0, uno:1, una:1, un:1, dos:2, tres:3, cuatro:4, kuatro:4, cinco:5, sinco:5, zinco:5, seis:6, seys:6, siete:7, siet:7, ocho:8, oxo:8, nueve:9, nuebe:9, nueb:9 };
const RE_TOK = /(\d)️?⃣|[0-9０-９⁰¹²³⁴⁵⁶⁷⁸⁹₀-₉①-⑨❶-❾➀-➈]|\b(?:cero|zero|sero|uno|una|un|dos|tres|cuatro|kuatro|cinco|sinco|zinco|seis|seys|siete|siet|ocho|oxo|nueve|nuebe|nueb)\b/giu;
// Números que SÍ se pueden escribir: precios, horas, fechas y medidas
const RE_SEGURO = /(?:s\/\.?\s*\d+(?:[.,]\d{1,2})?)|(?:\b\d+(?:[.,]\d{1,2})?\s*(?:soles?|lucas|mangos)\b)|(?:\b\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.\s?m\.?|p\.\s?m\.?|hrs?\b|horas?\b))|(?:\b\d{1,2}:\d{2}\b)|(?:\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b)|(?:\b\d+(?:[.,]\d+)?\s*(?:m2|m²|mts?|metros?|cm|mm|kg|km|min|minutos|cuartos?|pisos?|años?|personas|d[ií]as?|semanas?|meses|veces|unidades|pulgadas|m)\b)/gi;
// Raíces de palabras-número que se buscan DENTRO de palabras pegadas a números ("nueve5unodos3421", "nuevero99as4822")
const RE_RAIZ = /(cero|sero|zero|uno|una|dos|tres|cuatro|cuatr|kuatro|cinco|cinc|sinco|seis|seys|siete|siet|ocho|oxo|nueve|nuebe|nuev|nueb)/gi;
function tokensDigito(x){
  const seguros = []; x.replace(RE_SEGURO, (m, ...r) => { const at = r[r.length - 2]; seguros.push([at, at + m.length]); return m; });
  const enSeguro = k => seguros.some(([a, b]) => k >= a && k < b);
  const out = []; let m; RE_TOK.lastIndex = 0;
  while ((m = RE_TOK.exec(x))) if (!enSeguro(m.index)) out.push([m.index, m.index + m[0].length]);
  // palabras pegadas que traen algún dígito: también cuentan las palabras-número escondidas dentro
  const RE_PEG = /[\p{L}\p{N}]+/gu; let w;
  while ((w = RE_PEG.exec(x))) { if (enSeguro(w.index)) continue; if (!/\d/.test(w[0]) && (w[0].match(RE_RAIZ) || []).length < 3) continue; let r; RE_RAIZ.lastIndex = 0;
    while ((r = RE_RAIZ.exec(w[0]))) { const a = w.index + r.index, b = a + r[0].length; if (!out.some(([p, q]) => a < q && b > p)) out.push([a, b]); } }
  return out.sort((a, b) => a[0] - b[0]);
}
// Busca 7 o más "dígitos" (números, palabras o símbolos) separados por 3 caracteres o menos: "9 8 7", "9a8b7", "nueve-ocho-siete", "9️⃣8️⃣"…
function taparTelefonos(x){
  const tk = tokensDigito(x); const runs = []; let ini = 0;
  for (let k = 1; k <= tk.length; k++) {
    if (k === tk.length || tk[k][0] - tk[k - 1][1] > 3) { if (k - ini >= 7) runs.push([tk[ini][0], tk[k - 1][1]]); ini = k; }
  }
  // Si el mensaje trae 9 o más dígitos sueltos (fuera de precios, horas y fechas), se tapan todos aunque estén separados
  const pide = /\b(n[uú]mero|nro|cel|celular|tel[eé]fono|telf|fono|whats?|wsp|wasap|ll[aá]ma|escr[ií]b|contacto|marca|agrega)/i.test(x);
  if (!runs.length && (tk.length >= 8 || (pide && tk.length >= 5))) tk.forEach(t => runs.push(t));
  // Palabras pegadas con 6 o más dígitos dentro ("abc99as4822x"): se tapa la palabra entera
  const RE_PEG = /[\p{L}\p{N}]+/gu; let w;
  while ((w = RE_PEG.exec(x))) { const n = tk.filter(([a]) => a >= w.index && a < w.index + w[0].length).length; if (n >= 6 && !runs.some(([a, b]) => w.index >= a && w.index < b)) runs.push([w.index, w.index + w[0].length]); }
  runs.sort((a, b) => a[0] - b[0]);
  const merged = []; runs.forEach(r => { const l = merged[merged.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else merged.push([...r]); });
  for (let r = merged.length - 1; r >= 0; r--) x = x.slice(0, merged[r][0]) + '[dato de contacto oculto]' + x.slice(merged[r][1]);
  return { x, n: merged.length };
}
// Si un mensaje es casi solo números (p. ej. "987" o "nueve ocho"), devuelve cuántos dígitos trae; si no, 0
window.digitosSueltos = function(t){
  const x = String(t || ''); const tk = tokensDigito(x); if (tk.length < 2) return 0;
  let resto = x; for (let k = tk.length - 1; k >= 0; k--) resto = resto.slice(0, tk[k][0]) + resto.slice(tk[k][1]);
  return resto.replace(/[^a-záéíóúñ]/gi, '').length <= 4 ? tk.length : 0;
};
function protegerTexto(t){
  let x = String(t || ''), oculto = false;
  const tapar = re => { x = x.replace(re, () => { oculto = true; return '[dato de contacto oculto]'; }); };
  tapar(/(?:https?:\/\/|www\.)\S+|\b(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.me|tiktok\.com|m\.me)\/?\S*/gi);
  tapar(/[\w.+-]+\s*(?:@|\(at\)|\barroba\b)\s*[\w-]+\s*(?:\.|\bpunto\b)\s*[a-z]{2,}(?:\.[a-z]{2,})?/gi);
  const tel = taparTelefonos(x); if (tel.n) { x = tel.x; oculto = true; }
  tapar(/\b(?:whats?app|whatsap|wsp|wasap|watsap|guasap|telegram|tlgm|insta(?:gram)?|ig|tik\s?tok|facebook|face|fb|signal|messenger|correo|gmail|hotmail|outlook)\b\s*(?:es|:|=|->|→|al|como)?\s*@?[\w.\-]{3,}/gi);
  tapar(/@[\w.]{3,}/g);
  tapar(/\b(?:ll[aá]mame|escr[ií]beme|agr[eé]game|b[uú]scame|mi\s+(?:cel|celular|n[uú]mero|whats?|wsp|tel[eé]fono|fono))\b[^.\n]{0,40}\b(?:al|es|:)\s*(?!\[dato)(?=[^\s]*[\d@_])[^\s]{3,}/gi);
  return { texto: x, oculto };
}
window.protegerTexto = protegerTexto;

// ---------- Íconos extra ----------
Object.assign(P, {
  chat:'<path d="M4 5h16v11H8l-4 4z"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  map:'<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  send:'<path d="M4 12 20 4l-6 16-3-7z"/>',
  bolt2:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-6-6-9 9"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  quote:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/>',
  back:'<path d="m15 5-7 7 7 7"/>'
});

// ---------- Ilustración de trabajo (sin fotos de terceros) ----------
function trabajoImg(w){
  if (w.img) return `<img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'imgfail'}))">`;
  const c = catOf(w.cat) || CATS[0];
  return `<svg viewBox="0 0 320 220" role="img" aria-label="${esc(w.title)}"><defs><linearGradient id="g${w.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}"/><stop offset="1" stop-color="#131416"/></linearGradient></defs>
    <rect width="320" height="220" fill="url(#g${w.id})"/><rect x="0" y="0" width="160" height="220" fill="#000" opacity=".18"/>
    <text x="16" y="28" fill="#fff" font-size="13" font-weight="700" font-family="sans-serif" opacity=".85">ANTES</text><text x="176" y="28" fill="#fff" font-size="13" font-weight="700" font-family="sans-serif" opacity=".85">DESPUÉS</text>
    <g transform="translate(118 68) scale(3.5)" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${P[c.icon]||''}</g></svg>`;
}

// ---------- Navegación inferior: Inicio, Buscar, Mensajes, Guardados, Perfil ----------
async function contarNoLeidos(){ try { const n = S.user ? await API.unreadCount() : 0; sonarNuevos(n); return n; } catch (e) { return 0; } }


// ---------- Búsqueda: sin tildes, por palabras y con sinónimos ----------
const sinTildes = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const STOP = new Set(['de','la','el','los','las','en','para','por','con','un','una','que','mi','me','y','a','al','del','se','busco','necesito','quiero']);
const SINONIMOS = { unas:'manicure pedicure', manicurista:'manicure', gasfitero:'gasfiteria', plomero:'gasfiteria', gasfiter:'gasfiteria', terma:'gasfiteria',
  ninera:'cuidado de ninos', nana:'cuidado de ninos', bebe:'cuidado de ninos', profe:'clases profesor', profesor:'clases', profesora:'clases', tutor:'clases reforzamiento', tareas:'reforzamiento',
  carpintero:'carpinteria', pintor:'pintores', pintar:'pintores', costurera:'costura arreglos', sastre:'costura', cerrajero:'cerrajeria chapas', llaves:'cerrajeria',
  enfermera:'enfermeria', enfermero:'enfermeria', inyeccion:'inyectables', psicologo:'psicologia', psicologa:'psicologia', terapia:'psicologia', nutricionista:'nutricion', dieta:'nutricion',
  cocinera:'cocina', cocinero:'cocina', chef:'cocina', torta:'reposteria', tortas:'reposteria', mozo:'mozos', mesero:'mozos', carro:'autos', auto:'autos', moto:'motos',
  mudanza:'mudanza', flete:'traslado carga', chatarra:'chatarreros', limpiar:'limpieza', limpiadora:'limpieza', lavar:'lavado', planchar:'planchado', pelo:'cabello', barbero:'corte de cabello',
  maqueta:'maquetas', jardinero:'jardineria', jardinera:'jardineria', jardin:'jardineria', poda:'jardineria', podar:'jardineria', pasto:'jardineria cesped', cesped:'jardineria', plantas:'jardineria', computadora:'pc', laptop:'pc', electrico:'electricista', luz:'electricista', ingles:'ingles', mercado:'mercados' };
function coincideTexto(s, q){ return coincideCon(sinTildes([s.title, s.desc, ...subsDe(s), s.name, (catOf(s.cat)||{}).name, s.dist].join(' ')), q); }
function coincideCon(hay, q){
  return sinTildes(q).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)).every(w => {
    const opciones = [w, w.length > 4 ? w.replace(/(es|s)$/, '') : '', ...(SINONIMOS[w] ? [SINONIMOS[w]] : [])];
    return opciones.some(o => o && (hay.includes(o) || o.split(' ').some(x => x.length > 3 && hay.includes(x))));
  });
}
function filtrarServicios(all){
  S.cercaDe = null;
  const base = all.filter(s => (!S.cat||s.cat===S.cat) && (!S.sub||subsDe(s).includes(S.sub)) && (!S.q || coincideTexto(s, S.q)));
  let list = base.filter(s => enDist(s, S.dist));
  // Si no hay nadie en ese distrito, mostramos a los más cercanos 
  if (!list.length && S.dist && GEO[S.dist]) {
    const c = GEO[S.dist];
    list = base.filter(s => { const g = GEO[s.dist]; return g && kmEntre(c, g) <= 25; }).sort((a,b) => kmEntre(c, GEO[a.dist]) - kmEntre(c, GEO[b.dist]));
    if (list.length) S.cercaDe = S.dist;
  }
  return list;
}
// ---------- Buscar (lista + mapa + categorías) ----------
VIEWS.buscar = async function(){ S.services = await API.listServices(); drawBuscar(); };
function resultados(){
  const all = S.services.filter(s => s.active);
  let list = filtrarServicios(all);
  if (S.form) list = list.filter(s => formOf(s) === S.form);
  const me = miLugar();
  const d = s => { const g = geoOf(s); return g ? kmEntre(me, g) : 9999; };
  const F = S.fb || new Set();
  if (F.has('cerca')) list = list.filter(s => d(s) <= 10);
  if (F.has('online')) list = list.filter(s => s.online);
  if (F.has('top')) list = list.filter(s => (s.rating || 0) >= 4.7 && s.n);
  if (F.has('rapido')) list = list.filter(s => s.respMin && s.respMin <= 15);
  if (F.has('video')) list = list.filter(s => s.video);
  if (F.has('oro')) list = list.filter(s => nivel(s) === 'oro');
  if (F.has('exp')) list = list.filter(s => (s.trabajos || 0) >= 50);
  const o = S.ordB || 'rec';
  list.sort(o === 'antes' ? (a,b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || (a.respMin || 999) - (b.respMin || 999) || d(a) - d(b) : o === 'cerca' || F.has('cerca') ? (a,b) => d(a) - d(b) : o === 'nota' ? (a,b) => (b.n ? b.rating : 0) - (a.n ? a.rating : 0) || b.n - a.n : (a,b) => (S.dist ? 0 : (d(a) > 25) - (d(b) > 25)) || score(b) - score(a));
  return list;
}
const CORTO = { hogar: 'Limpieza', belleza: 'Belleza', cocina: 'Cocina', construccion: 'Reparaciones', educacion: 'Clases', eventos: 'Eventos', salud: 'Salud', mandados: 'Mandados', transporte: 'Cargas', automotriz: 'Autos', manualidades: 'Manualidades', costura: 'Costura', cerrajeria: 'Cerrajería', reciclaje: 'Reciclaje' };
// Íconos de rubro: un solo trazo, mismo grosor, para reconocerlos de un vistazo
const RUBRO_IC = {
  hogar: '<path d="M19.5 3.5 13 10M9.5 9.5l5 5M9.5 9.5C7 10.500 4.500 13 3.500 17l3.500 3.500C11 19.500 13.500 17 14.500 14.500M6.500 15.500l2 2"/>',
  belleza: '<circle cx="6" cy="6.500" r="2.500"/><circle cx="6" cy="17.500" r="2.500"/><path d="M8.200 8 20 17M8.200 16 20 7"/>',
  cocina: '<path d="M4 10.500h16V16a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10.500h20M9 7c0-1.500 1.500-1.500 1.500-3M13.500 7c0-1.500 1.500-1.500 1.500-3"/>',
  construccion: '<path d="M20 7.500a4.500 4.500 0 0 1-6 5.300L7.300 19.500a2 2 0 0 1-2.800-2.800L11.200 10a4.500 4.500 0 0 1 5.300-6L13.800 6.700l.6 2.900 2.900.6z"/>',
  educacion: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2v-13c-3.500 0-6.500.500-8.500 2zM12 6.500v13"/>',
  eventos: '<path d="M8 3h8l-.8 6.500a3.200 3.200 0 0 1-6.400 0zM12 12.700V20M8.500 20.500h7M8.400 7h7.200"/>',
  salud: '<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11zM12 9.500v5M9.500 12h5"/>',
  mandados: '<path d="M5 8h14l-1 12.500H6zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
  transporte: '<path d="M3.500 8 12 3.500 20.500 8v8.500L12 21l-8.500-4.500zM3.500 8l8.500 4.500L20.500 8M12 12.500V21M7.800 5.700l8.500 4.500"/>',
  automotriz: '<path d="M3 16.500v-4l2.500-1L7.500 7h9l2.500 4.500 2 1v4zM5.500 11.500h13.500M6 16.500v2M18 16.500v2M6.500 14h1.500M16 14h1.500"/>',
  manualidades: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2.200-.600-1.500.300-2.800 2-2.800H18c1.600 0 2.500-1.300 2.500-3.500 0-4.700-3.800-8.500-8.500-8.500z"/><path d="M8 9.500h.01M12.500 7.500h.01M16.500 10h.01M7.500 14h.01" stroke-width="2.400"/>',
  costura: '<path d="M7 4h10M7 20h10M8.500 4v16M15.500 4v16M8.500 8l7 2M8.500 12l7 2M8.500 16l7 2"/>',
  cerrajeria: '<circle cx="8" cy="8" r="4.500"/><path d="m11.200 11.200 9.300 9.300M16.500 16.500l2.500-2.500M19 19l1.500-1.500"/>',
  reciclaje: '<path d="M8.800 8.500 12 3.500l3.200 5M12.500 3.500l4.700 7.700M17.800 13l3 5h-7M20.800 18l-2.600 0M10 18H3.200l3.500-6M3.200 18l1.200-2"/>' };
const rubroBtn = k => `<button class="rub" data-c="${k.id}" aria-label="${esc(k.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RUBRO_IC[k.id] || ''}</svg><b>${CORTO[k.id] || esc(k.name)}</b></button>`;
const filaEnLinea = l => `<div class="enlinea">${l.map(s => `<button class="el" data-open="${s.id}"><span class="avr">${avatar(s)}<i></i></span><b>${esc(primerNombre(s))}</b><small>${CORTO[s.cat] || esc(s.sub)}</small></button>`).join('')}</div>`;
// Un anuncio puede tener varias subcategorías: s.subs. La primera (s.sub) es la principal
const subsDe = s => s.subs && s.subs.length ? s.subs : [s.sub].filter(Boolean);
const subTxt = s => { const L = subsDe(s); return L.length > 1 ? `${L[0]} y ${L.length - 1} más` : L[0] || ''; };
function filaServicio(s){
  return `<article class="fila"><button data-open="${s.id}"><span class="avr">${avatar(s)}${s.online ? '<i title="En línea"></i>' : ''}</span>
    <span class="t"><b>${esc(s.name)}</b><span>${s.boosted || s.featured ? 'Anuncio, ' : ''}${esc(subTxt(s))}</span></span>
    <span class="p"><b><i class="est f-${formOf(s)}" title="${FORM[formOf(s)]}">★</i> ${s.n ? s.rating.toFixed(1) : 'Nuevo'}</b><small>${distTxt(s).replace('a menos de', 'menos de').replace(/^a /, '')}</small></span></button></article>`;
}
function drawBuscar(){
  const firma = [S.ordB, S.q, S.cat, S.sub, S.dist, S.form, [...(S.fb || [])].join()].join('|'); if (firma !== S.firmaB) { S.lim = 20; S.firmaB = firma; }
  const list = resultados();
  const c = S.cat && catOf(S.cat);
  const counts = id => S.services.filter(s => s.active && s.cat === id).length;
  const mapa = S.modo === 'mapa', vacio = !mapa && !S.cat && !S.q && !S.dist && !S.form && !(S.fb && S.fb.size) && !S.verTodos;
  $('#app').innerHTML = `<div class="page wide">
    <div class="banda b-buscar"><div class="b-l1"><h1>${c ? CORTO[c.id] : 'Buscar'}</h1><button class="blink" data-modo="${mapa ? 'lista' : 'mapa'}">${mapa ? 'Lista' : 'Mapa'}</button></div>
      <label class="b-q">${I('search')}<input id="q2" placeholder="Gasfitero, manicure, clases…" value="${esc(S.q)}" aria-label="Buscar servicios o personas" autocomplete="off"></label>
      <div class="b-l2"><label>${I('pin')}<select id="dist2" aria-label="Distrito">${distOptions(S.dist)}</select></label><button type="button" class="blink" id="miub" aria-pressed="${!!S.locReal}">${S.locReal ? 'Quitar mi ubicación' : 'Cerca de mí'}</button></div></div>
    ${vacio ? `<div class="rubros">${CATS.map(rubroBtn).join('')}</div>
      <div class="section-h"><h2>En línea ahora</h2></div>${filaEnLinea(S.services.filter(s => s.active && s.online).sort((a, b) => score(b) - score(a)).slice(0, 8))}
      <div class="dos" style="margin-top:32px"><button class="btn line" id="vertodos">Ver a todos</button><button class="btn line" id="desliza">Descubrir</button></div>`
    : `${c ? `<div class="subs">${['',...c.subs].map(x=>`<button class="chip" data-sub="${esc(x)}" aria-pressed="${(S.sub||'')===x}">${x?esc(x):'Todo'}</button>`).join('')}</div>` : ''}
    <div class="ordenar"><div class="tabs-line" role="group" aria-label="Ordenar">${[['rec', 'Sugeridos'], ['cerca', 'Cerca'], ['antes', 'Rápidos'], ['nota', 'Nota']].map(([k, n]) => `<button data-ordb="${k}" aria-pressed="${(S.ordB || 'rec') === k}">${n}</button>`).join('')}</div>${filtrosMenu()}</div>
    ${mapa ? `<div class="mapa" id="mapa" aria-label="Mapa de personas cerca"></div>` : ''}
    ${S.cercaDe ? `<p class="note cerca">Nadie en ${esc(S.cercaDe)} todavía. Estos son los más cercanos.</p>` : ''}
    ${list.length ? `<div class="gente">${list.slice(0, S.lim || 20).map(filaServicio).join('')}</div>${list.length > (S.lim || 20) ? `<button class="btn line ancho" id="masres">Ver más</button>` : ''}` : '<div class="empty">No encontramos a nadie. Prueba otra palabra o quita filtros.</div>'}
    <button class="link mas" id="volver">Ver los rubros</button>`}
  </div>`;
  $$('[data-ordb]').forEach(b => b.onclick = () => { S.ordB = b.dataset.ordb; drawBuscar(); });
  const q = $('#q2'); q.oninput = e => { S.q = e.target.value; const p = q.selectionStart; drawBuscar(); const n = $('#q2'); n.focus(); n.setSelectionRange(p,p); };
  $('#dist2').onchange = e => { S.dist = e.target.value; drawBuscar(); };
  $$('[data-modo]').forEach(b => b.onclick = () => { S.modo = b.dataset.modo; drawBuscar(); });
  $$('[data-form]').forEach(b => b.onclick = () => { S.form = S.form===b.dataset.form ? null : b.dataset.form; drawBuscar(); });
  bindFiltros(drawBuscar);
  $$('.rub').forEach(b => b.onclick = () => { S.cat = b.dataset.c; S.sub = null; drawBuscar(); scrollTo(0, 0); });
  { const v = $('#vertodos'); if (v) v.onclick = () => { S.verTodos = true; drawBuscar(); scrollTo(0, 0); }; const r = $('#volver'); if (r) r.onclick = () => { S.verTodos = false; S.cat = S.sub = S.form = null; S.q = S.dist = ''; S.fb = new Set(); S.modo = 'lista'; drawBuscar(); scrollTo(0, 0); }; }
  $$('[data-sub]').forEach(b => b.onclick = () => { S.sub = b.dataset.sub || null; drawBuscar(); });
  const qc = $('#quitacat'); if (qc) qc.onclick = () => { S.cat = S.sub = null; drawBuscar(); };
  $('#miub').onclick = () => { if (S.locReal) { S.locReal = false; S.loc = null; S.locDist = null; toast('Ya no usamos tu ubicación'); drawBuscar(); } else pedirUbicacion(drawBuscar); };
  const ds = $('#desliza'); if (ds) ds.onclick = () => go('descubrir');
  const mr = $('#masres'); if (mr) mr.onclick = () => { S.lim = (S.lim || 20) + 20; const y = scrollY; drawBuscar(); scrollTo(0, y); };
  bindCards(); bindChatBtns();
  if (S.modo === 'mapa') pintarMapa(list);
}
function bindChatBtns(root = document){ root.querySelectorAll('[data-chat]').forEach(b => b.onclick = e => { e.stopPropagation(); abrirChatCon(S.services.find(s => s.id === b.dataset.chat)); }); }

// Mapa: Leaflet si carga; si no, un mapa esquemático propio
let leafletP;
function cargarLeaflet(){
  if (window.L) return Promise.resolve(window.L);
  return leafletP ||= new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; js.onload = () => res(window.L); js.onerror = rej; document.head.appendChild(js);
    setTimeout(() => rej(new Error('timeout')), 9000);
  });
}
const FCOLOR = { independiente:'#E0A800', tecnico:'#13886A', profesional:'#6B3FE0', estudiante:'#2C64D6' };
async function pintarMapa(list){
  const box = $('#mapa'); if (!box) return;
  const pts = list.map(s => ({ s, g: geoOf(s) })).filter(p => p.g && Math.abs(p.g[0] + 12.08) < 0.3);
  try {
    const L = await cargarLeaflet(); if (!$('#mapa')) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const m = L.map(box, { zoomControl: true, attributionControl: true }).setView(miLugar(), 12);
    // Con MAPTILER_KEY en config.js usa MapTiler; sin clave usa OpenStreetMap (en modo oscuro se oscurece con CSS)
    const KEY = (window.SAVEDAY_CONFIG || {}).MAPTILER_KEY;
    box.classList.toggle('osm-dark', !KEY && dark);
    if (KEY) L.tileLayer(`https://api.maptiler.com/maps/${dark ? 'streets-v2-dark' : 'streets-v2'}/256/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(KEY)}`,
      { maxZoom: 19, attribution: '<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap</a>' }).addTo(m);
    else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' }).addTo(m);
    L.circleMarker(miLugar(), { radius: 8, color: '#fff', weight: 3, fillColor: '#5E30E3', fillOpacity: 1 }).addTo(m).bindTooltip('Tú');
    pts.forEach(({ s, g }) => L.circleMarker(g, { radius: 10, color: '#131416', weight: 2, fillColor: FCOLOR[formOf(s)], fillOpacity: .95 })
      .addTo(m).bindTooltip(`${esc(s.name)} · ${esc(s.sub)}`).on('click', () => perfil(s)));
  } catch (e) {
    // Mapa esquemático (sin internet o si el mapa no carga)
    const me = miLugar(); const all = [...pts.map(p => p.g), me];
    const la = all.map(g => g[0]), lo = all.map(g => g[1]);
    const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
    const X = g => 20 + (g[1] - o0) / ((o1 - o0) || 1) * 560, Y = g => 20 + (a1 - g[0]) / ((a1 - a0) || 1) * 280;
    box.innerHTML = `<svg viewBox="0 0 600 320" class="mapa-svg" role="img" aria-label="Mapa esquemático"><rect width="600" height="320" rx="16" class="mapa-bg"/>
      ${[1,2,3,4,5].map(i=>`<path d="M0 ${i*55} H600 M${i*100} 0 V320" class="mapa-grid"/>`).join('')}
      <circle cx="${X(me)}" cy="${Y(me)}" r="9" fill="#5E30E3" stroke="#fff" stroke-width="3"/>
      ${pts.map(({s,g})=>`<circle cx="${X(g)}" cy="${Y(g)}" r="9" fill="${FCOLOR[formOf(s)]}" stroke="#131416" stroke-width="2" data-open="${s.id}" style="cursor:pointer"><title>${esc(s.name)} · ${esc(s.sub)}</title></circle>`).join('')}</svg>
      <span class="note" style="display:block;margin-top:6px">Mapa simplificado: no pudimos cargar el mapa detallado.</span>`;
    bindCards(box);
  }
}

// ---------- Trabajos (feed social) ----------
VIEWS.trabajos = async function(){
  const [works] = await Promise.all([API.listWorks(), S.services.length ? null : API.listServices().then(r => S.services = r)]);
  $('#app').innerHTML = `<div class="page"><div class="topbar"><h1>Trabajos de hoy</h1>${S.user?'<button class="btn sm" id="pubw">'+I('plus')+' Publicar trabajo</button>':''}</div>
    <p class="lead">Lo que hicieron las personas de SaveDay. Mira resultados reales antes de contratar.</p>
    <div class="feed">${works.map(postTrabajo).join('') || '<div class="empty">Aún no hay trabajos publicados.</div>'}</div></div>`;
  bindPosts(); const pw = $('#pubw'); if (pw) pw.onclick = publicarTrabajo;
};
function postTrabajo(w){
  const s = S.services.find(x => x.id === w.serviceId) || { name: w.name, seed: w.seed, g: w.g, sub: '', cat: w.cat };
  return `<article class="post" data-cat="${w.cat}"><header><button class="phd" data-open="${s.id||''}">${av(s)}<span><b>${esc(s.name)}</b><small>${esc(s.sub||'')} · ${esc(w.when||'')}</small></span></button></header>
    <div class="pimg">${trabajoImg(w)}</div>
    <div class="pbody"><p>${esc(w.title)}</p><div class="row" style="justify-content:space-between;align-items:center">
      <button class="likebtn" data-like="${w.id}" aria-pressed="${!!w.liked}">${I('heart')} ${w.likes||0}</button>
      ${s.id?`<button class="btn sm aji" data-chat="${s.id}">${I('chat')} Cotizar igual</button>`:''}</div></div></article>`;
}
function bindPosts(root = document){
  bindCards(root); bindChatBtns(root);
  root.querySelectorAll('[data-like]').forEach(b => b.onclick = run(async () => { if (!requireLogin(null, 'Inicia sesión para dar me gusta')) return; const r = await API.likeWork(b.dataset.like); b.setAttribute('aria-pressed', r.liked); b.innerHTML = `${I('heart')} ${r.likes}`; }));
}
function publicarTrabajo(){
  openModal(`<div class="pad"><h2>Publicar un trabajo</h2><p class="note">Sube una foto del resultado (o del antes y después). Sin datos personales del cliente.</p>
    <div class="field"><label for="wt">¿Qué hiciste?</label><input id="wt" maxlength="120" placeholder="Ej.: Cambio de grifería y sellado del lavadero"></div>
    <div class="upl"><span class="thumb" id="wthumb">${I('img')}</span><input type="file" id="wf" accept="image/*" aria-label="Foto del trabajo"></div>
    <button class="btn big" id="wsend" style="margin-top:12px">Publicar</button></div>`);
  let img = null;
  $('#wf').onchange = run(async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 4e6) return toast('La foto pesa más de 4 MB'); img = await readFile(f); $('#wthumb').innerHTML = `<img src="${img}" alt="">`; });
  $('#wsend').onclick = run(async () => { const t = protegerTexto($('#wt').value.trim()).texto; if (t.length < 5) return toast('Cuéntanos qué hiciste'); await API.addWork({ title: t, img }); close(); toast('Trabajo publicado'); go('trabajos'); });
}

// ---------- Chat con protección y cotizaciones ----------
async function abrirChatCon(s, texto){
  if (!s) return;
  if (!requireLogin(() => abrirChatCon(s, texto), 'Inicia sesión para chatear')) return;
  const id = await API.openChat(s.id); close(); abrirChat(id, texto);
}
let chatPoll;
async function abrirChat(id, borrador){
  S.chatAb = id;
  const c = await API.getChat(id); if (!c) return; S.unread = null; renderNav();   // al abrir el chat se marcan como leídos: actualiza el contador
  const soyProv = c.iAmProvider; const s = S.services.find(x => x.id === c.serviceId);
  openModal(`<div class="chat">
    <header class="chathd"><button class="iconbtn" id="cback" aria-label="Volver">${I('back')}</button><button class="chq" id="cperf" ${!soyProv && s ? 'title="Ver perfil"' : 'disabled'}>${av(c.other)}<span><b>${esc(c.other.name)}</b><span class="note">${s && s.online && !soyProv ? '<span class="enl">En línea</span>' : esc(c.other.sub||'')}${c.urgent?' · <b style="color:var(--fg)">Urgente</b>':''}</span></span></button>
      <button class="link" id="cblk" aria-label="Bloquear a esta persona">Bloquear</button></header>
    <div class="msgs" id="msgs"></div>
    <div class="chatfoot">
      <div class="row" style="gap:6px;flex-wrap:wrap">${soyProv ? `<button class="chip" id="cquote">${I('quote')} Enviar cotización</button>` : `<button class="chip" id="cbook">${I('cal')} Reservar</button>`}
        ${soyProv ? `<button class="chip" id="cpide">${I('img')} Pedir fotos</button>` : ''}</div>
      <form class="send" id="sendf"><label class="iconbtn attach" title="Adjuntar foto" aria-label="Adjuntar foto">${I('cam')}<input type="file" id="mfoto" accept="image/*" multiple hidden></label><input id="mtxt" autocomplete="off" placeholder="Escribe un mensaje…" aria-label="Mensaje" value="${esc(borrador||'')}"><button class="btn" aria-label="Enviar">${I('send')}</button></form>
      <span class="note" id="mwarn">${soyProv ? '' : 'Adjunta fotos del problema para recibir una cotización más exacta.'}</span></div></div>`);
  const pintar = async () => {
    const cc = await API.getChat(id); const box = $('#msgs'); if (!box) return clearInterval(chatPoll); sonarChat(id, cc.msgs);
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
    box.innerHTML = cc.msgs.map(m => burbuja(m, cc)).join('') || '<div class="note" style="text-align:center;margin:20px">Saluda y cuenta qué necesitas.</div>';
    box.querySelectorAll('[data-accept]').forEach(b => b.onclick = run(async () => { await API.answerQuote(id, b.dataset.accept, true); const nd = cc.need || {}; if (s) reservar(s, { urgente: esUrgente(nd) || cc.urgent, desc: nd.desc, eta: +((/llego en (\d+)/i.exec(((cc.msgs.find(m => m.id === b.dataset.accept) || {}).data || {}).detail || '') || [])[1]) || null, monto: +b.dataset.amount, chatId: id, cuando: nd.whenKey, fecha: nd.date, hora: nd.slot, dist: nd.dist }); }));
    box.querySelectorAll('[data-reject]').forEach(b => b.onclick = run(async () => { await API.answerQuote(id, b.dataset.reject, false); pintar(); }));
    box.querySelectorAll('[data-contra]').forEach(b => b.onclick = () => { clearInterval(chatPoll); propuestaPrecio({ chatId: id, actual: +b.dataset.amount, soyProv: false, urgente: esUrgente(cc.need) || cc.urgent, despues: () => abrirChat(id) }); });
    box.querySelectorAll('[data-cprice]').forEach(b => b.onclick = () => { clearInterval(chatPoll); propuestaPrecio({ chatId: id, actual: +b.dataset.amount, soyProv: true, despues: () => abrirChat(id) }); });
    box.querySelectorAll('[data-cacc]').forEach(b => b.onclick = run(async () => { await API.answerCounter(id, b.dataset.cacc, true); toast('Aceptaste el precio. El cliente ya puede agendar.'); pintar(); }));
    box.querySelectorAll('[data-crej]').forEach(b => b.onclick = run(async () => { await API.answerCounter(id, b.dataset.crej, false); pintar(); }));
    box.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => verFoto(b.dataset.zoom));
    box.querySelectorAll('[data-vercita]').forEach(b => b.onclick = () => { clearInterval(chatPoll); close(); S.cotSeg = 'citas'; S.citaAbierta = b.dataset.vercita; go('cotizaciones'); });
    box.querySelectorAll('[data-bk]').forEach(b => b.onclick = run(async () => { if (!(await confirmarCita(b.dataset.bk, b.dataset.st))) return; toast(b.dataset.st === 'confirmada' ? 'Reserva confirmada' : 'Reserva actualizada', b.dataset.st === 'confirmada' && 'exito'); pintar(); }));
    if (atBottom || !box.dataset.ok) { box.scrollTop = box.scrollHeight; box.dataset.ok = 1; }
    renderNav();
  };
  // Si el pedido se cerró o el cliente eligió a otra persona, aquí ya no se escribe, se cotiza ni se reserva
  const chatCerrado = m => { const k = m.map(x => x.kind === 'system' && /eligió otra propuesta|cerró esta solicitud/i.test(x.text || '')).lastIndexOf(true); return k >= 0 && !m.slice(k).some(x => x.kind === 'booking'); };
  if (chatCerrado(c.msgs)) { const f = $('.chatfoot'); [...f.children].forEach(x => { x.style.display = 'none'; }); f.insertAdjacentHTML('beforeend', `<p class="note center">${soyProv ? 'El cliente ya eligió a otra persona o cerró el pedido.' : 'Este pedido ya se cerró.'}</p>`); }
  await pintar(); clearInterval(chatPoll); chatPoll = setInterval(pintar, 2500);
  $('#cback').onclick = () => { clearInterval(chatPoll); close(); if (S.view === 'mensajes') render(); };
  const cp = $('#cperf'); if (cp) cp.onclick = () => { clearInterval(chatPoll); perfil(s); };
  $('#cblk').onclick = () => { clearInterval(chatPoll); bloquear(c.other, () => { close(); if (S.view === 'mensajes') render(); }); };
  const cb = $('#cbook'); if (cb) cb.onclick = () => { if (!s) return; const nd = c.need || {}; reservar(s, esUrgente(nd) || c.urgent ? { urgente: true, desc: nd.desc, dist: nd.dist, chatId: id } : { chatId: id }); };
  const cq = $('#cquote'); if (cq) cq.onclick = () => formCotizacion(id, pintar);
  const cpd = $('#cpide'); if (cpd) cpd.onclick = run(async () => { await API.sendMessage(id, '¿Me puedes enviar fotos del problema? Así te doy una cotización más exacta.'); pintar(); });
  $('#mfoto').onchange = run(async e => { const fs = [...e.target.files].slice(0, 4); e.target.value = ''; if (!fs.length) return;
    toast(fs.length > 1 ? 'Enviando fotos…' : 'Enviando foto…');
    for (const f of fs) { if (!/^image\//.test(f.type)) continue; await API.sendPhoto(id, await achicarFoto(f)); }
    pintar(); });
  const inp = $('#mtxt');
  inp.oninput = () => { const p = protegerTexto(inp.value); $('#mwarn').textContent = p.oculto ? 'Los datos de contacto se ocultarán al enviar.' : ''; };
  $('#sendf').onsubmit = run(async e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; $('#mwarn').textContent = '';
    const r = await API.sendMessage(id, t); if (r && r.oculto) toast('Ocultamos un dato de contacto: todo se coordina por este chat.'); pintar(); });
  inp.focus();
}
function burbuja(m, c){
  const mine = m.mine;
  if (m.kind === 'quote') { const q = m.data; const viejo = q.status === 'reemplazada';
    // Si este precio sale de una propuesta ya aceptada, no se vuelve a negociar: solo queda agendar
    const acordado = q.acordado || (c.msgs || []).some(x => x.kind === 'counter' && x.data && x.data.status === 'aceptada' && +x.data.amount === +q.amount && (x.ts || 0) <= (m.ts || Infinity));
    const est = { pendiente: ['', 'Esperando respuesta'], aceptada: ['ok', 'Aceptada'], rechazada: ['bad', 'No aceptada'], reemplazada: ['', 'Precio anterior'] }[q.status] || ['', q.status];
    const quien = mine ? 'Tu cotización' : `${esc(primerNombre(c.other))} te cotiza`;
    return `<div class="coti ${viejo?'viejo':''}"><div class="coti-h"><span>${acordado ? 'Precio acordado' : q.prev ? (mine ? 'Tu nuevo precio' : 'Nuevo precio') : quien}</span><b class="amt">${q.prev ? `<s>${soles(q.prev)}</s> ` : ''}${soles(q.amount)}</b></div>${q.detail ? `<p>${esc(q.detail)}</p>` : ''}
      ${q.status === 'pendiente' && !c.iAmProvider ? `<button class="btn aji" data-accept="${m.id}" data-amount="${q.amount}">${esUrgente(c.need) || c.urgent ? 'Aceptar y que venga' : acordado ? 'Agendar' : 'Aceptar y agendar'}</button>${acordado || (q.prev > q.amount && (esUrgente(c.need) || c.urgent)) ? '' : `<div class="coti-o"><button data-contra="${m.id}" data-amount="${q.amount}">Proponer otro precio</button><button data-reject="${m.id}">No, gracias</button></div>`}`
        : q.status === 'pendiente' && c.iAmProvider ? `<div class="coti-o"><span>Esperando respuesta</span><button data-cprice="${m.id}" data-amount="${q.amount}">Cambiar precio</button></div>`
        : `<small class="${est[0]}">${est[1]}</small>`}</div>`; }
  if (m.kind === 'counter') { const q = m.data;
    const est = { pendiente: ['', 'Esperando respuesta'], aceptada: ['ok', 'Aceptada'], rechazada: ['bad', 'No aceptada'], reemplazada: ['', 'Reemplazada'], respondida: ['', 'Respondida con otro precio'] }[q.status] || ['', q.status];
    return `<div class="bub ${mine?'mio':''} card-q contra"><span class="lbl">${I('key')} ${mine ? 'Propusiste otro precio' : 'Te proponen otro precio'}</span><b class="amt">${soles(q.amount)}</b>${q.note ? `<p>${esc(q.note)}</p>` : ''}
      ${q.status === 'pendiente' && c.iAmProvider ? `<div class="row wrap"><button class="btn sm aji" data-cacc="${m.id}">Aceptar ${soles(q.amount)}</button><button class="btn sm line" data-cprice="${m.id}" data-amount="${q.amount}">Proponer otro</button><button class="btn sm ghost" data-crej="${m.id}">No puedo</button></div>`
        : `<span class="pill ${est[0]}">${est[1]}</span>`}</div>`; }
  if (m.kind === 'location') { const l = m.data || {};
    return `<div class="bub ${mine?'mio':''} card-q ubic"><span class="lbl">${I('pin')} Ubicación del servicio</span>${l.addr ? `<b>${esc(l.addr)}</b>` : ''}<span class="note">${esc(l.dist || '')}</span>
      ${l.lat != null ? `<a class="btn sm line" href="${linkMapa(l.lat, l.lng)}" target="_blank" rel="noopener">${I('pin')} Ver en el mapa</a>` : ''}<small>${esc(m.time||'')}</small></div>`; }
  if (m.kind === 'booking') { const b = m.data;
    return `<div class="bub ${mine?'mio':''} card-q"><span class="lbl">${I('cal')} Cita</span><b>${esc(fechaLarga(b.date))} · ${esc(b.slot)}</b><p>${esc(b.desc||'')}</p><b class="amt">${soles(b.total)}</b>
      ${b.status === 'pendiente' && c.iAmProvider ? `<div class="row"><button class="btn sm aji" data-bk="${b.id}" data-st="confirmada">Confirmar (retiene ${soles(comision(b.total))})</button><button class="btn sm ghost" data-bk="${b.id}" data-st="rechazada">No puedo</button></div>` : `<span class="pill ${(ESTADO_CITA[b.status]||[])[1]||''}">${(ESTADO_CITA[b.status]||[b.status])[0]}</span>`}
      <button class="link" data-vercita="${b.id}">Ver la cita y su seguimiento</button></div>`; }
  if (m.kind === 'system') return `<div class="sysmsg">${esc(m.text)}</div>`;
  if (m.kind === 'image') { const u = m.data && m.data.url;
    return `<div class="bub ${mine?'mio':''} bimg">${u ? `<button class="zoom" data-zoom="${esc(u)}" aria-label="Ver foto"><img src="${esc(u)}" alt="Foto enviada"></button>` : `<span class="note">Foto no disponible</span>`}${m.text?`<p>${esc(m.text)}</p>`:''}<small>${esc(m.time||'')}</small></div>`; }
  return `<div class="bub ${mine?'mio':''}">${esc(m.text).replace(/\[dato de contacto oculto\]/g, '<span class="masked">'+I('lock')+' dato oculto</span>')}<small>${esc(m.time||'')}</small></div>`;
}
function formCotizacion(chatId, after){
  const wrap = document.createElement('div'); wrap.className = 'qform';
  wrap.innerHTML = `<div class="field"><label for="qa">Monto (S/)</label><input id="qa" type="number" min="1" step="0.5" inputmode="decimal"></div>
    <div class="field"><label for="qd">Qué incluye</label><input id="qd" maxlength="160" placeholder="Materiales, horas, garantía…"></div><button class="btn sm aji" id="qs">Enviar cotización</button>`;
  $('.chatfoot').prepend(wrap);
  $('#qs').onclick = run(async () => { const a = +$('#qa').value; if (!(a > 0)) return toast('Escribe un monto'); await API.sendQuote(chatId, { amount: a, detail: protegerTexto($('#qd').value.trim()).texto }); wrap.remove(); after(); });
}
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
const DIASL = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function fechaLarga(iso){ const d = new Date(iso + 'T12:00'); return `${DIASL[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; }

// ---------- Fotos en el chat ----------
async function achicarFoto(file, max = 1280, q = .78){
  const url = await readFile(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const k = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement('canvas');
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', q);   // se vuelve a dibujar: así también se borran los datos EXIF (ubicación GPS)
}
// Foto de un documento: legible pero liviana (las del iPhone pueden pasar de 10 MB)
const fotoDoc = f => achicarFoto(f, 2000, .86).catch(() => { throw new Error('No pudimos abrir esa foto. Prueba con otra o toma una nueva.'); });
function verFoto(u){
  const d = document.createElement('div'); d.className = 'lightbox'; d.innerHTML = `<img src="${esc(u)}" alt="Foto"><button class="iconbtn" aria-label="Cerrar">${I('x')}</button>`;
  d.onclick = () => d.remove(); document.body.appendChild(d);
}

// ---------- Reservar: calendario y horario ----------
// reservar(): ver bloque v11 más abajo

// ---------- Publicar necesidad (recibe cotizaciones) ----------
function publicarNecesidad(pre = {}){
  if (!requireLogin(() => publicarNecesidad(pre), 'Inicia sesión para pedir cotizaciones')) return;
  const d = { cat: pre.cat || null, sub: pre.sub || null, desc: pre.desc || '', fotos: pre.fotos || [], audio: pre.audio || null, when: pre.urgente ? 'hoy' : 'semana', date: '', slot: 'Cualquier hora', hora: null, addr: '', budgetAmt: '',
    dist: S.locDist || distGuardado() || (S.user && S.user.dist) || (S.dist && !S.dist.startsWith('@') ? S.dist : 'Miraflores'), budget: 'A convenir',
    lat: S.loc && S.locReal ? S.loc[0] : null, lng: S.loc && S.locReal ? S.loc[1] : null, origen: S.locDist ? 'gps' : distGuardado() ? 'guardado' : 'perfil' };
  { const p0 = (S.dirs || [])[0]; if (p0 && !pre.dist) { usarDir(d, p0); d.origen = 'pin'; } }
  let paso = d.cat && d.sub ? 2 : 1;
  const WHEN = [['hoy','Hoy, es urgente'],['manana','Mañana'],['semana','Esta semana'],['fecha','Elegir fecha'],['flexible','Cuando puedan']];
  const GRUPOS = [['Madrugada',[0,1,2,3,4,5]],['Mañana',[6,7,8,9,10,11]],['Tarde',[12,13,14,15,16,17]],['Noche',[18,19,20,21,22,23]]];
  const dibujar = () => {
    const c = catOf(d.cat);
    const cab = `<div class="wz-top"><span class="wz-step">Paso ${paso} de 3</span><div class="wz-bar"><i style="width:${paso*33.4}%"></i></div></div>`;
    let cuerpo = '';
    if (paso === 1 && c) cuerpo = `<h2>¿Qué servicio de ${esc(c.name.toLowerCase())}?</h2><p class="note"><span class="wz-catsel"><span class="ic" data-c="${c.id}">${I(c.icon)}</span>${esc(c.name)}</span> <button class="link" id="wzcambia">Cambiar categoría</button></p>
      <div class="wz-subs">${c.subs.map(x=>`<button class="wz-sub" data-ws="${esc(x)}" aria-pressed="${d.sub===x}"><span>${esc(x)}</span>${I('back','i fwd')}</button>`).join('')}</div>`;
    else if (paso === 1) cuerpo = `<h2>¿Qué necesitas?</h2><p class="note">Elige el tipo de servicio. Te cotizan hasta 5 personas verificadas, gratis.</p>
      <label class="wz-q">${I('search')}<input id="wzq" placeholder="Escribe lo que necesitas: terma, uñas, mudanza, inglés…" value="${esc(d.q||'')}" autocomplete="off" aria-label="Buscar servicio"></label>
      <div id="wzres" class="wz-sug" aria-live="polite"></div>
      <div class="wz-cats">${CATS.map(k=>`<button class="wz-cat" data-cat="${k.id}" data-wc="${k.id}" aria-pressed="${d.cat===k.id}"><span class="ic">${I(k.icon)}</span>${esc(k.name)}</button>`).join('')}</div>
`;
    if (paso === 2) cuerpo = `<h2>Cuéntanos más</h2><p class="note">${esc(c.name)} · <b>${esc(d.sub)}</b> <button class="link" data-paso="1">Cambiar</button></p>
      <div class="field"><label for="nd">Describe lo que necesitas</label><textarea id="nd" rows="4" maxlength="500" placeholder="${esc(ejemploNecesidad(d.sub))}">${esc(d.desc)}</textarea></div>
      <span class="lbl">Fotos del problema <span class="note">(opcional, hasta 3: ayudan a cotizar mejor)</span></span>
      <div class="wz-fotos">${d.fotos.map((f,i)=>`<span class="wz-foto"><img src="${f}" alt=""><button data-quitaf="${i}" aria-label="Quitar foto">${I('x')}</button></span>`).join('')}
        ${d.fotos.length < 3 ? `<label class="wz-add">${I('img')}<span>Agregar</span><input type="file" id="nf" accept="image/*" multiple hidden></label>` : ''}
        <button type="button" class="wz-add ${d.audio?'ok':''}" id="nrec">${I(d.audio?'check':'mic')}<span>${d.audio?'Audio listo':'Nota de voz'}</span></button></div>
      ${d.audio ? `<div class="wz-audio"><audio controls src="${d.audio}"></audio><button class="link" id="naq">Quitar</button></div>` : ''}`;
    if (paso === 3) cuerpo = `<h2>¿Cuándo y dónde?</h2>
      <span class="lbl">Cuándo</span><div class="chips wrap">${WHEN.map(([k,l])=>`<button class="chip" data-ww="${k}" aria-pressed="${d.when===k}">${k==='hoy'?I('bolt2'):''}${l}</button>`).join('')}</div>
      ${d.when === 'fecha' ? `<div class="field"><label for="nfe">Fecha</label>${campoFecha('nfe', d.date)}</div>` : ''}
      <span class="lbl">¿A qué hora?</span>
      <div class="horas24 simple">
        <div class="horaexacta"><label for="nhx">${I('clock')} Hora</label><input type="time" id="nhx" step="300" value="${esc(d.horaExacta||'')}" aria-label="Hora"></div>
        <button class="chip" data-wh="" aria-pressed="${d.hora==null && !d.horaExacta}">Cualquier hora</button></div>
      <div class="dispo" id="ndispo"></div>
      <span class="lbl">¿Dónde? <span class="note">(tu ubicación exacta)</span></span>
      ${(S.dirs || []).length ? `<div class="chips wrap dir-chips" role="group" aria-label="Tus direcciones">${S.dirs.map(x => `<button class="chip" data-wdir="${x.id}" aria-pressed="${dirActiva(d) === x}">${I(icoDir(x))}${esc(x.etiqueta)}</button>`).join('')}</div>` : ''}
      <div class="ubi ${['gps','pin','busqueda'].includes(d.origen)?'ok':''}" id="nubi">${I('pin')}${ubiTxt(d)}<button class="btn sm line" id="ngps" ${d.origen==='buscando'?'disabled':''}>${I('pin')} ${d.origen==='gps'?'Actualizar':'Usar mi ubicación'}</button></div>
      ${d.errUbi && !['gps','pin'].includes(d.origen) ? `<p class="note">${esc(d.errUbi)}</p>` : ''}
      <form class="mbusca" id="nbus" role="search"><input id="nbq" autocomplete="off" placeholder="¿Es en otro lugar? Busca calle, número o lugar" aria-label="Buscar otra dirección"><button class="btn sm line" aria-label="Buscar">${I('search')}</button></form><div class="mres" id="nbres"></div>
      <div class="wz-mapa" id="nmapa"></div><p class="note" id="nmapan">Toca el mapa o arrastra el pin hasta tu puerta.</p>
      <div class="field"><label for="nad">Dirección o referencia <span class="note">(opcional)</span></label><input id="nad" maxlength="140" autocomplete="street-address" placeholder="Ej.: Jr. Las Flores 245, dpto. 302, puerta verde" value="${esc(d.addr)}">${!dirActiva(d) && d.lat != null && (S.dirs || []).length < 5 ? `<button type="button" class="link" id="nguarda" style="margin-top:6px">${I('plus')} Guardar esta dirección</button>` : ''}</div>
      <span class="lbl">Presupuesto <span class="note">(opcional)</span></span>
      <div class="presu"><span>S/</span><input id="nbu" type="number" min="1" step="1" inputmode="numeric" placeholder="Escribe un monto" value="${esc(d.budgetAmt)}" aria-label="Presupuesto en soles"></div>
      <div class="chips wrap">${[50,100,200,500].map(v=>`<button class="chip" data-wbv="${v}" aria-pressed="${+d.budgetAmt===v}">S/ ${v}</button>`).join('')}<button class="chip" data-wbv="" aria-pressed="${!d.budgetAmt}">A convenir</button></div>
      <div class="wz-res">${I('shield')}<span>Quienes cotizan solo ven tu distrito y a cuántos km estás. Tu ubicación exacta y tu dirección se comparten solo con la persona que elijas.</span></div>`;
    const pie = `<div class="wz-foot">${paso > 1 ? `<button class="btn line" data-paso="${paso-1}">Atrás</button>` : '<span></span>'}
      ${paso < 3 ? `<button class="btn aji" id="wsig" ${paso===1 && !d.sub ? 'disabled' : ''}>Continuar</button>` : `<button class="btn aji" id="nsend">${I('send')} Pedir cotizaciones</button>`}</div>`;
    openModal(`<div class="pad wz">${cab}${cuerpo}${pie}</div>`, d.cat || undefined);
    $$('[data-wc]').forEach(b => b.onclick = () => { d.cat = b.dataset.wc; d.sub = null; dibujar(); });
    $$('[data-ws]').forEach(b => b.onclick = () => { d.sub = b.dataset.ws; paso = 2; dibujar(); });
    { const cc = $('#wzcambia'); if (cc) cc.onclick = () => { d.cat = null; d.sub = null; dibujar(); }; }
    { const q = $('#wzq'); if (q) { const filtra = () => { d.q = q.value; filtroServicio(d.q, (cat, sub) => { d.cat = cat; d.sub = sub; paso = 2; dibujar(); }); }; q.oninput = filtra; if (d.q) filtra(); else if (!d.cat) setTimeout(() => q.focus(), 50); } }
    $$('[data-paso]').forEach(b => b.onclick = () => { guardar(); paso = +b.dataset.paso; dibujar(); });
    $$('[data-ww]').forEach(b => b.onclick = () => { guardar(); d.when = b.dataset.ww; dibujar(); });
    bindCampoFecha('nfe', v => { d.date = v; });
    $$('[data-wh]').forEach(b => b.onclick = () => { d.hora = b.dataset.wh === '' ? null : +b.dataset.wh; d.horaExacta = ''; const hx = $('#nhx'); if (hx) hx.value = ''; d.slot = d.hora == null ? 'Cualquier hora' : horaTxt(d.hora); $$('[data-wh]').forEach(x => x.setAttribute('aria-pressed', x === b)); pintarDispo(d); });
    { const hx = $('#nhx'); if (hx) hx.onchange = () => { const v = hx.value; if (!/^\d{2}:\d{2}$/.test(v)) return; const h = +v.slice(0, 2);
        if (d.when === 'hoy' && (h * 60 + +v.slice(3)) < new Date().getHours() * 60 + new Date().getMinutes()) { hx.value = ''; return toast('Esa hora ya pasó hoy'); }
        d.horaExacta = v; d.hora = h; d.slot = horaTxtMin(v); $$('[data-wh]').forEach(x => x.setAttribute('aria-pressed', x.dataset.wh === '' ? 'false' : String(+x.dataset.wh === h))); pintarDispo(d); }; }
    $$('[data-wbv]').forEach(b => b.onclick = () => { d.budgetAmt = b.dataset.wbv; const i = $('#nbu'); if (i) i.value = d.budgetAmt; $$('[data-wbv]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    { const i = $('#nbu'); if (i) i.oninput = () => { d.budgetAmt = i.value; $$('[data-wbv]').forEach(x => x.setAttribute('aria-pressed', x.dataset.wbv === i.value || (!i.value && x.dataset.wbv === ''))); }; }
    if (paso === 3) { pintarDispo(d); mapaPedido(d);
      $$('[data-wdir]').forEach(b => b.onclick = () => { guardar(); const x = S.dirs.find(y => y.id === b.dataset.wdir); if (x) { usarDir(d, x); d.origen = 'pin'; dibujar(); } });
      { const g = $('#nguarda'); if (g) g.onclick = () => { guardar(); editarDireccion({ dist: d.dist, lat: d.lat, lng: d.lng, ref: d.addr }, async id => { S.dirs = await API.misDirecciones(); const x = S.dirs.find(y => y.id === id); if (x) { usarDir(d, x); d.origen = 'pin'; } dibujar(); }); }; }
      $('#nbus').onsubmit = run(async e => { e.preventDefault(); const q = $('#nbq').value.trim(); if (q.length < 3) return toast('Escribe una dirección o un lugar'); const box = $('#nbres'); box.innerHTML = '<span class="note">Buscando…</span>';
        let L = []; try { L = await buscarDireccion(q + (/lima|callao|per[uú]/i.test(q) ? '' : ', Perú')); } catch (err) { box.innerHTML = `<span class="note">${esc(err.message)}</span>`; return; }
        box.innerHTML = L.length ? L.map((r, i) => `<button type="button" class="mopt" data-mr="${i}">${I('pin')}<span>${esc(r.nombre)}</span></button>`).join('') : '<span class="note">No encontramos esa dirección. Prueba con la calle y el distrito, o mueve el pin.</span>';
        $$('[data-mr]').forEach(b => b.onclick = () => { const r = L[+b.dataset.mr]; guardar(); d.lat = +r.lat.toFixed(6); d.lng = +r.lng.toFixed(6); d.origen = 'busqueda'; const k = distritoCercano(d.lat, d.lng); if (k) d.dist = k;
          if (!d.addr) d.addr = r.nombre.split(',').slice(0, 2).join(',').trim(); box.innerHTML = ''; $('#nbq').value = ''; const sel = $('#ndi'); if (sel && k) sel.value = k; const ad = $('#nad'); if (ad) ad.value = d.addr;
          const u = $('#nubi'); if (u) { u.classList.add('ok'); const t = u.querySelector('.ubi-tx'); if (t) t.outerHTML = ubiTxt(d); } mapaPedido(d); pintarDispo(d); toast('Ubicación cambiada. Ajusta el pin si hace falta.'); }); }); }
    $$('[data-quitaf]').forEach(b => b.onclick = () => { guardar(); d.fotos.splice(+b.dataset.quitaf, 1); dibujar(); });
    const nf = $('#nf'); if (nf) nf.onchange = run(async e => { guardar(); for (const f of [...e.target.files].slice(0, 3 - d.fotos.length)) if (/^image\//.test(f.type)) d.fotos.push(await achicarFoto(f, 1024, .75)); dibujar(); });
    { const rb = $('#nrec'); if (rb) rb.onclick = () => grabarNota(a => { guardar(); d.audio = a; dibujar(); }); const aq = $('#naq'); if (aq) aq.onclick = () => { guardar(); d.audio = null; dibujar(); }; }
    const sg = $('#wsig'); if (sg) sg.onclick = () => { guardar(); if (paso === 2 && protegerTexto(d.desc).texto.trim().length < 10) return toast('Describe un poco más lo que necesitas'); paso++; dibujar(); };
    const ng = $('#ngps'); if (ng) ng.onclick = () => ubicar(true);
    { const di = $('#ndi'); if (di) di.onchange = () => { guardar(); const ut = $('#nubi .ubi-tx'); if (ut) ut.outerHTML = ubiTxt(d); pintarDispo(d); mapaPedido(d); }; }
    const ns = $('#nsend'); if (ns) ns.onclick = run(async () => {
      guardar(); if (d.when === 'fecha' && !d.date) return toast('Elige la fecha');
      const amt = Math.round(+d.budgetAmt || 0); if (d.budgetAmt && !(amt > 0)) return toast('Escribe un presupuesto válido o elige "A convenir"');
      const cuando = d.when === 'fecha' ? fechaLarga(d.date) : d.when === 'manana' ? 'Mañana, ' + fechaLarga(diaISO(1)) : WHEN.find(w => w[0] === d.when)[1];
      const fechaN = d.when === 'hoy' ? diaISO(0) : d.when === 'manana' ? diaISO(1) : d.date || null;
      const id = await API.createNeed({ cat: d.cat, sub: d.sub, desc: protegerTexto(d.desc.trim()).texto, budget: amt ? 'S/ ' + amt : 'A convenir', budgetAmt: amt || null, when: cuando, date: fechaN, slot: d.slot, hora: d.hora, horaExacta: d.horaExacta || null,
        urgent: d.when === 'hoy', whenKey: d.when, dist: (distGuardado(d.dist), d.dist), lat: d.lat, lng: d.lng, addr: protegerDireccion(d.addr) || null, photos: d.fotos, photo: d.fotos[0] || null, audio: d.audio });
      close(); trasPublicar(d); toast('¡Listo! Te avisamos cuando lleguen las cotizaciones.', 'exito'); S.solAbierta = id; (S.cotSeg = 'pedi', go('cotizaciones'));
    });
  };
  const guardar = () => { const t = $('#nd'); if (t) d.desc = t.value; const di = $('#ndi'); if (di && di.value !== d.dist) { d.dist = di.value; d.origen = 'manual'; d.lat = d.lng = null; } const fe = $('#nfe'); if (fe) d.date = fe.dataset.iso || '';
    const ad = $('#nad'); if (ad) d.addr = ad.value; const bu = $('#nbu'); if (bu) d.budgetAmt = bu.value; };
  // Ubicación automática: se pide al abrir y llena el distrito más cercano
  const ubicar = (forzar) => { if (!navigator.geolocation || ((d.origen === 'manual' || dirActiva(d)) && !forzar)) return; const antes = d.origen; d.origen = 'buscando'; if (paso === 3) { guardar(); d.origen = 'buscando'; dibujar(); }
    navigator.geolocation.getCurrentPosition(p => { const k = distritoCercano(p.coords.latitude, p.coords.longitude);
      S.loc = [p.coords.latitude, p.coords.longitude]; S.locReal = true;
      if (k) { d.dist = k; d.lat = p.coords.latitude; d.lng = p.coords.longitude; d.origen = 'gps'; S.locDist = k; distGuardado(k); } else d.origen = antes === 'buscando' ? 'perfil' : antes;
      if ($('.wz') && paso === 3) dibujar(); },
      e => { d.origen = antes === 'buscando' ? 'perfil' : antes;
        d.errUbi = e && e.code === 1 ? 'Tienes bloqueada la ubicación para SaveDay. Toca el candado junto a la dirección del navegador y permite "Ubicación".'
          : e && e.code === 2 ? 'Tu equipo no tiene la ubicación activada. Actívala en la configuración del celular o de Windows.' : 'La ubicación tardó demasiado. Intenta de nuevo o elige tu distrito.';
        if (forzar) toast(d.errUbi); if ($('.wz') && paso === 3) dibujar(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }); };
  dibujar(); if (d.origen !== 'gps') ubicar();
}
// Distrito más cercano a unas coordenadas (Lima, Callao y ciudades de regiones), hasta 40 km
function distritoCercano(lat, lng){ let mejor = null, min = 40; for (const [k, g] of Object.entries({ ...LIMA_D, ...CALLAO_D, ...REGION_D })) { const km = kmEntre([lat, lng], g); if (km < min) { min = km; mejor = k; } } return mejor; }
// ---------- v13: hora exacta, ubicación exacta, disponibilidad y negociación ----------
function horaTxt(h){ if (h == null) return 'Cualquier hora'; return h === 0 ? '12 am' : h < 12 ? h + ' am' : h === 12 ? '12 m' : (h - 12) + ' pm'; }
function hnumG(t, ref){ const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|m\b)?/i.exec(t || ''); if (!m) return null; let h = +m[1] + (m[2] ? +m[2] / 60 : 0); const ap = (m[3] || ref || '').toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h; }
function rangoFranja(f){ const [a, b] = String(f).split('–'); const fin = hnumG(b); const apB = (/(am|pm)/i.exec(b) || [])[1]; let ini = hnumG(a, /(am|pm)/i.test(a) ? null : apB); if (ini > fin) ini -= 12; return [ini, fin]; }
// ¿Esta persona atiende a esa hora (y ese día)? Usa el horario de su anuncio
function puedeA(s, h, iso){
  if (h == null) return true; const p = String(s.hours || '').split(/[–-]/); const a = hnumG(p[0]), b = hnumG(p[1]);
  const enHora = a == null || b == null || b <= a ? true : h >= a && h + 1 <= b + 0.01;
  const dia = !iso || !Array.isArray(s.days) || !s.days.length || s.days.includes(new Date(iso + 'T12:00').getDay());
  return enHora && dia; }
function ubiTxt(d){ const dv = dirActiva(d); const t = dv ? `Tu dirección guardada: ${esc(dv.etiqueta)}` : d.origen === 'gps' ? 'Ubicación exacta con tu GPS' : d.origen === 'pin' ? 'Marcaste el punto en el mapa' : d.origen === 'busqueda' ? 'Dirección buscada · ajusta el pin si hace falta' : d.origen === 'buscando' ? 'Buscando tu ubicación…' : d.origen === 'guardado' ? 'Tu último distrito · marca tu punto en el mapa' : d.origen === 'manual' ? 'Elegido por ti · marca tu punto en el mapa' : 'Usa tu ubicación o marca el punto en el mapa';
  return `<div class="ubi-tx"><b>${esc(d.dist)}</b><span>${t}</span></div>`; }
async function pintarDispo(d){
  const box = $('#ndispo'); if (!box || !d.cat) return;
  if (!S.services.length) { try { S.services = await API.listServices(); } catch (e) { return; } }
  const yo = S.user && S.user.id; const punto = d.lat != null ? [d.lat, d.lng] : GEO[d.dist];
  const iso = d.when === 'hoy' ? diaISO(0) : d.when === 'manana' ? diaISO(1) : d.when === 'fecha' ? d.date || null : null;
  let L = S.services.filter(s => s.active !== false && s.cat === d.cat && s.providerId !== yo && (s.dist === 'Online' || !punto || !geoOf(s) || kmEntre(punto, geoOf(s)) <= 15));
  const mismos = L.filter(s => subsDe(s).includes(d.sub)); if (mismos.length) L = mismos;
  const pueden = L.filter(s => puedeA(s, d.hora, iso)), conect = pueden.filter(s => s.online);
  box.innerHTML = L.length ? `${I('bolt2')}<div><b>${L.length} ${L.length===1?'persona':'personas'} de ${esc((d.sub||'').toLowerCase())} cerca${d.hora != null ? ` · <span class="ok-t">${pueden.length} pueden a las ${horaTxt(d.hora)}</span>` : ''} · ${conect.length} en línea ahora</b>
    <span>Avisamos primero a quienes pueden a esa hora y están conectados: así te cotizan más rápido.</span></div>`
    : `${I('bolt2')}<div><b>Aún no hay personas de ${esc((d.sub||'').toLowerCase())} muy cerca.</b><span>Igual avisamos a quienes atienden tu zona.</span></div>`;
}
let mapaWz = null;
async function mapaPedido(d){
  const box = $('#nmapa'); if (!box) return;
  const centro = d.lat != null ? [d.lat, d.lng] : GEO[d.dist] || miLugar();
  try {
    const L = await cargarLeaflet(); if (!$('#nmapa')) return;
    if (mapaWz && mapaWz._container !== box) { try { mapaWz.remove(); } catch (e) {} mapaWz = null; }
    const dark = document.documentElement.dataset.theme === 'dark'; const KEY = (window.SAVEDAY_CONFIG || {}).MAPTILER_KEY;
    if (!mapaWz) {
      mapaWz = L.map(box, { zoomControl: true, attributionControl: true }); box.classList.toggle('osm-dark', !KEY && dark);
      if (KEY) L.tileLayer(`https://api.maptiler.com/maps/${dark ? 'streets-v2-dark' : 'streets-v2'}/256/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(KEY)}`, { maxZoom: 19, attribution: '&copy; MapTiler &copy; OpenStreetMap' }).addTo(mapaWz);
      else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' }).addTo(mapaWz);
      const icono = L.divIcon({ className: 'pinwz', html: `<span>${I('pin')}</span>`, iconSize: [36, 44], iconAnchor: [18, 42] });
      mapaWz._pin = L.marker(centro, { draggable: true, icon: icono, keyboard: true, title: 'Tu ubicación' }).addTo(mapaWz);
      const mover = ll => { d.lat = +ll.lat.toFixed(6); d.lng = +ll.lng.toFixed(6); d.origen = 'pin'; const k = distritoCercano(d.lat, d.lng); if (k) { d.dist = k; const sel = $('#ndi'); if (sel) sel.value = k; }
        const u = $('#nubi'); if (u) { u.classList.add('ok'); const t = u.querySelector('.ubi-tx'); if (t) t.outerHTML = ubiTxt(d); } pintarDispo(d); };
      mapaWz._pin.on('dragend', e => mover(e.target.getLatLng()));
      mapaWz.on('click', e => { mapaWz._pin.setLatLng(e.latlng); mover(e.latlng); });
    }
    mapaWz.setView(centro, d.lat != null ? 17 : 14); mapaWz._pin.setLatLng(centro); setTimeout(() => mapaWz && mapaWz.invalidateSize(), 60);
  } catch (e) { box.remove(); const n = $('#nmapan'); if (n) n.remove(); }
}
// En direcciones se permiten números de calle e interior; solo se ocultan celulares y frases de contacto
function protegerDireccion(t){ t = String(t || '').trim(); if (!t) return ''; if (/(cel|whats|wsp|wasap|tel[eé]f|fono|ll[aá]m|insta|@|http|www)/i.test(t)) return protegerTexto(t).texto;
  return t.replace(/9([^0-9a-z]{0,2}[0-9]){8}/gi, '[dato de contacto oculto]'); }
function linkMapa(lat, lng){ return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`; }
// Proponer otro precio (cliente) o cambiar el precio de la cotización (proveedor)
function propuestaPrecio({ chatId, actual, soyProv, urgente, despues }){
  const tope = Math.round((UCF().REBAJA_MAX || .15) * 100), min = Math.ceil(actual * (1 - tope / 100));
  openModal(`<div class="pad"><h2>${soyProv ? 'Cambiar el precio' : 'Proponer otro precio'}</h2>
    <p class="note">${soyProv ? 'El cliente verá tu nuevo precio en el chat y en su comparador. La cotización anterior queda reemplazada.' : `La cotización actual es de <b>${soles(actual)}</b>. Propón un monto: la otra persona puede aceptarlo o darte otro precio.${urgente ? ` En una urgencia puedes bajar hasta ${tope} % (${soles(min)}).` : ''}`}</p>
    <div class="presu big"><span>S/</span><input id="npr" type="number" min="1" step="0.5" inputmode="decimal" value="${soyProv ? '' : Math.round(actual * 0.9)}" aria-label="Nuevo precio"></div>
    ${!soyProv ? `<div class="chips">${[0.85, 0.9, 0.95].map(k => k === .85 ? Math.ceil(actual * k) : Math.round(actual * k)).map(v => `<button class="chip" data-pk="${v}">${soles(v)}</button>`).join('')}</div>` : ''}
    <div class="field"><label for="nno">${soyProv ? 'Qué incluye (opcional)' : 'Mensaje (opcional)'}</label><input id="nno" maxlength="160" placeholder="${soyProv ? 'Ej.: Sin materiales, solo mano de obra' : 'Ej.: Yo pongo los materiales'}"></div>
    <div class="wz-foot"><button class="btn line" id="nprx">Cancelar</button><button class="btn aji" id="nprok">${I('send')} ${soyProv ? 'Enviar nuevo precio' : 'Enviar propuesta'}</button></div></div>`);
  $$('[data-pk]').forEach(b => b.onclick = () => { $('#npr').value = b.dataset.pk; });
  $('#nprx').onclick = () => { close(); despues && despues(false); };
  $('#nprok').onclick = run(async () => { const a = Math.round(+$('#npr').value * 2) / 2; if (!(a > 0)) return toast('Escribe un monto');
    if (urgente && !soyProv && a < min) return toast(`En una urgencia, lo mínimo que puedes proponer es ${soles(min)}`);
    const nota = protegerTexto($('#nno').value.trim()).texto;
    if (soyProv) { if ((S.wallet || {}).saldo != null && S.wallet.saldo < comision(a)) return faltaSaldo(`Para cotizar ${soles(a)} necesitas al menos ${soles(comision(a))} de saldo.`);
      await API.sendQuote(chatId, { amount: a, detail: nota || 'Precio actualizado' }); toast('Nuevo precio enviado'); }
    else { await API.sendCounter(chatId, { amount: a, note: nota }); toast('Propuesta enviada. Te avisamos cuando responda.'); }
    close(); despues && despues(true); });
}
function distGuardado(v){ try { if (v) localStorage.setItem('saveday.dist', v); return localStorage.getItem('saveday.dist'); } catch (e) { return v || null; } }
function ejemploNecesidad(sub){
  const E = { 'Gasfitería':'Ej.: El caño de la cocina gotea desde ayer y no cierra bien.', 'Manicure y pedicure':'Ej.: Manicure y pedicure semipermanente para el sábado en la mañana.',
    'Electricista':'Ej.: Salta la llave cuando prendo la terma. Departamento de 2 cuartos.', 'Limpieza del hogar':'Ej.: Limpieza de departamento de 2 cuartos, 4 horas, tengo productos.',
    'Cuidado de niños':'Ej.: Necesito quien cuide a mi hijo de 5 años de 2 a 7 pm, lunes a viernes.', 'Jardinería':'Ej.: Cortar el césped y podar dos arbustos de un jardín de 30 m².', 'Ayudantes de mudanza':'Ej.: Mudanza de un depa de 1 cuarto, del 3.er piso sin ascensor.' };
  return E[sub] || 'Ej.: Qué necesitas, medidas o cantidades, y cualquier detalle que ayude a cotizar.';
}

// ---------- Caja de "Pedir cotizaciones" en Inicio ----------
const primerNombre = s => String(s.name || '').replace(/^(Ps\.|Lic\.|Don)\s/, '').split(' ')[0];
// Caja de Inicio: dos botones, Es urgente y Cotizar. El detalle (texto, voz, fotos) se pide en la pantalla siguiente
const FOTOS_VIDA = ['p-fuga', 'p-luz', 'p-mudanza', 'p-limpieza', 'p-comida', 'p-costura'];
const fotosVida = () => `<div aria-hidden="true">${FOTOS_VIDA.map((f, i) => `<img src="img/${f}.jpg" alt="" ${i ? 'loading="lazy"' : 'class="on" fetchpriority="high"'}>`).join('')}</div><button type="button" class="vida-p">Pausar</button>`;
let vidaT;
// Cambia la foto sola, da 3 vueltas y se detiene; se puede pausar y respeta "reducir movimiento"
function vidaFotos(caja, pb, alCambiar){
  clearTimeout(vidaT); if (!caja) return; const F = [...caja.querySelectorAll('img')]; pb ||= caja.querySelector('.vida-p');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { pb.hidden = true; return; }
  let k = 0, pasos = 0, pausa = false;
  const sigue = () => { if (!caja.isConnected || pausa) return; if (document.hidden) { vidaT = setTimeout(sigue, 2000); return; }
    k = (k + 1) % F.length; F.forEach((f, i) => { if (i === k || i === (k + 1) % F.length) f.loading = 'eager'; f.classList.toggle('on', i === k); }); if (alCambiar) alCambiar(k);
    if (!alCambiar && ++pasos >= F.length * 3) { pb.hidden = true; return; } vidaT = setTimeout(sigue, 3600); };
  F[1].loading = 'eager'; vidaT = setTimeout(sigue, 3000);
  pb.onclick = () => { pausa = !pausa; if (alCambiar) { pb.setAttribute('aria-label', pausa ? 'Seguir' : 'Pausar'); pb.classList.toggle('sigue', pausa); } else pb.textContent = pausa ? 'Seguir' : 'Pausar'; clearTimeout(vidaT); if (!pausa) sigue(); };
}
// Inicio vivo: cada necesidad se conecta con alguien que puede resolverla. Mismo orden que FOTOS_VIDA
const PARES = [['Se rompió el caño', 'Gasfitería'], ['Se fue la luz', 'Electricista'], ['Me mudo el sábado', 'Ayudantes de mudanza'], ['Mi casa está patas arriba', 'Limpieza del hogar'], ['Vienen doce a almorzar', 'Cocina a domicilio'], ['El pantalón me queda largo', 'Arreglos de ropa']];
function parDe(k){
  const [frase, sub] = PARES[k], yo = miLugar(), d = s => { const g = geoOf(s); return g ? kmEntre(yo, g) : 9999; };
  const s = S.services.filter(x => x.active && subsDe(x).includes(sub)).sort((a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || d(a) - d(b))[0];
  return `<span class="par-n">${frase}</span>${s ? `<button class="par-o" data-open="${s.id}"><span class="avr">${avatar(s)}</span><span><b>${esc(primerNombre(s))} puede ayudarte</b><small>${esc(sub)}, ${distTxt(s)}</small></span></button>` : `<span class="par-o"><b>${esc(sub)}</b></span>`}`;
}
// Los íconos de los rubros se mueven de a uno, dos vueltas
let gestoT;
function gestosRubros(){
  clearTimeout(gestoT); const R = [...$$('.rub')]; if (!R.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const orden = R.map((_, i) => (i * 5) % R.length); let n = 0;
  const paso = () => { if (!R[0].isConnected || n >= orden.length * 2) return; if (!document.hidden) { const b = R[orden[n++ % orden.length]]; b.classList.add('gesto'); setTimeout(() => b.classList.remove('gesto'), 1000); } gestoT = setTimeout(paso, 1300); };
  gestoT = setTimeout(paso, 1200);
}
function cajaPedir(){
  return `<div class="caja-tx"><h1>Conectamos<br>necesidades con<br>oportunidades</h1>
    <div class="par"><div class="par-in" id="par">${parDe(0)}</div><button type="button" class="par-p" id="parp" aria-label="Pausar"></button></div>
    <div class="modo">${UCF().TIPOS.length ? `<button id="cajaurg" class="urg">${I('bolt')} Es urgente</button>` : ''}<button id="cajacot">Cotizar</button></div></div>
    <div class="caja-foto">${fotosVida()}</div>`;
}
function bindCaja(){
  const c = $('#caja'); if (!c) return; document.body.classList.add('vivo'); gestosRubros(); {
    vidaFotos(c.querySelector('.caja-foto'), $('#parp'), k => { const p = $('#par'); if (!p) return; p.innerHTML = parDe(k); p.classList.remove('entra'); void p.offsetWidth; p.classList.add('entra'); bindCards(p); }); $('#par').classList.add('entra'); }
  { const u = $('#cajaurg'); if (u) u.onclick = () => go('urgente'); }
  $('#cajacot').onclick = () => publicarNecesidad();
}
async function pintarCajaPedir(){
  if (!S.user) return;
  const un = S.unread || await contarNoLeidos() || {}; const pon = (t, d, b, f) => { const box = $('#pidebox'); if (!box) return; box.innerHTML = `<div class="aviso"><span><b>${t}</b><small>${d}</small></span><button class="btn sm aji">${b}</button></div>`; box.querySelector('button').onclick = f; };
  if (un.cotMePiden) return pon(un.cotMePiden === 1 ? '1 cliente espera tu precio' : `${un.cotMePiden} clientes esperan tu precio`, 'Se comparan las primeras 5 cotizaciones.', 'Cotizar', () => { S.cotSeg = 'mepiden'; S.mpSub = 'nuevas'; go('cotizaciones'); });
  let abiertas = []; try { abiertas = (await API.myNeeds()).filter(n => n.status === 'abierta'); } catch (e) {}
  if (!abiertas.length) return; const n = abiertas.find(x => x.quotes) || abiertas[0];
  pon(`Tu pedido de ${esc(n.sub.toLowerCase())}`, `${n.quotes ? `${n.quotes} ${n.quotes === 1 ? 'cotización' : 'cotizaciones'} para comparar` : 'Esperando cotizaciones'}${abiertas.length > 1 ? `. Tienes ${abiertas.length} pedidos abiertos` : ''}`, n.quotes ? 'Comparar' : 'Ver', () => { S.solAbierta = n.id; S.cotSeg = 'pedi'; go('cotizaciones'); });
}

// ---------- Mis solicitudes: comparar cotizaciones y elegir ----------
let solPoll;
async function drawPedi(){
  if (!S.user) { $('#app').innerHTML = `<div class="page"><h1>Mis solicitudes</h1><div class="empty">Inicia sesión para pedir cotizaciones.<br><br><button class="btn" id="li">Ingresar</button></div></div>`; $('#li').onclick = () => go('cuenta'); return; }
  if (!S.services.length) S.services = await API.listServices();
  const pintar = async () => {
    if (S.view !== 'cotizaciones' || S.cotSeg !== 'pedi') return clearInterval(solPoll);
    const needs = await API.myNeeds(); const sel = needs.find(n => n.id === S.solAbierta) || needs.find(n => n.status === 'abierta') || needs[0];
    const svc0 = id => S.services.find(x => x.id === id) || {};
    const qs = (sel ? await API.needQuotes(sel.id) : []).map(q => { const s = svc0(q.serviceId); return { ...q, puede: sel.hora == null ? null : puedeA(s, sel.hora, sel.date), online: !!s.online }; });
    // Alguien que publicó después de abrir la app: se vuelve a cargar la lista para tener su nombre
    if (qs.some(q => !svc0(q.serviceId).id) && Date.now() - (S.svcTs || 0) > 15e3) { S.svcTs = Date.now(); S.services = await API.listServices(); }
    const cita = sel && sel.chosenChat ? (await API.myBookings().catch(() => [])).find(b => b.chatId === sel.chosenChat && !['cancelada', 'rechazada'].includes(b.status)) : null;
    if (sel && sel.status !== 'abierta' && sel.chosenChat) qs.splice(0, qs.length, ...qs.filter(q => q.chatId === sel.chosenChat));
    const orden = S.qOrden || 'rec'; const kmA = q => { const a = sel.lat != null ? [sel.lat, sel.lng] : GEO[sel.dist], b = geoOf(svc0(q.serviceId)); return a && b ? kmEntre(a, b) : 9999; };
    qs.sort((a, b) => orden === 'precio' ? a.amount - b.amount : orden === 'nota' ? ((svc0(b.serviceId).rating || 0) - (svc0(a.serviceId).rating || 0)) || (a.amount - b.amount) : orden === 'cerca' ? kmA(a) - kmA(b) : ((b.puede === true) - (a.puede === true)) || (b.online - a.online) || (a.amount - b.amount));
    const svc = id => S.services.find(x => x.id === id) || {};
    const min = qs.length ? Math.min(...qs.map(q => q.amount)) : 0;
    API.markQuotesSeen && API.markQuotesSeen();
    const elegidaQ = sel && sel.chosenChat, ab = qs.some(q => q.chatId === S.qAb) ? S.qAb : elegidaQ && qs.some(q => q.chatId === elegidaQ) ? elegidaQ : (qs[0] || {}).chatId;
    const titulo = !sel ? 'Tus pedidos' : elegidaQ ? 'Ya elegiste' : sel.status !== 'abierta' ? 'Pedido cerrado' : qs.length ? `Tienes ${NUM[qs.length] || qs.length} ${qs.length === 1 ? 'cotización' : 'cotizaciones'}` : 'Esperando cotizaciones';
    const frase = sel ? [sel.desc || sel.sub, [sel.when, sel.slot && sel.slot !== 'Cualquier hora' ? sel.slot : '', sel.dist].filter(Boolean).join(', ')] : null;
    const lista = needs.filter(n => (S.solTab || 'abiertas') === 'abiertas' ? n.status === 'abierta' : n.status !== 'abierta');
    $('#app').innerHTML = `<div class="page">${cabCot(titulo, frase ? `<p class="b-frase">${esc(frase[0].length > 110 ? frase[0].slice(0, 107) + '…' : frase[0])}<br>${esc(frase[1])}</p>` : '')}
      ${needs.length > 1 ? `<details class="cambia" ${S.solVer ? 'open' : ''}><summary>Ver mis ${needs.length} pedidos</summary>
        <div class="tabs-line" role="tablist">${[['abiertas', 'Abiertos', needs.filter(n => n.status === 'abierta').length], ['cerradas', 'Cerrados', needs.filter(n => n.status !== 'abierta').length]].map(([k, t, n]) => `<button role="tab" data-soltab="${k}" aria-selected="${(S.solTab || 'abiertas') === k}">${t} <span>${n}</span></button>`).join('')}</div>
        <div class="porserv">${lista.map(n => `<button class="ps ${sel && n.id === sel.id ? 'on' : ''}" data-sol="${n.id}"><b>${esc(n.sub)}</b><small>${n.status === 'abierta' ? (n.quotes ? `${n.quotes} ${n.quotes === 1 ? 'cotización' : 'cotizaciones'}` : 'Esperando') : n.chosenChat ? 'Elegida' : 'Cerrada'}</small></button>`).join('') || '<p class="note">Nada por aquí.</p>'}</div></details>` : ''}
      ${sel ? `${qs.length > 1 ? `<div class="tabs-line sub" role="group" aria-label="Ordenar cotizaciones">${[['rec', 'Sugeridas'], ['precio', 'Precio'], ['nota', 'Calificación'], ['cerca', 'Más cerca']].map(([k, n]) => `<button data-qord="${k}" aria-pressed="${orden === k}">${n}</button>`).join('')}</div>` : ''}
      ${qs.length ? `<div class="gente uno cotis">${qs.map(q => { const s = svc(q.serviceId); const elegida = elegidaQ === q.chatId, on = q.chatId === ab;
        const d = [s.n ? `${s.rating.toFixed(1)} de 5` : 'Nuevo', s.dist ? kmDesde(sel.dist, s) : ''].filter(Boolean).join(', ');
        return `<article class="fila coti2 ${on ? 'on' : ''} ${elegida ? 'elegida' : ''}"><button data-qab="${q.chatId}" aria-expanded="${on}"><span class="avr">${avatar(s)}${q.online ? '<i title="En línea"></i>' : ''}</span>
            <span class="t"><b>${esc(s.name||'')}${s.verified?I('verified'):''}</b><span>${d}</span>${elegida ? '<small class="ok">Elegida</small>' : q.amount===min && qs.length>1 ? '<small class="ok">La de menor precio</small>' : ''}</span>
            <span class="p g"><b>${q.prev ? `<s>${soles(q.prev)}</s> ` : ''}${soles(q.amount)}</b></span></button>
          ${on ? `<div class="q-det"><p>${esc(q.detail||'')}</p>
            ${q.puede === true ? `<p class="note">Puede a las ${esc(horaTxt(sel.hora))}.</p>` : q.puede === false ? `<p class="note">Su horario no incluye las ${esc(horaTxt(sel.hora))}. Confírmalo antes de elegir.</p>` : ''}
            ${q.counter && q.counter.status === 'pendiente' ? `<p class="note">Propusiste <b>${soles(q.counter.amount)}</b>. Esperando su respuesta.</p>` : q.counter && q.counter.status === 'rechazada' ? `<p class="note">No aceptó ${soles(q.counter.amount)}. Puedes proponer otro precio.</p>` : ''}
            ${sel.status === 'abierta' ? `<button class="btn aji" data-elegir="${q.chatId}" data-eta="${q.eta || ''}" data-msg="${q.msgId}" data-amt="${q.amount}" data-svc="${s.id||''}">Elegir a ${esc(primerNombre(s))}</button>` : elegida && cita ? `<button class="btn aji" data-vercita>Ver mi cita</button>` : elegida ? `<button class="btn aji" data-reserva="${q.chatId}" data-eta="${q.eta || ''}" data-amt="${q.amount}" data-svc="${s.id||''}">Reservar</button>` : ''}
            <div class="dos"><button class="btn line" data-qchat="${q.chatId}">Preguntar</button>${sel.status === 'abierta' && !(q.counter && q.counter.status === 'pendiente') ? `<button class="btn line" data-negociar="${q.chatId}" data-amt="${q.amount}">Proponer monto</button>` : ''}</div>
            <button class="link" data-open="${s.id||''}">Ver el perfil de ${esc(primerNombre(s))}</button></div>` : ''}</article>`; }).join('')}</div>`
        : sel.status === 'abierta' ? `<div class="empty esperando"><b>Avisamos a personas verificadas de ${esc(sel.sub.toLowerCase())} cerca de ${esc(sel.dist)}.</b><br>Te avisaremos con la campana cuando llegue la primera.</div>` : '<div class="empty">Este pedido no recibió cotizaciones.</div>'}
      <details class="cambia" ${S.solDet ? 'open' : ''} data-det><summary>Detalle del pedido</summary>
          ${sel.foto ? `<img class="solimg" src="${esc(sel.foto)}" alt="Foto del pedido">` : ''}<p>${esc(sel.desc||'')}</p>${notaVoz(sel.audioUrl)}
          <p class="note">${esc(sel.sub)}. ${esc(sel.dist)}${sel.addr ? ', ' + esc(sel.addr) : ''}. Presupuesto: ${esc(sel.budget||'a convenir')}</p>
          ${sel.status === 'abierta' ? `<button class="btn sm line" id="cerrarsol">Cancelar pedido</button>` : ''}</details>
      <button class="btn line ancho" id="nuevasol">Pedir otra cosa</button>`
      : `<div class="empty">Aún no has pedido cotizaciones.<br>Cuenta qué necesitas y te cotizan personas verificadas.<br><br><button class="btn aji" id="nuevasol2">Pedir cotizaciones</button></div>`}
      ${!S.soyProv ? `<div class="aviso" style="margin-top:28px"><span><b>¿Tú ofreces un servicio?</b><small>Publica tu anuncio y recibe aquí los pedidos.</small></span><button class="btn sm line" id="serprov">Publicar</button></div>` : ''}
    </div>`;
    $$('[data-qab]').forEach(b => b.onclick = () => { S.qAb = b.dataset.qab; pintar(); });
    $$('details.cambia').forEach(d => d.ontoggle = () => { if ('det' in d.dataset) S.solDet = d.open; else S.solVer = d.open; });
    bindCabCot(); { const sp = $('#serprov'); if (sp) sp.onclick = () => go('cuenta'); }
    const nv = () => publicarNecesidad(); { const b = $('#nuevasol'); if (b) b.onclick = nv; } { const b = $('#nuevasol2'); if (b) b.onclick = nv; }
    $$('[data-sol]').forEach(b => b.onclick = () => { S.solAbierta = b.dataset.sol; S.qAb = null; S.solVer = false; pintar(); });
    $$('[data-soltab]').forEach(b => b.onclick = () => { S.solTab = b.dataset.soltab; const n = needs.find(x => (S.solTab === 'abiertas') === (x.status === 'abierta')); if (n) S.solAbierta = n.id; pintar(); });
    $$('[data-qchat]').forEach(b => b.onclick = () => abrirChat(b.dataset.qchat));
    $$('[data-qord]').forEach(b => b.onclick = () => { S.qOrden = b.dataset.qord; S.qAb = null; pintar(); });
    $$('[data-negociar]').forEach(b => b.onclick = () => propuestaPrecio({ chatId: b.dataset.negociar, actual: +b.dataset.amt, soyProv: false, urgente: esUrgente(sel), despues: () => pintar() }));
    $$('[data-elegir]').forEach(b => b.onclick = run(async () => {
      const s = svc(b.dataset.svc);
      if (!await confirmar(`¿Elegir a ${(s.name||'esta persona').split(' ')[0]} por ${soles(+b.dataset.amt)}? Avisaremos a los demás que ya elegiste.`, 'Elegir')) return;
      await API.chooseQuote(sel.id, b.dataset.elegir, b.dataset.msg); toast('¡Elegido! Ahora elige la fecha.', 'exito');
      if (s.id) reservar(s, { monto: +b.dataset.amt, chatId: b.dataset.elegir, cuando: sel.whenKey, fecha: sel.date, hora: sel.slot, dist: sel.dist, urgente: esUrgente(sel), desc: sel.desc, eta: b.dataset.eta ? +b.dataset.eta : null }); else pintar(); }));
    $$('[data-vercita]').forEach(b => b.onclick = () => { S.cotSeg = 'citas'; clearInterval(solPoll); render(); });
    $$('[data-reserva]').forEach(b => b.onclick = () => { const s = svc(b.dataset.svc); if (s.id) reservar(s, { monto: +b.dataset.amt, chatId: b.dataset.reserva, cuando: sel.whenKey, fecha: sel.date, hora: sel.slot, dist: sel.dist, urgente: esUrgente(sel), desc: sel.desc, eta: b.dataset.eta ? +b.dataset.eta : null }); });
    { const c = $('#cerrarsol'); if (c) c.onclick = run(async () => { if (!await confirmar('¿Cerrar esta solicitud? Ya no recibirás cotizaciones.', 'Cerrar solicitud')) return; await API.closeNeed(sel.id); pintar(); }); }
    bindCards();
  };
  await pintar(); clearInterval(solPoll); solPoll = setInterval(() => { if ($('#modal').innerHTML) return; pintar(); }, 3000);
};
let provPoll;
async function drawMePiden(){
  const pintar = async () => {
    if (S.view !== 'cotizaciones' || !['mepiden','enviadas'].includes(S.cotSeg)) return clearInterval(provPoll);
    const all = await API.providerNeeds(); const sub = S.mpSub || 'nuevas';
    const nuevas = all.filter(n => n.status === 'abierta' && !n.myQuote), enviadas = all.filter(n => n.myQuote);
    const lista = sub === 'nuevas' ? nuevas : enviadas;
    const estQ = { pendiente: ['', 'Esperando respuesta'], aceptada: ['ok', 'Elegida'], elegida: ['ok', '¡Te eligieron!'], 'no elegida': ['bad', 'Eligieron otra'] };
    $('#app').innerHTML = `<div class="page">${cabCot()}
      <h2 class="p-tit">${sub === 'nuevas' ? (nuevas.length === 1 ? '1 persona espera tu precio' : nuevas.length ? `${nuevas.length} personas esperan tu precio` : 'Sin pedidos por ahora') : 'Tus cotizaciones enviadas'}</h2>
      ${lista.length ? `<div class="needlist">${lista.map(n => { const cupo = Math.max(0, n.maxQuotes - n.quotesCount); const q = n.myQuote; const nom = (n.clientInfo.name||'Cliente').split(' ');
        const mio = S.services.find(x => S.user && x.providerId === S.user.id && x.cat === n.cat); const pu = n.hora != null && mio ? puedeA(mio, n.hora, n.date) : null;
        return `<article class="needcard ${n.urgent ? 'urg' : ''}"><div class="n-cab"><div class="n-tx"><b>${esc(n.desc)}</b>
            <span>${esc(n.dist)}${n.km!=null?(n.km < 1 ? ', en tu zona' : `, a ${n.km} km`):''}. ${esc(n.when)}${n.horaExacta ? ', ' + esc(horaTxtMin(n.horaExacta)) : n.slot&&n.slot!=='Cualquier hora'&&n.slot!=='Ahora'?', '+esc(n.slot):''}</span>
            <strong>${n.urgent ? 'Urgente. ' : ''}${esc(n.budget && !/convenir/i.test(n.budget) ? n.budget : 'A convenir')}</strong>
            <small>${esc(nom[0])}${nom[1] ? ' ' + esc(nom[1][0]) + '.' : ''}, ${esc(n.sub.toLowerCase())}, hace ${esc(n.when2)}${!q && n.status === 'abierta' ? `. ${cupo ? `Va${n.quotesCount === 1 ? '' : 'n'} ${n.quotesCount} de ${n.maxQuotes} cotizaciones` : 'Ya tiene sus ' + n.maxQuotes + ' cotizaciones'}` : ''}</small></div>
          ${!q && n.status === 'abierta' && cupo ? `<div class="lact"><button class="btn ${n.urgent ? 'rojo' : 'aji'}" data-npcot="${n.id}">Cotizar</button></div>` : q ? `<span class="n-precio">${soles(q.amount)}</span>` : ''}</div>
          ${n.fotos && n.fotos.length ? `<div class="nfotos">${n.fotos.map(f=>`<button class="zoom" data-zoom="${esc(f)}"><img src="${esc(f)}" alt="Foto del pedido"></button>`).join('')}</div>` : ''}${notaVoz(n.audioUrl)}
          ${pu === false ? `<p class="note">Está fuera de tu horario. Confirma si puedes.</p>` : ''}
          <div class="qslot" id="qs-${n.id}"></div>
          ${q ? `<p class="n-est ${estQ[q.status][0]}">${estQ[q.status][1]}${q.counter && q.counter.status === 'pendiente' ? `. El cliente propone <b>${soles(q.counter.amount)}</b>` : ''}</p>
              <div class="dos">${q.status === 'pendiente' ? `<button class="btn line" data-npprecio="${q.chatId}" data-amt="${q.amount}">Cambiar precio</button>` : ''}<button class="btn ${q.status==='elegida' || (q.counter && q.counter.status === 'pendiente')?'aji':'line'}" data-npchat="${q.chatId}">${q.status==='elegida'?'Coordinar':q.counter && q.counter.status === 'pendiente' ? 'Responder' : 'Ver chat'}</button></div>`
            : n.status === 'abierta' && cupo ? `<button class="link" data-npreg="${n.id}">Preguntar antes de cotizar</button>` : '<span class="note">Ya no recibe cotizaciones.</span>'}
        </article>`; }).join('')}</div>`
      : `<div class="empty">${sub === 'nuevas' ? 'Te avisaremos con la campana cuando llegue un pedido de tu rubro.' : 'Aún no has enviado cotizaciones.'}</div>`}
    </div>`;
    bindCabCot(); API.markNeedsSeen && API.markNeedsSeen();
    $$('[data-mps]').forEach(b => b.onclick = () => { S.mpSub = b.dataset.mps; pintar(); });
    $$('[data-zoom]').forEach(b => b.onclick = () => verFoto(b.dataset.zoom));
    $$('[data-npchat]').forEach(b => b.onclick = () => abrirChat(b.dataset.npchat));
    $$('[data-npprecio]').forEach(b => b.onclick = () => propuestaPrecio({ chatId: b.dataset.npprecio, actual: +b.dataset.amt, soyProv: true, despues: () => pintar() }));
    $$('[data-npreg]').forEach(b => b.onclick = run(async () => abrirChat(await API.chatForNeed(b.dataset.npreg))));
    $$('[data-npcot]').forEach(b => b.onclick = () => { clearInterval(provPoll); const n = lista.find(x => x.id === b.dataset.npcot); const box = $('#qs-' + n.id); b.closest('.lact').remove();
      box.innerHTML = `<div class="qform inline"><div class="row"><div class="field"><label for="qa-${n.id}">Monto (S/)</label><input id="qa-${n.id}" type="number" min="1" step="0.5" inputmode="decimal" placeholder="${n.budgetAmt ? 'Pide ' + n.budgetAmt : ''}"></div>
        <div class="field"><label for="qw-${n.id}">Puedo ir</label><select id="qw-${n.id}">${[n.hora != null ? `${n.when.split(',')[0]} a las ${horaTxt(n.hora)}` : null, 'Hoy', 'Mañana', 'Esta semana', 'A coordinar'].filter(Boolean).map((o, k) => `<option ${k === 0 && n.hora != null || (n.hora == null && o === 'Mañana') ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div></div>
        <div class="field"><label for="qh-${n.id}">Hora en que puedes llegar</label><input id="qh-${n.id}" type="time" step="300" value="${n.horaExacta || (n.hora != null ? String(n.hora).padStart(2, '0') + ':00' : '')}"></div>
        <div class="field"><label for="qd-${n.id}">Qué incluye</label><input id="qd-${n.id}" maxlength="180" placeholder="Materiales, horas, garantía…"></div>
        <div class="row"><button class="btn line sm" id="qx-${n.id}">Cancelar</button><button class="btn sm aji" id="qok-${n.id}">${I('send')} Enviar cotización</button></div>
        <span class="note">No incluyas teléfonos ni redes: todo se coordina por el chat de SaveDay.</span></div>`;
      $('#qa-' + n.id).focus();
      $('#qx-' + n.id).onclick = () => { pintar(); provPoll = setInterval(pintar, 4000); };
      $('#qok-' + n.id).onclick = run(async () => { const a = +$('#qa-' + n.id).value; if (!(a > 0)) return toast('Escribe un monto');
        const qh = ($('#qh-' + n.id) || {}).value; const det = protegerTexto([$('#qd-' + n.id).value.trim(), 'Puedo ir: ' + $('#qw-' + n.id).value.toLowerCase() + (qh ? ', llego a las ' + horaTxtMin(qh) : '')].filter(Boolean).join('. ')).texto;
        if ((S.wallet || {}).saldo < comision(a)) return faltaSaldo(`Para cotizar ${soles(a)} necesitas al menos ${soles(comision(a))} de saldo: es el 7% que se retiene si el cliente te elige.`);
        await API.quoteNeed(n.id, { amount: a, detail: det }); toast('¡Cotización enviada! Te avisamos si te eligen.', 'exito'); S.mpSub = 'enviadas'; S.cotSeg = 'enviadas'; await contarPanel(); pintar(); provPoll = setInterval(pintar, 4000); });
    });
  };
  await pintar(); clearInterval(provPoll); provPoll = setInterval(() => { if ($('#modal').innerHTML || document.querySelector('.qform.inline')) return; pintar(); }, 4000);
}
function kmDesde(dist, s){ const a = GEO[dist], b = geoOf(s); if (!a || !b) return esc(s.dist); const k = kmEntre(a, b); return `${k < 1 ? 'a menos de 1 km' : 'a ' + (k < 10 ? k.toFixed(1) : Math.round(k)) + ' km'} de ${esc(dist)}`; }
function confirmar(msg, si = 'Sí, continuar'){
  return new Promise(res => { openModal(`<div class="pad"><h2>¿Confirmas?</h2><p>${esc(msg)}</p><div class="wz-foot"><button class="btn line" id="cfno">Cancelar</button><button class="btn aji" id="cfsi">${esc(si)}</button></div></div>`);
    const fin = v => { close(); res(v); }; $('#cfno').onclick = () => fin(false); $('#cfsi').onclick = () => fin(true); $('.sheet .x').onclick = () => fin(false); });
}

// ---------- Modo exprés: urgencias ----------
const URGENCIAS = [
  ['cerrajeria', null, 'key', 'Me quedé afuera', 'Cerrajería con verificación de que vives ahí'],
  ['hogar', 'Gasfitería', 'bolt2', 'Fuga de agua', 'Gasfitería para caños, termas y desagües'],
  ['construccion', 'Electricista', 'bolt', 'Corto circuito', 'Electricistas para tableros y cables'],
  ['transporte', null, 'truck', 'Mudanza hoy', 'Ayudantes y carga en el día']
];

// ---------- Notificaciones ----------
async function abrirNotis(){
  if (!S.user) return go('cuenta');
  const ns = await API.notifications();
  openModal(`<div class="pad"><h2>Notificaciones</h2>${ns.length ? `<div class="list">${ns.map(n=>`<button class="row-item" data-ncid="${n.bookingId?'':(n.chatId||'')}" data-nneed="${n.needId||''}" data-nbk="${n.bookingId||''}" data-ntk="${n.ticketId||''}"><span class="ic-round">${I(n.icon||'bell')}</span><div class="info"><b>${esc(n.title)}</b><br><span class="note">${esc(n.text)}</span></div><span class="note">${esc(n.when||'')}</span></button>`).join('')}</div>` : '<div class="empty">No tienes notificaciones nuevas.</div>'}</div>`);
  $$('[data-ncid]').forEach(b => b.onclick = () => { if (b.dataset.ntk) { close(); return verTicket(b.dataset.ntk); } if (b.dataset.ncid) { close(); abrirChat(b.dataset.ncid); } else if (b.dataset.nbk) { close(); S.cotSeg = 'citas'; S.citaAbierta = b.dataset.nbk; go('cotizaciones'); } else if (b.dataset.nneed) { close(); S.cotSeg = null; S.solAbierta = b.dataset.nneed; go('cotizaciones'); } });
  await API.markNotificationsRead(); renderNav();
}

// ==== /v6 ====

// ==== v11: comisión con saldo, citas con seguimiento, cancelación y panel ====
const comision = t => Math.round(+t * (C.COMISION || 0.07) * 100) / 100;
const diaISO = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const ESTADO_CITA = { pendiente: ['Por confirmar', ''], confirmada: ['Confirmada', 'ok'], en_camino: ['En camino', 'ok'], llego: ['Llegó', 'ok'], terminada: ['Terminada', 'ok'], cancelada: ['Cancelada', 'bad'], rechazada: ['No disponible', 'bad'] };
const PASOS_CITA = [['pendiente', 'Solicitada'], ['confirmada', 'Confirmada'], ['en_camino', 'En camino'], ['llego', 'Llegó'], ['terminada', 'Terminada']];

// ---------- Reservar: fecha sugerida según la solicitud y franjas de 2 horas ----------
// Urgencia: día, hora, lugar y detalles salen del pedido, aunque esté fuera del horario habitual. Solo falta el precio
const esUrgente = nd => !!nd && (!!nd.urgent || ['hoy', 'ahora'].includes(nd.whenKey));
function slotAhora(eta){ const d = new Date(); return `Ahora, ${horaTxtMin(`${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`)}${eta ? ` · llega en ~${eta} min` : ''}`; }
function reservarUrgente(s, opt){
  const crear = async total => { const b = await API.createBooking({ serviceId: s.id, date: diaISO(0), slot: slotAhora(opt.eta), hours: 1, desc: protegerTexto(opt.desc || 'Urgencia').texto, total, chatId: opt.chatId, dist: opt.dist });
    toast(`¡Listo! Ya le avisamos a ${primerNombre(s)}. Sigue su llegada en el chat.`, 'exito'); abrirChat(b.chatId || opt.chatId); };
  if (opt.monto) return run(() => crear(opt.monto))();
  openModal(`<div class="pad"><div class="phead" style="align-items:center;margin:0 0 10px">${av(s)}<div><h2 style="margin:0">Que venga ahora</h2><span class="note">${esc(s.name)} · ${esc(s.sub)}</span></div></div>
    <p>Hoy, lo antes posible${opt.dist ? `, en ${esc(opt.dist)}` : ''}. Solo falta el precio.</p>
    <div class="field"><label for="umon">Precio que acordaron (S/)</label><input id="umon" type="number" inputmode="decimal" min="1" placeholder="Ej. 80"><span class="note">${esc(primerNombre(s))} lo confirma antes de salir.</span></div>
    <button class="btn big aji ancho" id="umok" style="margin-top:14px">${I('bolt')} Pedir que venga</button></div>`, s.cat);
  $('#umok').onclick = run(async () => { const m = +$('#umon').value; if (!(m > 0)) return toast('Escribe el precio que acordaron'); await crear(m); });
}
function reservar(s, opt = {}){
  if (!requireLogin(() => reservar(s, opt), 'Inicia sesión para reservar')) return;
  if (opt.urgente) { clearInterval(chatPoll); return reservarUrgente(s, opt); }
  clearInterval(chatPoll);
  const hoy = new Date(); hoy.setHours(12,0,0,0);
  // Hora "7 am" -> 7, "1 pm" -> 13, "11 am – 1 pm" -> [11, 13]
  const hnum = (t, ref) => { const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|m)?/i.exec(t || ''); if (!m) return null; let h = +m[1] + (m[2] ? +m[2] / 60 : 0); const ap = (m[3] || ref || '').toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h; };
  const franja = f => { const [a, b] = f.split('–'); const fin = hnum(b); const apB = (/(am|pm)/i.exec(b) || [])[1]; let ini = hnum(a, /(am|pm)/i.test(a) ? null : apB); if (ini > fin) ini -= 12; return [ini, fin]; };
  const atiende = (() => { const p = String(s.hours || '').split(/[–-]/); const a = hnum(p[0]), b = hnum(p[1]); return a != null && b != null && b > a ? [a, b] : [0, 24]; })();
  const ahora = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  // Una franja no se puede elegir si está fuera del horario de atención o, si es hoy, si ya está por terminar
  const libre = (h, dia) => { const [, f] = franja(h); return dia !== diaISO(0) || f - ahora() >= 1; }; void atiende;
  // Horario semanal del proveedor y franjas ya tomadas (se cargan al abrir)
  let horario = null; const ocupadas = {};
  // Sin regla de horario: se puede pedir cualquier día y franja; quien atiende confirma o propone otra
  const enHorario = () => true; const trabajaDia = () => true; void horario;
  const hayHoy = ahora() < 22;
  let sugerida = opt.cuando === 'hoy' ? diaISO(0) : opt.cuando === 'manana' ? diaISO(1) : opt.cuando === 'fecha' && opt.fecha ? opt.fecha : null;
  let avisoHoy = false; if (sugerida === diaISO(0) && !hayHoy) { sugerida = diaISO(1); avisoHoy = true; }
  let sel = sugerida;
  const h0 = hnum(opt.hora), hv = h0 == null ? { libre: false, desde: '', hasta: '' } : { libre: false, desde: `${String(Math.floor(h0)).padStart(2, '0')}:${h0 % 1 ? '30' : '00'}`, hasta: h0 >= 22 ? '23:59' : `${String(Math.floor(h0) + 2).padStart(2, '0')}:00` };
  let mes = sel ? new Date(+sel.slice(0,4), +sel.slice(5,7) - 1, 1) : new Date(hoy.getFullYear(), hoy.getMonth(), 1); let calAbierto = false;
  // Choca con una cita que ya tiene ese día
  const choca = t => { if (hv.libre) return null; const [a, b] = franja(t); return (ocupadas[sel] || []).find(o => { if (!/–/.test(o)) return false; const [x, y] = franja(o); return a < y && x < b; }) || null; };
  const dibujar = () => {
    const y = mes.getFullYear(), mo = mes.getMonth(), first = new Date(y, mo, 1).getDay(), dias = new Date(y, mo + 1, 0).getDate();
    const celdas = [...Array(first).fill(null), ...Array.from({length: dias}, (_, i) => new Date(y, mo, i + 1, 12))];
    $('#calbox').innerHTML = `${sugerida ? `<div class="sugerida">${I('bolt2')}<span>${avisoHoy ? 'Hoy ya no quedan horarios, así que te sugerimos <b>mañana</b> a primera hora.' : `Te sugerimos ${sugerida === diaISO(0) ? '<b>hoy</b>' : sugerida === diaISO(1) ? '<b>mañana</b>' : `el <b>${esc(fechaLarga(sugerida))}</b>`}, como pediste.`} Puedes cambiarla.</span></div>` : ''}
      <div class="field"><label for="bfe">Fecha</label>${campoFecha('bfe', sel, 'calt')}</div>
      <div class="calwrap" ${calAbierto ? '' : 'hidden'}><div class="calhd"><button class="iconbtn" id="mprev" aria-label="Mes anterior" ${mo===hoy.getMonth()&&y===hoy.getFullYear()?'disabled':''}>${I('back')}</button><b>${MESES[mo][0].toUpperCase()+MESES[mo].slice(1)} ${y}</b><button class="iconbtn" id="mnext" aria-label="Mes siguiente">${I('back')}</button></div>
      <div class="cal">${DIAS.map(d=>`<span class="dh">${d}</span>`).join('')}${celdas.map(d=>{ if(!d) return '<span></span>'; const iso = d.toISOString().slice(0,10); const ok = d >= hoy && (iso !== diaISO(0) || hayHoy);
        return `<button class="dd ${iso===diaISO(0)?'hoy':''}" data-d="${iso}" ${ok?'':'disabled'} aria-pressed="${sel===iso}">${d.getDate()}</button>`; }).join('')}</div></div>
      ${s.hours ? `<span class="note">${I('clock')} Horario habitual: ${esc(s.hours)}. Puedes pedir otra hora; ${esc(s.name.split(' ')[0])} confirma.</span>` : ''}
      <span class="lbl" style="margin-top:10px;display:block">¿Entre qué horas puede llegar?</span>
      ${rangoHoras('bh', hv, 'A cualquier hora')}
      ${(ocupadas[sel] || []).length ? `<p class="note">Ese día ya tiene: ${ocupadas[sel].map(esc).join(', ')}.</p>` : ''}`;
    bindRango('bh', hv);
    $('#mnext').querySelector('svg').style.transform = 'rotate(180deg)';
    $('#mprev').onclick = () => { mes = new Date(y, mo - 1, 1); dibujar(); }; $('#mnext').onclick = () => { mes = new Date(y, mo + 1, 1); dibujar(); };
    $$('[data-d]').forEach(b => b.onclick = async () => { sel = b.dataset.d; calAbierto = false; await cargarOcupadas(sel); dibujar(); });
    { const t = $('#calt'); if (t) t.onclick = () => { calAbierto = !calAbierto; dibujar(); }; }
    bindCampoFecha('bfe', async v => { if (!v) return; if (v < diaISO(0)) return toast('Esa fecha ya pasó'); sel = v; mes = new Date(+v.slice(0,4), +v.slice(5,7) - 1, 1); await cargarOcupadas(sel); dibujar(); }, true);

  };
  const cargarOcupadas = async dia => { if (!dia || ocupadas[dia] || !API.busySlots) return; try { ocupadas[dia] = await API.busySlots(s.providerId, dia); } catch (e) { ocupadas[dia] = []; } };
  openModal(`<div class="pad"><div class="phead" style="align-items:center;margin:0 0 10px">${av(s)}<div><h2 style="margin:0">Agendar cita</h2><span class="note">${esc(s.name)} · ${esc(s.sub)}</span></div></div>
    <div id="calbox"></div>
    ${opt.monto ? `<div class="totbox"><span>Monto acordado</span><b>${soles(opt.monto)}</b></div>` : `<div class="field"><label for="bmon">Precio que acordaron (S/)</label><input id="bmon" type="number" inputmode="decimal" min="1" placeholder="Ej. 80"><span class="note">Acuérdalo antes por el chat. ${esc(s.name.split(' ')[0])} lo confirma.</span></div>`}
    <div class="field"><label for="bdesc">Detalles para el día</label><textarea id="bdesc" rows="2" maxlength="300" placeholder="Referencias del lugar (sin número de casa), qué llevar, etc.">${esc(opt.desc || '')}</textarea></div>
    <div class="wz-res">${I('shield')}<span>Le pagas directo a ${esc(s.name.split(' ')[0])} cuando termine el trabajo (efectivo, Yape o Plin). A ti no te cobramos nada.</span></div>
    <button class="btn big aji" id="bok" style="margin-top:12px">${I('cal')} Confirmar cita</button>
    <p class="note" style="margin-top:8px">${esc(s.name.split(' ')[0])} confirma la cita y te avisamos cuando vaya en camino.</p></div>`, s.cat);
  dibujar();
  (async () => { try { horario = API.availability ? await API.availability(s.providerId) : null; } catch (e) { horario = null; } if (horario && !horario.length) horario = null;
    if (sel && !trabajaDia(sel)) { sel = null; } await cargarOcupadas(sel); if ($('#calbox')) dibujar(); })();
  $('#bok').onclick = run(async () => {
    if (!sel) return toast('Elige un día'); const slot = rangoTxt(hv, 'Cualquier hora'); if (!slot) return toast('Revisa las horas: la final debe ser después de la inicial');
    if (!hv.libre && sel === diaISO(0) && franja(slot)[1] <= ahora()) return toast('Esa hora ya pasó. Elige otra.');
    { const o = choca(slot); if (o) return toast(`Ya tiene una cita de ${o}. Elige otra hora.`); }
    const total = opt.monto || +$('#bmon').value; if (!(total > 0)) return toast('Escribe el precio que acordaron');
    const b = await API.createBooking({ serviceId: s.id, date: sel, slot, hours: 1, desc: protegerTexto($('#bdesc').value.trim()).texto, total, chatId: opt.chatId, dist: opt.dist });
    close(); confetti(); toast('Cita enviada. Te avisamos cuando la confirme.', 'exito'); S.cotSeg = 'citas'; S.citaAbierta = b.id; go('cotizaciones');
  });
}

function faltaSaldo(msg){ openModal(`<div class="pad"><h2>Te falta saldo</h2><p>${esc(msg)}</p><p class="note">La comisión se retiene al confirmar y se cobra solo cuando el trabajo termina. Si la cita se cancela, te la devolvemos.</p>
  <div class="wz-foot"><button class="btn line" id="nsx">Ahora no</button><button class="btn aji" id="nsr">${I('key')} Recargar saldo</button></div></div>`); $('#nsx').onclick = close; $('#nsr').onclick = () => { close(); go('planes'); }; }
// Confirmar/rechazar una cita (proveedor). Si no tiene saldo para el 7%, lo mandamos a recargar.
async function confirmarCita(id, st){
  try { await API.updateBooking(id, st); if (st === 'confirmada') { S.wallet = await API.wallet(); renderNav(); } return true; }
  catch (e) {
    if (/saldo/i.test(e.message)) { faltaSaldo(e.message); return false; }
    toast(e.message, 'error'); return false;
  }
}

// ---------- Panel: Citas · Por cotizar · Mis cotizaciones · Lo que pedí ----------
async function contarPanel(){
  const [bks, needs, prov] = await Promise.all([API.myBookings().catch(() => []), API.myNeeds().catch(() => []), S.soyProv ? API.providerNeeds().catch(() => []) : []]);
  S.panel = { citas: bks.filter(b => ['pendiente','confirmada','en_camino','llego'].includes(b.status)).length, citasTot: bks.length,
    mepiden: prov.filter(n => n.status === 'abierta' && !n.myQuote).length, enviadas: prov.filter(n => n.myQuote && n.myQuote.status === 'pendiente').length, enviadasTot: prov.filter(n => n.myQuote).length,
    pedi: needs.filter(n => n.status === 'abierta').length, pediTot: needs.length, accion: bks.filter(b => (b.iAmProvider && b.status === 'pendiente') || (b.status === 'terminada' && !b.rated)).length };
  return S.panel;
}
const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco'];
function cabCot(titulo, detalle = ''){
  const p = S.panel || {}, u = S.unread || {}, prov = S.soyProv && ['mepiden', 'enviadas'].includes(S.cotSeg);
  const T = [['citas', 'Citas', p.accion || p.citas, p.accion], ...(S.soyProv ? [['mepiden', 'Por cotizar', p.mepiden, u.cotMePiden], ['enviadas', 'Mis cotizaciones', p.enviadas]] : []), ['pedi', S.soyProv ? 'Lo que pedí' : 'Mis pedidos', u.cotPedi || p.pedi, u.cotPedi]];
  return `<div class="banda">${prov ? `<h1>Hola, ${esc(primerNombre(S.user))}</h1><div class="b-saldo"><span>Tu saldo<b>${soles((S.wallet||{}).saldo||0)}</b></span><button class="btn" id="irsaldo">Recargar</button></div>`
      : `<h1>${titulo || 'Panel'}</h1>${detalle || `<button class="blink" id="pnueva">Pedir cotizaciones</button>`}`}</div>
    <div class="tabs-line" role="tablist" aria-label="Secciones del panel">${T.map(([k, l, n, nuevo]) => `<button role="tab" data-cseg="${k}" aria-selected="${S.cotSeg===k}">${l}${n ? ` <span class="${nuevo ? 'nuevo' : ''}">${n}</span>` : ''}</button>`).join('')}</div>`;
}
function bindCabCot(){
  $$('[data-cseg]').forEach(b => b.onclick = () => { S.cotSeg = b.dataset.cseg; S.mpSub = b.dataset.cseg === 'enviadas' ? 'enviadas' : 'nuevas'; clearInterval(solPoll); clearInterval(provPoll); clearInterval(citaPoll); render(); });
  const pn = $('#pnueva'); if (pn) pn.onclick = () => publicarNecesidad();
  const is = $('#irsaldo'); if (is) is.onclick = () => go('planes');
}
VIEWS.cotizaciones = async function(){
  if (!S.user) { $('#app').innerHTML = `<div class="page"><h1>Panel</h1><div class="empty">Aquí ves tus citas, las cotizaciones que pediste y, si ofreces un servicio, las solicitudes de clientes.<br><br><button class="btn" id="li">Ingresar</button></div></div>`; $('#li').onclick = () => go('cuenta'); return; }
  if (!S.services.length) S.services = await API.listServices();
  S.soyProv = S.services.some(s => s.providerId === S.user.id) || S.user.role === 'proveedor';
  await contarPanel();
  if (!S.cotSeg || (!S.soyProv && ['mepiden','enviadas'].includes(S.cotSeg))) S.cotSeg = S.panel.citas ? 'citas' : S.soyProv ? 'mepiden' : 'pedi';
  if (S.cotSeg === 'enviadas') { S.mpSub = 'enviadas'; return drawMePiden(); }
  if (S.cotSeg === 'mepiden') { S.mpSub = 'nuevas'; return drawMePiden(); }
  if (S.cotSeg === 'citas') return drawCitas();
  return drawPedi();
};

// ---------- Citas ----------
let citaPoll, geoWatch;
async function drawCitas(){
  const pintar = async () => {
    if (S.view !== 'cotizaciones' || S.cotSeg !== 'citas') return clearInterval(citaPoll);
    const bks = await API.myBookings(); const st = await API.userStats();
    const activas = bks.filter(b => ['pendiente','confirmada','en_camino','llego'].includes(b.status)), pasadas = bks.filter(b => !activas.includes(b));
    S.panel = { ...(S.panel || {}), citas: activas.length, accion: bks.filter(b => (b.iAmProvider && b.status === 'pendiente') || (b.status === 'terminada' && !b.rated)).length };
    const tracks = {}; for (const b of activas.filter(x => ['en_camino','llego'].includes(x.status))) tracks[b.id] = await API.trackBooking(b.id);
    $('#app').innerHTML = `<div class="page">${cabCot(activas.length ? `Tienes ${activas.length === 1 ? 'una cita' : `${NUM[activas.length] || activas.length} citas`}` : 'Tus citas')}
      <div class="mis-stats"><span>${I('check')} <b>${st.hechos + st.contratados}</b> trabajos terminados</span>
        <span>${I('x')} <b>${st.cancelaCli + st.cancelaProv}</b> cancelaciones tuyas${(st.tasaProv || st.tasaCli) ? ` (${Math.max(st.tasaProv, st.tasaCli)}%)` : ''}</span>
        ${S.soyProv && st.meta ? `<span class="meta">${I('trophy')} Te faltan <b>${st.meta.faltan}</b> para tu bono de <b>${soles(st.meta.bono)}</b></span>` : ''}</div>
      ${activas.length ? `<div class="section-h"><h2>Activas</h2></div><div class="citas">${activas.map(b => cardCita(b, tracks[b.id])).join('')}</div>` : `<div class="empty">No tienes citas activas.${S.soyProv ? ' Cotiza solicitudes para conseguir trabajos.' : ' Pide cotizaciones o reserva desde un perfil.'}</div>`}
      ${pasadas.length ? `<div class="section-h"><h2>Historial</h2></div><div class="citas">${pasadas.slice(0, 20).map(b => cardCita(b)).join('')}</div>` : ''}
      <p class="note" style="margin-top:14px">${I('clock')} Si nadie cierra una cita, se marca como terminada 2 días después de la fecha${S.soyProv ? ' y se cobra la comisión retenida' : ''}.</p></div>`;
    bindCabCot(); bindCitas(bks, pintar);
    if (S.citaAbierta) { const el = document.getElementById('cita-' + S.citaAbierta); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } S.citaAbierta = null; }
  };
  await pintar(); clearInterval(citaPoll); citaPoll = setInterval(() => { if ($('#modal').innerHTML) return; pintar(); }, 3000);
}
function cardCita(b, tr){
  const idx = PASOS_CITA.findIndex(p => p[0] === b.status), fin = ['terminada','cancelada','rechazada'].includes(b.status);
  const yo = b.iAmProvider, nombre = esc((b.other && b.other.name || '').split(' ')[0]);
  const acc = [];
  if (yo && b.status === 'pendiente') acc.push(`<button class="btn sm aji" data-cact="confirmar" data-id="${b.id}">${I('check')} Confirmar</button>`, `<button class="btn sm line" data-cact="rechazar" data-id="${b.id}">No puedo</button>`);
  if (yo && b.status === 'confirmada') acc.push(`<button class="btn sm aji" data-cact="camino" data-id="${b.id}">${I('truck')} Voy en camino</button>`);
  if (yo && b.status === 'en_camino') acc.push(`<button class="btn sm aji" data-cact="llegue" data-id="${b.id}">${I('pin')} Ya llegué</button>`);
  if (['confirmada','en_camino','llego'].includes(b.status)) acc.push(`<button class="btn sm ${b.status==='llego'?'aji':'line'}" data-cact="terminar" data-id="${b.id}">${I('check')} Trabajo terminado</button>`);
  if (API.proposeChange && !b.repro && !b.reclamo && ['pendiente','confirmada'].includes(b.status)) acc.push(`<button class="btn sm line" data-cact="repro" data-id="${b.id}">${I('cal')} Reprogramar</button>`);
  if (!fin) acc.push(`<button class="btn sm line" data-cact="chat" data-chat="${b.chatId}">${I('chat')} Chat</button>`, `<button class="btn sm ghost danger" data-cact="cancelar" data-id="${b.id}">Cancelar</button>`);
  if (b.status === 'terminada' && !b.rated) acc.push(`<button class="btn sm aji" data-cact="calificar" data-id="${b.id}">${I('star')} Calificar a ${nombre}</button>`);
  const puedeReclamar = !b.reclamo && (['confirmada','en_camino','llego'].includes(b.status) || (b.status === 'terminada' && Date.now() - (b.finTs || 0) < 72 * 36e5));
  if (!['cancelada','rechazada'].includes(b.status)) acc.push(`<button class="btn sm ghost" data-pdf="${b.id}">${I('doc')} Resumen PDF</button>`);
  if (puedeReclamar) acc.push(`<button class="btn sm ghost" data-cact="reclamo" data-id="${b.id}">${I('shield')} Reportar</button>`);
  return `<article class="cita ${fin?'fin':''}" id="cita-${b.id}">
    <header>${av(b.other)}<div style="flex:1;min-width:0"><span class="rol ${yo?'prov':'cli'}">${yo ? 'Te contrataron' : 'Contrataste'}</span><br><b>${esc(b.other && b.other.name || '')}</b><br><span class="note">${esc(b.other && b.other.sub || '')}</span></div>
      <span class="pill ${(ESTADO_CITA[b.status]||[])[1]}">${(ESTADO_CITA[b.status]||[b.status])[0]}</span></header>
    <div class="cinfo"><span>${I('cal')} ${esc(fechaLarga(b.date))}</span><span>${I('clock')} ${esc(b.slot)}</span><span>${I('key')} ${soles(b.total)}</span>${b.dist?`<span>${I('pin')} ${esc(b.dist)}</span>`:''}</div>
    ${b.status !== 'cancelada' && b.status !== 'rechazada' ? `<ol class="pasos">${PASOS_CITA.map((p, k) => `<li class="${k < idx || b.status==='terminada' ? 'ok' : k === idx ? 'on' : ''}">${p[1]}</li>`).join('')}</ol>` : `<p class="note">${b.cancelReason ? `Motivo: ${esc(b.cancelReason)} · canceló ${b.cancelBy === 'proveedor' ? (yo ? 'tú' : 'quien ofrece el servicio') : (yo ? 'el cliente' : 'tú')}` : 'No se pudo atender.'}</p>`}
    ${b.repro && ['pendiente','confirmada'].includes(b.status) ? `<div class="repro"><span>${I('cal')} ${b.repro.mine ? 'Propusiste' : `${nombre} propone`} <b>${esc(fechaLarga(b.repro.date))} · ${esc(b.repro.slot)}</b></span>
      <div class="cact">${b.repro.mine ? `<span class="note">Esperando respuesta</span><button class="btn sm ghost" data-cact="reprono" data-id="${b.id}">Retirar</button>` : `<button class="btn sm aji" data-cact="reprosi" data-id="${b.id}">${I('check')} Aceptar cambio</button><button class="btn sm line" data-cact="reprono" data-id="${b.id}">Mantener la fecha</button>`}</div></div>` : ''}
    ${tr || b.status === 'llego' ? seguimiento(b, tr || {}) : ''}
    ${yo && b.fee ? `<div class="fee">${I('key')} Comisión 7%: <b>${soles(b.fee)}</b> · ${({retenida:'retenida de tu saldo', cobrada:'cobrada', devuelta:'devuelta a tu saldo', penalidad:'cobrada como penalidad'})[b.feeStatus] || ''}</div>` : yo && b.status === 'pendiente' ? `<div class="fee">${I('key')} Al confirmar se retiene el 7%: <b>${soles(comision(b.total))}</b></div>` : ''}
    ${b.auto ? '<p class="note">Se cerró sola: pasaron 2 días sin que nadie la cerrara.</p>' : ''}
    ${b.reclamo ? `<div class="reclamo ${b.reclamo.estado}">${I('shield')}<span><b>${b.reclamo.estado === 'abierto' ? 'Reclamo abierto' : b.reclamo.estado === 'a_favor_cliente' ? 'Reclamo resuelto a favor del cliente' : 'Reclamo resuelto a favor de quien ofrece el servicio'}</b> · ${esc(CLAIM_TXT[b.reclamo.motivo] || '')}${b.reclamo.estado === 'abierto' ? '. La comisión queda congelada hasta que el equipo lo revise.' : ''}</span></div>` : ''}
    <details class="hist" data-hist="${b.id}" ${(S.histOpen||new Set()).has(b.id)?'open':''}><summary>Historial de la cita</summary><ol class="hlist"><li class="note">Cargando…</li></ol></details>
    ${acc.length ? `<div class="cact">${acc.join('')}</div>` : ''}
  </article>`;
}
function seguimiento(b, tr){ return seguimiento18(b, tr); }
const CLAIM_TXT = { no_vino: 'No vino', llego_tarde: 'Llegó muy tarde', trabajo_incompleto: 'Trabajo incompleto o mal hecho', cobro_distinto: 'Cobró distinto a lo acordado', dano: 'Daño a mi casa o mis cosas', pago_fuera: 'Pidió pagar fuera de la app',
  seguridad: 'Me sentí inseguro o hubo acoso', cliente_ausente: 'El cliente no estaba', no_pago: 'No me pagó', cancelo_tarde: 'Canceló a último momento', trato: 'Mal trato', otro: 'Otro problema' };
const CLAIM_SEV = { seguridad: 'urgente', dano: 'alta', no_pago: 'alta', pago_fuera: 'alta' };
const SEV_TXT = { urgente: ['bad', 'Urgente · 2 h'], alta: ['warn', 'Alta · 24 h'], normal: ['', 'Normal · 48 h'] };
const EST_HIST = { pendiente: 'Cita solicitada', confirmada: 'Cita confirmada', en_camino: 'Salió en camino', llego: 'Llegó al lugar', terminada: 'Trabajo terminado', cancelada: 'Cita cancelada', reprogramada: 'Cambió de fecha', rechazada: 'No pudo atender', posicion: 'Ubicación actualizada' };
function abrirReclamo(b, despues){
  const M = b.iAmProvider ? ['cliente_ausente','no_pago','cancelo_tarde','seguridad','trato','otro'] : ['no_vino','llego_tarde','trabajo_incompleto','cobro_distinto','dano','pago_fuera','seguridad','trato','otro'];
  let mot = M[0]; const fotos = [];
  const draw = () => {
    const sev = CLAIM_SEV[mot] || 'normal';
    openModal(`<div class="pad"><h2>Reportar un problema</h2><p class="note">${esc(fechaLarga(b.date))} · ${esc(b.slot)} con ${esc(b.other.name)}. Mientras lo revisamos, la comisión queda congelada.</p>
      <span class="lbl">¿Qué pasó?</span><div class="chips wrap">${M.map(m => `<button class="chip" data-mr="${m}" aria-pressed="${m===mot}">${CLAIM_TXT[m]}</button>`).join('')}</div>
      ${mot === 'seguridad' ? `<div class="alert bad">${I('sos')}<span><b>Si estás en peligro, llama al 105 (Policía).</b> Atendemos este reclamo primero, en menos de 2 horas.</span></div>` : `<p class="note">Lo revisamos en menos de ${SEV_TXT[sev][1].split('· ')[1]}.</p>`}
      <div class="field"><label for="rdet">Cuéntanos qué pasó</label><textarea id="rdet" rows="3" maxlength="600" placeholder="Hora, qué pasó, si se comunicaron por el chat…"></textarea></div>
      <span class="lbl">Fotos de evidencia <span class="note">(opcional, hasta 3)</span></span>
      <div class="wz-fotos">${fotos.map((f,i)=>`<span class="wz-foto"><img src="${f}" alt=""><button data-qf="${i}" aria-label="Quitar foto">${I('x')}</button></span>`).join('')}${fotos.length < 3 ? `<label class="wz-add">${I('img')}<span>Agregar</span><input type="file" id="rfo" accept="image/*" multiple hidden></label>` : ''}</div>
      <div class="wz-res">${I('shield')}<span>Revisamos el chat, el historial y las fotos. Puede resolverse a favor de una parte, con un monto ajustado, y con advertencia o suspensión para quien incumplió.</span></div>
      <div class="wz-foot"><button class="btn line" id="rno">Volver</button><button class="btn aji" id="rsi">Enviar reclamo</button></div></div>`);
    const det = $('#rdet'); det.value = S._rdet || ''; det.oninput = () => { S._rdet = det.value; };
    $$('[data-mr]').forEach(x => x.onclick = () => { mot = x.dataset.mr; draw(); });
    $$('[data-qf]').forEach(x => x.onclick = () => { fotos.splice(+x.dataset.qf, 1); draw(); });
    const fi = $('#rfo'); if (fi) fi.onchange = run(async e => { for (const f of [...e.target.files].slice(0, 3 - fotos.length)) if (/^image\//.test(f.type)) fotos.push(await achicarFoto(f, 1024, .72)); draw(); });
    $('#rno').onclick = () => { S._rdet = ''; close(); };
    $('#rsi').onclick = run(async () => { const t = $('#rdet').value.trim(); if (t.length < 5) return toast('Cuéntanos un poco qué pasó');
      await API.openClaim(b.id, mot, t, fotos); S._rdet = ''; close(); toast(mot === 'seguridad' ? 'Reclamo urgente enviado. Te contactamos en menos de 2 horas.' : 'Reclamo enviado. Te avisaremos cuando lo revisemos.'); despues && despues(); });
  };
  S._rdet = ''; draw();
}
function bindCitas(bks, repintar){
  $$('[data-hist]').forEach(d => d.addEventListener('toggle', async () => { (S.histOpen ||= new Set())[d.open ? 'add' : 'delete'](d.dataset.hist); if (!d.open || d.dataset.ok) return; d.dataset.ok = 1;
    const ev = API.bookingEvents ? await API.bookingEvents(d.dataset.hist) : [];
    d.querySelector('.hlist').innerHTML = ev.length ? ev.map(e => `<li><b>${esc(EST_HIST[e.estado] || e.estado)}</b><span>${new Date(e.ts).toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}${e.por && e.por !== 'sistema' ? ' · ' + (e.por === 'proveedor' ? 'quien ofrece el servicio' : 'cliente') : ''}${e.nota ? ' · ' + esc(e.nota) : ''}</span></li>`).join('') : '<li class="note">Sin movimientos todavía.</li>'; }));
  $$('[data-pdf]').forEach(btn => btn.onclick = () => resumenCita(bks.find(x => x.id === btn.dataset.pdf)));
  $$('[data-cact]').forEach(btn => btn.onclick = run(async () => {
    const a = btn.dataset.cact, id = btn.dataset.id, b = bks.find(x => x.id === id);
    if (a === 'chat') { clearInterval(citaPoll); return abrirChat(btn.dataset.chat); }
    if (a === 'confirmar') { if (await confirmarCita(id, 'confirmada')) toast('Cita confirmada. Retuvimos el 7% de tu saldo.', 'exito'); }
    if (a === 'rechazar') { if (!await confirmar('¿No puedes atender esta cita? Le avisaremos al cliente.', 'No puedo')) return; await API.updateBooking(id, 'rechazada'); }
    if (a === 'camino') { const comp = await pedirCompartir(); await API.startTrip(id, comp ? await posicionActual() : null); if (comp) compartirUbicacion(id); toast(comp ? 'Vas en camino. El cliente ve tu ubicación hasta que llegues.' : 'Le avisamos que vas en camino (sin ubicación en vivo)'); }
    if (a === 'llegue') { const pos = await posicionActual(); await API.arrived(id, null, pos); pararUbicacion(); toast('Le avisamos que llegaste'); }
    if (a === 'mapa') { return verMapaCita(b); }
    if (a === 'terminar') { if (!await confirmar(b.iAmProvider ? `¿Terminaste el trabajo? Se cobrará la comisión retenida (${soles(b.fee || comision(b.total))}).` : '¿El trabajo ya terminó?', 'Sí, terminado')) return;
      pararUbicacion(); await API.finishBooking(id); S.wallet = await API.wallet(); renderNav(); confetti(); const nb = (await API.myBookings()).find(x => x.id === id); return calificarCita(nb || b, repintar); }
    if (a === 'repro') return reprogramarCita(b, repintar);
    if (a === 'reprosi') { await API.answerChange(id, true); toast('Listo, la cita cambió de fecha', 'exito'); }
    if (a === 'reprono') { await API.answerChange(id, false); toast(b.repro && b.repro.mine ? 'Retiraste la propuesta' : 'La cita sigue en la misma fecha'); }
    if (a === 'cancelar') { pararUbicacion(); return cancelarCita(b, repintar); }
    if (a === 'reclamo') return abrirReclamo(b, repintar);
    if (a === 'calificar') return calificarCita(b, repintar);
    repintar();
  }));
}
function compartirUbicacion(id){
  pararUbicacion(); if (!navigator.geolocation || API.mode === 'demo') return;
  geoWatch = navigator.geolocation.watchPosition(p => API.updateLocation(id, p.coords.latitude, p.coords.longitude, p.coords.accuracy), () => {}, { enableHighAccuracy: true, maximumAge: 15000 });
}
function pararUbicacion(){ if (geoWatch != null && navigator.geolocation) navigator.geolocation.clearWatch(geoWatch); geoWatch = null; }
// Reprogramar: propone otra fecha y hora; la cita no cambia hasta que la otra persona acepta
function reprogramarCita(b, despues){
  const hv = { libre: /^cualquier/i.test(b.slot), desde: '', hasta: '' }, LIBRE = 'Cualquier hora'; let f = b.date;
  openModal(`<div class="pad"><h2>Reprogramar cita</h2><p class="note">Hoy está para el ${esc(fechaLarga(b.date))} · ${esc(b.slot)}. ${esc(b.other.name.split(' ')[0])} tiene que aceptar el cambio.</p>
    <div class="field"><label for="rpf">Nueva fecha</label>${campoFecha('rpf', f)}</div>
    <div class="field"><span class="lbl">Nueva hora</span>${rangoHoras('rph', hv, LIBRE)}</div>
    <div class="wz-foot"><button class="btn line" id="rpno">Volver</button><button class="btn aji" id="rpsi">Proponer cambio</button></div></div>`);
  bindCampoFecha('rpf', iso => { f = iso; }); bindRango('rph', hv);
  $('#rpno').onclick = close;
  $('#rpsi').onclick = run(async () => { const slot = rangoTxt(hv, LIBRE); if (!f) return toast('Elige la fecha'); if (!slot) return toast('Elige desde qué hora y hasta qué hora');
    await API.proposeChange(b.id, f, slot); close(); toast('Propuesta enviada. Te avisamos cuando responda.', 'exito'); despues && despues(); });
}
function cancelarCita(b, despues){
  const M = b.iAmProvider ? ['No puedo en ese horario', 'Emergencia personal', 'El cliente no responde', 'El trabajo es distinto a lo acordado', 'Otro motivo']
                          : ['Ya no lo necesito', 'Encontré otra opción', 'No llegó a la hora', 'Cambio de fecha', 'Otro motivo'];
  openModal(`<div class="pad"><h2>Cancelar cita</h2><p class="note">${esc(fechaLarga(b.date))} · ${esc(b.slot)} con ${esc(b.other.name)}. Cuéntanos el motivo: lo verá la otra persona.</p>
    <div class="chips wrap">${M.map(m => `<button class="chip" data-mot="${esc(m)}">${esc(m)}</button>`).join('')}</div>
    <div class="field"><label for="cmot">Detalle del motivo</label><textarea id="cmot" rows="3" maxlength="200" placeholder="Escribe el motivo (obligatorio)"></textarea></div>
    <div class="politica" id="cpol"><span class="note">Revisando la política de cancelación…</span></div>
    <details class="hist"><summary>Política de cancelación de SaveDay</summary><ul class="pol-lista"><li><b>Más de 24 h antes</b> o cita sin confirmar: sin costo.</li><li><b>Menos de 24 h:</b> el proveedor pierde la comisión retenida y baja en las búsquedas 7 días; el cliente suma una cancelación tardía.</li><li><b>3 cancelaciones tardías en 90 días:</b> el cliente no puede agendar por 7 días.</li><li><b>No presentarse:</b> se resuelve por reclamo; el proveedor pierde la comisión y baja 14 días.</li></ul></details>
    <div class="wz-foot"><button class="btn line" id="cno">Volver</button><button class="btn aji danger" id="csi">Cancelar cita</button></div></div>`);
  let pre = '';
  if (API.cancelPolicy) API.cancelPolicy(b.id).then(pol => { const box = $('#cpol'); if (!box || !pol) return; box.className = 'politica ' + pol.nivel; box.innerHTML = `${I(pol.nivel === 'libre' ? 'check' : 'clock')}<span>${esc(pol.texto)}</span>`; }).catch(() => {});
  $$('[data-mot]').forEach(x => x.onclick = () => { pre = x.dataset.mot; $$('[data-mot]').forEach(y => y.setAttribute('aria-pressed', y === x)); if (!$('#cmot').value.trim() || $('#cmot').dataset.auto) { $('#cmot').value = pre === 'Otro motivo' ? '' : pre; $('#cmot').dataset.auto = 1; } });
  $('#cmot').oninput = () => { delete $('#cmot').dataset.auto; };
  $('#cno').onclick = close;
  $('#csi').onclick = run(async () => { const m = protegerTexto($('#cmot').value.trim()).texto; if (m.length < 3) return toast('Escribe el motivo de la cancelación');
    const pol = await API.cancelBooking(b.id, m); close(); S.wallet = await API.wallet(); renderNav(); toast(pol && pol.nivel && pol.nivel !== 'libre' ? 'Cita cancelada como tardía.' : b.iAmProvider && b.feeStatus === 'retenida' ? 'Cita cancelada. Te devolvimos la retención.' : 'Cita cancelada'); despues && despues(); });
}
function calificarCita(b, despues){
  const TAGS = b.iAmProvider ? [['puntual','Puntual'],['respetuoso','Respetuoso'],['claro','Explicó bien'],['pago','Pagó a tiempo']] : [['puntual','Llegó puntual'],['rapido','Rápido'],['amable','Amable'],['igual','Igual a lo acordado']];
  let r = 0; const tags = new Set();
  openModal(`<div class="pad" style="text-align:center"><h2>¿Cómo te fue con ${esc(b.other.name.split(' ')[0])}?</h2><p class="note">Tu calificación ayuda a otros a elegir y suma a su ranking de estrellas.</p>
    <div class="stars-in" role="radiogroup">${[1,2,3,4,5].map(n => `<button data-r="${n}" aria-label="${n} estrellas">${I('star')}</button>`).join('')}</div>
    <div class="chips wrap" style="justify-content:center">${TAGS.map(([k,l]) => `<button class="chip" data-tg="${k}">${l}</button>`).join('')}</div>
    <div class="field"><textarea id="rcom" rows="2" maxlength="200" placeholder="Comentario (opcional)"></textarea></div>
    <div class="wz-foot"><button class="btn line" id="rlat">Después</button><button class="btn aji" id="rok">Enviar calificación</button></div></div>`);
  $$('[data-r]').forEach(x => x.onclick = () => { r = +x.dataset.r; $$('[data-r]').forEach(y => y.classList.toggle('on', +y.dataset.r <= r)); });
  $$('[data-tg]').forEach(x => x.onclick = () => { tags.has(x.dataset.tg) ? tags.delete(x.dataset.tg) : tags.add(x.dataset.tg); x.setAttribute('aria-pressed', tags.has(x.dataset.tg)); });
  $('#rlat').onclick = () => { close(); despues && despues(); };
  $('#rok').onclick = run(async () => { if (!r) return toast('Elige de 1 a 5 estrellas'); await API.rateBooking(b.id, { rating: r, tags: [...tags], comment: protegerTexto($('#rcom').value.trim()).texto }); close(); toast('¡Gracias por calificar!'); despues && despues(); });
}

// ---------- Saldo (reemplaza los planes de contactos) ----------
VIEWS.planes = async function(){
  if (S.user) S.wallet = await API.wallet();
  const w = S.wallet || {}; const st = S.user ? await API.userStats() : {};
  const pct = Math.round((C.COMISION || 0.07) * 100);
  $('#app').innerHTML = `<div class="page">
    <div class="topbar"><h1>Saldo</h1></div>
    <div class="saldo-card"><div><span class="lbl">Disponible</span><b class="s-big">${soles(w.saldo || 0)}</b>${w.retenido ? `<span class="note">${soles(w.retenido)} retenidos en citas en curso</span>` : ''}</div>
      ${st.meta ? `<div class="s-meta"><span>${I('trophy')} Bono por metas</span><div class="cupobar"><i style="width:${Math.round((st.meta.n - st.meta.faltan) / st.meta.n * 100)}%"></i></div><small>${st.meta.n - st.meta.faltan} de ${st.meta.n} trabajos terminados · ganas ${soles(st.meta.bono)}</small></div>` : ''}</div>
    <div class="como"><div>${I('quote')}<b>Cotiza gratis</b><span>Envía las cotizaciones que quieras.</span></div>
      <div>${I('cal')}<b>Al confirmar, retenemos el ${pct}%</b><span>Del monto acordado con el cliente.</span></div>
      <div>${I('check')}<b>Al terminar, se cobra</b><span>Si la cita se cancela, te lo devolvemos.</span></div>
      <div>${I('trophy')}<b>Metas con premio</b><span>${(C.METAS||[]).slice(0,4).map(m => `${m.n} trabajos: ${soles(m.bono)}`).join(' · ')}</span></div></div>
    <div class="section-h"><h2>Recargar saldo</h2><small>Con Yape o Plin</small></div>
    <div class="plans">${(C.RECARGAS||[]).map(p => `<div class="plan ${p.top?'top':''}">${p.nota?`<span class="flag">${esc(p.nota)}</span>`:''}<b style="font-size:18px">${esc(p.nombre)}</b>
      <div class="big">${soles(p.saldo)}<small> de saldo</small></div><span class="note">Alcanza para trabajos por ~${soles(Math.floor(p.saldo / (C.COMISION || .07)))}</span>
      <button class="btn ${p.top?'':'ghost'}" data-rec="${p.id}">Recargar ${soles(p.precio)}</button></div>`).join('')}</div>
    ${w.movs && w.movs.length ? `<div class="section-h"><h2>Movimientos</h2></div><div class="list">${w.movs.map(m => `<div class="row-item"><span class="ic-round">${I({recarga:'plus',retencion:'lock',devolucion:'back',cobro:'check',bono:'trophy'}[m.tipo]||'key')}</span><div class="info"><b>${esc(m.txt)}</b><br><span class="note">${new Date(m.ts).toLocaleString('es-PE', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}</span></div><b class="${m.monto>0?'ok-t':''}">${m.monto ? (m.monto > 0 ? '+' : '–') + soles(Math.abs(m.monto)) : ''}</b></div>`).join('')}</div>` : ''}
    <div id="saldoExtra"></div>
    <p class="note" style="margin-top:18px">Para los clientes, pedir cotizaciones y agendar es gratis. El saldo solo lo usa quien ofrece servicios.</p>
    ${legal()}</div>`;
  $$('[data-rec]').forEach(b => b.onclick = () => { const p = C.RECARGAS.find(x => x.id === b.dataset.rec); if (requireLogin(() => go('planes'), 'Inicia sesión para recargar')) comprar(p); });
  pintarSaldoExtra();
};
// ==== /v11 ====


// ==== v12: zonas, horario, referidos, bloqueos, logros, comprobantes, reclamos (admin) y Google ====
const DIAS_C = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
// Foto de Google si la hay; si no, el avatar ilustrado
function fotoU(u){ return u && u.photo && /^https:\/\//.test(u.photo) ? `<img class="gfoto" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : avatar(u); }
const H_OPC = Array.from({ length: 17 }, (_, k) => 6 + k);   // 6 am a 10 pm
const hTxt = h => h === 12 ? '12 m' : h < 12 ? `${h} am` : `${h - 12} pm`;
async function pintarProvExtra(){
  const box = $('#provExtra'); if (!box || !API.myZones) return;
  const [zonas, hor, st] = await Promise.all([API.myZones(), API.availability(), API.userStats()]);
  let selZ = new Set(zonas), H = {}; hor.forEach(r => { H[r.dia] = { desde: r.desde, hasta: r.hasta }; });
  const pinta = () => {
    box.innerHTML = `<div class="section-h"><h2>${I('pin')} Zonas donde atiendes</h2><small>${selZ.size ? `${selZ.size} ${selZ.size === 1 ? 'distrito' : 'distritos'}` : 'Tu distrito y hasta 10 km'}</small></div>
      <p class="note">Te llegan solicitudes solo de estos distritos. Si no marcas ninguno, usamos tu distrito y los que están a 10 km o menos.</p>
      <details class="zonas"><summary>${selZ.size ? [...selZ].slice(0, 6).map(esc).join(', ') + (selZ.size > 6 ? '…' : '') : 'Elegir distritos'}</summary>
        ${[['Lima Metropolitana', Object.keys(LIMA_D)], ['Callao', Object.keys(CALLAO_D)], ['Regiones', Object.keys(REGION_D)]].map(([g, L]) => `<span class="lbl">${g}</span><div class="chips wrap">${L.map(d => `<button class="chip" data-zona="${esc(d)}" aria-pressed="${selZ.has(d)}">${esc(d)}</button>`).join('')}</div>`).join('')}
        <div class="row" style="margin-top:10px"><button class="btn sm aji" id="zguarda">Guardar zonas</button><button class="btn sm line" id="zlimpia">Quitar todas</button></div></details>
      <div class="section-h"><h2>${I('clock')} Tu horario de atención</h2><small>Los clientes solo pueden agendar en estas horas</small></div>
      <div class="horario">${[1,2,3,4,5,6,0].map(d => { const on = !!H[d]; return `<div class="hrow ${on?'':'off'}"><label class="check"><input type="checkbox" data-hd="${d}" ${on?'checked':''}> ${DIAS_C[d]}</label>
        <select data-hdes="${d}" ${on?'':'disabled'} aria-label="Desde">${H_OPC.map(h => `<option value="${h}" ${(H[d]||{desde:8}).desde===h?'selected':''}>${hTxt(h)}</option>`).join('')}</select><span>a</span>
        <select data-hhas="${d}" ${on?'':'disabled'} aria-label="Hasta">${H_OPC.map(h => `<option value="${h}" ${(H[d]||{hasta:18}).hasta===h?'selected':''}>${hTxt(h)}</option>`).join('')}</select></div>`; }).join('')}</div>
      <button class="btn sm aji" id="hguarda" style="margin-top:10px">Guardar horario</button>
      ${st.tasaCot != null ? `<p class="note" style="margin-top:14px">${I('quote')} Te eligieron en <b>${st.tasaCot}%</b> de tus cotizaciones (${st.cotAceptadas} de ${st.cotEnviadas}).</p>` : ''}`;
    $$('[data-zona]').forEach(b => b.onclick = () => { const d = b.dataset.zona; selZ.has(d) ? selZ.delete(d) : selZ.add(d); b.setAttribute('aria-pressed', selZ.has(d)); });
    $('#zguarda').onclick = run(async () => { await API.setZones([...selZ]); toast('Zonas guardadas'); pinta(); });
    $('#zlimpia').onclick = run(async () => { selZ = new Set(); await API.setZones([]); toast('Usaremos tu distrito y hasta 10 km'); pinta(); });
    $$('[data-hd]').forEach(c => c.onchange = () => { const d = +c.dataset.hd; if (c.checked) H[d] = { desde: 8, hasta: 18 }; else delete H[d]; pinta(); });
    $('#hguarda').onclick = run(async () => { const rows = Object.keys(H).map(d => ({ dia: +d, desde: +$(`[data-hdes="${d}"]`).value, hasta: +$(`[data-hhas="${d}"]`).value }));
      if (rows.some(r => r.hasta <= r.desde)) return toast('La hora de salida debe ser después de la de entrada'); if (!rows.length) return toast('Marca al menos un día');
      await API.setAvailability(rows); toast('Horario guardado'); });
  };
  pinta();
}
async function pintarCuentaExtra(){
  const box = $('#cuentaExtra'); if (!box || !API.myReferral || !S.user) return;
  const [rf, bl] = await Promise.all([API.myReferral().catch(() => null), API.myBlocks().catch(() => [])]);
  const link = rf ? location.origin + location.pathname + '?ref=' + rf.code : '';
  setTimeout(pintarRecompensas, 0);
  box.innerHTML = `<div id="recBox"></div><div id="presEdit"></div>${rf ? `<div class="panel invita"><div><b>${I('trophy')} Invita y gana S/ 5</b><span class="note">Cuando alguien que invitaste termina su primer trabajo en SaveDay, te regalamos S/ 5 de saldo.</span></div>
      <div class="codigo"><span>Tu código</span><b>${esc(rf.code)}</b></div>
      <div class="row"><button class="btn sm aji" id="rcopy">${I('copy')} Copiar enlace</button><span class="note">${rf.invitados} ${rf.invitados === 1 ? 'invitado' : 'invitados'} · ganaste ${soles(rf.ganado)}</span></div>
      ${rf.usado ? '' : `<div class="row"><input id="rcod" placeholder="¿Te invitaron? Escribe el código" maxlength="12" aria-label="Código de invitación"><button class="btn sm line" id="ruse">Usar código</button></div>`}</div>` : ''}
    <div class="section-h"><h2>${I('x')} Personas bloqueadas</h2></div>
    ${bl.length ? `<div class="list">${bl.map(x => `<div class="row-item">${av(x)}<div class="info"><b>${esc(x.name)}</b><br><span class="note">${esc(x.sub || '')}</span></div><button class="btn sm line" data-unb="${x.id}">Desbloquear</button></div>`).join('')}</div>`
      : '<p class="note">No has bloqueado a nadie. Puedes bloquear a alguien desde el chat: no podrá escribirte ni verá tus solicitudes.</p>'}`;
  const rc = $('#rcopy'); if (rc) rc.onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Enlace copiado'); } catch (e) { toast('Tu enlace: ' + link); } };
  const ru = $('#ruse'); if (ru) ru.onclick = run(async () => { await API.useReferral($('#rcod').value); toast('¡Código aplicado!'); pintarCuentaExtra(); });
  $$('[data-unb]').forEach(b => b.onclick = run(async () => { await API.unblock(b.dataset.unb); toast('Desbloqueado'); S.services = await API.listServices(); pintarCuentaExtra(); }));
}
async function bloquear(otro, despues){
  if (!await confirmar(`¿Bloquear a ${otro.name}? No podrá escribirte, no verá tus solicitudes y dejarás de verlo en SaveDay. Puedes desbloquearlo desde tu perfil.`, 'Bloquear')) return;
  await API.block(otro.id); S.services = await API.listServices(); toast(`Bloqueaste a ${otro.name.split(' ')[0]}`); despues && despues();
}
// Código de invitación que llega por enlace (?ref=CODIGO)
function refGuardado(v){ try { if (v) localStorage.setItem('saveday.ref', v); return localStorage.getItem('saveday.ref'); } catch (e) { return v || null; } }
(() => { const r = new URLSearchParams(location.search).get('ref'); if (r) refGuardado(r.toUpperCase()); })();

// ---------- Ingresar con Google ----------
// Con GOOGLE_CLIENT_ID en config.js se usa el botón oficial de Google (Google Identity Services).
// En Supabase el token se entrega a supabase.auth.signInWithIdToken; en el demo se crea la cuenta con el nombre, correo y foto de Google.
let gisP;
function cargarGIS(){ return gisP ||= new Promise((res, rej) => { if (window.google && google.accounts) return res(); const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = res; sc.onerror = () => rej(new Error('No se pudo cargar Google')); document.head.appendChild(sc); }); }
const leerJWT = t => { try { return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } };
async function alRecibirGoogle(resp){
  try { const p = leerJWT(resp.credential);
    if (API.signInGoogleIdToken) await API.signInGoogleIdToken(resp.credential, p); else await API.signInGoogleToken({ email: p.email, name: p.name, picture: p.picture });
    await loggedIn(); } catch (e) { toast(e.message, 'error'); }
}
async function prepararGoogle(){
  try { await cargarGIS(); google.accounts.id.initialize({ client_id: C.GOOGLE_CLIENT_ID, callback: alRecibirGoogle, ux_mode: 'popup', auto_select: false, itp_support: true });
    const box = $('#ggbox'); if (box) { box.innerHTML = '<div id="ggbtn"></div>'; google.accounts.id.renderButton($('#ggbtn'), { theme: document.documentElement.dataset.theme === 'dark' ? 'filled_black' : 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(360, box.clientWidth || 320) }); }
  } catch (e) { /* si Google no carga, queda el botón normal */ }
}
async function entrarConGoogle(){
  if (C.GOOGLE_CLIENT_ID) { try { await cargarGIS(); google.accounts.id.initialize({ client_id: C.GOOGLE_CLIENT_ID, callback: alRecibirGoogle }); google.accounts.id.prompt(); return; } catch (e) { return toast(e.message, 'error'); } }
  await API.signInGoogle();   // Supabase: redirige a Google
}

// ---------- Saldo: logros y comprobantes ----------
async function pintarSaldoExtra(){
  const box = $('#saldoExtra'); if (!box || !S.user || !API.achievements) return;
  const [ach, rec] = await Promise.all([API.achievements().catch(() => []), API.receipts().catch(() => [])]);
  box.innerHTML = `<div class="section-h"><h2>${I('trophy')} Logros</h2><small>Bonos de saldo por trabajos terminados</small></div>
    <div class="logros">${ach.map(m => `<div class="logro ${m.alcanzado?'ok':''}"><b>${m.n}</b><span>trabajos</span><small>${m.alcanzado ? '¡Logrado! +' + soles(m.bono) : `Te faltan ${m.faltan} · ${soles(m.bono)}`}</small></div>`).join('')}</div>
    <div class="section-h"><h2>${I('doc')} Comprobantes</h2><small>De tus recargas</small></div>
    ${rec.length ? `<div class="list">${rec.map(c => `<div class="row-item"><span class="ic-round">${I('doc')}</span><div class="info"><b>${esc(c.serie)}-${String(c.numero).padStart(6, '0')}</b> · ${esc(c.concepto || 'Recarga de saldo')}<br><span class="note">${new Date(c.ts).toLocaleDateString('es-PE')} · ${c.estado === 'emitido' ? 'Boleta emitida' : 'Boleta pendiente de emisión (se emite cuando tengamos RUC)'}</span></div><b>${soles(c.monto)}</b></div>`).join('')}</div>`
      : '<p class="note">Cuando recargues saldo, aquí aparece el comprobante de cada pago.</p>'}`;
}

// ---------- Reclamos en el panel del equipo ----------
async function pintarReclamosAdmin(){
  const box = $('#reclamosAdmin'); if (!box || !API.claims) return;
  const L = await API.claims().catch(() => []);
  box.innerHTML = `<div class="section-h"><h2>Reclamos</h2><small>${L.filter(r => r.estado === 'abierto').length} abiertos · la comisión de esas citas está congelada</small></div>
    ${L.length ? `<div class="list">${L.map(r => `<div class="row-item"><div class="info"><b>${esc(CLAIM_TXT[r.motivo] || r.motivo)}</b> · ${esc(r.autor)} (${esc(r.rol)})<br><span class="note">${esc(r.cita.sub || '')} con ${esc(r.cita.proveedor || '')} · ${esc(r.cita.fecha || '')} ${esc(r.cita.slot || '')} · ${soles(r.cita.total || 0)}</span><br><span>${esc(r.detalle || '')}</span></div>
      ${r.estado === 'abierto' ? `<div class="row" style="flex:0 1 auto"><button class="btn sm aji" data-rfav="cliente" data-rid="${r.id}">A favor del cliente</button><button class="btn sm line" data-rfav="proveedor" data-rid="${r.id}">A favor del proveedor</button></div>` : `<span class="pill ${r.estado === 'a_favor_cliente' ? 'bad' : 'ok'}">${r.estado === 'a_favor_cliente' ? 'Cliente' : 'Proveedor'}</span>`}</div>`).join('')}</div>`
      : '<div class="empty" style="padding:18px">No hay reclamos.</div>'}`;
  $$('[data-rfav]').forEach(b => b.onclick = run(async () => { await API.resolveClaim(b.dataset.rid, b.dataset.rfav, b.dataset.rfav === 'cliente' ? 'No se realizó el servicio' : 'El servicio se realizó'); toast('Reclamo resuelto'); pintarReclamosAdmin(); }));
}
// ==== /v12 ====

// Categorías desde la base (si existen allí, mandan sobre las de la app: nombres, subcategorías, activas)
(async () => { try { const cs = API.categories && await API.categories(); if (!cs || !cs.length) return;
  cs.forEach(c => { const k = CATS.find(x => x.id === c.id); if (k) { k.name = c.name || k.name; if (c.subs && c.subs.length) k.subs = c.subs; } else CATS.push({ id: c.id, name: c.name, desc: '', icon: c.icon || 'spark', color: c.color || '#64748B', subs: c.subs || [] }); });
  for (let i = CATS.length - 1; i >= 0; i--) if (!cs.some(c => c.id === CATS[i].id)) CATS.splice(i, 1);
} catch (e) {} })();

// ---------- Aviso de versión nueva (evita quedarse con una versión vieja guardada en el navegador) ----------
(async () => { try {
  const actual = ((document.querySelector('script[src*="app.js"]') || {}).src || '').match(/v=(\w+)/);
  if (!actual || location.protocol === 'file:') return;
  const html = await fetch('index.html?x=' + Date.now(), { cache: 'no-store' }).then(r => r.text());
  const nueva = (html.match(/app\.js\?v=(\w+)/) || [])[1];
  if (nueva && nueva !== actual[1]) { const b = document.createElement('div'); b.className = 'nueva-ver';
    b.innerHTML = `<span>Hay una versión nueva de SaveDay.</span><button class="btn sm aji">Actualizar</button>`; document.body.appendChild(b);
    b.querySelector('button').onclick = () => { location.href = location.pathname + '?v=' + nueva + location.hash; }; }
} catch (e) {} })();

// ---------------- Inicio de la app ----------------
$('#home').onclick = () => { S.cat = S.sub = S.filter = null; S.q = S.dist = ''; go('inicio'); };
$('#wallet').onclick = () => go('planes');
window.addEventListener('saveday:auth', () => refreshUser());
(() => { const q = new URLSearchParams(location.search).get('paleta'); if (q && PALETAS.some(p => p[0] === q)) aplicarPaleta(q); else document.documentElement.dataset.palette = paletaActual(); })();
(async () => { await refreshUser(); if (tocaPortada()) S.view = 'portada'; render(); recordar(); setInterval(recordar, 60e3); })();
async function recordar(){ if (!S.user || !API.runReminders || API.mode !== 'demo') return; try { const n = await API.runReminders(); if (n) renderNav(); } catch (e) {} }
// Botón de tema en la barra superior
(() => { const b = document.getElementById('themeBtn'); if (!b) return; aplicarTema(temaActual()); b.onclick = () => { const r = document.documentElement; const oscuro = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); aplicarTema(oscuro ? 'claro' : 'oscuro'); }; })();

// ===================== v14: cuenta segura, soporte, correos, PDF y panel de control =====================
async function pintarSeguridad(){
  const box = $('#seguridad'); if (!box || !S.user) return; const u = S.user;
  const tk = API.myTickets ? await API.myTickets().catch(() => []) : [];
  const abiertos = tk.filter(t => ['abierto', 'en_proceso'].includes(t.estado)).length;
  box.innerHTML = `<div class="section-h"><h2>${I('lock')} Seguridad y cuenta</h2></div>
    <div class="seglist">
      <div class="segitem ok">${I('user')}<div><b>Usuario</b><span>${esc(u.email)}</span></div></div>
      <div class="segitem ${u.dni ? 'ok' : 'warn'}">${I('idcard')}<div><b>DNI</b><span>${u.dni ? esc(u.dni) + ' · registrado, una cuenta por persona' : 'Sin registrar: lo necesitas para ofrecer servicios y recibir bonos'}</span></div>${u.dni ? '' : '<button class="btn sm aji" id="sgd">Registrar</button>'}</div>
      <div class="segitem">${I('key')}<div><b>Contraseña</b><span>${u.google ? 'Crea una para entrar también desde la app de Android' : 'Cámbiala si crees que alguien la conoce'}</span></div><button class="btn sm line" id="sgc">${u.google ? 'Crear' : 'Cambiar'}</button></div>
      <div class="segitem">${I('chat')}<div><b>Ayuda y soporte</b><span>${tk.length ? `${tk.length} ${tk.length === 1 ? 'ticket' : 'tickets'}${abiertos ? ` · ${abiertos} abierto${abiertos > 1 ? 's' : ''}` : ''}` : 'Escríbenos si algo salió mal'}</span></div><button class="btn sm line" id="sgt">Abrir</button></div>
    </div>`;
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('sgt', () => soporte());
  on('sgd', () => { openModal(`<div class="pad"><h2>Registra tu DNI</h2><p class="note">Una cuenta por persona: así nadie se aprovecha de los bonos. Lo guardamos cifrado y solo se muestran los últimos 3 dígitos.</p>
      <div class="field"><label for="ddn">DNI</label><input id="ddn" inputmode="numeric" maxlength="8"></div><button class="btn big aji" id="ddok">Guardar</button></div>`);
    $('#ddn').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8); };
    $('#ddok').onclick = run(async () => { await API.registerDni($('#ddn').value); close(); await refreshUser(); toast('DNI registrado'); render(); }); });
  on('sgc', () => { 
    openModal(`<div class="pad"><h2>${u.google ? 'Crea tu contraseña' : 'Cambiar contraseña'}</h2>${u.google ? '' : '<div class="field"><label for="ca1">Contraseña actual</label><input id="ca1" type="password" autocomplete="current-password"></div>'}
      <div class="field"><label for="ca2">Nueva contraseña</label><input id="ca2" type="password" autocomplete="new-password"><span class="note">8 caracteres o más, con letras y números.</span></div><button class="btn big aji" id="caok">Guardar</button></div>`);
    $('#caok').onclick = run(async () => { const nv = $('#ca2').value; if (nv.length < 8 || !/[a-z]/i.test(nv) || !/\d/.test(nv)) return toast('Usa 8 caracteres o más, con letras y números'); await API.changePassword(($('#ca1') || {}).value || '', $('#ca2').value); close(); toast('Contraseña actualizada'); }); });
}
// Resumen membretado de la cita: se abre el diálogo de impresión para guardarlo como PDF
function imprimirDoc(html){
  const f = document.createElement('iframe'); f.className = 'printframe'; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f);
  f.srcdoc = html; f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { const w = window.open(); if (w) { w.document.write(html); w.document.close(); w.print(); } } setTimeout(() => f.remove(), 60e3); };
}
function resumenCita(b){ if (!b || !window.Correo) return;
  const est = (ESTADO_CITA[b.status] || [b.status])[0];
  imprimirDoc(Correo.documento({ titulo: 'Resumen de cita', numero: 'SD-' + String(b.id).slice(-6).toUpperCase(),
    partes: [[b.iAmProvider ? 'Cliente' : 'Quién atiende', b.other ? b.other.name : ''], [b.iAmProvider ? 'Quién atiende' : 'Cliente', S.user.name]],
    filas: [['Servicio', (b.other && b.other.sub) || b.desc || ''], ['Detalle', b.desc || ''], ['Fecha', fechaLarga(b.date)], ['Hora', b.slot], ['Distrito', b.dist || ''], ['Monto acordado', soles(b.total)],
      b.iAmProvider && b.fee ? ['Comisión SaveDay (7%)', soles(b.fee) + ' · ' + ({ retenida: 'retenida', cobrada: 'cobrada', devuelta: 'devuelta', penalidad: 'penalidad' }[b.feeStatus] || '')] : null, ['Estado', est]],
    nota: b.status === 'terminada' ? 'Servicio terminado' : 'Cita ' + est.toLowerCase() })); }
// ---------- Ayuda y soporte: tickets ----------
const TIPO_TK = { cuenta: 'Mi cuenta o acceso', pago: 'Pagos y saldo', cita: 'Una cita o un trabajo', seguridad: 'Seguridad o fraude', sugerencia: 'Sugerencia', otro: 'Otro tema' };
const EST_TK = { abierto: ['warn', 'Abierto'], en_proceso: ['', 'En proceso'], resuelto: ['ok', 'Resuelto'], cerrado: ['', 'Cerrado'] };
async function soporte(){
  if (!requireLogin(() => soporte(), 'Inicia sesión para escribirnos')) return;
  const L = await API.myTickets();
  openModal(`<div class="pad"><h2>Ayuda y soporte</h2><p class="note">Respondemos en menos de 24 horas hábiles. Si es un problema con una cita, también puedes reportarlo desde la cita.</p>
    <button class="btn aji" id="tknew">${I('plus')} Nuevo ticket</button>
    ${L.length ? `<div class="list" style="margin-top:14px">${L.map(t => `<button class="row-item" data-tk="${t.id}"><span class="ic-round">${I('chat')}</span><div class="info"><b>#${t.numero} · ${esc(t.asunto)}</b><br><span class="note">${esc(TIPO_TK[t.tipo] || t.tipo)} · ${esc((t.ultimo || {}).equipo ? 'Respondió el equipo' : 'Esperando respuesta')}</span></div><span class="pill ${EST_TK[t.estado][0]}">${EST_TK[t.estado][1]}</span></button>`).join('')}</div>` : '<div class="empty" style="margin-top:14px">Aún no tienes tickets.</div>'}</div>`);
  $('#tknew').onclick = () => nuevoTicket(); $$('[data-tk]').forEach(b => b.onclick = () => verTicket(b.dataset.tk));
}
function nuevoTicket(pre = {}){
  openModal(`<div class="pad"><h2>Nuevo ticket</h2>
    <div class="field"><label for="tkt">Tema</label><select id="tkt">${Object.entries(TIPO_TK).map(([k, v]) => `<option value="${k}" ${pre.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="field"><label for="tka">Asunto</label><input id="tka" maxlength="120" value="${esc(pre.asunto || '')}" placeholder="Ej.: No me llega el código de confirmación"></div>
    <div class="field"><label for="tkm">Cuéntanos qué pasó</label><textarea id="tkm" rows="5" maxlength="2000" placeholder="Qué intentabas hacer, qué viste y cuándo pasó."></textarea></div>
    <p class="note">Nunca te pediremos tu contraseña ni códigos.</p>
    <div class="wz-foot"><button class="btn line" id="tkx">Cancelar</button><button class="btn aji" id="tkok">${I('send')} Enviar</button></div></div>`);
  $('#tkx').onclick = () => soporte();
  $('#tkok').onclick = run(async () => { const id = await API.createTicket({ tipo: $('#tkt').value, asunto: $('#tka').value, mensaje: protegerTexto($('#tkm').value).texto, bookingId: pre.bookingId });
    toast('Ticket enviado. Te avisamos aquí en la app.'); verTicket(id); });
}
let tkPoll;
async function verTicket(id){
  const pintar = async () => { const t = await API.ticket(id); if (!t) return; const adm = S.user && S.user.role === 'admin'; const box = $('#tkbox');
    const html = `<div class="tkhead"><div><b>#${t.numero} · ${esc(t.asunto)}</b><br><span class="note">${esc(TIPO_TK[t.tipo] || t.tipo)}${adm ? ` · ${esc(t.usuario)} (${esc(t.email || '')}) · prioridad ${esc(t.prioridad)}` : ''}</span></div><span class="pill ${EST_TK[t.estado][0]}">${EST_TK[t.estado][1]}</span></div>
      <div class="msgs tkmsgs">${t.msgs.map(m => `<div class="bub ${m.equipo === adm ? 'mio' : ''} ${m.equipo ? 'equipo' : ''}"><small><b>${esc(m.autor)}</b></small>${esc(m.texto)}<small>${new Date(m.ts).toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')}</div>
      ${t.estado !== 'cerrado' ? `<form class="send" id="tkf"><input id="tkr" autocomplete="off" placeholder="${adm ? 'Responder como equipo…' : 'Escribe un mensaje…'}" aria-label="Mensaje"><button class="btn" aria-label="Enviar">${I('send')}</button></form>` : ''}
      ${adm ? `<div class="row" style="margin-top:10px">${['en_proceso', 'resuelto', 'cerrado'].filter(e => e !== t.estado).map(e => `<button class="btn sm line" data-tkst="${e}">Marcar ${EST_TK[e][1].toLowerCase()}</button>`).join('')}</div>` : ''}`;
    if (!box) { openModal(`<div class="pad"><button class="link" id="tkback">${I('back')} ${adm ? 'Tickets' : 'Mis tickets'}</button><div id="tkbox">${html}</div></div>`); $('#tkback').onclick = () => { clearInterval(tkPoll); adm ? (close(), (S.admTab = 'tickets', render())) : soporte(); }; }
    else { const inp = $('#tkr'); const v = inp ? inp.value : ''; box.innerHTML = html; if ($('#tkr')) $('#tkr').value = v; }
    const m = $('.tkmsgs'); if (m) m.scrollTop = m.scrollHeight;
    const f = $('#tkf'); if (f) f.onsubmit = run(async e => { e.preventDefault(); const tx = $('#tkr').value.trim(); if (!tx) return; $('#tkr').value = ''; await API.replyTicket(id, protegerTexto(tx).texto); pintar(); });
    $$('[data-tkst]').forEach(b => b.onclick = run(async () => { await API.setTicketStatus(id, b.dataset.tkst); toast('Ticket actualizado'); pintar(); }));
  };
  await pintar(); clearInterval(tkPoll); tkPoll = setInterval(() => { if (!$('#tkbox')) return clearInterval(tkPoll); pintar(); }, 3000);
}
// ---------- Panel de control del equipo ----------
async function panelControl(){
  const tab = S.admTab || 'resumen';
  const TABS = [['resumen', 'chart', 'Resumen'], ['rendimiento', 'pulse', 'Día, semana, mes'], ['reclamos', 'shield', 'Reclamos'], ['empresas', 'idcard', 'Empresas'], ['tickets', 'chat', 'Tickets'], ['libro', 'book', 'Libro de reclamaciones'], ['presentaciones', 'video', 'Presentaciones'], ['usuarios', 'users', 'Usuarios'], ['alertas', 'flag', 'Alertas'], ['revision', 'idcard', 'Pagos e identidades']];
  const barra = () => `<div class="admtabs" role="tablist">${TABS.map(([k, ic, n]) => `<button role="tab" data-adm="${k}" aria-selected="${k === tab}">${I(ic)} ${n}</button>`).join('')}</div>`;
  const bindBarra = () => $$('[data-adm]').forEach(b => b.onclick = () => { S.admTab = b.dataset.adm; render(); });
  if (tab === 'revision') { await panelRevision(); const pg = $('#app .page'); pg.insertAdjacentHTML('afterbegin', `<h1>Panel de control</h1>${barra()}`); bindBarra(); return; }
  const base = c => { $('#app').innerHTML = `<div class="page" style="max-width:1040px"><h1>Panel de control</h1>${barra()}<div id="admc">${c}</div>${tab === 'resumen' ? accountFoot() : ''}</div>`; bindBarra(); if (tab === 'resumen') bindFoot(); };
  if (tab === 'resumen') { const o = await API.adminOverview(); const al = (await API.adminAlerts()).slice(0, 5);
    const K = [['users', o.usuarios, 'Usuarios', `+${o.nuevos7} en 7 días`], ['idcard', o.verifPend, 'Identidades por revisar', ''], ['cal', o.citasActivas, 'Citas activas', `${o.citasHoy} hoy`],
      ['quote', o.cotizaciones24, 'Cotizaciones 24 h', `${o.solicitudes24} solicitudes`], ['key', soles(o.comisionesMes), 'Comisiones del mes', 'trabajos terminados'], ['shield', o.reclamosAbiertos, 'Reclamos abiertos', ''], ['chat', o.ticketsAbiertos, 'Tickets abiertos', ''], ['flag', o.alertas, 'Alertas antifraude', '']];
    base(`<div class="kpis admk">${K.map(([ic, v, l, sub], i) => `<button class="kpi" data-kgo="${['usuarios','revision','resumen','resumen','resumen','reclamos','tickets','alertas'][i]}"><span class="ic-round">${I(ic)}</span><b>${v}</b><span>${l}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`).join('')}</div>
      <div class="section-h"><h2>Atender primero</h2></div>
      ${al.length || o.reclamosAbiertos || o.ticketsAbiertos ? `<div class="list">${o.reclamosAbiertos ? `<button class="row-item" data-kgo="reclamos"><span class="ic-round">${I('shield')}</span><div class="info"><b>${o.reclamosAbiertos} reclamo(s) por resolver</b><br><span class="note">La comisión y el cierre automático quedan congelados hasta resolver.</span></div></button>` : ''}
        ${o.ticketsAbiertos ? `<button class="row-item" data-kgo="tickets"><span class="ic-round">${I('chat')}</span><div class="info"><b>${o.ticketsAbiertos} ticket(s) abiertos</b><br><span class="note">Meta: responder en menos de 24 horas hábiles.</span></div></button>` : ''}
        ${al.map(a => `<button class="row-item" data-kgo="alertas"><span class="ic-round">${I('flag')}</span><div class="info"><b>${esc(ALERTA_TXT[a.tipo] || a.tipo)}</b><br><span class="note">${esc(a.texto)}</span></div></button>`).join('')}</div>` : '<div class="empty">Todo en orden.</div>'}`);
    $$('[data-kgo]').forEach(b => b.onclick = () => { S.admTab = b.dataset.kgo; render(); }); return; }
  if (tab === 'reclamos') { base('<div id="reclamosAdmin"></div>'); return pintarReclamosAdmin2(); }
  if (tab === 'rendimiento') { base('<div id="rendBox"></div>'); return pintarRendimiento(); }
  if (tab === 'empresas') { base('<div id="empBox"></div>'); return pintarEmpresasAdmin(); }
  if (tab === 'tickets') { const L = await API.allTickets(); const f = S.tkFiltro || 'abiertos'; const V = L.filter(t => f === 'todos' || (f === 'abiertos' ? ['abierto', 'en_proceso'].includes(t.estado) : t.estado === f));
    base(`<div class="chips">${[['abiertos', 'Abiertos'], ['resuelto', 'Resueltos'], ['cerrado', 'Cerrados'], ['todos', 'Todos']].map(([k, n]) => `<button class="chip" data-tkf="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>
      ${V.length ? `<div class="list">${V.sort((a, b) => (b.prioridad === 'alta') - (a.prioridad === 'alta') || b.upd - a.upd).map(t => `<button class="row-item" data-tk="${t.id}"><span class="ic-round">${I('chat')}</span><div class="info"><b>#${t.numero} · ${esc(t.asunto)}</b> ${t.prioridad === 'alta' ? '<span class="pill bad">Alta</span>' : ''}<br><span class="note">${esc(t.usuario)} · ${esc(TIPO_TK[t.tipo] || t.tipo)} · ${esc((t.ultimo || {}).equipo ? 'Esperando al usuario' : 'Esperando al equipo')}</span></div><span class="pill ${EST_TK[t.estado][0]}">${EST_TK[t.estado][1]}</span></button>`).join('')}</div>` : '<div class="empty">No hay tickets aquí.</div>'}`);
    $$('[data-tkf]').forEach(b => b.onclick = () => { S.tkFiltro = b.dataset.tkf; render(); }); $$('[data-tk]').forEach(b => b.onclick = () => verTicket(b.dataset.tk)); return; }
  if (tab === 'usuarios') { const L = await API.adminUsers(S.admQ || '');
    base(`<div class="field"><input id="admq" placeholder="Buscar por nombre o correo" value="${esc(S.admQ || '')}" aria-label="Buscar usuario"></div>
      <div class="tabla-wrap"><table class="tabla"><thead><tr><th>Usuario</th><th>Rol</th><th>Correo</th><th>DNI</th><th>Señales</th><th></th></tr></thead><tbody>
      ${L.map(x => `<tr class="${x.suspended ? 'susp' : ''}"><td><b>${esc(x.name)}</b><br><span class="note">${esc(x.email)}</span></td><td>${esc(x.role)}</td><td>${x.emailOk ? '<span class="pill ok">Confirmado</span>' : '<span class="pill warn">Pendiente</span>'}</td>
        <td>${x.dni ? esc(x.dni) : '<span class="pill warn">Sin DNI</span>'}</td><td class="note">${[x.strikes ? x.strikes + ' intentos de contacto' : '', x.cancelaciones ? x.cancelaciones + ' cancelaciones' : '', x.comparteEquipo ? 'comparte equipo con ' + x.comparteEquipo : ''].filter(Boolean).join(' · ') || '—'}</td>
        <td>${x.role === 'admin' ? '' : `<button class="btn sm ${x.suspended ? 'line' : 'ghost danger'}" data-susp="${x.id}" data-on="${x.suspended ? 0 : 1}">${x.suspended ? 'Reactivar' : 'Suspender'}</button>`}</td></tr>`).join('')}</tbody></table></div>`);
    const q = $('#admq'); let t0; q.oninput = () => { clearTimeout(t0); t0 = setTimeout(() => { S.admQ = q.value; render().then(() => { const z = $('#admq'); z.focus(); z.setSelectionRange(z.value.length, z.value.length); }); }, 350); };
    $$('[data-susp]').forEach(b => b.onclick = run(async () => { const on = b.dataset.on === '1'; let mot = '';
      if (on) { mot = await pedirTexto('Motivo de la suspensión', 'Ej.: comparte teléfonos de forma reiterada'); if (mot == null) return; }
      await API.suspendUser(b.dataset.susp, on, mot); toast(on ? 'Cuenta suspendida' : 'Cuenta reactivada'); render(); }));
    return; }
  if (tab === 'alertas') { const L = await API.adminAlerts(); const au = API.audit ? await API.audit() : [];
    base(`<p class="note">Señales para revisar a mano: no bloquean solas. Un mismo equipo con varias cuentas, intentos con un DNI ya registrado, quienes intentan pasar su teléfono o cancelan seguido.</p>
      ${L.length ? `<div class="list">${L.map(a => `<div class="row-item"><span class="ic-round">${I('flag')}</span><div class="info"><b>${esc(ALERTA_TXT[a.tipo] || a.tipo)}</b><br><span class="note">${esc(a.texto)}</span></div></div>`).join('')}</div>` : '<div class="empty">Sin alertas.</div>'}
      <div class="section-h"><h2>Registro de acciones del equipo</h2></div>${au.length ? `<div class="list">${au.map(a => `<div class="row-item"><div class="info"><b>${esc(a.porN)}</b> ${a.accion === 'suspender' ? 'suspendió' : 'reactivó'} a <b>${esc(a.usuarioN)}</b><br><span class="note">${new Date(a.ts).toLocaleString('es-PE')} ${a.motivo ? '· ' + esc(a.motivo) : ''}</span></div></div>`).join('')}</div>` : '<p class="note">Aún no hay acciones.</p>'}`); return; }
  if (tab === 'presentaciones') { base('<div id="presAdm"></div>'); return pintarPresAdmin(); }
  if (tab === 'libro') { base('<div id="libroAdm"></div>'); return pintarLibroAdmin(); }

}
const ALERTA_TXT = { dispositivo: 'Varias cuentas en un mismo equipo', dni_repetido: 'DNI ya registrado', contacto: 'Intenta compartir su contacto', cancelaciones: 'Cancela seguido' };
function pedirTexto(titulo, ph){ return new Promise(res => { openModal(`<div class="pad"><h2>${esc(titulo)}</h2><div class="field"><input id="ptx" maxlength="200" placeholder="${esc(ph || '')}"></div><div class="wz-foot"><button class="btn line" id="ptno">Cancelar</button><button class="btn aji" id="ptsi">Confirmar</button></div></div>`);
  $('#ptno').onclick = () => { close(); res(null); }; $('#ptsi').onclick = () => { const v = $('#ptx').value.trim(); if (!v) return toast('Escribe el motivo'); close(); res(v); }; }); }
// ---------- Buscar otra dirección en el mapa del pedido (OpenStreetMap Nominatim) ----------
async function buscarDireccion(q){
  const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=pe&limit=6&accept-language=es&addressdetails=0&q=' + encodeURIComponent(q);
  const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('No pudimos buscar ahora. Mueve el pin a mano.');
  return (await r.json()).map(x => ({ nombre: x.display_name, lat: +x.lat, lng: +x.lon }));
}

window.addEventListener('saveday:recovery', () => nuevaClave());


// ===================== v15: hora escrita, empresas, avisos, reseñas, rendimiento, reclamos v2 y seguridad =====================
function horaTxtMin(v){ const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); if (!m) return v || ''; const h = +m[1], mi = m[2]; const t = h === 0 ? '12' : h > 12 ? String(h - 12) : String(h); return `${t}${mi !== '00' ? ':' + mi : ''} ${h < 12 ? 'am' : h === 12 && mi === '00' ? 'm' : 'pm'}`; }
function rucValido(r){ r = String(r || ''); if (!/^(10|15|17|20)\d{9}$/.test(r)) return false; const W = [5,4,3,2,7,6,5,4,3,2]; let t = 0; for (let i = 0; i < 10; i++) t += +r[i] * W[i]; let d = 11 - (t % 11); if (d === 10) d = 0; if (d === 11) d = 1; return d === +r[10]; }
async function pintarSeguridadExtra(){
  const L = $('#seguridad .seglist'); if (!L || !S.user) return; const u = S.user;
  const [emp, devs] = await Promise.all([u.tipo === 'empresa' && API.myCompany ? API.myCompany().catch(() => null) : null, API.myDevices ? API.myDevices().catch(() => []) : []]);
  const EST = { sin_documentos: ['warn', 'Falta subir documentos'], pendiente: ['', 'En revisión'], aprobada: ['ok', 'Empresa verificada'], rechazada: ['bad', 'Rechazada: revisa la nota'] };
  L.insertAdjacentHTML('beforeend', `${emp ? `<div class="segitem ${emp.estado === 'aprobada' ? 'ok' : 'warn'}">${I('idcard')}<div><b>${esc(emp.razon)}</b><span>RUC ${esc(emp.ruc)} · ${EST[emp.estado][1]}${emp.nota ? ' · ' + esc(emp.nota) : ''}</span></div>${emp.estado === 'aprobada' ? '' : `<button class="btn sm aji" id="sgemp">${emp.estado === 'pendiente' ? 'Ver' : 'Subir documentos'}</button>`}</div>` : ''}
    <div class="segitem">${I('phone')}<div><b>Equipos con tu cuenta</b><span>${devs.length} ${devs.length === 1 ? 'equipo' : 'equipos'}</span></div><button class="btn sm line" id="sgdev">Cerrar en todos</button></div>
    <div class="segitem">${I('doc')}<div><b>Mis datos</b><span>Descarga todo lo que guardamos de ti (Ley 29733)</span></div><button class="btn sm line" id="sgexp">Descargar</button></div>
    <div class="segitem warn">${I('trash')}<div><b>Eliminar mi cuenta</b><span>Se borran tus datos personales; no se puede deshacer</span></div><button class="btn sm ghost danger" id="sgdel">Eliminar</button></div>`);
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('sgemp', () => subirEmpresa(emp));
  on('sgdev', run(async () => { if (!await confirmar('Se cerrará tu sesión en todos los equipos, incluido este.', 'Cerrar en todos')) return; await API.signOutAll(); await refreshUser(); go('inicio'); toast('Sesión cerrada en todos tus equipos'); }));
  on('sgexp', run(async () => { const d = await API.exportMyData(); const url = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'mis-datos-saveday.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5e3); toast('Descargamos tus datos'); }));
  on('sgdel', () => { openModal(`<div class="pad"><h2>Eliminar mi cuenta</h2><p>Se borrarán tu nombre, correo, fotos y anuncios. Guardamos solo lo que la ley exige sobre citas y pagos, sin tus datos personales. <b>No se puede deshacer.</b></p>
      <div class="field"><label for="delc">Escribe ELIMINAR para confirmar</label><input id="delc" autocomplete="off"></div><div class="wz-foot"><button class="btn line" id="delno">Cancelar</button><button class="btn danger" id="delok">Eliminar mi cuenta</button></div></div>`);
    $('#delno').onclick = close; $('#delok').onclick = run(async () => { await API.deleteAccount($('#delc').value); close(); await refreshUser(); go('inicio'); toast('Eliminamos tu cuenta'); }); });
}
function subirEmpresa(emp){
  const F = {};
  openModal(`<div class="pad"><h2>Verifica tu empresa</h2><p class="note">${esc(emp.razon)} · RUC ${esc(emp.ruc)}. Revisamos en SUNAT que esté <b>activa y habida</b> y que el representante tenga poder vigente.</p>
    <ol class="pasosv"><li><b>Ficha RUC</b> (PDF o foto) descargada de SUNAT</li><li><b>Vigencia de poder</b> de SUNARP con menos de 30 días</li><li>El representante pasa la verificación de identidad (DNI y selfie)</li></ol>
    <div class="field"><label for="ef1">Ficha RUC</label><input type="file" id="ef1" accept="image/*,application/pdf"></div>
    <div class="field"><label for="ef2">Vigencia de poder</label><input type="file" id="ef2" accept="image/*,application/pdf"></div>
    <div class="field"><label for="erub">Actividad principal</label><input id="erub" maxlength="80" placeholder="Ej.: Servicios de limpieza y mantenimiento"></div>
    <button class="btn big aji" id="eok" ${emp.estado === 'pendiente' ? 'disabled' : ''}>${emp.estado === 'pendiente' ? 'Ya enviaste: estamos revisando' : 'Enviar para revisión'}</button></div>`);
  ['ef1', 'ef2'].forEach(k => $('#' + k).onchange = run(async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 5e6) return toast('El archivo pesa más de 5 MB'); F[k] = /^image\//.test(f.type) ? await achicarFoto(f, 1400, .8) : await readFile(f); }));
  $('#eok').onclick = run(async () => { if (!F.ef1 || !F.ef2) return toast('Sube los dos documentos'); await API.submitCompany({ ficha: F.ef1, poder: F.ef2, rubro: $('#erub').value.trim() }); close(); toast('Enviado. Te avisamos aquí en menos de 48 horas.'); render(); });
}
async function pintarResenas(){
  const box = $('#provExtra'); if (!box || !API.myReviews) return; const L = await API.myReviews().catch(() => []);
  box.insertAdjacentHTML('beforeend', `<div class="section-h"><h2>${I('star')} Reseñas que recibiste</h2><small>Responder con amabilidad mejora tu ranking</small></div>
    ${L.length ? `<div class="list">${L.slice(0, 10).map(r => `<div class="row-item rev-item"><div class="info"><b>${esc(r.author)}</b> · ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} <span class="note">${esc(r.date)}</span>${r.comment ? `<br>${esc(r.comment)}` : ''}
      ${r.respuesta ? `<div class="resp"><b>Tu respuesta</b>${esc(r.respuesta.texto)}</div>` : `<div class="row" style="margin-top:6px"><input data-rrin="${r.id}" maxlength="300" placeholder="Responder públicamente…" aria-label="Respuesta"><button class="btn sm line" data-rr="${r.id}">Responder</button></div>`}</div></div>`).join('')}</div>` : '<p class="note">Aún no tienes reseñas. Llegan cuando terminas trabajos.</p>'}`);
  $$('[data-rr]').forEach(b => b.onclick = run(async () => { const t = $(`[data-rrin="${b.dataset.rr}"]`).value; await API.replyReview(b.dataset.rr, t); toast('Respuesta publicada'); render(); }));
}
async function pintarReclamosAdmin2(){
  const box = $('#reclamosAdmin'); if (!box) return; const L = await API.claims().catch(() => []); const f = S.recFiltro || 'abiertos';
  const V = L.filter(r => f === 'todos' || (f === 'abiertos' ? r.estado === 'abierto' : r.estado !== 'abierto')).sort((a, b) => (a.estado === 'abierto') === (b.estado === 'abierto') ? ({ urgente: 0, alta: 1, normal: 2 }[a.prioridad] - { urgente: 0, alta: 1, normal: 2 }[b.prioridad]) || a.vence - b.vence : (a.estado === 'abierto' ? -1 : 1));
  const tipos = {}; L.forEach(r => { tipos[r.motivo] = (tipos[r.motivo] || 0) + 1; });
  const EST = { abierto: ['warn', 'Abierto'], a_favor_cliente: ['bad', 'A favor del cliente'], a_favor_proveedor: ['ok', 'A favor del proveedor'], parcial: ['', 'Monto ajustado'] };
  const plazo = r => { const h = Math.round((r.vence - Date.now()) / 36e5); return h >= 0 ? `vence en ${h} h` : `<b class="bad-t">vencido hace ${-h} h</b>`; };
  box.innerHTML = `<div class="chips">${[['abiertos', 'Abiertos'], ['resueltos', 'Resueltos'], ['todos', 'Todos']].map(([k, n]) => `<button class="chip" data-rf="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>
    <p class="note">Por tipo: ${Object.entries(tipos).map(([k, n]) => `${esc(CLAIM_TXT[k] || k)} (${n})`).join(' · ') || 'sin reclamos'}</p>
    ${V.length ? `<div class="list">${V.map(r => `<article class="panel recl"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>${esc(CLAIM_TXT[r.motivo] || r.motivo)}</b> <span class="pill ${SEV_TXT[r.prioridad][0]}">${SEV_TXT[r.prioridad][1]}</span> <span class="pill ${EST[r.estado][0]}">${EST[r.estado][1]}</span>
        <br><span class="note">Abrió ${esc(r.autor)} (${esc(r.rol)}) · ${esc(r.cita.sub || '')} · ${esc(r.cita.cliente || '')} con ${esc(r.cita.proveedor || '')} · ${esc(r.cita.fecha || '')} ${esc(r.cita.slot || '')} · ${soles(r.cita.total || 0)}${r.estado === 'abierto' ? ' · ' + plazo(r) : ''}</span></div>
        ${r.chatId ? `<button class="btn sm line" data-rchat="${r.chatId}">${I('chat')} Ver chat</button>` : ''}</div>
      <p>${esc(r.detalle || '')}</p>${r.evidencias.length ? `<div class="nfotos">${r.evidencias.map(u => `<button class="zoom" data-zoom="${esc(u)}"><img src="${esc(u)}" alt="Evidencia"></button>`).join('')}</div>` : ''}
      ${r.estado === 'abierto' ? `<div class="resolver" data-rid="${r.id}"><div class="row"><select data-rres aria-label="Resolución"><option value="cliente">A favor del cliente (se cancela, se devuelve la comisión)</option><option value="proveedor">A favor del proveedor (se cobra)</option><option value="parcial">Monto ajustado (se cobra sobre el nuevo monto)</option></select>
          <input data-rmon type="number" min="1" step="1" placeholder="Nuevo monto S/" hidden aria-label="Monto ajustado"></div>
        <div class="row"><select data-rsan aria-label="Sanción"><option value="ninguna">Sin sanción</option><option value="advertencia">Advertencia</option><option value="suspension">Suspender la cuenta</option></select><select data-rsa aria-label="A quién"><option value="proveedor">al proveedor</option><option value="cliente">al cliente</option></select></div>
        <input data-rnot maxlength="200" placeholder="Nota para ambas partes (obligatoria)" aria-label="Nota"><button class="btn sm aji" data-rok>Resolver</button></div>`
        : `<p class="note">Resolución: ${esc(r.nota || '')}${r.sancion ? ` · ${r.sancion.tipo} al ${r.sancion.a}` : ''}</p>`}</article>`).join('')}</div>` : '<div class="empty">No hay reclamos aquí.</div>'}`;
  $$('[data-rf]').forEach(b => b.onclick = () => { S.recFiltro = b.dataset.rf; pintarReclamosAdmin2(); });
  $$('[data-rchat]').forEach(b => b.onclick = () => abrirChat(b.dataset.rchat)); $$('[data-zoom]').forEach(b => b.onclick = () => verFoto(b.dataset.zoom));
  $$('.resolver').forEach(R => { const sel = R.querySelector('[data-rres]'), mon = R.querySelector('[data-rmon]'); sel.onchange = () => { mon.hidden = sel.value !== 'parcial'; };
    R.querySelector('[data-rok]').onclick = run(async () => { const nota = R.querySelector('[data-rnot]').value.trim(); if (nota.length < 5) return toast('Escribe una nota para las partes');
      const san = R.querySelector('[data-rsan]').value; if (san === 'suspension' && !await confirmar('¿Suspender la cuenta? No podrá publicar, escribir ni agendar.', 'Suspender')) return;
      await API.resolveClaim(R.dataset.rid, sel.value, nota, { monto: mon.value, sancion: san, sancionA: R.querySelector('[data-rsa]').value }); toast('Reclamo resuelto y notificado'); pintarReclamosAdmin2(); }); });
}
async function pintarEmpresasAdmin(){
  const box = $('#empBox'); if (!box) return; const L = await API.companies().catch(() => []);
  const EST = { sin_documentos: ['', 'Sin documentos'], pendiente: ['warn', 'Por revisar'], aprobada: ['ok', 'Verificada'], rechazada: ['bad', 'Rechazada'] };
  box.innerHTML = `<p class="note">Para aprobar: RUC válido (lo comprobamos solos), estado <b>activo y habido</b> en <a href="https://e-consultaruc.sunat.gob.pe/" target="_blank" rel="noopener">Consulta RUC de SUNAT</a>, vigencia de poder de SUNARP con menos de 30 días y representante con identidad verificada.</p>
    ${L.length ? `<div class="list">${L.sort((a, b) => (b.estado === 'pendiente') - (a.estado === 'pendiente')).map(e => `<article class="panel"><div class="row" style="justify-content:space-between"><div><b>${esc(e.razon)}</b> <span class="pill ${EST[e.estado][0]}">${EST[e.estado][1]}</span><br><span class="note">RUC ${esc(e.ruc)} · ${e.rucOk ? '<span class="ok-t">dígito verificador correcto</span>' : '<span class="bad-t">RUC inválido</span>'} · representante ${esc(e.representante)} · ${esc(e.email || '')}${e.rubro ? ' · ' + esc(e.rubro) : ''}</span></div></div>
      ${e.ficha || e.poder ? `<div class="nfotos">${[['Ficha RUC', e.ficha], ['Vigencia de poder', e.poder]].filter(x => x[1]).map(([t, u]) => /^data:application\/pdf/.test(u) ? `<a class="btn sm line" href="${u}" download="${t}.pdf">${I('doc')} ${t} (PDF)</a>` : `<button class="zoom" data-zoom="${esc(u)}" title="${t}"><img src="${esc(u)}" alt="${t}"></button>`).join('')}</div>` : ''}
      ${e.estado === 'pendiente' ? `<div class="chk3"><label class="check"><input type="checkbox" data-ec> <span>Activa y habida en SUNAT</span></label><label class="check"><input type="checkbox" data-ec> <span>Poder vigente (menos de 30 días)</span></label><label class="check"><input type="checkbox" data-ec> <span>Representante verificado</span></label></div>
        <div class="row"><input data-enot maxlength="200" placeholder="Nota (obligatoria si rechazas)"><button class="btn sm aji" data-eok="${e.id}" disabled>Aprobar</button><button class="btn sm line" data-eno="${e.id}">Rechazar</button></div>` : e.nota ? `<p class="note">Nota: ${esc(e.nota)}</p>` : ''}</article>`).join('')}</div>` : '<div class="empty">Aún no hay empresas registradas.</div>'}`;
  $$('#empBox article').forEach(A => { const cks = A.querySelectorAll('[data-ec]'), ok = A.querySelector('[data-eok]'); if (!ok) return; const upd = () => ok.disabled = ![...cks].every(c => c.checked); cks.forEach(c => c.onchange = upd); });
  $$('[data-zoom]').forEach(b => b.onclick = () => verFoto(b.dataset.zoom));
  $$('[data-eok]').forEach(b => b.onclick = run(async () => { await API.reviewCompany(b.dataset.eok, true, b.closest('article').querySelector('[data-enot]').value.trim()); toast('Empresa verificada'); pintarEmpresasAdmin(); }));
  $$('[data-eno]').forEach(b => b.onclick = run(async () => { const n = b.closest('article').querySelector('[data-enot]').value.trim(); if (n.length < 5) return toast('Escribe el motivo'); await API.reviewCompany(b.dataset.eno, false, n); toast('Empresa rechazada'); pintarEmpresasAdmin(); }));
}
async function pintarRendimiento(){
  const box = $('#rendBox'); if (!box) return; const per = S.rendPer || 'semana'; const m = await API.adminMetrics(per); const a = m.actual, b = m.anterior;
  const delta = (x, y) => { if (!y) return x ? '<small class="ok-t">nuevo</small>' : '<small>—</small>'; const d = Math.round(100 * (x - y) / y); return `<small class="${d >= 0 ? 'ok-t' : 'bad-t'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)}% vs. anterior</small>`; };
  const K = [['Solicitudes', a.solicitudes, b.solicitudes], ['Cotizaciones', a.cotizaciones, b.cotizaciones], ['Citas', a.citas, b.citas], ['Terminadas', a.terminadas, b.terminadas], ['Monto de servicios', soles(a.gmv), null, a.gmv, b.gmv], ['Comisiones', soles(a.comisiones), null, a.comisiones, b.comisiones],
    ['Ticket promedio', soles(a.ticketProm), null, a.ticketProm, b.ticketProm], ['Conversión', a.conversion + '%', null, a.conversion, b.conversion], ['Canceladas', a.canceladas, b.canceladas], ['Usuarios nuevos', a.nuevos, b.nuevos], ['Reclamos', a.reclamos, b.reclamos], ['Tickets', a.tickets, b.tickets]];
  const max = Math.max(1, ...m.serie.map(x => x.citas + x.solicitudes)); const W = 680, H = 160, bw = W / m.serie.length;
  const etq = t => { const d = new Date(t); return per === 'hoy' ? d.getHours() + 'h' : per === 'anio' ? MESES[d.getMonth()].slice(0, 3) : d.getDate() + '/' + (d.getMonth() + 1); };
  const cada = Math.ceil(m.serie.length / 12);
  box.innerHTML = `<div class="chips">${[['hoy', 'Hoy'], ['semana', 'Últimos 7 días'], ['mes', 'Últimos 30 días'], ['anio', 'Últimos 12 meses']].map(([k, n]) => `<button class="chip" data-per="${k}" aria-pressed="${k === per}">${n}</button>`).join('')}
      <button class="chip" id="csv">${I('doc')} Exportar citas (CSV)</button></div>
    <div class="kpis admk">${K.map(([l, v, y, x2, y2]) => `<div class="kpi"><b>${v}</b><span>${l}</span>${delta(x2 ?? v, y2 ?? y)}</div>`).join('')}</div>
    <div class="section-h"><h2>Actividad</h2><small><i class="lg lg1"></i> solicitudes <i class="lg lg2"></i> citas</small></div>
    <div class="chartbox"><svg viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="Solicitudes y citas por periodo">${m.serie.map((x, i) => { const h1 = x.solicitudes / max * H, h2 = x.citas / max * H; return `<g><rect x="${i * bw + 2}" y="${H - h1 - h2}" width="${Math.max(2, bw - 4)}" height="${h1}" class="bar1"><title>${etq(x.t)}: ${x.solicitudes} solicitudes</title></rect><rect x="${i * bw + 2}" y="${H - h2}" width="${Math.max(2, bw - 4)}" height="${h2}" class="bar2"><title>${etq(x.t)}: ${x.citas} citas</title></rect>${i % cada === 0 ? `<text x="${i * bw + bw / 2}" y="${H + 16}" text-anchor="middle" class="ax">${etq(x.t)}</text>` : ''}</g>`; }).join('')}<line x1="0" x2="${W}" y1="${H}" y2="${H}" class="axl"/></svg></div>
    <div class="two"><div class="panel"><b>Embudo</b>${a.embudo.map(([l, n]) => `<div class="fun"><span>${l}</span><i style="width:${a.embudo[0][1] ? Math.max(4, Math.round(n / a.embudo[0][1] * 100)) : 4}%"></i><b>${n}</b></div>`).join('')}</div>
      <div class="panel"><b>Categorías con más movimiento</b>${m.topCats.map(([k, n]) => `<div class="fun"><span>${esc((catOf(k) || {}).name || k)}</span><i style="width:${Math.round(n / m.topCats[0][1] * 100)}%"></i><b>${n}</b></div>`).join('') || '<p class="note">Sin datos</p>'}</div></div>
    <div class="two"><div class="panel"><b>Distritos</b>${m.topDist.map(([k, n]) => `<div class="fun"><span>${esc(k)}</span><i style="width:${Math.round(n / m.topDist[0][1] * 100)}%"></i><b>${n}</b></div>`).join('') || '<p class="note">Sin datos</p>'}</div>
      <div class="panel"><b>Reclamos por tipo</b>${Object.entries(m.reclamosPorTipo).map(([k, n]) => `<div class="fun"><span>${esc(CLAIM_TXT[k] || k)}</span><b>${n}</b></div>`).join('') || '<p class="note">Sin reclamos en el periodo</p>'}</div></div>`;
  $$('[data-per]').forEach(x => x.onclick = () => { S.rendPer = x.dataset.per; pintarRendimiento(); });
  $('#csv').onclick = () => { const L = m.citasCsv; if (!L.length) return toast('No hay citas en este periodo'); const cols = Object.keys(L[0]);
    const csv = '\ufeff' + [cols.join(';'), ...L.map(r => cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(';'))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const el = document.createElement('a'); el.href = url; el.download = `citas-${per}.csv`; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 5e3); };
}

// ==================== v17: página de ventajas, recompensas, presentación y Libro de Reclamaciones ====================
function unete(){
  S.vioUnete = true;
  const R = C.RECOMPENSAS || [];
  const rol = S.uneteRol || 'proveedor', pro = rol === 'proveedor', pct = Math.round((C.COMISION || .07) * 100);
  const V = pro ? [['Pagas solo si terminas', `${pct} % del trabajo. Sin mensualidad.`], ['Te llegan pedidos de tu zona', 'Tú decides cuáles cotizar y a qué precio.'], ['Tu calificación te trae clientes', 'Solo opina quien ya trabajó contigo.'], ['Tu agenda, con tus horas', 'Nadie te reserva fuera de tu horario.']]
    : [['No te cuesta nada', 'Solo pagas el trabajo, al precio que acordaste.'], ['Sabes quién toca tu puerta', 'Revisamos DNI, rostro y antecedentes.'], ['Hasta 5 cotizaciones', 'Comparas, negocias y eliges sin compromiso.'], ['Tu número no se comparte', 'Todo se coordina por el chat de SaveDay.']];
  const premios = [{ monto: C.SALDO_BIENVENIDA || 10, txt: 'Publica tu primer anuncio', para: 'proveedor' }, ...R].filter(r => pro || r.para === 'todos');
  $('#app').innerHTML = `<div class="page unete"><div class="banda"><h1>Únete a SaveDay</h1><div class="modo" role="group" aria-label="¿Qué buscas?"><button data-rol="proveedor" aria-pressed="${pro}">Quiero trabajar</button><button data-rol="cliente" aria-pressed="${!pro}">Necesito a alguien</button></div></div>
    <ul class="ventajas">${V.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
    <button class="btn aji ancho" data-un="${rol}">${pro ? 'Crear cuenta para trabajar' : 'Crear cuenta para contratar'}</button>
    ${premios.length ? `<h2 class="p-tit">Saldo de regalo por completar tu perfil</h2><dl class="premios">${premios.map(r => `<div><dt>${esc(r.txt)}</dt><dd>S/ ${r.monto}</dd></div>`).join('')}</dl><p class="note">Se paga una sola vez por persona. Los de verificación, cuando el equipo aprueba.</p>` : ''}
    <p class="center"><button class="link" id="uyain">Ya tengo cuenta. Ingresar</button></p>
    ${legal()}</div>`;
  $$('[data-rol]').forEach(b => b.onclick = () => { S.uneteRol = b.dataset.rol; unete(); });
  $$('[data-un]').forEach(b => b.onclick = () => login('up', b.dataset.un));
  $('#uyain').onclick = () => login('in');
}

async function pintarRecompensas(){
  const box = $('#recBox'); if (!box || !API.rewards || !S.user) return;
  let r; try { r = await API.rewards(); } catch (e) { return; }
  if (r.nuevo) { toast(`Ganaste S/ ${r.nuevo} en recompensas`, 'pago'); confetti(); }
  const pct = r.total ? Math.round(r.ganado / r.total * 100) : 0;
  box.innerHTML = `<div class="panel recs"><div class="rec-h"><b>${I('gift')} Completa tu perfil y gana</b><span class="note">${soles(r.ganado)} de ${soles(r.total)}</span></div>
    <div class="cupobar"><i style="width:${pct}%"></i></div>
    <ul class="rec-list">${r.lista.map(x => `<li class="${x.estado}"><span class="rchk">${x.estado === 'cobrado' ? I('check') : ''}</span><div><b>${esc(x.txt)}</b><small>${esc(x.det)}${x.avance ? ' · ' + esc(x.avance === 'pendiente' ? 'en revisión' : x.avance === 'aprobado' ? 'aprobado' : x.avance) : ''}</small></div><span class="rm">S/ ${x.monto}</span></li>`).join('')}</ul>
    <span class="note">Una vez por persona. El saldo sirve para pagar comisiones${r.esProv ? '' : ' si luego ofreces servicios'}.</span></div>`;
  if (r.esProv) pintarEditorPresentacion();
}

async function pintarEditorPresentacion(){
  const box = $('#presEdit'); if (!box || !API.myPresentation) return;
  const p = await API.myPresentation().catch(() => null);
  const est = p ? (p.estado === 'aprobado' ? '<span class="pill ok">Aprobada</span>' : p.estado === 'rechazado' ? '<span class="pill">Rechazada</span>' : '<span class="pill">En revisión</span>') : '';
  box.innerHTML = `<div class="panel pres"><div class="rec-h"><b>${I('video')} Tu presentación</b>${est}</div>
    <span class="note">Un video corto (máx. 60 s) o 3 a 6 fotos tuyas trabajando. Muéstrate tal cual: los clientes confían más en una persona real.</span>
    ${p && p.video ? `<video src="${p.video}" controls playsinline class="pres-v"></video>` : ''}
    <div class="row"><label class="btn sm line">${I('video')} Video<input type="file" accept="video/*" id="pvid" hidden></label>
      <label class="btn sm line">${I('img')} Fotos<input type="file" accept="image/*" multiple id="pfot" hidden></label>
      <button class="btn sm" id="psend" disabled>Enviar a revisión</button></div><span class="note" id="pinfo"></span></div>`;
  let video = null, fotos = [];
  const info = () => { $('#pinfo').textContent = [video ? 'Video listo' : '', fotos.length ? fotos.length + ' foto(s)' : ''].filter(Boolean).join(' · '); $('#psend').disabled = !(video || fotos.length >= 3); };
  $('#pvid').onchange = async e => { const f = e.target.files[0]; if (!f) return;
    if (f.size > 40e6) return toast('El video pesa más de 40 MB');
    const url = URL.createObjectURL(f); const dur = await new Promise(res => { const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => res(v.duration); v.onerror = () => res(0); v.src = url; });
    if (dur > 61) { URL.revokeObjectURL(url); return toast('El video debe durar 60 segundos o menos'); }
    video = API.mode === 'demo' ? url : f; info(); };
  $('#pfot').onchange = async e => { const L = [...e.target.files].slice(0, 6); if (L.length < 3) toast('Elige al menos 3 fotos');
    fotos = await Promise.all(L.map(f => achicarFoto(f))); info(); };
  $('#psend').onclick = run(async () => { await API.savePresentation({ video, fotos }); toast('Enviada. El equipo la revisa en menos de 24 h.'); pintarEditorPresentacion(); setTimeout(pintarRecompensas, 4500); });
}

async function pintarPresentacion(s){
  const box = $('#presBox'); if (!box || !API.presentationOf || !s.providerId) return;
  const p = await Promise.resolve(API.presentationOf(s.providerId)).catch(() => null); if (!p || (!p.video && !(p.fotos || []).length)) return;
  box.innerHTML = `<div class="block"><h4>${I('video')} Presentación</h4>${p.video ? `<video src="${p.video}" controls playsinline preload="metadata" class="pres-v"></video>` : ''}
    ${(p.fotos || []).length ? `<div class="hscroll thumbs">${p.fotos.map(f => `<figure class="wthumb"><img src="${f}" alt="Foto de presentación de ${esc(s.name)}" loading="lazy"></figure>`).join('')}</div>` : ''}</div>`;
}

function libroReclamaciones(){
  const E = C.EMPRESA || {}; const u = S.user || {};
  openModal(`<div class="pad libro"><h2 style="font-size:22px;margin-right:40px">${I('book')} Libro de Reclamaciones</h2>
    <p class="note">Hoja virtual conforme al Código de Protección y Defensa del Consumidor. Respondemos en máximo 15 días hábiles. Al enviarla puedes descargar tu copia en PDF.</p>
    <div class="lb-prov"><span>Proveedor</span><b>${esc(E.razon || 'SaveDay')}</b><span>RUC ${esc(E.ruc || '')} · ${esc(E.direccion || '')}</span></div>
    <form class="list" id="lbf" novalidate>
      <h3 class="lb-h">1. Tus datos</h3>
      <div class="row"><div class="field"><label for="lbn">Nombre completo *</label><input id="lbn" required maxlength="100" value="${esc(u.name || '')}"></div>
        <div class="field"><label for="lbd">DNI o CE *</label><input id="lbd" required inputmode="numeric" maxlength="12"></div></div>
      <div class="field"><label for="lbdo">Domicilio *</label><input id="lbdo" required maxlength="160"></div>
      <div class="row"><div class="field"><label for="lbc">Correo *</label><input id="lbc" type="email" required maxlength="120" value="${esc(u.email || '')}"></div>
        <div class="field"><label for="lbt">Teléfono</label><input id="lbt" inputmode="tel" maxlength="15"></div></div>
      <div class="field"><label for="lbap">Si eres menor de edad: nombre de tu padre, madre o apoderado</label><input id="lbap" maxlength="100"></div>
      <h3 class="lb-h">2. Lo contratado</h3>
      <div class="row"><div class="field"><label for="lbb">Bien contratado</label><select id="lbb"><option>Servicio</option><option>Producto</option></select></div>
        <div class="field"><label for="lbm">Monto reclamado (S/)</label><input id="lbm" inputmode="decimal" maxlength="10"></div></div>
      <div class="row"><div class="field"><label for="lbds">Descripción</label><input id="lbds" maxlength="200" placeholder="Ej. Reparación de terma"></div>
        <div class="field"><label for="lbcc">Código de la cita (si tienes)</label><input id="lbcc" maxlength="20"></div></div>
      <h3 class="lb-h">3. Tu reclamo o queja</h3>
      <div class="seg" id="lbtipo"><button type="button" data-lt="Reclamo" aria-pressed="true">Reclamo</button><button type="button" data-lt="Queja" aria-pressed="false">Queja</button></div>
      <span class="note">Reclamo: no estás conforme con el servicio. Queja: no estás conforme con la atención.</span>
      <div class="field"><label for="lbx">Detalle *</label><textarea id="lbx" required maxlength="2000"></textarea></div>
      <div class="field"><label for="lbp">¿Qué pides? *</label><textarea id="lbp" required maxlength="1000" placeholder="Ej. Devolución, que vuelvan a hacer el trabajo…"></textarea></div>
      <label class="check"><input type="checkbox" id="lbok"> <span>Declaro que los datos son verdaderos.</span></label>
      <button class="btn" type="submit">Registrar hoja</button></form>
    ${S.user ? '<button class="link" id="lbmias">Ver mis hojas</button>' : ''}</div>`);
  let tipo = 'Reclamo';
  $$('[data-lt]').forEach(b => b.onclick = () => { tipo = b.dataset.lt; $$('[data-lt]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  { const m = $('#lbmias'); if (m) m.onclick = misHojas; }
  $('#lbf').onsubmit = run(async e => { e.preventDefault(); if (!$('#lbok').checked) return toast('Marca la declaración');
    const v = id => $(id).value;
    const r = await API.libroRegistrar({ nombre: v('#lbn'), documento: v('#lbd').replace(/\D/g, ''), domicilio: v('#lbdo'), correo: v('#lbc'), telefono: v('#lbt'), apoderado: v('#lbap'),
      bien: v('#lbb'), monto: v('#lbm'), descripcion: v('#lbds'), codigoCita: v('#lbcc'), tipo, detalle: v('#lbx'), pedido: v('#lbp') });
    $('#modal .pad').innerHTML = `<h2 style="font-size:22px">Hoja registrada</h2><div class="codigo big"><span>N.º de hoja</span><b>${esc(r.numero)}</b></div>
      <p class="note">Descarga tu copia en PDF. Te responderemos a ${esc(r.correo)} hasta el ${new Date(r.vence).toLocaleDateString('es-PE')}.</p>
      <div class="row"><button class="btn line" id="lbpdf">${I('doc')} Descargar constancia</button><button class="btn" id="lbfin">Listo</button></div>`;
    $('#lbpdf').onclick = () => hojaPdf(r); $('#lbfin').onclick = close; });
}
function hojaPdf(r){ if (!window.Correo || !r) return; const E = C.EMPRESA || {}; const f = d => new Date(d).toLocaleDateString('es-PE');
  imprimirDoc(Correo.documento({ titulo: 'Hoja de reclamación', numero: r.numero, partes: [['Consumidor', r.nombre + ' · doc. ' + r.documento], ['Proveedor', (E.razon || 'SaveDay') + ' · RUC ' + (E.ruc || '')]],
    filas: [['Fecha', f(r.ts)], ['Domicilio', r.domicilio], ['Correo', r.correo], r.telefono ? ['Teléfono', r.telefono] : null, r.apoderado ? ['Padre, madre o apoderado', r.apoderado] : null,
      ['Bien contratado', r.bien || 'Servicio'], r.descripcion ? ['Descripción', r.descripcion] : null, r.monto ? ['Monto reclamado', 'S/ ' + r.monto] : null, r.codigoCita ? ['Cita', r.codigoCita] : null,
      ['Tipo', r.tipo], ['Detalle', r.detalle], ['Pedido del consumidor', r.pedido], ['Plazo de respuesta', f(r.vence)], r.respuesta ? ['Respuesta del proveedor', r.respuesta + ' (' + f(r.respondido) + ')'] : null],
    nota: 'Plazo máximo de respuesta: 15 días hábiles. La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante Indecopi.' })); }
async function misHojas(){
  const L = await API.libroMios();
  openModal(`<div class="pad"><h2 style="font-size:22px;margin-right:40px">Mis hojas de reclamación</h2>${L.length ? `<div class="list">${L.map(r => `<div class="row-item"><span class="ic-round">${I('book')}</span><div class="info"><b>${esc(r.numero)} · ${esc(r.tipo)}</b><br><span class="note">${new Date(r.ts).toLocaleDateString('es-PE')} · ${r.estado === 'respondido' ? 'Respondida' : 'Respuesta hasta ' + new Date(r.vence).toLocaleDateString('es-PE')}</span>${r.respuesta ? `<p class="note">${esc(r.respuesta)}</p>` : ''}</div></div>`).join('')}</div>` : '<div class="empty">No tienes hojas registradas.</div>'}</div>`);
}
async function pintarLibroAdmin(){
  const box = $('#libroAdm'); if (!box) return; const L = await API.libroTodos(); const f = S.lbFiltro || 'abierto';
  const V = L.filter(r => f === 'todos' || r.estado === f); const hoy = Date.now();
  box.innerHTML = `<p class="note">Obligatorio por ley: responder en máximo 15 días hábiles. ${L.filter(r => r.estado === 'abierto').length} por responder.</p>
    <div class="chips">${[['abierto', 'Por responder'], ['respondido', 'Respondidas'], ['todos', 'Todas']].map(([k, n]) => `<button class="chip" data-lbf="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>
    ${V.length ? `<div class="list">${V.map(r => { const dias = Math.ceil((r.vence - hoy) / 864e5); return `<div class="panel lb-item"><div class="rec-h"><b>${esc(r.numero)} · ${esc(r.tipo)}</b><span class="pill ${r.estado === 'respondido' ? 'ok' : dias <= 3 ? 'bad' : ''}">${r.estado === 'respondido' ? 'Respondida' : dias < 0 ? 'Vencida' : 'Vence en ' + dias + ' d'}</span></div>
      <span class="note">${esc(r.nombre)} · doc. ${esc(String(r.documento).replace(/^(\d{2})\d+(\d{2})$/, '$1••••$2'))} · ${esc(r.correo)} · ${new Date(r.ts).toLocaleString('es-PE')}</span>
      <p><b>Detalle:</b> ${esc(r.detalle)}</p><p><b>Pedido:</b> ${esc(r.pedido)}</p>${r.monto ? `<p class="note">Monto: S/ ${esc(r.monto)}${r.codigoCita ? ' · Cita ' + esc(r.codigoCita) : ''}</p>` : ''}
      ${r.respuesta ? `<blockquote class="lb-resp">${esc(r.respuesta)}</blockquote>` : `<textarea id="lbr-${r.id}" placeholder="Respuesta al consumidor" maxlength="4000"></textarea><button class="btn sm" data-lbr="${r.id}">Responder y enviar copia</button>`}
      <button class="link" data-lbpdf="${r.id}">${I('doc')} Hoja en PDF</button></div>`; }).join('')}</div>` : '<div class="empty">Nada por aquí.</div>'}`;
  $$('[data-lbf]').forEach(b => b.onclick = () => { S.lbFiltro = b.dataset.lbf; pintarLibroAdmin(); });
  $$('[data-lbr]').forEach(b => b.onclick = run(async () => { await API.libroResponder(b.dataset.lbr, $('#lbr-' + b.dataset.lbr).value); toast('Respuesta enviada'); pintarLibroAdmin(); }));
  $$('[data-lbpdf]').forEach(b => b.onclick = () => hojaPdf(L.find(r => r.id === b.dataset.lbpdf)));
}


async function pintarPresAdmin(){
  const box = $('#presAdm'); if (!box) return; const L = await API.allPresentations(); const f = S.prFiltro || 'pendiente'; const V = L.filter(p => f === 'todos' || p.estado === f);
  box.innerHTML = `<p class="note">Aprueba solo si se ve a la persona real o su trabajo, sin datos de contacto, logos ajenos ni imágenes generadas con IA. Al aprobar se paga la recompensa.</p>
    <div class="chips">${[['pendiente', 'Por revisar'], ['aprobado', 'Aprobadas'], ['rechazado', 'Rechazadas'], ['todos', 'Todas']].map(([k, n]) => `<button class="chip" data-prf="${k}" aria-pressed="${k === f}">${n}</button>`).join('')}</div>
    ${V.length ? `<div class="list">${V.map(p => `<div class="panel"><div class="rec-h"><b>${esc(p.name)}</b><span class="pill ${p.estado === 'aprobado' ? 'ok' : p.estado === 'rechazado' ? 'bad' : ''}">${esc(p.estado)}</span></div>
      ${p.video ? `<video src="${p.video}" controls playsinline preload="metadata" class="pres-v"></video>` : ''}${(p.fotos || []).length ? `<div class="hscroll thumbs">${p.fotos.map(x => `<figure class="wthumb"><img src="${x}" alt="" loading="lazy"></figure>`).join('')}</div>` : ''}
      ${p.estado === 'pendiente' ? `<div class="row"><input id="prn-${p.userId}" placeholder="Nota (si rechazas, di por qué)" maxlength="200"><button class="btn sm" data-pra="${p.userId}">Aprobar</button><button class="btn sm line" data-prr="${p.userId}">Rechazar</button></div>` : p.nota ? `<span class="note">${esc(p.nota)}</span>` : ''}</div>`).join('')}</div>` : '<div class="empty">Nada por revisar.</div>'}`;
  $$('[data-prf]').forEach(b => b.onclick = () => { S.prFiltro = b.dataset.prf; pintarPresAdmin(); });
  $$('[data-pra]').forEach(b => b.onclick = run(async () => { await API.reviewPresentation(b.dataset.pra, true, $('#prn-' + b.dataset.pra).value); toast('Aprobada'); pintarPresAdmin(); }));
  $$('[data-prr]').forEach(b => b.onclick = run(async () => { const n = $('#prn-' + b.dataset.prr).value; if (!n.trim()) return toast('Escribe el motivo'); await API.reviewPresentation(b.dataset.prr, false, n); toast('Rechazada'); pintarPresAdmin(); }));
}

// ==================== v18: banner, buscador de servicios, seguimiento con ubicación opcional y código de llegada ====================
// Vista previa del producto en el banner (en vez de los círculos): una cita real tal como se ve en la app
function heroDemo(){
  const p = { seed: 2207, g: 'f', age: 34 };
  return `<div class="hero-demo" aria-hidden="true">
    <div class="hd-card"><div class="hd-top">${av(p)}<div><b>Rosa Quispe ${I('verified')}</b><small>Gasfitería · Técnica · ${I('check')} 128 trabajos</small></div></div>
      <div class="hd-steps"><i class="ok"></i><i class="ok"></i><i class="on"></i><i></i></div>
      <div class="hd-row"><span class="hd-live"></span><b>En camino · llega en ~8 min</b></div>
      <div class="hd-row muted">${I('key')} Código de llegada <b class="hd-code">4 8 2 1</b></div></div>
    <div class="hd-chip">${I('idcard')} DNI, rostro y antecedentes verificados</div></div>`;
}

// Buscador del paso 1: filtra categorías y sugiere servicios mientras escribes
function filtroServicio(q, elegir){
  const box = $('#wzres'); if (!box) return;
  const t = String(q || '').trim();
  const cats = $$('.wz-cat');
  if (t.length < 2) { box.innerHTML = ''; cats.forEach(b => b.hidden = false); return; }
  const hits = [];
  // primero los servicios cuyo nombre coincide; si no hay, los de la categoría que coincide
  CATS.forEach(k => k.subs.forEach(sub => { if (coincideCon(sinTildes(sub), t)) hits.push([k, sub]); }));
  if (!hits.length) CATS.forEach(k => { if (coincideCon(sinTildes(k.name + ' ' + (k.desc || '')), t)) k.subs.forEach(sub => hits.push([k, sub])); });
  const conCat = new Set(hits.map(([k]) => k.id));
  cats.forEach(b => b.hidden = !conCat.has(b.dataset.wc));
  box.innerHTML = hits.length ? `<span class="lbl">Servicios que coinciden</span><div class="wz-hits">${hits.slice(0, 8).map(([k, sub]) => `<button class="wz-hit" data-hc="${k.id}" data-hs="${esc(sub)}"><span class="ic" data-c="${k.id}">${I(k.icon)}</span><span><b>${esc(sub)}</b><small>${esc(k.name)}</small></span>${I('back', 'i fwd')}</button>`).join('')}</div>`
    : `<p class="note">No encontramos "${esc(t)}". Prueba con otra palabra o elige una categoría.</p>`;
  $$('[data-hc]').forEach(b => b.onclick = () => elegir(b.dataset.hc, b.dataset.hs));
}

// Seguimiento: solo hay mapa si quien atiende compartió su ubicación; se apaga al llegar o terminar
function seguimiento18(b, tr){
  const yo = b.iAmProvider, llego = b.status === 'llego';
  if (llego) return `<div class="trk done"><span class="trk-ic">${I('pin')}</span><div><b>${yo ? 'Llegaste' : 'Llegó'}${b.llegadaTs ? ' a las ' + new Date(b.llegadaTs).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : ''}</b>
    <span>La ubicación en vivo ya se apagó.</span></div></div>`;
  const vivo = !!(tr && tr.pos);
  const hace = tr && tr.posAt ? Math.max(0, Math.round((Date.now() - tr.posAt) / 1000)) : null;
  return `<div class="trk ${vivo ? 'live' : ''}"><span class="trk-ic">${vivo ? '<span class="pulse"></span>' : I('truck')}</span>
    <div><b>${yo ? 'Vas en camino' : 'En camino'}${tr && tr.eta != null ? ` · llega en ~${tr.eta} min` : ''}</b>
      <span>${vivo ? `Ubicación en vivo${tr.km ? ' · ' + tr.km + ' km' : ''}${hace != null && hace > 5 ? ' · hace ' + (hace < 60 ? hace + ' s' : Math.round(hace / 60) + ' min') : ''}${yo ? ' · el cliente te ve hasta que llegues' : ''}`
        : yo ? 'Sin ubicación en vivo. Puedes activarla para que el cliente sepa cuándo llegas.' : 'No está compartiendo su ubicación. Te avisaremos cuando llegue.'}</span>
      ${tr && tr.progress != null ? `<div class="trk-bar"><i style="width:${Math.round(tr.progress * 100)}%"></i></div>` : ''}</div>
    ${vivo ? `<button class="btn sm line" data-cact="mapa" data-id="${b.id}">${I('pin')} Ver mapa</button>` : ''}</div>`;
}
function pedirCompartir(){
  if (!navigator.geolocation) return Promise.resolve(false);
  return new Promise(res => { openModal(`<div class="pad"><h2>${I('pin')} ¿Compartir tu ubicación?</h2>
    <p>El cliente verá en el mapa dónde vas <b>solo mientras estás en camino</b>. Se apaga sola cuando marcas "Ya llegué" o se termina o cancela la cita.</p>
    <p class="note">Guardamos la salida, la llegada y un punto por minuto durante el trayecto, por seguridad de ambos. Se borran a los 90 días si no hay reclamos.</p>
    <div class="wz-foot"><button class="btn line" id="cpno">Ahora no</button><button class="btn aji" id="cpsi">Compartir</button></div></div>`);
    const fin = v => { close(); res(v); }; $('#cpno').onclick = () => fin(false); $('#cpsi').onclick = () => fin(true); $('.sheet .x').onclick = () => fin(false); });
}
function posicionActual(){
  if (!navigator.geolocation || API.mode === 'demo') return Promise.resolve(null);
  return new Promise(res => navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }));
}
async function verMapaCita(b){
  openModal(`<div class="pad"><h2 style="margin-right:40px">${I('pin')} ${esc((b.other && b.other.name || '').split(' ')[0])} en camino</h2><div id="mapCita" class="map-cita" role="img" aria-label="Mapa del trayecto"></div><p class="note" id="mapTx">Cargando…</p></div>`);
  let L; try { L = await cargarLeaflet(); } catch (e) { $('#mapTx').textContent = 'No se pudo cargar el mapa. Revisa tu conexión.'; return; }
  const box = $('#mapCita'); if (!box) return;
  const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  box.classList.toggle('osm-dark', dark);
  const m = L.map(box, { zoomControl: true }); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
  let yo = null, dest = null, linea = null;
  const pinta = async () => {
    if (!$('#mapCita')) return clearInterval(t);
    const tr = await API.trackBooking(b.id).catch(() => null);
    if (!tr || !tr.pos) { $('#mapTx').textContent = 'Ya no está compartiendo su ubicación.'; return clearInterval(t); }
    if (tr.a && !dest) dest = L.circleMarker(tr.a, { radius: 9, color: '#fff', weight: 3, fillColor: '#2E9E6B', fillOpacity: 1 }).addTo(m).bindTooltip('Destino');
    if (!yo) yo = L.circleMarker(tr.pos, { radius: 10, color: '#131416', weight: 3, fillColor: '#FFD952', fillOpacity: 1 }).addTo(m).bindTooltip((b.other && b.other.name || '').split(' ')[0]); else yo.setLatLng(tr.pos);
    if (tr.a) { if (linea) linea.setLatLngs([tr.pos, tr.a]); else linea = L.polyline([tr.pos, tr.a], { color: '#FFD952', weight: 4, dashArray: '6 8' }).addTo(m); }
    m.fitBounds(L.latLngBounds([tr.pos, tr.a || tr.pos]).pad(.35), { maxZoom: 16 });
    $('#mapTx').textContent = (tr.eta != null ? `Llega en ~${tr.eta} min · ` : '') + (tr.km ? `${tr.km} km en línea recta · ` : '') + 'se actualiza cada 10 s';
  };
  const t = setInterval(pinta, 10000); pinta();
}


// ==================== v19: portada propia del anuncio, mensajes ordenados ====================
const PORTADAS = [['rubro', 'Tu rubro', 'Color de tu categoría con su ícono'], ['sobrio', 'Sobria', 'Fondo limpio con franja de color'], ['carbon', 'Carbón', 'Oscura con línea amarilla de SaveDay'],
  ['degradado', 'Degradado', 'Color de tu categoría, más intenso'], ['lineas', 'Líneas', 'Trama fina en el color de tu rubro'], ['foto', 'Tu foto', 'Tú trabajando o tu taller']];
function coverHtml(s, big, dentro = ''){
  const p = s.portada || {}; const est = p.foto ? 'foto' : PORTADAS.some(x => x[0] === p.estilo) ? p.estilo : 'rubro'; const c = catOf(s.cat) || {};
  return `<div class="${big ? 'pcover' : 'cover'} cv cv-${est}"${p.foto ? ` style="background-image:url('${esc(p.foto)}')"` : ''}>${est === 'rubro' ? `<span class="cv-wm" aria-hidden="true">${I(c.icon || 'tool')}</span>` : ''}${big && p.lema ? `<span class="cv-lema">${esc(p.lema)}</span>` : ''}${dentro}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-portada]'); if (b) editorPortada(b.dataset.portada); });
async function editorPortada(sid){
  const s = (await API.myServices()).find(x => x.id === sid); if (!s) return;
  const p = { ...(s.portada || {}) }; let est = p.foto ? 'foto' : p.estilo || 'rubro';
  const draw = () => {
    openModal(`<div class="pad"><h2 style="margin-right:40px">Portada de tu anuncio</h2><p class="note">Es lo primero que ven los clientes en tu perfil y en tu tarjeta.</p>
      <div class="cv-prev">${coverHtml({ ...s, portada: est === 'foto' ? p : { estilo: est, lema: p.lema } }, true)}</div>
      <div class="cv-opts">${PORTADAS.map(([k, n, d]) => `<button class="cv-opt" data-cv="${k}" aria-pressed="${est === k}">${k === 'foto' ? `<span class="cv-mini cv-foto">${I('img')}</span>` : `<span class="cv-mini cv cv-${k}" data-cat="${s.cat}"></span>`}<b>${n}</b><small>${d}</small></button>`).join('')}</div>
      ${est === 'foto' ? `<label class="btn line sm" style="align-self:flex-start">${I('img')} ${p.foto ? 'Cambiar foto' : 'Subir foto'}<input type="file" accept="image/*" id="cvf" hidden></label><span class="note">Horizontal, de tu trabajo o tu taller. Sin teléfonos, redes ni logos de otras marcas: el equipo puede retirarla.</span>` : ''}
      <div class="field"><label for="cvl">Frase corta (opcional)</label><input id="cvl" maxlength="60" value="${esc(p.lema || '')}" placeholder="Ej.: 10 años arreglando termas en Surco"></div>
      <div class="wz-foot"><button class="btn line" id="cvno">Cancelar</button><button class="btn aji" id="cvok">Guardar portada</button></div></div>`, s.cat);
    $$('[data-cv]').forEach(b => b.onclick = () => { p.lema = $('#cvl').value; est = b.dataset.cv; draw(); });
    { const f = $('#cvf'); if (f) f.onchange = async e => { const x = e.target.files[0]; if (!x) return; p.foto = await achicarFoto(x, 1200, .78); p.lema = $('#cvl').value; draw(); }; }
    $('#cvno').onclick = close;
    $('#cvok').onclick = run(async () => { if (est === 'foto' && !p.foto) return toast('Sube una foto o elige otro estilo');
      await API.setCover(sid, est === 'foto' ? { foto: p.foto, lema: $('#cvl').value.trim() } : { estilo: est, lema: $('#cvl').value.trim() }); S.services = await API.listServices(); close(); toast('Portada guardada'); });
  };
  draw();
}

// Mensajes: filtros, buscador y filas claras con estado
const ESTADO_CHAT = { pendiente: ['', 'Cita por confirmar'], confirmada: ['ok', 'Cita confirmada'], en_camino: ['ok', 'En camino'], llego: ['ok', 'Llegó'], terminada: ['', 'Terminada'], cancelada: ['bad', 'Cancelada'], rechazada: ['bad', 'No pudo atender'] };
const cerradoChat = c => /eligió otra|cerró esta solicitud|venció/i.test(c.last || '') || ['terminada', 'cancelada', 'rechazada'].includes(c.cita);
VIEWS.mensajes = async function(){
  if (!S.user) { $('#app').innerHTML = `<div class="page"><h1>Mensajes</h1><div class="empty">Inicia sesión para chatear con quien ofrece el servicio y recibir cotizaciones.<br><br><button class="btn" id="li">Ingresar</button></div></div>`; $('#li').onclick = () => go('cuenta'); return; }
  const chats = await API.listChats(); if (!S.services.length) S.services = await API.listServices();
  const f = S.chatF || 'activas', q = sinTildes(S.chatQ || '');
  
  const L = chats.filter(c => (f === 'activas' ? !cerradoChat(c) : f === 'noleidas' ? c.unread : f === 'cotizaciones' ? c.needId && !cerradoChat(c) : f === 'citas' ? c.cita && !cerradoChat(c) : cerradoChat(c)) && (!q || sinTildes(c.other.name + ' ' + (c.other.sub || '')).includes(q)));
  const que = c => { const t = c.last || 'Sin mensajes aún'; return /^Cotización: /.test(t) ? t.replace(/^Cotización: /, 'Cotización de ') : t.replace(/^📍 /, ''); };
  const estado = c => c.cita && ESTADO_CHAT[c.cita] ? `<small class="${ESTADO_CHAT[c.cita][0]}">${ESTADO_CHAT[c.cita][1]}</small>` : c.other.sub ? `<small>${esc(c.other.sub)}</small>` : '';
  $('#app').innerHTML = `<div class="page msgp"><div class="banda"><h1>Mensajes</h1></div>
    <div class="tabs-line" role="tablist">${[['activas', 'Todos'], ['noleidas', 'Sin leer'], ['cotizaciones', 'Cotizaciones'], ['citas', 'Citas'], ['cerradas', 'Cerrados']].map(([k, n]) => `<button role="tab" data-chf="${k}" aria-selected="${f === k}">${n}</button>`).join('')}</div>
    ${chats.length > 6 || q ? `<label class="msg-q">${I('search')}<input id="chq" placeholder="Buscar por nombre o servicio" value="${esc(S.chatQ || '')}" aria-label="Buscar conversación"></label>` : ''}
    ${L.length ? `<div class="gente uno">${L.map(c => `<article class="fila chatf ${c.unread ? 'nuevo' : ''} ${cerradoChat(c) ? 'cerrado' : ''}"><button data-cid="${c.id}"><span class="avr">${avatar(c.other)}${c.online ? '<i title="En línea"></i>' : ''}</span>
        <span class="t"><b>${esc(c.other.name)}</b><span>${esc(que(c))}</span>${estado(c)}</span><span class="p"><time>${esc(c.when || '')}</time>${c.unread ? `<em aria-label="${c.unread} sin leer">${c.unread}</em>` : ''}</span></button></article>`).join('')}</div>`
      : `<div class="empty">${f === 'activas' && !q ? 'Aún no tienes conversaciones. Escribe a alguien desde su perfil o pide cotizaciones.<br><br><button class="btn aji" id="pubn">Pedir cotizaciones</button>' : 'Nada por aquí.'}</div>`}
    <p class="note msg-nota">Tu número no se comparte. Todo se coordina por aquí.</p></div>`;
  $$('[data-cid]').forEach(b => b.onclick = () => abrirChat(b.dataset.cid));
  $$('[data-chf]').forEach(b => b.onclick = () => { S.chatF = b.dataset.chf; VIEWS.mensajes(); });
  const qi = $('#chq'); if (qi) qi.oninput = () => { S.chatQ = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { VIEWS.mensajes().then(() => { const n = $('#chq'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 250); };
  { const pn = $('#pubn'); if (pn) pn.onclick = () => publicarNecesidad(); }
  renderNav();
};

// Guardados: quitar la tarjeta al instante, sin recargar la vista
function quitarDeGuardados(id){
  const c = document.querySelector(`#app [data-fav="${id}"]`); const card = c && c.closest('article, .card, .lcard');
  if (card) { card.style.transition = 'opacity .2s, transform .2s'; card.style.opacity = '0'; card.style.transform = 'scale(.97)'; setTimeout(() => { card.remove(); if (!document.querySelector('#app [data-fav]')) VIEWS.guardados(); }, 200); }
  else VIEWS.guardados();
}

// Aceptar términos al registrarse
function faltaAceptar(){
  const m = $('#acepmsg'), b = $('#acepbox'); const t = 'Marca la opción "He leído y acepto los términos y condiciones de uso": lee y acepta los términos para crear tu cuenta.';
  if (m) m.textContent = t; if (b) { b.classList.add('falta'); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } toast(t);
}
const LEGAL = {
  terminos: ['Términos y condiciones de uso', `<p class="note">Borrador para revisión legal · versión ${new Date().getFullYear()}</p>
    <h3>1. Qué es SaveDay</h3><p>SaveDay es una plataforma que conecta a personas que necesitan un servicio a domicilio con personas y empresas que lo ofrecen. SaveDay no es empleador de quienes ofrecen servicios: trabajan de forma independiente y fijan su precio.</p>
    <h3>2. Tu cuenta</h3><p>Una cuenta por persona, con tu nombre real y tu DNI. Eres responsable de tu contraseña. Podemos suspender cuentas con datos falsos, duplicadas o que incumplan estas reglas.</p>
    <h3>3. Verificación</h3><p>Quien ofrece servicios pasa una verificación de identidad (DNI, selfie con prueba de vida) y de antecedentes (Certificado Único Laboral). La verificación reduce riesgos, pero no garantiza el resultado del trabajo.</p>
    <h3>4. Cotizaciones, citas y pagos</h3><p>El precio lo acuerdan las partes en el chat. Quien ofrece el servicio paga a SaveDay una comisión del ${Math.round((C.COMISION || .07) * 100)} % del monto acordado cuando el trabajo termina.</p>
    <h3>5. Cancelaciones</h3><p>Cancelar es gratis hasta 24 horas antes de una cita confirmada. Las cancelaciones tardías y las ausencias tienen las consecuencias descritas en la política de cancelación.</p>
    <h3>6. Conducta</h3><p>Todo se coordina por el chat de SaveDay. Está prohibido compartir datos de contacto para cerrar fuera de la app, el acoso, la discriminación y los servicios ilegales.</p>
    <h3>7. Reclamos</h3><p>Puedes reportar un problema desde la cita hasta 72 horas después de terminada, y usar el Libro de Reclamaciones. Respondemos en máximo 15 días hábiles.</p>
    <h3>8. Cambios</h3><p>Si cambiamos estos términos te avisaremos en la app antes de que entren en vigor.</p>`],
  privacidad: ['Política de datos personales', `<p class="note">Ley N.º 29733 y su reglamento · borrador para revisión legal</p>
    <h3>Qué datos usamos</h3><p>Nombre, correo, DNI (guardado cifrado), distrito, mensajes, citas y, si ofreces servicios, foto del DNI, selfie y Certificado Único Laboral.</p>
    <h3>Para qué</h3><p>Verificar que eres una sola persona, prevenir fraudes, hacer funcionar cotizaciones, chat y citas, y atender reclamos.</p>
    <h3>Datos sensibles</h3><p>Los datos biométricos (selfie) se usan solo para verificar tu identidad, con tu consentimiento expreso.</p>
    <h3>Ubicación</h3><p>Solo si la compartes, y solo durante el trayecto de una cita. El registro de salida y llegada se borra a los 90 días si no hay reclamos.</p>
    <h3>Tus derechos</h3><p>Puedes descargar tus datos o eliminar tu cuenta desde Perfil › Seguridad y cuenta (derechos ARCO).</p>`]
};
document.addEventListener('click', e => { const b = e.target.closest('[data-legal]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const [t, h] = LEGAL[b.dataset.legal] || [];
  if (!t) return; const prev = $('#modal').innerHTML;
  const caja = document.createElement('div'); caja.className = 'legalbox'; caja.innerHTML = `<div class="sheet legal-doc" role="dialog" aria-modal="true" aria-label="${esc(t)}"><button class="x" aria-label="Cerrar">${I('x')}</button><div class="pad"><h2>${esc(t)}</h2>${h}<button class="btn aji" id="lgok" style="margin-top:12px">Entendido</button></div></div>`;
  document.body.appendChild(caja); const cerrar = () => caja.remove(); caja.querySelector('.x').onclick = cerrar; caja.querySelector('#lgok').onclick = cerrar; caja.onclick = ev => { if (ev.target === caja) cerrar(); }; void prev; }, true);

const edadDe = iso => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return -1; const n = new Date(iso + 'T12:00'), h = new Date(); let e = h.getFullYear() - n.getFullYear(); if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) e--; return e; };
// Filtros de Buscar: menú desplegable, se pueden marcar varios a la vez
const FB = [['cerca', 'pin', 'Más cerca (hasta 10 km)'], ['online', 'eye', 'En línea ahora'], ['top', 'star', 'Mejor valorados (4.7+)'], ['rapido', 'bolt', 'Responden en 15 min'], ['exp', 'check', 'Con 50+ trabajos'], ['video', 'play', 'Con video'], ['oro', 'crown', 'Nivel Oro']];
function filtrosMenu(){ const F = S.fb || new Set(), nF = F.size + (S.form ? 1 : 0);
  return `<details class="fmenu" ${S.fbOpen ? 'open' : ''}><summary class="chip ${nF ? 'on' : ''}">${I('list')} Filtros${nF ? ` <span class="fcount">${nF}</span>` : ''}</summary>
    <div class="fpanel" role="group" aria-label="Filtros">${FB.map(([k, ic, n]) => `<label class="fopt"><input type="checkbox" data-fb="${k}" ${F.has(k) ? 'checked' : ''}>${I(ic)}<span>${n}</span></label>`).join('')}
      <div class="formas" role="group" aria-label="Formación">${FORM_K.map(f=>`<button type="button" class="chip fchip f-${f}" data-form="${f}" aria-pressed="${S.form===f}"><i class="est f-${f}">★</i>${FORM_PL[f]}</button>`).join('')}</div>
      <div class="fpie"><button type="button" class="link" id="fbclr">Limpiar</button><button type="button" class="btn sm aji" id="fbok">Ver resultados</button></div></div></details>`; }
function bindFiltros(redibujar){
  const m = $('.fmenu'); if (!m) return; m.ontoggle = () => { S.fbOpen = m.open; };
  $$('[data-fb]').forEach(c => c.onchange = () => { const F = S.fb ||= new Set(); c.checked ? F.add(c.dataset.fb) : F.delete(c.dataset.fb); const n = m.querySelector('summary'); n.classList.toggle('on', F.size > 0); n.innerHTML = `${I('list')} Filtros${F.size ? ` <span class="fcount">${F.size}</span>` : ''}`; });
  $('#fbok').onclick = () => { S.fbOpen = false; redibujar(); };
  $('#fbclr').onclick = () => { S.fb = new Set(); S.form = null; S.fbOpen = false; redibujar(); };
}
// ==================== v22: fecha escrita con calendario, nota de voz, splash ====================
const isoDeTxt = t => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(t || '').trim()); if (!m) return ''; const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; const dt = new Date(iso + 'T12:00'); return isNaN(dt) || dt.getDate() !== +m[1] ? '' : iso; };
const txtDeIso = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '';
function campoFecha(id, iso, toggleId){
  return `<div class="fcampo"><input id="${id}" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" autocomplete="off" value="${txtDeIso(iso)}" data-iso="${iso || ''}" aria-label="Fecha (día/mes/año)">
    <button type="button" class="btn line sm" id="${toggleId || id + '-cal'}" aria-label="Abrir calendario">${I('cal')} Calendario</button>
    ${toggleId ? '' : `<input type="date" class="fpick" id="${id}-pick" min="${diaISO(0)}" value="${iso || ''}" tabindex="-1" aria-hidden="true">`}</div>`;
}
function bindCampoFecha(id, alCambiar, externo){
  const i = $('#' + id); if (!i) return;
  i.oninput = () => { let v = i.value.replace(/\D/g, '').slice(0, 8); if (v.length > 4) v = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4); else if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); i.value = v;
    const iso = v.length === 10 ? isoDeTxt(v) : ''; i.dataset.iso = iso; i.classList.toggle('mal', v.length === 10 && !iso); if (iso || !v) alCambiar(iso); };
  if (externo) return;
  const pk = $('#' + id + '-pick'), bt = $('#' + id + '-cal');
  if (bt && pk) bt.onclick = () => { try { pk.showPicker(); } catch (e) { pk.focus(); pk.click(); } };
  if (pk) pk.onchange = () => { i.value = txtDeIso(pk.value); i.dataset.iso = pk.value; i.classList.remove('mal'); alCambiar(pk.value); };
}
// Nota de voz: se graba dentro de la app (el selector de archivos del celular abría la cámara)
async function grabarNota(listo){
  const alterno = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'audio/*'; f.onchange = async () => { const x = f.files[0]; if (!x) return; if (x.size > 6e6) return toast('El audio pesa más de 6 MB'); listo(await readFile(x)); }; f.click(); };
  if (!navigator.mediaDevices || !window.MediaRecorder) return alterno();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Permite el micrófono para grabar, o sube un audio.'); return alterno(); }
  const rec = new MediaRecorder(st); const partes = []; let seg = 0; const t0 = Date.now();
  const caja = document.createElement('div'); caja.className = 'legalbox';
  caja.innerHTML = `<div class="sheet rec-box" role="dialog" aria-label="Grabando nota de voz"><div class="pad" style="text-align:center"><span class="rec-dot"></span><h2 style="margin:10px 0 4px">Grabando…</h2><b id="rect">0:00</b><p class="note">Máximo 60 segundos. Cuenta qué pasa y dónde.</p>
    <div class="wz-foot"><button class="btn line" id="recx">Cancelar</button><button class="btn aji" id="recok">${I('check')} Listo</button></div></div></div>`;
  document.body.appendChild(caja);
  const fin = () => { clearInterval(tm); st.getTracks().forEach(t => t.stop()); caja.remove(); };
  const tm = setInterval(() => { seg = Math.floor((Date.now() - t0) / 1000); const e = caja.querySelector('#rect'); if (e) e.textContent = `0:${String(seg).padStart(2, '0')}`; if (seg >= 60) rec.stop(); }, 250);
  let cancelado = false;
  rec.ondataavailable = e => e.data.size && partes.push(e.data);
  rec.onstop = async () => { fin(); if (cancelado || !partes.length) return; const b = new Blob(partes, { type: rec.mimeType || 'audio/webm' }); if (b.size > 6e6) return toast('La nota es muy larga'); listo(await readFile(b)); toast('Nota de voz lista'); };
  caja.querySelector('#recx').onclick = () => { cancelado = true; rec.stop(); };
  caja.querySelector('#recok').onclick = () => rec.stop();
  rec.start();
}
// Pantalla de inicio en la app del celular (APK): "Cada día, una oportunidad"
(function splash(){
  const esApk = /SaveDayApp/i.test(navigator.userAgent) || matchMedia('(display-mode: standalone)').matches || /[?&]splash=1/.test(location.search);
  if (!esApk || sessionStorage.getItem('sd.splash')) return;
  try { sessionStorage.setItem('sd.splash', '1'); } catch (e) {}
  const el = document.createElement('div'); el.className = 'splash'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="sp-frase"><span class="sp-a">Cada día,</span><span class="sp-b">una oportunidad</span></div><div class="sp-logo">SaveDay</div>`;
  document.body.appendChild(el); setTimeout(() => el.classList.add('fuera'), 1900); setTimeout(() => el.remove(), 2500);
})();
// ==== v29: Búsqueda urgente ====
P.cam = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
P.drop = '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>';
const UCF = () => window.SAVEDAY_CONFIG.URGENTE || { TIPOS: [], DISTRITOS: [] };
const sinTilde = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function detectarUrgencia(txt){ const t = sinTilde(txt); let mejor = null, max = 0;
  for (const u of UCF().TIPOS) { const n = (t.match(new RegExp(u.claves, 'g')) || []).length; if (n > max) { max = n; mejor = u; } } return mejor; }
const zonaUrg = () => { const L = UCF().DISTRITOS || []; return L.length ? L.filter(x => x !== 'Surco' && x !== 'Magdalena') : [...Object.keys(LIMA_D), ...Object.keys(CALLAO_D), ...Object.keys(REGION_D)].sort((a, b) => a.localeCompare(b, 'es')); };
const enZonaUrg = dist => { const L = UCF().DISTRITOS || []; return L.length ? L.includes(dist) : true; };
const esUrgAhora = n => !!n && n.urgent && /^Ahora/.test(n.when || '');
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
VIEWS.urgente = async function(){
  if (!S.user) { toast('Inicia sesión para pedir ayuda urgente'); S.after = () => go('urgente'); return go('cuenta'); }
  if (!(S.services || []).length) S.services = await API.listServices();
  const C = UCF(); const d = S.urg ||= { txt: '', tipo: null, manual: false, fotos: [], audio: null, dist: null, lat: null, lng: null };
  S.dirs = await API.misDirecciones().catch(() => []);
  if (!d.dist && !d.otra) { const p0 = S.dirs[0]; if (p0) usarDir(d, p0); else d.dist = S.locDist || distGuardado() || (S.user && S.user.dist) || 'Miraflores'; }
  if (!d.dist) d.dist = S.locDist || distGuardado() || (S.user && S.user.dist) || 'Miraflores';
  const dibujar = () => {
    const piloto = enZonaUrg(d.dist === 'Surco' ? 'Santiago de Surco' : d.dist);
    const t = d.tipo; const cnt = t ? (S.services || []).filter(s => s.active && s.online && s.cat === t.cat && s.providerId !== S.user.id).length : 0;
    $('#app').innerHTML = `<div class="page urgp">
      <div class="banda roja"><button class="blink" id="ubk">Volver</button><h1>¿Qué pasó?</h1><p>Cuéntalo en una frase o con tu voz. Nosotros buscamos al especialista.</p></div>
      <div class="urg-box"><label class="sr" for="utx">Describe tu urgencia</label>
        <textarea id="utx" rows="3" maxlength="300" placeholder="Ej.: Se rompió el caño debajo del lavadero y sale mucha agua">${esc(d.txt)}</textarea>
        <div class="urg-tools"><span id="utipo">${t ? `<span class="urg-ok">${I('check')} ${esc(t.sub === 'Apertura de cerraduras con autorización' ? 'Cerrajería' : t.sub)} · ${esc(t.t.toLowerCase())}</span>` : '<span class="note">Elige abajo qué pasó</span>'}</span><span style="flex:1"></span>
          <button class="urg-r${d.audio ? ' on' : ''}" id="umic" aria-label="${d.audio ? 'Nota de voz lista. Grabar otra' : 'Grabar nota de voz'}">${I('mic')}</button>
          <label class="urg-r${d.fotos.length ? ' on' : ''}" aria-label="Agregar foto">${I('cam')}<input type="file" accept="image/*" id="ufo" hidden></label></div>
        ${d.fotos.length || d.audio ? `<p class="note" style="margin:6px 0 0">${d.fotos.length ? `${d.fotos.length} foto${d.fotos.length > 1 ? 's' : ''}` : ''}${d.fotos.length && d.audio ? ' · ' : ''}${d.audio ? 'Nota de voz lista' : ''}</p>` : ''}
      </div>
      <div class="urg-tipos" role="group" aria-label="Tipo de urgencia">${C.TIPOS.map(x => `<button class="urg-tipo" data-ut="${x.id}" aria-pressed="${t && t.id === x.id}">${I(x.ic)}<b>${esc(x.t)}</b></button>`).join('')}</div>
      <div class="urg-lista">
        ${S.dirs.length ? `<div class="urg-fila dirs">${I('pin')}<div class="dir-chips" role="group" aria-label="¿Dónde?">${S.dirs.map(x => `<button class="chip" data-udir="${x.id}" aria-pressed="${d.dirId === x.id}">${I(icoDir(x))}${esc(x.etiqueta)}</button>`).join('')}<button class="chip" data-udir="" aria-pressed="${!d.dirId}">Otra</button></div></div>` : ''}
        ${d.dirId ? `<div class="urg-fila"><span style="width:22px"></span><span class="urg-ft"><b>${esc(d.dist)}</b><span class="note">${esc(d.addr || 'Dirección guardada')}</span></span></div>`
          : `<div class="urg-fila">${S.dirs.length ? '<span style="width:22px"></span>' : I('pin')}<span class="urg-ft"><label for="udi"><b>¿Dónde?</b></label><select id="udi">${[...new Set([...(piloto ? [] : [d.dist]), ...zonaUrg()])].map(x => `<option ${x === d.dist ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></span><button class="link" id="ugps">Usar mi ubicación</button></div>
             ${S.dirs.length < 5 ? `<div class="urg-fila"><span style="width:22px"></span><button class="link" id="uguarda">${I('plus')} Guardar esta dirección</button></div>` : ''}`}
        <div class="urg-fila">${I('clock')}<span class="urg-ft"><b>Ahora mismo</b><span class="note">Llegada estimada en 15 a 40 min</span></span></div>
      </div>
      ${piloto ? '' : `<div class="urg-aviso warn">${I('pin')}<span>Las urgencias aún no llegan a <b>${esc(d.dist)}</b>. Estamos empezando por algunos distritos de Lima. Puedes publicar una solicitud normal marcada como urgente.</span></div>`}
      <div class="urg-aviso">${I('sparkle')}<span>Las urgencias pueden tener un <b>recargo de hasta ${Math.round((C.RECARGO || .2) * 100)} %</b>. Verás el precio antes de aceptar.${t && cnt ? ` Ahora hay <b>${cnt} en línea</b> para esto.` : ''}</span></div>
      ${piloto ? `<button class="btn urg-go big" id="ugo">${I('bolt')} Buscar ayuda ahora</button>` : `<button class="btn aji big" id="unorm">${I('send')} Publicar solicitud urgente</button>`}
      <p class="note center">Solo personas con DNI, rostro y antecedentes verificados</p></div>`;
    const tx = $('#utx');
    tx.oninput = () => { d.txt = tx.value; if (d.manual) return; const k = detectarUrgencia(d.txt); if ((k && k.id) !== (d.tipo && d.tipo.id)) { d.tipo = k; const pos = tx.selectionStart; dibujar(); const t2 = $('#utx'); t2.focus(); t2.setSelectionRange(pos, pos); } };
    $('#ubk').onclick = () => go('inicio');
    $$('[data-ut]').forEach(b => b.onclick = () => { d.tipo = C.TIPOS.find(x => x.id === b.dataset.ut); d.manual = true; dibujar(); });
    $('#umic').onclick = () => grabarNota(a => { d.audio = a; dibujar(); });
    $('#ufo').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 4e6) return toast('La foto pesa más de 4 MB'); if (d.fotos.length >= 3) return toast('Máximo 3 fotos'); d.fotos.push(await readFile(f)); dibujar(); };
    $$('[data-udir]').forEach(b => b.onclick = () => { const x = S.dirs.find(y => y.id === b.dataset.udir); if (x) { d.otra = false; usarDir(d, x); } else { d.otra = true; d.dirId = null; d.addr = ''; } dibujar(); });
    { const ug = $('#uguarda'); if (ug) ug.onclick = () => editarDireccion({ dist: d.dist, lat: d.lat, lng: d.lng, ref: '' }, async id => { S.dirs = await API.misDirecciones(); const x = S.dirs.find(y => y.id === id); if (x) usarDir(d, x); dibujar(); }); }
    { const ud = $('#udi'); if (ud) ud.onchange = e => { d.dist = e.target.value; d.lat = d.lng = null; dibujar(); }; }
    if ($('#ugps')) $('#ugps').onclick = () => { if (!navigator.geolocation) return toast('Tu navegador no comparte ubicación');
      navigator.geolocation.getCurrentPosition(p => { const k = distritoCercano(p.coords.latitude, p.coords.longitude); S.loc = [p.coords.latitude, p.coords.longitude]; S.locReal = true;
        if (k) { d.dist = k; d.lat = p.coords.latitude; d.lng = p.coords.longitude; S.locDist = k; distGuardado(k); const cerca = dirCercana(d.lat, d.lng); if (cerca) { usarDir(d, cerca); toast(`Estás en ${cerca.etiqueta}`); } else toast(`Usando tu ubicación: ${k}`); } dibujar(); }, () => toast('No pudimos obtener tu ubicación. Elige tu distrito.'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }); };
    const listo = () => { if (!d.tipo && (d.txt || '').trim().length < 6 && !d.audio) { toast('Elige qué pasó o cuéntalo en una frase'); $('#utx').focus(); return false; }
      if (!d.tipo) { toast('Elige qué tipo de urgencia es'); return false; } return true; };
    const un = $('#unorm'); if (un) un.onclick = run(async () => { if (!listo()) return; un.disabled = true;
      // Fuera de la zona piloto: se publica directo como solicitud urgente con lo que ya contó (sin repetir el asistente)
      try { const hoyIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 10);
        const id = await API.createNeed({ cat: d.tipo.cat, sub: d.tipo.sub, desc: protegerTexto((d.txt || '').trim() || (d.audio ? 'Nota de voz' : d.tipo.t)).texto, budget: 'A convenir', budgetAmt: null, when: 'Hoy, es urgente', whenKey: 'hoy', date: hoyIso, slot: 'Cualquier hora', hora: null,
          urgent: true, dist: d.dist, lat: d.lat, lng: d.lng, addr: protegerDireccion(d.addr) || null, photos: d.fotos, photo: d.fotos[0] || null, audio: d.audio });
        trasPublicar(d); S.urg = null; toast('¡Publicada! Te avisamos cuando lleguen cotizaciones.', 'exito'); S.cotSeg = 'pedi'; S.solAbierta = id; go('cotizaciones'); } catch (e) { un.disabled = false; throw e; } });
    const bg = $('#ugo'); if (bg) bg.onclick = run(async () => { if (!listo()) return; bg.disabled = true;
      try { const desc = protegerTexto((d.txt || '').trim() || (d.audio ? 'Nota de voz' : d.tipo.t)).texto; const hoyIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 10);
        const id = await API.createNeed({ cat: d.tipo.cat, sub: d.tipo.sub, desc, budget: 'Urgente · a convenir', budgetAmt: null, when: 'Ahora (urgente)', whenKey: 'ahora', date: hoyIso, slot: 'Ahora', hora: null,
          urgent: true, dist: d.dist, lat: d.lat, lng: d.lng, addr: protegerDireccion(d.addr) || null, photos: d.fotos, photo: d.fotos[0] || null, audio: d.audio });
        trasPublicar(d); S.urg = null; S.urgId = id; go('urgbusca'); } catch (e) { bg.disabled = false; throw e; } });
  };
  dibujar();
};
VIEWS.urgencias = VIEWS.urgente;

let urgPoll, urgReloj;
VIEWS.urgbusca = async function(){
  const id = S.urgId; if (!id) return go('urgente');
  clearInterval(urgPoll); clearInterval(urgReloj);
  if (!(S.services || []).length) S.services = await API.listServices();
  const C = UCF(); let firma = '', st = null, aceptando = false;
  const svc = sid => (S.services || []).find(s => s.id === sid) || { name: 'Proveedor', sub: '', rating: 0, n: 0 };
  const fin = () => { clearInterval(urgPoll); clearInterval(urgReloj); };
  const quien = sub => ({ 'gasfitería': 'gasfitero', 'electricista': 'electricista' })[String(sub || '').toLowerCase()] || 'cerrajero';
  const tarjeta = (q, k) => { const s = svc(q.serviceId); const n = st.need, desde = n.lat != null ? [n.lat, n.lng] : GEO[n.dist] || miLugar(); const km = geoOf(s) ? kmEntre(desde, geoOf(s)) : null; const ct = q.counter;
    const nota = String(q.detail || '').replace(/^Urgencia: llego en \d+ min\.\s*/i, '');
    return `<article class="u-ofe"><div class="u-l"><button class="avr" data-open="${s.id || ''}" aria-label="Ver perfil de ${esc(s.name)}">${avatar(s)}</button><span class="t"><b>${esc(primerNombre(s))} puede ir</b><span>${q.eta ? `Llega en ${q.eta} min` : 'Coordina la hora'}${km == null ? '' : `, a ${km < 10 ? km.toFixed(1) : Math.round(km)} km`}</span><small>${s.n ? `${s.rating.toFixed(1)} de 5, ${s.n} reseñas` : 'Nuevo en SaveDay'}</small></span><b class="amt">${q.prev && q.prev > q.amount ? `<s>S/ ${q.prev}</s> ` : ''}S/ ${q.amount}</b></div>
      ${nota ? `<p>${esc(nota)}</p>` : ''}${ct && ct.status === 'pendiente' ? `<p class="u-neg">Propusiste <b>S/ ${ct.amount}</b>. Esperando su respuesta…</p>` : ct && ct.status === 'rechazada' ? `<p class="u-neg">No puede por S/ ${ct.amount}. Mantiene S/ ${q.amount}.</p>` : q.prev && q.prev > q.amount ? `<p class="u-neg">Te bajó el precio a <b>S/ ${q.amount}</b>. Es su último precio.</p>` : ''}
      <div class="u-acc"><button class="btn aji" data-uacep="${k}">Aceptar y que venga</button>${(ct && ct.status === 'pendiente') || (q.prev && q.prev > q.amount) ? '' : `<button class="btn line" data-uneg="${k}">Proponer precio</button>`}</div><button class="link" data-upreg="${q.chatId}">Preguntarle algo antes</button></article>`; };
  const pintar = () => { if (!st) return; const n = st.need; const t0 = n.ts; const espera = Date.now() - t0 > (C.ESPERA_MIN || 5) * 60e3;
    const qs = (st.quotes || []).filter(q => q.status === 'pendiente' || q.status == null).sort((a, b) => (a.eta || 99) - (b.eta || 99) || a.amount - b.amount);
    if (n.status !== 'abierta' || !esUrgAhora(n)) { fin(); if (n.status !== 'abierta') S.urgId = null; if (!n.chosenChat) toast(n.status !== 'abierta' ? 'Esta urgencia ya está cerrada' : 'La pasamos a solicitud normal'); S.cotSeg = n.chosenChat ? 'citas' : 'pedi'; S.solAbierta = n.id; return go('cotizaciones'); }
    const fila = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
    $('#app').innerHTML = `<div class="page buscando ${qs.length ? 'con' : ''}"><div class="banda roja"><div class="b-l2"><span>${esc((n.desc || n.sub).slice(0, 60))}</span><button class="blink" id="ucan">Cancelar</button></div>
        <h1>${qs.length ? (qs.length === 1 ? 'Alguien puede ir ahora' : `${qs.length} personas pueden ir`) : `Buscando ${quien(n.sub)} cerca de ti`}</h1><b class="reloj" id="ureloj" role="timer">${mmss(Date.now() - t0)}</b>
        <dl>${fila(`Avisados a menos de ${n.radio || C.RADIO_KM} km`, st.avisados)}${st.vieron != null ? fila('Ya lo vieron', st.vieron) : ''}${fila('Pueden ir', qs.length)}</dl></div>
      ${qs.length ? `${qs.map(tarjeta).join('')}<p class="note">El precio ya incluye el recargo por urgencia. Pagas al terminar.</p>`
        : espera ? `<div class="u-nadie"><h2>Aún nadie pudo ir</h2><p>Amplía la zona o déjala como pedido normal para recibir cotizaciones.</p>${(n.radio || C.RADIO_KM) < C.RADIO_MAX_KM ? `<button class="btn aji ancho" id="uamp">Buscar hasta ${C.RADIO_MAX_KM} km</button>` : ''}<button class="btn line ancho" id="unor">Dejarla como pedido normal</button></div>`
        : `<p class="note">Avisamos solo a personas verificadas y en línea. Si en ${C.ESPERA_MIN} minutos nadie responde, te damos opciones.</p>`}</div>`;
    bindCards();
    if (qs.length) {
      $$('[data-upreg]').forEach(b => b.onclick = () => abrirChat(b.dataset.upreg));   // la lista sigue actualizándose debajo
      $$('[data-uneg]').forEach(b => b.onclick = () => { const q = qs[+b.dataset.uneg]; propuestaPrecio({ chatId: q.chatId, actual: q.amount, soyProv: false, urgente: true, despues: ok => { if (ok) { firma = ''; tick(); } } }); });
      $$('[data-uacep]').forEach(b => b.onclick = run(async () => { const q = qs[+b.dataset.uacep]; const s = svc(q.serviceId);
        if (aceptando || !(await confirmar(`${s.name.split(' ')[0]} va ahora por S/ ${q.amount}${q.eta ? ` y llega en unos ${q.eta} min` : ''}. Pagas al terminar.${qs.length > 1 ? ' Las otras ofertas se cierran solas.' : ''}`, 'Sí, que venga'))) return;
        aceptando = true; fin(); try { await API.urgAceptar(id, { ...q, slot: slotAhora(q.eta) }); } catch (e) { aceptando = false; urgPoll = setInterval(tick, 2500); throw e; } S.urgId = null; S.unread = null;
        S.cotSeg = 'citas'; go('cotizaciones'); toast('¡Listo! Ya le avisamos y cancelamos a los demás.', 'exito'); abrirChat(q.chatId); }));
    }
    const ca = $('#ucan'); if (ca) ca.onclick = run(async () => { if (!(await confirmar('Dejaremos de buscar y avisaremos a quienes respondieron.', 'Sí, cancelar'))) return; fin(); await API.closeNeed(id); S.urgId = null; toast('Búsqueda cancelada'); go('inicio'); });
    const am = $('#uamp'); if (am) am.onclick = run(async () => { await API.urgAmpliar(id); toast(`Ampliamos la búsqueda a ${C.RADIO_MAX_KM} km`); firma = ''; await tick(); });
    const no = $('#unor'); if (no) no.onclick = run(async () => { await API.urgANormal(id); fin(); S.urgId = null; toast('Ahora es una solicitud normal: te llegarán cotizaciones'); S.cotSeg = 'pedi'; S.solAbierta = id; go('cotizaciones'); });
  };
  const tick = async () => { if (S.view !== 'urgbusca') return fin(); try { st = await API.urgStatus(id); } catch (e) { return; }
    const espera = Date.now() - st.need.ts > (C.ESPERA_MIN || 5) * 60e3;
    const f = JSON.stringify([st.need.status, st.need.when, st.need.radio, st.avisados, st.vieron, espera, (st.quotes || []).map(q => [q.msgId, q.status, q.amount])]);
    if (f !== firma) { firma = f; pintar(); } };
  await tick(); urgPoll = setInterval(tick, 2500);
  urgReloj = setInterval(() => { if (S.view !== 'urgbusca' || !st) return fin(); const r = $('#ureloj'); if (r) r.textContent = mmss(Date.now() - st.need.ts); }, 1000);
};

// ---- Lado del técnico: alerta de urgencia en pantalla completa ----
const urgVistos = () => { try { return JSON.parse(localStorage.getItem('saveday.urgvistos') || '[]'); } catch (e) { return []; } };
const urgVisto = id => { try { localStorage.setItem('saveday.urgvistos', JSON.stringify([id, ...urgVistos()].slice(0, 60))); } catch (e) {} };
async function revisarUrgencias(){
  if (!S.user || document.hidden || $('.urg-alerta') || S.view === 'urgbusca') return;
  const C = UCF(); const mis = (S.services || []).filter(s => s.providerId === S.user.id && s.active && s.verified !== false && C.TIPOS.some(t => t.cat === s.cat));
  if (!mis.length) return;
  let L; try { L = await API.providerNeeds(); } catch (e) { return; }
  const vistos = urgVistos();
  const n = L.find(n => esUrgAhora(n) && n.status === 'abierta' && !n.myQuote && !vistos.includes(n.id) && Date.now() - n.ts < (C.VIGENCIA_MIN || 20) * 60e3 && (n.km == null || n.km <= (n.radio || C.RADIO_MAX_KM || 15)) && mis.some(s => s.cat === n.cat && (!n.sub || subsDe(s).includes(n.sub))));
  if (n) alertaUrgente(n, mis.find(s => s.cat === n.cat && subsDe(s).includes(n.sub)) || mis.find(s => s.cat === n.cat));
}
function alertaUrgente(n, s){
  const C = UCF(); const seg = C.SEG_RESPUESTA || 60; const base = Math.round((/hora/.test(s.unit || '') ? s.price * 2 : s.price) || 60);
  let monto = Math.round(base * (1 + (C.RECARGO || .2))), eta = n.km != null ? Math.min(45, Math.max(15, Math.round((8 + n.km * 3) / 5) * 5)) : 15; const t0 = Date.now();
  const com = (window.SAVEDAY_CONFIG.COMISION || .07);
  const el = document.createElement('div'); el.className = 'urg-alerta'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ualt');
  const ci = n.clientInfo || {}; const nom = (ci.name || 'Cliente').split(' ')[0];
  const pinta = () => { el.innerHTML = `<div class="ua-in"><div class="urg-top"><span class="urg-tag blanco">${I('bolt')} Pedido urgente</span><span style="flex:1"></span><span class="ua-sub">Ahora</span></div>
    <div class="ua-cab"><div class="ua-reloj"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="36" class="f"/><circle cx="42" cy="42" r="36" class="r" id="uarc" stroke-dasharray="226" stroke-dashoffset="0" transform="rotate(-90 42 42)"/></svg><b id="uas">${seg} s</b></div>
      <div><h1 id="ualt">${esc(n.sub)}</h1><span class="ua-sub">${esc(n.dist)}${n.km != null ? (n.km < 1 ? " · a menos de 1 km" : ` · a ${n.km} km de ti`) : ''}</span></div></div>
    <div class="ua-desc">“${esc(n.desc || '')}”<div class="ua-chips">${(n.fotos || []).length ? `<span>${n.fotos.length} foto${n.fotos.length > 1 ? 's' : ''}</span>` : ''}<span>${esc(nom)}${ci.rating ? ` · ★ ${ci.rating}` : ''}</span></div>${notaVoz(n.audioUrl)}</div>
    <div class="ua-precio"><span class="note">Tu precio</span>
      <div class="ua-step"><button class="btn line" id="uamen" aria-label="Bajar precio">−</button><b>S/ ${monto}</b><button class="btn line" id="uamas" aria-label="Subir precio">+</button></div>
      <div class="ua-calc"><span>Sugerido S/ ${base} + urgencia ${Math.round((C.RECARGO || .2) * 100)} %</span><b>Recibes S/ ${Math.round(monto * (1 - com))}</b></div>
      <div class="ua-eta" role="group" aria-label="¿En cuánto llegas?">${[15, 30, 45].map(m => `<button data-ueta="${m}" aria-pressed="${eta === m}">Llego en ${m}</button>`).join('')}</div></div>
    <button class="btn big ua-si" id="uasi">Puedo ir ahora</button><button class="btn ua-no" id="uano">No puedo</button>
    <p class="ua-sub center">Solo te llegan urgencias si estás en línea. Responder rápido sube tu ranking.</p></div>`;
    el.querySelector('#uamen').onclick = () => { monto = Math.max(Math.round(base * .8), monto - 5); pinta(); };
    el.querySelector('#uamas').onclick = () => { monto = Math.min(base * 3, monto + 5); pinta(); };
    el.querySelectorAll('[data-ueta]').forEach(b => b.onclick = () => { eta = +b.dataset.ueta; pinta(); });
    el.querySelector('#uano').onclick = () => cerrar();
    el.querySelector('#uasi').onclick = run(async () => { const b = el.querySelector('#uasi'); b.disabled = true;
      try { await API.quoteNeed(n.id, { amount: monto, eta, detail: `Urgencia: llego en ${eta} min. ${n.sub}: voy con herramientas y repuestos básicos.` }); } catch (e) { b.disabled = false; throw e; }
      cerrar(); toast(`Enviado. Si ${nom} te elige, te avisamos al instante.`, 'exito'); });
    reloj(); };
  const cerrar = () => { clearInterval(tm); urgVisto(n.id); el.remove(); };
  // Si el cliente cancela o elige a otro, la alerta se cierra sola
  const sigue = async () => { try { const L = await API.providerNeeds(); if (el.isConnected && !L.some(x => x.id === n.id && x.status === 'abierta')) { cerrar(); toast('Esa urgencia ya se cerró'); } } catch (e) {} };
  const reloj = () => { const r = Math.max(0, seg - Math.floor((Date.now() - t0) / 1000)); const b = el.querySelector('#uas'); if (b) b.textContent = `${r} s`;
    const a = el.querySelector('#uarc'); if (a) a.setAttribute('stroke-dashoffset', String(Math.round(226 * (1 - r / seg)))); if (!r) { cerrar(); toast('Se acabó el tiempo para esa urgencia'); } };
  const tm = setInterval(() => { reloj(); if (el.isConnected && Math.round((Date.now() - t0) / 1000) % 5 === 0) sigue(); }, 1000);
  document.body.appendChild(el); pinta(); sonarUrgencia(el); try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
  const f = el.querySelector('#uasi'); if (f) f.focus();
}
setInterval(revisarUrgencias, 8000); setTimeout(revisarUrgencias, 2500);
// ==== /v29 ====

// ==== v31: Direcciones guardadas ====
const icoDir = x => /casa|hogar|depa/i.test(x.etiqueta) ? 'home' : /trabajo|oficina/i.test(x.etiqueta) ? 'bag' : /pap|mam|famil/i.test(x.etiqueta) ? 'heart' : 'pin';
function usarDir(d, x){ d.dirId = x.id; d.dist = x.dist || d.dist; d.lat = x.lat ?? null; d.lng = x.lng ?? null; d.addr = x.ref || ''; }
// La dirección guardada sigue activa mientras no se mueva el punto
function dirActiva(d){ const x = d.dirId && (S.dirs || []).find(y => y.id === d.dirId); if (!x) return null;
  return (x.lat == null ? d.lat == null : d.lat != null && Math.abs(d.lat - x.lat) < 2e-4 && Math.abs(d.lng - x.lng) < 2e-4) ? x : null; }
function dirCercana(lat, lng){ return (S.dirs || []).find(x => x.lat != null && kmEntre([lat, lng], [x.lat, x.lng]) < 0.2) || null; }
// Después de publicar: suma un uso, o si la misma ubicación sin guardar ya se usó 2 veces, ofrece guardarla
function trasPublicar(d){
  const x = dirActiva(d); if (x) { API.usarDireccion(x.id).then(() => API.misDirecciones()).then(L => { S.dirs = L; }).catch(() => {}); return; }
  if (d.lat == null || (S.dirs || []).length >= 5) return;
  let M = {}; try { M = JSON.parse(localStorage.getItem('saveday.ubis') || '{}'); } catch (e) {}
  const k = d.lat.toFixed(3) + ',' + d.lng.toFixed(3); M[k] = (M[k] || 0) + 1; try { localStorage.setItem('saveday.ubis', JSON.stringify(M)); } catch (e) {}
  if (M[k] === 2) setTimeout(() => editarDireccion({ dist: d.dist, lat: d.lat, lng: d.lng, ref: d.addr, sugerida: true }, async () => { S.dirs = await API.misDirecciones(); }), 1200);
}
function editarDireccion(x = {}, despues){
  const nuevo = !x.id; const yaCasa = (S.dirs || []).some(y => /casa/i.test(y.etiqueta) && y.id !== x.id);
  const v = { etiqueta: x.etiqueta || (nuevo ? (yaCasa ? 'Trabajo' : 'Casa') : ''), ref: x.ref || '', dist: x.dist || S.locDist || distGuardado() || 'Miraflores', lat: x.lat ?? null, lng: x.lng ?? null, pred: !!x.pred };
  const pinta = () => { openModal(`<div class="pad"><h2>${x.sugerida ? '¿Guardamos esta dirección?' : nuevo ? 'Nueva dirección' : 'Editar dirección'}</h2>
    ${x.sugerida ? '<p class="note">La usaste 2 veces. Guárdala y la próxima vez queda lista con un toque.</p>' : ''}
    <span class="lbl">Nombre</span><div class="chips wrap">${['Casa', 'Trabajo', 'Casa de mis papás'].map(e => `<button class="chip" data-det="${e}" aria-pressed="${v.etiqueta === e}">${I(icoDir({ etiqueta: e }))}${e}</button>`).join('')}</div>
    <div class="field"><label for="deti">O escribe uno</label><input id="deti" maxlength="30" value="${esc(v.etiqueta)}"></div>
    <div class="field"><label for="dref">Dirección y referencia</label><input id="dref" maxlength="140" autocomplete="street-address" placeholder="Ej.: Jr. Las Flores 245, dpto. 302, puerta verde" value="${esc(v.ref)}"></div>
    <div class="field"><label for="ddis">Distrito</label><select id="ddis">${distOptions(v.dist, false)}</select></div>
    <div class="ubi ${v.lat != null ? 'ok' : ''}">${I('pin')}<div class="ubi-tx"><b>${v.lat != null ? 'Punto exacto guardado' : 'Sin punto exacto'}</b><span>${v.lat != null ? 'Se usará para calcular distancias y llegar a tu puerta' : 'Si estás ahí ahora, usa tu ubicación'}</span></div><button class="btn sm line" id="dgps">${I('pin')} Usar mi ubicación</button></div>
    <label class="chk" style="margin-top:12px"><input type="checkbox" id="dpred" ${v.pred ? 'checked' : ''}> Usarla por defecto</label>
    <p class="note">${I('shield')} Solo tú ves tus direcciones. La persona que elijas recibe la ubicación de ese pedido, nada más.</p>
    <div class="wz-foot"><button class="btn line" id="dno">${x.sugerida ? 'Ahora no' : 'Cancelar'}</button><button class="btn aji" id="dsi">Guardar</button></div></div>`);
    const lee = () => { v.etiqueta = $('#deti').value; v.ref = $('#dref').value; v.dist = $('#ddis').value; v.pred = $('#dpred').checked; };
    $$('[data-det]').forEach(b => b.onclick = () => { lee(); v.etiqueta = b.dataset.det; pinta(); });
    $('#ddis').onchange = () => { lee(); v.lat = v.lng = null; pinta(); };
    $('#dgps').onclick = () => { lee(); if (!navigator.geolocation) return toast('Tu navegador no comparte ubicación');
      navigator.geolocation.getCurrentPosition(p => { v.lat = +p.coords.latitude.toFixed(6); v.lng = +p.coords.longitude.toFixed(6); const k = distritoCercano(v.lat, v.lng); if (k) v.dist = k; pinta(); }, () => toast('No pudimos obtener tu ubicación'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }); };
    $('#dno').onclick = () => close();
    $('#dsi').onclick = run(async () => { lee(); const id = await API.guardarDireccion({ id: x.id, etiqueta: v.etiqueta, ref: protegerDireccion(v.ref), dist: v.dist, lat: v.lat, lng: v.lng, pred: v.pred });
      close(); toast(`Guardada como ${v.etiqueta.trim()}`); despues && despues(id); }); };
  pinta();
}
async function pintarDirecciones(){
  const box = $('#misdirs'); if (!box || !S.user) return;
  S.dirs = await API.misDirecciones().catch(() => []);
  box.innerHTML = `<div class="section-h"><h2>${I('pin')} Mis direcciones</h2><small>${S.dirs.length} de 5</small></div>
    ${S.dirs.length ? `<div class="seglist">${S.dirs.map(x => `<div class="segitem dir">${I(icoDir(x))}<div class="dir-tx"><b>${esc(x.etiqueta)} ${x.pred ? '<span class="pill ok">Por defecto</span>' : ''}</b><span>${esc([x.ref, x.dist].filter(Boolean).join(' · '))}${x.usos ? ` · usada ${x.usos} ${x.usos === 1 ? 'vez' : 'veces'}` : ''}</span></div>
      <div class="dir-acc">${x.pred ? '' : `<button class="btn sm line" data-dpred="${x.id}">Por defecto</button>`}<button class="btn sm line" data-dedit="${x.id}">Editar</button><button class="iconbtn" data-dborra="${x.id}" aria-label="Borrar ${esc(x.etiqueta)}">${I('trash')}</button></div></div>`).join('')}</div>`
      : '<p class="note">Guarda Casa, Trabajo u otras para pedir con un toque.</p>'}
    ${S.dirs.length < 5 ? `<button class="btn line sm" id="dnueva" style="margin-top:10px">${I('plus')} Agregar dirección</button>` : ''}`;
  const otra = () => pintarDirecciones();
  { const n = $('#dnueva'); if (n) n.onclick = () => editarDireccion({}, otra); }
  $$('[data-dedit]').forEach(b => b.onclick = () => editarDireccion(S.dirs.find(x => x.id === b.dataset.dedit), otra));
  $$('[data-dpred]').forEach(b => b.onclick = run(async () => { const x = S.dirs.find(y => y.id === b.dataset.dpred); await API.guardarDireccion({ ...x, pred: true }); toast(`${x.etiqueta} queda por defecto`); otra(); }));
  $$('[data-dborra]').forEach(b => b.onclick = run(async () => { const x = S.dirs.find(y => y.id === b.dataset.dborra); if (!(await confirmar(`Se borrará "${x.etiqueta}" de tus direcciones.`, 'Sí, borrar'))) return; await API.borrarDireccion(x.id); toast('Dirección borrada'); otra(); }));
}
// ==== /v31 ====
// ==== v34: portada pública (lo primero que ve quien entra a la web sin cuenta) ====
// Cotizaciones de muestra para enseñar cómo se compara (van rotuladas como ejemplo)
const PT_COTIZA = [
  { n: 'Rosa', seed: 1207, g: 'f', age: 41, precio: 85, min: 40, nota: 4.9, det: 'Cambio de caño, incluye teflón y sellador' },
  { n: 'Hugo', seed: 2215, g: 'm', age: 35, precio: 70, min: 90, nota: 4.6, det: 'Solo mano de obra, el caño lo pones tú' },
  { n: 'Nilton', seed: 3321, g: 'm', age: 29, precio: 110, min: 25, nota: 4.8, det: 'Llevo el caño nuevo y lo dejo instalado' }
];
const PT_ORDEN = [['precio', 'Menor precio', (a, b) => a.precio - b.precio], ['min', 'Llega antes', (a, b) => a.min - b.min], ['nota', 'Mejor calificación', (a, b) => b.nota - a.nota]];
function tocaPortada(){
  const esApk = /SaveDayApp/i.test(navigator.userAgent) || matchMedia('(display-mode: standalone)').matches;
  return !S.user && !esApk && !/[?&](app|splash|code|error)=/.test(location.search) && !/access_token|error/.test(location.hash);
}
const ptTiempo = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
VIEWS.portada = async function(){
  const com = C.COMISION || .07, pct = Math.round(com * 100);
  const logo = $('#home').innerHTML;
  $('#app').innerHTML = `<div class="pt">
  <section class="pt-hero">
    <div class="pt-nav"><span class="pt-logo">${logo}</span><span class="pt-demo">Beta</span><button class="pt-link" data-pt="entrar">Ingresar</button></div>
    <div class="pt-h">
      <h1>Conectamos<br>necesidades con<br>oportunidades</h1>
      <p>Gente verificada cerca de ti.</p>
      <div class="pt-acc"><button class="pt-btn roja" data-pt="urgente">${I('bolt')} Es urgente</button><button class="pt-btn" data-pt="pedir">Cotizar</button></div>
    </div>
    <div class="pt-foto">${fotosVida()}</div>
  </section>

  <section class="pt-compara" aria-labelledby="pt2"><div class="pt-in">
    <div class="pt-cab"><h2 id="pt2">Compara antes de decir que sí</h2><p>Precio, hora de llegada y calificación, lado a lado. Si algo no te cuadra, propones otro monto.</p></div>
    <div class="pt-barra"><span>Ejemplo: cambiar un caño en Surquillo</span><div role="group" aria-label="Ordenar el ejemplo">${PT_ORDEN.map(([k, t], i) => `<button data-ord="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>
    <ol class="pt-cot" id="ptcot"></ol>
  </div></section>

  <section class="pt-quien" aria-labelledby="pt3"><div class="pt-in">
    <h2 id="pt3">Antes de que toque tu puerta, revisamos quién es</h2>
    <dl><div><dt>Su DNI</dt><dd>Una sola cuenta por persona. El número se guarda cifrado.</dd></div>
      <div><dt>Su rostro</dt><dd>Una selfie en vivo que se compara con la foto del documento.</dd></div>
      <div><dt>Sus antecedentes</dt><dd>El Certificado Único Laboral que emite el Ministerio de Trabajo.</dd></div>
      <div><dt>Tu número, en privado</dt><dd>Todo se coordina por el chat de SaveDay. Nadie ve tu teléfono.</dd></div></dl>
  </div></section>

  <section class="pt-gana" aria-labelledby="pt4"><div class="pt-in">
    <div><h2 id="pt4">¿Eres trabajador?</h2><p>Publicar es gratis. Pagas ${pct} % solo cuando terminas el trabajo.</p>
      <button class="pt-btn" data-pt="trabajar">Ofrecer mis servicios</button></div>
    <div class="pt-calc"><label for="ptmonto">Si cobras por el trabajo</label><output id="ptcobra" for="ptmonto"></output>
      <input type="range" id="ptmonto" min="30" max="600" step="10" value="120">
      <p><span>Comisión de SaveDay</span><b id="ptcom"></b></p><p class="tot"><span>Te quedan</span><b id="ptneto"></b></p></div>
  </div></section>

  <section class="pt-dudas" aria-labelledby="pt5"><div class="pt-in"><h2 id="pt5">Lo que suelen preguntar</h2><div>
    <details><summary>¿Cuánto cuesta pedir un servicio?</summary><p>Usar SaveDay no te cuesta nada. Solo pagas el trabajo, al precio que acordaste.</p></details>
    <details><summary>¿Y si no viene?</summary><p>Lo reportas desde la cita, hasta 72 horas después. El equipo revisa el caso, y quien falta pierde su comisión y baja en las búsquedas.</p></details>
    <details><summary>¿Todos están verificados?</summary><p>Quien pasó la revisión lleva el sello junto a su nombre. Si todavía está en revisión, su perfil lo dice.</p></details>
    <details><summary>¿En qué ciudades funciona?</summary><p>En Lima, el Callao y ciudades de las demás regiones. Si no hay nadie en tu distrito, te mostramos a los más cercanos.</p></details>
  </div></div></section>

  <footer class="pt-pie"><div class="pt-in"><div class="pt-cierre"><span class="pt-gran">${logo}</span><button class="pt-btn" data-pt="pedir">Pedir cotizaciones</button></div>
    <div class="pt-legal"><span>Lima, Perú</span><button class="pt-link" data-legal="terminos">Términos</button><button class="pt-link" data-legal="privacidad">Datos personales</button><button class="pt-link" data-act="reclamo">Libro de Reclamaciones</button><a class="pt-link" href="https://unsplash.com/license" target="_blank" rel="noopener">Fotos: Unsplash</a></div></div></footer>
  </div>`;
  const irA = { urgente: () => go('urgente'), pedir: () => publicarNecesidad(), ver: () => go('inicio'), entrar: () => go('cuenta'), trabajar: () => { go('cuenta'); setTimeout(() => unete(), 0); } };
  $$('[data-pt]').forEach(b => b.onclick = () => irA[b.dataset.pt]());
  vidaFotos($('.pt-foto'));
  const pinta = k => { const o = PT_ORDEN.find(x => x[0] === k); $$('[data-ord]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ord === k));
    $('#ptcot').innerHTML = [...PT_COTIZA].sort(o[2]).map(q => `<li>${av(q)}<span class="pt-n"><b>${q.n}</b><small>${q.det}</small></span><span class="pt-d${k === 'nota' ? ' on' : ''}"><b>${q.nota.toFixed(1)}</b><small>de 5</small></span><span class="pt-d${k === 'min' ? ' on' : ''}"><b>${ptTiempo(q.min)}</b><small>en llegar</small></span><span class="pt-d${k === 'precio' ? ' on' : ''}"><b>S/ ${q.precio}</b><small>todo el trabajo</small></span></li>`).join(''); };
  $$('[data-ord]').forEach(b => b.onclick = () => pinta(b.dataset.ord)); pinta('precio');
  const r = $('#ptmonto'); const calc = () => { const m = +r.value, c = Math.round(m * com * 100) / 100; $('#ptcobra').textContent = soles(m); $('#ptcom').textContent = '− ' + soles(c); $('#ptneto').textContent = soles(m - c); }; r.oninput = calc; calc();
};
// Reproductor de la nota de voz de una solicitud
const notaVoz = u => u ? `<div class="nvoz">${I('mic')}<audio controls preload="none" src="${esc(u)}" aria-label="Nota de voz del cliente"></audio></div>` : '';
// ==== /v34 ====

// ==== v40: sonidos ====
// Los archivos están en sonidos.js. Con la app cerrada o en segundo plano no suena nada.
let sonCtx = null; const sonBuf = {}, sonUlt = {};
const sonidoActivo = () => { try { return localStorage.getItem('saveday.sonido') !== 'no'; } catch (e) { return true; } };
const SON_ESPERA = { error: 4000, mensaje: 1500, solicitud_nueva: 40000, notificacion: 1500, recordatorio: 5000, pago: 3000 }; // ms antes de repetir el mismo
const SON_VOL = { mensaje: .8, solicitud_nueva: 1 };
let sonLibre = false;
// iPhone, iPad y Safari: un reproductor de audio normal. Se desbloquea con el primer toque y suena aunque el iPhone esté en silencio
const SON_APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || /^Apple/.test(navigator.vendor || '');
const SON_NADA = 'data:audio/wav;base64,'+sonSilencio();
function sonSilencio(){ const n = 800, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), t = (p, x) => { for (let i = 0; i < x.length; i++) b[p + i] = x.charCodeAt(i); };
  t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true);
  return btoa(String.fromCharCode(...b)); }
let sonEl = null, sonElOk = false, sonFallo = '';
let sonPide = false;
function sonDespiertaApple(ev){ if (sonElOk || sonPide || !sonidoActivo() || (ev && /^pointer/.test(ev.type))) return; try { if (!sonEl) { sonEl = new Audio(); sonEl.setAttribute('playsinline', ''); sonEl.preload = 'auto'; }
  sonEl.src = SON_NADA; sonPide = true; const p = sonEl.play(); if (p) p.then(() => { sonElOk = true; sonPide = false; }, () => { sonPide = false; }); } catch (e) {} }
function sonDespierta(ev){ // el navegador solo deja sonar después de un toque
  if (SON_APPLE) return sonDespiertaApple(ev);
  try { const A = window.AudioContext || window.webkitAudioContext; if (!A || !sonidoActivo()) return;
    sonCtx ||= new A(); if (sonCtx.state !== 'running') { sonLibre = false; const p = sonCtx.resume(); if (p && p.catch) p.catch(() => {}); }
    // iPhone: hay que reproducir algo (un silencio) dentro del mismo toque para que después suene solo
    if (!sonLibre) { const s = sonCtx.createBufferSource(); s.buffer = sonCtx.createBuffer(1, 1, 22050); s.connect(sonCtx.destination); s.start(0); sonLibre = sonCtx.state === 'running'; } } catch (e) {} }
// Safari no cuenta "pointerdown" como toque: recién vale al levantar el dedo (touchend, click)
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, sonDespierta, { capture: true, passive: true }));
if (/SaveDayApp\//.test(navigator.userAgent)) sonDespierta(); // la app Android no exige el toque
async function sonar(k, forzar){
  try {
    const src = (window.SONIDOS || {})[k], ahora = Date.now();
    if (!src || !sonidoActivo() || !(SON_APPLE ? sonEl : sonCtx) || document.hidden) return false;
    if (!forzar && ahora - (sonUlt[k] || 0) < (SON_ESPERA[k] || 0)) return false;
    sonUlt[k] = ahora;
    if (SON_APPLE) { sonEl.src = 'data:audio/mpeg;base64,' + src; sonEl.volume = SON_VOL[k] || .7; await sonEl.play(); sonElOk = true; return true; }
    if (!sonBuf[k]) { const b = atob(src), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); sonBuf[k] = await new Promise((ok, mal) => { const p = sonCtx.decodeAudioData(u.buffer, ok, mal); if (p && p.catch) p.catch(mal); }); }
    if (sonCtx.state !== 'running') await Promise.race([sonCtx.resume(), new Promise(r => setTimeout(r, 300))]);
    if (sonCtx.state !== 'running') return false;
    const s = sonCtx.createBufferSource(), g = sonCtx.createGain(); g.gain.value = SON_VOL[k] || .7; s.buffer = sonBuf[k]; s.connect(g).connect(sonCtx.destination); s.start();
    return true;
  } catch (e) { sonFallo = e.name || 'error'; return false; }
}
// Compara los contadores con los de la vez anterior: si subieron, suena lo más importante.
let sonPrev = null;
const sonDe = t => /^(nueva solicitud|puedes cotizar)/i.test(t) ? 'solicitud_nueva' : /^(mañana|tienes )/i.test(t) ? 'recordatorio' : /^¡?ganaste|recarga|saldo|pago/i.test(t) ? 'pago' : /escribió|nuevo mensaje/i.test(t) ? 'mensaje' : 'notificacion';
async function sonarNuevos(n){
  if (!S.user || !n) { sonPrev = null; return; }
  const a = sonPrev; sonPrev = { uid: S.user.id, msgs: n.msgs || 0, notis: n.notis || 0, piden: n.cotMePiden || 0 };
  if (!a || a.uid !== S.user.id) return;
  if (sonPrev.piden > a.piden) return sonar('solicitud_nueva');
  if (sonPrev.notis > a.notis) { let t = ''; try { t = ((await API.notifications())[0] || {}).title || ''; } catch (e) {} return sonar(sonDe(t)); }
  if (sonPrev.msgs > a.msgs) return sonar('mensaje');
}
// Chat abierto: suena cuando la otra persona escribe
let sonChat = { id: null, n: 0 };
function sonarChat(id, msgs){ const n = msgs.filter(m => !m.mine && m.kind !== 'system').length; if (sonChat.id === id && n > sonChat.n) sonar('mensaje'); sonChat = { id, n }; }
// Urgencia: suena al llegar y otra vez a los 12 s si nadie respondió
function sonarUrgencia(el){ sonar('solicitud_nueva', true); setTimeout(() => { if (el.isConnected) sonar('solicitud_nueva', true); }, 12000); }
function sonPicker(){ const on = sonidoActivo(); return `<div class="field" style="margin-top:18px"><span class="lbl">Sonidos</span><div class="palpick">${[['si', 'Activados', on], ['no', 'Silenciados', !on]].map(([k, n, p]) => `<button type="button" data-son="${k}" aria-pressed="${p}">${n}</button>`).join('')}</div>${on ? `<button type="button" class="btn sm line" data-sonprueba style="margin-top:10px;align-self:flex-start">Probar sonido</button>` : ''}</div>`; }
document.addEventListener('click', async e => { if (!e.target.closest('[data-sonprueba]')) return; const ok = await sonar('solicitud_nueva', true); toast(ok ? 'Sonando. Si no lo oyes, sube el volumen del celular.' : `El navegador bloqueó el sonido (${sonFallo || 'sin permiso'}). Toca otra vez.`); });
function ponerSonido(on){ try { localStorage.setItem('saveday.sonido', on ? 'si' : 'no'); } catch (e) {} if (on) { sonDespierta(); sonar('exito', true); } }
setInterval(async () => { if (!S.user || document.hidden) return; const n = await contarNoLeidos(); if (n && JSON.stringify(n) !== JSON.stringify(S.unread || {})) { S.unread = n; renderNav(); } }, 30000);
// ==== /v40 ====

// ==== v51: avisos con marca, foto y botones (tarjeta en la web y aviso del celular en la app de Android) ====
// La app nativa expone SaveDayNativo: token(), pedirPermiso(), avisoPendiente(), descartados() y mostrar().
let pushListo = '';
async function registrarPush(){
  const N = window.SaveDayNativo; if (!N || !S.user) return;
  const t = API.savePush && N.token();             // al llegar el token, la app nativa llama a saveDayToken()
  if (t && pushListo !== S.user.id + t) { try { await API.savePush(t); pushListo = S.user.id + t; } catch (e) { return; } }
  if ((t || !API.savePush) && !registrarPush.p) { registrarPush.p = true; N.pedirPermiso(); }
  noPuedoNativo(); tocoAviso();
}
// "No puedo" tocado en el aviso del celular: aquí ya no se muestra esa alerta
function noPuedoNativo(){ const N = window.SaveDayNativo; if (!N || !N.descartados) return; try { const v = urgVistos(); JSON.parse(N.descartados() || '[]').forEach(id => { if (id && !v.includes(id)) urgVisto(id); }); } catch (e) {} }
async function abrirAviso(a){
  close();
  if (a.abre === 'urgente') { go('inicio'); return revisarUrgencias(); }
  if (a.abre === 'chat' && a.chat) return abrirChat(a.chat);
  if (a.abre === 'oferta' && a.need) { S.cotSeg = null; S.solAbierta = a.need; return go('cotizaciones'); }
  if (a.abre === 'mapa' && a.cita) { S.cotSeg = 'citas'; S.citaAbierta = a.cita; go('cotizaciones'); const b = (await API.myBookings()).find(x => x.id === a.cita); return b && b.status === 'en_camino' ? verMapaCita(b) : null; }
  if (['cita', 'mapa'].includes(a.abre) && (a.cita || !a.chat)) { S.cotSeg = 'citas'; S.citaAbierta = a.cita || null; return go('cotizaciones'); }
  if (a.chat) return abrirChat(a.chat);
  abrirNotis();
}
function tocoAviso(){
  const N = window.SaveDayNativo; if (!N || !S.user) return; let a; try { a = JSON.parse(N.avisoPendiente() || 'null'); } catch (e) {} if (!a) return;
  setTimeout(() => abrirAviso(a), 400);
}
window.saveDayToken = () => registrarPush();
window.saveDayAviso = () => { noPuedoNativo(); tocoAviso(); };
// Llegó un aviso con la app abierta: se actualiza al momento, sin esperar la siguiente revisión
window.saveDayLlego = async () => { if (!S.user) return; noPuedoNativo(); revisarUrgencias(); revisarAvisos(); const n = await contarNoLeidos(); if (n) { S.unread = n; renderNav(); } };
// En la demostración no hay servidor: responder o calificar desde el aviso se guarda aquí
window.saveDayAccion = async o => { try { if (o.que === 'responder') await API.sendMessage(o.chat, o.valor); else if (o.que === 'calificar') await API.rateBooking(o.cita, { rating: +o.valor, tags: [], comment: '' }); } catch (e) { toast(e.message); } };

// Convierte una notificación en lo que se muestra: tipo, título, texto, persona y a dónde lleva
async function armarAviso(n){
  const t = n.title || '', d = { id: n.id, etiqueta: n.id, tipo: 'general', canal: 'Aviso', titulo: t, cuerpo: n.text || '', chat: n.chatId || '', need: n.needId || '', cita: n.bookingId || '' };
  if (d.need && /^Nueva solicitud/.test(t)) {
    const p = (await API.providerNeeds().catch(() => [])).find(x => x.id === d.need); if (!p || p.status !== 'abierta') return null;
    const s = (S.services || []).find(s => s.providerId === S.user.id && s.cat === p.cat), base = Math.round((s && (/hora/.test(s.unit || '') ? s.price * 2 : s.price)) || 60);
    if (esUrgAhora(p)) return urgVistos().includes(p.id) ? null : { ...d, tipo: 'urgente', canal: 'Urgente', etiqueta: 'pedido-' + p.id, titulo: p.sub + (p.km == null ? ` en ${p.dist}` : p.km < 1 ? ' a menos de 1 km' : ` a ${p.km} km`), cuerpo: `“${(p.desc || 'Necesita ayuda ahora').slice(0, 90)}”. Recibes S/ ${Math.round(Math.round(base * (1 + (UCF().RECARGO || .2))) * (1 - (C.COMISION || .07)))}.` };
    return { ...d, tipo: 'pedido', canal: 'Pedido nuevo', etiqueta: 'pedido-' + p.id, titulo: 'Te piden ' + p.sub, cuerpo: `${(p.desc || '').slice(0, 90)} · ${p.dist}` };
  }
  let b = null, quien = null; const citas = async () => (await API.myBookings().catch(() => []));
  if (d.cita) b = (await citas()).find(x => x.id === d.cita);
  else if (d.chat && ['cal', 'truck', 'pin', 'check', 'star'].includes(n.icon)) b = (await citas()).find(x => x.chatId === d.chat && !['cancelada', 'rechazada'].includes(x.status));
  if (b) { d.cita = b.id; d.chat = d.chat || b.chatId || ''; quien = b.other; }
  let ch = null; if (!quien && d.chat) { ch = (await API.listChats().catch(() => [])).find(x => x.id === d.chat); quien = ch && ch.other; }
  const nom = quien ? (quien.name || '').split(' ')[0] : ''; if (nom) { d.nombre = nom; d.svg = avatarSVG({ seed: quien.seed, g: quien.g, age: quien.age, bg: '#FFE08A' }); }
  if (/escribió|Nuevo mensaje|envió una foto/.test(t) && nom) return { ...d, tipo: 'chat', canal: 'Mensajes', etiqueta: 'chat-' + d.chat, titulo: nom, cuerpo: n.icon === 'img' ? '📷 Te envió una foto' : d.cuerpo };
  if (n.icon === 'quote' && /^S\/ /.test(d.cuerpo) && nom) { const [monto, ...r] = d.cuerpo.split(' · '); return { ...d, tipo: 'oferta', canal: /nuevo precio/.test(t) ? 'Nuevo precio' : 'Cotización', etiqueta: 'oferta-' + d.chat, titulo: `${nom} te ofrece ${monto}`, cuerpo: r.join(' · ') || quien.sub || 'Toca para verla' }; }
  if (!b) return d;
  const dia = f => { const k = Math.round((new Date(f + 'T12:00') - new Date(diaISO(0) + 'T12:00')) / 864e5); return k === 0 ? 'Hoy' : k === 1 ? 'Mañana' : fechaLarga(f); };
  if (n.icon === 'truck') { if (b.status !== 'en_camino') return null; const v = await API.trackBooking(b.id).catch(() => null) || {};
    return { ...d, tipo: 'camino', canal: 'En camino', etiqueta: 'viaje-' + b.id, titulo: v.eta ? `${nom} llega en unos ${v.eta} min` : `${nom} va en camino`, cuerpo: v.km ? `Está a ${Math.max(.1, Math.round(v.km * (1 - (v.progress || 0)) * 10) / 10)} km` : 'Síguelo en el mapa', salio: n.ts ? new Date(n.ts).toTimeString().slice(0, 5) : '', avance: String(Math.min(95, Math.max(5, Math.round((v.progress || 0) * 100)))) }; }
  if (n.icon === 'pin') return { ...d, tipo: 'cita', canal: 'Llegó', etiqueta: 'viaje-' + b.id, titulo: `${nom} ya llegó`, cuerpo: 'Está en tu domicilio.' };
  if (/^Trabajo terminado/.test(t)) return b.rated ? null : { ...d, tipo: 'califica', canal: 'Terminado', etiqueta: 'viaje-' + b.id, titulo: `¿Cómo te fue con ${nom}?`, cuerpo: 'Califícalo desde aquí.' };
  if (/confirmó tu cita|Cita confirmada/.test(t)) return { ...d, tipo: 'cita', canal: 'Cita', etiqueta: 'cita-' + b.id, titulo: `${nom} confirmó tu cita`, cuerpo: `${dia(b.date)} · ${b.slot}` };
  if (/^Nueva (cita|reserva)/.test(t)) return { ...d, tipo: 'cita', canal: 'Cita', etiqueta: 'cita-' + b.id, titulo: `${nom} quiere una cita`, cuerpo: `${dia(b.date)} · ${b.slot}. Falta que confirmes.` };
  return { ...d, tipo: n.icon === 'x' || n.icon === 'shield' ? 'general' : 'cita', canal: 'Cita' };
}

const DESTINO_AVISO = { urgente: 'urgente', pedido: 'oferta', oferta: 'oferta', chat: 'chat', camino: 'mapa', cita: 'cita', califica: 'cita', general: '' };
let avisosVistos = null, avisoTm = 0;
function tarjetaAviso(d){
  let caja = $('#avisoCard'); if (!caja) { caja = document.createElement('div'); caja.id = 'avisoCard'; caja.setAttribute('role', 'status'); document.body.appendChild(caja); }
  const abre = DESTINO_AVISO[d.tipo] || '', ir = a => { fin(); run(() => abrirAviso({ ...d, abre: a }))(); }, fin = () => { clearTimeout(avisoTm); caja.innerHTML = ''; };
  const si = { urgente: 'Puedo ir', pedido: 'Ver pedido', oferta: 'Ver oferta', camino: 'Ver mapa', cita: 'Ver cita' }[d.tipo], no = d.tipo === 'urgente' ? 'No puedo' : d.tipo === 'oferta' ? 'Preguntar' : ['camino', 'cita'].includes(d.tipo) && d.chat ? 'Escribirle' : '';
  caja.innerHTML = `<div class="avc ${d.tipo === 'urgente' ? 'urg' : ''}"><div class="avc-h"><span class="avc-l">${I('bolt')}</span><span>SaveDay · ${esc(d.canal)}</span><span class="avc-t">ahora</span><button class="avc-x" aria-label="Cerrar aviso">${I('x')}</button></div>
    <button class="avc-b" data-avir><span><b>${esc(d.titulo)}</b><small>${esc(d.cuerpo)}</small></span>${d.svg && d.tipo !== 'califica' ? `<span class="avc-f">${d.svg}</span>` : ''}</button>
    ${d.tipo === 'camino' && d.avance ? `<div class="avc-v"><i style="width:${+d.avance}%"></i></div><div class="avc-p"><span>${d.salio ? 'Salió ' + esc(d.salio) : ''}</span><span>Tu casa</span></div>` : ''}
    ${d.tipo === 'chat' ? `<form class="avc-r"><input maxlength="1000" autocomplete="off" placeholder="Responder" aria-label="Responder a ${esc(d.titulo)}"><button aria-label="Enviar">${I('send')}</button></form>` : ''}
    ${d.tipo === 'califica' ? `<div class="avc-e" role="group" aria-label="Estrellas">${[1, 2, 3, 4, 5].map(k => `<button data-ave="${k}" aria-pressed="false" aria-label="${k} ${k === 1 ? 'estrella' : 'estrellas'}">${I('star')}</button>`).join('')}</div><div class="avc-a" hidden><button class="si" data-avc>Enviar</button></div>` : ''}
    ${si ? `<div class="avc-a"><button class="si" data-avsi>${si}</button>${no ? `<button data-avno>${no}</button>` : ''}</div>` : ''}</div>`;
  const q = s => caja.querySelector(s), espera = ms => { clearTimeout(avisoTm); avisoTm = setTimeout(fin, ms); };
  q('.avc-x').onclick = fin; q('[data-avir]').onclick = () => ir(abre); if (si) q('[data-avsi]').onclick = () => ir(abre);
  if (no) q('[data-avno]').onclick = () => { if (d.tipo === 'urgente') { urgVisto(d.need); return fin(); } ir('chat'); };
  const f = q('form'); if (f) f.onsubmit = e => { e.preventDefault(); const x = f.querySelector('input'), v = x.value.trim(); if (!v) return; const b = f.querySelector('button'); b.disabled = true; run(async () => { try { await API.sendMessage(d.chat, v); } catch (z) { b.disabled = false; throw z; } fin(); toast('Mensaje enviado'); })(); };
  let r = 0; caja.querySelectorAll('[data-ave]').forEach(b => b.onclick = () => { r = +b.dataset.ave; espera(30000); caja.querySelectorAll('[data-ave]').forEach(y => { const on = +y.dataset.ave <= r; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); q('[data-avc]').textContent = `Enviar ${r} ${r === 1 ? 'estrella' : 'estrellas'}`; q('[data-avc]').parentNode.hidden = false; });
  if (q('[data-avc]')) q('[data-avc]').onclick = run(async () => { await API.rateBooking(d.cita, { rating: r, tags: [], comment: '' }); fin(); toast('¡Gracias por calificar!'); if (S.view === 'cotizaciones') render(); });
  caja.onmouseenter = caja.onfocusin = () => clearTimeout(avisoTm); caja.onmouseleave = () => espera(6000); caja.onfocusout = () => { if (!caja.querySelector('input')?.value) espera(9000); };
  espera(d.tipo === 'califica' || d.tipo === 'urgente' ? 20000 : 9000);
}
// Revisa si hay avisos nuevos. Con SaveDay a la vista sale la tarjeta; minimizada, lo muestra el celular
async function revisarAvisos(){
  if (!S.user || revisarAvisos.v) return; const N = window.SaveDayNativo, nativo = document.hidden && N && N.mostrar && !API.savePush; if (document.hidden && !nativo) return;
  revisarAvisos.v = true;
  try {
    const quien = S.user.id, L = await API.notifications(); if (!S.user || S.user.id !== quien) return;
    if (!avisosVistos || avisosVistos.u !== quien) { avisosVistos = { u: quien, s: new Set(L.map(n => n.id)) }; return; }     // al entrar no se repiten los de antes
    const nuevos = L.filter(n => !n.read && !avisosVistos.s.has(n.id)); L.forEach(n => avisosVistos.s.add(n.id));
    if (nuevos.length) contarNoLeidos().then(n => { if (n) { S.unread = n; renderNav(); } });     // suena junto con la tarjeta, no en la siguiente cuenta
    for (const n of (nativo ? nuevos.reverse() : nuevos.slice(0, 1))) {
      const d = await armarAviso(n); if (!d) continue;
      if (nativo) { N.mostrar(JSON.stringify(d)); continue; }
      if (document.hidden || $('.urg-alerta') || d.tipo === 'urgente' || (S.view === 'urgbusca' && d.tipo === 'oferta') || (d.chat && S.chatAb === d.chat && $('#msgs'))) continue;     // ya lo está viendo
      if ($('#avisoCard input:focus') && $('#avisoCard input').value) continue;                         // no se corta lo que está escribiendo
      tarjetaAviso(d);
    }
  } catch (e) {} finally { revisarAvisos.v = false; }
}
setInterval(revisarAvisos, API.savePush ? 12000 : 3000); setTimeout(revisarAvisos, 1500);
// ==== /v51 ====
})();
