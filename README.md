# Estratego Talent — Sitio público / SEO

> 📌 **Memoria viva completa del proyecto (ambos repos):** ver el README de
> **estratego-app** (`C:\Users\aleja\estratego-app\README.md`). Ahí está todo el
> contexto del portal admin/cliente, base de datos, features de IA, design system,
> decisiones de la conversación y pendientes. Este README cubre solo el sitio público.

## Producción
- **URL:** estratego.com.mx
- **Deploy:** **Vercel** (migrado de Netlify; auto-deploy al hacer push a `main`)
- **Repo:** `C:\Users\aleja\estratego-talent` · GitHub `russonner/estratego-talent`
- **Supabase:** proyecto `qszeiosdlgaloncuqcpu` (compartido con el portal)

## Estructura del proyecto
- `index.html` — landing principal (CSS y JS inline)
- `scripts/build-vacantes.mjs` — **motor SEO** (Node): genera landings de servicios/locales,
  hub + guías de sueldos, bolsa de empleo y sitemap. Ver sección "Motor SEO".
- `scripts/sitio.mjs` — piezas compartidas: **garantía** (única fuente de los meses: 3 a 6 según la posición), enlaces legales y formulario corto
- `scripts/build-portada.mjs` — pinta en `index.html` el formulario, la prueba social y el equipo
- `contenido/prueba-social.json` y `contenido/equipo.json` — material de clientes y equipo; **vacío = la sección no aparece**
- `assets/vacante.js` — envía el formulario a `clientes` (prospecto web) y avisa por correo; `assets/config.js` se genera al publicar
- `npm test` — revisa el sitio generado (correr después de `npm run build`)
- `vercel.json` — `{ buildCommand: "npm run build", outputDirectory: ".", framework: null }`
- Salidas generadas: `sueldos/*.html`, `vacantes/*.html`, `*.html` de landings, `sitemap.xml`

## Motor SEO (`scripts/build-vacantes.mjs`)
Se ejecuta en el build de Vercel (`npm run build`). Lee de Supabase con `SUPABASE_URL` /
`SUPABASE_ANON_KEY`:
- **Guías de sueldos** ← tabla `sueldos_mercado` (filas `publicado = true`). Si no hay creds o la
  tabla está vacía, usa `SUELDOS_FALLBACK` (array estático). Genera FAQPage + BreadcrumbList JSON-LD.
- **Bolsa de empleo** ← tabla `vacantes` (`publica = true`, `status = activa`). Genera **JobPosting**
  schema para Google Jobs.
- **Landings** de servicios + locales (reclutamiento, TI, psicometría, estudios — Monterrey).
- **Sitemap unificado** + `index.html` con Organization + LocalBusiness JSON-LD.

> ⚠️ Editar un benchmark en el portal (`/admin/sueldos`) actualiza la base, pero la guía estática se
> regenera solo al re-ejecutar el build. **Pendiente:** Deploy Hook en Vercel + webhook de Supabase
> para rebuild automático.

**Objetivo:** que estratego.com.mx sea la página más visitada de forma orgánica en reclutamiento y
selección de personal en Monterrey.

## Secciones de index.html

| Sección        | ID             | Líneas aprox. |
|----------------|----------------|---------------|
| Nav            | —              | 157–174       |
| Hero           | `#hero`        | 177–202       |
| Metodología    | `#metodologia` | 205–216       |
| Servicios      | `#servicios`   | 219–231       |
| Nosotros       | `#nosotros`    | 234–255       |
| Internacional  | —              | 258–297       |
| Contacto       | `#contacto`    | 300–323       |
| Footer         | —              | 326–341       |

## Paleta de colores (CSS variables)
| Variable  | Valor     | Uso                        |
|-----------|-----------|----------------------------|
| `--sal`   | `#E8B4A0` | Salmón — acentos primarios |
| `--tl`    | `#7BA7B0` | Teal — acentos secundarios |
| `--nv`    | `#1B3A5C` | Navy — fondos oscuros      |
| `--nv-dd` | `#091929` | Navy profundo — nav/footer |
| `--off`   | `#FAF8F6` | Off-white — fondos claros  |

## Flujo de trabajo con Claude Code
1. Abrir sesión en Claude Code con el proyecto `C:\Users\aleja\estratego-talent`
2. Pedir cambios — Claude edita `index.html` o `scripts/build-vacantes.mjs`
3. Claude hace `git commit + git push origin main` automáticamente tras cada cambio
4. Vercel despliega en ~30 segundos a estratego.com.mx (corre `npm run build`)

**No se necesita confirmación para el push** — cada cambio aprobado va directo a producción.

## Dev servers (preview local)
Configurados en `.claude/launch.json`:
- `npx serve` → http://localhost:3000
- `npx http-server` → http://localhost:8080

## Contacto configurado
- Email: alejandro@estratego.com.mx
- WhatsApp: https://wa.link/estratego

## Historial de sesiones

### 31 dic 2026 — Semblanzas sin fechas ni años (regla de Alejandro)
- `contenido/equipo.json`: se quitaron años y duraciones de las tres semblanzas y de su trayectoria. Una prueba lo impide en adelante.
- Semblanza de Alejandro: texto suyo. Su trayectoria va CEMEX, Estratego, IPADE; las de Mónica y Susana empiezan por Estratego. El punto salmón marca Estratego en las tres.
- Las semblanzas de Mónica y Susana se quedan como están (decisión de Alejandro).

### 31 dic 2026 — Fotos del equipo (aprobadas por Alejandro)
- `assets/equipo/{monica,alejandro,susana}.webp`, 1024 × 1280. Originales en el Drive de Estratego, carpeta «Equipo — Sitio web».
- Se retiró de `assets/vacante.css` la regla vieja que recortaba en óvalo las fotos de `.eq`; una prueba lo vigila.

### 1 ene 2027 — Un solo lenguaje en todo el sitio
- **Sueldos:** /reclutamiento toma las cifras de /sueldos (`sueldos/rangos.json`, lo escribe `build-vacantes.mjs`; manda lo publicado en la base). Ya no se copian a mano.
- **Proceso:** uno solo, el de la portada (`PROCESO` en `scripts/sitio.mjs`). El estudio socioeconómico es un servicio aparte.
- **Niveles:** C-Level, direcciones funcionales, alta gerencia y alta especialidad también en vacantes, /unete, reclutamiento y artículos. /reclutamiento/ agrupa los puestos por nivel.
- **Pie y nombres:** mismos enlaces en todas las páginas interiores (`ENLACES_PIE`); «Artículos» en vez de «Insights»; /sueldos ya no se llama «Guía salarial».

### 31 dic 2026 — Portada y textos de la Guía Salarial
- Textos de Muse: «estimación de mercado», de C-Level a alta gerencia, sin «Mandos» ni cierres reales. Se editan en `contenido/guia-salarial.json`.
- Portada según `marca/GUIA.md`: `node marca/portada-guia.mjs` genera PNG, PDF y WebP; la imagen para compartir sale de `marca/posts/guia-salarial.json`.

### 31 dic 2026 — Foto nueva de Alejandro en Equipo
- `assets/equipo/alejandro.webp`: foto real entregada por Muse y aprobada por Alejandro. Las demás fotos y los textos no cambian.

### 31 dic 2026 — Contacto de empresas del portal y seis posts aprobados
- **Portal** (`estratego-app`, PR 31): `/contacto-empresas` con el diseño y el formulario del sitio, teléfono real, sin cifras sin respaldo ni «PyME».
- **Seis posts aprobados por Alejandro, sin publicar:** `marca/posts/enero-2027/`. Cada JSON lleva la imagen, los textos de las tres redes y el texto alternativo; una prueba revisa extensión, hashtags y reglas de voz. **Nada se publica sin aprobación de Alejandro.**

### 31 dic 2026 — Guía de marca y láminas para redes (pedido de Alejandro)
- **Guía:** `marca/GUIA.md` (para cualquier IA), `marca/tokens.json` (valores) y https://www.estratego.com.mx/marca (visual, sin indexar).
- **Posts:** `marca/post.js` dibuja seis láminas en tres formatos; lo usan la página y `marca/generar.mjs`. Rechaza emojis, exclamaciones, trato de usted, cifras sin fuente y personas sin foto. Los carruseles salen también en PDF para LinkedIn.
- **Prueba automática:** guía, valores y motor deben coincidir. `CLAUDE.md` y `AGENTS.md` mandan leer la guía.

### 31 dic 2026 — Rediseño de portada y base visual común (opción A, aprobada por Alejandro)
- **Portada nueva:** «Elegir bien a quien dirige.» (frase elegida por Alejandro) y «Búsqueda ejecutiva de alta dirección». Un botón, los tres niveles que busca la firma (C-Level, direcciones funcionales y alta gerencia, alta especialidad; nunca «gerencias» a secas), servicios y proceso en listas, y formulario al final.
- **Base común** (`scripts/sitio.mjs`: `BASE_CSS`, `nav`, `FUENTES`): mismo menú, tipografía, botones y WhatsApp discreto en todas las páginas.
- **Sin 95% de permanencia ni 30 días promedio** en todo el sitio: no hay registro que los respalde.
- **Corregido:** desborde a 320 px, contraste, `<main>`, jerarquía de títulos, campos sin etiqueta, trato de usted en sueldos, servicios ajenos en calculadoras, `logo.png` inexistente.
- **Imagen al compartir:** `og-estratego.png`.
- **Formularios blindados:** si no llega `config.js` se vuelve a pedir al enviar; si no llega el script, se ofrece WhatsApp o correo y los datos no pasan a la dirección web.
- **Garantía (decisión de Alejandro):** 3 a 6 meses según la posición. Fuera de la portada: 11 de 11 firmas revisadas no la mencionan en la suya. Queda en preguntas frecuentes de servicios.
- **Equipo:** se edita en `contenido/equipo.json` (nombre, puesto, semblanza, camino, foto, linkedin), **sin fechas ni años**. Sin foto se ve una pieza del símbolo; con foto vertical 4:5, la foto.
- **Sin nombres de clientes ni testimonios** (decisión de Alejandro).
- **Fotos del equipo:** publicadas (ver la entrada de fotos).
- **Fundación: 2012** (dato de Alejandro). Se retiró «más de 20 años» como antigüedad de la firma.

### 31 dic 2026 — Solo seis servicios (decisión de Alejandro)
- **Quedan:** reclutamiento y selección, reclutamiento de TI, psicometría, estudios socioeconómicos (sin precio), desarrollo organizacional, y análisis y estructura de sueldos y salarios.
- **Retirados y redirigidos** (`vercel.json`): Headhunting (2 páginas), Triage IA, Reportes ejecutivos, Red global NPA, Manufactura, Servicios Financieros, Personal operativo y Agencia de empleo. También sale «Equipo consultivo». Una prueba vigila que no regresen.
- Los cinco pasos, la confidencialidad y el formulario de Headhunting pasaron a `/reclutamiento-y-seleccion-monterrey.html`.
- Con las páginas por sector salieron cifras y testimonios sin respaldo.

### 31 dic 2026 — Sueldos con fuente correcta y enfoque de alto perfil
- **Benchmark y Guía Salarial:** dicen «estimación de mercado»; ya no afirman salir de cierres propios (no hay cierres registrados: tabulador con 0 muestras). La portada de la guía pierde «Datos de cierres reales».
- **Benchmark:** solo empresa mediana y corporativo.
- **Pie de servicios:** sin «Agencia de empleo» ni «Personal operativo»; las páginas siguen vivas y en el sitemap.
- **Triage IA:** el ejemplo ya no nombra empresas reales.
- **Retirados Talent Sprints y Embedded** (decisión de Alejandro: no reconoce esa oferta). Sus direcciones llevan a Reclutamiento Monterrey. Los módulos del panel interno siguen en `estratego-app`.
- **Pendiente de Alejandro:** respaldo de 95% y 30 días.

### 31 dic 2026 — Recorte de redundancias
- **Portada:** fuera el WhatsApp de la primera pantalla (queda el flotante), «Ya tengo cuenta», «Enviar correo», «Explorar tabulador completo», la franja con un solo botón en inglés (ahora es enlace en Contacto), los resúmenes de Insights y los enlaces del pie que repetían el menú.
- **30 días** es siempre el plazo para presentar finalistas; ya no se le llama «tiempo de cierre».
- **Headhunting:** el botón del menú lleva al formulario de la misma página. **Red global y reportes:** sin emojis ni dato duplicado.
- **Pendiente:** respaldo de 95% y 30 días.

### 31 dic 2026 — Fase 1, entregas de textos integradas
- Portada, `/headhunting-monterrey.html` y nueva página `/guia-salarial/` (registro previo, sin descarga) con los textos de Muse.
- Todo el sitio pasó de usted a **tú**; hay una prueba que lo vigila.
- Portada recortada (1,100 → 830 palabras): un solo bloque de portal, garantía explicada una vez, metodología y nosotros en corto. Se quitó de la vista pública el acceso «Panel de administración».
- Domicilio publicado: Plutarco Elías Calles 140, San Pedro Garza García, Nuevo León.
- Registros de la guía: tabla `encuesta_inscripciones` (tipo `guia_2027`), visibles en `portal.estratego.com.mx/admin/encuestas`.
- Pendiente: colonia y código postal, PDF de la guía, material de prueba social y equipo.
### Sesión 1 — 2026-05-17
- Se migró la edición del sitio del artefacto a Claude Code
- Se detectaron y configuraron dev servers en `.claude/launch.json`
- Se conectó el flujo Git → Netlify → producción
- Se estableció workflow de commit/push automático tras cada cambio
- Se creó `CLAUDE.md` con 30 agentes de comportamiento del proyecto
- **Revisión general + 12 fixes aplicados:**
  - Fix 1: Formulario con Netlify Forms (reemplaza mailto:)
  - Fix 2: SEO — meta description, canonical, Open Graph, Twitter Card
  - Fix 3: Menú hamburguesa para móvil
  - Fix 4: Stat del hero corregido (C-Suite)
  - Fix 5: Labels de accesibilidad en formulario
  - Fix 6: Favicon SVG con el logo
  - Fix 7: Sección "Casos representativos" por industria (6 casos anónimos)
  - Fix 8: "Casos" e "Insights" en nav y footer
  - Fix 9: CTA de WhatsApp en hero y sección de contacto
  - Fix 10: Schema.org ProfessionalService con JSON-LD
  - Fix 11: Google Analytics GA4 — Measurement ID `G-JCYEFGW93V` activo en producción
  - Fix 12: Sección "Insights" con 3 artículos de mercado de talento
- **GA4 completamente configurado:** cuenta "Estratego Talent", propiedad "estratego.com.mx", stream web activo

### Sesión 2 — 2026-05-17
- **Fix: Netlify Forms** — se agregó `data-netlify="true"`, `netlify-honeypot="bot-field"` y campo honeypot oculto para que el formulario sea detectado correctamente por Netlify
- **Fix: Links de WhatsApp** — reemplazados todos los `wa.link/estratego` por `wa.me/5218183663346` con mensaje pre-llenado
- **Nuevo: `/gracias`** — página de confirmación post-envío de formulario (`gracias.html`) con checkmark, CTA de WhatsApp y meta noindex
- **Nuevo: GA4 eventos** — `form_submit`, `whatsapp_click`, `scroll_contacto` + evento `conversion` en `/gracias`
- **Nuevo: `sitemap.xml`** — incluye index y `/gracias` con prioridades correctas
- **Nuevo: `robots.txt`** — permite todo el sitio, bloquea `/gracias` de indexación, apunta al sitemap
- **Nuevo: Animaciones scroll** — `.reveal` / `.visible` con IntersectionObserver en tarjetas de servicios, casos e insights
- **Netlify email notification** — configurada notificación a alejandro@estratego.com.mx para cada envío del formulario "contacto"

### Sesión 3 — 2026-05-20
- **Migración Netlify → Vercel** del sitio público (Netlify cobró demasiado rápido). DNS en Akky con nameservers actualizados; MX/SPF de Google Workspace pre-cargados en Vercel DNS para no perder correo.
- **Motor SEO** (`scripts/build-vacantes.mjs`): landings de servicios/locales, hub + guías de sueldos, bolsa de empleo con JobPosting schema, sitemap unificado.
- **Guías de sueldos en vivo desde Supabase** — el build ahora lee la tabla `sueldos_mercado` (gestionada desde el portal `/admin/sueldos`); fallback al array estático si no hay datos.
- **README actualizado** + puntero al README "memoria viva" en estratego-app.

### Sesión 4 — 2026-12-28
- **Bolsa pública más cuidada:** `fetchVacantes()` usa la función `vacantes_publicadas()` del portal (migración 077) y, mientras no exista, lee como antes. En ambos casos ya no publica el perfil interno (`ideal_profile`) ni el nombre del cliente cuando la búsqueda es confidencial.
- **Portada nueva, publicada:** título «Elegir bien a quien dirige.» y subtítulo «Una decisión que marca el rumbo.» (PR #1).

### Sesión 5 — 2026-12-31 (Fase 1 del plan comercial, bloque 1)
- **Portada:** cifras en la primera pantalla (30 días, 95%, garantía 6 y 12 meses, 20+ años), formulario «Cuéntenos su vacante» sin cuenta y opción de llamada. Se quitó «100% búsqueda personalizada» y la frase suelta en inglés.
- **Un solo discurso:** búsqueda desde cero primero, el portal como respaldo. Fuera «más de 5,000 perfiles».
- **Garantía por nivel** en portada, servicios y páginas por puesto.
- **/vacantes/** sin posiciones: `noindex` y fuera del mapa; vuelve sola cuando haya vacantes.
- **/sueldos/:** las preguntas para buscadores son las mismas que se ven (antes diferían y parecían duplicadas).
- **Trato de usted** en páginas para empresas; candidatos, calculadoras y artículos siguen de tú.
- **Aviso de privacidad y derechos ARCO** en todas las páginas.
- Pendiente: textos finales y portada de la Guía Salarial (Muse); domicilio, términos, clientes y equipo (Alejandro).
