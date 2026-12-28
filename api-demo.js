// API en MODO DEMO: misma interfaz que api-supabase.js; todo vive en el navegador.
(function () {
  const C = window.SAVEDAY_CONFIG;
  const KEY = 'saveday.demo.v10';
  const wait = (ms = 200) => new Promise(r => setTimeout(r, ms));
  const uid = () => 'u' + Math.random().toString(36).slice(2, 10);
  const today = () => new Date().toISOString().slice(0, 10);
  const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

  // [id, cat, sub, nombre, g, edad, título, descripción, precio, unidad, distrito, n reseñas, nota, whatsapp, extras, límites, días, horario, minutos de respuesta, colegiatura]
  const SEED = [
    ['p4','salud','Atención y cuidados básicos de enfermería','Rosa Huamán','f',45,'Cuidados básicos para adultos mayores en casa','Técnica en enfermería titulada. Control de presión, apoyo en la toma de medicamentos con receta y acompañamiento a citas médicas. Te mando un reporte al terminar.',28,'hora','San Borja',88,4.9,'912 450 763',[['Reporte con fotos',0],['Toma de presión',10]],'No administro medicamentos sin receta.',[1,2,3,4,5],'8 am – 6 pm',8],
    ['p7','educacion','Pre-U','Lucía Mendoza','f',24,'Preparación para San Marcos y UNI: matemática y razonamiento','Ingresé a la UNI en primer puesto de mi especialidad. Clases con simulacros semanales y banco de preguntas de exámenes pasados.',40,'hora','Los Olivos',120,4.9,'965 772 018',[['Simulacro corregido',15]],'',[1,2,3,4,5,6],'3 pm – 9 pm',10],
    ['p8','educacion','Inglés','Mark Benavides','m',38,'Inglés conversacional y preparación para el TOEFL','Bilingüe, 10 años enseñando en institutos. Clases online o en tu casa.',50,'hora','Online',76,4.8,'981 400 227',[['Material TOEFL',25]],'',[1,3,5],'7 am – 1 pm',20],
    ['p9','educacion','Quechua','Yanet Condori','f',33,'Quechua sureño para principiantes','Docente de EIB del Cusco. Aprende saludos, conversación básica y cultura andina.',30,'hora','Cusco · Wanchaq',31,5.0,'974 551 302',[],'',[2,4,6],'4 pm – 8 pm',35],
    ['p10','educacion','Reforzamiento escolar','Carlos Paredes','m',29,'Refuerzo escolar de matemática, física y química','Secundaria y primeros ciclos de universidad. Te ayudo con tareas y exámenes bimestrales.',35,'hora','Arequipa · Cercado',54,4.7,'959 113 884',[],'',[1,2,3,4,5],'4 pm – 9 pm',18],
    ['p11','salud','Psicología','Ps. Mariana Vega','f',36,'Terapia para ansiedad, duelo y estrés laboral','Psicóloga clínica con enfoque cognitivo-conductual. Sesiones de 50 minutos, online o presencial. Emito boleta.',120,'sesión','San Isidro',67,4.9,'990 245 671',[['Informe psicológico',80]],'No atiendo emergencias: llama a la Línea 113.',[1,2,3,4],'9 am – 7 pm',60,'C.Ps.P. 34521'],
    ['p12','salud','Psicología','Ps. Renzo Alarcón','m',41,'Terapia de pareja y familia','Especialista en terapia sistémica. Primera consulta de orientación a precio reducido.',140,'sesión','Online',39,4.8,'977 310 509',[],'',[2,4,6],'10 am – 8 pm',90,'C.Ps.P. 18877'],
    ['p13','salud','Nutrición','Lic. Fiorella Ríos','f',30,'Plan de alimentación con comida peruana de casa','Nutricionista colegiada. Planes que incluyen lo que comes de verdad: arroz, menestras y tu lomo saltado del domingo.',90,'sesión','Pueblo Libre',45,4.8,'948 632 170',[['Lista de compras semanal',15]],'',[1,3,5],'8 am – 2 pm',30,'C.N.P. 7731'],
    ['p14','construccion','Electricista','Javier Ccahuana','m',44,'Instalaciones, tableros, cortocircuitos y pozo a tierra','Técnico con 18 años de experiencia. Atiendo emergencias el mismo día en Lima Este y Centro. Garantía de 30 días.',70,'visita','San Miguel',132,4.9,'936 507 811',[['Emergencia nocturna',50]],'',[1,2,3,4,5,6],'7 am – 10 pm',6],
    ['p15','construccion','Gasfitería','Pedro Inga','m',50,'Gasfitería: fugas, terma, caños y desatoros','Arreglo fugas, instalo termas y destapo desagües. Presupuesto sin costo al llegar.',60,'visita','Chorrillos',97,4.6,'921 774 039',[],'',[1,2,3,4,5,6],'8 am – 6 pm',22],
    ['p16','construccion','Técnico de PC','Kevin Lozano','m',26,'Formateo, limpieza y armado de PC y laptops','Voy a tu casa u oficina o lo hacemos remoto. Recupero archivos y armo PCs gamer.',50,'visita','Callao',58,4.7,'952 018 776',[['Recuperar archivos',40]],'',[1,2,3,4,5,6,0],'10 am – 10 pm',15],
    ['p17','hogar','Limpieza del hogar','Marleny Torres','f',38,'Limpieza profunda de departamentos y post-mudanza','Trabajo con mis propios productos. Por horas o por departamento completo.',25,'hora','La Molina',110,4.9,'968 224 590',[['Lavado de muebles',60]],'',[1,2,3,4,5],'7 am – 5 pm',14],
    ['p19','cocina','Cocina a domicilio','Gladys Mamani','f',47,'Menú semanal casero y cocina para eventos familiares','Cocinera con 20 años en casas de familia y un restaurante en Lince. Preparo el menú de la semana en tu casa (ají de gallina, seco, causa) y cocino para cumpleaños de hasta 40 personas.',30,'hora','Lince',84,4.9,'951 870 336',[['Compras del mercado',20],['Postres (picarones, mazamorra)',35]],'Los insumos los paga el cliente.',[1,2,3,4,5,6],'8 am – 4 pm',16],
    ['p20','hogar','Cuidado de niños','Milagros Rojas','f',34,'Cuido a tus hijos de 1 a 10 años: tareas, juegos y comidas','Educadora inicial con curso de primeros auxilios (Cruz Roja). Ayudo con las tareas y te mando reporte y fotos durante el turno. Tengo referencias de 3 familias.',22,'hora','Surquillo',57,5.0,'923 604 118',[['Turno noche',10],['Recojo del colegio',12]],'No me quedo sola con bebés menores de 1 año. No doy medicamentos sin indicación escrita de los padres.',[1,2,3,4,5,6],'7 am – 11 pm',12],
    ['p21','belleza','Manicure y pedicure','Karina Flores','f',26,'Manicure, pedicure y uñas acrílicas a domicilio','Estudio cosmetología. Llevo mis herramientas esterilizadas y una carta de colores para que elijas.',35,'servicio','Los Olivos',73,4.9,'951 220 418',[['Uñas acrílicas',30],['Diseño por uña',2]],'',[1,2,3,4,5,6],'9 am – 8 pm',14],
    ['p22','belleza','Corte de cabello','Jhon Paucar','m',30,'Corte de cabello y barba a domicilio','Barbero con 8 años de experiencia. Cortes clásicos, degradados y arreglo de barba.',25,'servicio','San Juan de Lurigancho',96,4.8,'934 118 207',[['Arreglo de barba',10]],'',[2,3,4,5,6,0],'10 am – 9 pm',20],
    ['p23','construccion','Pintores','Alberto Ramos','m',47,'Pintado de interiores, fachadas y rejas','Pintor con 20 años de oficio. Te paso presupuesto con metraje y materiales antes de empezar.',120,'día','Comas',58,4.7,'986 552 031',[['Empastado',60]],'Los materiales los paga el cliente.',[1,2,3,4,5,6],'7 am – 5 pm',35],
    ['p24','eventos','Mozos para eventos','Bryan Soto','m',22,'Mozo para cumpleaños, matrimonios y eventos de empresa','Estudio Administración. Tengo terno y experiencia en catering. Si necesitas más mozos, armo el equipo.',60,'evento','Surco',41,4.8,'927 640 155',[['Hora extra',15]],'',[4,5,6,0],'Según el evento',25],
    ['p25','mandados','Trámites documentarios','Patricia León','f',38,'Hago tus trámites en municipalidades, notarías y Sunarp','Secretaria ejecutiva. Saco citas, hago colas y te entrego los documentos escaneados el mismo día.',40,'trámite','Cercado de Lima',64,4.9,'941 307 662',[['Envío a domicilio',10]],'No firmo documentos en tu nombre.',[1,2,3,4,5],'8 am – 5 pm',12],
    ['p26','transporte','Ayudantes de mudanza','Ronald Cárdenas','m',33,'Cargo y armo tus muebles en la mudanza','Trabajo con un compañero. Embalamos, cargamos y armamos camas y roperos. Podemos conseguir camioneta.',150,'mudanza','Villa El Salvador',52,4.7,'963 228 940',[['Camioneta',120],['Embalaje',40]],'',[1,2,3,4,5,6,0],'7 am – 7 pm',30],
    ['p27','automotriz','Lavado de autos','Miguel Ángel Ccori','m',28,'Lavado y aspirado de autos en tu cochera','Llevo hidrolavadora y productos. Lavado exterior, aspirado y silicona de tablero.',40,'auto','San Borja',88,4.8,'958 731 226',[['Encerado',25],['Lavado de motor',30]],'',[2,3,4,5,6,0],'8 am – 6 pm',18],
    ['p28','manualidades','Trabajos escolares y maquetas','Daniela Pérez','f',20,'Maquetas y trabajos escolares con acabado prolijo','Estudio Arquitectura. Hago maquetas, láminas y regalos personalizados por encargo.',45,'trabajo','Pueblo Libre',37,4.9,'912 845 390',[['Entrega urgente',20]],'Los trabajos los hace el alumno conmigo; no hago exámenes.',[1,2,3,4,5,6],'3 pm – 10 pm',22],
    ['p29','costura','Arreglos de ropa','Juana Quispe','f',52,'Arreglos, basta, cierres y entallados','Costurera de corte y confección. Recojo y entrego en tu casa en 48 horas.',15,'prenda','Breña',121,4.9,'945 610 873',[['Recojo y entrega',8]],'',[1,2,3,4,5,6],'9 am – 7 pm',16],
    ['p30','cerrajeria','Cambio de chapas','Víctor Huanca','m',41,'Cambio de chapas y duplicado de llaves','Cerrajero. Para abrir una puerta pido DNI y un recibo que pruebe que vives ahí.',60,'visita','Jesús María',77,4.8,'939 482 117',[['Chapa de seguridad',90]],'No abro puertas sin prueba de domicilio.',[1,2,3,4,5,6,0],'7 am – 11 pm',10],
    ['p31','reciclaje','Recojo de muebles en desuso','Hernán Torres','m',45,'Recojo muebles, colchones y electrodomésticos viejos','Tengo camión pequeño. Llevo lo que sirve a reciclaje y lo demás a botaderos autorizados.',80,'recojo','Ate',46,4.6,'971 503 286',[['Piso alto sin ascensor',30]],'',[1,2,3,4,5,6],'8 am – 6 pm',40],
    ['p32','hogar','Lavado de zapatillas','Leslie Mendoza','f',24,'Lavado profundo de zapatillas y blanqueado de suelas','Estudio Marketing y tengo un pequeño taller. Recojo y entrego en 72 horas.',25,'par','Miraflores',59,4.8,'917 264 805',[['Blanqueado de suela',10]],'',[1,2,3,4,5,6],'10 am – 8 pm',15],
    ['p33','salud','Enfermería a domicilio','Lic. Carmen Vílchez','f',39,'Inyectables, curaciones y control de signos vitales','Licenciada en enfermería colegiada. Atiendo con receta médica y dejo registro de cada visita.',50,'visita','San Miguel',69,4.9,'962 158 734',[['Curación compleja',30]],'Solo procedimientos con receta médica.',[1,2,3,4,5,6,0],'7 am – 9 pm',20,'CEP 00000 (demo)'],
    ['p34','cocina','Ayudante de repostería','Fiorella Huamán','f',23,'Tortas, bocaditos y postres para tus reuniones','Estudio Gastronomía. Preparo tortas y bocaditos por encargo o te ayudo en tu cocina.',30,'hora','La Victoria',33,4.8,'925 471 093',[['Torta de 20 porciones',90]],'',[2,3,4,5,6],'9 am – 7 pm',24],
    ['p18','educacion','Música','Gonzalo Pinto','m',35,'Guitarra y cajón peruano desde cero','Músico de criollo y afroperuano. Aprende valses, landós y festejos.',45,'hora','Barranco',27,5.0,'983 661 245',[['Cajón prestado',0]],'',[2,4,6],'5 pm – 9 pm',28]
  ];
  // Formación de cada proveedor demo: [tipo, detalle]
  const FORM = { p4:['egresado','Técnica en enfermería · Instituto Daniel A. Carrión'], p7:['estudiante','Ingeniería Civil · UNI'], p8:['egresado','Traducción · Ricardo Palma'],
    p9:['egresado','Educación intercultural bilingüe · UNSAAC'], p10:['estudiante','Física · UNSA'], p11:['egresado','Psicología · PUCP'], p12:['egresado','Psicología · USMP'],
    p13:['egresado','Nutrición · UNMSM'], p14:['independiente',''], p15:['independiente',''], p16:['estudiante','Computación · Cibertec'], p17:['independiente',''],
    p18:['independiente',''], p19:['independiente',''], p20:['egresado','Educación inicial · UNE'], p21:['estudiante','Cosmetología · Instituto Montalvo'],
    p22:['independiente',''], p23:['independiente',''], p24:['estudiante','Administración · USIL'], p25:['egresado','Secretariado ejecutivo · ISIL'],
    p26:['independiente',''], p27:['independiente',''], p28:['estudiante','Arquitectura · URP'], p29:['egresado','Corte y confección · CETPRO'],
    p30:['independiente',''], p31:['independiente',''], p32:['estudiante','Marketing · IPAD'], p33:['egresado','Enfermería · UNMSM'], p34:['estudiante','Gastronomía · Le Cordon Bleu Perú'] };
  const COMMENTS_DEF = ['Llegó puntual y dejó todo impecable.', 'Muy amable, me explicó todo antes de cobrar.', 'Trabajo prolijo y buen precio. Lo vuelvo a llamar.'];
  const COMMENTS = {
    educacion: ['Explica clarísimo, mi hijo subió sus notas.', 'Muy paciente y ordenada.', 'Las clases se pasan volando.'],
    salud: ['Muy profesional y cuidadosa.', 'Puntual y con todo su material.', 'Mi mamá quedó muy tranquila.'],
    belleza: ['Quedé feliz con el resultado.', 'Súper higiénica y puntual.', 'Volveré a pedirle cita.']
  };
  const NAMES = ['Sebastián R.', 'Ana P.', 'Karla M.', 'Luis F.', 'Rocío T.', 'Martín C.', 'Gabriela S.', 'Jorge V.'];

  // ==== v8: más personas de ejemplo (al menos 3 por actividad) ====
  // [subcategoría, título, descripción, precio, unidad, sesgo de género f/m/x]
  const ACT = {
    hogar: [['Limpieza del hogar','Limpieza de casa y departamentos por horas','Limpio cocina, baños, dormitorios y áreas comunes. Puedo llevar mis productos.',22,'hora','f'],
      ['Lavado de ropa','Lavado de ropa a mano y en lavadora','Lavo, tiendo y doblo. Cuido prendas delicadas y separo colores.',18,'hora','f'],
      ['Lavado de zapatillas','Lavado profundo de zapatillas','Limpieza de suelas, plantillas y blanqueado. Recojo y entrego.',15,'visita','x'],
      ['Lavado y planchado de prendas','Lavado y planchado de camisas y uniformes','Planchado con vapor; camisas, uniformes escolares y ropa de trabajo.',20,'hora','f'],
      ['Cuidado de niños','Niñera con experiencia y referencias','Cuido niños de 1 a 10 años: juegos, tareas y comidas. Curso de primeros auxilios.',20,'hora','f'],
      ['Jardinería','Jardinero: poda, césped y mantenimiento','Corto césped, podo árboles y arbustos, abono, riego y limpieza de jardín. Llevo mis herramientas.',40,'visita','m']],
    belleza: [['Corte de cabello','Corte de cabello a domicilio','Cortes para dama, caballero y niños. Llevo mis herramientas desinfectadas.',30,'visita','x'],
      ['Tintes y retoque de raíces','Tinte y retoque de raíces en casa','Coloración con productos de calidad. Prueba de alergia antes de aplicar.',60,'sesión','f'],
      ['Hidratación capilar','Tratamientos de hidratación y keratina','Hidratación profunda, botox capilar y keratina para cabello maltratado.',55,'sesión','f'],
      ['Peinados','Peinados para eventos y graduaciones','Ondas, recogidos y trenzas para matrimonios, quinceañeros y promociones.',70,'evento','f'],
      ['Manicure y pedicure','Manicure, pedicure y uñas acrílicas','Esmaltado tradicional y semipermanente, uñas acrílicas y de gel, diseños. Material esterilizado.',35,'sesión','f'],
      ['Pestañas','Extensiones y lifting de pestañas','Pelo a pelo, volumen ruso y lifting. Retoques cada 3 semanas.',80,'sesión','f'],
      ['Estilismo a domicilio','Maquillaje y estilismo a domicilio','Maquillaje social y para fotos, peinado incluido en el paquete de evento.',90,'evento','f']],
    cocina: [['Cocina a domicilio','Cocinera: menú de la semana en tu casa','Preparo el menú semanal casero: ají de gallina, seco, causa, menestras. Compras opcionales.',30,'hora','f'],
      ['Ayudante de cocina','Ayudante de cocina por horas','Pelo, corto, preparo insumos y ayudo en la limpieza de la cocina.',15,'hora','x'],
      ['Preparación de alimentos','Preparación de loncheras y comidas saludables','Loncheras escolares, comida para la semana y porciones congeladas.',25,'hora','f'],
      ['Apoyo en preparación de eventos','Apoyo en cocina para eventos familiares','Bocaditos, parrillas y platos de fondo para cumpleaños y reuniones.',120,'evento','x'],
      ['Ayudante de repostería','Tortas, bocaditos y postres por encargo','Tortas de cumpleaños, alfajores, pie de limón y mesas de dulces.',35,'hora','f']],
    construccion: [['Gasfitería','Gasfitero: fugas, caños, desagües y termas','Reparo fugas, cambio griferías e instalo termas. Diagnóstico al llegar.',55,'visita','m'],
      ['Reparaciones y mantenimiento del hogar','Maestro para arreglos en casa','Cuelgo repisas y cortinas, cambio enchufes, arreglo puertas y pequeños desperfectos.',50,'visita','m'],
      ['Construcción y obras','Maestro de obra para ampliaciones','Tarrajeo, cerámica, muros y techos. Presupuesto por metro cuadrado.',120,'visita','m'],
      ['Obreros y ayudantes de construcción','Ayudante de construcción por día','Mezcla, acarreo de material, limpieza de obra y demolición menor.',25,'hora','m'],
      ['Pintores','Pintor de interiores y fachadas','Empaste, lijado y pintura látex o esmalte. Protejo pisos y muebles.',60,'visita','m'],
      ['Carpintería','Carpintero: muebles y reparaciones','Muebles de melamina a medida, arreglo de puertas, closets y cajones.',60,'visita','m'],
      ['Electricista','Electricista: instalaciones y cortocircuitos','Tableros, llaves térmicas, tomacorrientes, luminarias y pozo a tierra.',60,'visita','m'],
      ['Técnicos de electrodomésticos','Técnico de lavadoras, refrigeradoras y cocinas','Reparación y mantenimiento de línea blanca. Repuestos con garantía.',60,'visita','m'],
      ['Técnico de PC','Técnico de PC y laptops','Formateo, limpieza, cambio de disco y recuperación de archivos. A domicilio o remoto.',50,'visita','m']],
    educacion: [['Profesores a domicilio','Profesor de primaria a domicilio','Todas las áreas de primaria; refuerzo en lectura, escritura y matemática.',30,'hora','x'],
      ['Reforzamiento escolar','Reforzamiento escolar de matemática y comunicación','Secundaria: álgebra, geometría, comprensión lectora y preparación de exámenes.',30,'hora','x'],
      ['Apoyo en tareas y proyectos escolares','Apoyo en tareas todas las tardes','Acompaño las tareas, organizo la agenda y preparo exposiciones.',22,'hora','f'],
      ['Clases particulares','Clases particulares de ciencias','Física, química y biología para colegio y primeros ciclos.',35,'hora','x'],
      ['Pre-U','Preparación preuniversitaria','Razonamiento matemático y verbal para UNI, San Marcos y Católica.',40,'hora','x'],
      ['Inglés','Clases de inglés conversacional','Inglés para niños y adultos; conversación, gramática y preparación de exámenes.',40,'hora','x'],
      ['Quechua','Clases de quechua desde cero','Saludos, conversación básica y cultura andina. Presencial u online.',30,'hora','x'],
      ['Música','Clases de guitarra, piano y canto','Desde cero para niños y adultos; música peruana y popular.',40,'hora','x']],
    eventos: [['Mozos para eventos','Mozo para eventos y reuniones','Atención de mesas, bebidas y bocaditos. Uniforme negro incluido.',80,'evento','x'],
      ['Vendedoras','Vendedora para tiendas y ferias','Atención en tienda, ferias y temporadas altas. Manejo caja y POS.',15,'hora','f'],
      ['Personal de atención al cliente','Atención al cliente y anfitriona','Recepción de invitados, registro y orientación en eventos y tiendas.',18,'hora','f'],
      ['Personal de apoyo para campañas','Impulsadora y apoyo en campañas','Degustaciones, volanteo y activaciones de marca.',16,'hora','x'],
      ['Ayudantes de cocina para eventos','Ayudante de cocina para eventos','Emplatado, preparación de piqueos y apoyo en buffets.',90,'evento','x']],
    salud: [['Enfermería a domicilio','Enfermería a domicilio','Control de signos vitales, administración de medicamentos y cuidado del adulto mayor.',60,'visita','f'],
      ['Aplicación de inyectables','Aplicación de inyectables a domicilio','Inyectables intramusculares y endovenosos con receta médica.',30,'visita','f'],
      ['Curaciones','Curaciones y cuidado de heridas','Curación de heridas, escaras y postoperatorios con material estéril.',45,'visita','f'],
      ['Atención y cuidados básicos de enfermería','Técnica en enfermería para cuidado diario','Aseo, alimentación, movilización y compañía para pacientes y adultos mayores.',25,'hora','f'],
      ['Psicología','Psicoterapia para adultos y adolescentes','Ansiedad, estrés, autoestima y duelo. Online o presencial.',100,'sesión','x'],
      ['Nutrición','Nutricionista: plan de alimentación','Planes con comida peruana de casa, control de peso y nutrición deportiva.',80,'sesión','x']],
    mandados: [['Compras en mercados','Compras en el mercado y entrega a tu casa','Compro frutas, verduras y carnes frescas con tu lista. Te mando fotos y boleta.',20,'visita','f'],
      ['Compras de supermercado','Compras de supermercado por encargo','Hago tu compra, comparo precios y te la llevo el mismo día.',20,'visita','x'],
      ['Recojo y entrega de documentos','Recojo y entrega de documentos','Llevo y traigo sobres, contratos y documentos dentro de Lima.',18,'visita','m'],
      ['Trámites documentarios','Trámites en municipalidad, RENIEC y notaría','Saco citas, hago colas y te mantengo informado por chat.',35,'visita','x'],
      ['Gestiones y diligencias personales','Diligencias y gestiones personales','Pagos, recojos, colas en bancos y encargos del día a día.',25,'hora','x'],
      ['Recojo de encargos','Recojo de encargos y paquetes','Recojo en tiendas, agencias y courier; entrego con foto de confirmación.',15,'visita','m']],
    transporte: [['Carga y descarga de cajas','Carga y descarga de mercadería','Apoyo en descarga de camiones, almacenes y tiendas.',20,'hora','m'],
      ['Ayudantes de mudanza','Ayudante de mudanza','Embalo, cargo y armo tus muebles. Llevo frazadas y stretch film.',25,'hora','m'],
      ['Apoyo en almacenes','Apoyo en almacén e inventarios','Conteo, orden de mercadería y preparación de pedidos.',16,'hora','x']],
    automotriz: [['Lavado de autos','Lavado de autos a domicilio','Lavado exterior, aspirado y silicona de llantas en tu cochera.',40,'visita','m'],
      ['Limpieza interior de vehículos','Limpieza interior de vehículos','Lavado de asientos y alfombras, desinfección y olor a nuevo.',80,'visita','m'],
      ['Lavado de motos','Lavado de motos a domicilio','Lavado, desengrasado de cadena y abrillantado.',25,'visita','m'],
      ['Limpieza y detallado automotriz','Detallado automotriz y encerado','Pulido, encerado, limpieza de motor y tratamiento de faros.',150,'visita','m']],
    manualidades: [['Trabajos escolares y maquetas','Maquetas y trabajos escolares','Maquetas del sistema solar, de la célula, de la casa y más. Entrego a tiempo.',40,'visita','f'],
      ['Cartas personalizadas','Cartas y tarjetas personalizadas','Cartas a mano, caligrafía y tarjetas para fechas especiales.',15,'visita','f'],
      ['Arreglos y detalles','Arreglos de globos y detalles sorpresa','Desayunos sorpresa, arreglos con globos y flores.',60,'evento','f'],
      ['Regalos personalizados','Regalos personalizados','Tazas, cajas, cuadros y llaveros con foto o nombre.',35,'visita','x'],
      ['Manualidades','Manualidades y talleres para niños','Talleres de manualidades en casa o cumpleaños.',30,'hora','f'],
      ['Decoración artesanal','Decoración artesanal para fiestas','Centros de mesa, banderines y decoración temática hecha a mano.',90,'evento','f']],
    costura: [['Costura de prendas','Costura de prendas a medida','Blusas, faldas y vestidos sencillos con tu tela o la mía.',45,'visita','f'],
      ['Arreglos de ropa','Arreglos de ropa: bastas, cierres y entallados','Bastas, cambio de cierres, entallado y zurcidos. Entrega en 48 horas.',15,'visita','f'],
      ['Cambio de cierres','Cambio de cierres de casacas y pantalones','Cambio de cierres y botones con repuestos de calidad.',12,'visita','f'],
      ['Ajustes y entallados','Ajustes y entallados de ternos y vestidos','Entallo ternos, vestidos de fiesta y uniformes.',30,'visita','x'],
      ['Confección personalizada','Confección personalizada de uniformes y disfraces','Uniformes, disfraces y prendas a medida.',80,'visita','f']],
    cerrajeria: [['Apertura de cerraduras con autorización','Apertura de puertas con autorización','Abro puertas de casa y auto mostrando tu DNI y la dirección. Atención 24 horas.',60,'visita','m'],
      ['Cambio de chapas','Cambio e instalación de chapas','Chapas de sobreponer, de embutir y de seguridad.',50,'visita','m'],
      ['Reparación de cerraduras','Reparación de cerraduras','Reparo chapas trabadas, bisagras y cerrojos.',45,'visita','m'],
      ['Duplicado y programación de llaves','Duplicado de llaves y llaves de auto','Copias de llaves y programación de llaves con chip.',20,'visita','m']],
    reciclaje: [['Chatarreros','Compro chatarra y reciclables','Recojo fierros, cobre, aluminio, cartón y botellas. Pago al momento.',10,'visita','m'],
      ['Recojo de fierros','Recojo de fierros y estructuras','Retiro rejas viejas, fierros de construcción y estructuras metálicas.',30,'visita','m'],
      ['Retiro de electrodomésticos antiguos','Retiro de electrodomésticos antiguos','Me llevo refrigeradoras, cocinas y lavadoras malogradas.',40,'visita','m'],
      ['Recojo de muebles en desuso','Recojo de muebles en desuso','Recojo muebles, colchones y camas viejas en camioneta.',50,'visita','m'],
      ['Retiro de objetos voluminosos','Retiro de desmonte y objetos voluminosos','Retiro desmonte en sacos, maderas y objetos grandes.',70,'visita','m']]
  };
  const NF = ['Rosa','María','Carmen','Lucía','Ana','Milagros','Yesenia','Diana','Katherine','Pamela','Gabriela','Sandra','Elizabeth','Flor','Silvia','Paola','Nataly','Jessica','Mónica','Lizbeth','Karen','Brenda','Rocío','Vanessa','Liliana','Maribel','Sonia','Cinthia','Jimena','Andrea','Kiara','Valeria','Sofía','Noemí','Ruth'];
  const NM = ['José','Luis','Carlos','Jorge','Juan','Miguel','Víctor','César','Raúl','Wilber','Edwin','Percy','Freddy','Hugo','Julio','Renzo','Diego','Kevin','Bryan','Jhonatan','Elmer','Walter','Roberto','Óscar','Alex','Iván','Frank','Rubén','Manuel','Ricardo','Anthony','Josué','Nilton','Gerson','Marco'];
  const AP = ['Quispe','Mamani','Flores','Huamán','Chávez','Rojas','Gutiérrez','Ramos','García','Vásquez','Torres','Mendoza','Díaz','Castillo','Espinoza','Sánchez','Rodríguez','Cruz','Huanca','Condori','Palomino','Salazar','Paredes','Silva','Valverde','Aguilar','Gamarra','Zapata','Rivera','Pacheco','Montes','Yupanqui','Tito','Apaza','Ticona','Villanueva','Llanos','Cáceres','Arias','Bautista'];
  // Distritos donde viven (más peso a Lima, incluye Lurín, Pachacámac, Callao y regiones)
  const DGEN = ['Lurín','Lurín','Pachacámac','Villa El Salvador','Villa María del Triunfo','San Juan de Miraflores','Chorrillos','Santiago de Surco','Surquillo','Miraflores','San Isidro','Barranco','San Borja','La Molina','Ate','Santa Anita','El Agustino','San Juan de Lurigancho','San Martín de Porres','Los Olivos','Comas','Independencia','Puente Piedra','Carabayllo','Rímac','Cercado de Lima','Breña','La Victoria','Lince','Jesús María','Pueblo Libre','Magdalena del Mar','San Miguel','San Luis','Punta Hermosa','Cieneguilla','Lurigancho-Chosica','Callao','Bellavista','La Perla','Ventanilla','Arequipa · Cercado','Cusco · Cercado','La Libertad · Trujillo','Lambayeque · Chiclayo','Piura · Piura','Junín · Huancayo','Ica · Ica'];
  const INST = { estudiante: ['UNMSM','UNI','PUCP','UNFV','UPC','USIL','UTP','SENATI','Cibertec','IPAD'], egresado: ['UNMSM','UNFV','PUCP','UPCH','UNE','SENATI','Instituto Daniel A. Carrión','Instituto Arzobispo Loayza','Cibertec','TECSUP'] };
  const CARR = { salud: 'Enfermería', educacion: 'Educación', belleza: 'Cosmetología', cocina: 'Gastronomía', construccion: 'Electricidad industrial', costura: 'Corte y confección', eventos: 'Administración', manualidades: 'Diseño gráfico', mandados: 'Administración', transporte: 'Logística', automotriz: 'Mecánica automotriz' };
  (function generar(){
    let r = 20261211; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648; const pick = a => a[Math.floor(rnd() * a.length)];
    const ya = {}; SEED.forEach(x => { ya[x[2]] = (ya[x[2]] || 0) + 1; });
    let n = 0, usados = new Set(SEED.map(x => x[3]));
    Object.entries(ACT).forEach(([cat, acts]) => acts.forEach(([sub, title, desc, price, unit, sesgo]) => {
      const faltan = Math.max(0, 3 - (ya[sub] || 0)) + (rnd() < .35 ? 1 : 0);
      for (let k = 0; k < faltan; k++) {
        const g = sesgo === 'x' ? (rnd() < .5 ? 'f' : 'm') : (rnd() < .85 ? sesgo : (sesgo === 'f' ? 'm' : 'f'));
        let name; do { name = `${pick(g === 'f' ? NF : NM)} ${pick(AP)}`; } while (usados.has(name)); usados.add(name);
        if (cat === 'salud') name = (sub === 'Psicología' ? 'Ps. ' : sub === 'Nutrición' || sub === 'Enfermería a domicilio' || sub === 'Curaciones' ? 'Lic. ' : '') + name;
        const pid = 'g' + (++n), dist = pick(DGEN);
        const p = Math.max(10, Math.round(price * (0.8 + rnd() * 0.45)));
        const rating = Math.round((4.3 + rnd() * 0.7) * 10) / 10, resenas = 3 + Math.floor(rnd() * 140);
        const tel = '9' + String(10000000 + Math.floor(rnd() * 89999999));
        const dias = rnd() < .5 ? [1,2,3,4,5,6] : rnd() < .5 ? [1,2,3,4,5] : [0,1,2,3,4,5,6];
        SEED.push([pid, cat, sub, name, g, 20 + Math.floor(rnd() * 38), title, desc + (dist.includes('·') ? '' : ` Atiendo en ${dist} y distritos cercanos.`), p, unit, dist, resenas, rating, tel.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3'), [], '', dias, rnd() < .5 ? '8 am – 6 pm' : '9 am – 8 pm', 10 + Math.floor(rnd() * 50)]);
        const tipo = cat === 'salud' ? 'egresado' : rnd() < .5 ? 'independiente' : rnd() < .5 ? 'egresado' : 'estudiante';
        FORM[pid] = tipo === 'independiente' ? ['independiente', ''] : [tipo, `${CARR[cat] || 'Administración'} · ${pick(INST[tipo])}`];
      }
    }));
  })();
  // ==== /v8 ====
  function fresh() {
    const users = {
      cliente: { id: 'demo-cliente', email: 'cliente@demo.pe', password: 'saveday123', name: 'Camila Rojas', role: 'cliente', g: 'f', age: 28, seed: 4411 },
      proveedor: { id: 'demo-proveedor', email: 'proveedor@demo.pe', password: 'saveday123', name: 'Luis Vargas', role: 'proveedor', g: 'm', age: 32, seed: 9087, whatsapp: '940 333 210' },
      admin: { id: 'demo-admin', email: 'admin@demo.pe', password: 'saveday123', name: 'Equipo SaveDay', role: 'admin', g: 'x', age: 30, seed: 77 }
    };
    const services = SEED.map((r, i) => {
      const n = r[11];
      const pct = (a, b) => Math.round(n * (a + ((i * 7) % 10) / 100 * b));
      return {
        id: 's' + (i + 1), providerId: r[0], cat: r[1], sub: r[2], name: r[3], g: r[4], age: r[5], title: r[6], desc: r[7], price: r[8], unit: r[9], dist: r[10],
        n, rating: r[12], whatsapp: r[13], extras: r[14].map(([name, price]) => ({ name, price })), limits: r[15], days: r[16], hours: r[17], respMin: r[18], colegiatura: r[19] || null,
        tags: { rapido: r[18] <= 20 ? pct(.82, 1) : pct(.45, 2), puntual: pct(.7, 2), amable: pct(.8, 1), igual: pct(.75, 2) },
        formacion: (FORM[r[0]]||['independiente'])[0], formacionDet: (FORM[r[0]]||['',''])[1], formacionOk: (FORM[r[0]]||[''])[0] !== 'independiente',
        reportes: 0, culVence: daysAgo(-(20 + (i * 13) % 70)), oro: [3, 6, 13].includes(i),
        seed: 1000 + i * 37, verified: true, active: true, featured: i === 3 || i === 13, boosted: i === 1,
        online: [0, 1, 3, 6, 10, 13, 16].includes(i) || (r[0][0] === 'g' && i % 5 === 0), views: 120 + i * 53, langs: r[3].startsWith('Mark') ? 'Español, inglés' : r[3].startsWith('Yanet') ? 'Quechua, español' : 'Español',
        created: daysAgo(30 + i * 9)
      };
    });
    // El proveedor demo ya está verificado y tiene un anuncio, para ver su panel completo
    services.push({ id: 'sLuis', providerId: 'demo-proveedor', cat: 'construccion', sub: 'Carpintería', name: 'Luis Vargas', g: 'm', age: 32, seed: 9087, formacion: 'egresado', formacionDet: 'Carpintería y ebanistería · SENATI', formacionOk: true,
      title: 'Muebles a medida, reparaciones y armado de melamina', desc: 'Carpintero con taller en Surquillo. Armo muebles de melamina, reparo puertas y closets.',
      price: 60, unit: 'visita', dist: 'Surquillo', n: 9, rating: 4.7, extras: [{ name: 'Diseño 3D del mueble', price: 30 }], limits: '', days: [1,2,3,4,5,6], hours: '8 am – 6 pm',
      respMin: 25, tags: { rapido: 6, puntual: 8, amable: 9, igual: 8 }, reportes: 0, culVence: daysAgo(-12), oro: false,
      verified: true, active: true, featured: false, boosted: false, online: true, views: 214, langs: 'Español', created: daysAgo(40) });
    const reviews = {};
    services.forEach((s, i) => {
      reviews[s.providerId] = (COMMENTS[s.cat] || COMMENTS_DEF).map((c, k) => ({ author: NAMES[(i + k) % NAMES.length], rating: k === 2 && s.rating < 4.8 ? 4 : 5, tags: k % 2 ? ['puntual', 'igual'] : ['rapido', 'amable'], comment: c, date: daysAgo(3 + k * 11 + i) }));
    });
    const today0 = new Date();
    const d = n => new Date(today0 - n * 864e5).toISOString().slice(0, 10);
    const verifs = [
      { id: 'vLuis', userId: 'demo-proveedor', name: 'Luis Vargas', g: 'm', age: 32, seed: 9087, dni: '45123987', status: 'aprobado', score: 0.94, liveness: true, cul: { numero: 'CUL-2026-0655210', fecha: d(78), policiales: 'Sin registros', penales: 'Sin registros', judiciales: 'Sin registros' }, created: d(78) },
      { id: 'v1', userId: 'x1', name: 'Milagros Paucar', g: 'f', age: 26, seed: 5150, dni: '47281930', sub: 'Acompañante a evento', status: 'pendiente', score: 0.82, liveness: true,
        auto: { decision: 'aprobado', motivos: [], parecido: 0.82, real: 0.97, live: 0.91, desafios: true, ocrDni: '47281930', checkedBy: 'navegador' }, cul: { numero: 'CUL-2026-0881452', fecha: d(12), policiales: 'Sin registros', penales: 'Sin registros', judiciales: 'Sin registros' }, created: d(0) },
      { id: 'v2', userId: 'x2', name: 'Ricardo Salas', g: 'm', age: 39, seed: 6262, dni: '40915527', sub: 'Electricista', status: 'pendiente', score: 0.44, liveness: true,
        auto: { decision: 'revision', motivos: ['Tu selfie no se parece lo suficiente a la foto del DNI'], parecido: 0.44, real: 0.88, live: 0.79, desafios: true, ocrDni: '40915527', checkedBy: 'navegador' }, cul: { numero: 'CUL-2026-0712009', fecha: d(130), policiales: 'Sin registros', penales: 'Sin registros', judiciales: 'Sin registros' }, created: d(1) }
    ];
    // Clientes que desbloquearon al proveedor demo (para su panel)
    const fans = [
      { id: 'c1', name: 'Andrés Soto', g: 'm', age: 35, seed: 3101, rep: { n: 6, rating: 4.9, puntual: 5, respetuoso: 6 } },
      { id: 'c2', name: 'Lucía Prado', g: 'f', age: 24, seed: 3202, rep: { n: 0, rating: 0, puntual: 0, respetuoso: 0 } },
      { id: 'c3', name: 'Mario Huerta', g: 'm', age: 41, seed: 3303, rep: { n: 3, rating: 2.7, puntual: 1, respetuoso: 0 } }
    ];
    return { users, services, reviews, verifs, fans, unlocks: [], favs: {}, wallets: { 'demo-cliente': { credits: C.CONTACTOS_BIENVENIDA, plan: null }, 'demo-proveedor': { credits: 0, plan: null, saldo: 20, retenido: 0, movs: [{ ts: Date.now() - 864e5, monto: 10, txt: 'Saldo de bienvenida', tipo: 'bono' }, { ts: Date.now() - 864e5, monto: 10, txt: 'Recarga S/ 20 (parte usada en citas anteriores)', tipo: 'recarga' }] } }, purchases: [], notices: [
      { id: 'n1', source: 'com.bcp.innovacxion.yapeapp', payer: 'Andrés S.', amount: 39.78, status: 'cruzado', received: new Date(Date.now() - 3 * 36e5).toISOString(), purchaseUser: 'Andrés Soto', plan: 'Plus' },
      { id: 'n2', source: 'pe.com.interbank.mobilebanking', payer: 'Rosa M.', amount: 12.5, status: 'sin_cruce', received: new Date(Date.now() - 26 * 36e5).toISOString() }
    ], myReviews: {}, clientReviews: {}, safety: null, session: null };
  }

  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY)) } catch (e) {}
  if (!DB || !DB.users) DB = fresh();
  const files = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)) } catch (e) {} };
  const me = () => DB.session && Object.values(DB.users).find(u => u.id === DB.session);
  const pub = u => u && ({ id: u.id, email: u.email, name: u.name, role: u.role, g: u.g, age: u.age, seed: u.seed, photo: u.photo || null, google: !!u.google, emailOk: true, dni: u.dniUlt ? '•••••' + u.dniUlt : null, suspended: !!u.suspended });
  const need = () => { const u = me(); if (!u) throw new Error('Inicia sesión para continuar'); return u; };
  const wallet = id => { const w = (DB.wallets[id] ||= { credits: C.CONTACTOS_BIENVENIDA, plan: null }); if (w.saldo == null) { w.saldo = 0; w.retenido = 0; w.movs = []; } return w; };
  const mover = (id, monto, txt, tipo) => { const w = wallet(id); w.saldo = Math.round((w.saldo + monto) * 100) / 100; w.movs.unshift({ ts: Date.now(), monto, txt, tipo }); w.movs = w.movs.slice(0, 40); };
  const plan = id => C.PLANES.find(p => p.id === id) || C.IMPULSOS.find(p => p.id === id) || (C.RECARGAS || []).find(p => p.id === id);

  window.API = {
    mode: 'demo',
    async getUser() { return pub(me()) },
    async signIn({ email, password }) {
      await wait(); const u = Object.values(DB.users).find(x => x.email === email.trim().toLowerCase());
      if (!u || u.password !== password) throw new Error('Correo o contraseña incorrectos');
      DB.session = u.id; save(); return pub(u);
    },
    async signUp({ name, email, password, role }) {
      await wait(); email = email.trim().toLowerCase();
      if (Object.values(DB.users).some(x => x.email === email)) throw new Error('Ya existe una cuenta con ese correo');
      if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres');
      const u = { id: uid(), email, password, name, role, g: 'x', age: 30, seed: Math.floor(Math.random() * 1e5) };
      u.refCode = Math.random().toString(36).slice(2, 8).toUpperCase(); DB.users[u.id] = u; DB.session = u.id; wallet(u.id);
      try { const ref = localStorage.getItem('saveday.ref'); if (ref) API.useReferral(ref); } catch (e) {}
      save(); return pub(u);
    },
    async signInGoogle() { DB.session = DB.users.cliente.id; save(); return pub(DB.users.cliente) },
    async quickLogin(role) { DB.session = DB.users[role].id; save(); return pub(DB.users[role]) },
    async signOut() { DB.session = null; save() },
    async reset() { DB = fresh(); save() },

    async listServices() {
      const u = me();
      return DB.services.filter(s => (s.active || (u && s.providerId === u.id)) && !(u && bloqueado(u.id, s.providerId))).map(s => ({ ...s, whatsapp: undefined, video: files[s.id + 'video'] || null }));
    },
    async addView(id) { const s = DB.services.find(x => x.id === id); if (s) { s.views++; save(); } },
    async reviews(providerId) { return [...(DB.myReviews[providerId] ? [DB.myReviews[providerId]] : []), ...(DB.reviews[providerId] || []).map(r => ({ ...r, verificada: r.verificada !== false }))] },

    // ---------- Contactos y planes ----------
    async wallet() { const u = me(); if (!u) return { credits: 0, saldo: 0, retenido: 0, movs: [] }; const w = wallet(u.id); return { ...w, plan: w.plan && plan(w.plan) } },
    async getContact(providerId) {
      const u = me(); const s = DB.services.find(x => x.providerId === providerId);
      const owner = Object.values(DB.users).find(x => x.id === providerId);
      const unlocked = !!u && (u.id === providerId || u.role === 'admin' || DB.unlocks.some(x => x.clientId === u.id && x.providerId === providerId));
      const wa = (s && s.whatsapp) || (owner && owner.whatsapp) || '900 000 000';
      const mail = (s ? s.name : owner.name).toLowerCase().replace(/^(ps\.|lic\.|don)\s/, '').split(' ').slice(0, 2).join('.').normalize('NFD').replace(/[̀-ͯ]/g, '') + '@gmail.com';
      return { unlocked, whatsapp: unlocked ? wa : wa[0] + '•• ••• •••', email: unlocked ? mail : '••••••@••••' };
    },
    async unlock(providerId) {
      const u = me(); if (!u) return 'login'; await wait(300);
      if (DB.unlocks.some(x => x.clientId === u.id && x.providerId === providerId)) return 'ok';
      const w = wallet(u.id); if (w.credits < 1) return 'sin_creditos';
      w.credits--; DB.unlocks.push({ id: uid(), clientId: u.id, providerId, date: today() }); save(); return 'ok';
    },
    async myUnlocks() {
      const u = me(); if (!u) return [];
      return DB.unlocks.filter(x => x.clientId === u.id).reverse().map(x => ({ ...x, service: DB.services.find(s => s.providerId === x.providerId), reviewed: !!DB.myReviews[x.providerId] }));
    },
    async buyPlan(planId, { method, op, serviceId }) {
      const u = need(); await wait(400); const p = plan(planId);
      const r = { id: uid(), userId: u.id, user: u.name, planId, plan: p.nombre, amount: p.precio, method, op, serviceId, status: 'pendiente', created: today() };
      DB.purchases.unshift(r); save();
      // En el demo el pago se confirma solo después de unos segundos
      setTimeout(() => { API.confirmPurchase(r.id, true); window.dispatchEvent(new Event('saveday:wallet')); }, 1800);
      return r;
    },

    // ---------- Favoritos ----------
    async favorites() { const u = me(); return u ? (DB.favs[u.id] || []) : [] },
    async toggleFavorite(id) { const u = need(); const f = (DB.favs[u.id] ||= []); const i = f.indexOf(id); i < 0 ? f.push(id) : f.splice(i, 1); save(); return i < 0 },

    // ---------- Reseñas y reputación ----------
    async reviewProvider(providerId, { rating, tags, comment }) {
      const u = need(); if (!DB.unlocks.some(x => x.clientId === u.id && x.providerId === providerId)) throw new Error('Solo puedes reseñar a quien contactaste');
      DB.myReviews[providerId] = { author: u.name.split(' ')[0] + ' ' + ((u.name.split(' ')[1] || '')[0] || '') + '.', rating, tags, comment, date: today(), mine: true };
      const s = DB.services.find(x => x.providerId === providerId);
      if (s) { s.rating = +((s.rating * s.n + rating) / (s.n + 1)).toFixed(2); s.n++; tags.forEach(t => s.tags[t] = (s.tags[t] || 0) + 1); }
      save();
    },
    async clientReputation() { const u = me(); const rs = Object.values(DB.clientReviews).filter(r => r.clientId === (u && u.id)); return { n: rs.length, rating: rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0 } },
    async whoUnlockedMe() {
      const u = me(); if (!u) return [];
      return DB.fans.map((f, i) => ({ ...f, date: daysAgo(i * 2 + 1), rated: DB.clientReviews[u.id + f.id] }));
    },
    async rateClient(clientId, { rating, tags }) { const u = need(); DB.clientReviews[u.id + clientId] = { clientId, rating, tags }; save() },
    async report(targetId, reason) { await wait(); return true },

    // ---------- Proveedor ----------
    async myVerification() { const u = me(); return u && DB.verifs.find(v => v.userId === u.id) },
    async submitVerification(data) {
      const u = need(); await wait(500);
      DB.verifs = DB.verifs.filter(v => v.userId !== u.id);
      const id = uid();
      ['dniFront', 'selfie'].forEach(k => { if (data[k + 'Url']) files[id + k] = data[k + 'Url'] });
      DB.verifs.unshift({ id, userId: u.id, name: data.name, g: u.g, age: u.age, seed: u.seed, dni: data.dni, status: 'pendiente',
        score: data.auto && data.auto.parecido != null ? +data.auto.parecido.toFixed(2) : null, liveness: !!data.liveness, auto: data.auto || null, colegiatura: data.colegiatura || null,
        cul: { numero: data.culNumero, fecha: data.culFecha, policiales: 'Por revisar', penales: 'Por revisar', judiciales: 'Por revisar' }, created: today() });
      const usr = Object.values(DB.users).find(x => x.id === u.id); if (usr) { usr.whatsapp = data.whatsapp; usr.formacion = data.formacion || 'independiente'; usr.formacionDet = data.formacionDet || ''; }
      DB.services.filter(x => x.providerId === u.id).forEach(x => { x.formacion = data.formacion || 'independiente'; x.formacionDet = data.formacionDet || ''; x.formacionOk = false; });
      save();
    },
    file: (vid, k) => files[vid + k],
    async createService(s) {
      const u = need(); await wait();
      if (!DB.services.some(x => x.providerId === u.id) && !wallet(u.id).bienvenida && (u.dniHash || !u.nuevo) && !((DB.bonoDni ||= {})[u.dniHash || u.id])) { wallet(u.id).bienvenida = true; DB.bonoDni[u.dniHash || u.id] = u.id; mover(u.id, C.SALDO_BIENVENIDA || 10, 'Saldo de bienvenida', 'bono'); }
      const v = DB.verifs.find(x => x.userId === u.id); const ok = !!v && v.status === 'aprobado';
      const row = { ...s, id: uid(), providerId: u.id, name: u.name, g: u.g, age: u.age, seed: u.seed, n: 0, rating: 0, tags: {}, reportes: 0,
        culVence: v && v.cul.fecha ? new Date(new Date(v.cul.fecha).getTime() + C.CUL_VIGENCIA_DIAS * 864e5).toISOString().slice(0, 10) : null,
        verified: ok, active: ok, featured: false, boosted: false, online: true, views: 0, respMin: null, langs: 'Español', created: today(),
        formacion: (DB.users[Object.keys(DB.users).find(k => DB.users[k].id === u.id)] || {}).formacion || 'independiente', formacionDet: (DB.users[Object.keys(DB.users).find(k => DB.users[k].id === u.id)] || {}).formacionDet || '', formacionOk: false };
      if (s.videoUrl) { files[row.id + 'video'] = s.videoUrl; delete row.videoUrl; }
      DB.services.unshift(row); save(); return row;
    },
    async myServices() { const u = me(); return u ? DB.services.filter(s => s.providerId === u.id).map(s => ({ ...s, video: files[s.id + 'video'] || null })) : [] },

    // ---------- Admin ----------
    async pendingVerifications() { return DB.verifs.filter(v => v.status === 'pendiente') },
    async reviewVerification(id, status, notes) {
      const v = DB.verifs.find(x => x.id === id); v.status = status; v.notes = notes;
      if (status === 'aprobado') DB.services.forEach(s => { if (s.providerId === v.userId) { s.active = true; s.verified = true; s.culVence = new Date(new Date(v.cul.fecha).getTime() + C.CUL_VIGENCIA_DIAS * 864e5).toISOString().slice(0, 10) } });
      save();
    },
    async pendingPurchases() { return DB.purchases.filter(p => p.status === 'pendiente') },
    async paymentNotices() {
      const SRC = { 'com.bcp.innovacxion.yapeapp': 'Yape', 'pe.com.interbank.mobilebanking': 'Plin (Interbank)' };
      return (DB.notices || []).slice(0, 20).map(n => ({ ...n, sourceName: SRC[n.source] || n.source, when: new Date(n.received).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) }));
    },

    // ---------- Pagos automáticos ----------
    // Yape con código de aprobación (en producción lo cobra la pasarela desde el servidor)
    async payYapeCode(planId, { phone, code, serviceId }) {
      const u = need(); await wait(1400); const p = plan(planId);
      if (code === '000000') throw new Error('Yape no aprobó el código. Genera uno nuevo e intenta otra vez.');
      const r = { id: uid(), userId: u.id, user: u.name, planId, plan: p.nombre, amount: p.precio, method: 'yape', channel: 'yape_codigo', op: 'Yape ' + phone.slice(-3), serviceId, status: 'pendiente', created: today() };
      DB.purchases.unshift(r); save(); await API.confirmPurchase(r.id, true); return r;
    },
    // QR con monto único: en producción lo confirma el aviso que lee la app SaveDay Cobros
    async createQR(planId, { serviceId } = {}) {
      const u = need(); await wait(300); const p = plan(planId);
      let cents; do { cents = Math.floor(Math.random() * 99) - 49; } while (cents === 0 || DB.purchases.some(x => x.status === 'pendiente' && x.expected === +(p.precio + cents / 100).toFixed(2)));
      const amount = +(p.precio + cents / 100).toFixed(2);
      const r = { id: uid(), userId: u.id, user: u.name, planId, plan: p.nombre, amount, expected: amount, method: 'yape', channel: 'qr', serviceId, status: 'pendiente', created: today() };
      DB.purchases.unshift(r); save();
      // Demo: simulamos que el cliente paga y llega el aviso de Yape a los 7 segundos
      setTimeout(() => API._aviso('com.bcp.innovacxion.yapeapp', u.name.split(' ')[0] + ' ' + ((u.name.split(' ')[1] || ' ')[0]) + '.', amount), 7000);
      return { id: r.id, amount };
    },
    async purchaseStatus(id) { const r = DB.purchases.find(x => x.id === id); return r ? r.status : null },
    async _aviso(source, payer, amount) {
      const matches = DB.purchases.filter(x => x.status === 'pendiente' && x.channel === 'qr' && x.expected === amount);
      const n = { id: uid(), source, payer, amount, received: new Date().toISOString(), status: matches.length === 1 ? 'cruzado' : 'sin_cruce' };
      if (matches.length === 1) { n.purchaseUser = matches[0].user; n.plan = matches[0].plan; matches[0].op = payer + ' · Yape'; await API.confirmPurchase(matches[0].id, true); }
      (DB.notices ||= []).unshift(n); save();
    },
    async confirmPurchase(id, ok = true) {
      const r = DB.purchases.find(x => x.id === id); if (!r || r.status !== 'pendiente') return;
      r.status = ok ? 'pagado' : 'rechazado';
      if (ok) {
        const p = plan(r.planId);
        if (p.saldo) (DB.comprobantes ||= []).unshift({ id: uid(), serie: 'B001', numero: (DB.comprobantes || []).length + 1, monto: r.amount, userId: r.userId, ts: Date.now(), estado: 'pendiente_emision', concepto: p.nombre });
        if (p.saldo) mover(r.userId, p.saldo, `${p.nombre}${p.saldo > p.precio ? ` (+ S/ ${p.saldo - p.precio} de regalo)` : ''}`, 'recarga');
        if (p.contactos) { const w = wallet(r.userId); w.credits += p.contactos; if (p.periodo) { w.plan = p.id; w.renews = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); } }
        const s = r.serviceId && DB.services.find(x => x.id === r.serviceId);
        if (s && r.planId === 'boost') s.boosted = true;
        if (s && r.planId === 'destacado') s.featured = true;
      }
      save();
    },
    async stats() {
      const paid = DB.purchases.filter(p => p.status === 'pagado');
      return { ingresos: paid.reduce((a, p) => a + p.amount, 0), ventas: paid.length, contactos: DB.unlocks.length, pendientes: DB.verifs.filter(v => v.status === 'pendiente').length };
    },

    // ---------- Cita segura ----------
    async startSafety(s) { DB.safety = { ...s, started: Date.now() }; save(); return DB.safety },
    async getSafety() { return DB.safety },
    async endSafety() { DB.safety = null; save() }
  };
  // ==== v6 demo ====
  // Chat, cotizaciones, reservas, solicitudes, trabajos y notificaciones (modo demo, en este navegador).
  const hhmm = ts => new Date(ts).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  const cuando = ts => { const d = (Date.now() - ts) / 864e5; return d < 1 ? hhmm(ts) : d < 2 ? 'ayer' : new Date(ts).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }); };
  const svcByProv = pid => DB.services.find(s => s.providerId === pid);
  const proteger = t => (window.protegerTexto ? window.protegerTexto(t) : { texto: t, oculto: false });
  const personaSvc = s => s && ({ id: s.providerId, name: s.name, seed: s.seed, g: s.g, age: s.age, formacion: s.formacion, sub: s.sub });
  const otroCliente = c => { const u = Object.values(DB.users).find(x => x.id === c.clientId) || DB.fans.find(f => f.id === c.clientId) || c.clientInfo || {};
    return { id: c.clientId, name: u.name || 'Cliente', seed: u.seed || 1, g: u.g || 'x', age: u.age || 30, sub: c.needSub ? 'Solicitud: ' + c.needSub : 'Cliente' }; };
  const esSeed = pid => !Object.values(DB.users).some(u => u.id === pid);
  const notificar = (uid, n) => { (DB.notis ||= []).unshift({ id: uid_(), uid, ts: Date.now(), read: false, ...n }); };
  const uid_ = () => uid();
  const pushMsg = (c, from, kind, text, data) => { const m = { id: uid(), from, kind, text, data, ts: Date.now() }; c.msgs.push(m); c.updated = m.ts; return m; };

  function v6seed(){
    if (DB.chats) return;
    const now = Date.now(), h = 36e5;
    DB.chats = []; DB.needs = []; DB.bookings = []; DB.works = []; DB.likes = {}; DB.notis = [];
    const W = [['p17','Limpieza profunda post mudanza: cocina, baños y ventanas',3],['p15','Cambio de grifería y sellado del lavadero',5],['p14','Tablero nuevo con llaves térmicas y diferencial',8],
      ['p23','Sala pintada en dos colores con empaste',20],['p29','Basta y entallado de terno para graduación',26],['p27','Lavado y encerado de camioneta en cochera',30],
      ['p28','Maqueta del sistema solar para 3.º de primaria',40],['p21','Uñas acrílicas con diseño francés',46],['p26','Mudanza de departamento en 3 horas',52],['p19','Menú de la semana: ají de gallina, seco y causa',60]];
    W.forEach(([pid, title, hh], i) => { const s = svcByProv(pid); if (s) DB.works.push({ id: 'w' + i, serviceId: s.id, providerId: pid, cat: s.cat, title, img: null, ts: now - hh * h, likes: 12 + (i * 7) % 40 }); });
    // Cliente demo: una conversación con cotización pendiente
    const m = svcByProv('p17');
    if (m) { const c = { id: 'chat1', clientId: 'demo-cliente', providerId: 'p17', serviceId: m.id, msgs: [], read: {}, updated: now - 2 * h };
      c.msgs.push({ id: 'm1', from: 'demo-cliente', kind: 'text', text: 'Hola Marleny, necesito limpieza de un departamento de 2 cuartos este sábado.', ts: now - 3 * h });
      c.msgs.push({ id: 'm2', from: 'p17', kind: 'text', text: '¡Hola! Claro, el sábado tengo la mañana libre. Te mando la cotización.', ts: now - 2.5 * h });
      c.msgs.push({ id: 'm3', from: 'p17', kind: 'quote', data: { amount: 120, detail: 'Limpieza profunda de 2 cuartos, sala, cocina y baño. Llevo mis productos. 5 horas.', status: 'pendiente' }, ts: now - 2 * h });
      DB.chats.push(c); notificar('demo-cliente', { icon: 'quote', title: 'Nueva cotización de Marleny', text: 'S/ 120 · Limpieza profunda', chatId: 'chat1' }); }
    // Proveedor demo: un cliente que escribió y una solicitud abierta para cotizar
    const l = svcByProv('demo-proveedor');
    if (l) { const c = { id: 'chat2', clientId: 'c1', providerId: 'demo-proveedor', serviceId: l.id, msgs: [], read: {}, updated: now - h };
      c.msgs.push({ id: 'm4', from: 'c1', kind: 'text', text: 'Hola Luis, quiero un ropero de melamina de 2 m para el dormitorio. ¿Cuánto saldría?', ts: now - h });
      DB.chats.push(c); notificar('demo-proveedor', { icon: 'chat', title: 'Andrés te escribió', text: 'Ropero de melamina de 2 m', chatId: 'chat2' }); }
    DB.needs.push({ id: 'n1', clientId: 'c2', clientInfo: { name: 'Lucía Prado', seed: 3202, g: 'f', age: 24 }, cat: 'construccion', sub: 'Carpintería', desc: 'Se salió la bisagra de la puerta del closet y la puerta no cierra.', budget: 'Hasta S/ 50', when: 'Esta semana', urgent: false, dist: 'Surquillo', ts: now - 5 * h, status: 'abierta' });
    DB.needs.push({ id: 'n2', clientId: 'c3', clientInfo: { name: 'Mario Huerta', seed: 3303, g: 'm', age: 41 }, cat: 'construccion', sub: 'Electricista', desc: 'Salta la llave cuando prendo la terma.', budget: 'A convenir', when: 'Hoy, es urgente', urgent: true, dist: 'Lince', ts: now - 2 * h, status: 'abierta' });
    DB.needs.push({ id: 'n3', clientId: 'c4', clientInfo: { name: 'Rocío Tapia', seed: 3404, g: 'f', age: 33 }, cat: 'construccion', sub: 'Carpintería', desc: 'Quiero 3 repisas flotantes de melamina blanca en esta pared de la sala, de 80 cm cada una.', budget: 'S/ 100 – 300', when: 'Esta semana', slot: 'Tarde', urgent: false, dist: 'Surquillo', ts: now - 40 * 60e3, status: 'abierta', fotoKeys: [], fotoSrc: ['img/x-pared.jpg'], otherQuotes: 1 });
    DB.needs.push({ id: 'n4', clientId: 'c5', clientInfo: { name: 'Jorge Benavides', seed: 3505, g: 'm', age: 45 }, cat: 'construccion', sub: 'Pintores', desc: 'Pintar sala y comedor (aprox. 40 m²), paredes con empaste. Yo compro la pintura.', budget: 'S/ 300 a más', when: 'Este mes', slot: 'Mañana', urgent: false, dist: 'San Borja', ts: now - 26 * h, status: 'abierta', otherQuotes: 3 });
    notificar('demo-proveedor', { icon: 'quote', title: '4 solicitudes para cotizar', text: 'Clientes de Construcción y reparaciones esperan tu cotización', needId: 'n3' });
    save();
  }
  v6seed();
  // v7: fotos reales de trabajos (Unsplash, licencia libre) y foto en el chat semilla
  const WIMG = ['limpieza','plomero','electrico','pintura','costura','auto','maqueta','unas','mudanza','comida'];
  (DB.works || []).forEach(w => { const k = /^w(\d+)$/.exec(w.id); if (!w.img && k && WIMG[+k[1]]) w.img = 'img/w-' + WIMG[+k[1]] + '.jpg'; });
  (() => { const c = (DB.chats || []).find(x => x.id === 'chat2'); if (c && !c.msgs.some(m => m.kind === 'image')) {
    c.msgs.push({ id: 'm5', from: 'c1', kind: 'image', data: { src: 'img/x-pared.jpg' }, text: 'Esta es la pared donde iría. Mide 2 m de ancho.', ts: (c.msgs[0] || {}).ts + 6e4 || Date.now() }); } })();
  save();
  const GEO_DEMO = { 'Lurín':[-12.27,-76.87],'Pachacámac':[-12.23,-76.86],'Villa El Salvador':[-12.21,-76.94],'Villa María del Triunfo':[-12.16,-76.94],'San Juan de Miraflores':[-12.16,-76.97],'Chorrillos':[-12.17,-77.02],'Santiago de Surco':[-12.15,-76.99],'Surquillo':[-12.11,-77.02],'Miraflores':[-12.12,-77.03],'San Isidro':[-12.10,-77.04],'Barranco':[-12.15,-77.02],'San Borja':[-12.11,-77.00],'La Molina':[-12.08,-76.94],'Ate':[-12.03,-76.92],'Santa Anita':[-12.05,-76.97],'El Agustino':[-12.04,-77.00],'San Juan de Lurigancho':[-11.98,-77.00],'San Martín de Porres':[-12.01,-77.09],'Los Olivos':[-11.97,-77.07],'Comas':[-11.93,-77.05],'Independencia':[-11.99,-77.05],'Puente Piedra':[-11.87,-77.08],'Carabayllo':[-11.85,-77.03],'Rímac':[-12.03,-77.04],'Cercado de Lima':[-12.05,-77.04],'Breña':[-12.06,-77.05],'La Victoria':[-12.07,-77.02],'Lince':[-12.09,-77.04],'Jesús María':[-12.08,-77.05],'Pueblo Libre':[-12.07,-77.06],'Magdalena del Mar':[-12.09,-77.07],'San Miguel':[-12.08,-77.09],'San Luis':[-12.08,-77.00],'Punta Hermosa':[-12.34,-76.82],'Cieneguilla':[-12.11,-76.81],'Lurigancho-Chosica':[-11.94,-76.70],'Callao':[-12.06,-77.12],'Bellavista':[-12.06,-77.11],'La Perla':[-12.07,-77.11],'Ventanilla':[-11.88,-77.13] };
  const hace = ts => { const m = Math.max(1, Math.round((Date.now() - ts) / 6e4)); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'día' : 'días'}`; };
  const personaCliente = id => { const x = Object.values(DB.users).find(v => v.id === id) || (DB.fans || []).find(f => f.id === id) || {}; return { name: x.name || 'Cliente', seed: x.seed || 1, g: x.g || 'x', age: x.age || 30 }; };
  const fechaCorta = iso => iso ? iso.split('-').reverse().slice(0, 2).join('/') : '';
  const cambiar = (b, st, nota, por) => { b.status = st; (b.hist ||= []).push({ st, ts: Date.now(), por: por || (me() || {}).id || 'sistema', nota }); };
  const finFranja = b => { const m = /(\d+)\s*(am|pm)?\s*$/.exec(String(b.slot || '').replace('m', '').trim()); return 21; };
  function cerrarVencidas(){ const lim = (C.CIERRE_AUTO_HORAS || 48) * 36e5;
    DB.bookings.filter(b => ['confirmada', 'en_camino', 'llego'].includes(b.status) && new Date(b.date + 'T21:00').getTime() + lim < Date.now() && !(DB.reclamos || []).some(r => r.bookingId === b.id && r.estado === 'abierto')).forEach(b => API.finishBooking(b.id, true)); }
  const IMGK = 'saveday.demo.foto.';
  const fotoGuardar = (key, url) => { try { localStorage.setItem(IMGK + key, url); } catch (e) { files[IMGK + key] = url; } };
  const fotoLeer = d => d && (d.src || (() => { try { return localStorage.getItem(IMGK + d.key); } catch (e) { return null; } })() || files[IMGK + (d && d.key)]) || null;

  function chatView(c, u){
    const iAmProvider = c.providerId === u.id;
    const s = DB.services.find(x => x.id === c.serviceId);
    const other = iAmProvider ? otroCliente(c) : personaSvc(s);
    const nd = c.needId && (DB.needs || []).find(x => x.id === c.needId);
    return { id: c.id, serviceId: c.serviceId, iAmProvider, other, urgent: !!c.urgent, need: nd ? { whenKey: nd.whenKey, date: nd.date, slot: nd.slot, dist: nd.dist, urgent: !!nd.urgent, desc: nd.desc } : null,
      msgs: c.msgs.map(m => ({ id: m.id, mine: m.from === u.id, kind: m.kind, text: m.text, data: m.kind === 'booking' ? (DB.bookings.find(b => b.id === m.data.id) || m.data) : m.kind === 'image' ? { url: fotoLeer(m.data) } : m.data, time: hhmm(m.ts) })) };
  }
  const misChats = u => DB.chats.filter(c => c.clientId === u.id || c.providerId === u.id);
  // Solo mensajes de la otra persona que aún no leíste (los avisos automáticos del sistema no cuentan)
  const noLeidos = (c, u) => c.msgs.filter(m => m.from !== u.id && m.from !== 'sistema' && m.kind !== 'system' && m.ts > ((c.read || {})[u.id] || 0)).length;
  function autoRespuesta(c){
    if (!esSeed(c.providerId)) return;
    const s = DB.services.find(x => x.id === c.serviceId); if (!s) return;
    const delCliente = c.msgs.filter(m => m.from === c.clientId && m.kind === 'text').length;
    setTimeout(() => {
      if (delCliente === 1) pushMsg(c, c.providerId, 'text', c.urgent ? `¡Hola! Sí, puedo ir hoy. Estoy ${Math.round(5 + Math.random() * 20)} minutos lejos. ¿En qué distrito estás?` : `¡Hola! Gracias por escribir. ¿Para qué día lo necesitas y en qué distrito?`);
      else if (delCliente === 2) { const monto = /hora/.test(s.unit) ? s.price * 3 : s.price || 60;
        pushMsg(c, c.providerId, 'text', 'Perfecto, te paso mi cotización:');
        pushMsg(c, c.providerId, 'quote', null, { amount: monto, detail: `${s.sub}${/hora/.test(s.unit) ? ' · 3 horas' : ''}. Incluye movilidad en Lima.`, status: 'pendiente' });
        notificar(c.clientId, { icon: 'quote', title: `Nueva cotización de ${s.name.split(' ')[0]}`, text: `S/ ${monto} · ${s.sub}`, chatId: c.id }); }
      else pushMsg(c, c.providerId, 'text', 'Anotado 👍 Cualquier duda me escribes por aquí.');
      save();
    }, 1500);
  }

  Object.assign(window.API, {
    async unreadCount() { const u = me(); if (!u) return { msgs: 0, notis: 0 };
      const cats = new Set(DB.services.filter(s => s.providerId === u.id).map(s => s.cat)); const vN = (DB.seenNeeds || {})[u.id] || 0, vQ = (DB.seenQuotes || {})[u.id] || 0;
      const nuevas = DB.needs.filter(n => n.status === 'abierta' && n.clientId !== u.id && cats.has(n.cat) && n.ts > vN && !DB.chats.some(c => c.needId === n.id && c.providerId === u.id)).length;
      const cotis = DB.chats.filter(c => c.clientId === u.id && c.needId && DB.needs.some(n => n.id === c.needId && n.status === 'abierta')).reduce((a, c) => a + c.msgs.filter(m => m.kind === 'quote' && m.ts > vQ).length, 0);
      return { msgs: misChats(u).reduce((a, c) => a + noLeidos(c, u), 0), notis: (DB.notis || []).filter(n => n.uid === u.id && !n.read).length, cotPedi: cotis, cotMePiden: nuevas, cot: cotis + nuevas }; },
    async listChats() { const u = need();
      return misChats(u).sort((a, b) => (b.updated || 0) - (a.updated || 0)).map(c => { const v = chatView(c, u); const lm = c.msgs[c.msgs.length - 1];
        return { id: c.id, other: v.other, unread: noLeidos(c, u), when: lm ? cuando(lm.ts) : '', last: !lm ? '' : lm.kind === 'quote' ? `Cotización: S/ ${lm.data.amount}` : lm.kind === 'counter' ? `Propuesta de precio: S/ ${lm.data.amount}` : lm.kind === 'location' ? '📍 Ubicación del servicio' : lm.kind === 'booking' ? 'Reserva' : lm.kind === 'image' ? (lm.from === u.id ? 'Tú: ' : '') + '📷 Foto' : lm.kind === 'system' ? lm.text : (lm.from === u.id ? 'Tú: ' : '') + lm.text }; }); },
    async openChat(serviceId) { const u = need(); const s = DB.services.find(x => x.id === serviceId);
      if (s.providerId === u.id) throw new Error('Este es tu propio anuncio');
      if (bloqueado(u.id, s.providerId)) throw new Error('No puedes escribir a esta persona');
      let c = DB.chats.find(x => x.clientId === u.id && x.serviceId === serviceId && !x.needId);
      if (!c) { c = { id: uid(), clientId: u.id, providerId: s.providerId, serviceId, msgs: [], read: {}, updated: Date.now() }; DB.chats.push(c); save(); }
      return c.id; },
    async getChat(id) { const u = need(); const c = DB.chats.find(x => x.id === id); if (!c) return null;
      (c.read ||= {})[u.id] = Date.now(); save(); return chatView(c, u); },
    async sendMessage(id, text) { const u = need(); const c = DB.chats.find(x => x.id === id); const p = proteger(text);
      if (/urgente/i.test(text) && c.clientId === u.id) c.urgent = true;
      // Números enviados en partes (987 / 654 / 321): se suman los mensajes cortos recientes del mismo remitente
      if (!p.oculto && window.digitosSueltos) { const d0 = window.digitosSueltos(p.texto);
        if (d0) { const prev = []; let tot = d0, vistos = 0;
          for (let k = c.msgs.length - 1; k >= 0 && vistos < 8; k--) { const m = c.msgs[k]; if (Date.now() - m.ts > 15 * 60e3) break; if (m.from !== u.id || m.kind !== 'text') continue;
            vistos++; const d = window.digitosSueltos(m.text); if (d) { tot += d; prev.push(m); } }
          if (tot >= 7) { prev.forEach(m => { m.text = '[dato de contacto oculto]'; }); p.texto = '[dato de contacto oculto]'; p.oculto = true; } } }
      pushMsg(c, u.id, 'text', p.texto);
      if (p.oculto) { const st = ((DB.strikes ||= {})[u.id] = ((DB.strikes || {})[u.id] || 0) + 1);
        pushMsg(c, 'sistema', 'system', st >= 3 ? 'SaveDay ocultó otro dato de contacto. Compartir teléfonos o redes va contra las reglas y puede suspender tu cuenta.' : 'SaveDay ocultó un dato de contacto. Coordinen todo por este chat: así la cita queda protegida.'); }
      const otro = c.clientId === u.id ? c.providerId : c.clientId;
      if (!esSeed(otro)) notificar(otro, { icon: 'chat', title: `Nuevo mensaje de ${u.name.split(' ')[0]}`, text: p.texto.slice(0, 60), chatId: c.id });
      save(); if (c.clientId === u.id) autoRespuesta(c); return { oculto: p.oculto }; },
    async sendPhoto(id, dataUrl, caption) { const u = need(); const c = DB.chats.find(x => x.id === id); const key = uid();
      fotoGuardar(key, dataUrl); pushMsg(c, u.id, 'image', caption ? proteger(caption).texto : '', { key });
      const otro = c.clientId === u.id ? c.providerId : c.clientId;
      if (!esSeed(otro)) notificar(otro, { icon: 'img', title: `${u.name.split(' ')[0]} envió una foto`, text: 'Toca para verla', chatId: c.id });
      else if (c.clientId === u.id) setTimeout(() => { const s = DB.services.find(x => x.id === c.serviceId); if (!s) return;
        const yaCotizo = c.msgs.some(m => m.kind === 'quote' && m.data.status === 'pendiente');
        pushMsg(c, c.providerId, 'text', yaCotizo ? 'Gracias por la foto, con eso confirmo la cotización que te pasé.' : 'Gracias por la foto, ya veo el problema. Te paso mi cotización:');
        if (!yaCotizo) { const monto = /hora/.test(s.unit) ? s.price * 2 : s.price || 60; pushMsg(c, c.providerId, 'quote', null, { amount: monto, detail: `${s.sub}. Según la foto, incluye revisión y mano de obra.`, status: 'pendiente' });
          notificar(c.clientId, { icon: 'quote', title: `Nueva cotización de ${s.name.split(' ')[0]}`, text: `S/ ${monto} · ${s.sub}`, chatId: c.id }); }
        save(); }, 1800);
      save(); },
    async sendQuote(id, q) { const u = need(); const c = DB.chats.find(x => x.id === id);
      pushMsg(c, u.id, 'quote', null, { amount: +q.amount, detail: q.detail, status: 'pendiente' });
      notificar(c.clientId, { icon: 'quote', title: `Nueva cotización de ${u.name.split(' ')[0]}`, text: `S/ ${q.amount}`, chatId: c.id });
      if (c.needId) { const n = DB.needs.find(x => x.id === c.needId); if (n) n.quotes = (n.quotes || 0) + 1; }
      save(); },
    async answerQuote(chatId, msgId, ok) { const c = DB.chats.find(x => x.id === chatId); const m = c.msgs.find(x => x.id === msgId);
      if (ok && c.needId) { const n = DB.needs.find(x => x.id === c.needId); if (n && n.status === 'abierta') return API.chooseQuote(c.needId, chatId, msgId); }
      m.data.status = ok ? 'aceptada' : 'rechazada'; pushMsg(c, 'sistema', 'system', ok ? 'Cotización aceptada. Elige la fecha para reservar.' : 'La cotización no fue aceptada.'); save(); },
    async createBooking(b) { const u = need(); const s = DB.services.find(x => x.id === b.serviceId);
      let chatId = b.chatId; if (!chatId) chatId = await API.openChat(b.serviceId);
      const c = DB.chats.find(x => x.id === chatId);
      if (DB.bookings.some(x => x.providerId === s.providerId && x.date === b.date && x.slot === b.slot && b.slot !== 'Cualquier hora' && ['pendiente','confirmada','en_camino','llego'].includes(x.status))) throw new Error('Esa franja ya está tomada. Elige otra hora.');
      const bk = { id: uid(), chatId, clientId: u.id, providerId: s.providerId, serviceId: s.id, date: b.date, slot: b.slot, hours: b.hours, desc: b.desc, total: b.total, status: 'pendiente', ts: Date.now(), dist: b.dist || (u.dist || 'Miraflores'), hist: [{ st: 'pendiente', ts: Date.now() }] };
      DB.bookings.push(bk); pushMsg(c, u.id, 'booking', null, { id: bk.id });
      if (esSeed(s.providerId)) { // proveedor de ejemplo: confirma, sale y llega solo
        setTimeout(() => { cambiar(bk, 'confirmada', null, s.providerId); pushMsg(c, s.providerId, 'text', /^Ahora/.test(b.slot) ? '¡Listo! Confirmado, ya me alisto para salir.' : `¡Listo! Confirmo para el ${fechaCorta(b.date)} de ${b.slot}. Te aviso cuando salga.`);
          notificar(u.id, { icon: 'cal', title: `${s.name.split(' ')[0]} confirmó tu cita`, text: `${fechaCorta(b.date)} · ${b.slot} · S/ ${b.total}`, chatId }); save(); }, 3000);
        setTimeout(() => { if (bk.status !== 'confirmada') return; API._viaje(bk, 'inicia'); notificar(u.id, { icon: 'truck', title: `${s.name.split(' ')[0]} va en camino`, text: 'Síguelo en tiempo real', bookingId: bk.id }); save(); }, 9000);
      } else notificar(s.providerId, { icon: 'cal', title: 'Nueva cita por confirmar', text: `${u.name} · ${fechaCorta(b.date)} · ${b.slot}`, chatId, bookingId: bk.id });
      save(); return { id: bk.id, chatId }; },
    _viaje(bk, paso) { const c = DB.chats.find(x => x.id === bk.chatId);
      if (paso === 'inicia') { const de = GEO_DEMO[(DB.services.find(x => x.id === bk.serviceId) || {}).dist] || [-12.10, -77.00], a = GEO_DEMO[bk.dist] || [-12.12, -77.03];
        bk.trip = { de, a, start: Date.now(), dur: esSeed(bk.providerId) ? 60e3 : 0, km: Math.round(Math.hypot((de[0]-a[0]) * 111, (de[1]-a[1]) * 108) * 10) / 10 }; cambiar(bk, 'en_camino', null, bk.providerId);
        if (c) pushMsg(c, 'sistema', 'system', 'Va en camino. Puedes seguir su llegada en Cotizaciones › Citas.'); }
      if (paso === 'llega') { cambiar(bk, 'llego', null, bk.providerId); if (c) pushMsg(c, 'sistema', 'system', 'Llegó al lugar. Cuando terminen, cualquiera de los dos puede marcar "Trabajo terminado".');
        notificar(bk.clientId, { icon: 'pin', title: 'Llegó a tu domicilio', text: (DB.services.find(x => x.id === bk.serviceId) || {}).name || '', bookingId: bk.id }); } },
    async updateBooking(id, status) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b) return;
      if (status === 'confirmada') { if (u.id !== b.providerId) throw new Error('Solo quien ofrece el servicio confirma');
        const fee = Math.round(b.total * C.COMISION * 100) / 100, w = wallet(u.id);
        if (w.saldo < fee) throw new Error(`Necesitas S/ ${fee.toFixed(2)} de saldo para confirmar (7% de S/ ${b.total}). Recarga tu saldo.`);
        mover(u.id, -fee, `Retención 7% · cita del ${fechaCorta(b.date)}`, 'retencion'); w.retenido = Math.round((w.retenido + fee) * 100) / 100; b.fee = fee; b.feeStatus = 'retenida'; }
      cambiar(b, status);
      const c = DB.chats.find(x => x.id === b.chatId); if (c) pushMsg(c, 'sistema', 'system', status === 'confirmada' ? 'Cita confirmada.' : 'La cita no se pudo atender. Elige otra fecha.');
      notificar(b.clientId === u.id ? b.providerId : b.clientId, { icon: 'cal', title: status === 'confirmada' ? 'Cita confirmada' : 'Cita no disponible', text: fechaCorta(b.date) + ' · ' + b.slot, chatId: b.chatId, bookingId: b.id }); save(); },
    async startTrip(id) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b || u.id !== b.providerId) return; API._viaje(b, 'inicia');
      notificar(b.clientId, { icon: 'truck', title: `${u.name.split(' ')[0]} va en camino`, text: 'Síguelo en tiempo real', bookingId: b.id }); save(); },
    async updateLocation(id, lat, lng) { const b = DB.bookings.find(x => x.id === id); if (b && b.trip) { b.trip.pos = [lat, lng]; b.trip.posTs = Date.now(); save(); } },
    async arrived(id) { const b = DB.bookings.find(x => x.id === id); if (!b) return; API._viaje(b, 'llega'); save(); },
    async trackBooking(id) { const b = DB.bookings.find(x => x.id === id); if (!b || !b.trip) return null; const t = b.trip;
      if (t.pos) return { pos: t.pos, de: t.de, a: t.a, progress: null, eta: null, km: t.km };
      const pr = t.dur ? Math.min(1, (Date.now() - t.start) / t.dur) : 0;
      if (pr >= 1 && b.status === 'en_camino') { API._viaje(b, 'llega'); save(); }
      return { pos: [t.de[0] + (t.a[0] - t.de[0]) * pr, t.de[1] + (t.a[1] - t.de[1]) * pr], de: t.de, a: t.a, progress: pr, eta: Math.max(0, Math.round((1 - pr) * Math.max(6, t.km * 3))), km: t.km }; },
    async finishBooking(id, auto) { const b = DB.bookings.find(x => x.id === id); if (!b || ['terminada', 'cancelada', 'rechazada'].includes(b.status)) return;
      const u = auto ? null : need(); cambiar(b, 'terminada'); b.auto = !!auto; b.finishedBy = u ? u.id : 'auto';
      if (b.feeStatus === 'retenida') { const w = wallet(b.providerId); w.retenido = Math.round((w.retenido - b.fee) * 100) / 100; b.feeStatus = 'cobrada'; w.movs.unshift({ ts: Date.now(), monto: 0, txt: `Comisión cobrada S/ ${b.fee.toFixed(2)} · trabajo terminado`, tipo: 'cobro' }); }
      const hechos = DB.bookings.filter(x => x.providerId === b.providerId && x.status === 'terminada').length;
      const meta = (C.METAS || []).find(m => m.n === hechos);
      if (meta && !esSeed(b.providerId)) ((DB.logros ||= {})[b.providerId] ||= {})[meta.n] = Date.now();
      const rf = (DB.referidos || []).find(r => r.invitado === b.providerId && !r.pagado);
      if (rf && hechos >= 1) { rf.pagado = Date.now(); mover(rf.invita, 5, 'Bono por invitar a alguien que terminó su primer trabajo', 'bono'); notificar(rf.invita, { icon: 'trophy', title: '¡Ganaste S/ 5 por invitar!', text: 'Tu invitado terminó su primer trabajo' }); }
      if (meta && !esSeed(b.providerId)) { mover(b.providerId, meta.bono, `Bono por ${meta.n} trabajos terminados`, 'bono'); notificar(b.providerId, { icon: 'trophy', title: `¡Llegaste a ${meta.n} trabajos terminados!`, text: `Te regalamos S/ ${meta.bono} de saldo`, bookingId: b.id }); }
      const c = DB.chats.find(x => x.id === b.chatId); if (c) pushMsg(c, 'sistema', 'system', auto ? 'La cita se cerró sola como terminada (pasaron 2 días sin que nadie la cerrara).' : 'Trabajo terminado. ¡Califiquen la experiencia!');
      [b.clientId, b.providerId].filter(x => !u || x !== u.id).forEach(x => notificar(x, { icon: 'star', title: 'Trabajo terminado', text: 'Califica cómo te fue', bookingId: b.id }));
      save(); },
    async cancelBooking(id, motivo) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b || ['terminada', 'cancelada'].includes(b.status)) return;
      if (!motivo || motivo.trim().length < 3) throw new Error('Escribe el motivo de la cancelación');
      cambiar(b, 'cancelada'); b.cancelBy = u.id === b.providerId ? 'proveedor' : 'cliente'; b.cancelUser = u.id; b.cancelReason = motivo.trim();
      if (b.feeStatus === 'retenida') { const w = wallet(b.providerId); w.retenido = Math.round((w.retenido - b.fee) * 100) / 100; mover(b.providerId, b.fee, `Devolución de retención · cita cancelada`, 'devolucion'); b.feeStatus = 'devuelta'; }
      const cc = ((DB.cancels ||= {})[u.id] ||= { cliente: 0, proveedor: 0 }); cc[b.cancelBy]++;
      const c = DB.chats.find(x => x.id === b.chatId); if (c) pushMsg(c, 'sistema', 'system', `Cita cancelada por ${b.cancelBy === 'proveedor' ? 'quien ofrece el servicio' : 'el cliente'}. Motivo: ${b.cancelReason}`);
      notificar(u.id === b.clientId ? b.providerId : b.clientId, { icon: 'x', title: 'Cita cancelada', text: b.cancelReason, bookingId: b.id }); save(); },
    async userStats(uid) { const id = uid || (me() || {}).id; const bs = DB.bookings;
      const hechos = bs.filter(b => b.status === 'terminada' && b.providerId === id).length, contratados = bs.filter(b => b.status === 'terminada' && b.clientId === id).length;
      const cc = (DB.cancels || {})[id] || { cliente: 0, proveedor: 0 };
      const comoProv = bs.filter(b => b.providerId === id && b.status !== 'pendiente').length, comoCli = bs.filter(b => b.clientId === id).length;
      const sig = (C.METAS || []).find(m => m.n > hechos);
      return { hechos, contratados, cancelaProv: cc.proveedor, cancelaCli: cc.cliente, tasaProv: comoProv ? Math.round(cc.proveedor / comoProv * 100) : 0, tasaCli: comoCli ? Math.round(cc.cliente / comoCli * 100) : 0,
        meta: sig ? { n: sig.n, bono: sig.bono, faltan: sig.n - hechos } : null, strikes: ((DB.strikes || {})[id] || 0),
        ...(() => { const qs = DB.chats.filter(c => c.providerId === id).flatMap(c => c.msgs.filter(m => m.kind === 'quote')); const ac = qs.filter(m => m.data.status === 'aceptada').length;
          return { cotEnviadas: qs.length, cotAceptadas: ac, tasaCot: qs.length ? Math.round(ac / qs.length * 100) : null }; })() }; },
    async cancelStats() { const ids = new Set([...Object.keys(DB.cancels || {}), ...Object.keys(DB.strikes || {})]);
      return [...ids].map(id => { const u = Object.values(DB.users).find(x => x.id === id) || {}; const cc = (DB.cancels || {})[id] || { cliente: 0, proveedor: 0 };
        return { id, name: u.name || id, cancelaCli: cc.cliente, cancelaProv: cc.proveedor, strikes: (DB.strikes || {})[id] || 0 }; }); },
    async myBookings() { const u = need(); cerrarVencidas();
      return DB.bookings.filter(b => b.clientId === u.id || b.providerId === u.id).sort((a, b) => b.ts - a.ts).map(b => { const c = DB.chats.find(x => x.id === b.chatId);
        const rc = (DB.reclamos || []).filter(r => r.bookingId === b.id)[0] || null; const fin = (b.hist || []).filter(h => h.st === 'terminada').pop();
        return { ...b, reclamo: rc, finTs: fin ? fin.ts : null, iAmProvider: b.providerId === u.id, rated: !!((DB.rated ||= {})[u.id + b.id]), other: b.clientId === u.id ? personaSvc(DB.services.find(x => x.id === b.serviceId)) : otroCliente(c || { clientId: b.clientId }) }; }); },
    async rateBooking(id, r) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b) return; (DB.rated ||= {})[u.id + b.id] = r;
      if (b.clientId === u.id) { const s = DB.services.find(x => x.id === b.serviceId); if (s && r.rating) { s.n++; s.rating = Math.round(((s.rating * (s.n - 1)) + r.rating) / s.n * 10) / 10; (DB.reviews[s.providerId] ||= []).unshift({ author: u.name.split(' ')[0] + ' ' + u.name.split(' ')[1]?.[0] + '.', rating: r.rating, tags: r.tags || [], comment: r.comment || '', date: new Date().toISOString().slice(0, 10) }); } }
      save(); },
    async createNeed(n) { const u = need();
      const fotos = (n.photos || (n.photo ? [n.photo] : [])).slice(0, 3).map(url => { const k = uid(); fotoGuardar(k, url); return k; });
      const nd = { id: uid(), clientId: u.id, cat: n.cat, sub: n.sub, desc: n.desc, budget: n.budget, when: n.when, date: n.date || null, slot: n.slot || '', whenKey: n.whenKey || null, urgent: !!n.urgent, dist: n.dist, lat: n.lat || null, lng: n.lng || null,
        fotoKeys: fotos, fotoKey: fotos[0] || null, audioKey: n.audio ? (k => (fotoGuardar(k, n.audio), k))(uid()) : null, ts: Date.now(), status: 'abierta', quotes: 0, chosenChat: null };
      DB.needs.unshift(nd);
      DB.services.filter(s => s.cat === n.cat && s.providerId !== u.id && !esSeed(s.providerId)).forEach(s => notificar(s.providerId, { icon: 'quote', title: `Nueva solicitud: ${n.sub}`, text: `${n.dist} · ${n.when}. Envía tu cotización`, needId: nd.id }));
      save();
      const lejos = s => { const a = GEO_DEMO[s.dist], b = GEO_DEMO[n.dist]; return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 9; };
      const urg = /^Ahora/.test(n.when || ''), CU = (window.SAVEDAY_CONFIG || {}).URGENTE || {};
      const kmN = s => { const a = GEO_DEMO[s.dist], b = GEO_DEMO[n.dist]; return a && b ? Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 108) : 999; };
      const etaN = s => Math.min(45, Math.max(10, Math.round((8 + kmN(s) * 3) / 5) * 5));
      // En una urgencia solo responden personas del mismo servicio que de verdad están cerca
      const cands = DB.services.filter(s => s.active && s.cat === n.cat && s.providerId !== u.id && esSeed(s.providerId) && (!urg || (s.sub === n.sub && kmN(s) <= (CU.RADIO_MAX_KM || 15))))
        .sort((a, b) => ((b.sub === n.sub) - (a.sub === n.sub)) || (pri13(b, n) - pri13(a, n)) || (lejos(a) - lejos(b))).slice(0, 3);
      cands.forEach((s, k) => setTimeout(() => {
        if (nd.status !== 'abierta') return;
        const c = { id: uid(), clientId: u.id, providerId: s.providerId, serviceId: s.id, needId: nd.id, needSub: n.sub, urgent: nd.urgent, msgs: [], read: {}, updated: Date.now() };
        DB.chats.push(c);
        pushMsg(c, 'sistema', 'system', `Solicitud: ${n.sub} · ${n.dist} · ${n.when}${nd.slot ? ' · ' + nd.slot : ''}`);
        fotos.forEach((key, x) => pushMsg(c, u.id, 'image', x ? '' : (n.desc || ''), { key }));
        if (!fotos.length) pushMsg(c, u.id, 'text', n.desc || '');
        pushMsg(c, s.providerId, 'text', `Hola, vi tu solicitud. ${nd.urgent ? 'Puedo ir hoy mismo.' : 'Tengo disponibilidad esta semana.'}`);
        const ahora = /^Ahora/.test(n.when || ''); const monto = Math.round((/hora/.test(s.unit) ? s.price * 2 : s.price || 60) * [1, 1.12, 0.92][k] * (ahora ? 1 + ((((window.SAVEDAY_CONFIG || {}).URGENTE) || {}).RECARGO || 0) : 1));
        pushMsg(c, s.providerId, 'quote', null, { amount: monto, detail: (ahora ? `Urgencia: llego en ${etaN(s)} min. ` : '') + [`${n.sub}. Reviso el problema y te confirmo si hace falta material.`, `${n.sub}. Incluye materiales básicos y garantía de 30 días.`, `${n.sub}. Precio por el trabajo completo; puedo ir ${nd.urgent ? 'hoy' : 'mañana'}.`][k], status: 'pendiente' });
        nd.quotes = (nd.quotes || 0) + 1;
        notificar(u.id, { icon: 'quote', title: `Cotización de ${s.name.split(' ')[0]}`, text: `S/ ${monto} · ${n.sub}`, chatId: c.id, needId: nd.id });
        save(); }, /^Ahora/.test(n.when || '') ? 12000 + k * 5000 : 2500 + k * 2200));
      return nd.id; },
    async myNeeds() { const u = need();
      return DB.needs.filter(n => n.clientId === u.id).map(n => ({ ...n, quotes: DB.chats.filter(c => c.needId === n.id && c.msgs.some(m => m.kind === 'quote')).length,
        foto: fotoLeer({ key: n.fotoKey }), audioUrl: n.audioKey ? fotoLeer({ key: n.audioKey }) : null })); },
    async needQuotes(needId) { const u = need();
      return DB.chats.filter(c => c.needId === needId && c.clientId === u.id).map(c => { const q = [...c.msgs].reverse().find(m => m.kind === 'quote'); if (!q) return null;
        return { chatId: c.id, msgId: q.id, serviceId: c.serviceId, amount: q.data.amount, detail: q.data.detail, status: q.data.status, when: cuando(q.ts) }; }).filter(Boolean)
        .sort((a, b) => a.amount - b.amount); },
    async chooseQuote(needId, chatId, msgId) { const u = need(); const n = DB.needs.find(x => x.id === needId && x.clientId === u.id); if (!n) return;
      DB.chats.filter(c => c.needId === needId).forEach(c => { const q = [...c.msgs].reverse().find(m => m.kind === 'quote');
        if (c.id === chatId) { if (q) q.data.status = 'aceptada'; pushMsg(c, 'sistema', 'system', n.urgent ? 'Elegiste esta cotización.' : 'Elegiste esta cotización. Ahora elige la fecha para reservar.'); }
        else { if (q && q.data.status === 'pendiente') q.data.status = 'rechazada'; pushMsg(c, 'sistema', 'system', 'El cliente eligió otra propuesta. ¡Gracias por cotizar!');
          (c.read ||= {})[u.id] = Date.now(); DB.notis = (DB.notis || []).filter(x => !(x.uid === u.id && x.chatId === c.id)); }   // sus avisos ya no le sirven al cliente
        c.msgs.forEach(m => { if (m.kind === 'counter' && m.data.status === 'pendiente') m.data.status = c.id === chatId ? 'reemplazada' : 'rechazada'; });
        if (!esSeed(c.providerId)) notificar(c.providerId, c.id === chatId ? { icon: 'trophy', title: `¡${u.name.split(' ')[0]} eligió tu cotización!`, text: n.sub, chatId: c.id } : { icon: 'quote', title: 'El cliente eligió otra propuesta', text: n.sub, chatId: c.id }); });
      n.status = 'cerrada'; n.chosenChat = chatId; save(); },
    async closeNeed(needId) { const u = need(); const n = DB.needs.find(x => x.id === needId && x.clientId === u.id); if (!n) return;
      n.status = 'cerrada'; DB.chats.filter(c => c.needId === needId).forEach(c => pushMsg(c, 'sistema', 'system', 'El cliente cerró esta solicitud.')); save(); },
    async openNeeds() { return (await API.providerNeeds()).filter(n => n.status === 'abierta' && !n.myQuote); },
    async providerNeeds() { const u = need(); const mis = DB.services.filter(s => s.providerId === u.id); const cats = new Set(mis.map(s => s.cat));
      const visto = (DB.seenNeeds ||= {})[u.id] || 0; const base = GEO_DEMO[(mis[0] || {}).dist];
      const zonas = (DB.zonas || {})[u.id] || [];
      const atiende = n => zonas.length ? zonas.includes(n.dist) : (() => { const a = GEO_DEMO[(mis[0] || {}).dist], b = GEO_DEMO[n.dist]; return !a || !b || Math.hypot((a[0]-b[0]) * 111, (a[1]-b[1]) * 108) <= 10; })();
      return DB.needs.filter(n => n.clientId !== u.id && cats.has(n.cat) && !bloqueado(u.id, n.clientId) && (DB.chats.some(c => c.needId === n.id && c.providerId === u.id) || atiende(n))).map(n => {
        const chats = DB.chats.filter(c => c.needId === n.id); const mio = chats.find(c => c.providerId === u.id);
        const q = mio && [...mio.msgs].reverse().find(m => m.kind === 'quote');
        const g = GEO_DEMO[n.dist]; const km = base && g ? Math.round(Math.hypot((base[0]-g[0]) * 111, (base[1]-g[1]) * 108) * 10) / 10 : null;
        return { ...n, clientInfo: n.clientInfo || personaCliente(n.clientId), quotesCount: chats.filter(c => c.msgs.some(m => m.kind === 'quote')).length + (n.otherQuotes || 0), maxQuotes: 5,
          fotos: [...(n.fotoSrc || []), ...(n.fotoKeys || (n.fotoKey ? [n.fotoKey] : [])).map(k => fotoLeer({ key: k }))].filter(Boolean), audioUrl: n.audioKey ? fotoLeer({ key: n.audioKey }) : null, km, nueva: n.ts > visto && !mio,
          when2: hace(n.ts), myQuote: q ? { amount: q.data.amount, detail: q.data.detail, status: n.chosenChat ? (n.chosenChat === mio.id ? 'elegida' : 'no elegida') : q.data.status === 'rechazada' ? 'no elegida' : 'pendiente', chatId: mio.id } : null,
          chatId: mio ? mio.id : null };
      }).sort((a, b) => (b.status === 'abierta') - (a.status === 'abierta') || b.ts - a.ts); },
    async markNeedsSeen() { const u = me(); if (!u) return; (DB.seenNeeds ||= {})[u.id] = Date.now(); save(); },
    async markQuotesSeen() { const u = me(); if (!u) return; (DB.seenQuotes ||= {})[u.id] = Date.now(); save(); },
    async quoteNeed(needId, q) { const u = need(); const n = DB.needs.find(x => x.id === needId); if (!n || n.status !== 'abierta') throw new Error('Esta solicitud ya está cerrada');
      const ya = DB.chats.filter(c => c.needId === needId && c.msgs.some(m => m.kind === 'quote')).length + (n.otherQuotes || 0);
      if (ya >= 5 && !DB.chats.some(c => c.needId === needId && c.providerId === u.id)) throw new Error('Esta solicitud ya recibió 5 cotizaciones');
      const chatId = await API.chatForNeed(needId); await API.sendQuote(chatId, q);
      const c = DB.chats.find(x => x.id === chatId);
      if (esSeed(n.clientId)) { // cliente de ejemplo: responde y, en el demo, elige tu propuesta
        setTimeout(() => { pushMsg(c, n.clientId, 'text', '¡Gracias! Déjame comparar con las otras propuestas.'); save(); }, 2500);
        setTimeout(() => { if (n.status !== 'abierta') return; const m = [...c.msgs].reverse().find(x => x.kind === 'quote'); if (m) m.data.status = 'aceptada';
          n.status = 'cerrada'; n.chosenChat = c.id; pushMsg(c, 'sistema', 'system', 'El cliente eligió tu cotización. Coordinen la fecha para reservar.');
          pushMsg(c, n.clientId, 'text', `Te elijo a ti 🙂 ¿Puedes ${n.slot ? 'en la ' + n.slot.toLowerCase() : 'esta semana'}?`);
          // El cliente de ejemplo agenda la cita para mañana: el proveedor debe confirmarla (se retiene el 7%)
          const d1 = new Date(); d1.setHours(12, 0, 0, 0); d1.setDate(d1.getDate() + 1); const fecha = d1.toISOString().slice(0, 10);
          const bk = { id: uid(), chatId: c.id, clientId: n.clientId, providerId: u.id, serviceId: c.serviceId, date: fecha, slot: (C.HORAS || []).includes(n.slot) ? n.slot : '3 – 5 pm', hours: 1, desc: n.desc, total: +q.amount, status: 'pendiente', ts: Date.now(), dist: n.dist, hist: [{ st: 'pendiente', ts: Date.now() }] };
          DB.bookings.push(bk); pushMsg(c, n.clientId, 'booking', null, { id: bk.id });
          notificar(u.id, { icon: 'trophy', title: `¡${(n.clientInfo || {}).name ? n.clientInfo.name.split(' ')[0] : 'El cliente'} eligió tu cotización!`, text: `Confirma la cita de mañana · S/ ${q.amount}`, bookingId: bk.id }); save(); }, 8000);
      }
      return chatId; },
    async chatForNeed(needId) { const u = need(); const n = DB.needs.find(x => x.id === needId);
      const s = DB.services.find(x => x.providerId === u.id && x.cat === n.cat) || DB.services.find(x => x.providerId === u.id);
      let c = DB.chats.find(x => x.needId === needId && x.providerId === u.id);
      if (!c) { c = { id: uid(), clientId: n.clientId, clientInfo: n.clientInfo, providerId: u.id, serviceId: s.id, needId, needSub: n.sub, urgent: n.urgent, msgs: [], read: {}, updated: Date.now() };
        pushMsg(c, 'sistema', 'system', `Solicitud: ${n.sub} · ${n.dist} · ${n.desc}`); (n.fotoSrc || []).forEach(src => pushMsg(c, n.clientId, 'image', '', { src })); (n.fotoKeys || (n.fotoKey ? [n.fotoKey] : [])).forEach(key => pushMsg(c, n.clientId, 'image', '', { key })); DB.chats.push(c); save(); }
      return c.id; },
    async listWorks(serviceId) { const u = me();
      return DB.works.filter(w => !serviceId || w.serviceId === serviceId).sort((a, b) => b.ts - a.ts)
        .map(w => ({ ...w, img: w.img || files['work' + w.id] || null, when: cuando(w.ts), liked: !!(u && (DB.likes[w.id] || []).includes(u.id)), likes: (w.likes || 0) + (DB.likes[w.id] || []).length })); },
    async addWork({ title, img }) { const u = need(); const s = DB.services.find(x => x.providerId === u.id); if (!s) throw new Error('Primero publica tu anuncio');
      const w = { id: uid(), serviceId: s.id, providerId: u.id, cat: s.cat, title, img: null, ts: Date.now(), likes: 0 };
      if (img) files['work' + w.id] = img; DB.works.unshift(w); save(); },
    async likeWork(id) { const u = need(); const l = (DB.likes[id] ||= []); const i = l.indexOf(u.id); if (i >= 0) l.splice(i, 1); else l.push(u.id); save();
      const w = DB.works.find(x => x.id === id); return { liked: i < 0, likes: (w.likes || 0) + l.length }; },
    async notifications() { const u = need(); return (DB.notis || []).filter(n => n.uid === u.id).slice(0, 30).map(n => ({ ...n, when: cuando(n.ts) })); },
    async markNotificationsRead() { const u = me(); if (!u) return; (DB.notis || []).forEach(n => { if (n.uid === u.id) n.read = true; }); save(); }
  });
  const _reset = window.API.reset; window.API.reset = async () => { await _reset(); v6seed(); };
  // ==== /v6 demo ====

  // ==== v12 demo: reclamos, zonas, horario, bloqueos, referidos, logros, comprobantes, Google ====
  function bloqueado(a, b){ const L = DB.bloqueos || []; return L.some(x => (x.u === a && x.b === b) || (x.u === b && x.b === a)); }
  const DIAS_TXT = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  const horaN = t => { const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|m)?/i.exec(t || ''); if (!m) return null; let h = +m[1]; if ((m[3] || '').toLowerCase() === 'pm' && h < 12) h += 12; return h; };
  Object.assign(window.API, {
    // Reclamos
    async openClaim(bookingId, motivo, detalle) { const u = need(); const b = DB.bookings.find(x => x.id === bookingId); if (!b) return;
      if ((DB.reclamos ||= []).some(r => r.bookingId === bookingId && r.por === u.id)) throw new Error('Ya enviaste un reclamo por esta cita');
      if (b.status === 'terminada' && Date.now() - ((b.hist || []).slice(-1)[0] || {}).ts > 72 * 36e5) throw new Error('Pasó el plazo para reclamar (72 horas)');
      const r = { id: uid(), bookingId, por: u.id, rol: u.id === b.clientId ? 'cliente' : 'proveedor', motivo, detalle: window.protegerTexto ? window.protegerTexto(detalle || '').texto : detalle, estado: 'abierto', ts: Date.now() };
      DB.reclamos.unshift(r); const c = DB.chats.find(x => x.id === b.chatId);
      if (c) pushMsg(c, 'sistema', 'system', 'Se abrió un reclamo sobre esta cita. El equipo de SaveDay lo revisará y la comisión queda congelada hasta resolverlo.');
      notificar(u.id === b.clientId ? b.providerId : b.clientId, { icon: 'shield', title: 'Abrieron un reclamo sobre tu cita', text: CLAIM_TXT[motivo] || motivo, bookingId }); save(); return r.id; },
    async claims() { return (DB.reclamos || []).map(r => { const b = DB.bookings.find(x => x.id === r.bookingId) || {}; const s = DB.services.find(x => x.id === b.serviceId) || {};
      const quien = Object.values(DB.users).find(x => x.id === r.por) || {}; return { ...r, cita: { fecha: b.date, slot: b.slot, total: b.total, status: b.status, proveedor: s.name, sub: s.sub }, autor: quien.name || 'Usuario' }; }); },
    async resolveClaim(id, favor, nota) { const r = (DB.reclamos || []).find(x => x.id === id); if (!r) return; const b = DB.bookings.find(x => x.id === r.bookingId);
      r.estado = favor === 'cliente' ? 'a_favor_cliente' : 'a_favor_proveedor'; r.nota = nota; r.resuelto = Date.now();
      if (favor === 'cliente' && b) {
        if (['retenida','cobrada'].includes(b.feeStatus)) { const w = wallet(b.providerId); if (b.feeStatus === 'retenida') w.retenido = Math.round((w.retenido - b.fee) * 100) / 100;
          mover(b.providerId, b.fee, 'Devolución por reclamo resuelto', 'devolucion'); b.feeStatus = 'devuelta'; }
        if (b.status !== 'cancelada') { cambiar(b, 'cancelada', 'Reclamo resuelto a favor del cliente', 'sistema'); b.cancelReason = 'Reclamo: ' + (nota || CLAIM_TXT[r.motivo]); b.cancelBy = 'proveedor'; } }
      else if (favor === 'proveedor' && b && b.status !== 'terminada') await API.finishBooking(b.id, true);
      [b.clientId, b.providerId].forEach(x => notificar(x, { icon: 'shield', title: 'Reclamo resuelto', text: favor === 'cliente' ? 'A favor del cliente' : 'A favor de quien ofrece el servicio', bookingId: b.id })); save(); },
    async bookingClaims(bookingId) { return (DB.reclamos || []).filter(r => r.bookingId === bookingId); },
    // Historial de la cita
    async bookingEvents(id) { const b = DB.bookings.find(x => x.id === id); if (!b) return [];
      return (b.hist || []).map(h => ({ estado: h.st, ts: h.ts, nota: h.nota, por: h.por === b.providerId ? 'proveedor' : h.por === b.clientId ? 'cliente' : 'sistema' })); },
    // Zonas que atiende
    async myZones() { const u = need(); return (DB.zonas || {})[u.id] || []; },
    async setZones(lista) { const u = need(); (DB.zonas ||= {})[u.id] = [...new Set(lista)]; save(); },
    // Horario semanal y franjas tomadas
    async availability(providerId) { const id = providerId || need().id; const h = (DB.horarios || {})[id]; if (h) return h;
      const s = DB.services.find(x => x.providerId === id) || {}; const p = String(s.hours || '8 am – 6 pm').split(/[–-]/); const a = horaN(p[0]) ?? 8, z = horaN(p[1]) ?? 18;
      return (s.days || [1,2,3,4,5,6]).map(d => ({ dia: d, desde: a, hasta: z })); },
    async setAvailability(rows) { const u = need(); (DB.horarios ||= {})[u.id] = rows.filter(r => r.hasta > r.desde);
      DB.services.filter(x => x.providerId === u.id).forEach(x => { x.days = [...new Set(rows.map(r => r.dia))]; }); save(); },
    async busySlots(providerId, fecha) { return DB.bookings.filter(b => b.providerId === providerId && b.date === fecha && ['pendiente','confirmada','en_camino','llego'].includes(b.status)).map(b => b.slot); },
    // Bloqueos
    async block(otherId) { const u = need(); if (!bloqueado(u.id, otherId) || !(DB.bloqueos || []).some(x => x.u === u.id && x.b === otherId)) (DB.bloqueos ||= []).push({ u: u.id, b: otherId, ts: Date.now() }); save(); },
    async unblock(otherId) { const u = need(); DB.bloqueos = (DB.bloqueos || []).filter(x => !(x.u === u.id && x.b === otherId)); save(); },
    async myBlocks() { const u = need(); return (DB.bloqueos || []).filter(x => x.u === u.id).map(x => { const s = DB.services.find(y => y.providerId === x.b); const c = Object.values(DB.users).find(y => y.id === x.b) || (DB.fans || []).find(f => f.id === x.b) || {};
      return { id: x.b, name: (s && s.name) || c.name || 'Usuario', seed: (s && s.seed) || c.seed || 1, g: (s && s.g) || c.g || 'x', age: (s && s.age) || c.age || 30, sub: s ? s.sub : 'Cliente' }; }); },
    // Referidos
    async myReferral() { const u = need(); const x = DB.users[Object.keys(DB.users).find(k => DB.users[k].id === u.id)]; if (x && !x.refCode) { x.refCode = (x.name || 'SD').replace(/[^a-z]/gi, '').slice(0, 4).toUpperCase() + Math.floor(10 + Math.random() * 89); save(); }
      const mios = (DB.referidos || []).filter(r => r.invita === u.id); return { code: x ? x.refCode : '', invitados: mios.length, pagados: mios.filter(r => r.pagado).length, ganado: mios.filter(r => r.pagado).length * 5, usado: (DB.referidos || []).some(r => r.invitado === u.id) }; },
    async useReferral(code) { const u = me(); if (!u) { try { localStorage.setItem('saveday.ref', code); } catch (e) {} return; }
      const inv = Object.values(DB.users).find(x => (x.refCode || '').toUpperCase() === String(code).trim().toUpperCase());
      if (!inv) throw new Error('Ese código no existe'); if (inv.id === u.id) throw new Error('No puedes usar tu propio código');
      if ((DB.referidos ||= []).some(r => r.invitado === u.id)) throw new Error('Ya usaste un código de invitación');
      DB.referidos.push({ invita: inv.id, invitado: u.id, ts: Date.now() }); save(); },
    // Metas y logros
    async achievements() { const u = need(); const L = (DB.logros || {})[u.id] || {}; const hechos = DB.bookings.filter(b => b.providerId === u.id && b.status === 'terminada').length;
      return (C.METAS || []).map(m => ({ ...m, alcanzado: L[m.n] || null, faltan: Math.max(0, m.n - hechos) })); },
    // Comprobantes de recargas
    async receipts() { const u = need(); return (DB.comprobantes || []).filter(c => c.userId === u.id); },
    // Categorías desde la base (en el demo se usan las de la app)
    async categories() { return null; },
    // Google (demo): crea o abre la cuenta con el nombre y correo que da Google
    async signInGoogleToken(perfil) { await wait(300); const email = String(perfil.email || '').toLowerCase(); if (!email) throw new Error('Google no compartió tu correo');
      let u = Object.values(DB.users).find(x => x.email === email);
      if (!u) { u = { id: uid(), email, password: null, name: perfil.name || email.split('@')[0], role: 'cliente', g: 'x', age: 30, seed: Math.floor(Math.random() * 1e5), photo: perfil.picture || null, google: true,
          refCode: Math.random().toString(36).slice(2, 8).toUpperCase() }; DB.users[u.id] = u; wallet(u.id);
        try { const ref = localStorage.getItem('saveday.ref'); if (ref) { DB.session = u.id; await API.useReferral(ref).catch(() => {}); } } catch (e) {} }
      else { u.google = true; if (perfil.picture) u.photo = perfil.picture; if (!u.name && perfil.name) u.name = perfil.name; }
      DB.session = u.id; save(); return pub(u); }
  });
  const CLAIM_TXT = { no_vino: 'No vino', llego_tarde: 'Llegó muy tarde', trabajo_incompleto: 'Trabajo incompleto o mal hecho', cobro_distinto: 'Cobró distinto a lo acordado', trato: 'Mal trato', otro: 'Otro problema' };
  // ==== /v12 demo ====

  // ==== v13 demo: hora exacta, ubicación exacta, prioridad por disponibilidad y negociación de precio ====
  const hN = (t, ref) => { const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|m\b)?/i.exec(t || ''); if (!m) return null; let h = +m[1]; const ap = (m[3] || ref || '').toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h; };
  const puede13 = (s, h, iso) => { if (h == null) return true; const p = String(s.hours || '').split(/[–-]/); const a = hN(p[0]), b = hN(p[1]);
    const okH = a == null || b == null || b <= a || (h >= a && h + 1 <= b); const okD = !iso || !Array.isArray(s.days) || !s.days.length || s.days.includes(new Date(iso + 'T12:00').getDay()); return okH && okD; };
  function pri13(s, n){ return (puede13(s, n.hora, n.date) ? 2 : 0) + (s.online ? 1 : 0); }
  const ultimo = (c, kind) => [...c.msgs].reverse().find(m => m.kind === kind);
  const _createNeed = API.createNeed, _providerNeeds = API.providerNeeds, _needQuotes = API.needQuotes, _chooseQuote = API.chooseQuote;
  Object.assign(window.API, {
    async createNeed(n) {
      // Prioridad (ver pri13): primero cotizan quienes pueden a esa hora y están en línea
      const id = await _createNeed(n);
      const nd = DB.needs.find(x => x.id === id); if (nd) { nd.hora = n.hora ?? null; nd.addr = n.addr || null; nd.budgetAmt = n.budgetAmt || null; save(); }
      return id; },
    async providerNeeds() { const u = need(); const L = await _providerNeeds(); const mis = DB.services.filter(s => s.providerId === u.id); const base = GEO_DEMO[(mis[0] || {}).dist];
      return L.map(n => { const raw = DB.needs.find(x => x.id === n.id) || {}; const mio = DB.chats.find(c => c.needId === n.id && c.providerId === u.id);
        const elegido = raw.chosenChat && mio && raw.chosenChat === mio.id;
        let km = n.km; if (raw.lat != null && base) km = Math.round(Math.hypot((base[0] - raw.lat) * 111, (base[1] - raw.lng) * 108) * 10) / 10;
        const ct = mio && ultimo(mio, 'counter'); const q = n.myQuote;
        return { ...n, km, hora: raw.hora ?? null, budgetAmt: raw.budgetAmt || null, lat: elegido ? raw.lat : undefined, lng: elegido ? raw.lng : undefined, addr: elegido ? raw.addr : undefined,
          myQuote: q ? { ...q, counter: ct && ct.ts > (ultimo(mio, 'quote') || {}).ts ? { amount: ct.data.amount, status: ct.data.status } : null } : null }; }); },
    async needQuotes(needId) { const u = need(); const L = await _needQuotes(needId);
      return L.map(q => { const c = DB.chats.find(x => x.id === q.chatId); const m = c.msgs.find(x => x.id === q.msgId) || {}; const ct = ultimo(c, 'counter');
        return { ...q, prev: (m.data || {}).prev || null, counter: ct && ct.ts > m.ts ? { amount: ct.data.amount, status: ct.data.status } : null }; }); },
    async sendQuote(id, q) { const u = need(); const c = DB.chats.find(x => x.id === id); if (!c) return;
      if (c.providerId !== u.id) throw new Error('Solo quien ofrece el servicio puede cotizar');
      const prev = ultimo(c, 'quote'); let anterior = null;
      if (prev && prev.data.status === 'pendiente') { prev.data.status = 'reemplazada'; anterior = prev.data.amount; }
      c.msgs.filter(m => m.kind === 'counter' && m.data.status === 'pendiente').forEach(m => { m.data.status = +m.data.amount === +q.amount ? 'aceptada' : 'respondida'; });
      pushMsg(c, u.id, 'quote', null, { amount: +q.amount, detail: q.detail, status: 'pendiente', prev: anterior && anterior !== +q.amount ? anterior : null });
      notificar(c.clientId, { icon: 'quote', title: anterior ? `${u.name.split(' ')[0]} te dio un nuevo precio` : `Nueva cotización de ${u.name.split(' ')[0]}`, text: `S/ ${q.amount}`, chatId: c.id });
      save(); },
    async sendCounter(id, { amount, note }) { const u = need(); const c = DB.chats.find(x => x.id === id); if (!c) return;
      if (c.clientId !== u.id) throw new Error('Solo el cliente puede proponer otro precio');
      const q = ultimo(c, 'quote'); if (!q || q.data.status !== 'pendiente') throw new Error('No hay una cotización pendiente para negociar');
      if (c.urgent && q.data.prev > q.data.amount) throw new Error('Ese ya es su último precio');
      if (c.urgent && +amount < Math.floor(q.data.amount * (1 - (((window.SAVEDAY_CONFIG || {}).URGENTE || {}).REBAJA_MAX || .15)))) throw new Error('En una urgencia solo puedes bajar un poco el precio');
      c.msgs.filter(m => m.kind === 'counter' && m.data.status === 'pendiente').forEach(m => { m.data.status = 'reemplazada'; });
      const nota = note ? proteger(note).texto : '';
      pushMsg(c, u.id, 'counter', null, { amount: +amount, note: nota, status: 'pendiente', quote: q.id });
      notificar(c.providerId, { icon: 'key', title: `${u.name.split(' ')[0]} propone otro precio`, text: `S/ ${amount} (cotizaste S/ ${q.data.amount})`, chatId: c.id });
      save();
      if (esSeed(c.providerId)) setTimeout(() => { const ct = ultimo(c, 'counter'); const qq = ultimo(c, 'quote'); if (!ct || ct.data.status !== 'pendiente' || !qq) return;
        const s = DB.services.find(x => x.id === c.serviceId) || { name: 'Proveedor' };
        if (+ct.data.amount >= qq.data.amount * (c.urgent ? .9 : .85)) { ct.data.status = 'aceptada'; qq.data.status = 'reemplazada';
          pushMsg(c, c.providerId, 'text', `Está bien, lo dejamos en S/ ${ct.data.amount}. 👍`);
          pushMsg(c, c.providerId, 'quote', null, { amount: +ct.data.amount, detail: qq.data.detail, status: 'pendiente', prev: qq.data.amount, acordado: true }); }
        else { const medio = Math.round((+ct.data.amount + qq.data.amount) / 2); ct.data.status = 'respondida'; qq.data.status = 'reemplazada';
          pushMsg(c, c.providerId, 'text', `Con S/ ${ct.data.amount} no me alcanza para los materiales. Te lo puedo dejar en S/ ${medio}.`);
          pushMsg(c, c.providerId, 'quote', null, { amount: medio, detail: qq.data.detail, status: 'pendiente', prev: qq.data.amount }); }
        notificar(c.clientId, { icon: 'quote', title: `${s.name.split(' ')[0]} respondió tu propuesta`, text: `Nuevo precio: S/ ${ultimo(c, 'quote').data.amount}`, chatId: c.id }); save(); }, 2200);
    },
    async answerCounter(id, msgId, ok) { const u = need(); const c = DB.chats.find(x => x.id === id); if (!c || c.providerId !== u.id) throw new Error('No autorizado');
      const ct = c.msgs.find(m => m.id === msgId && m.kind === 'counter'); if (!ct || ct.data.status !== 'pendiente') return;
      if (ok) { const q = ultimo(c, 'quote'); await API.sendQuote(id, { amount: ct.data.amount, detail: (q && q.data.detail) || 'Precio acordado' }); ct.data.status = 'aceptada'; }
      else { ct.data.status = 'rechazada'; pushMsg(c, 'sistema', 'system', `${u.name.split(' ')[0]} no puede con S/ ${ct.data.amount}. Su cotización anterior sigue en pie.`);
        notificar(c.clientId, { icon: 'quote', title: 'No aceptaron tu propuesta', text: `Puedes aceptar el precio original o proponer otro`, chatId: c.id }); }
      save(); },
    async chooseQuote(needId, chatId, msgId) { await _chooseQuote(needId, chatId, msgId);
      const n = DB.needs.find(x => x.id === needId); const c = DB.chats.find(x => x.id === chatId);
      // Recién ahora se comparte la ubicación exacta, solo con la persona elegida
      if (n && c && (n.lat != null || n.addr)) { pushMsg(c, n.clientId, 'location', null, { lat: n.lat, lng: n.lng, addr: n.addr || '', dist: n.dist }); save(); } }
  });
  // ==== /v13 demo ====

  // ==== v14 demo: cuentas seguras, DNI único, recuperar clave, correos, tickets y panel de control ====
  const hashDni = d => { let h = 2166136261; for (const ch of 'saveday|' + d) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return 'h' + (h >>> 0).toString(16); };
  const dniValido = d => /^\d{8}$/.test(String(d || '').trim());
  const claveFuerte = c => String(c || '').length >= 8 && /[a-zA-Z]/.test(c) && /\d/.test(c);
  const codigo6 = () => String(Math.floor(100000 + Math.random() * 900000));
  const dispositivo = () => { try { let d = localStorage.getItem('saveday.dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('saveday.dev', d); } return d; } catch (e) { return 'd-sin-almacenamiento'; } };
  const anotarDispositivo = u => { const d = dispositivo(); const L = ((DB.dispositivos ||= {})[d] ||= []); if (!L.includes(u.id)) L.push(u.id); };
  const usuario = id => Object.values(DB.users).find(x => x.id === id);
  const nombreDe = id => { const u = usuario(id); if (u) return u.name; const s = DB.services.find(x => x.providerId === id); return s ? s.name : 'Usuario'; };
  const correoDe = id => { const u = usuario(id); return u ? u.email : null; };
  // Bandeja de salida: en producción la función enviar-correo los manda con Resend; aquí se guardan para verlos
  function enviarCorreo() {}   // v41: SaveDay ya no manda correos; todo se avisa en la app
  const codCita = b => 'SD-' + String(b.id).slice(-6).toUpperCase();
  const datosCita = (b, paraProv) => { const s = DB.services.find(x => x.id === b.serviceId) || {};
    return { codigo: codCita(b), servicio: s.sub || 'Servicio', otro: paraProv ? nombreDe(b.clientId) : s.name, fecha: b.date, franja: b.slot, distrito: b.dist, monto: b.total, comision: b.fee || Math.round(b.total * (C.COMISION || .07) * 100) / 100, soyProv: paraProv, direccion: b.addr || null }; };
  const _signIn = API.signIn, _createBooking = API.createBooking, _updateBooking = API.updateBooking, _finishBooking = API.finishBooking, _cancelBooking = API.cancelBooking,
    _sendQuote = API.sendQuote, _chooseQuote2 = API.chooseQuote, _createNeed2 = API.createNeed, _quoteNeed = API.quoteNeed, _createService = API.createService, _resolveClaim = API.resolveClaim, _useReferral = API.useReferral, _sgt = API.signInGoogleToken;
  const exigeCorreo = () => { const u = need(); if (u.suspended) throw new Error('Tu cuenta está suspendida. Escríbenos desde Ayuda y soporte.'); return u; };
  const exigeDni = u => { if (!u.dniHash && u.nuevo) throw new Error('Registra tu DNI en tu perfil para continuar.'); };
  Object.assign(window.API, {
    async signIn({ email, password }) { email = String(email || '').trim().toLowerCase();
      const L = ((DB.intentos ||= {})[email] ||= { n: 0, hasta: 0 }); if (L.hasta > Date.now()) throw new Error(`Demasiados intentos. Espera ${Math.ceil((L.hasta - Date.now()) / 60000)} min o recupera tu contraseña.`);
      try { const r = await _signIn({ email, password }); L.n = 0; const u = me(); if (u.suspended) { DB.session = null; save(); throw new Error('Esta cuenta está suspendida. Escríbenos a soporte.'); } anotarDispositivo(u); save(); return r; }
      catch (e) { if (/incorrectos/.test(e.message)) { L.n++; if (L.n >= 5) { L.hasta = Date.now() + 5 * 60e3; L.n = 0; } save(); } throw e; } },
    async signUp({ name, email, password, role, dni, acepta, nacimiento }) { const edad = iso => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return -1; const n = new Date(iso + 'T12:00'), h = new Date(); let e = h.getFullYear() - n.getFullYear(); if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) e--; return e; }; await wait(); email = String(email || '').trim().toLowerCase(); name = String(name || '').trim();
      if (name.split(/\s+/).length < 2) throw new Error('Escribe tu nombre y apellido');
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) throw new Error('Escribe un correo válido');
      if (!claveFuerte(password)) throw new Error('La contraseña debe tener 8 caracteres o más, con letras y números');
      if (!dniValido(dni)) throw new Error('El DNI debe tener 8 dígitos');
      if (edad(nacimiento) < 0) throw new Error('Escribe tu fecha de nacimiento');
      if (edad(nacimiento) < 18) throw new Error('Debes tener 18 años o más para usar SaveDay');
      if (!acepta) throw new Error('Marca la opción "He leído y acepto los términos y condiciones de uso": lee y acepta los términos.');
      if (Object.values(DB.users).some(x => x.email === email)) throw new Error('Ya existe una cuenta con ese correo. Ingresa o recupera tu contraseña.');
      const h = hashDni(dni.trim()); if (Object.values(DB.users).some(x => x.dniHash === h)) { (DB.alertas ||= []).unshift({ tipo: 'dni_repetido', ts: Date.now(), email, dniUlt: dni.slice(-3) }); save(); throw new Error('Ese DNI ya tiene una cuenta en SaveDay. Si es tuyo, recupera el acceso o escríbenos.'); }
      const u = { id: uid(), email, password, name, role: role === 'proveedor' ? 'proveedor' : 'cliente', g: 'x', age: 30, seed: Math.floor(Math.random() * 1e5), emailOk: true, nuevo: true, dniHash: h, dniUlt: dni.trim().slice(-3), creado: Date.now(),
        refCode: Math.random().toString(36).slice(2, 8).toUpperCase(), consentimiento: { ts: Date.now(), version: '2026-12' } };
      DB.users[u.id] = u; DB.session = u.id; wallet(u.id); anotarDispositivo(u);
      try { const ref = localStorage.getItem('saveday.ref'); if (ref) await API.useReferral(ref).catch(() => {}); } catch (e) {}
      save(); return pub(u); },
    async verifyEmail(code) { const u = need(); if (u.emailOk !== false) return true; const v = u.verif || {};
      if (Date.now() > v.vence) throw new Error('El código venció. Pide uno nuevo.');
      if ((v.intentos = (v.intentos || 0) + 1) > 5) throw new Error('Demasiados intentos. Pide un código nuevo.');
      if (String(code).trim() !== v.codigo) { save(); throw new Error('Código incorrecto'); }
      u.emailOk = true; delete u.verif; enviarCorreo(u.id, 'bienvenida', { proveedor: u.role === 'proveedor' }); save(); return true; },
    async resendVerification() { const u = need(); if (u.emailOk !== false) return; const v = u.verif || {};
      if (v.enviado && Date.now() - v.enviado < 60e3) throw new Error('Espera un minuto para pedir otro código');
      u.verif = { codigo: codigo6(), vence: Date.now() + 30 * 60e3, intentos: 0, enviado: Date.now() }; enviarCorreo(u.id, 'verificar', { codigo: u.verif.codigo }); save(); },
    // Recuperar contraseña: siempre responde igual (no revela si el correo existe)
    async requestPasswordReset(email) { await wait(); email = String(email || '').trim().toLowerCase(); const u = Object.values(DB.users).find(x => x.email === email);
      if (u) { u.reset = { codigo: codigo6(), vence: Date.now() + 15 * 60e3, intentos: 0 }; enviarCorreo(u.id, 'recuperar', { codigo: u.reset.codigo }); save(); } return true; },
    async codigoDemo(email) { const u = Object.values(DB.users).find(x => x.email === String(email || '').trim().toLowerCase()); return u && u.reset ? u.reset.codigo : ''; },   // solo demo
    async resetPassword(email, code, nueva) { await wait(); email = String(email || '').trim().toLowerCase(); const u = Object.values(DB.users).find(x => x.email === email); const r = u && u.reset;
      if (!r || Date.now() > r.vence) throw new Error('El código venció o no es válido. Pide uno nuevo.');
      if ((r.intentos = (r.intentos || 0) + 1) > 5) { delete u.reset; save(); throw new Error('Demasiados intentos. Pide un código nuevo.'); }
      if (String(code).trim() !== r.codigo) { save(); throw new Error('Código incorrecto'); }
      if (!claveFuerte(nueva)) throw new Error('La contraseña debe tener 8 caracteres o más, con letras y números');
      u.password = nueva; delete u.reset; u.emailOk = true; (DB.intentos || {})[email] = { n: 0, hasta: 0 }; save(); return true; },
    async changePassword(actual, nueva) { const u = need(); if (u.password && u.password !== actual) throw new Error('Tu contraseña actual no es correcta'); if (!claveFuerte(nueva)) throw new Error('La contraseña debe tener 8 caracteres o más, con letras y números'); u.password = nueva; save(); },
    async registerDni(dni) { const u = need(); if (u.dniHash) throw new Error('Ya registraste tu DNI. Para cambiarlo escríbenos a soporte.'); if (!dniValido(dni)) throw new Error('El DNI debe tener 8 dígitos');
      const h = hashDni(dni.trim()); if (Object.values(DB.users).some(x => x.dniHash === h)) { (DB.alertas ||= []).unshift({ tipo: 'dni_repetido', ts: Date.now(), email: u.email, dniUlt: dni.slice(-3) }); save(); throw new Error('Ese DNI ya tiene otra cuenta en SaveDay.'); }
      u.dniHash = h; u.dniUlt = dni.trim().slice(-3); save(); return pub(u); },
    async signInGoogleToken(perfil) { const r = await _sgt(perfil); const u = me(); if (u) { if (!u.creado) { u.creado = Date.now(); u.nuevo = true; } u.emailOk = true; anotarDispositivo(u); save(); } return pub(u); },
    // Acciones que exigen correo confirmado (y DNI en cuentas nuevas)
    async createNeed(n) { exigeCorreo(); return _createNeed2(n); },
    async createBooking(b) { const u = exigeCorreo(); const r = await _createBooking(b); const bk = DB.bookings[DB.bookings.length - 1];
      if (bk && bk.clientId === u.id) { if (b.addr) bk.addr = b.addr; enviarCorreo(bk.clientId, 'cita', { ...datosCita(bk, false), estado: 'solicitada' }); enviarCorreo(bk.providerId, 'cita', { ...datosCita(bk, true), estado: 'solicitada' }); save(); } return r; },
    async quoteNeed(id, q) { const u = exigeCorreo(); exigeDni(u); return _quoteNeed(id, q); },
    async createService(sv) { const u = exigeCorreo(); exigeDni(u); return _createService(sv); },
    async sendQuote(id, q) { const u = exigeCorreo(); await _sendQuote(id, q); const c = DB.chats.find(x => x.id === id); const m = c && [...c.msgs].reverse().find(x => x.kind === 'quote');
      if (c && m) { const s = DB.services.find(x => x.id === c.serviceId) || {}; const nd = c.needId && DB.needs.find(x => x.id === c.needId);
        enviarCorreo(c.clientId, 'cotizacion', { proveedor: u.name, servicio: (nd && nd.sub) || s.sub, monto: m.data.amount, prev: m.data.prev, detalle: m.data.detail, cuando: nd ? nd.when + (nd.slot ? ' · ' + nd.slot : '') : '' }); save(); } },
    async chooseQuote(needId, chatId, msgId) { await _chooseQuote2(needId, chatId, msgId); const c = DB.chats.find(x => x.id === chatId); const n = DB.needs.find(x => x.id === needId); const m = c && c.msgs.find(x => x.id === msgId);
      if (c && n) { enviarCorreo(c.providerId, 'cotizacion_elegida', { cliente: nombreDe(c.clientId).split(' ')[0], servicio: n.sub, monto: m ? m.data.amount : 0, distrito: n.dist }); save(); } },
    async updateBooking(id, st) { const r = await _updateBooking(id, st); const b = DB.bookings.find(x => x.id === id);
      if (b && st === 'confirmada') { enviarCorreo(b.clientId, 'cita', { ...datosCita(b, false), estado: 'confirmada' }); enviarCorreo(b.providerId, 'cita', { ...datosCita(b, true), estado: 'confirmada' }); save(); } return r; },
    async finishBooking(id, auto) { const b0 = DB.bookings.find(x => x.id === id); const antes = b0 && b0.status; const r = await _finishBooking(id, auto); const b = DB.bookings.find(x => x.id === id);
      if (b && antes !== 'terminada' && b.status === 'terminada') { enviarCorreo(b.clientId, 'cita', { ...datosCita(b, false), estado: 'terminada' }); enviarCorreo(b.providerId, 'cita', { ...datosCita(b, true), estado: 'terminada' }); save(); } return r; },
    async cancelBooking(id, motivo) { const r = await _cancelBooking(id, motivo); const b = DB.bookings.find(x => x.id === id);
      if (b && b.status === 'cancelada') { enviarCorreo(b.clientId, 'cita', { ...datosCita(b, false), estado: 'cancelada', motivo }); enviarCorreo(b.providerId, 'cita', { ...datosCita(b, true), estado: 'cancelada', motivo }); save(); } return r; },
    async resolveClaim(id, favor, nota) { const rc = (DB.reclamos || []).find(x => x.id === id); const r = await _resolveClaim(id, favor, nota);
      if (rc) { const b = DB.bookings.find(x => x.id === rc.bookingId) || {}; [b.clientId, b.providerId].forEach(uid2 => uid2 && enviarCorreo(uid2, 'reclamo', { servicio: (DB.services.find(x => x.id === b.serviceId) || {}).sub || '', codigo: codCita(b), favor: /cliente/.test(favor) ? 'cliente' : 'proveedor', nota })); save(); } return r; },
    async useReferral(code) { const u = me(); const inv = Object.values(DB.users).find(x => (x.refCode || '').toUpperCase() === String(code).trim().toUpperCase());
      if (u && inv && ((DB.dispositivos || {})[dispositivo()] || []).includes(inv.id)) throw new Error('Ese código es de una cuenta usada en este mismo equipo');
      if (u && inv && u.dniHash && u.dniHash === inv.dniHash) throw new Error('No puedes usar un código de tu misma persona');
      return _useReferral(code); },
    async emailsFor(email) { email = String(email || '').trim().toLowerCase(); return (DB.correos || []).filter(c => c.to === email); },   // solo demo
    async myEmails() { const u = need(); return (DB.correos || []).filter(c => c.userId === u.id || c.to === u.email); },
    // Tickets de soporte
    async createTicket({ tipo, asunto, mensaje, bookingId }) { const u = need(); if (!asunto || asunto.trim().length < 4) throw new Error('Escribe el asunto'); if (!mensaje || mensaje.trim().length < 10) throw new Error('Cuéntanos un poco más');
      const n = (DB.ticketSeq = (DB.ticketSeq || 1000) + 1); const t = { id: uid(), numero: n, userId: u.id, tipo: tipo || 'otro', asunto: asunto.trim().slice(0, 120), estado: 'abierto', prioridad: tipo === 'seguridad' || tipo === 'pago' ? 'alta' : 'normal', bookingId: bookingId || null, ts: Date.now(), upd: Date.now(),
        msgs: [{ por: u.id, equipo: false, texto: mensaje.trim().slice(0, 2000), ts: Date.now() }] };
      (DB.tickets ||= []).unshift(t); enviarCorreo(u.id, 'ticket', { numero: n, asunto: t.asunto, estado: 'abierto', estadoTxt: 'Abierto', nuevo: true });
      setTimeout(() => { t.msgs.push({ por: 'equipo', equipo: true, texto: `Hola ${u.name.split(' ')[0]}, recibimos tu ticket #${n}. Una persona del equipo lo revisará en menos de 24 horas hábiles.`, ts: Date.now(), auto: true }); save(); }, 1200);
      save(); return t.id; },
    async myTickets() { const u = need(); return (DB.tickets || []).filter(t => t.userId === u.id).map(t => ({ ...t, ultimo: t.msgs[t.msgs.length - 1] })); },
    async ticket(id) { const u = need(); const t = (DB.tickets || []).find(x => x.id === id); if (!t || (t.userId !== u.id && u.role !== 'admin')) return null;
      return { ...t, usuario: nombreDe(t.userId), email: correoDe(t.userId), msgs: t.msgs.map(m => ({ ...m, autor: m.equipo ? 'Equipo SaveDay' : nombreDe(m.por), mio: m.por === u.id })) }; },
    async replyTicket(id, texto) { const u = need(); const t = (DB.tickets || []).find(x => x.id === id); if (!t) return; const equipo = u.role === 'admin';
      if (!equipo && t.userId !== u.id) throw new Error('No autorizado'); if (!texto || !texto.trim()) return;
      t.msgs.push({ por: u.id, equipo, texto: texto.trim().slice(0, 2000), ts: Date.now() }); t.upd = Date.now();
      if (equipo) { if (t.estado === 'abierto') t.estado = 'en_proceso'; enviarCorreo(t.userId, 'ticket', { numero: t.numero, asunto: t.asunto, mensaje: texto.trim(), estado: t.estado, estadoTxt: 'En proceso' });
        notificar(t.userId, { icon: 'chat', title: `Respuesta a tu ticket #${t.numero}`, text: texto.trim().slice(0, 60), ticketId: t.id }); }
      else if (t.estado === 'resuelto') t.estado = 'abierto';
      save(); },
    async setTicketStatus(id, estado) { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); const t = (DB.tickets || []).find(x => x.id === id); if (!t) return;
      t.estado = estado; t.upd = Date.now(); if (estado === 'resuelto') enviarCorreo(t.userId, 'ticket', { numero: t.numero, asunto: t.asunto, estado, estadoTxt: 'Resuelto' }); save(); },
    async allTickets() { const u = need(); if (u.role !== 'admin') return []; return (DB.tickets || []).map(t => ({ ...t, usuario: nombreDe(t.userId), ultimo: t.msgs[t.msgs.length - 1] })); },
    // Panel de control
    async adminOverview() { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); const hoy = new Date().toISOString().slice(0, 10); const mes = hoy.slice(0, 7); const dia = Date.now() - 864e5;
      const users = Object.values(DB.users); const comisiones = DB.bookings.filter(b => b.status === 'terminada' && b.fee && String(b.date).slice(0, 7) === mes).reduce((a, b) => a + b.fee, 0);
      const alertas = await API.adminAlerts();
      return { usuarios: users.length, nuevos7: users.filter(x => x.creado && x.creado > Date.now() - 7 * 864e5).length, sinCorreo: users.filter(x => x.emailOk === false).length, sinDni: users.filter(x => x.nuevo && !x.dniHash).length,
        proveedores: new Set(DB.services.map(s => s.providerId)).size, verifPend: DB.verifs.filter(v => v.status === 'pendiente').length,
        citasHoy: DB.bookings.filter(b => b.date === hoy && !['cancelada', 'rechazada'].includes(b.status)).length, citasActivas: DB.bookings.filter(b => ['pendiente', 'confirmada', 'en_camino', 'llego'].includes(b.status)).length,
        solicitudes24: (DB.needs || []).filter(n => n.ts > dia).length, cotizaciones24: DB.chats.reduce((a, c) => a + c.msgs.filter(m => m.kind === 'quote' && m.ts > dia).length, 0),
        comisionesMes: Math.round(comisiones * 100) / 100, reclamosAbiertos: (DB.reclamos || []).filter(r => r.estado === 'abierto').length,
        ticketsAbiertos: (DB.tickets || []).filter(t => ['abierto', 'en_proceso'].includes(t.estado)).length, alertas: alertas.length, correos24: (DB.correos || []).filter(c => c.ts > dia).length }; },
    async adminUsers(q) { const u = need(); if (u.role !== 'admin') return []; q = String(q || '').toLowerCase();
      const comparte = id => Object.values(DB.dispositivos || {}).filter(L => L.includes(id)).reduce((a, L) => a + L.length - 1, 0);
      return Object.values(DB.users).filter(x => !q || (x.name + ' ' + x.email).toLowerCase().includes(q)).map(x => ({ id: x.id, name: x.name, email: x.email, role: x.role, emailOk: x.emailOk !== false, dni: x.dniUlt ? '•••••' + x.dniUlt : (x.nuevo ? null : 'demo'),
        suspended: !!x.suspended, motivo: x.motivoSusp || '', strikes: (DB.strikes || {})[x.id] || 0, cancelaciones: (((DB.cancels || {})[x.id] || {}).cliente || 0) + (((DB.cancels || {})[x.id] || {}).proveedor || 0), comparteEquipo: comparte(x.id), creado: x.creado || null, seed: x.seed, g: x.g, age: x.age })); },
    async suspendUser(id, on, motivo) { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); const x = usuario(id); if (!x) return; if (x.id === u.id) throw new Error('No puedes suspenderte a ti mismo');
      x.suspended = !!on; x.motivoSusp = on ? (motivo || '') : ''; DB.services.filter(s => s.providerId === id).forEach(s => { s.active = !on && s.verified; }); (DB.auditoria ||= []).unshift({ ts: Date.now(), por: u.id, accion: on ? 'suspender' : 'reactivar', usuario: id, motivo }); save(); },
    async adminAlerts() { const L = [];
      Object.entries(DB.dispositivos || {}).forEach(([d, ids]) => { if (ids.length > 1) L.push({ tipo: 'dispositivo', texto: `${ids.length} cuentas en el mismo equipo: ${ids.map(nombreDe).join(', ')}`, ids }); });
      (DB.alertas || []).slice(0, 20).forEach(a => L.push({ tipo: a.tipo, texto: a.tipo === 'dni_repetido' ? `Intento de crear otra cuenta con un DNI ya registrado (termina en ${a.dniUlt}) desde ${a.email}` : a.tipo, ts: a.ts }));
      Object.entries(DB.strikes || {}).forEach(([id, n]) => { if (n >= 3) L.push({ tipo: 'contacto', texto: `${nombreDe(id)} intentó compartir datos de contacto ${n} veces`, ids: [id] }); });
      Object.entries(DB.cancels || {}).forEach(([id, c]) => { const n = (c.cliente || 0) + (c.proveedor || 0); if (n >= 3) L.push({ tipo: 'cancelaciones', texto: `${nombreDe(id)} canceló ${n} citas`, ids: [id] }); });
      return L; },
    async allEmails() { const u = need(); if (u.role !== 'admin') return []; return DB.correos || []; },
    async audit() { const u = need(); if (u.role !== 'admin') return []; return (DB.auditoria || []).map(a => ({ ...a, porN: nombreDe(a.por), usuarioN: nombreDe(a.usuario) })); }
  });
  // ==== /v14 demo ====

  // ==== v15 demo: empresas, recordatorios, preferencias, respuestas a reseñas, métricas, reclamos v2 y seguridad ====
  const rucValido = r => { r = String(r || '').trim(); if (!/^(10|15|17|20)\d{9}$/.test(r)) return false; const W = [5,4,3,2,7,6,5,4,3,2]; let t = 0; for (let i = 0; i < 10; i++) t += +r[i] * W[i]; let d = 11 - (t % 11); if (d === 10) d = 0; if (d === 11) d = 1; return d === +r[10]; };
  const PREF0 = { cotizaciones: true, citas: true, recordatorios: true, novedades: false };
  const CRITICOS = ['verificar', 'recuperar', 'nuevo_equipo', 'clave_cambiada', 'cuenta_eliminada', 'ticket', 'reclamo', 'empresa'];
  const _enviar = enviarCorreo;
  enviarCorreo = function (destId, tipo, datos) { const pr = { ...PREF0, ...((DB.prefs || {})[destId] || {}) };
    const grupo = ['cotizacion', 'cotizacion_elegida', 'nuevas_solicitudes'].includes(tipo) ? 'cotizaciones' : tipo === 'cita' ? 'citas' : ['recordatorio_cotizaciones', 'recordatorio_cita', 'solicitud_vencida', 'cita_por_confirmar'].includes(tipo) ? 'recordatorios' : null;
    if (!CRITICOS.includes(tipo) && grupo && pr[grupo] === false) return; return _enviar(destId, tipo, datos); };
  const limite = (clave, max, ventanaMs, msg) => { const L = ((DB.limites ||= {})[clave] ||= []).filter(t => Date.now() - t < ventanaMs); if (L.length >= max) throw new Error(msg); L.push(Date.now()); DB.limites[clave] = L; };
  const yaAvisado = (k, cadaMs) => { const t = (DB.recordados ||= {})[k]; if (t && Date.now() - t < cadaMs) return true; DB.recordados[k] = Date.now(); return false; };
  const _signUp15 = API.signUp, _signIn15 = API.signIn, _createNeed15 = API.createNeed, _quoteNeed15 = API.quoteNeed, _sendMessage15 = API.sendMessage, _createTicket15 = API.createTicket,
    _openClaim15 = API.openClaim, _resolveClaim15 = API.resolveClaim, _listServices15 = API.listServices, _resetPassword15 = API.resetPassword, _changePassword15 = API.changePassword, _reviews15 = API.reviews;
  const CLAIM_SEV = { seguridad: 'urgente', dano: 'alta', no_pago: 'alta', pago_fuera: 'alta', no_vino: 'normal', cliente_ausente: 'normal', llego_tarde: 'normal', trabajo_incompleto: 'normal', cobro_distinto: 'normal', cancelo_tarde: 'normal', trato: 'normal', otro: 'normal' };
  const SLA_H = { urgente: 2, alta: 24, normal: 48 };
  Object.assign(window.API, {
    rucValido,
    async signUp(d) { const dev = dispositivo(); const hechas = ((DB.limites || {})['registro:' + dev] || []).filter(t => Date.now() - t < 864e5);
      if (hechas.length >= 3) throw new Error('Ya se crearon varias cuentas desde este equipo hoy. Escríbenos si necesitas ayuda.');
      if (d.tipo === 'empresa') { if (!rucValido(d.ruc)) throw new Error('El RUC no es válido. Revisa los 11 dígitos.'); if (!d.razon || d.razon.trim().length < 3) throw new Error('Escribe la razón social');
        if (Object.values(DB.users).some(x => x.ruc === String(d.ruc).trim())) throw new Error('Ese RUC ya tiene una cuenta en SaveDay.'); }
      const r = await _signUp15(d); const u = me();
      if (u && d.tipo === 'empresa') { u.tipo = 'empresa'; u.ruc = String(d.ruc).trim(); u.razon = d.razon.trim(); u.role = 'proveedor'; (DB.empresas ||= []).unshift({ id: uid(), userId: u.id, ruc: u.ruc, razon: u.razon, representante: u.name, estado: 'sin_documentos', ts: Date.now() }); }
      if (u) { (DB.equipos ||= {})[u.id] = [dev]; ((DB.limites ||= {})['registro:' + dev] = hechas).push(Date.now()); } save(); return r ? { ...r, ...API._extra(u) } : r; },
    _extra: u => u ? { tipo: u.tipo || 'persona', ruc: u.ruc || null, razon: u.razon || null, empresaOk: !!(DB.empresas || []).find(e => e.userId === u.id && e.estado === 'aprobada') } : {},
    async getUser() { const u = me(); return u ? { ...pub(u), ...API._extra(u) } : null; },
    // Ingreso: si es un equipo nuevo para esa cuenta, pide un código por correo (verificación en dos pasos)
    async signIn(c) { const r = await _signIn15(c); const u = me(); const dev = dispositivo(); const L = ((DB.equipos ||= {})[u.id] ||= []);
      if (!L.includes(dev)) L.push(dev); save(); return r; },
    async verifyDevice(email, code) { email = String(email || '').trim().toLowerCase(); const u = Object.values(DB.users).find(x => x.email === email); const p = u && u.equipoPend;
      if (!p || Date.now() > p.vence) throw new Error('El código venció. Ingresa de nuevo.'); if ((p.intentos = (p.intentos || 0) + 1) > 5) { delete u.equipoPend; save(); throw new Error('Demasiados intentos. Ingresa de nuevo.'); }
      if (String(code).trim() !== p.codigo) { save(); throw new Error('Código incorrecto'); }
      ((DB.equipos ||= {})[u.id] ||= []).push(p.dev); delete u.equipoPend; DB.session = u.id; save(); return pub(u); },
    async myDevices() { const u = need(); const dev = dispositivo(); return ((DB.equipos || {})[u.id] || []).map(d => ({ id: d, actual: d === dev })); },
    async signOutAll() { const u = need(); (DB.equipos ||= {})[u.id] = []; DB.session = null; save(); },
    async resetPassword(e, c, n) { const r = await _resetPassword15(e, c, n); const u = Object.values(DB.users).find(x => x.email === String(e).trim().toLowerCase()); if (u) { enviarCorreo(u.id, 'clave_cambiada', { cuando: new Date().toLocaleString('es-PE') }); save(); } return r; },
    async changePassword(a, n) { await _changePassword15(a, n); const u = me(); enviarCorreo(u.id, 'clave_cambiada', { cuando: new Date().toLocaleString('es-PE') }); save(); },
    // Derechos ARCO: descargar mis datos y eliminar mi cuenta
    async exportMyData() { const u = need(); const id = u.id;
      return { generado: new Date().toISOString(), cuenta: { ...pub(u), tipo: u.tipo || 'persona', ruc: u.ruc || null, razon: u.razon || null, creado: u.creado || null },
        anuncios: DB.services.filter(s => s.providerId === id).map(s => ({ id: s.id, titulo: s.title, servicio: s.sub, precio: s.price, distrito: s.dist })),
        solicitudes: (DB.needs || []).filter(n => n.clientId === id).map(n => ({ id: n.id, servicio: n.sub, descripcion: n.desc, distrito: n.dist, cuando: n.when, estado: n.status })),
        citas: DB.bookings.filter(b => b.clientId === id || b.providerId === id).map(b => ({ id: b.id, fecha: b.date, franja: b.slot, monto: b.total, estado: b.status })),
        mensajes: DB.chats.filter(c => c.clientId === id || c.providerId === id).reduce((a, c) => a + c.msgs.filter(m => m.from === id).length, 0),
        saldo: wallet(id), tickets: (DB.tickets || []).filter(t => t.userId === id).map(t => ({ numero: t.numero, asunto: t.asunto, estado: t.estado })) }; },
    async deleteAccount(confirmacion) { const u = need(); if (String(confirmacion || '').trim().toUpperCase() !== 'ELIMINAR') throw new Error('Escribe ELIMINAR para confirmar');
      if (DB.bookings.some(b => (b.clientId === u.id || b.providerId === u.id) && ['pendiente', 'confirmada', 'en_camino', 'llego'].includes(b.status))) throw new Error('Tienes citas activas. Termínalas o cancélalas antes de eliminar tu cuenta.');
      enviarCorreo(u.id, 'cuenta_eliminada', {});
      DB.services.filter(s => s.providerId === u.id).forEach(s => { s.active = false; }); (DB.needs || []).filter(n => n.clientId === u.id && n.status === 'abierta').forEach(n => { n.status = 'cerrada'; });
      u.name = 'Cuenta eliminada'; u.email = 'eliminada+' + u.id + '@saveday.invalid'; u.password = null; u.eliminada = Date.now(); u.photo = null; u.suspended = true;
      (DB.auditoria ||= []).unshift({ ts: Date.now(), por: u.id, accion: 'eliminar_cuenta', usuario: u.id, motivo: 'Pedido de la persona (Ley 29733)' }); DB.session = null; save(); },
    // Preferencias de avisos por correo
    async prefs() { const u = need(); return { ...PREF0, ...((DB.prefs || {})[u.id] || {}) }; },
    async setPrefs(p) { const u = need(); (DB.prefs ||= {})[u.id] = { ...PREF0, ...p }; save(); },
    // Límites contra abuso
    async createNeed(n) { const u = me(); if (u) limite('sol:' + u.id, 5, 864e5, 'Llegaste al máximo de 5 solicitudes por día.'); save(); const id = await _createNeed15(n); const nd = DB.needs.find(x => x.id === id); if (nd && n.horaExacta) { nd.horaExacta = n.horaExacta; save(); } return id; },
    async quoteNeed(id, q) { const u = me(); if (u) limite('cot:' + u.id, 30, 36e5, 'Enviaste muchas cotizaciones en una hora. Espera un poco.'); save(); return _quoteNeed15(id, q); },
    async sendMessage(id, t) { const u = me(); if (u) limite('msg:' + u.id, 30, 6e4, 'Estás enviando mensajes muy rápido. Espera un momento.'); return _sendMessage15(id, t); },
    async createTicket(t) { const u = me(); if (u) limite('tk:' + u.id, 5, 864e5, 'Ya abriste 5 tickets hoy. Responde en los que tienes abiertos.'); save(); return _createTicket15(t); },
    // Empresas: RUC válido + ficha RUC + vigencia de poder + revisión del equipo
    async myCompany() { const u = need(); return (DB.empresas || []).find(e => e.userId === u.id) || null; },
    async submitCompany({ ficha, poder, rubro }) { const u = need(); const e = (DB.empresas || []).find(x => x.userId === u.id); if (!e) throw new Error('Esta cuenta no es de empresa');
      if (!ficha || !poder) throw new Error('Sube la ficha RUC y la vigencia de poder'); const k1 = uid(), k2 = uid(); fotoGuardar(k1, ficha); fotoGuardar(k2, poder);
      Object.assign(e, { fichaKey: k1, poderKey: k2, rubro: rubro || '', estado: 'pendiente', enviado: Date.now(), nota: '' }); save(); },
    async companies() { const u = need(); if (u.role !== 'admin') return []; return (DB.empresas || []).map(e => ({ ...e, ficha: e.fichaKey ? fotoLeer({ key: e.fichaKey }) : null, poder: e.poderKey ? fotoLeer({ key: e.poderKey }) : null, rucOk: rucValido(e.ruc), email: correoDe(e.userId) })); },
    async reviewCompany(id, ok, nota) { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); const e = (DB.empresas || []).find(x => x.id === id); if (!e) return;
      e.estado = ok ? 'aprobada' : 'rechazada'; e.nota = nota || ''; e.revisado = Date.now(); e.por = u.id;
      notificar(e.userId, { icon: ok ? 'verified' : 'shield', title: ok ? 'Tu empresa fue verificada' : 'Revisa los datos de tu empresa', text: ok ? 'Ya aparece con el sello Empresa verificada' : (nota || '') });
      enviarCorreo(e.userId, 'empresa', { razon: e.razon, ruc: e.ruc, ok, nota }); (DB.auditoria ||= []).unshift({ ts: Date.now(), por: u.id, accion: ok ? 'aprobar_empresa' : 'rechazar_empresa', usuario: e.userId, motivo: nota }); save(); },
    async listServices() { const L = await _listServices15(); const E = DB.empresas || []; return L.map(s => { const e = E.find(x => x.userId === s.providerId && x.estado === 'aprobada'); return e ? { ...s, empresa: e.razon } : s; }); },
    // Reseñas con respuesta pública del proveedor
    async reviews(pid) { (DB.reviews[pid] || []).forEach(r => { if (!r.id) r.id = uid(); }); save(); return _reviews15(pid); },
    async myReviews() { const u = need(); (DB.reviews[u.id] || []).forEach(r => { if (!r.id) r.id = uid(); }); save(); return DB.reviews[u.id] || []; },
    async replyReview(id, texto) { const u = need(); const r = (DB.reviews[u.id] || []).find(x => x.id === id); if (!r) throw new Error('No es una reseña tuya'); if (r.respuesta) throw new Error('Ya respondiste esta reseña');
      const t = String(texto || '').trim(); if (t.length < 3) throw new Error('Escribe tu respuesta'); r.respuesta = { texto: proteger(t).texto.slice(0, 300), ts: Date.now() }; save(); },
    // Reclamos v2: más tipos, evidencia, prioridad y plazo
    async openClaim(bookingId, motivo, detalle, fotos) { const id = await _openClaim15(bookingId, motivo, detalle); const r = (DB.reclamos || []).find(x => x.id === id);
      if (r) { r.prioridad = CLAIM_SEV[motivo] || 'normal'; r.vence = r.ts + SLA_H[r.prioridad] * 36e5; r.evid = (fotos || []).slice(0, 3).map(f => { const k = uid(); fotoGuardar(k, f); return k; }); save(); } return id; },
    async claims() { const u = need(); if (u.role !== 'admin') return []; return (DB.reclamos || []).map(r => { const b = DB.bookings.find(x => x.id === r.bookingId) || {}; const s = DB.services.find(x => x.id === b.serviceId) || {};
      return { ...r, prioridad: r.prioridad || CLAIM_SEV[r.motivo] || 'normal', vence: r.vence || r.ts + 48 * 36e5, evidencias: (r.evid || []).map(k => fotoLeer({ key: k })).filter(Boolean), chatId: b.chatId,
        cita: { fecha: b.date, slot: b.slot, total: b.total, status: b.status, proveedor: s.name, sub: s.sub, cliente: nombreDe(b.clientId), clientId: b.clientId, providerId: b.providerId }, autor: nombreDe(r.por) }; }); },
    async resolveClaim(id, favor, nota, opts = {}) { const r = (DB.reclamos || []).find(x => x.id === id); if (!r) return; const b = DB.bookings.find(x => x.id === r.bookingId);
      if (favor === 'parcial' && b) { const m = +opts.monto; if (!(m > 0 && m < b.total)) throw new Error('El monto ajustado debe ser menor al acordado');
        const nueva = Math.round(m * (C.COMISION || .07) * 100) / 100, dif = Math.round(((b.fee || 0) - nueva) * 100) / 100; if (dif > 0 && ['retenida', 'cobrada'].includes(b.feeStatus)) mover(b.providerId, dif, 'Ajuste de comisión por reclamo', 'devolucion');
        b.total = m; b.fee = nueva; r.estado = 'parcial'; r.nota = nota; r.resuelto = Date.now(); if (b.status !== 'terminada') await API.finishBooking(b.id, true); }
      else await _resolveClaim15(id, favor, nota);
      if (opts.sancion && opts.sancion !== 'ninguna' && b) { const quien = opts.sancionA === 'cliente' ? b.clientId : b.providerId; const x = usuario(quien);
        if (opts.sancion === 'advertencia') { (DB.advertencias ||= {})[quien] = ((DB.advertencias || {})[quien] || 0) + 1; notificar(quien, { icon: 'shield', title: 'Recibiste una advertencia', text: nota || 'Por un reclamo resuelto' }); }
        if (opts.sancion === 'suspension' && x) await API.suspendUser(quien, true, 'Reclamo: ' + (nota || '')); r.sancion = { tipo: opts.sancion, a: opts.sancionA }; }
      save(); },
    // Recordatorios (en producción los corre un cron cada hora)
    async runReminders() { const ahora = Date.now(); let n = 0;
      for (const nd of DB.needs || []) { if (nd.status !== 'abierta') continue; const chats = DB.chats.filter(c => c.needId === nd.id && c.msgs.some(m => m.kind === 'quote'));
        if (ahora - nd.ts > 72 * 36e5) { nd.status = 'cerrada'; nd.vencida = true; chats.forEach(c => pushMsg(c, 'sistema', 'system', 'La solicitud venció sin que el cliente eligiera.'));
          if (!esSeed(nd.clientId)) { notificar(nd.clientId, { icon: 'clock', title: `Tu solicitud de ${nd.sub} venció`, text: 'Puedes volver a publicarla cuando quieras', needId: nd.id }); enviarCorreo(nd.clientId, 'solicitud_vencida', { servicio: nd.sub, cotizaciones: chats.length }); } n++; continue; }
        if (chats.length && ahora - nd.ts > 3 * 36e5 && !esSeed(nd.clientId) && !yaAvisado('elige:' + nd.id, 24 * 36e5)) {
          notificar(nd.clientId, { icon: 'quote', title: `Tienes ${chats.length} ${chats.length === 1 ? 'cotización' : 'cotizaciones'} por revisar`, text: `${nd.sub} · elige antes de que venza en ${Math.max(1, Math.round((nd.ts + 72 * 36e5 - ahora) / 36e5))} h`, needId: nd.id });
          enviarCorreo(nd.clientId, 'recordatorio_cotizaciones', { servicio: nd.sub, cotizaciones: chats.length, horas: Math.max(1, Math.round((nd.ts + 72 * 36e5 - ahora) / 36e5)) }); n++; } }
      const provs = [...new Set(DB.services.filter(s => !esSeed(s.providerId)).map(s => s.providerId))];
      for (const pid of provs) { const prev = DB.session; DB.session = pid; let L = []; try { L = (await API.providerNeeds()).filter(x => x.status === 'abierta' && !x.myQuote && x.quotesCount < x.maxQuotes); } catch (e) {} DB.session = prev;
        if (L.length && !yaAvisado('nuevas:' + pid, 12 * 36e5)) { notificar(pid, { icon: 'bell', title: `Puedes cotizar ${L.length} ${L.length === 1 ? 'solicitud' : 'solicitudes'}`, text: L.slice(0, 2).map(x => x.sub + ' en ' + x.dist).join(' · ') });
          enviarCorreo(pid, 'nuevas_solicitudes', { lista: L.slice(0, 5).map(x => ({ servicio: x.sub, distrito: x.dist, cuando: x.when, presupuesto: x.budget })), total: L.length }); n++; } }
      const manana = new Date(); manana.setDate(manana.getDate() + 1); const iso = manana.toISOString().slice(0, 10);
      for (const b of DB.bookings) { if (b.status === 'confirmada' && b.date === iso && !yaAvisado('cita:' + b.id, 864e5 * 2)) { [b.clientId, b.providerId].forEach(x => { if (esSeed(x)) return; notificar(x, { icon: 'cal', title: 'Mañana tienes una cita', text: `${b.slot} · ${b.dist}`, bookingId: b.id }); enviarCorreo(x, 'recordatorio_cita', { ...datosCita(b, x === b.providerId) }); }); n++; }
        if (b.status === 'pendiente' && ahora - b.ts > 2 * 36e5 && !esSeed(b.providerId) && !yaAvisado('conf:' + b.id, 12 * 36e5)) { notificar(b.providerId, { icon: 'cal', title: 'Tienes una cita por confirmar', text: `${b.date} · ${b.slot}`, bookingId: b.id }); enviarCorreo(b.providerId, 'cita_por_confirmar', { ...datosCita(b, true) }); n++; } }
      save(); return n; },
    // Métricas del panel: hoy, semana, mes o año, comparadas con el periodo anterior
    async adminMetrics(periodo) { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo');
      const dias = { hoy: 1, semana: 7, mes: 30, anio: 365 }[periodo] || 7; const fin = Date.now(), ini = fin - dias * 864e5, ini0 = ini - dias * 864e5;
      const tsB = b => b.ts || Date.parse(b.date + 'T12:00'); const enR = (t, a, z) => t >= a && t < z;
      const calc = (a, z) => { const sol = (DB.needs || []).filter(n => enR(n.ts, a, z)); const cot = DB.chats.reduce((s, c) => s + c.msgs.filter(m => m.kind === 'quote' && enR(m.ts, a, z)).length, 0);
        const cit = DB.bookings.filter(b => enR(tsB(b), a, z)); const ter = cit.filter(b => b.status === 'terminada'); const can = cit.filter(b => b.status === 'cancelada');
        const gmv = ter.reduce((s, b) => s + (+b.total || 0), 0); const com = ter.reduce((s, b) => s + (b.feeStatus === 'cobrada' ? (+b.fee || 0) : 0), 0);
        const usr = Object.values(DB.users).filter(x => x.creado && enR(x.creado, a, z)).length; const rec = (DB.reclamos || []).filter(r => enR(r.ts, a, z)).length; const tk = (DB.tickets || []).filter(t => enR(t.ts, a, z)).length;
        const elegidas = sol.filter(n => n.chosenChat).length;
        return { solicitudes: sol.length, cotizaciones: cot, citas: cit.length, terminadas: ter.length, canceladas: can.length, gmv: Math.round(gmv * 100) / 100, comisiones: Math.round(com * 100) / 100, nuevos: usr, reclamos: rec, tickets: tk,
          ticketProm: ter.length ? Math.round(gmv / ter.length) : 0, conversion: sol.length ? Math.round(100 * elegidas / sol.length) : 0, embudo: [['Solicitudes', sol.length], ['Con cotización', sol.filter(n => DB.chats.some(c => c.needId === n.id && c.msgs.some(m => m.kind === 'quote'))).length], ['Eligieron', elegidas], ['Citas terminadas', ter.length]] }; };
      const act = calc(ini, fin), ant = calc(ini0, ini);
      const pasos = dias === 1 ? 24 : dias === 365 ? 12 : dias; const paso = (fin - ini) / pasos;
      const serie = Array.from({ length: pasos }, (_, i) => { const a = ini + i * paso, z = a + paso; const bs = DB.bookings.filter(b => enR(tsB(b), a, z));
        return { t: a, citas: bs.length, comisiones: Math.round(bs.filter(b => b.feeStatus === 'cobrada').reduce((s, b) => s + (+b.fee || 0), 0) * 100) / 100, solicitudes: (DB.needs || []).filter(n => enR(n.ts, a, z)).length }; });
      const porCat = {}, porDist = {}; (DB.needs || []).filter(n => enR(n.ts, ini, fin)).forEach(n => { porCat[n.cat] = (porCat[n.cat] || 0) + 1; porDist[n.dist] = (porDist[n.dist] || 0) + 1; });
      DB.bookings.filter(b => enR(tsB(b), ini, fin)).forEach(b => { const s = DB.services.find(x => x.id === b.serviceId); if (s) porCat[s.cat] = (porCat[s.cat] || 0) + 1; if (b.dist) porDist[b.dist] = (porDist[b.dist] || 0) + 1; });
      const tipos = {}; (DB.reclamos || []).filter(r => enR(r.ts, ini, fin)).forEach(r => { tipos[r.motivo] = (tipos[r.motivo] || 0) + 1; });
      return { periodo, dias, actual: act, anterior: ant, serie, topCats: Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 5), topDist: Object.entries(porDist).sort((a, b) => b[1] - a[1]).slice(0, 5), reclamosPorTipo: tipos,
        citasCsv: DB.bookings.filter(b => enR(tsB(b), ini, fin)).map(b => ({ codigo: codCita(b), fecha: b.date, franja: b.slot, distrito: b.dist || '', servicio: (DB.services.find(x => x.id === b.serviceId) || {}).sub || '', monto: b.total, comision: b.fee || 0, estado: b.status })) }; }
  });
  // ==== /v15 demo ====

  // ==== v16 demo: política de cancelación con plazo ====
  const inicioCita = b => { const t = String(b.slot || ''); const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|m\b)?/i.exec(t); let h = m ? +m[1] : 12; const ap = (m && m[3]) || ((/(am|pm)/i.exec(t) || [])[1]) || '';
    if (/pm/i.test(ap) && h < 12) h += 12; if (/am/i.test(ap) && h === 12) h = 0; const d = new Date(b.date + 'T00:00'); d.setHours(h, m && m[2] ? +m[2] : 0, 0, 0); return d.getTime(); };
  const politica = (b, quien) => { const horas = (inicioCita(b) - Date.now()) / 36e5; const confirmada = ['confirmada', 'en_camino', 'llego'].includes(b.status);
    if (!confirmada) return { horas, nivel: 'libre', texto: 'La cita aún no está confirmada: puedes cancelar sin consecuencias.' };
    if (horas >= 24) return { horas, nivel: 'libre', texto: 'Faltan más de 24 horas: cancelar no tiene costo.' + (quien === 'proveedor' ? ' Te devolvemos la comisión retenida.' : '') };
    const muy = horas < 2 || ['en_camino', 'llego'].includes(b.status);
    return quien === 'proveedor' ? { horas, nivel: muy ? 'grave' : 'tardia', texto: `Faltan menos de ${muy ? '2' : '24'} horas: la comisión retenida (${'S/ ' + (b.fee || 0).toFixed(2)}) no se devuelve y bajarás en las búsquedas por 7 días.` }
      : { horas, nivel: muy ? 'grave' : 'tardia', texto: `Faltan menos de ${muy ? '2' : '24'} horas: queda como cancelación tardía. Con 3 en 90 días no podrás agendar por 7 días.` }; };
  const _cancelBooking16 = API.cancelBooking, _createBooking16 = API.createBooking, _resolveClaim16 = API.resolveClaim, _listServices16 = API.listServices;
  Object.assign(window.API, {
    async cancelPolicy(id) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b) return null; return politica(b, u.id === b.providerId ? 'proveedor' : 'cliente'); },
    async cancelBooking(id, motivo) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b) return; const quien = u.id === b.providerId ? 'proveedor' : 'cliente'; const pol = politica(b, quien); const fee = b.fee || 0, tenia = b.feeStatus === 'retenida';
      await _cancelBooking16(id, motivo);
      if (pol.nivel !== 'libre') { b.cancelTardia = pol.nivel;
        if (quien === 'proveedor') { if (tenia && fee) { mover(b.providerId, -fee, 'Penalidad por cancelación tardía', 'cobro'); b.feeStatus = 'penalidad'; } (DB.castigo ||= {})[u.id] = Date.now() + 7 * 864e5; }
        else { const L = ((DB.tardias ||= {})[u.id] ||= []).filter(t => Date.now() - t < 90 * 864e5); L.push(Date.now()); DB.tardias[u.id] = L; if (L.length >= 3) { (DB.bloqueoAgenda ||= {})[u.id] = Date.now() + 7 * 864e5; notificar(u.id, { icon: 'shield', title: 'No podrás agendar por 7 días', text: '3 cancelaciones tardías en 90 días' }); } }
        save(); }
      return pol; },
    async createBooking(bk) { const u = need(); const h = (DB.bloqueoAgenda || {})[u.id]; if (h && h > Date.now()) throw new Error(`Por cancelaciones tardías no puedes agendar hasta el ${new Date(h).toLocaleDateString('es-PE')}.`); return _createBooking16(bk); },
    async resolveClaim(id, favor, nota, o) { const r = (DB.reclamos || []).find(x => x.id === id); const b = r && DB.bookings.find(x => x.id === r.bookingId); const fee = b && b.fee, tenia = b && ['retenida', 'cobrada'].includes(b.feeStatus);
      await _resolveClaim16(id, favor, nota, o);
      // No se presentó: la comisión no se devuelve al proveedor (penalidad) y cuenta como cancelación grave
      if (r && b && favor === 'cliente' && r.motivo === 'no_vino' && tenia && fee) { mover(b.providerId, -fee, 'Penalidad por no presentarse', 'cobro'); b.feeStatus = 'penalidad'; (DB.castigo ||= {})[b.providerId] = Date.now() + 14 * 864e5; save(); } },
    // Quien canceló tarde baja en los resultados por unos días
    async listServices() { const L = await _listServices16(); const K = DB.castigo || {}; return L.map(s => K[s.providerId] > Date.now() ? { ...s, penalizado: true } : s); }
  });
  // ==== /v16 demo ====
  // ==== v17 demo: recompensas por completar el perfil, presentación y Libro de Reclamaciones ====
  Object.assign(API, {
    // Revisa qué cumple la persona y paga lo que falte (una vez por DNI). Devuelve la lista para pintarla.
    async rewards() {
      const u = need(); const esProv = DB.services.some(x => x.providerId === u.id) || u.role === 'proveedor';
      const v = DB.verifs.find(x => x.userId === u.id); const ok = !!v && v.status === 'aprobado';
      const pres = (DB.presentacion || {})[u.id];
      const sv = DB.services.find(x => x.providerId === u.id);
      const refs = (DB.referidos || []).filter(r => r.invita === u.id && r.pagado).length;
      const cumple = {
        correo: u.emailOk !== false,
        identidad: ok,
        cul: ok && !!(v.cul && v.cul.numero),
        presentacion: !!pres && pres.estado === 'aprobado',
        perfil: !!sv && String(sv.desc || '').length >= 60 && ((DB.zonas || {})[u.id] || []).length > 0 && ((DB.horarios || {})[u.id] || []).length > 0,
        ref3: refs >= 3, ref10: refs >= 10 };
      const llave = u.dniHash || u.id; const pagos = ((DB.recompensas ||= {})[llave] ||= {});
      let nuevo = 0;
      const L = (C.RECOMPENSAS || []).filter(r => r.para === 'todos' || esProv).map(r => {
        if (cumple[r.id] && !pagos[r.id]) { pagos[r.id] = Date.now(); mover(u.id, r.monto, 'Recompensa: ' + r.txt, 'bono'); nuevo += r.monto;
          notificar(u.id, { icon: 'gift', title: `Ganaste ${'S/ ' + r.monto}`, text: r.txt }); }
        return { ...r, estado: pagos[r.id] ? 'cobrado' : 'pendiente', cuando: pagos[r.id] || null,
          avance: r.id === 'ref3' ? Math.min(refs, 3) + '/3' : r.id === 'ref10' ? Math.min(refs, 10) + '/10' : r.id === 'presentacion' && pres ? pres.estado : null };
      });
      if (nuevo) save();
      return { lista: L, ganado: L.filter(r => r.estado === 'cobrado').reduce((a, r) => a + r.monto, 0), total: L.reduce((a, r) => a + r.monto, 0), nuevo, esProv };
    },
    async myPresentation() { const u = need(); const p = (DB.presentacion || {})[u.id]; return p ? { ...p, video: files['pres' + u.id + 'v'] || null, fotos: (p.fotos || []).map((f, i) => files['pres' + u.id + 'f' + i] || f) } : null; },
    async savePresentation({ video, fotos }) {
      const u = need(); await wait(400);
      if (!video && !(fotos && fotos.length >= 3)) throw new Error('Sube un video corto o al menos 3 fotos');
      if (video) files['pres' + u.id + 'v'] = video;
      (fotos || []).forEach((f, i) => { files['pres' + u.id + 'f' + i] = f; });
      (DB.presentacion ||= {})[u.id] = { estado: 'pendiente', tieneVideo: !!video, nFotos: (fotos || []).length, fotos: (fotos || []).map(() => ''), ts: Date.now() };
      save();
      // En el demo el equipo "revisa" a los 4 segundos
      setTimeout(() => { const p = DB.presentacion[u.id]; if (p && p.estado === 'pendiente') { p.estado = 'aprobado'; notificar(u.id, { icon: 'video', title: 'Tu presentación fue aprobada', text: 'Ya se ve en tu anuncio' }); save(); } }, 4000);
    },
    presentationOf(providerId) { const p = (DB.presentacion || {})[providerId]; if (!p || p.estado !== 'aprobado') return null;
      return { video: files['pres' + providerId + 'v'] || null, fotos: Array.from({ length: p.nFotos || 0 }, (_, i) => files['pres' + providerId + 'f' + i]).filter(Boolean) }; },

    async allPresentations() { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo');
      return Object.entries(DB.presentacion || {}).map(([id, p]) => ({ userId: id, name: (DB.users[Object.keys(DB.users).find(e => DB.users[e].id === id)] || {}).name || id, ...p, video: files['pres' + id + 'v'] || null, fotos: Array.from({ length: p.nFotos || 0 }, (_, i) => files['pres' + id + 'f' + i]).filter(Boolean) })); },
    async reviewPresentation(userId, aprobar, nota) { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); const p = (DB.presentacion || {})[userId]; if (!p) return;
      p.estado = aprobar ? 'aprobado' : 'rechazado'; p.nota = nota || ''; notificar(userId, { icon: 'video', title: aprobar ? 'Tu presentación fue aprobada' : 'Revisa tu presentación', text: nota || (aprobar ? 'Ya se ve en tu anuncio' : 'No la pudimos aprobar') }); save(); },
    // ---- Libro de Reclamaciones (Código de Protección y Defensa del Consumidor) ----
    async libroRegistrar(d) {
      await wait(400); const u = me();
      for (const k of ['nombre', 'documento', 'domicilio', 'correo', 'tipo', 'detalle', 'pedido']) if (!String(d[k] || '').trim()) throw new Error('Completa todos los campos obligatorios');
      if (!/^\d{8,12}$/.test(String(d.documento).trim())) throw new Error('Documento no válido');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.correo).trim())) throw new Error('Correo no válido');
      const hoy = Date.now(); const L = (DB.libro ||= []);
      if (L.filter(x => x.documento === d.documento && hoy - x.ts < 864e5).length >= 5) throw new Error('Llegaste al límite de 5 registros por día');
      const n = L.length + 1; const anio = new Date().getFullYear();
      const row = { id: uid(), numero: `LR-${anio}-${String(n).padStart(6, '0')}`, ts: hoy, userId: u ? u.id : null, estado: 'abierto', vence: diasHabiles(hoy, 15),
        ...Object.fromEntries(['nombre', 'documento', 'domicilio', 'telefono', 'correo', 'apoderado', 'bien', 'monto', 'descripcion', 'tipo', 'detalle', 'pedido', 'codigoCita'].map(k => [k, String(d[k] || '').trim().slice(0, 2000)])) };
      L.unshift(row); save();
      enviarCorreo(row.correo, 'libro', { ...row, nuevo: true, empresa: C.EMPRESA });
      (Object.values(DB.users).filter(x => x.role === 'admin')).forEach(a => notificar(a.id, { icon: 'book', title: `Nuevo ${row.tipo} ${row.numero}`, text: row.nombre }));
      return row;
    },
    async libroMios() { const u = me(); if (!u) return []; return (DB.libro || []).filter(x => x.userId === u.id); },
    async libroTodos() { const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo'); return DB.libro || []; },
    async libroResponder(id, respuesta) {
      const u = need(); if (u.role !== 'admin') throw new Error('Solo el equipo');
      const r = (DB.libro || []).find(x => x.id === id); if (!r) return; if (!String(respuesta || '').trim()) throw new Error('Escribe la respuesta');
      r.respuesta = String(respuesta).trim().slice(0, 4000); r.respondido = Date.now(); r.estado = 'respondido'; save();
      enviarCorreo(r.correo, 'libro', { ...r, empresa: C.EMPRESA });
    }
  });
  function diasHabiles(desde, n) { const d = new Date(desde); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w !== 0 && w !== 6) k++; } return d.getTime(); }
  // ==== /v17 demo ====
  // ==== v18 demo: trabajos realizados y registro de ubicaciones de la cita ====
  const _ls18 = API.listServices, _mb18 = API.myBookings, _viaje18 = API._viaje, _track18 = API.trackBooking, _start18 = API.startTrip;
  const hashN = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const logUb = (b, uid, evento, pos) => { (DB.ubic ||= []).unshift({ bookingId: b.id, userId: uid, evento, lat: pos ? pos.lat : null, lng: pos ? pos.lng : null, acc: pos ? pos.acc || null : null, ts: Date.now() }); DB.ubic = DB.ubic.slice(0, 2000); };
  Object.assign(API, {
    async listServices() {
      const L = await _ls18(); const hechos = {};
      (DB.bookings || []).forEach(b => { if (b.status === 'terminada') hechos[b.providerId] = (hechos[b.providerId] || 0) + 1; });
      return L.map(s => ({ ...s, trabajos: (hechos[s.providerId] || 0) + (esSeed(s.providerId) ? Math.round((s.n || 0) * 1.2) + hashN(s.providerId) % 9 : 0) }));
    },
    async myBookings() {
      const u = need(); const L = await _mb18(); let cambio = false;
      const out = L.map(b => { const raw = DB.bookings.find(x => x.id === b.id) || {};
        return { ...b, llegadaTs: raw.llegadaTs || null }; });
      if (cambio) save(); return out;
    },
    _viaje(bk, paso) { if (paso === 'llega' && !bk.llegadaTs) { bk.llegadaTs = Date.now(); if (esSeed(bk.providerId)) logUb(bk, bk.providerId, 'llegada', bk.trip ? { lat: bk.trip.a[0], lng: bk.trip.a[1] } : null); }
      return _viaje18(bk, paso); },
    async startTrip(id) { const r = await _start18(id); const b = DB.bookings.find(x => x.id === id); if (b) { logUb(b, b.providerId, 'salida', null); save(); } return r; },
    async arrived(id, codigo, pos) {
      const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b || b.providerId !== u.id) throw new Error('No autorizado');
      b.llegadaTs = Date.now(); logUb(b, u.id, 'llegada', pos);
      if (b.trip) { b.trip.pos = null; } _viaje18(b, 'llega'); save();
    },
    async updateLocation(id, lat, lng, acc) { const b = DB.bookings.find(x => x.id === id); if (!b || b.status !== 'en_camino' || !b.trip) return;
      b.trip.pos = [lat, lng]; b.trip.posTs = Date.now(); const ult = (DB.ubic || []).find(x => x.bookingId === id && x.evento === 'posicion');
      if (!ult || Date.now() - ult.ts > 55e3) logUb(b, b.providerId, 'posicion', { lat, lng, acc }); save(); },
    async trackBooking(id) { const b = DB.bookings.find(x => x.id === id); if (!b || !b.trip || b.status !== 'en_camino') return b && b.trip ? { pos: null } : null;
      if (!esSeed(b.providerId) && !b.trip.pos) return { pos: null, km: b.trip.km };
      const t = await _track18(id); return t && { ...t, posAt: b.trip.posTs || Date.now() }; },
    async bookingLocations(id) { const u = need(); const b = DB.bookings.find(x => x.id === id); if (!b || (u.role !== 'admin' && ![b.clientId, b.providerId].includes(u.id))) throw new Error('No autorizado');
      return (DB.ubic || []).filter(x => x.bookingId === id); }
  });
  // ==== /v18 demo ====
  // ==== v19 demo: portada del anuncio y datos extra de los chats ====
  const _lc19 = API.listChats;
  Object.assign(API, {
    async setCover(sid, portada) { const u = need(); const sv = DB.services.find(x => x.id === sid && x.providerId === u.id); if (!sv) throw new Error('No autorizado');
      const lema = String(portada.lema || '').slice(0, 60); sv.portada = portada.foto ? { foto: portada.foto, lema } : { estilo: portada.estilo || 'rubro', lema }; save(); },
    async listChats() { const L = await _lc19();
      return L.map(c => { const raw = DB.chats.find(x => x.id === c.id) || {}; const b = (DB.bookings || []).filter(x => x.chatId === c.id).sort((a, z) => (z.created || 0) - (a.created || 0))[0];
        const sv = DB.services.find(x => x.id === raw.serviceId) || {}; return { ...c, needId: raw.needId || null, cita: b ? b.status : null, online: !!sv.online && raw.providerId !== (me() || {}).id }; }); }
  });
  // ==== /v19 demo ====
  // ==== v22 demo: categorías nuevas (Gasfitería y Reparaciones en Construcción; sin traslado ni reparto) ====
  const _ls22 = API.listServices, QUITADAS = ['Traslado de objetos', 'Reparto de encargos'], A_CONSTR = ['Gasfitería', 'Reparaciones y mantenimiento del hogar'];
  Object.assign(API, { async listServices() { return (await _ls22()).filter(x => !QUITADAS.includes(x.sub)).map(x => A_CONSTR.includes(x.sub) ? { ...x, cat: 'construccion' } : x); } });
  try { (DB.services || []).forEach(x => { if (A_CONSTR.includes(x.sub)) x.cat = 'construccion'; }); (DB.needs || []).forEach(x => { if (A_CONSTR.includes(x.sub)) x.cat = 'construccion'; }); } catch (e) {}
  // ==== /v22 demo ====
  // ==== v29 demo: búsqueda urgente ====
  { const U = () => (window.SAVEDAY_CONFIG || {}).URGENTE || {};
    const km2 = (d1, d2) => { const a = GEO_DEMO[d1], b = GEO_DEMO[d2]; return a && b ? Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 108) : null; };
    const hoy = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
    const etaDe = (q, c, n) => { const m = /llego en (\d+)/i.exec(q.detail || ''); if (m) return +m[1]; const s = DB.services.find(x => x.id === c.serviceId) || {}; const k = km2(s.dist, n.dist); return Math.max(10, Math.round(8 + (k == null ? 5 : k) * 3)); };
    const _cn29 = API.createNeed, _nq29 = API.needQuotes, _qn29 = API.quoteNeed;
    const mia = id => { const u = need(); const n = DB.needs.find(x => x.id === id && x.clientId === u.id); if (!n) throw new Error('No encontramos tu urgencia'); return n; };
    Object.assign(window.API, {
      async createNeed(n) { const id = await _cn29(n); const nd = DB.needs.find(x => x.id === id); if (nd && /^Ahora/.test(n.when || '')) { nd.radio = U().RADIO_KM || 8; save(); } return id; },
      async needQuotes(id) { const L = await _nq29(id); const n = DB.needs.find(x => x.id === id); if (!n || !/^Ahora/.test(n.when || '')) return L;
        return L.map(q => ({ ...q, eta: etaDe(q, DB.chats.find(c => c.id === q.chatId) || {}, n) })); },
      async urgStatus(id) { const u = need(); const n = mia(id); const radio = n.radio || U().RADIO_KM || 8;
        const cerca = DB.services.filter(s => s.active && s.verified !== false && s.online && s.cat === n.cat && s.providerId !== u.id && (km2(s.dist, n.dist) == null || km2(s.dist, n.dist) <= radio));
        const quotes = await API.needQuotes(id); const seg = (Date.now() - n.ts) / 1000; const avisados = Math.max(cerca.length, quotes.length);
        return { need: { id, status: n.status, urgent: n.urgent, when: n.when, radio, ts: n.ts, lat: n.lat ?? null, lng: n.lng ?? null, cat: n.cat, sub: n.sub, dist: n.dist, desc: n.desc, chosenChat: n.chosenChat },
          avisados, vieron: Math.min(avisados, Math.max(quotes.length, Math.floor(seg / 2.5))), cerca: cerca.slice(0, 6).map(s => s.id), quotes }; },
      async urgAmpliar(id) { const n = mia(id); n.radio = U().RADIO_MAX_KM || 15; save(); },
      async urgANormal(id) { const n = mia(id); n.urgent = false; n.when = 'Esta semana'; n.whenKey = 'semana'; save(); },
      async urgAceptar(id, q) { const n = mia(id); await API.chooseQuote(id, q.chatId, q.msgId);
        return API.createBooking({ serviceId: q.serviceId, chatId: q.chatId, date: hoy(), slot: q.slot || `Ahora · llega en ~${q.eta || 20} min`, hours: 1, desc: n.desc, total: q.amount, dist: n.dist }); },
      async quoteNeed(id, q) { const r = await _qn29(id, q); const n = DB.needs.find(x => x.id === id); const u = me();
        if (n && /^Ahora/.test(n.when || '') && esSeed(n.clientId)) setTimeout(() => { const bk = DB.bookings.find(b => b.providerId === u.id && b.clientId === n.clientId && b.status === 'pendiente');
          if (bk) { bk.date = hoy(); bk.slot = `Ahora · llega en ~${q.eta || 15} min`; save(); } }, 8300);
        return r; },
      // Solo en el demo: simula que un cliente cercano pide una urgencia de tu rubro, para ver la alerta del técnico
      async urgDemo() { const u = need(); const s = DB.services.find(x => x.providerId === u.id && x.active); if (!s) throw new Error('Primero publica un servicio');
        const t = (U().TIPOS || []).find(x => x.cat === s.cat && x.sub === s.sub) || (U().TIPOS || []).find(x => x.cat === s.cat);
        const desc = { agua: 'Se rompió el caño debajo del lavadero y sale mucha agua', desague: 'El desagüe de la cocina está atorado y rebalsa', luz: 'Se fue la luz en toda la casa y salta la llave del tablero', llave: 'Me quedé afuera de mi departamento, las llaves están adentro' }[(t || {}).id] || `Necesito ayuda urgente con ${s.sub.toLowerCase()}`;
        const nd = { id: uid(), clientId: 'c-urg', clientInfo: { name: 'Lucía Ramos', seed: 3606, g: 'f', age: 31 }, cat: s.cat, sub: t ? t.sub : s.sub, desc, budget: 'Urgente · a convenir', when: 'Ahora (urgente)', whenKey: 'ahora', urgent: true, radio: U().RADIO_KM || 8,
          dist: GEO_DEMO[s.dist] ? s.dist : 'Miraflores', ts: Date.now(), status: 'abierta', quotes: 0, fotoKeys: [] };
        DB.needs.unshift(nd); save(); return nd.id; }
    }); }
  // ==== /v29 demo ====
  // ==== v31 demo: direcciones guardadas ====
  { const mias = () => { const u = need(); return ((DB.direcciones ||= {})[u.id] ||= []); };
    const orden = L => [...L].sort((a, b) => (b.pred - a.pred) || (b.usos - a.usos) || ((b.usadaTs || 0) - (a.usadaTs || 0)));
    Object.assign(window.API, {
      async misDirecciones() { if (!me()) return []; return orden(mias()).map(x => ({ ...x })); },
      async guardarDireccion(x) { const L = mias(); const et = String(x.etiqueta || '').trim().slice(0, 30);
        if (!et) throw new Error('Ponle un nombre, por ejemplo Casa'); if (x.lat == null && !x.dist) throw new Error('Marca la ubicación o elige el distrito');
        let r = x.id && L.find(y => y.id === x.id);
        if (!r) { if (L.length >= 5) throw new Error('Puedes guardar hasta 5 direcciones'); r = { id: uid(), usos: 0, usadaTs: 0 }; L.push(r); }
        Object.assign(r, { etiqueta: et, ref: String(x.ref || '').trim().slice(0, 140), dist: x.dist || null, lat: x.lat ?? null, lng: x.lng ?? null, pred: !!x.pred || L.length === 1 });
        if (r.pred) L.forEach(y => { if (y !== r) y.pred = false; }); else if (!L.some(y => y.pred)) orden(L)[0].pred = true;
        save(); return r.id; },
      async borrarDireccion(id) { const L = mias(); const i = L.findIndex(y => y.id === id); if (i < 0) return; const era = L[i].pred; L.splice(i, 1); if (era && L.length) orden(L)[0].pred = true; save(); },
      async usarDireccion(id) { const r = mias().find(y => y.id === id); if (r) { r.usos++; r.usadaTs = Date.now(); save(); } }
    }); }
  // ==== /v31 demo ====
})();
