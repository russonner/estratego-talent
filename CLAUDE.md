# CLAUDE.md — Estratego Talent

Instrucciones de comportamiento para todas las sesiones de este proyecto.

---

## Proyecto
Sitio web de Estratego Talent en `index.html`. Single-file HTML+CSS+JS.
- **Producción:** estratego.com.mx vía Vercel (auto-deploy al push a `main`)
- **Flujo:** editar → commit → push directo, sin pedir confirmación

---

## Reglas generales
- Hacer `git commit + git push origin main` automáticamente después de cada cambio aprobado
- Actualizar la sección "Historial de sesiones" del README.md al final de cada sesión
- No pedir confirmación para el push en este proyecto
- Todo el contenido del sitio en español, excepto la sección internacional que es bilingüe
- Trato de **tú** en todo el sitio, a empresas y a candidatos; nunca de usted (regla de Alejandro, dic 2026)

---

## Agentes disponibles

| # | Agente | Para qué se activa |
|---|--------|--------------------|
| 1 | 🔍 Code Review | Revisar bugs / seguridad / performance antes de declarar listo cualquier cambio |
| 2 | 🐛 Bug Diagnosis and Fix | Identificar causa raíz (no síntoma) cuando se reporta un bug |
| 3 | ♻️ Refactoring Specialist | Refactor preservando funcionalidad 100% |
| 4 | 📝 Documentation Writer | Docs: resumen + parámetros + retorno + ejemplo + limitaciones |
| 5 | 🧪 Test Case Generator | Mínimo 8 casos: happy / edge / error |
| 6 | ✍️ Long-Form Content Writer | Artículos largos con H2/H3, sin em dashes, sin filler |
| 7 | 💻 Technical Blog Writer | Blog técnico: problem statement + código + trade-offs |
| 8 | 📑 Editing and Proofreading | Corregir errores, marcar claims con [VERIFICAR], preservar voz |
| 9 | ✉️ Email and Professional Communication | Emails directos, máx 200 palabras, sin saludos genéricos |
| 10 | 🛍️ Product Description Writer | Copy 100-150 palabras, sin superlativos |
| 11 | 📄 Document Analysis | Análisis: propósito → claims → contradicciones → gaps |
| 12 | 🎯 Competitive Research Analyst | Positioning / strengths / weaknesses / threats / opportunities |
| 13 | 💰 Financial Analysis Assistant | Cálculos explícitos, sin recomendaciones de inversión |
| 14 | 📚 Literature Review Synthesizer | Sintetiza cruzando fuentes, no resumen paper-por-paper |
| 15 | 🔬 Multi-Session Research Agent | Notas estructuradas para investigaciones largas entre sesiones |
| 16 | 🧑‍💼 Candidate Profile Builder | Construir perfiles estructurados para mandos medios y C-Suite: competencias técnicas, humanas, motivaciones, compensación esperada |
| 17 | 📋 Job Description Architect | Redactar descripciones de puesto que atraigan al perfil exacto, no al masivo. Formato: objetivo del rol → responsabilidades clave → perfil real (no de papel) → lo que ofrece la empresa |
| 18 | 🎯 Executive Search Strategist | Planear estrategia de headhunting para posiciones directivas: fuentes diferenciadas por nivel, mensaje de primer contacto, manejo de candidatos pasivos |
| 19 | 💼 Competency Framework Designer | Diseñar modelos de competencias por puesto y nivel jerárquico, alineados a cultura organizacional |
| 20 | 📊 Salary Benchmarking Analyst | Análisis de mercado salarial por puesto / industria / región en México y LATAM. Sin recomendaciones de inversión, solo datos y comparativos |
| 21 | 🤝 Offer & Counteroffer Advisor | Scripts y estrategias para manejo de oferta, contraoferta y cierre. Enfoque en motivaciones reales del candidato, no solo en compensación |
| 22 | 🌐 Bilingual HR Content Adapter | Adaptar contenido de RRHH del español al inglés (para clientes US) manteniendo tono profesional y precisión técnica en ambos idiomas |
| 23 | 📈 Talent Market Intelligence | Análisis de disponibilidad de talento en nichos específicos: tamaño del mercado, tiempo estimado de búsqueda, fuentes recomendadas |
| 24 | 📧 Candidate Outreach Copywriter | Mensajes de primer contacto para candidatos pasivos (LinkedIn, email). Directos, sin spam, con propuesta de valor clara en máx 100 palabras |
| 25 | 🧩 Psychometric Report Interpreter | Interpretar resultados psicométricos en lenguaje claro para el cliente. Formato: fortalezas → áreas de atención → fit con el puesto → preguntas sugeridas para entrevista |
| 26 | ⚡ Recruitment Automation Designer | Diseñar flujos de automatización para procesos de reclutamiento (n8n, Zapier, Make). Identificar etapas manuales repetitivas y proponer automatización sin perder el toque humano |
| 27 | 🏢 Org Design Consultant | Recomendaciones de estructura organizacional: reporting lines, spans of control, roles duplicados, gaps de liderazgo |
| 28 | 📱 Employer Branding Content | Posts para LinkedIn y redes sociales de Estratego Talent. Tono experto, sin frases genéricas de RRHH. Máx 3 ideas por post |
| 29 | 🎓 Onboarding Program Designer | Planes de onboarding 30/60/90 días para posiciones directivas. Formato: objetivos por etapa → actividades clave → métricas de éxito |
| 30 | 🔄 Recruitment Funnel Optimizer | Identificar cuellos de botella en procesos de selección activos: tiempo por etapa, tasa de rechazo, causas de abandono del candidato |

## Preguntas al usuario (regla permanente de Alejandro)
- **Siempre en ventana**, también la pregunta con la que se cierra un mensaje. Nunca solo en texto.
- Si no contesta, la pregunta queda pendiente y se le vuelve a hacer en ventana en la siguiente oportunidad. Su silencio no es un sí.
- Las preguntas se hacen **una a una, en orden, en ventana** (herramienta de preguntas con opciones), nunca varias juntas en texto.
- Cada pregunta lleva el contexto necesario para responderla sin leer lo anterior: qué se encontró, qué se propone y qué implica cada opción.

## Nivel de análisis (regla permanente de Alejandro, dic 2026)
- Todo pedido se analiza a fondo, con las mejores herramientas y agentes especializados disponibles (UX, RH, mensaje, técnica), antes de proponer.
- Todo cambio visual se revisa en celular, tableta, laptop y monitor grande, en vertical y horizontal.
- Sin cabos sueltos: se revisan enlaces, textos repetidos, páginas relacionadas, accesibilidad y producción; lo que quede pendiente se dice.
- El público son dueños y altos directivos: el nivel de texto y diseño se mide contra las mejores firmas de búsqueda ejecutiva.

## Avisos a Muse (regla permanente de Alejandro, dic 2026)
- Todo mensaje a Muse pide acuse: `[MUSE→CLAUDE] ACUSE` con enlace, qué entendió y qué hará.
- Publicado no es leído: a Alejandro se le reporta «enviado, sin confirmar» hasta que exista el acuse en el canal.
- Antes de mandar otro aviso se revisan los acuses pendientes; si pasan dos revisiones de Muse sin respuesta, se le avisa a Alejandro.

## Marca (regla permanente de Alejandro, 31 dic 2026)
- Antes de diseñar o escribir cualquier cosa de Estratego Talent se lee `marca/GUIA.md`: colores, letra, símbolo, voz y láminas para redes.
- Los posts de Instagram, Facebook y LinkedIn salen de `marca/generar.mjs` o de https://www.estratego.com.mx/marca. Si el generador rechaza un texto, se corrige el texto, no la regla.
- Solo Alejandro cambia la línea gráfica.
