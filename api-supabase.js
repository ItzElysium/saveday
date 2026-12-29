// API real sobre Supabase. Se activa cuando config.js tiene SUPABASE_URL y SUPABASE_ANON_KEY.
(function () {
  const C = window.SAVEDAY_CONFIG;
  if (!C.SUPABASE_URL || !window.supabase) return;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const ok = ({ data, error }) => { if (error) throw new Error(traducir(error.message)); return data; };
  const age = y => y ? new Date().getFullYear() - y : 30;
  const plan = id => C.PLANES.find(p => p.id === id) || C.IMPULSOS.find(p => p.id === id) || (C.RECARGAS || []).find(p => p.id === id);
  function traducir(m) {
    if (/Invalid login/i.test(m)) return 'Correo o contraseña incorrectos';
    if (/already registered/i.test(m)) return 'Ya existe una cuenta con ese correo';
    if (/Email not confirmed/i.test(m)) return 'Confirma tu correo: te enviamos un enlace';
    if (/row-level security/i.test(m)) return 'No tienes permiso para esta acción';
    if (/Token has expired|otp.*(expired|invalid)/i.test(m)) return 'El código venció o no es válido. Pide uno nuevo.';
    if (/rate limit|too many/i.test(m)) return 'Demasiados intentos. Espera unos minutos.';
    if (/captcha/i.test(m)) return 'Completa la verificación de seguridad';
    if (/Password should|weak password/i.test(m)) return 'La contraseña debe tener 8 caracteres o más, con letras y números';
    if (/compra_operacion_unica/i.test(m)) return 'Ese código de operación ya se usó. Revisa que sea el de este pago.';
    if (/not authorized|sending confirmation|error sending/i.test(m)) return 'El registro abre muy pronto: aún no podemos enviar el correo de confirmación.';
    if (/Bucket not found|exceeded the maximum/i.test(m)) return 'El archivo pesa demasiado. Prueba con otro más liviano.';
    if (/dni_hash|DNI ya/i.test(m)) return 'Ese DNI ya tiene una cuenta en SaveDay.';
    if (/Database error saving new user/i.test(m)) return 'No pudimos crear la cuenta. Revisa tu DNI o escríbenos.';
    return m;
  }
  let cached = null, docs = {};
  // La sesión se lee del propio equipo y el perfil se recuerda; cada 4 minutos se refresca por detrás.
  // No afecta los permisos: la base los revisa en cada consulta.
  let yo = null, yoT = 0, uidVisto, limpiarCopias = () => {};
  function me() {
    if (cached) { if (Date.now() - yoT > 240e3) { yoT = Date.now(); traerYo().catch(() => {}); } return Promise.resolve(cached); }
    return yo ||= traerYo().finally(() => { yo = null; });
  }
  async function traerYo() {
    const { data: { session } } = await sb.auth.getSession(); const user = session && session.user;
    if (!user) return (cached = null);
    yoT = Date.now();
    const p = ok(await sb.rpc('mi_perfil').single());
    sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', user.id).then(() => {});
    return (cached = { id: user.id, email: user.email, name: p.full_name, role: p.role, g: p.gender, age: age(p.birth_year), seed: p.avatar_seed, dist: p.district || null,
      emailOk: !!user.email_confirmed_at, tipo: p.tipo_cuenta || 'persona', dni: p.dni_ult ? '•••••' + p.dni_ult : null, completo: !!(p.dni_ult && p.fecha_nacimiento), suspended: !!p.suspended, google: (user.app_metadata || {}).provider === 'google', photo: (user.user_metadata || {}).avatar_url || null });
  }
  sb.auth.onAuthStateChange((ev, ses) => { const id = (ses && ses.user && ses.user.id) || null, otro = id !== uidVisto, primera = uidVisto === undefined; uidVisto = id;   // Safari y Chrome repiten SIGNED_IN al volver a la pestaña
    if (otro || ev === 'USER_UPDATED') { cached = null; yo = null; limpiarCopias(); if (!primera || ev !== 'INITIAL_SESSION') setTimeout(() => window.dispatchEvent(new Event('saveday:auth')), 0); }
    if (ev === 'PASSWORD_RECOVERY') window.dispatchEvent(new Event('saveday:recovery'));
    if (ev === 'SIGNED_IN' && otro) sb.rpc('registrar_dispositivo', { p_device: dispositivo() }).then(() => {}, () => {}); });
  const dispositivo = () => { try { let d = localStorage.getItem('saveday.dev'); if (!d) { d = 'd' + crypto.getRandomValues(new Uint32Array(2)).join('').slice(0, 12); localStorage.setItem('saveday.dev', d); } return d; } catch (e) { return 'sin-almacenamiento'; } };
  const volver = () => location.origin + location.pathname;

  async function upload(bucket, uid, name, dataUrl) {
    if (!dataUrl) return null;
    const blob = await (await fetch(dataUrl)).blob();
    const tipo = (blob.type || '').split(';')[0];   // "audio/webm;codecs=opus" → "audio/webm": así lo compara el bucket
    const ext = /\./.test(name) ? '' : '.' + ({ 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'image/jpeg': 'jpg' }[tipo] || tipo.split('/')[1] || 'bin');
    const path = `${uid}/${Date.now()}-${name}${ext}`;
    ok(await sb.storage.from(bucket).upload(path, blob, { contentType: tipo || undefined }));
    return path;
  }

  window.API = {
    mode: 'supabase',
    getUser: me,
    async signIn({ email, password }) { ok(await sb.auth.signInWithPassword({ email, password })); cached = null; return me() },
    // Registro: el DNI viaja una sola vez; un trigger en auth.users lo guarda cifrado (hash único) y lo borra de los metadatos
    async signUp({ name, email, password, role, dni, acepta, captcha, tipo, ruc, razon, nacimiento }) {
      { const n = new Date((nacimiento || '') + 'T12:00'), h = new Date(); let e = h.getFullYear() - n.getFullYear(); if (h < new Date(n.getFullYear() + e, n.getMonth(), n.getDate())) e--; if (isNaN(e)) throw new Error('Escribe tu fecha de nacimiento'); if (e < 18) throw new Error('Debes tener 18 años o más para usar SaveDay'); }
      if (!acepta) throw new Error('Marca la opción "He leído y acepto los términos y condiciones de uso": lee y acepta los términos.');
      if (!/^\d{8}$/.test(String(dni || ''))) throw new Error('El DNI debe tener 8 dígitos');
      if (!(String(password).length >= 8 && /[a-z]/i.test(password) && /\d/.test(password))) throw new Error('La contraseña debe tener 8 caracteres o más, con letras y números');
      if (!ok(await sb.rpc('dni_disponible', { p_dni: dni }))) throw new Error('Ese DNI ya tiene una cuenta en SaveDay. Si es tuyo, recupera el acceso o escríbenos.');
      let ref = null; try { ref = localStorage.getItem('saveday.ref'); } catch (e) {}
      const d = ok(await sb.auth.signUp({ email, password, options: { emailRedirectTo: volver(), captchaToken: captcha || undefined, data: { full_name: name, role, dni, nacimiento, ref, consentimiento: '2026-12', tipo: tipo || 'persona', ruc: ruc || null, razon: razon || null } } }));
      cached = null; return d.session ? me() : { pendiente: true, email };
    },
    async verifyEmail(code, email) { ok(await sb.auth.verifyOtp({ email: email || (cached || {}).email, token: String(code).trim(), type: 'signup' })); cached = null; return true; },
    async resendVerification(email) { ok(await sb.auth.resend({ type: 'signup', email: email || (cached || {}).email, options: { emailRedirectTo: volver() } })); },
    async requestPasswordReset(email) { await sb.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: volver() }); return true; },   // no revela si existe
    async resetPassword(email, code, nueva) { ok(await sb.auth.verifyOtp({ email: String(email).trim(), token: String(code).trim(), type: 'recovery' })); ok(await sb.auth.updateUser({ password: nueva })); cached = null; return true; },
    async updatePassword(nueva) { ok(await sb.auth.updateUser({ password: nueva })); },
    async changePassword(actual, nueva) { const u = await me(); if (actual) ok(await sb.auth.signInWithPassword({ email: u.email, password: actual })); ok(await sb.auth.updateUser({ password: nueva })); },
    async completeSignup({ dni, nacimiento, role, acepta }) { ok(await sb.rpc('completar_registro', { p_dni: dni, p_nacimiento: nacimiento, p_rol: role, p_acepta: !!acepta })); cached = null; return me(); },
    async registerDni(dni) { ok(await sb.rpc('registrar_dni', { p_dni: String(dni).trim() })); cached = null; return me(); },
    async signInGoogle() { ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href } })) },
    async signOut() { try { const t = window.SaveDayNativo && SaveDayNativo.token(); if (t) await sb.rpc('quitar_push', { p_token: t }); } catch (e) {} await sb.auth.signOut(); cached = null },
    async savePush(token) { ok(await sb.rpc('guardar_push', { p_token: token })) },

    async listServices() {
      const [rows, stats] = await Promise.all([
        sb.from('services').select('*, p:profiles!services_provider_id_fkey(full_name,gender,birth_year,avatar_seed,is_verified,last_seen,formacion,formacion_detalle,formacion_verificada,penalizado_hasta)').then(ok),
        sb.from('provider_stats').select('*').then(ok)
      ]);
      const st = Object.fromEntries(stats.map(s => [s.provider_id, s]));
      let bloq = new Set(); try { const u = await me(); if (u) bloq = new Set(ok(await sb.from('bloqueos').select('bloqueado_id').eq('user_id', u.id)).map(r => r.bloqueado_id)); } catch (e) {}
      const now = Date.now();
      return rows.filter(s => !bloq.has(s.provider_id)).map(s => {
        const x = st[s.provider_id] || {};
        return {
          id: s.id, providerId: s.provider_id, cat: s.category, sub: s.subcategory, subs: s.subcategories && s.subcategories.length ? s.subcategories : [s.subcategory], title: s.title, desc: s.description,
          price: s.price == null ? null : +s.price, unit: s.unit, dist: s.district, langs: s.languages, extras: s.extras || [], limits: s.limits, days: s.days || [], hours: s.hours,
          video: s.video_path ? sb.storage.from('videos').getPublicUrl(s.video_path).data.publicUrl : null,
          views: s.views, active: s.is_active, featured: s.featured_until && new Date(s.featured_until) > now, boosted: s.boosted_until && new Date(s.boosted_until) > now,
          name: s.p.full_name, formacion: s.p.formacion || 'independiente', formacionDet: s.p.formacion_detalle || '', formacionOk: !!s.p.formacion_verificada, g: s.p.gender, age: age(s.p.birth_year), seed: s.p.avatar_seed, verified: s.p.is_verified,
          online: now - new Date(s.p.last_seen) < 10 * 60e3, penalizado: !!(s.p.penalizado_hasta && new Date(s.p.penalizado_hasta) > now), respMin: null,
          n: x.n || 0, rating: +x.rating || 0, tags: { rapido: x.rapido || 0, puntual: x.puntual || 0, amable: x.amable || 0, igual: x.igual || 0 },
          reportes: x.reportes || 0, culVence: x.cul_vence, oro: x.oro_aprobado, created: s.created_at.slice(0, 10)
        };
      });
    },
    async addView(id) { await sb.rpc('add_view', { p_service: id }) },
    async reviews(providerId) {
      const rows = ok(await sb.from('reviews').select('*, a:profiles!reviews_author_id_fkey(full_name)').eq('provider_id', providerId).order('created_at', { ascending: false }).limit(20));
      const u = await me();
      return rows.map(r => ({ author: r.a.full_name.split(' ').map((w, i) => i ? w[0] + '.' : w).join(' '), rating: r.rating, tags: r.tags, comment: r.comment, date: r.created_at.slice(0, 10), mine: u && r.author_id === u.id }));
    },

    async wallet() {
      const u = await me(); if (!u) return { credits: 0, saldo: 0, retenido: 0, movs: [] };
      const [w, movs] = await Promise.all([sb.from('wallets').select('*').eq('user_id', u.id).maybeSingle().then(ok), sb.from('wallet_movements').select('*').order('created_at', { ascending: false }).limit(40).then(ok)]);
      return { credits: 0, saldo: +((w || {}).saldo || 0), retenido: +((w || {}).retenido || 0), movs: movs.map(m => ({ ts: new Date(m.created_at).getTime(), monto: +m.monto, txt: m.txt, tipo: m.tipo })) };
    },
    async getContact(providerId) {
      const c = ok(await sb.from('provider_contact').select('*').eq('provider_id', providerId).maybeSingle()) || {};
      return { unlocked: !!c.unlocked, whatsapp: c.whatsapp || '9•• ••• •••', email: c.email || '••••••@••••' };
    },
    async unlock(providerId) { return ok(await sb.rpc('unlock_contact', { p_provider: providerId })) },
    async myUnlocks() {
      const u = await me(); if (!u) return [];
      const rows = ok(await sb.from('contact_unlocks').select('*').eq('client_id', u.id).order('created_at', { ascending: false }));
      const all = await this.listServices();
      const mine = ok(await sb.from('reviews').select('provider_id').eq('author_id', u.id)).map(r => r.provider_id);
      return rows.map(r => ({ id: r.id, providerId: r.provider_id, date: r.created_at.slice(0, 10), service: all.find(s => s.providerId === r.provider_id), reviewed: mine.includes(r.provider_id) }));
    },
    async buyPlan(planId, { method, op, serviceId }) {
      const u = await me();
      return ok(await sb.from('plan_purchases').insert({ user_id: u.id, plan_id: planId, amount: plan(planId).precio, method, operation_code: op, service_id: serviceId || null }).select().single());
    },

    async favorites() { const u = await me(); if (!u) return []; return ok(await sb.from('favorites').select('service_id').eq('user_id', u.id)).map(r => r.service_id) },
    async toggleFavorite(id) {
      const u = await me(); if (!u) throw new Error('Inicia sesión para guardar');
      const ex = ok(await sb.from('favorites').select('service_id').eq('user_id', u.id).eq('service_id', id).maybeSingle());
      if (ex) { ok(await sb.from('favorites').delete().eq('user_id', u.id).eq('service_id', id)); return false; }
      ok(await sb.from('favorites').insert({ user_id: u.id, service_id: id })); return true;
    },

    async reviewProvider(providerId, { rating, tags, comment }) { const u = await me(); ok(await sb.from('reviews').upsert({ author_id: u.id, provider_id: providerId, rating, tags, comment }, { onConflict: 'author_id,provider_id' })) },
    async clientReputation() { const u = await me(); if (!u) return { n: 0, rating: 0 }; const s = ok(await sb.from('client_stats').select('*').eq('client_id', u.id).maybeSingle()) || {}; return { n: s.n || 0, rating: +s.rating || 0 } },
    async whoUnlockedMe() {
      const u = await me(); if (!u) return [];
      const rows = ok(await sb.from('contact_unlocks').select('*, c:profiles!contact_unlocks_client_id_fkey(full_name,gender,birth_year,avatar_seed)').eq('provider_id', u.id).order('created_at', { ascending: false }));
      const ids = rows.map(r => r.client_id);
      const [stats, rated] = await Promise.all([
        ids.length ? sb.from('client_stats').select('*').in('client_id', ids).then(ok) : [],
        sb.from('client_reviews').select('client_id,rating').eq('provider_id', u.id).then(ok)
      ]);
      return rows.map(r => { const s = stats.find(x => x.client_id === r.client_id) || {};
        return { id: r.client_id, name: r.c.full_name, g: r.c.gender, age: age(r.c.birth_year), seed: r.c.avatar_seed, date: r.created_at.slice(0, 10),
          rep: { n: s.n || 0, rating: +s.rating || 0, puntual: s.puntual || 0, respetuoso: s.respetuoso || 0 }, rated: rated.find(x => x.client_id === r.client_id) }; });
    },
    async rateClient(clientId, { rating, tags }) { const u = await me(); ok(await sb.from('client_reviews').upsert({ provider_id: u.id, client_id: clientId, rating, tags }, { onConflict: 'provider_id,client_id' })) },
    async report(targetId, reason) { const u = await me(); ok(await sb.from('reports').insert({ reporter_id: u.id, target_id: targetId, reason })); return true },

    async myVerification() {
      const u = await me(); if (!u) return null;
      const rows = ok(await sb.from('verifications').select('*').eq('user_id', u.id).order('created_at'));
      if (!rows.length) return null;
      const ult = Object.values(Object.fromEntries(rows.map(r => [r.kind, r]))); rows.length = 0; rows.push(...ult);   // solo cuenta el último envío de cada documento
      return { status: rows.some(r => r.status === 'rechazado') ? 'rechazado' : rows.every(r => r.status === 'aprobado') ? 'aprobado' : 'pendiente', notes: rows.map(r => r.notes).filter(Boolean).join(' · ') };
    },
    async submitVerification(d) {
      const u = await me();
      ok(await sb.from('provider_private').upsert({ user_id: u.id, dni: d.dni, whatsapp: d.whatsapp, email: u.email }));   // primero el DNI: si no es el del registro, no se sube nada
      const [dni, selfie, cul] = await Promise.all([upload('verificaciones', u.id, 'dni.jpg', d.dniFrontUrl), upload('verificaciones', u.id, 'selfie.jpg', d.selfieUrl), upload('verificaciones', u.id, /^data:application\/pdf/.test(d.culFileUrl) ? 'cul.pdf' : 'cul', d.culFileUrl)]);
      ok(await sb.from('profiles').update({ formacion: d.formacion || 'independiente', formacion_detalle: d.formacionDet || null }).eq('id', u.id));
      const a = d.auto || {};
      const autoCols = { auto_decision: a.decision || 'revision', checked_by: 'navegador' };
      const rows = [{ user_id: u.id, kind: 'dni', file_path: dni, ocr_dni: a.ocrDni || null, ...autoCols },
        { user_id: u.id, kind: 'selfie', file_path: selfie, liveness_passed: !!a.desafios, face_match_score: a.parecido != null ? +a.parecido.toFixed(3) : null,
          antispoof_score: a.real != null ? +a.real.toFixed(3) : null, notes: (a.motivos || []).join('. ') || null, ...autoCols },
        { user_id: u.id, kind: 'cul', file_path: cul, cul_numero: d.culNumero, cul_fecha_emision: d.culFecha }];
      if (d.colegiatura) rows.push({ user_id: u.id, kind: 'colegiatura', colegiatura: d.colegiatura });
      ok(await sb.from('verifications').insert(rows));
      // El servidor con DeepFace repite la comparación y aprueba DNI y rostro si corresponde
      const url = C.BIOMETRIA && C.BIOMETRIA.VERIFICADOR_URL;
      if (url) {
        const { data: { session } } = await sb.auth.getSession();
        fetch(url.replace(/\/$/, '') + '/verificar', { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token } }).catch(() => {});
      }
    },
    file: (id, k) => (docs[id] || {})[k] || null,   // enlaces firmados de 15 min, solo para el equipo
    async createService(s) {
      const u = await me();
      const video = s.videoUrl ? await upload('videos', u.id, 'presentacion.mp4', s.videoUrl) : null;
      return ok(await sb.from('services').insert({ provider_id: u.id, category: s.cat, subcategory: s.sub, subcategories: s.subs, title: s.title, description: s.desc,
        district: s.dist, days: s.days, hours: s.hours, video_path: video }).select().single());
    },
    async myServices() { const u = await me(); return u ? (await this.listServices()).filter(s => s.providerId === u.id) : [] },

    async pendingVerifications() {
      const rows = ok(await sb.from('verifications').select('*, profile:profiles!verifications_user_id_fkey(full_name,gender,birth_year,avatar_seed)').eq('status', 'pendiente').order('created_at'));
      const rutas = rows.map(r => r.file_path).filter(Boolean), ids = [...new Set(rows.map(r => r.user_id))];
      const firm = rutas.length ? Object.fromEntries((ok(await sb.storage.from('verificaciones').createSignedUrls(rutas, 900)) || []).map(x => [x.path, x.signedUrl])) : {};
      const priv = ids.length ? Object.fromEntries(ok(await sb.rpc('admin_dni', { p_ids: ids })).map(p => [p.user_id, p.dni])) : {};
      const by = {}; docs = {};
      for (const r of rows) {
        const v = by[r.user_id] ||= { id: r.user_id, userId: r.user_id, name: r.profile.full_name, g: r.profile.gender, age: age(r.profile.birth_year), seed: r.profile.avatar_seed, cul: {}, dni: priv[r.user_id] || null, created: r.created_at.slice(0, 10) };
        { const k = { dni: 'dniFront', selfie: 'selfie', cul: 'cul' }[r.kind]; if (k && firm[r.file_path]) (docs[r.user_id] ||= {})[k] = firm[r.file_path]; }
        if (r.kind === 'selfie') { v.score = r.face_match_score; v.liveness = r.liveness_passed;
          v.auto = { decision: r.auto_decision, motivos: r.notes ? r.notes.split('. ') : [], parecido: r.face_match_score, real: r.antispoof_score, desafios: r.liveness_passed, checkedBy: r.checked_by, ocrDni: v.auto && v.auto.ocrDni }; }
        if (r.kind === 'dni') { v.auto = { ...(v.auto || {}), ocrDni: r.ocr_dni }; }
        if (r.kind === 'cul') v.cul = { numero: r.cul_numero, fecha: r.cul_fecha_emision, policiales: 'Ver PDF', penales: 'Ver PDF', judiciales: 'Ver PDF' };
        if (r.kind === 'colegiatura') v.colegiatura = r.colegiatura;
      }
      return Object.values(by);
    },
    async reviewVerification(userId, status, notes) {
      const u = await me();
      ok(await sb.from('verifications').update({ status, notes, reviewer_id: u.id, reviewed_at: new Date().toISOString() }).eq('user_id', userId).eq('status', 'pendiente'));
      if (status === 'aprobado') ok(await sb.from('services').update({ is_active: true }).eq('provider_id', userId));
    },
    async pendingPurchases() {
      const rows = ok(await sb.from('plan_purchases').select('*, u:profiles!plan_purchases_user_id_fkey(full_name)').eq('status', 'pendiente').order('created_at'));
      return rows.map(r => ({ id: r.id, user: r.u.full_name, planId: r.plan_id, plan: plan(r.plan_id).nombre, amount: +r.amount, method: r.method, channel: r.channel, op: r.operation_code, created: r.created_at.slice(0, 10) }));
    },
    async paymentNotices() {
      const SRC = { 'com.bcp.innovacxion.yapeapp': 'Yape' };
      const rows = ok(await sb.from('payment_notices').select('*, p:plan_purchases(plan_id, u:profiles!plan_purchases_user_id_fkey(full_name))').order('received_at', { ascending: false }).limit(20));
      return rows.map(n => ({ id: n.id, amount: +n.amount, payer: n.payer_name, status: n.status, sourceName: SRC[n.source] || n.source,
        when: new Date(n.received_at).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }), purchaseUser: n.p && n.p.u && n.p.u.full_name, plan: n.p && plan(n.p.plan_id) && plan(n.p.plan_id).nombre }));
    },
    async payYapeCode(planId, { phone, code, serviceId }) {
      const { data, error } = await sb.functions.invoke('cobrar-yape', { body: { plan: planId, servicio: serviceId || null, celular: phone, codigo: code } });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) {} throw new Error(m); }
      return data;
    },
    async createQR(planId, { serviceId } = {}) {
      const r = ok(await sb.rpc('crear_compra_qr', { p_plan: planId, p_service: serviceId || null }));
      return { id: r.id, amount: +r.expected_amount };
    },
    async purchaseStatus(id) { return ok(await sb.rpc('estado_compra', { p_id: id })) },
    async confirmPurchase(id, yes = true) { ok(await sb.from('plan_purchases').update({ status: yes ? 'pagado' : 'rechazado' }).eq('id', id)) },
    async stats() {
      const [paid, unl, pend] = await Promise.all([sb.from('plan_purchases').select('amount').eq('status', 'pagado').then(ok), sb.from('contact_unlocks').select('id').then(ok), sb.from('verifications').select('user_id').eq('status', 'pendiente').then(ok)]);
      return { ingresos: paid.reduce((a, x) => a + +x.amount, 0), ventas: paid.length, contactos: unl.length, pendientes: new Set(pend.map(x => x.user_id)).size };
    },

    async startSafety(s) {
      const u = await me();
      const r = ok(await sb.from('safety_sessions').insert({ user_id: u.id, provider_id: s.providerId, trusted_name: s.trustedName, trusted_phone: s.trustedPhone, place: s.place, expected_end: new Date(Date.now() + s.minutes * 60e3).toISOString() }).select().single());
      const st = { ...s, id: r.id, started: Date.now() }; try { localStorage.setItem('saveday.safety', JSON.stringify(st)) } catch (e) {} return st;
    },
    async getSafety() { try { return JSON.parse(localStorage.getItem('saveday.safety')) } catch (e) { return null } },
    async endSafety() { const s = await this.getSafety(); if (s && s.id) await sb.from('safety_sessions').update({ ended_at: new Date().toISOString() }).eq('id', s.id); try { localStorage.removeItem('saveday.safety') } catch (e) {} }
  };

  // ==== v6: chat, cotizaciones, reservas, solicitudes, trabajos y avisos ====
  const hhmm = d => new Date(d).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  const cuando = d => { const t = new Date(d).getTime(), x = (Date.now() - t) / 864e5; return x < 1 ? hhmm(t) : x < 2 ? 'ayer' : new Date(t).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }); };
  const persona = (p, sub) => p ? { id: p.id, name: p.full_name || 'Usuario', seed: p.avatar_seed, g: p.gender, age: age(p.birth_year), formacion: p.formacion || 'independiente', sub: sub || '' } : { name: 'Usuario', seed: 1, g: 'x', age: 30 };
  const PCOLS = 'id,full_name,gender,birth_year,avatar_seed,formacion';
  async function perfiles(ids) { ids = [...new Set(ids.filter(Boolean))]; if (!ids.length) return {}; return Object.fromEntries(ok(await sb.from('profiles').select(PCOLS).in('id', ids)).map(p => [p.id, p])); }
  async function subsDe(ids) { ids = [...new Set(ids.filter(Boolean))]; if (!ids.length) return {}; return Object.fromEntries(ok(await sb.from('services').select('id,subcategory').in('id', ids)).map(s => [s.id, s.subcategory])); }
  const need = async () => { const u = await me(); if (!u) throw new Error('Inicia sesión'); return u; };
  const verBooking = b => ({ id: b.id, chatId: b.conversation_id, clientId: b.client_id, providerId: b.provider_id, serviceId: b.service_id, date: b.date, slot: b.slot, hours: b.hours, desc: b.description, total: +b.total, status: b.status,
    repro: b.repro_fecha ? { date: b.repro_fecha, slot: b.repro_slot, mine: b.repro_por === (cached || {}).id } : null });
  const verNeed = (n, p) => ({ id: n.id, clientId: n.client_id, clientInfo: persona(p || { full_name: n.full_name, gender: n.gender, birth_year: n.birth_year, avatar_seed: n.avatar_seed }), cat: n.category, sub: n.subcategory, desc: n.description, budget: n.budget, when: n.when_txt, urgent: n.urgent, dist: n.district, ts: new Date(n.created_at).getTime(), status: n.status });

  Object.assign(window.API, {
    async unreadCount() {
      const u = await me(); if (!u) return { msgs: 0, notis: 0 };
      const convs = ok(await sb.from('conversations').select('id,client_id,client_read_at,provider_read_at'));
      let msgs = 0;
      await Promise.all(convs.map(async c => { const desde = c.client_id === u.id ? c.client_read_at : c.provider_read_at;
        const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).eq('conversation_id', c.id).gt('created_at', desde || '1970-01-01').not('sender_id', 'is', null).neq('sender_id', u.id).neq('kind', 'system'); msgs += count || 0; }));
      const { count: notis } = await sb.from('notifications').select('id', { count: 'exact', head: true }).eq('read', false);
      let cotMePiden = 0, cotPedi = 0;
      try { cotMePiden = (await this.providerNeeds()).filter(n => n.nueva && n.status === 'abierta').length; } catch (e) {}
      try { const p = ok(await sb.from('profiles').select('quotes_seen_at').eq('id', u.id).single());
        const mias = ok(await sb.from('conversations').select('id, needs!conversations_need_fk!inner(status)').eq('client_id', u.id).eq('needs.status', 'abierta')).map(c => c.id);
        if (mias.length) { const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).in('conversation_id', mias).eq('kind', 'quote').gt('created_at', p.quotes_seen_at); cotPedi = count || 0; } } catch (e) {}
      return { msgs, notis: notis || 0, cotMePiden, cotPedi, cot: cotMePiden + cotPedi };
    },
    async listChats() {
      const u = await need();
      const convs = ok(await sb.from('conversations').select('*').order('updated_at', { ascending: false }));
      const ps = await perfiles(convs.map(c => c.client_id === u.id ? c.provider_id : c.client_id)), subs = await subsDe(convs.map(c => c.service_id));
      return Promise.all(convs.map(async c => {
        const soyCliente = c.client_id === u.id, desde = soyCliente ? c.client_read_at : c.provider_read_at;
        const lm = ok(await sb.from('messages').select('*').eq('conversation_id', c.id).order('created_at', { ascending: false }).limit(1))[0];
        const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).eq('conversation_id', c.id).gt('created_at', desde).or(`sender_id.is.null,sender_id.neq.${u.id}`);
        return { id: c.id, other: persona(ps[soyCliente ? c.provider_id : c.client_id], soyCliente ? subs[c.service_id] : 'Cliente'), unread: count || 0, when: lm ? cuando(lm.created_at) : '',
          last: !lm ? '' : lm.kind === 'quote' ? `Cotización: S/ ${lm.data.amount}` : lm.kind === 'counter' ? `Propuesta de precio: S/ ${lm.data.amount}` : lm.kind === 'location' ? '📍 Ubicación del servicio' : lm.kind === 'booking' ? 'Reserva' : lm.kind === 'image' ? (lm.sender_id === u.id ? 'Tú: ' : '') + '📷 Foto' : (lm.sender_id === u.id ? 'Tú: ' : '') + (lm.body || '') };
      }));
    },
    async openChat(serviceId, needId) {
      const u = await need();
      const s = ok(await sb.from('services').select('id,provider_id').eq('id', serviceId).single());
      let q = sb.from('conversations').select('id').eq('client_id', u.id).eq('provider_id', s.provider_id);
      q = needId ? q.eq('need_id', needId) : q.is('need_id', null);
      const ya = ok(await q.maybeSingle()); if (ya) return ya.id;
      return ok(await sb.from('conversations').insert({ client_id: u.id, provider_id: s.provider_id, service_id: s.id, need_id: needId || null }).select('id').single()).id;
    },
    async getChat(id) {
      const u = await need();
      const c = ok(await sb.from('conversations').select('*').eq('id', id).maybeSingle()); if (!c) return null;
      const soyProv = c.provider_id === u.id;
      sb.from('conversations').update(soyProv ? { provider_read_at: new Date().toISOString() } : { client_read_at: new Date().toISOString() }).eq('id', id).then(() => {});
      const [msgs, ps, subs] = await Promise.all([sb.from('messages').select('*').eq('conversation_id', id).order('created_at').then(ok), perfiles([soyProv ? c.client_id : c.provider_id]), subsDe([c.service_id])]);
      const fotos = msgs.filter(m => m.kind === 'image' && m.data && m.data.path).map(m => m.data.path);
      const firm = fotos.length ? Object.fromEntries((ok(await sb.storage.from('chat').createSignedUrls(fotos, 3600)) || []).map(x => [x.path, x.signedUrl])) : {};
      const bids = msgs.filter(m => m.kind === 'booking').map(m => m.data && m.data.id).filter(Boolean);
      const bk = bids.length ? Object.fromEntries(ok(await sb.from('bookings').select('*').in('id', bids)).map(b => [b.id, verBooking(b)])) : {};
      const nd = c.need_id && !soyProv ? (await sb.from('needs').select('when_key, need_date, slot, district, urgent, description').eq('id', c.need_id).maybeSingle()).data : null;
      return { id: c.id, serviceId: c.service_id, iAmProvider: soyProv, urgent: c.urgent, need: nd ? { whenKey: nd.when_key, date: nd.need_date, slot: nd.slot, dist: nd.district, urgent: !!nd.urgent, desc: nd.description } : null, other: persona(ps[soyProv ? c.client_id : c.provider_id], soyProv ? 'Cliente' : subs[c.service_id]),
        msgs: msgs.map(m => ({ id: m.id, mine: m.sender_id === u.id, kind: m.kind, text: m.body, data: m.kind === 'booking' ? (bk[m.data.id] || m.data) : m.kind === 'image' ? { url: firm[m.data.path] || null } : m.data, time: hhmm(m.created_at) })) };
    },
    async sendMessage(id, text) {
      await need();
      const m = ok(await sb.from('messages').insert({ conversation_id: id, kind: 'text', body: text }).select('masked').single());
      if (/urgente/i.test(text)) sb.from('conversations').update({ urgent: true }).eq('id', id).then(() => {});
      return { oculto: m.masked };
    },
    async sendPhoto(id, dataUrl, caption) {
      const u = await need();
      const blob = await (await fetch(dataUrl)).blob();
      const path = `${id}/${u.id}/${Date.now()}.jpg`;
      ok(await sb.storage.from('chat').upload(path, blob, { contentType: 'image/jpeg' }));
      ok(await sb.from('messages').insert({ conversation_id: id, kind: 'image', body: caption || null, data: { path } }));
    },
    async sendQuote(id, q) { await need(); ok(await sb.from('messages').insert({ conversation_id: id, kind: 'quote', data: { amount: +q.amount, detail: q.detail } })) },
    // Negociación: el cliente propone otro precio; el proveedor acepta (se crea una cotización nueva) o no
    async sendCounter(id, c) { await need(); ok(await sb.from('messages').insert({ conversation_id: id, kind: 'counter', data: { amount: +c.amount, note: c.note || '' } })) },
    async answerCounter(chatId, msgId, yes) { ok(await sb.rpc('responder_contraoferta', { p_msg: msgId, p_ok: !!yes })) },
    async answerQuote(chatId, msgId, yes) { ok(await sb.rpc('responder_cotizacion', { p_msg: msgId, p_ok: !!yes })) },
    async createBooking(b) {
      const u = await need();
      const s = ok(await sb.from('services').select('id,provider_id').eq('id', b.serviceId).single());
      const chatId = b.chatId || await this.openChat(b.serviceId);
      const r = ok(await sb.from('bookings').insert({ conversation_id: chatId, client_id: u.id, provider_id: s.provider_id, service_id: s.id, date: b.date, slot: b.slot, hours: b.hours || null, description: b.desc || null, total: b.total, district: b.dist || null }).select('id').single());
      ok(await sb.from('messages').insert({ conversation_id: chatId, kind: 'booking', data: { id: r.id } }));
      return { id: r.id, chatId };
    },
    async updateBooking(id, status) { ok(await sb.rpc(status === 'confirmada' ? 'confirmar_cita' : 'estado_reserva', status === 'confirmada' ? { p_id: id } : { p_id: id, p_status: status })) },
    async myBookings() {
      const u = await need();
      const rows = ok(await sb.from('bookings').select('*, reclamos(*)').order('created_at', { ascending: false }).limit(100));
      const ps = await perfiles(rows.map(b => b.client_id === u.id ? b.provider_id : b.client_id)), subs = await subsDe(rows.map(b => b.service_id));
      return rows.map(b => ({ ...verBooking(b), iAmProvider: b.provider_id === u.id, dist: b.district, fee: b.fee != null ? +b.fee : null, feeStatus: b.fee_status,
        cancelReason: b.cancel_reason, cancelBy: b.cancelled_by, auto: b.auto_closed, finTs: b.finished_at ? new Date(b.finished_at).getTime() : null, reclamo: (b.reclamos || [])[0] || null, rated: b.provider_id === u.id ? b.provider_rated : b.client_rated,
        other: persona(ps[b.client_id === u.id ? b.provider_id : b.client_id], b.client_id === u.id ? subs[b.service_id] : 'Cliente') }));
    },
    async startTrip(id) { ok(await sb.rpc('viaje_cita', { p_id: id, p_paso: 'camino' })) },
    async arrived(id) { ok(await sb.rpc('viaje_cita', { p_id: id, p_paso: 'llegue' })) },
    async updateLocation(id, lat, lng) { await sb.rpc('ubicacion_cita', { p_id: id, p_lat: lat, p_lng: lng }) },
    async trackBooking(id) {
      const b = ok(await sb.from('bookings').select('lat,lng,pos_at,trip_started_at,status').eq('id', id).single());
      return { pos: b.lat != null ? [b.lat, b.lng] : null, progress: null, eta: null, km: null, posAt: b.pos_at };
    },
    async finishBooking(id) { ok(await sb.rpc('terminar_cita', { p_id: id, p_auto: false })) },
    async cancelBooking(id, motivo) { ok(await sb.rpc('cancelar_cita', { p_id: id, p_motivo: motivo })) },
    async rateBooking(id, r) {
      const u = await need(); const b = ok(await sb.from('bookings').select('*').eq('id', id).single());
      if (b.client_id === u.id) { ok(await sb.from('reviews').insert({ author_id: u.id, provider_id: b.provider_id, booking_id: id, rating: r.rating, tags: r.tags || [], comment: r.comment || null })); ok(await sb.from('bookings').update({ client_rated: true }).eq('id', id)); }
      else { ok(await sb.from('client_reviews').insert({ provider_id: u.id, client_id: b.client_id, booking_id: id, rating: r.rating, tags: r.tags || [], comment: r.comment || null })); ok(await sb.from('bookings').update({ provider_rated: true }).eq('id', id)); }
    },
    async userStats(uid) {
      const u = await me(); const id = uid || (u && u.id); if (!id) return {};
      const r = ok(await sb.from('user_stats').select('*').eq('user_id', id).maybeSingle()) || {};
      const tq = ok(await sb.from('tasa_cotizaciones').select('*').eq('provider_id', id).maybeSingle()) || {};
      const metas = [[5,5],[10,10],[20,20],[50,40],[100,80]], sig = metas.find(m => m[0] > (r.hechos || 0));
      return { hechos: r.hechos || 0, contratados: r.contratados || 0, cancelaProv: r.cancela_prov || 0, cancelaCli: r.cancela_cli || 0,
        tasaProv: r.citas_prov ? Math.round(r.cancela_prov / r.citas_prov * 100) : 0, tasaCli: r.citas_cli ? Math.round(r.cancela_cli / r.citas_cli * 100) : 0,
        meta: sig ? { n: sig[0], bono: sig[1], faltan: sig[0] - (r.hechos || 0) } : null, cotEnviadas: tq.enviadas || 0, cotAceptadas: tq.aceptadas || 0, tasaCot: tq.enviadas ? +tq.tasa : null };
    },
    async cancelStats() {
      const rows = ok(await sb.from('user_stats').select('*').or('cancela_prov.gt.0,cancela_cli.gt.0').limit(200));
      const strk = (ok(await sb.rpc('admin_usuarios', { p_q: '' })) || []).filter(x => x.strikes > 0).map(x => ({ id: x.id, full_name: x.name, contact_strikes: x.strikes }));
      const ids = [...new Set([...rows.map(r => r.user_id), ...strk.map(x => x.id)])]; const ps = await perfiles(ids);
      return ids.map(id => { const r = rows.find(x => x.user_id === id) || {}, k = strk.find(x => x.id === id) || {};
        return { id, name: (ps[id] || {}).full_name || k.full_name || id, cancelaCli: r.cancela_cli || 0, cancelaProv: r.cancela_prov || 0, strikes: k.contact_strikes || 0 }; });
    },
    async createNeed(n) {
      const u = await need();
      const fotos = []; for (const f of (n.photos || (n.photo ? [n.photo] : [])).slice(0, 3)) fotos.push(await upload('solicitudes', u.id, 'foto.jpg', f));
      const audio = n.audio ? await upload('solicitudes', u.id, 'audio', n.audio) : null;
      return ok(await sb.from('needs').insert({ client_id: u.id, category: n.cat, subcategory: n.sub, description: n.desc, budget: n.budget, budget_amount: n.budgetAmt || null, when_txt: n.when, when_key: n.whenKey || null, need_date: n.date || null, slot: n.slot || null, hora: n.hora ?? null, address: n.addr || null,
        urgent: !!n.urgent, district: n.dist, lat: n.lat || null, lng: n.lng || null, photo_path: fotos[0] || null, photo_paths: fotos, audio_path: audio }).select('id').single()).id;
    },
    async myNeeds() {
      const u = await need();
      const rows = ok(await sb.from('needs').select('*, solicitud_ubicacion(lat, lng, address), conversations!conversations_need_fk(id, messages(kind))').eq('client_id', u.id).order('created_at', { ascending: false }));
      const fotos = rows.flatMap(n => [n.photo_path, n.audio_path]).filter(Boolean);
      const firm = fotos.length ? Object.fromEntries((ok(await sb.storage.from('solicitudes').createSignedUrls(fotos, 3600)) || []).map(x => [x.path, x.signedUrl])) : {};
      return rows.map(n => ({ ...verNeed(n, {}), slot: n.slot, date: n.need_date, hora: n.hora, addr: (n.solicitud_ubicacion || {}).address || null, budgetAmt: n.budget_amount, whenKey: n.when_key, chosenChat: n.chosen_conversation, foto: firm[n.photo_path] || null, audioUrl: firm[n.audio_path] || null,
        quotes: (n.conversations || []).filter(c => (c.messages || []).some(m => m.kind === 'quote')).length }));
    },
    async needQuotes(needId) {
      await need();
      const convs = ok(await sb.from('conversations').select('id, service_id, messages(id, kind, data, created_at)').eq('need_id', needId));
      return convs.map(c => { const ult = k => (c.messages || []).filter(m => m.kind === k).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
        const q = ult('quote'); if (!q) return null; const ct = ult('counter');
        return { chatId: c.id, msgId: q.id, serviceId: c.service_id, amount: +q.data.amount, detail: q.data.detail, status: q.data.status, when: cuando(q.created_at), prev: q.data.prev ? +q.data.prev : null,
          counter: ct && ct.created_at > q.created_at ? { amount: +ct.data.amount, status: ct.data.status } : null }; })
        .filter(Boolean).sort((a, b) => a.amount - b.amount);
    },
    async providerNeeds() {
      await need();
      const rows = ok(await sb.rpc('solicitudes_para_mi')) || [];
      const fotos = rows.flatMap(r => [...(r.photos || []), r.audio]).filter(Boolean);
      const firm = fotos.length ? Object.fromEntries((ok(await sb.storage.from('solicitudes').createSignedUrls(fotos, 3600)) || []).map(x => [x.path, x.signedUrl])) : {};
      return rows.map(r => ({ id: r.id, cat: r.cat, sub: r.sub, desc: r.desc, budget: r.budget, when: r.when, slot: r.slot, urgent: r.urgent, dist: r.dist, status: r.status,
        ts: new Date(r.created_at).getTime(), when2: (m => m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`)(Math.max(1, Math.round((Date.now() - new Date(r.created_at)) / 6e4))), nueva: r.nueva && !r.chat, km: r.km != null ? +r.km : null, hora: r.hora, date: r.date, budgetAmt: r.budget_amount, addr: r.address || undefined, lat: r.lat ?? undefined, lng: r.lng ?? undefined, maxQuotes: r.max || 5, quotesCount: r.quotes || 0,
        clientInfo: { name: r.client.name, seed: r.client.seed, g: r.client.g, age: age(r.client.birth_year) }, fotos: (r.photos || []).map(p => firm[p]).filter(Boolean), audioUrl: firm[r.audio] || null, chatId: r.chat,
        myQuote: r.my_quote ? { amount: +r.my_quote.amount, detail: r.my_quote.detail, chatId: r.chat, counter: r.my_counter ? { amount: +r.my_counter.amount, status: r.my_counter.status } : null,
          status: r.chosen ? (r.chosen === r.chat ? 'elegida' : 'no elegida') : r.my_quote.status === 'rechazada' ? 'no elegida' : 'pendiente' } : null }));
    },
    async quoteNeed(needId, q) { const chatId = await this.chatForNeed(needId); await this.sendQuote(chatId, q); return chatId; },
    async markNeedsSeen() { const u = await me(); if (u) await sb.from('profiles').update({ needs_seen_at: new Date().toISOString() }).eq('id', u.id); },
    async markQuotesSeen() { const u = await me(); if (u) await sb.from('profiles').update({ quotes_seen_at: new Date().toISOString() }).eq('id', u.id); },
    // ---- v12 ----
    async openClaim(bookingId, motivo, detalle) { return ok(await sb.rpc('abrir_reclamo', { p_booking: bookingId, p_motivo: motivo, p_detalle: detalle })) },
    async claims() {
      const rows = ok(await sb.from('reclamos').select('*, b:bookings(date,slot,total,status,provider_id,client_id,service_id,conversation_id)').order('created_at', { ascending: false }).limit(200));
      const ps = await perfiles(rows.flatMap(r => [r.abierto_por, r.b && r.b.provider_id, r.b && r.b.client_id])), subs = await subsDe(rows.map(r => r.b && r.b.service_id));
      const ev = rows.flatMap(r => r.evidencias || []); const firm = ev.length ? Object.fromEntries((ok(await sb.storage.from('reclamos').createSignedUrls(ev, 3600)) || []).map(x => [x.path, x.signedUrl])) : {};
      return rows.map(r => ({ id: r.id, motivo: r.motivo, detalle: r.detalle, estado: r.estado, prioridad: r.prioridad || 'normal', vence: r.vence_at ? Date.parse(r.vence_at) : Date.parse(r.created_at) + 48 * 36e5, nota: r.resolucion,
        sancion: r.sancion ? { tipo: r.sancion, a: r.sancion_a === (r.b || {}).client_id ? 'cliente' : 'proveedor' } : null, evidencias: (r.evidencias || []).map(x => firm[x]).filter(Boolean), chatId: r.b && r.b.conversation_id,
        autor: (ps[r.abierto_por] || {}).full_name || 'Usuario', rol: r.b && r.abierto_por === r.b.provider_id ? 'proveedor' : 'cliente',
        cita: { fecha: r.b && r.b.date, slot: r.b && r.b.slot, total: r.b && +r.b.total, proveedor: r.b && (ps[r.b.provider_id] || {}).full_name, cliente: r.b && (ps[r.b.client_id] || {}).full_name, sub: r.b && subs[r.b.service_id] } }));
    },
    async bookingEvents(id) {
      const b = ok(await sb.from('bookings').select('client_id,provider_id').eq('id', id).single());
      return ok(await sb.from('cita_eventos').select('*').eq('booking_id', id).neq('estado', 'posicion').order('created_at')).map(e => ({ estado: e.estado, ts: new Date(e.created_at).getTime(), nota: e.nota,
        por: e.por === b.provider_id ? 'proveedor' : e.por === b.client_id ? 'cliente' : 'sistema' }));
    },
    async myZones() { const u = await need(); return ok(await sb.from('zonas_proveedor').select('distrito').eq('provider_id', u.id)).map(z => z.distrito) },
    async setZones(lista) { const u = await need(); ok(await sb.from('zonas_proveedor').delete().eq('provider_id', u.id)); if (lista.length) ok(await sb.from('zonas_proveedor').insert(lista.map(d => ({ provider_id: u.id, distrito: d })))) },
    async availability(providerId) {
      const id = providerId || (await need()).id; const h = t => { const [a, b] = String(t).split(':'); return +a + (+b || 0) / 60; };
      const rows = ok(await sb.from('disponibilidad').select('*').eq('provider_id', id));
      return rows.map(r => ({ dia: r.dia, desde: h(r.desde), hasta: h(r.hasta) }));
    },
    async setAvailability(rows) { const u = await need(); const t = x => String(Math.floor(x)).padStart(2, '0') + ':' + String(Math.round((x % 1) * 60)).padStart(2, '0');
      ok(await sb.from('disponibilidad').delete().eq('provider_id', u.id)); ok(await sb.from('disponibilidad').insert(rows.map(r => ({ provider_id: u.id, dia: r.dia, desde: t(r.desde), hasta: t(r.hasta) })))) },
    async busySlots(providerId, fecha) { return (ok(await sb.rpc('franjas_ocupadas', { p_provider: providerId, p_fecha: fecha })) || []).map(x => typeof x === 'string' ? x : x.franjas_ocupadas) },
    async block(otherId) { const u = await need(); ok(await sb.from('bloqueos').upsert({ user_id: u.id, bloqueado_id: otherId })) },
    async unblock(otherId) { const u = await need(); ok(await sb.from('bloqueos').delete().eq('user_id', u.id).eq('bloqueado_id', otherId)) },
    async myBlocks() { const u = await need(); const rows = ok(await sb.from('bloqueos').select('bloqueado_id').eq('user_id', u.id)); const ps = await perfiles(rows.map(r => r.bloqueado_id));
      return rows.map(r => persona(ps[r.bloqueado_id], '')); },
    async myReferral() { const u = await need(); const p = ok(await sb.from('profiles').select('ref_code').eq('id', u.id).single()); const rs = ok(await sb.from('referidos').select('*'));
      const mios = rs.filter(r => r.invita_id === u.id); return { code: p.ref_code, invitados: mios.length, pagados: mios.filter(r => r.pagado_at).length, ganado: mios.filter(r => r.pagado_at).reduce((a, r) => a + +r.bono, 0), usado: rs.some(r => r.invitado_id === u.id) }; },
    async useReferral(code) { ok(await sb.rpc('usar_referido', { p_code: code })) },
    async achievements() { const u = await need(); const [ms, ls, st] = await Promise.all([sb.from('metas').select('*').eq('activa', true).order('cantidad').then(ok), sb.from('logros').select('*').eq('user_id', u.id).then(ok), this.userStats()]);
      return ms.map(m => { const l = ls.find(x => x.meta_id === m.id); return { n: m.cantidad, bono: +m.bono, alcanzado: l ? new Date(l.alcanzado_at).getTime() : null, faltan: Math.max(0, m.cantidad - (st.hechos || 0)) }; }); },
    async receipts() { await need(); return ok(await sb.from('comprobantes').select('*, pp:plan_purchases(plan_id)').order('created_at', { ascending: false })).map(c => ({ id: c.id, serie: c.serie, numero: c.numero, monto: +c.monto, estado: c.estado, ts: new Date(c.created_at).getTime(), concepto: 'Recarga de saldo' })) },
    async categories() { const [cs, ss] = await Promise.all([sb.from('categorias').select('*').eq('activa', true).order('orden').then(ok), sb.from('subcategorias').select('*').eq('activa', true).order('orden').then(ok)]);
      return cs.map(c => ({ id: c.id, name: c.nombre, icon: c.icono, color: c.color, comision: c.comision, subs: ss.filter(x => x.categoria_id === c.id).map(x => x.nombre) })); },
    async signInGoogleIdToken(token) { ok(await sb.auth.signInWithIdToken({ provider: 'google', token })); cached = null; const u = await me(); try { const ref = localStorage.getItem('saveday.ref'); if (ref) await this.useReferral(ref); } catch (e) {} return u; },
    async chooseQuote(needId, chatId, msgId) { ok(await sb.rpc('elegir_cotizacion', { p_need: needId, p_msg: msgId })) },
    async closeNeed(needId) { ok(await sb.rpc('cerrar_solicitud', { p_need: needId })) },
    async openNeeds() { const u = await need(); return ok(await sb.from('open_needs').select('*').neq('client_id', u.id).order('created_at', { ascending: false })).map(n => verNeed(n)) },
    async chatForNeed(needId) {
      const u = await need();
      const n = ok(await sb.from('needs').select('*').eq('id', needId).single());
      const mios = ok(await sb.from('services').select('id,category').eq('provider_id', u.id));
      const s = mios.find(x => x.category === n.category) || mios[0]; if (!s) throw new Error('Primero publica tu anuncio');
      const ya = ok(await sb.from('conversations').select('id').eq('provider_id', u.id).eq('need_id', needId).maybeSingle()); if (ya) return ya.id;
      return ok(await sb.from('conversations').insert({ client_id: n.client_id, provider_id: u.id, service_id: s.id, need_id: needId, urgent: n.urgent }).select('id').single()).id;
    },
    async listWorks(serviceId) {
      const u = await me();
      let q = sb.from('works').select('*, work_likes(user_id)').order('created_at', { ascending: false }).limit(40);
      if (serviceId) q = q.eq('service_id', serviceId);
      return ok(await q).map(w => ({ id: w.id, serviceId: w.service_id, providerId: w.provider_id, cat: w.category, title: w.title, ts: new Date(w.created_at).getTime(), when: cuando(w.created_at),
        img: w.img_path ? sb.storage.from('trabajos').getPublicUrl(w.img_path).data.publicUrl : null,
        likes: (w.work_likes || []).length, liked: !!(u && (w.work_likes || []).some(l => l.user_id === u.id)) }));
    },
    async addWork({ title, img }) {
      const u = await need();
      const s = ok(await sb.from('services').select('id,category').eq('provider_id', u.id).limit(1))[0]; if (!s) throw new Error('Primero publica tu anuncio');
      ok(await sb.from('works').insert({ provider_id: u.id, service_id: s.id, category: s.category, title, img_path: img ? await upload('trabajos', u.id, 'trabajo.jpg', img) : null }));
    },
    async likeWork(id) {
      const u = await need();
      const ya = ok(await sb.from('work_likes').select('work_id').eq('work_id', id).eq('user_id', u.id).maybeSingle());
      if (ya) ok(await sb.from('work_likes').delete().eq('work_id', id).eq('user_id', u.id)); else ok(await sb.from('work_likes').insert({ work_id: id, user_id: u.id }));
      const { count } = await sb.from('work_likes').select('work_id', { count: 'exact', head: true }).eq('work_id', id);
      return { liked: !ya, likes: count || 0 };
    },
    async notifications() { await need(); return ok(await sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(30)).map(n => ({ id: n.id, icon: n.icon, title: n.title, text: n.body, chatId: n.chat_id, read: n.read, ts: new Date(n.created_at).getTime(), when: cuando(n.created_at), needId: n.need_id })) },
    async markNotificationsRead() { const u = await me(); if (u) await sb.from('notifications').update({ read: true }).eq('user_id', u.id).eq('read', false) }
  });

  // ---- v14: correos, tickets y panel de control ----
  Object.assign(window.API, {
    async myEmails() { const u = await me(); if (!u) return []; return ok(await sb.from('correos_salida').select('id, para, tipo, asunto, html, created_at').eq('user_id', u.id).order('created_at', { ascending: false }).limit(50)).map(c => ({ ...c, to: c.para, ts: new Date(c.created_at).getTime() })); },
    async createTicket({ tipo, asunto, mensaje, bookingId }) { const u = await me(); if (!u) throw new Error('Inicia sesión');
      const t = ok(await sb.from('tickets').insert({ user_id: u.id, tipo, asunto, booking_id: bookingId || null }).select('id').single());
      ok(await sb.from('ticket_mensajes').insert({ ticket_id: t.id, cuerpo: mensaje })); return t.id; },
    async myTickets() { const u = await me(); if (!u) return []; const L = ok(await sb.from('tickets').select('*, ticket_mensajes(es_equipo, cuerpo, created_at)').eq('user_id', u.id).order('updated_at', { ascending: false }));
      return L.map(verTk); },
    async ticket(id) { const u = await me(); const t = ok(await sb.from('tickets').select('*, ticket_mensajes(*), p:profiles!tickets_user_id_fkey(full_name)').eq('id', id).maybeSingle()); if (!t) return null;
      return { ...verTk(t), usuario: (t.p || {}).full_name, msgs: (t.ticket_mensajes || []).sort((a, b) => a.created_at.localeCompare(b.created_at)).map(m => ({ texto: m.cuerpo, equipo: m.es_equipo, ts: new Date(m.created_at).getTime(), autor: m.es_equipo ? 'Equipo SaveDay' : (t.p || {}).full_name, mio: m.autor_id === u.id })) }; },
    async replyTicket(id, texto) { ok(await sb.from('ticket_mensajes').insert({ ticket_id: id, cuerpo: texto })); },
    async setTicketStatus(id, estado) { ok(await sb.rpc('estado_ticket', { p_id: id, p_estado: estado })); },
    async allTickets() { const L = ok(await sb.from('tickets').select('*, ticket_mensajes(es_equipo, cuerpo, created_at), p:profiles!tickets_user_id_fkey(full_name)').order('updated_at', { ascending: false }).limit(200));
      return L.map(t => ({ ...verTk(t), usuario: (t.p || {}).full_name })); },
    async adminOverview() { return ok(await sb.rpc('admin_resumen')); },
    async adminUsers(q) { return ok(await sb.rpc('admin_usuarios', { p_q: q || '' })) || []; },
    async suspendUser(id, on, motivo) { ok(await sb.rpc('suspender_usuario', { p_user: id, p_on: !!on, p_motivo: motivo || null })); },
    async adminAlerts() { return ok(await sb.rpc('admin_alertas')) || []; },
    async allEmails() { return ok(await sb.from('correos_salida').select('id, para, tipo, asunto, html, estado, created_at').order('created_at', { ascending: false }).limit(100)).map(c => ({ ...c, to: c.para, ts: new Date(c.created_at).getTime() })); },
    async audit() { return ok(await sb.from('auditoria').select('*, a:profiles!auditoria_por_fkey(full_name), b:profiles!auditoria_usuario_fkey(full_name)').order('created_at', { ascending: false }).limit(50)).map(a => ({ ...a, ts: new Date(a.created_at).getTime(), porN: (a.a || {}).full_name, usuarioN: (a.b || {}).full_name })); }
  });
  function verTk(t) { const ms = (t.ticket_mensajes || []).slice().sort((a, b) => a.created_at.localeCompare(b.created_at)); const u = ms[ms.length - 1];
    return { id: t.id, numero: t.numero, tipo: t.tipo, asunto: t.asunto, estado: t.estado, prioridad: t.prioridad, upd: new Date(t.updated_at).getTime(), ultimo: u ? { equipo: u.es_equipo, texto: u.cuerpo } : null }; }

  // ---- v15: empresas, reseñas, preferencias, ARCO, reclamos v2, métricas ----
  const periodo = p => { const dias = { hoy: 1, semana: 7, mes: 30, anio: 365 }[p] || 7; const z = new Date(); return [new Date(z.getTime() - dias * 864e5), z, dias]; };
  Object.assign(window.API, {
    async myCompany() { const u = await me(); const e = ok(await sb.from('empresas').select('*').eq('user_id', u.id).maybeSingle()); return e && { id: e.user_id, ruc: e.ruc, razon: e.razon_social, representante: e.representante, estado: e.estado, nota: e.nota, rubro: e.actividad }; },
    async submitCompany({ ficha, poder, rubro }) { const u = await me(); const f1 = await upload('empresas', u.id, 'ficha-ruc', ficha), f2 = await upload('empresas', u.id, 'vigencia-poder', poder);
      ok(await sb.from('empresas').update({ ficha_ruc_path: f1, vigencia_poder_path: f2, actividad: rubro || null, estado: 'pendiente', nota: null }).eq('user_id', u.id)); },
    async companies() { const L = ok(await sb.from('empresas').select('*').order('created_at', { ascending: false })); const paths = L.flatMap(e => [e.ficha_ruc_path, e.vigencia_poder_path]).filter(Boolean);
      const firm = paths.length ? Object.fromEntries((ok(await sb.storage.from('empresas').createSignedUrls(paths, 3600)) || []).map(x => [x.path, x.signedUrl])) : {};
      return L.map(e => ({ id: e.user_id, ruc: e.ruc, razon: e.razon_social, representante: e.representante, estado: e.estado, nota: e.nota, rubro: e.actividad, rucOk: true, ficha: firm[e.ficha_ruc_path] || null, poder: firm[e.vigencia_poder_path] || null })); },
    async reviewCompany(id, okk, nota) { ok(await sb.rpc('revisar_empresa', { p_user: id, p_ok: !!okk, p_nota: nota || null })); },
    async myReviews() { const u = await me(); return ok(await sb.from('reviews').select('id, rating, tags, comment, respuesta, created_at').eq('provider_id', u.id).order('created_at', { ascending: false }).limit(30))
      .map(r => ({ id: r.id, author: 'Cliente', rating: r.rating, tags: r.tags, comment: r.comment, date: r.created_at.slice(0, 10), respuesta: r.respuesta ? { texto: r.respuesta } : null })); },
    async replyReview(id, texto) { ok(await sb.rpc('responder_resena', { p_review: id, p_texto: texto })); },
    async prefs() { const u = await me(); const p = (await sb.from('preferencias_aviso').select('*').eq('user_id', u.id).maybeSingle()).data; return p || { cotizaciones: true, citas: true, recordatorios: true, novedades: false }; },
    async setPrefs(p) { const u = await me(); ok(await sb.from('preferencias_aviso').upsert({ user_id: u.id, cotizaciones: !!p.cotizaciones, citas: !!p.citas, recordatorios: !!p.recordatorios, novedades: !!p.novedades })); },
    async exportMyData() { return ok(await sb.rpc('exportar_mis_datos')); },
    async deleteAccount(conf) { const u = await me(); ok(await sb.rpc('eliminar_mi_cuenta', { p_confirmacion: conf }));
      for (const b of ['verificaciones', 'empresas', 'presentacion', 'videos', 'solicitudes', 'trabajos', 'portadas', 'reclamos']) try {   // con la cuenta ya eliminada, la base permite borrar sus propios archivos
        const { data } = await sb.storage.from(b).list(u.id, { limit: 1000 }); if (data && data.length) await sb.storage.from(b).remove(data.map(f => `${u.id}/${f.name}`)); } catch (e) {}
      await sb.auth.signOut(); cached = null; },
    async myDevices() { return [{ id: 'este equipo', actual: true }]; },
    async signOutAll() { await sb.auth.signOut({ scope: 'global' }); cached = null; },
    async openClaim(bookingId, motivo, detalle, fotos) { const u = await me(); const paths = []; for (const f of (fotos || []).slice(0, 3)) paths.push(await upload('reclamos', u.id, 'evidencia.jpg', f));
      return ok(await sb.rpc('abrir_reclamo', { p_booking: bookingId, p_motivo: motivo, p_detalle: detalle, p_fotos: paths })); },
    async resolveClaim(id, favor, nota, o = {}) { ok(await sb.rpc('resolver_reclamo', { p_id: id, p_favor: favor, p_nota: nota, p_monto: o.monto ? +o.monto : null, p_sancion: o.sancion || 'ninguna', p_sancion_a: o.sancionA || 'proveedor' })); },
    async adminMetrics(p) { const [a, z, dias] = periodo(p); const m = ok(await sb.rpc('admin_metricas', { p_desde: a.toISOString(), p_hasta: z.toISOString() }));
      const fix = v => ({ ...v, gmv: +v.gmv, comisiones: +v.comisiones, ticketProm: v.terminadas ? Math.round(v.gmv / v.terminadas) : 0, embudo: [['Solicitudes', v.solicitudes], ['Con cotización', v.cotizaciones], ['Citas', v.citas], ['Citas terminadas', v.terminadas]] });
      const citas = ok(await sb.from('bookings').select('id, date, slot, district, total, fee, status').gte('created_at', a.toISOString()).lt('created_at', z.toISOString()).limit(2000));
      return { periodo: p, dias, actual: fix(m.actual), anterior: fix(m.anterior), serie: m.serie.map(x => ({ ...x, t: Date.parse(x.t) })), topCats: m.topCats, topDist: m.topDist, reclamosPorTipo: m.reclamosPorTipo,
        citasCsv: citas.map(b => ({ codigo: 'SD-' + b.id.replace(/-/g, '').slice(-6).toUpperCase(), fecha: b.date, franja: b.slot, distrito: b.district || '', monto: b.total, comision: b.fee || 0, estado: b.status })) }; }
  });

  // ---- v16: política de cancelación ----
  Object.assign(window.API, {
    async cancelPolicy(id) { const u = await me(); const b = ok(await sb.from('bookings').select('date, slot, status, fee, provider_id').eq('id', id).single());
      const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(b.slot || ''); let h = m ? +m[1] : 12; const ap = (m && m[3]) || ((/(am|pm)/i.exec(b.slot || '') || [])[1]) || ''; if (/pm/i.test(ap) && h < 12) h += 12;
      const horas = (new Date(b.date + 'T' + String(h).padStart(2, '0') + ':' + (m && m[2] || '00') + ':00-05:00') - Date.now()) / 36e5; const prov = b.provider_id === u.id;
      if (!['confirmada', 'en_camino', 'llego'].includes(b.status) || horas >= 24) return { horas, nivel: 'libre', texto: 'Cancelar no tiene costo.' };
      const muy = horas < 2 || b.status !== 'confirmada';
      return { horas, nivel: muy ? 'grave' : 'tardia', texto: prov ? `Faltan menos de ${muy ? 2 : 24} horas: la comisión retenida no se devuelve y bajarás en las búsquedas por 7 días.` : `Faltan menos de ${muy ? 2 : 24} horas: queda como cancelación tardía. Con 3 en 90 días no podrás agendar por 7 días.` }; },
    async cancelBooking(id, motivo) { return ok(await sb.rpc('cancelar_cita', { p_id: id, p_motivo: motivo })); }
  });

  // ==== v17: recompensas, presentación revisada y Libro de Reclamaciones ====
  const firmar = async (paths) => { const L = (paths || []).filter(Boolean); if (!L.length) return {}; const r = ok(await sb.storage.from('presentacion').createSignedUrls(L, 3600)) || []; return Object.fromEntries(r.map(x => [x.path, x.signedUrl])); };
  const subirArchivo = async (uid, file, nombre) => { const blob = typeof file === 'string' ? await (await fetch(file)).blob() : file; const path = `${uid}/${Date.now()}-${nombre}`; ok(await sb.storage.from('presentacion').upload(path, blob)); return path; };
  Object.assign(API, {
    async rewards() {
      await need(); const r = ok(await sb.rpc('mis_recompensas')); const C = window.SAVEDAY_CONFIG;
      const L = (C.RECOMPENSAS || []).filter(x => x.para === 'todos' || r.esProv).map(x => ({ ...x, estado: r.cobradas[x.id] ? 'cobrado' : 'pendiente', cuando: r.cobradas[x.id] || null,
        avance: x.id === 'ref3' ? Math.min(r.refs, 3) + '/3' : x.id === 'ref10' ? Math.min(r.refs, 10) + '/10' : x.id === 'presentacion' ? r.presentacion : null }));
      return { lista: L, ganado: L.filter(x => x.estado === 'cobrado').reduce((a, x) => a + x.monto, 0), total: L.reduce((a, x) => a + x.monto, 0), nuevo: +r.nuevo || 0, esProv: r.esProv };
    },
    async myPresentation() { const u = await need(); const p = ok(await sb.from('presentaciones').select('*').eq('user_id', u.id).maybeSingle()); if (!p) return null;
      const f = await firmar([p.video_path, ...(p.fotos || [])]); return { estado: p.estado, nota: p.nota, video: f[p.video_path] || null, fotos: (p.fotos || []).map(x => f[x]).filter(Boolean) }; },
    async savePresentation({ video, fotos }) {
      const u = await need(); if (!video && !(fotos && fotos.length >= 3)) throw new Error('Sube un video corto o al menos 3 fotos');
      const vp = video ? await subirArchivo(u.id, video, 'presentacion.' + ((video.type || 'video/mp4').split('/')[1] || 'mp4')) : null;
      const fp = []; for (const [i, f] of (fotos || []).slice(0, 6).entries()) fp.push(await subirArchivo(u.id, f, `foto-${i}.jpg`));
      ok(await sb.rpc('guardar_presentacion', { p_video: vp, p_fotos: fp }));
    },
    async presentationOf(providerId) { const p = ok(await sb.from('presentaciones').select('video_path,fotos').eq('user_id', providerId).eq('estado', 'aprobado').maybeSingle()); if (!p) return null;
      const f = await firmar([p.video_path, ...(p.fotos || [])]); return { video: f[p.video_path] || null, fotos: (p.fotos || []).map(x => f[x]).filter(Boolean) }; },
    async allPresentations() { const L = ok(await sb.from('presentaciones').select('*, profiles!presentaciones_user_id_fkey(full_name)').order('updated_at', { ascending: false })) || [];
      const f = await firmar(L.flatMap(p => [p.video_path, ...(p.fotos || [])]));
      return L.map(p => ({ userId: p.user_id, name: (p.profiles || {}).full_name || '', estado: p.estado, nota: p.nota, ts: Date.parse(p.updated_at), video: f[p.video_path] || null, fotos: (p.fotos || []).map(x => f[x]).filter(Boolean) })); },
    async reviewPresentation(userId, aprobar, nota) { ok(await sb.rpc('revisar_presentacion', { p_user: userId, p_aprobar: !!aprobar, p_nota: nota || null })); },
    async libroRegistrar(d) { const r = ok(await sb.rpc('registrar_libro', { d })); return { ...d, ...r }; },
    async libroMios() { const u = await need(); return (ok(await sb.from('libro_reclamaciones').select('*').eq('user_id', u.id).order('created_at', { ascending: false })) || []).map(libroRow); },
    async libroTodos() { return (ok(await sb.from('libro_reclamaciones').select('*').order('created_at', { ascending: false }).limit(500)) || []).map(libroRow); },
    async libroResponder(id, respuesta) { ok(await sb.rpc('responder_libro', { p_id: id, p_respuesta: respuesta })); }
  });
  function libroRow(r) { return { ...r, ts: Date.parse(r.created_at), vence: Date.parse(r.vence_at), respondido: r.respondido_at ? Date.parse(r.respondido_at) : null, codigoCita: r.codigo_cita, userId: r.user_id }; }
  // ==== /v17 ====

  // ==== v18: trabajos realizados y bitácora de ubicaciones ====
  const _ls18 = API.listServices, _mb18 = API.myBookings;
  Object.assign(API, {
    async listServices() { const L = await _ls18(); const ids = [...new Set(L.map(s => s.providerId))]; if (!ids.length) return L;
      const st = ok(await sb.from('user_stats').select('user_id,hechos').in('user_id', ids)) || []; const H = Object.fromEntries(st.map(r => [r.user_id, +r.hechos || 0]));
      return L.map(s => ({ ...s, trabajos: H[s.providerId] ?? 0 })); },
    async myBookings() { const L = await _mb18(); const ids = L.map(b => b.id); if (!ids.length) return L;
      const E = Object.fromEntries((ok(await sb.from('bookings').select('id,llegada_at').in('id', ids)) || []).map(r => [r.id, r]));
      return L.map(b => ({ ...b, llegadaTs: E[b.id] && E[b.id].llegada_at ? Date.parse(E[b.id].llegada_at) : null })); },
    async startTrip(id, pos) { ok(await sb.rpc('viaje_cita', { p_id: id, p_paso: 'camino', p_lat: pos ? pos.lat : null, p_lng: pos ? pos.lng : null, p_acc: pos ? pos.acc : null })); },
    async arrived(id, _sinCodigo, pos) { ok(await sb.rpc('viaje_cita', { p_id: id, p_paso: 'llegue', p_lat: pos ? pos.lat : null, p_lng: pos ? pos.lng : null, p_acc: pos ? pos.acc : null })); },
    async updateLocation(id, lat, lng, acc) { await sb.rpc('ubicacion_cita', { p_id: id, p_lat: lat, p_lng: lng, p_acc: acc || null }); },
    // Reprogramar: una parte propone y la otra acepta
    async proposeChange(id, date, slot) { ok(await sb.rpc('proponer_cambio', { p_id: id, p_fecha: date, p_slot: slot })); },
    async answerChange(id, yes) { ok(await sb.rpc('responder_cambio', { p_id: id, p_ok: !!yes })); },
    async trackBooking(id) { const b = ok(await sb.from('bookings').select('lat,lng,pos_at,status').eq('id', id).single());
      return { pos: b.status === 'en_camino' && b.lat != null ? [b.lat, b.lng] : null, progress: null, eta: null, km: null, posAt: b.pos_at ? Date.parse(b.pos_at) : null }; },
    async bookingLocations(id) { return (ok(await sb.from('cita_ubicaciones').select('*').eq('booking_id', id).order('created_at')) || []).map(r => ({ ...r, ts: Date.parse(r.created_at) })); }
  });
  // ==== /v18 ====

  // ==== v19: portada del anuncio y datos extra de los chats ====
  const _ls19 = API.listServices, _lc19 = API.listChats;
  Object.assign(API, {
    async listServices() { const L = await _ls19(); const ids = L.map(s => s.id); if (!ids.length) return L;
      const P = Object.fromEntries((ok(await sb.from('services').select('id,portada').in('id', ids)) || []).map(r => [r.id, r.portada])); return L.map(s => ({ ...s, portada: P[s.id] || null })); },
    async setCover(sid, portada) { const u = await need(); let foto = null;
      if (portada.foto) { const blob = await (await fetch(portada.foto)).blob(); const path = `${u.id}/${sid}-${Date.now()}.jpg`; ok(await sb.storage.from('portadas').upload(path, blob, { contentType: 'image/jpeg' })); foto = sb.storage.from('portadas').getPublicUrl(path).data.publicUrl; }
      const lema = String(portada.lema || '').slice(0, 60);
      ok(await sb.from('services').update({ portada: foto ? { foto, lema } : { estilo: portada.estilo || 'rubro', lema } }).eq('id', sid).eq('provider_id', u.id)); },
    async listChats() { const L = await _lc19(); const ids = L.map(c => c.id); if (!ids.length) return L;
      const [cv, bk] = await Promise.all([sb.from('conversations').select('id,need_id').in('id', ids), sb.from('bookings').select('conversation_id,status,created_at').in('conversation_id', ids).order('created_at', { ascending: false })]);
      const N = Object.fromEntries((ok(cv) || []).map(r => [r.id, r.need_id])); const B = {}; (ok(bk) || []).forEach(r => { if (!B[r.conversation_id]) B[r.conversation_id] = r.status; });
      return L.map(c => ({ ...c, needId: N[c.id] || null, cita: B[c.id] || null })); }
  });
  // ==== /v19 ====
  // ==== v29: búsqueda urgente ====
  { const _nq29 = API.needQuotes;
    const hoy = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
    Object.assign(API, {
      async needQuotes(id) { const L = await _nq29.call(API, id); return L.map(q => { const m = /llego en (\d+)/i.exec(q.detail || ''); return m ? { ...q, eta: +m[1] } : q; }); },
      async urgStatus(id) {
        const [n, st, quotes] = await Promise.all([sb.from('needs').select('id,status,urgent,when_txt,radio_km,created_at,category,subcategory,district,description,chosen_conversation,lat,lng').eq('id', id).single().then(ok),
          sb.rpc('urgencia_estado', { p_need: id }).then(ok), API.needQuotes(id)]);
        return { need: { id, status: n.status, urgent: n.urgent, when: n.when_txt, radio: n.radio_km, ts: Date.parse(n.created_at), lat: n.lat, lng: n.lng, cat: n.category, sub: n.subcategory, dist: n.district, desc: n.description, chosenChat: n.chosen_conversation },
          avisados: Math.max(+st.avisados || 0, quotes.length), vieron: null, cerca: [], quotes }; },
      async urgAmpliar(id) { const R = ((window.SAVEDAY_CONFIG || {}).URGENTE || {}).RADIO_MAX_KM || 15; ok(await sb.from('needs').update({ radio_km: R }).eq('id', id)); },
      async urgANormal(id) { ok(await sb.from('needs').update({ urgent: false, when_txt: 'Esta semana', when_key: 'semana' }).eq('id', id)); },
      async urgAceptar(id, q) { await API.chooseQuote(id, q.chatId, q.msgId);
        const n = ok(await sb.from('needs').select('description,district').eq('id', id).single());
        return API.createBooking({ serviceId: q.serviceId, chatId: q.chatId, date: hoy(), slot: q.slot || `Ahora · llega en ~${q.eta || 20} min`, hours: 1, desc: n.description, total: q.amount, dist: n.district }); }
    }); }
  // ==== /v29 ====
  // ==== v31: direcciones guardadas ====
  Object.assign(API, {
    async misDirecciones() { const u = await me(); if (!u) return [];
      const rows = ok(await sb.from('direcciones').select('*').order('predeterminada', { ascending: false }).order('usos', { ascending: false }).order('usada_at', { ascending: false, nullsFirst: false }));
      return rows.map(r => ({ id: r.id, etiqueta: r.etiqueta, ref: r.referencia || '', dist: r.distrito, lat: r.lat, lng: r.lng, pred: r.predeterminada, usos: r.usos })); },
    async guardarDireccion(x) { const fila = { etiqueta: x.etiqueta, referencia: x.ref || null, distrito: x.dist || null, lat: x.lat ?? null, lng: x.lng ?? null, predeterminada: !!x.pred };
      if (x.id) { ok(await sb.from('direcciones').update(fila).eq('id', x.id)); return x.id; }
      return ok(await sb.from('direcciones').insert(fila).select('id').single()).id; },
    async borrarDireccion(id) { ok(await sb.from('direcciones').delete().eq('id', id)); },
    async usarDireccion(id) { ok(await sb.rpc('usar_direccion', { p_id: id })); }
  });
  // ==== /v31 ====
  // ==== v58: vistas rápidas ====
  // Las lecturas iguales y simultáneas se piden una sola vez. Al cambiar de vista se muestra lo último que se vio (hasta 5 min)
  // y se actualiza por detrás; cualquier acción que guarda algo borra las copias, así lo siguiente siempre viene de la base.
  {
    const LEE = new Set('listServices reviews wallet getContact myUnlocks favorites reviewProvider clientReputation whoUnlockedMe myVerification myServices pendingVerifications pendingPurchases paymentNotices stats unreadCount listChats myBookings userStats cancelStats myNeeds needQuotes providerNeeds claims bookingEvents myZones availability myBlocks myReferral achievements receipts categories openNeeds listWorks notifications myEmails myTickets allTickets adminOverview adminUsers adminAlerts allEmails audit myCompany companies myReviews prefs myDevices adminMetrics myPresentation presentationOf allPresentations libroMios libroTodos misDirecciones'.split(' '));
    const NO_GUARDA = new Set('getUser file addView savePush getChat purchaseStatus getSafety trackBooking busySlots ticket urgStatus exportMyData cancelPolicy rewards markNeedsSeen markQuotesSeen updateLocation bookingLocations resendVerification requestPasswordReset'.split(' '));
    const ram = new Map(), copia = v => v === undefined || v === null || typeof v !== 'object' ? v : window.structuredClone ? structuredClone(v) : JSON.parse(JSON.stringify(v));
    const huella = v => JSON.stringify(v, (k, x) => typeof x === 'string' ? x.replace(/token=[^&"]+/, '') : x);   // los enlaces firmados cambian siempre
    let gen = 0, rapidas = 0, revisiones = [];
    limpiarCopias = () => { gen++; ram.clear(); };
    const olvida = n => { for (const k of ram.keys()) if (k.startsWith(n + '|')) ram.delete(k); };
    for (const n of Object.keys(API)) {
      const f = API[n]; if (typeof f !== 'function' || NO_GUARDA.has(n)) continue;
      if (!LEE.has(n)) { API[n] = async function (...a) { try { return await f.apply(API, a); } finally { limpiarCopias(); } }; continue; }
      API[n] = async function (...a) {
        const k = n + '|' + JSON.stringify(a), h = ram.get(k), hay = h && 'v' in h, edad = hay ? Date.now() - h.t : 0;
        const pedir = () => { const g = gen, e = { ...(h || {}) };
          e.p = f.apply(API, a).then(v => { if (g === gen) ram.set(k, { v, t: Date.now() }); return v; }, er => { if (ram.get(k) === e) { if (hay) ram.set(k, { v: h.v, t: h.t }); else ram.delete(k); } throw er; });
          ram.set(k, e); return e.p; };
        if (hay && rapidas && edad < 300e3) { if (!h.p && edad > 1500) { const antes = huella(h.v); revisiones.push(pedir().then(v => huella(v) !== antes, () => false)); } else if (h.p) { const antes = huella(h.v); revisiones.push(h.p.then(v => huella(v) !== antes, () => false)); } return copia(h.v); }
        if (h && h.p) return copia(await h.p);
        if (hay && edad < 1500) return copia(h.v);
        return copia(await pedir());
      };
    }
    { const f = API.getChat; API.getChat = async function (...a) { const r = await f.apply(API, a); olvida('unreadCount'); return r; }; }
    for (const n of ['markNeedsSeen', 'markQuotesSeen']) { const f = API[n]; API[n] = async function (...a) { const r = await f.apply(API, a); olvida('unreadCount'); return r; }; }
    // app.js: const fin = API.vistaRapida(); …pinta la vista…; if (await fin()) vuelve a pintar porque algo cambió
    API.vistaRapida = () => { rapidas++; let ya = false; return () => { if (!ya) { ya = true; rapidas--; } const R = revisiones; revisiones = []; return Promise.all(R).then(x => x.some(Boolean)); }; };
    API.adelantar = async prov => { await Promise.all(['listChats', 'myBookings', 'myNeeds', 'notifications', ...(prov ? ['providerNeeds', 'myVerification', 'userStats'] : [])].map(n => API[n]().catch(() => {}))); };
  }
  // ==== /v58 ====
})();
