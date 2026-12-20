<p align="center"><img src="marca/logo-saveday.png" alt="SaveDay" height="64"></p>

# SaveDay

**Servicios a domicilio en Perú con personas verificadas.** El cliente pide cotizaciones, compara, negocia el precio y agenda; SaveDay cobra 7% al proveedor solo cuando el trabajo termina.

- **Demo:** https://itzelysium.github.io/saveday/ (modo demo: los datos se guardan en tu navegador y los correos se ven en Perfil → Mis correos)
- **Android:** [Releases](https://github.com/ItzElysium/saveday/releases/tag/apk)
- **Versión:** 44 · diciembre de 2026 (búsqueda urgente y direcciones guardadas)

## Qué hace

| Módulo | Funciones |
|---|---|
| Cuenta y seguridad | Registro con DNI único (cifrado), código de 6 dígitos por correo, recuperar contraseña, código al entrar desde un equipo nuevo, bloqueo por intentos, CAPTCHA opcional, descargar datos y eliminar cuenta (Ley 29733) |
| Empresas | Registro con RUC (dígito verificador), ficha RUC y vigencia de poder, revisión del equipo y sello "Empresa verificada" |
| Buscar y pedir | 14 categorías, búsqueda con sinónimos, mapa, hora exacta, ubicación exacta privada, presupuesto, fotos y audio |
| Cotizar y negociar | Hasta 5 cotizaciones, orden recomendado (puede a esa hora, en línea, precio), contraoferta y nuevo precio |
| Citas | Calendario por franjas, seguimiento tipo delivery, historial, resumen PDF, política de cancelación con plazo |
| Dinero | Saldo prepagado, comisión retenida al confirmar, cobrada al terminar, devuelta o penalidad al cancelar |
| Confianza | Verificación de identidad (DNI, selfie, Certificado Único Laboral), chat que oculta teléfonos, reseñas con respuesta, reclamos con 12 tipos y prioridad |
| Registro y recompensas | Página de ventajas para quien contrata y para quien trabaja; recompensas en saldo por completar el perfil (correo, DNI y selfie, CUL, presentación, anuncio completo, referidos), una vez por DNI |
| Libro de Reclamaciones | Hoja virtual sin necesidad de cuenta, número correlativo, copia por correo, plazo de 15 días hábiles y respuesta desde el panel |
| Seguimiento seguro | Ubicación en vivo solo si quien atiende la comparte y solo mientras va en camino; bitácora de salida, trayecto (1 punto por minuto) y llegada, borrada a los 90 días salvo reclamo |
| Anuncios | Portada propia: 5 estilos (rubro, sobria, carbón, degradado, líneas) o foto propia, con frase corta; trabajos realizados visibles |
| Equipo SaveDay | Panel de control: resumen, rendimiento por día/semana/mes/año, reclamos, empresas, tickets, usuarios, alertas antifraude, pagos e identidades, correos |

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html`, `styles.css`, `app.js` | Interfaz (aplicación web de una página) |
| `config.js` | Claves públicas y parámetros (comisión, recargas, metas, horarios) |
| `api-demo.js` | Modo demo: misma interfaz que la real, con datos en el navegador |
| `api-supabase.js` | Conexión real a Supabase (se activa al poner las claves en `config.js`) |
| `correos.js` | Plantillas de correo y del resumen PDF (las usan la app y la función de correo) |
| `schema.sql` | Base de datos completa: tablas, seguridad por fila (RLS), funciones y triggers |
| `enviar-correo.ts`, `confirmar-pago.ts`, `aviso-pago.ts`, `cobrar-yape.ts` | Funciones del servidor (Supabase Edge Functions) |
| `correos-auth/` | Plantillas para los correos de Supabase Auth |
| `verificador.py`, `verificador_cul.py` | Verificador de identidad y del CUL (Docker) |
| `android-*.java`, `android-build.sh`, `android.yml` | App de Android y su compilación |
| `saveday-demo.html` | Todo en un solo archivo (`python3 build-demo.py`) |

## Poner en producción

1. Crea un proyecto en [Supabase](https://supabase.com) (plan Pro) y ejecuta `schema.sql` en el SQL Editor.
2. Authentication: activa "Confirm email", pega las plantillas de `correos-auth/`, configura SMTP con [Resend](https://resend.com) y un dominio propio (SPF, DKIM, DMARC), activa CAPTCHA (Cloudflare Turnstile) y la protección de contraseñas filtradas.
3. Copia `Project URL` y `anon key` en `config.js` (y la site key de Turnstile si la usas). **Nunca** pongas la `service_role key` en el navegador.
4. Despliega las funciones (`supabase functions deploy enviar-correo --no-verify-jwt`, etc.) con sus secretos.
5. Programa con pg_cron: `recordatorios()` y `cerrar_citas_vencidas()` cada hora; crea el Database Webhook de `correos_salida` hacia `enviar-correo`.
6. Regístrate y hazte administrador:
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'TU_CORREO');
   ```

## Pruebas

- Prueba de punta a punta (Playwright): 101 casos en la versión 41; en la 42, 18 de 18 casos de la búsqueda urgente. Ejecuta `schema.sql` de nuevo en Supabase para crear `urgencia_estado` y `needs.radio_km`.
- Reglas de la base de datos probadas en PostgreSQL 16.

## Pendiente

Producción en Supabase, RUC y pasarela de pago, términos y privacidad revisados por la abogada, Libro de Reclamaciones, notificaciones push, pago dentro de la app con dinero retenido hasta terminar.

© 2026 SaveDay · Lima, Perú
