// Configuración de SaveDay.
// Deja SUPABASE_URL vacío para usar el MODO DEMO (datos de ejemplo en el navegador).
window.SAVEDAY_CONFIG = {
  SUPABASE_URL: 'https://qqxttwwqogwhnfuehvfk.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_huMOz1zmKzAXvILhk9fPgw_7EYJmSco',   // clave pública: la protegen las reglas RLS

  // Mapa: déjalo vacío para usar OpenStreetMap (gratis, sin clave).
  // Para producción crea una clave gratis en https://cloud.maptiler.com (Account → API keys),
  // restríngela a itzelysium.github.io en "Allowed HTTP origins" y pégala aquí.
  MAPTILER_KEY: '',

  // Ingresar con Google: pega aquí el "ID de cliente" de OAuth (tipo Aplicación web) de Google Cloud.
  // Orígenes autorizados: https://itzelysium.github.io  (y el dominio de SaveDay cuando lo tengan).
  // Con Supabase, activa también Google en Authentication › Providers con el mismo ID de cliente.
  TURNSTILE_SITE_KEY: '',   // Cloudflare Turnstile (gratis): frena registros automáticos. Vacío = sin captcha
  GOOGLE_ACTIVO: false,     // pasa a true cuando Google esté activo en Supabase › Authentication › Providers
  GOOGLE_CLIENT_ID: '833925362362-uhapup6a7memu82spaur44tukr4gqb5m.apps.googleusercontent.com',

  // Planes para clientes: cantidad de contactos que pueden ver (deben coincidir con la tabla "plans")
  PLANES: [
    { id: 'uno',    nombre: '1 contacto', contactos: 1,  precio: 2,     periodo: null, nota: 'Pago único' },
    { id: 'basico', nombre: 'Básico',     contactos: 5,  precio: 7.90, periodo: 'mes', nota: 'Para probar' },
    { id: 'plus',   nombre: 'Plus',       contactos: 15, precio: 14.90, periodo: 'mes', nota: 'El más elegido', top: true, extras: ['Filtro "En línea ahora"', 'Ve primero a los nuevos'] },
    { id: 'pro',    nombre: 'Pro',        contactos: 40, precio: 29.90, periodo: 'mes', nota: 'Para eventos y empresas', extras: ['Filtro "En línea ahora"', 'Ve primero a los nuevos', 'Soporte prioritario'] }
  ],
  // Para quien ofrece servicios
  IMPULSOS: [
    { id: 'boost',     nombre: 'Boost 24 h',       precio: 4.90, desc: 'Sales primero en tu categoría por 24 horas.' },
    { id: 'destacado', nombre: 'Destacado 7 días', precio: 7.90, desc: 'Etiqueta "Destacado" y lugar fijo en la portada.' }
  ],
  CONTACTOS_BIENVENIDA: 1,

  // v11 · Comisión por trabajo: la paga quien ofrece el servicio, con su saldo
  COMISION: 0.07,                 // 7% del monto pactado: se retiene al confirmar la cita y se cobra al terminarla
  SALDO_BIENVENIDA: 10,           // S/ de regalo al publicar el primer anuncio
  CIERRE_AUTO_HORAS: 48,          // si nadie cierra la cita, se da por terminada 2 días después
  RECARGAS: [
    { id: 'r20',  nombre: 'Recarga S/ 20',  saldo: 20,  precio: 20 },
    { id: 'r50',  nombre: 'Recarga S/ 50',  saldo: 52,  precio: 50,  nota: '+ S/ 2 de regalo', top: true },
    { id: 'r100', nombre: 'Recarga S/ 100', saldo: 106, precio: 100, nota: '+ S/ 6 de regalo' }
  ],
  // Bonos de saldo por trabajos terminados (metas)
  METAS: [ { n: 5, bono: 5 }, { n: 10, bono: 10 }, { n: 20, bono: 20 }, { n: 50, bono: 40 }, { n: 100, bono: 80 } ],
  // Franjas horarias para pedir y reservar
  HORAS: ['7 – 9 am', '9 – 11 am', '11 am – 1 pm', '1 – 3 pm', '3 – 5 pm', '5 – 7 pm', '7 – 9 pm'],

  // Cuenta que recibe Yape/Plin (mientras no haya pasarela)
  YAPE_NUMERO: '947 094 966',
  YAPE_TITULAR: 'Carmen Verastegui',

  // Cómo se paga: 'demo' simula; 'real' usa la pasarela (Yape con código) y los avisos de la app SaveDay Cobros (QR).
  // Métodos que se muestran al pagar, en orden
  PAGOS: {
    METODOS: ['manual'],   // Yape o Plin con código de operación, lo confirma un admin. 'yape_codigo' necesita Culqi y 'qr' la app SaveDay Cobros
    QR_MINUTOS: 20                   // tiempo para pagar el monto exacto por QR
  },

  // Verificación automática de identidad
  BIOMETRIA: {
    HUMAN_URL: 'https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.5/dist/human.js',
    HUMAN_MODELS: 'https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.5/models/',
    TESSERACT_URL: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
    PARECIDO_MIN: 0.55,      // parecido selfie–DNI para aprobar solo (ajustar con el piloto)
    PARECIDO_RECHAZO: 0.30,  // por debajo, se rechaza (una persona puede revisarlo)
    ANTISPOOF_MIN: 0.5,      // "es una persona real y no una foto"
    VIVO_MIN: 0.5,           // prueba de vida
    TIEMPO_MAX_MS: 45000,
    // Servidor con DeepFace que toma la decisión final (verificador.py). Vacío = la decide una persona.
    VERIFICADOR_URL: ''
  },

  CUL_VIGENCIA_DIAS: 90,
  PUNTAJE_ROSTRO_MIN: 0.85,

  // Paleta de colores: 'saveday' (B, mostaza + carbón), 'contraste' (A), 'educativa' (C), 'social' (D)
  // v17: recompensas por completar el perfil (S/ de saldo, una vez por DNI)
  RECOMPENSAS: [
    { id: 'identidad',    monto: 5,  para: 'proveedor', txt: 'DNI y selfie validados',                     det: 'Foto del DNI y selfie con prueba de vida aprobadas.' },
    { id: 'cul',          monto: 5,  para: 'proveedor', txt: 'Certificado Único Laboral validado',         det: 'Con antecedentes limpios y menos de 90 días.' },
    { id: 'presentacion', monto: 3,  para: 'proveedor', txt: 'Video o 3 fotos de presentación',           det: 'Muéstrate tú y tu trabajo. El equipo lo revisa.' },
    { id: 'perfil',       monto: 2,  para: 'proveedor', txt: 'Anuncio completo',                           det: 'Descripción de 60+ letras, zonas y horario.' },
    { id: 'ref3',         monto: 5,  para: 'todos',     txt: '3 invitados con su primer trabajo',          det: 'Además de los S/ 5 por cada invitado.' },
    { id: 'ref10',        monto: 15, para: 'todos',     txt: '10 invitados con su primer trabajo',         det: 'Además de los S/ 5 por cada invitado.' }
  ],
  // v17: datos del proveedor para el Libro de Reclamaciones (completar al tener RUC)
  EMPRESA: { razon: 'SaveDay (razón social en trámite)', ruc: 'En trámite', direccion: 'Lima, Perú', correo: 'reclamos@saveday.pe' },
  PALETA: 'saveday',
  MARCA: 'SaveDay',
  // Formación de quien ofrece el servicio: el color de sus estrellas lo identifica de un vistazo.
  FORMACION: {
    independiente: { nombre: 'Independiente', color: 'amarillo', desc: 'Trabaja por su cuenta, sin estudios relacionados' },
    tecnico:       { nombre: 'Técnico',       color: 'verde',    desc: 'Título o certificado de instituto, SENATI, SENCICO o CETPRO' },
    profesional:   { nombre: 'Profesional',   color: 'morado',   desc: 'Bachiller o titulado universitario (grado en SUNEDU)' },
    estudiante:    { nombre: 'Estudiante',    color: 'azul',     desc: 'Estudia actualmente' }
  },

  // Niveles de prestigio (se recalculan cada mes)
  NIVELES: [
    { id: 'nuevo',     nombre: 'Nuevo',            req: 'Identidad, rostro y CUL verificados' },
    { id: 'confiable', nombre: 'SaveDay Confiable',  n: 3,  nota: 4.5, req: '3 reseñas y nota 4.5 o más' },
    { id: 'destacado', nombre: 'SaveDay Destacado',  n: 15, nota: 4.7, rapido: 0.8, req: '15 reseñas, nota 4.7+, 80% dicen que respondes rápido y 0 reportes' },
    { id: 'oro',       nombre: 'SaveDay Oro',        n: 40, nota: 4.85, rapido: 0.8, req: '40 reseñas, nota 4.85+, 0 reportes, CUL vigente y revisión del equipo' }
  ],
  // Reputación del cliente: se muestra a quien ofrece el servicio
  CLIENTE_NOTA_MIN: 3.5,
  // Búsqueda urgente (v29): solo estos tipos, en distritos piloto y con personas verificadas en línea
  URGENTE: {
    TIPOS: [
      { id: 'agua',    t: 'Fuga de agua',    cat: 'construccion', sub: 'Gasfitería',   ic: 'drop', claves: 'agua|fuga|cano|tubo|tuberi|tuveri|tubari|filtr|humed|gotera|lavader|ducha|terma|gote|inund|grifo|llave de paso|water|inodoro|tanque' },
      { id: 'desague', t: 'Desagüe atorado', cat: 'construccion', sub: 'Gasfitería',   ic: 'tool', claves: 'desag|atora|atasc|olor|rebalsa|bano|lavatorio' },
      { id: 'luz',     t: 'Sin luz o corto', cat: 'construccion', sub: 'Electricista', ic: 'bolt', claves: 'luz|corto|electr|enchuf|tablero|cable|chispa|apagon|foco|breaker|salta la llave|termomagnet|quema' },
      { id: 'llave',   t: 'Me quedé afuera', cat: 'cerrajeria',   sub: 'Apertura de cerraduras con autorización', ic: 'key', claves: 'afuera|encerr|chapa|cerradur|candado|puerta|perdi la llave|llaves adentro|no abre' }
    ],
    DISTRITOS: [],   // vacío = todos los distritos (Lima, Callao y regiones); pon una lista para limitarlo a distritos piloto
    RADIO_KM: 8, RADIO_MAX_KM: 15,   // a quién avisamos primero, y hasta dónde ampliamos
    RECARGO: 0.20,                   // recargo sugerido por urgencia
    REBAJA_MAX: 0.15,                // cuánto puede bajar el cliente al proponer otro precio en una urgencia
    ESPERA_MIN: 5,                   // si nadie responde en este tiempo, ofrecemos ampliar o convertir
    SEG_RESPUESTA: 60,               // segundos que tiene el técnico para responder la alerta
    VIGENCIA_MIN: 20                 // después de esto la urgencia ya no suena como alerta
  }
};
