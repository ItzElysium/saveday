// SaveDay · plantillas de correo y de resumen en PDF (las usa la app, el demo y, copiadas, la función enviar-correo)
(function () {
  const AMA = '#FFD952', NEG = '#131416', GRI = '#6B6B6B', FON = '#F6F3EE', LIN = '#E7E2D9';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const soles = n => 'S/ ' + Number(n || 0).toFixed(2).replace(/\.00$/, '');
  const URL_APP = 'https://itzelysium.github.io/saveday/';

  const marca = (alto = 30) => `<span style="display:inline-block;background:${NEG};color:${AMA};font:800 ${Math.round(alto * .7)}px/1 'League Spartan',Arial,sans-serif;letter-spacing:-.5px;padding:${Math.round(alto * .2)}px ${Math.round(alto * .35)}px;border-radius:8px">SaveDay</span>`;
  const filas = items => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${LIN};border-radius:10px">
    ${items.filter(x => x && x[1] != null && x[1] !== '').map(([k, v], i) => `<tr><td style="padding:10px 14px;font:13px Arial,sans-serif;color:${GRI};${i ? `border-top:1px solid ${LIN};` : ''}width:40%">${esc(k)}</td><td style="padding:10px 14px;font:600 14px Arial,sans-serif;color:${NEG};${i ? `border-top:1px solid ${LIN};` : ''}">${v}</td></tr>`).join('')}</table>`;
  const boton = (txt, href) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0"><tr><td style="background:${AMA};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font:700 15px Arial,sans-serif;color:${NEG};text-decoration:none">${esc(txt)}</a></td></tr></table>`;
  const codigo = c => `<div style="margin:18px 0;text-align:center"><span style="display:inline-block;font:800 32px/1 'Courier New',monospace;letter-spacing:10px;background:${FON};border:2px dashed ${NEG};border-radius:12px;padding:16px 22px;color:${NEG}">${esc(c)}</span></div>`;
  const p = t => `<p style="margin:0 0 12px;font:15px/1.55 Arial,sans-serif;color:${NEG}">${t}</p>`;
  const nota = t => `<p style="margin:12px 0 0;font:12.5px/1.5 Arial,sans-serif;color:${GRI}">${t}</p>`;

  function marco({ asunto, previa, titulo, cuerpo }) {
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(asunto)}</title></head>
<body style="margin:0;background:${FON}"><span style="display:none;max-height:0;overflow:hidden">${esc(previa || '')}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${FON}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid ${LIN}">
<tr><td style="background:${AMA};padding:20px 28px">${marca(30)}</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font:800 24px/1.2 'League Spartan',Arial,sans-serif;color:${NEG}">${titulo}</h1>
${cuerpo}
</td></tr>
<tr><td style="padding:18px 28px;background:${FON};border-top:1px solid ${LIN};font:12px/1.5 Arial,sans-serif;color:${GRI}">
Coordina todo por el chat de SaveDay: así tu cita y tu pago quedan protegidos. Nunca te pediremos tu contraseña ni códigos por teléfono.<br>
SaveDay · Lima, Perú · <a href="${URL_APP}#reclamaciones" style="color:${GRI}">Libro de Reclamaciones</a> · Este correo se envió automáticamente, no respondas a esta dirección.
</td></tr></table></td></tr></table></body></html>`;
  }

  const T = {
    verificar: d => ({ asunto: `${d.codigo} es tu código para confirmar tu correo`, previa: 'Confirma tu correo para activar tu cuenta',
      titulo: 'Confirma tu correo', cuerpo: p(`Hola ${esc(d.nombre)}, gracias por unirte a SaveDay. Escribe este código en la app para activar tu cuenta:`) + codigo(d.codigo)
        + (d.enlace ? p('O toca el botón desde este mismo celular:') + boton('Confirmar mi correo', d.enlace) : '') + nota('El código vence en 30 minutos. Si no creaste una cuenta, ignora este correo.') }),
    recuperar: d => ({ asunto: 'Recupera tu cuenta de SaveDay', previa: 'Código para crear una nueva contraseña',
      titulo: 'Crea una nueva contraseña', cuerpo: p(`Hola ${esc(d.nombre)}, recibimos un pedido para cambiar la contraseña de tu cuenta.`) + codigo(d.codigo)
        + (d.enlace ? boton('Crear nueva contraseña', d.enlace) : '') + nota('El código vence en 15 minutos y sirve una sola vez. Si no fuiste tú, ignora este correo: tu contraseña no cambia.') }),
    bienvenida: d => ({ asunto: '¡Tu cuenta de SaveDay está lista!', previa: 'Ya puedes pedir cotizaciones y agendar',
      titulo: `¡Bienvenido, ${esc(d.nombre)}!`, cuerpo: p('Tu correo quedó confirmado. Ya puedes pedir cotizaciones gratis, comparar precios y agendar con personas verificadas.')
        + (d.proveedor ? p('Como ofreces servicios, verifica tu identidad (DNI, selfie y Certificado Único Laboral) para aparecer en las búsquedas. Al aprobarse te regalamos S/ 10 de saldo.') : '') + boton('Abrir SaveDay', URL_APP) }),
    cotizacion: d => ({ asunto: `${d.proveedor} te cotizó ${soles(d.monto)} · ${d.servicio}`, previa: 'Compárala con las demás y elige',
      titulo: d.prev ? 'Te dieron un nuevo precio' : 'Recibiste una cotización', cuerpo: p(`Hola ${esc(d.nombre)}, ${esc(d.proveedor)} respondió a tu solicitud.`)
        + filas([['Servicio', esc(d.servicio)], ['Precio', (d.prev ? `<s style="color:${GRI};font-weight:400">${soles(d.prev)}</s> ` : '') + soles(d.monto)], ['Incluye', esc(d.detalle || '')], ['Cuándo pediste', esc(d.cuando || '')]])
        + boton('Comparar cotizaciones', URL_APP) + nota('Puedes aceptar, proponer otro precio o preguntar en el chat. No pagues nada fuera de SaveDay.') }),
    cotizacion_elegida: d => ({ asunto: `¡${d.cliente} eligió tu cotización!`, previa: `${d.servicio} · ${soles(d.monto)}`,
      titulo: '¡Te eligieron!', cuerpo: p(`Hola ${esc(d.nombre)}, ${esc(d.cliente)} eligió tu cotización. Coordinen la fecha en el chat.`)
        + filas([['Servicio', esc(d.servicio)], ['Monto acordado', soles(d.monto)], ['Distrito', esc(d.distrito || '')]]) + boton('Ir al chat', URL_APP)
        + nota('La ubicación exacta del servicio ya está en el chat. Al confirmar la cita se retiene el 7% de comisión de tu saldo.') }),
    cita: d => { const T2 = { solicitada: ['Nueva cita por confirmar', 'Tienes una cita nueva'], confirmada: ['Cita confirmada', 'Tu cita está confirmada'], terminada: ['Trabajo terminado', 'Resumen de tu servicio'], cancelada: ['Cita cancelada', 'Se canceló una cita'] }[d.estado] || ['Cita', 'Cita'];
      return { asunto: `${T2[0]} · ${d.servicio} · ${d.fecha}`, previa: `${d.fecha} · ${d.franja}`, titulo: T2[1],
        cuerpo: p(`Hola ${esc(d.nombre)}, ${d.estado === 'solicitada' ? (d.soyProv ? `${esc(d.otro)} quiere agendar contigo. Confírmala en la app.` : `enviamos tu pedido a ${esc(d.otro)}. Te avisamos cuando la confirme.`) : d.estado === 'confirmada' ? `tu cita con ${esc(d.otro)} quedó confirmada.` : d.estado === 'terminada' ? `tu servicio con ${esc(d.otro)} terminó. ¡Gracias por usar SaveDay!` : `la cita con ${esc(d.otro)} se canceló${d.motivo ? ': ' + esc(d.motivo) : ''}.`}`)
          + filas([['N.º de cita', esc(d.codigo)], ['Servicio', esc(d.servicio)], [d.soyProv ? 'Cliente' : 'Quién te atiende', esc(d.otro)], ['Fecha', esc(d.fecha)], ['Hora', esc(d.franja)], ['Distrito', esc(d.distrito || '')], ['Dirección', d.soyProv || !d.direccion ? null : esc(d.direccion)],
            ['Monto acordado', soles(d.monto)], d.soyProv && d.comision ? ['Comisión SaveDay (7%)', soles(d.comision) + (d.estado === 'terminada' ? ' · cobrada' : d.estado === 'cancelada' ? ' · devuelta' : ' · retenida')] : null])
          + boton(d.estado === 'terminada' ? 'Calificar el servicio' : 'Ver la cita', URL_APP)
          + nota(d.estado === 'terminada' ? 'Tienes 72 horas para reportar un problema desde la cita. Adjuntamos el resumen en PDF desde la app (botón "Resumen PDF").' : 'Si algo cambia, avisa por el chat. Cancelar exige un motivo y queda registrado.') }; },
    ticket: d => ({ asunto: `Ticket #${d.numero}: ${d.asunto}`, previa: d.estado === 'resuelto' ? 'Tu caso quedó resuelto' : 'Hay una respuesta del equipo',
      titulo: d.estado === 'resuelto' ? 'Resolvimos tu caso' : d.nuevo ? 'Recibimos tu ticket' : 'Te respondimos',
      cuerpo: p(`Hola ${esc(d.nombre)}, ${d.nuevo ? 'recibimos tu ticket y lo atenderemos en menos de 24 horas hábiles.' : 'el equipo de SaveDay respondió tu ticket:'}`)
        + (d.mensaje ? `<blockquote style="margin:0 0 12px;padding:12px 16px;background:${FON};border-left:4px solid ${AMA};font:14px/1.5 Arial,sans-serif;color:${NEG}">${esc(d.mensaje)}</blockquote>` : '')
        + filas([['Ticket', '#' + esc(d.numero)], ['Asunto', esc(d.asunto)], ['Estado', esc(d.estadoTxt || d.estado)]]) + boton('Ver mi ticket', URL_APP) }),
    libro: d => ({ asunto: `${d.respuesta ? 'Respuesta a tu' : 'Registramos tu'} ${d.tipo === 'Queja' ? 'queja' : 'reclamo'} ${d.numero}`, previa: d.respuesta ? 'El equipo de SaveDay respondió' : 'Copia de tu hoja del Libro de Reclamaciones',
      titulo: d.respuesta ? 'Respondimos tu ' + (d.tipo === 'Queja' ? 'queja' : 'reclamo') : 'Hoja de reclamación registrada',
      cuerpo: p(`Hola ${esc(d.nombre)}, ${d.respuesta ? 'esta es nuestra respuesta a tu hoja del Libro de Reclamaciones:' : 'registramos tu hoja en nuestro Libro de Reclamaciones virtual. Esta es tu copia.'}`)
        + (d.respuesta ? `<blockquote style="margin:0 0 12px;padding:12px 16px;background:${FON};border-left:4px solid ${AMA};font:14px/1.5 Arial,sans-serif;color:${NEG}">${esc(d.respuesta)}</blockquote>` : '')
        + filas([['Hoja N.º', esc(d.numero)], ['Fecha', new Date(d.ts).toLocaleDateString('es-PE')], ['Tipo', esc(d.tipo)], ['Bien contratado', esc(d.bien || 'Servicio')], ['Monto reclamado', d.monto ? 'S/ ' + esc(d.monto) : '—'], ['Detalle', esc(d.detalle)], ['Pedido', esc(d.pedido)], ['Responderemos hasta', new Date(d.vence).toLocaleDateString('es-PE')], ['Proveedor', esc((d.empresa || {}).razon || 'SaveDay') + ' · RUC ' + esc((d.empresa || {}).ruc || '')]])
        + nota('Plazo de respuesta: máximo 15 días hábiles. Presentar un reclamo no impide acudir a otras vías ni denunciar ante Indecopi.') }),
    reclamo: d => ({ asunto: `Tu reclamo sobre ${d.servicio} fue resuelto`, previa: d.favor === 'cliente' ? 'Se resolvió a tu favor' : 'Revisa la resolución',
      titulo: 'Reclamo resuelto', cuerpo: p(`Hola ${esc(d.nombre)}, el equipo revisó el reclamo de la cita ${esc(d.codigo)}.`) + filas([['Resultado', d.favor === 'cliente' ? 'A favor del cliente' : 'A favor de quien atendió'], ['Nota del equipo', esc(d.nota || '')]]) + boton('Ver la cita', URL_APP) })
,
    nuevo_equipo: d => ({ asunto: `${d.codigo} es tu código para ingresar desde un equipo nuevo`, previa: 'Alguien intenta ingresar a tu cuenta desde un equipo nuevo',
      titulo: 'Ingreso desde un equipo nuevo', cuerpo: p(`Hola ${esc(d.nombre)}, alguien ingresó tu contraseña desde un equipo que no reconocemos (${esc(d.cuando || '')}). Si fuiste tú, escribe este código:`) + codigo(d.codigo)
        + nota('Si no fuiste tú, no compartas el código y cambia tu contraseña desde "¿Olvidaste tu contraseña?". El código vence en 10 minutos.') }),
    nuevo_ingreso: d => ({ asunto: 'Nuevo ingreso a tu cuenta de SaveDay', previa: 'Si no fuiste tú, cambia tu contraseña', titulo: 'Ingresaron desde un equipo nuevo',
      cuerpo: p(`Hola ${esc(d.nombre)}, alguien ingresó a tu cuenta desde un equipo nuevo el ${esc(d.cuando || '')}.`) + nota('Si fuiste tú, no hagas nada. Si no, cambia tu contraseña y usa "Cerrar en todos los equipos" en Perfil → Seguridad.') }),
    clave_cambiada: d => ({ asunto: 'Tu contraseña de SaveDay cambió', previa: 'Si no fuiste tú, escríbenos', titulo: 'Tu contraseña cambió',
      cuerpo: p(`Hola ${esc(d.nombre)}, la contraseña de tu cuenta se cambió el ${esc(d.cuando || '')}.`) + nota('Si no fuiste tú, recupera tu cuenta de inmediato y abre un ticket de seguridad desde la app.') }),
    cuenta_eliminada: d => ({ asunto: 'Eliminamos tu cuenta de SaveDay', previa: 'Tus datos personales fueron borrados', titulo: 'Tu cuenta fue eliminada',
      cuerpo: p(`Hola ${esc(d.nombre)}, eliminamos tu cuenta como pediste. Tus datos personales se borraron; guardamos solo lo que la ley exige (citas y pagos) de forma anónima.`) + nota('Si no pediste esto, escríbenos respondiendo desde la app de inmediato.') }),
    empresa: d => ({ asunto: d.ok ? `${d.razon} ya es una empresa verificada` : `Revisa los datos de ${d.razon}`, previa: d.ok ? 'Ya apareces con el sello Empresa verificada' : 'Necesitamos un dato más',
      titulo: d.ok ? '¡Empresa verificada!' : 'Necesitamos revisar tu empresa', cuerpo: p(d.ok ? `${esc(d.razon)} (RUC ${esc(d.ruc)}) ya aparece con el sello Empresa verificada.` : `No pudimos verificar ${esc(d.razon)} (RUC ${esc(d.ruc)}).`)
        + (d.nota ? filas([['Nota del equipo', esc(d.nota)]]) : '') + boton(d.ok ? 'Ver mi perfil' : 'Corregir mis datos', URL_APP) }),
    recordatorio_cotizaciones: d => ({ asunto: `Tienes ${d.cotizaciones} ${d.cotizaciones == 1 ? 'cotización' : 'cotizaciones'} esperando por ${d.servicio}`, previa: `Elige antes de ${d.horas} h`,
      titulo: 'Tus cotizaciones te esperan', cuerpo: p(`Hola ${esc(d.nombre)}, recibiste ${esc(d.cotizaciones)} ${d.cotizaciones == 1 ? 'cotización' : 'cotizaciones'} para <b>${esc(d.servicio)}</b> y aún no eliges.`)
        + p(`La solicitud vence en ${esc(d.horas)} horas. Puedes comparar, negociar el precio o cerrarla si ya no la necesitas.`) + boton('Comparar cotizaciones', URL_APP) }),
    nuevas_solicitudes: d => ({ asunto: `${d.total} ${d.total == 1 ? 'cliente espera' : 'clientes esperan'} tu cotización`, previa: 'Las primeras 5 cotizaciones son las que el cliente compara',
      titulo: 'Hay solicitudes que puedes cotizar', cuerpo: p(`Hola ${esc(d.nombre)}, hay ${esc(d.total)} ${d.total == 1 ? 'solicitud' : 'solicitudes'} de tu rubro en tus zonas:`)
        + filas((d.lista || []).map(x => [x.servicio + ' · ' + x.distrito, esc((x.cuando || '') + (x.presupuesto ? ' · ' + x.presupuesto : ''))])) + boton('Cotizar ahora', URL_APP) + nota('Cambia qué avisos recibes en Perfil → Seguridad y cuenta → Avisos por correo.') }),
    recordatorio_cita: d => ({ asunto: `Mañana: ${d.servicio} a las ${d.franja}`, previa: `${d.fecha} · ${d.distrito || ''}`, titulo: 'Tu cita es mañana',
      cuerpo: p(`Hola ${esc(d.nombre)}, te recordamos tu cita con ${esc(d.otro)}.`) + filas([['N.º de cita', esc(d.codigo)], ['Fecha', esc(d.fecha)], ['Hora', esc(d.franja)], ['Distrito', esc(d.distrito || '')], ['Monto', soles(d.monto)]]) + boton('Ver la cita', URL_APP) + nota('Si no puedes ir, cancela con tiempo desde la app.') }),
    cita_por_confirmar: d => ({ asunto: `Tienes una cita por confirmar · ${d.fecha}`, previa: `${d.otro} espera tu respuesta`, titulo: 'Confirma tu cita',
      cuerpo: p(`Hola ${esc(d.nombre)}, ${esc(d.otro)} agendó contigo y aún no confirmas.`) + filas([['Fecha', esc(d.fecha)], ['Hora', esc(d.franja)], ['Monto', soles(d.monto)]]) + boton('Confirmar o rechazar', URL_APP) }),
    solicitud_vencida: d => ({ asunto: `Tu solicitud de ${d.servicio} venció`, previa: 'Puedes volver a publicarla', titulo: 'Tu solicitud venció',
      cuerpo: p(`Hola ${esc(d.nombre)}, pasaron 3 días y no elegiste ninguna de las ${esc(d.cotizaciones)} cotizaciones, así que cerramos la solicitud.`) + boton('Publicar de nuevo', URL_APP) })
  };

  function render(tipo, datos) { const f = T[tipo]; if (!f) throw new Error('Plantilla desconocida: ' + tipo); const r = f(datos || {}); return { asunto: r.asunto, html: marco(r) }; }

  // Resumen membretado (se abre para imprimir o guardar como PDF)
  function documento({ titulo, numero, filas: F, nota: N, partes }) {
    const hoy = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)} ${esc(numero)}</title>
<style>@page{size:A4;margin:18mm}*{box-sizing:border-box}body{font:13px/1.5 Arial,sans-serif;color:${NEG};margin:0}
.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid ${AMA};padding-bottom:14px}
.hd small{color:${GRI};display:block;text-align:right}h1{font:800 22px 'League Spartan',Arial,sans-serif;margin:24px 0 4px}
.sub{color:${GRI};margin:0 0 18px}table{width:100%;border-collapse:collapse}td{padding:9px 12px;border-bottom:1px solid ${LIN};vertical-align:top}
td:first-child{color:${GRI};width:38%}td:last-child{font-weight:600}.partes{display:flex;gap:14px;margin:18px 0}.partes div{flex:1;background:${FON};border-radius:10px;padding:12px}
.partes b{display:block;font-size:11px;color:${GRI};text-transform:uppercase;letter-spacing:.06em}.pie{margin-top:28px;padding-top:12px;border-top:1px solid ${LIN};color:${GRI};font-size:11px}
.sello{display:inline-block;border:2px solid ${NEG};border-radius:8px;padding:4px 10px;font-weight:700;margin-top:14px}</style></head><body>
<div class="hd">${marca(34)}<small>SaveDay · Lima, Perú<br>itzelysium.github.io/saveday<br>Emitido el ${esc(hoy)}</small></div>
<h1>${esc(titulo)}</h1><p class="sub">N.º ${esc(numero)}</p>
${partes ? `<div class="partes">${partes.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('')}</div>` : ''}
<table>${F.filter(x => x && x[1] != null && x[1] !== '').map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
${N ? `<p class="sello">${esc(N)}</p>` : ''}
<div class="pie">Documento informativo generado por SaveDay. No es un comprobante de pago electrónico (SUNAT). Los datos de contacto se comparten solo dentro de la app. Reclamos: Libro de Reclamaciones en la app.</div>
</body></html>`;
  }
  window.Correo = { render, documento, soles };
})();
