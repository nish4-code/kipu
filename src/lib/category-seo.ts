export interface CategoryFaqItem {
  question: string;
  answer: string;
}

export interface CategoryQuickLink {
  label: string;
  href: string;
  detail: string;
}

export interface CategoryComparisonRow {
  regime: string;
  vacations: string;
  bonus: string;
  health: string;
  bestFor: string;
}

export interface CategorySeoProfile {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  heroLead: string;
  heroProof: string;
  feedHeading: string;
  feedSubtext: string;
  isJobsHub?: boolean;
  editorialHeading: string;
  editorialIntro: string;
  subSections: {
    h3: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  quickLinksHeading?: string;
  quickLinksIntro?: string;
  quickLinks?: CategoryQuickLink[];
  comparisonHeading?: string;
  comparisonRows?: CategoryComparisonRow[];
  faqHeading: string;
  faqs: CategoryFaqItem[];
}

export function getCategorySeo(slug: string, year: number): CategorySeoProfile | null {
  if (slug === "empleos-y-practicas") {
    return {
      metaTitle: `Convocatorias CAS Vigentes en Perú ${year} | Empleos y Prácticas del Estado`,
      metaDescription: `Revisa las convocatorias CAS vigentes en Perú ${year}, plazas del régimen 728, prácticas D.L. 1401 y Empleos Perú con sueldo, requisitos y fecha límite oficial.`,
      h1: `Convocatorias CAS vigentes en Perú ${year}: Empleos y prácticas del Estado`,
      heroLead:
        "Consulta en un solo lugar las plazas abiertas hoy en ministerios, municipalidades, gobiernos regionales y empresas formales. Cada ficha resume remuneración, requisitos mínimos, cronograma y enlace directo al portal oficial.",
      heroProof:
        "Datos actualizados a diario desde Talento Perú (SERVIR) y Empleos Perú (MTPE).",
      feedHeading: "Convocatorias de trabajo del Estado abiertas hoy",
      feedSubtext:
        "Filtra por departamento, sueldo, modalidad o fecha de cierre. Si una plaza vence, la marcamos de inmediato para que no pierdas tiempo postulando fuera de plazo.",
      isJobsHub: true,
      editorialHeading: "Cómo postular a una convocatoria CAS en Talento Perú paso a paso",
      editorialIntro:
        "Postular al sector público en Perú sigue reglas formales estrictas: un anexo sin firma o una constancia sin fechas exactas basta para quedar descalificado en la evaluación curricular. Revisa estos puntos antes de subir tu expediente.",
      subSections: [
        {
          h3: "Requisitos básicos y documentos obligatorios (CV documentado y anexos)",
          paragraphs: [
            "En la mayoría de procesos CAS (D.L. 1057) no basta enviar un currículum resumido. La entidad evalúa únicamente lo que acreditas con documentos legibles y foliados dentro del plazo del cronograma.",
          ],
          bullets: [
            "DNI vigente y grado o título profesional registrado en SUNEDU o MINEDU.",
            "Constancias o certificados de trabajo con fecha exacta de inicio y fin para sustentar experiencia general y específica.",
            "Certificados de cursos o diplomados con horas lectivas visibles cuando el perfil los exija.",
            "Formatos propios de la entidad: ficha curricular y declaraciones juradas de no tener impedimentos para contratar con el Estado ni nepotismo.",
            "Acreditación de bonificaciones de ley si corresponde: 10% para Licenciados de las Fuerzas Armadas y 15% para personas con discapacidad registrada en CONADIS.",
          ],
        },
        {
          h3: "Prácticas preprofesionales y profesionales en el Estado",
          paragraphs: [
            "Si aún estudias o egresaste hace menos de 24 meses, puedes postular bajo el Decreto Legislativo 1401. Estas plazas no exigen experiencia previa y otorgan una subvención económica mensual mínima equivalente a la Remuneración Mínima Vital.",
            "Para prácticas preprofesionales te pedirán carta de presentación de tu universidad o instituto y constancia de ciclo; para prácticas profesionales, constancia de egresado antes de tramitar el título.",
          ],
        },
      ],
      comparisonHeading: "Diferencias entre régimen CAS (D.L. 1057), 728 y Locación de Servicios",
      comparisonRows: [
        {
          regime: "CAS (D.L. 1057)",
          vacations: "30 días al año",
          bonus: "Aguinaldo estatal (julio y diciembre)",
          health: "EsSalud a cargo de la entidad",
          bestFor: "Profesionales y técnicos que buscan planilla estatal",
        },
        {
          regime: "Régimen 728",
          vacations: "30 días al año",
          bonus: "2 gratificaciones completas + CTS",
          health: "EsSalud + asignación familiar",
          bestFor: "Empresas públicas, SUNAT, SBS, reguladores y sector privado",
        },
        {
          regime: "Locación (Terceros)",
          vacations: "No aplica",
          bonus: "No aplica (recibo por honorarios)",
          health: "Por cuenta propia",
          bestFor: "Servicios puntuales por entregables sin horario fijo",
        },
      ],
      faqHeading: "Preguntas frecuentes sobre convocatorias CAS en Perú",
      faqs: [
        {
          question: "¿Puedo postular a una convocatoria CAS sin experiencia?",
          answer:
            "Sí. Varias entidades abren plazas para auxiliares, asistentes y prácticas bajo el D.L. 1401 sin experiencia previa. Usa el filtro de búsqueda con términos como prácticas o asistente para ubicarlas más rápido.",
        },
        {
          question: "¿Cómo se cuenta la experiencia laboral en procesos de SERVIR?",
          answer:
            "SERVIR cuenta el tiempo acreditado desde la fecha de emisión de la constancia de egresado (salvo prácticas profesionales del último año) y descuenta los periodos traslapados cuando trabajaste en dos sitios a la vez. Puedes verificar tu total exacto en nuestra Calculadora de Experiencia CAS.",
        },
        {
          question: "¿Cuánto me descuentan realmente de un sueldo CAS?",
          answer:
            "De tu remuneración bruta se descuenta el aporte a ONP (13%) o AFP (alrededor de 11.4% según comisión) y, si tus ingresos proyectados superan las 7 UIT al año, la retención de Renta de Quinta Categoría.",
        },
        {
          question: "¿Kipu recibe postulaciones o cobra por inscribirse?",
          answer:
            "No. Todas las postulaciones en el Estado y en Empleos Perú son 100% gratuitas y se realizan exclusivamente en el portal oficial de cada entidad. Kipu resume las bases y te lleva directo al enlace oficial.",
        },
      ],
    };
  }

  if (slug === "cursos-y-becas") {
    return {
      metaTitle: `Cursos Gratuitos con Certificado y Becas en Perú ${year} | PRONABEC y MTPE`,
      metaDescription: `Descubre cursos gratuitos con certificado en Perú ${year}, Beca 18 PRONABEC, becas internacionales y capacitaciones del Estado con requisitos y fechas oficiales.`,
      h1: `Cursos gratuitos con certificado y becas en Perú ${year}`,
      heroLead:
        "Reunimos capacitaciones gratuitas avaladas por entidades públicas, universidades y programas de becas como PRONABEC. Revisa modalidad, duración, requisitos y enlace de inscripción oficial antes de que cierren los cupos.",
      heroProof:
        "Convocatorias verificadas de PRONABEC, MTPE, MINEDU, SUNAFIL y organismos reguladores.",
      feedHeading: "Becas y cursos con inscripción abierta hoy",
      feedSubtext:
        "Cada ficha detalla si incluye certificación gratuita, modalidad virtual o presencial y el enlace oficial de matrícula.",
      editorialHeading: "Cómo aprovechar becas estatales y cursos gratuitos en Perú",
      editorialIntro:
        "Tanto en concursos de PRONABEC como en convocatorias CAS, los certificados emitidos por instituciones públicas o universidades licenciadas suman puntaje real en tu perfil profesional.",
      subSections: [
        {
          h3: "Requisitos clave para postular a Beca 18 y becas PRONABEC",
          paragraphs: [
            "Beca 18 cubre matrícula, pensión, alimentación y materiales para jóvenes con alto rendimiento académico en los dos últimos años de secundaria. La inscripción se realiza por internet en el portal de PRONABEC durante la etapa de preselección.",
          ],
          bullets: [
            "Tener nacionalidad peruana y haber concluido la secundaria en una institución reconocida por el MINEDU.",
            "Acreditar tercio o medio superior según la modalidad (Ordinaria, VRAEM, Huallaga, FF.AA., Protección o EIB).",
            "Contar con clasificación socioeconómica SISFOH vigente para la modalidad Ordinaria.",
            "Ingresar a una universidad o instituto elegible antes de la etapa de selección.",
          ],
        },
        {
          h3: "Cursos gratuitos con certificado válidos para tu CV",
          paragraphs: [
            "Prioriza capacitaciones que indiquen número de horas lectivas y código de verificación digital. Las plataformas del MTPE (Capacítate), MINEDU, SUNAFIL y universidades nacionales emiten constancias sin costo al aprobar la evaluación final.",
          ],
        },
      ],
      quickLinksHeading: "Prepárate antes de postular a una beca",
      quickLinksIntro: "Usa nuestras herramientas gratuitas para llegar listo al examen y presentar tu expediente ordenado.",
      quickLinks: [
        {
          label: "Simulacro Beca 18",
          href: "/herramientas/simulacros",
          detail: "Practica razonamiento verbal y matemático con puntaje inmediato.",
        },
        {
          label: "Generador de CV en PDF",
          href: "/herramientas/generador-cv",
          detail: "Incluye tus certificaciones con un formato limpio y sin marcas de agua.",
        },
      ],
      faqHeading: "Preguntas frecuentes sobre cursos gratuitos y becas",
      faqs: [
        {
          question: "¿Los cursos del Estado realmente entregan certificado gratis?",
          answer:
            "Sí. Los programas de MTPE, SUNAFIL, OSINERGMIN y otras entidades públicas emiten constancia digital gratuita cuando completas el mínimo de asistencia y apruebas el cuestionario final.",
        },
        {
          question: "¿Puedo postular a Beca 18 si ya empecé una carrera?",
          answer:
            "En la mayoría de modalidades de Beca 18 no se permite haber cursado estudios superiores previamente, salvo excepciones específicas establecidas en las bases anuales de PRONABEC.",
        },
      ],
    };
  }

  if (slug === "programas-y-subsidios") {
    return {
      metaTitle: `Programas Sociales, Bonos y Techo Propio en Perú ${year} | Requisitos`,
      metaDescription: `Consulta los requisitos de Techo Propio ${year}, Bono Familiar Habitacional, padrones del MIDIS y subsidios vigentes del Estado peruano con fuentes oficiales.`,
      h1: `Programas sociales, bonos y Techo Propio en Perú ${year}`,
      heroLead:
        "Información clara y verificada sobre subsidios de vivienda, apoyos económicos del MIDIS y fondos productivos. Explicamos quién califica, qué documentos piden y dónde consultar padrones sin caer en enlaces falsos.",
      heroProof:
        "Información resumida de Fondo MIVIVIENDA, MIDIS, SISFOH y Agroideas.",
      feedHeading: "Subsidios, bonos y padrones vigentes",
      feedSubtext:
        "Revisa montos actualizados, criterios de focalización y canales oficiales de consulta.",
      editorialHeading: "Techo Propio y subsidios del Estado: qué debes validar primero",
      editorialIntro:
        "Casi todos los programas sociales y bonos habitacionales en Perú cruzan datos con el padrón de hogares (SISFOH) y Registros Públicos (SUNARP). Verificar estos dos puntos antes de postular evita rechazos automáticos.",
      subSections: [
        {
          h3: "Techo Propio y Bono Familiar Habitacional (BFH): requisitos principales",
          paragraphs: [
            "El Bono Familiar Habitacional es un subsidio no reembolsable administrado por el Fondo MIVIVIENDA para comprar una vivienda nueva o construir en terreno propio.",
          ],
          bullets: [
            "Conformar un grupo familiar y no haber recibido apoyo habitacional previo del Estado.",
            "No superar el tope de ingreso familiar mensual fijado para la modalidad (Construcción en Sitio Propio o Adquisición de Vivienda Nueva).",
            "No figurar como propietario de otra vivienda o terreno adicional a nivel nacional.",
            "Para construcción, contar con el terreno inscrito en SUNARP sin cargas y acreditar el ahorro mínimo exigido.",
          ],
        },
        {
          h3: "Cómo consultar tu clasificación socioeconómica en el SISFOH",
          paragraphs: [
            "Si buscas acceder a programas del MIDIS (Pensión 65, Juntos, Contigo) o becas sociales, verifica que tu hogar figure actualizado en la Unidad Local de Empadronamiento (ULE) de tu municipalidad distrital.",
          ],
        },
      ],
      faqHeading: "Preguntas frecuentes sobre bonos y Techo Propio",
      faqs: [
        {
          question: "¿Los solteros pueden postular a Techo Propio?",
          answer:
            "Pueden postular si conforman un grupo familiar con dependientes económicos declarados (por ejemplo, padres, hermanos menores o hijos) y cumplen los límites de ingresos y propiedad establecidos por el Ministerio de Vivienda.",
        },
        {
          question: "¿Se debe pagar a tramitadores para acceder a un bono estatal?",
          answer:
            "Nunca. Todos los trámites del Fondo MIVIVIENDA, MIDIS y SISFOH son gratuitos y se gestionan directamente en oficinas autorizadas o portales .gob.pe.",
        },
      ],
    };
  }

  if (slug === "licitaciones-y-compras") {
    return {
      metaTitle: `Licitaciones del Estado SEACE en Perú ${year} | Compras y Menores a 8 UIT`,
      metaDescription: `Explora licitaciones del Estado en el SEACE ${year}, contrataciones menores a 8 UIT y oportunidades para proveedores MYPES con montos, entidades y plazos oficiales.`,
      h1: `Licitaciones del Estado SEACE y compras públicas en Perú ${year}`,
      heroLead:
        "Monitorea procesos vigentes de bienes, servicios y obras publicados en el ecosistema de contrataciones públicas. Cada ficha sintetiza entidad convocante, objeto, valor referencial y fecha límite para presentar propuestas.",
      heroProof:
        "Procesos extraídos de datos abiertos OECE / SEACE y Perú Compras.",
      feedHeading: "Licitaciones públicas y contrataciones vigentes",
      feedSubtext:
        "Filtra por departamento o busca por rubro, entidad o código de proceso para detectar oportunidades comerciales a tiempo.",
      editorialHeading: "Requisitos básicos para venderle al Estado peruano",
      editorialIntro:
        "Tanto empresas consolidadas como MYPES y proveedores independientes pueden contratar con municipalidades, ministerios y gobiernos regionales si mantienen su documentación habilitada.",
      subSections: [
        {
          h3: "Registro Nacional de Proveedores (RNP) y contrataciones menores a 8 UIT",
          paragraphs: [
            "Las contrataciones iguales o menores a 8 UIT son la puerta de entrada más rápida para MYPES y consultores porque requieren cotización directa y plazos más cortos que una licitación pública.",
          ],
          bullets: [
            "RUC activo y habido en SUNAT con actividad económica acorde al rubro.",
            "Inscripción vigente en el Registro Nacional de Proveedores (RNP) para montos superiores a 1 UIT.",
            "No contar con inhabilitación vigente ni impedimentos legales para contratar con el Estado.",
            "Cuenta de Código de Cuenta Interbancaria (CCI) vinculada al RUC para recibir pagos del Tesoro Público.",
          ],
        },
      ],
      faqHeading: "Preguntas frecuentes sobre licitaciones SEACE",
      faqs: [
        {
          question: "¿Necesito RNP para contrataciones menores a 1 UIT?",
          answer:
            "Para contrataciones cuyo monto sea igual o menor a 1 UIT no se exige inscripción previa en el RNP, aunque sí debes mantener tu RUC activo y habido en SUNAT.",
        },
        {
          question: "¿Dónde se descargan las bases integradas y se presenta la oferta?",
          answer:
            "La descarga de bases y la presentación electrónica de propuestas se realizan exclusivamente en el buscador público del SEACE y en los portales oficiales de cada entidad convocante.",
        },
      ],
    };
  }

  if (slug === "tramites-y-comunicados") {
    return {
      metaTitle: `Trámites del Estado en Perú ${year} | RENIEC, MTC, SUNAT y Comunicados`,
      metaDescription: `Fechas límite y guías prácticas para renovar DNI electrónico en RENIEC, licencias MTC, trámites SUNAT y comunicados oficiales en Perú ${year}.`,
      h1: `Trámites y comunicados oficiales en Perú ${year}`,
      heroLead:
        "Centralizamos avisos importantes, vencimientos y pasos claros para resolver trámites ciudadanos frecuentes ante RENIEC, MTC, SUNAT y MINEDU sin perder citas ni pagar de más.",
      heroProof:
        "Avisos verificados directamente en portales institucionales de Gob.pe.",
      feedHeading: "Comunicados y trámites con plazo vigente",
      feedSubtext:
        "Consulta requisitos, tasas vigentes y enlace directo al trámite oficial en línea.",
      editorialHeading: "Trámites ciudadanos más consultados en Perú",
      editorialIntro:
        "Antes de acercarte a una agencia presencial, revisa si el trámite puede iniciarse por internet mediante Págalo.pe y la aplicación oficial de la entidad.",
      subSections: [
        {
          h3: "Cómo renovar el DNI electrónico vencido o por caducidad en RENIEC",
          paragraphs: [
            "Puedes renovar tu DNI electrónico por caducidad desde 60 días antes de su vencimiento o cuando ya expiró, sin necesidad de hacer colas si utilizas el canal virtual de RENIEC.",
          ],
          bullets: [
            "Realiza el pago de la tasa correspondiente en Págalo.pe o en el Banco de la Nación con tu número de DNI.",
            "Descarga la app DNI BioFacial para validar tu identidad y capturar la fotografía actualizada.",
            "Completa la solicitud en el portal web de RENIEC eligiendo la oficina de recojo más cercana.",
            "Haz seguimiento al estado del trámite y recoge el documento cuando figure al 100%.",
          ],
        },
      ],
      quickLinksHeading: "Herramienta recomendada para trámites MTC",
      quickLinksIntro: "Si estás tramitando o revalidando tu licencia de conducir, practica antes con el balotario.",
      quickLinks: [
        {
          label: "Simulacro Examen de Reglas MTC",
          href: "/herramientas/simulacros",
          detail: "Practica gratis preguntas tipo examen real con corrección inmediata.",
        },
      ],
      faqHeading: "Preguntas frecuentes sobre trámites en Perú",
      faqs: [
        {
          question: "¿Puedo renovar mi DNI electrónico totalmente por internet?",
          answer:
            "Sí. El pago se realiza en Págalo.pe, la validación biométrica se hace desde el celular con la app DNI BioFacial y el recojo se realiza presencialmente en la agencia RENIEC que elijas.",
        },
        {
          question: "¿Cuál es la nota mínima para aprobar el examen de reglas del MTC?",
          answer:
            "El examen oficial consta de 40 preguntas con un límite de 40 minutos y necesitas al menos 35 respuestas correctas para aprobar.",
        },
      ],
    };
  }

  return null;
}
