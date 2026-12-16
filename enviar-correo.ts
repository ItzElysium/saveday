// Supabase Edge Function: envía los correos de la cola correos_salida con Resend.
// Despliegue:  mkdir -p supabase/functions/enviar-correo && cp enviar-correo.ts supabase/functions/enviar-correo/index.ts
//              cp correos.js supabase/functions/enviar-correo/correos.js
//              supabase functions deploy enviar-correo --no-verify-jwt
// Secretos:    supabase secrets set RESEND_API_KEY=re_... CORREO_REMITENTE="SaveDay <hola@tudominio.pe>" WEBHOOK_SECRET=...
// Disparo:     Database Webhook en correos_salida (INSERT) → esta función, con el header x-webhook-secret,
//              y además un cron cada 5 min (pg_cron + pg_net) que reintenta los pendientes.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
(globalThis as any).window = globalThis;
await import("./correos.js");                              // define window.Correo (mismas plantillas que la app)
const Correo = (globalThis as any).Correo;

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const KEY = Deno.env.get("RESEND_API_KEY")!, DE = Deno.env.get("CORREO_REMITENTE") || "SaveDay <no-responder@saveday.pe>";

async function enviar(fila: any) {
  const { asunto, html } = Correo.render(fila.tipo, fila.datos || {});
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: DE, to: [fila.para], subject: asunto, html, headers: { "X-Entity-Ref-ID": `saveday-${fila.id}` } }),
  });
  const ok = r.ok; const det = ok ? null : (await r.text()).slice(0, 300);
  await sb.from("correos_salida").update(ok ? { estado: "enviado", asunto, html, enviado_at: new Date().toISOString(), intentos: fila.intentos + 1 }
    : { estado: fila.intentos + 1 >= 5 ? "error" : "pendiente", error: det, intentos: fila.intentos + 1 }).eq("id", fila.id);
  return ok;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) return new Response("No autorizado", { status: 401 });
  // Webhook de un INSERT: { type, record }. Cron: cuerpo vacío → procesa hasta 50 pendientes
  const body = await req.json().catch(() => ({}));
  let filas: any[] = [];
  if (body && body.record && body.record.estado === "pendiente") filas = [body.record];
  else { const { data } = await sb.from("correos_salida").select("*").eq("estado", "pendiente").lt("intentos", 5).order("created_at").limit(50); filas = data || []; }
  let enviados = 0; for (const f of filas) { try { if (await enviar(f)) enviados++; } catch (_) { /* queda pendiente para el próximo intento */ } }
  return Response.json({ procesados: filas.length, enviados });
});
