// Revisa el sitio ya generado. Uso: npm run build && npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { GARANTIA, DOMICILIO, PROCESO, ENLACES_PIE } from './sitio.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const lee = f => readFileSync(join(RAIZ, f), 'utf8')
const visible = s => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const paginas = readdirSync(RAIZ, { recursive: true }).map(String)
  .filter(f => f.endsWith('.html') && !/node_modules|\.git\/|\.vercel/.test(f))

test('garantía: 3 a 6 meses según la posición, solo en páginas de servicio y nunca en la portada', () => {
  assert.match(GARANTIA, /de 3 a 6 meses, según la posición/)
  assert.doesNotMatch(lee('index.html'), /garant[ií]a/i)
  for (const f of ['reclutamiento-y-seleccion-monterrey.html', 'reclutamiento-en-apodaca.html', 'reclutamiento/director-general-en-monterrey.html']) assert.ok(visible(lee(f)).includes(GARANTIA), f)
  assert.deepEqual(paginas.filter(f => /garant[ií]a[^.<"]{0,80}\b12 meses|\b12 meses[^.<"]{0,60}(garant|direcci)/i.test(lee(f))), [])
})

test('portada: habla al dueño, solo cifras con respaldo y un camino claro al formulario', () => {
  const h = lee('index.html'), hero = h.slice(h.indexOf('id="hero"'), h.indexOf('</section>', h.indexOf('id="hero"')))
  assert.match(hero, /<h1>Elegir bien a quien dirige\.<\/h1>/)
  for (const c of ['Búsqueda ejecutiva de alta dirección', 'C-Level: CEO, CFO, COO', 'Direcciones funcionales y alta gerencia', 'Posiciones de alta especialidad', 'href="#contacto"']) assert.ok(hero.includes(c), c)
  assert.match(h, /Desde 2012/)
  assert.equal((visible(h).match(/quien(es)? (las )?(va a )?dirig/gi) || []).length, 1, 'la frase de portada no se repite más abajo')
  assert.doesNotMatch(h, /unsplash|mandos (medios|gerenciales)|soluciones de talento|vacante para ti/i)
})

test('nivel: alta gerencia, nunca gerencias a secas', () => {
  assert.deepEqual(paginas.filter(f => /direcciones, gerencias y especialistas|dirección y gerencias|Directores, gerentes y especialistas|directivos, gerentes y especialistas/i.test(lee(f))), [])
})

test('antigüedad: la firma se fundó en 2012 y nadie dice más de 20 años', () => {
  assert.match(lee('index.html'), /"foundingDate": "2012"/)
  assert.deepEqual(paginas.filter(f => /más de 20 años|"2004"/i.test(lee(f).replace(/<!-- EQUIPO -->[^]*?<!-- \/EQUIPO -->/, ''))), [], 'salvo la experiencia personal en la semblanza')
})

test('un solo discurso: nadie presume la base de 5,000 perfiles', () => {
  assert.deepEqual(paginas.filter(f => /5,000 (perfiles|candidatos)|bases de datos preexistentes/.test(lee(f))), [])
})

test('vacantes: sin posiciones no se indexa ni entra al mapa', () => {
  const v = lee('vacantes/index.html'), hay = /href="\/vacantes\/[^"]+\.html" class="card"/.test(v), mapa = lee('sitemap.xml')
  assert.equal(/content="noindex, follow"/.test(v), !hay)
  assert.equal(mapa.includes('<loc>https://estratego.com.mx/vacantes/</loc>'), hay)
  assert.doesNotMatch(v, /\b0 posiciones/)
})

test('preguntas frecuentes: los datos para buscadores son los mismos que se ven', () => {
  for (const f of paginas) {
    const s = lee(f), bloques = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).filter(b => b['@type'] === 'FAQPage')
    assert.ok(bloques.length <= 1, `${f}: ${bloques.length} bloques`)
    if (!/^(sueldos|reclutamiento)\//.test(f) || !bloques.length) continue
    const vis = [...s.matchAll(/<summary>([^<]*)<\/summary>/g)].map(m => m[1])
    assert.deepEqual(bloques[0].mainEntity.map(q => q.name), vis, f)
  }
})

test('todas las páginas enlazan el aviso de privacidad', () => {
  assert.deepEqual(paginas.filter(f => !lee(f).includes('portal.estratego.com.mx/aviso-de-privacidad')), [])
})

test('todo el sitio tutea: nadie recibe trato de usted', () => {
  const usted = /(?<![\wáéíóúñ])([Uu]sted(es)?|[Cc]uéntenos|[Ee]scríbanos|[Cc]ontáctenos|[Ll]lámenos|[Dd]íganos|[Rr]egístrese|[Ss]olicite|[Ii]ngrese|[Cc]onsulte|[Ss]eleccione|[Ee]scriba|[Rr]evise|[Cc]otice|[Pp]ruebe|[Vv]erifique|[Ee]valúe|[Rr]epresenta a una|[Ee]ncuentre|Compita|Conozca|No (llene|necesita|encuentra)|(su|sus) (empresa(?! actual)|vacantes?|búsqueda|equipo de RH|Comité|cuenta|necesidades|solicitud|registro|correo|decisión|compañía|contrato)|[Ll]e (responde\w*|damos|ayudamos|enviamos|decimos|armamos|entregamos|devolvemos|asigna|atiende|respondamos))(?![\wáéíóúñ])/
  const mal = []
  for (const f of [...paginas, 'assets/vacante.js', 'assets/guia.js', 'contenido/guia-salarial.json']) {
    const t = f.endsWith('.html') ? visible(lee(f)) + (lee(f).match(/content="[^"]*"|data-ok="[^"]*"/g) || []).join(' ') : lee(f)
    const m = t.match(usted); if (m) mal.push(`${f}: …${t.slice(Math.max(0, m.index - 30), m.index + 40)}…`)
  }
  assert.deepEqual(mal, [])
})

test('portada sin repeticiones: un solo bloque de portal, sin panel interno', () => {
  const h = lee('index.html'), v = visible(h), veces = x => v.split(x).length - 1
  assert.ok(!/Panel de administración|equipo interno/i.test(v), 'panel interno visible')
  assert.equal(veces('Dirección y C-suite'), 0)
  for (const id of ['hero', 'portal', 'nosotros', 'contacto', 'metodologia', 'servicios', 'insights', 'benchmark', 'talento', 'vacante']) assert.equal(h.split(`id="${id}"`).length, 2, id)
})

test('equipo: las semblanzas no llevan fechas ni años (regla de Alejandro)', () => {
  const textos = JSON.parse(lee('contenido/equipo.json')).flatMap(p => [p.puesto, p.semblanza, ...p.camino.flatMap(c => [c.lugar, c.papel])])
  assert.deepEqual(textos.filter(t => /\b(19|20)\d\d\b|\baños?\b|\bdécadas?\b/i.test(t)), [])
  for (const p of JSON.parse(lee('contenido/equipo.json'))) {
    const orden = p.nombre === 'Alejandro Martínez' ? ['CEMEX', 'Estratego', 'IPADE Business School'] : ['Estratego']
    assert.deepEqual(p.camino.map(c => c.lugar).slice(0, orden.length), orden, `${p.nombre}: orden de la trayectoria`)
    assert.ok(p.camino.every(c => !/\bhoy\b/i.test(c.papel)), `${p.nombre}: la trayectoria no dice «hoy»`)
  }
  assert.equal(lee('index.html').split('<li class="et"><strong>Estratego</strong>').length - 1, 3, 'el punto salmón marca Estratego en las tres')
})

test('prueba social y equipo: sin material no hay sección; con material, escapa el texto', async () => {
  const { pruebaSocial, equipo, rellena } = await import('./portada.mjs')
  assert.equal(pruebaSocial({ logos: [], testimonios: [], casos: [] }), ''); assert.equal(equipo([]), '')
  assert.equal(pruebaSocial({ testimonios: [{ texto: 'Sin firma' }] }), '')
  const s = pruebaSocial({ testimonios: [{ texto: '<b>x</b>', puesto: 'Dirección' }] })
  assert.ok(s.includes('&lt;b&gt;x') && !s.includes('<b>x'))
  assert.doesNotMatch(equipo([{ nombre: 'A', puesto: 'B', semblanza: '<i>C', linkedin: 'javascript:alert(1)' }]), /javascript:|<i>C/)
  assert.equal(equipo([{ nombre: 'A', puesto: 'B' }]), '', 'sin semblanza no aparece')
  assert.match(equipo([{ nombre: 'A', puesto: 'B', semblanza: 'C' }]), /class="eq-f"><svg/, 'sin foto se ve una pieza del símbolo')
  assert.match(equipo([{ nombre: 'A', puesto: 'B', semblanza: 'C', foto: '/a.jpg' }]), /<img src="\/a\.jpg" alt="A"/)
  assert.equal(rellena('<!-- X -->viejo<!-- /X -->', 'X', 'n'), '<!-- X -->n<!-- /X -->')
  assert.throws(() => rellena('nada', 'X', ''))
})

test('equipo: fotos completas en 4:5, sin el recorte redondo de la hoja vieja', () => {
  assert.doesNotMatch(readFileSync('assets/vacante.css', 'utf8'), /\.eq img/)
  for (const x of JSON.parse(readFileSync('contenido/equipo.json', 'utf8'))) if (x.foto) {
    assert.match(x.foto, /^\/assets\/equipo\/[a-z]+\.webp$/)
    assert.ok(statSync('.' + x.foto).size < 200_000, x.foto)
  }
})

test('guía salarial: registro previo, con imagen para compartir y sin descarga', () => {
  const h = lee('guia-salarial/index.html'), t = JSON.parse(lee('contenido/guia-salarial.json')), v = visible(h)
  for (const x of [t.titulo, t.bajada, t.boton, ...t.incluye]) assert.ok(v.includes(x), x)
  assert.ok(h.includes(`data-ok="${t.confirmacion}"`))
  const textos = [t.titulo, t.bajada, ...t.incluye].join(' ')
  assert.match(textos, /estimación de mercado/i)
  assert.doesNotMatch(textos, /(?<!alta )\bgerencias?\b|gerencial|\bmandos\b|cierres reales/i, 'niveles de la guía de marca')
  assert.doesNotMatch(h, /\.gs img\{[^}]*box-shadow/, 'la portada va sin sombra')
  assert.match(h, /og:image" content="https:\/\/estratego\.com\.mx\/guia-salarial\/guia-salarial-og-1200x630\.png"/)
  assert.match(h, /twitter:card" content="summary_large_image"/)
  for (const c of ['nombre', 'empresa', 'correo', 'privacidad']) assert.ok(h.includes(`name="${c}"`), c)
  assert.doesNotMatch(h, /href="[^"]*\.pdf"|\sdownload[\s=>]/)
  assert.ok(lee('sitemap.xml').includes('<loc>https://estratego.com.mx/guia-salarial/</loc>'))
})

test('domicilio: el mismo en portada, servicios y páginas por puesto', () => {
  for (const f of ['index.html', 'reclutamiento-y-seleccion-monterrey.html', 'guia-salarial/index.html', 'reclutamiento/director-general-en-monterrey.html']) assert.ok(visible(lee(f)).includes(DOMICILIO), f)
})

test('portada sin botones ni textos de sobra', () => {
  const h = lee('index.html'), v = visible(h), veces = (s, x) => s.split(x).length - 1
  const seccion = id => h.slice(h.indexOf(`id="${id}"`), h.indexOf('</section>', h.indexOf(`id="${id}"`)))
  const nav = h.slice(h.indexOf('<nav>'), h.indexOf('</nav>')), pie = h.slice(h.indexOf('<footer>'), h.indexOf('</footer>'))
  assert.equal(veces(seccion('hero'), 'wa.me'), 0, 'WhatsApp en la primera pantalla: ya está el flotante')
  assert.equal(veces(h, 'portal.estratego.com.mx/login'), 1, 'un solo acceso al portal')
  assert.doesNotMatch(h, /portal\.estratego\.com\.mx\/tabulador/, 'el tabulador completo incluye puestos operativos')
  assert.doesNotMatch(v, /Ya tengo cuenta|Enviar correo|sin importar el nivel del puesto/)
  assert.doesNotMatch(h, /class="intl"/, 'franja vacía con un solo botón')
  const anclas = s => [...s.matchAll(/href="(#[a-z-]+)"/g)].map(m => m[1])
  assert.deepEqual(anclas(pie).filter(a => a !== '#hero' && anclas(nav).includes(a)), [], 'el pie no repite el menú')
  assert.match(seccion('contacto'), /mailto:[^>]*U\.S\. Inquiry[^>]*>Contact us in English/)
})

test('sin 95% de permanencia ni 30 días promedio: no hay registro que los respalde', () => {
  assert.deepEqual(paginas.filter(f => /95 ?%|(promedio|cierre|finalistas)[^.<]{0,40}30 días|30 días (en promedio|desde el levantamiento)|cientos de preguntas/i.test(lee(f))), [])
})

test('sueldos: nadie dice que salen de cierres propios, y el benchmark va por empresa mediana y corporativo', () => {
  const datos = /(posiciones|vacantes) (cerradas por|que cerramos)|cierres reales|datos reales/i
  assert.deepEqual([...paginas, 'contenido/guia-salarial.json'].filter(f => datos.test(lee(f))), [])
  const h = lee('index.html')
  assert.match(visible(h), /Estimación de mercado de Estratego Talent/)
  assert.doesNotMatch(h, /pyme/i)
  assert.match(lee('contenido/guia-salarial.json'), /estimación de mercado/i)
})

test('servicios: solo los seis que ofrece Estratego', () => {
  const h = lee('index.html'), sec = h.slice(h.indexOf('id="servicios"'), h.indexOf('</section>', h.indexOf('id="servicios"')))
  assert.deepEqual([...sec.matchAll(/<h3>([^<]+)/g)].map(m => m[1]), ['Reclutamiento y selección', 'Reclutamiento de TI', 'Psicometría',
    'Estudios socioeconómicos', 'Desarrollo organizacional', 'Análisis y estructura de sueldos y salarios'])
  assert.doesNotMatch(h, /equipo consultivo|headhunting/i)
})

test('servicios retirados: sin páginas, enlaces ni sitemap, y con redirección a una página que existe', () => {
  const S = '/reclutamiento-y-seleccion-monterrey.html', SP = '/reclutamiento-en-san-pedro-garza-garcia.html'
  const retirados = { '/talent-sprints': S, '/embedded-recruiting': S, '/triage-ia': S, '/reportes-ejecutivos': S, '/red-global-npaworldwide': S,
    '/manufactura-automotriz-nl': S, '/servicios-financieros-san-pedro': SP, '/headhunting-monterrey.html': S, '/headhunting-san-pedro-garza-garcia.html': SP,
    '/agencia-de-empleo-monterrey.html': S, '/reclutamiento-de-personal-operativo-monterrey.html': S }
  const { redirects } = JSON.parse(lee('vercel.json')), netlify = lee('netlify.toml')
  for (const [de, a] of Object.entries(retirados)) {
    const r = redirects.find(x => x.source === de)
    assert.equal(r?.destination, a, de); assert.equal(r.permanent, true)
    assert.ok(netlify.includes(`from = "${de}"\n  to = "${a}"`), de)
    assert.ok(paginas.includes(a.slice(1)), a)
    assert.ok(!paginas.some(f => f === de.slice(1) || f === `${de.slice(1)}/index.html`), de)
    assert.deepEqual([...paginas, 'sitemap.xml'].filter(f => lee(f).includes(de)), [], de)
  }
  assert.deepEqual(paginas.filter(f => /talent sprint|triage ia|npaworldwide|>Embedded</i.test(lee(f))), [])
})

test('estudios socioeconómicos: sin precio ni liga al pago en línea', () => {
  assert.deepEqual(paginas.filter(f => /solicitar-estudio/.test(lee(f))), [])
  assert.doesNotMatch(visible(lee('estudios-socioeconomicos-monterrey.html')), /\$\s?\d/)
})

test('reclutamiento Monterrey: búsqueda confidencial, cinco pasos y formulario en la misma página', () => {
  const h = lee('reclutamiento-y-seleccion-monterrey.html')
  assert.equal([...h.matchAll(/<li><h3>/g)].length, 5)
  assert.match(h, /<h2>Búsqueda directa y confidencial<\/h2>/)
  assert.match(h, /id="vacante"/); assert.doesNotMatch(h, /contacto-empresas/)
})

test('base común: contenido principal marcado, menú que cabe a 320 px y pie legible', () => {
  for (const f of paginas) {
    const h = lee(f)
    assert.equal(h.split('<main').length, 2, `${f}: debe tener un <main>`)
    assert.doesNotMatch(h, /rgba\(255,255,255,\.42\)|font-size:11px;color:rgba/, `${f}: pie ilegible`)
    if (/>Vacantes<\/a>\s*<a [^>]*>(Solicitar propuesta|Cuéntanos)/.test(h)) assert.match(h, /class="nv"/, `${f}: menú sin la hoja común`)
  }
})

test('no se ofrece nada fuera de los seis servicios, y las imágenes de marca existen', () => {
  assert.deepEqual(paginas.filter(f => /outplacement|paquetes de salida|headhunting-(monterrey|san)/i.test(lee(f))), [])
  for (const f of ['logo.png', 'og-estratego.png']) assert.ok(readFileSync(join(RAIZ, f)).length > 5000, f)
})

test('formularios: si un archivo no llega, hay otra vía de contacto y los datos no van a la dirección web', () => {
  const con = paginas.filter(f => lee(f).includes('<form class="fv"'))
  assert.ok(con.length >= 3)
  for (const f of con) assert.match(lee(f), /<form class="fv"[^>]*method="post" onsubmit="event\.preventDefault\(\)/, f)
  for (const f of ['assets/vacante.js', 'assets/guia.js']) assert.match(lee(f), /await conexion\(\)/, f)
})

test('marca: la guía, los valores y el motor de posts dicen lo mismo, y las reglas detienen lo que se sale', async () => {
  const { C, FORMATOS, TIPOS, revisar } = await import('../marca/post.js')
  const tk = JSON.parse(lee('marca/tokens.json')), guia = lee('marca/GUIA.md'), pag = lee('marca/index.html')
  const de = { marino: 'marino', azul: 'azul', medio: 'azul-medio', salmon: 'salmon', agua: 'agua', aguaClaro: 'agua-claro', aguaOscuro: 'agua-oscuro', crema: 'crema', arena: 'arena', linea: 'linea', tinta: 'tinta', blanco: 'blanco' }
  for (const [k, n] of Object.entries(de)) assert.equal(C[k], tk.color[n], k)
  for (const [n, hex] of Object.entries(tk.color)) if (n !== 'blanco') assert.ok(guia.includes('`' + hex + '`'), n)
  for (const [n, f] of Object.entries(FORMATOS)) { assert.deepEqual([f.w, f.h, f.m], [tk.posts[n].ancho, tk.posts[n].alto, tk.posts[n].margen], n); if (tk.posts[n].libre_abajo) assert.equal(f.abajo, tk.posts[n].libre_abajo) }
  for (const t of Object.keys(TIPOS)) { assert.ok(guia.includes('| `' + t + '` |'), t); assert.ok(existsSync(join(RAIZ, `marca/ejemplos/${t}.png`)), t) }
  assert.match(pag, /noindex/); assert.ok(!lee('sitemap.xml').includes('/marca'))
  assert.ok(lee('CLAUDE.md').includes('marca/GUIA.md') && lee('AGENTS.md').includes('marca/GUIA.md'))
  for (const f of readdirSync(join(RAIZ, 'marca/posts')).filter(a => a.endsWith('.json'))) { const s = JSON.parse(lee('marca/posts/' + f)); for (const q of s.formatos) for (const l of s.laminas) assert.deepEqual(revisar(l, q), [], f) }
  const mal = [{ tipo: 'frase' }, { tipo: 'otra', titulo: 'Hola' }, { tipo: 'dato', dato: '90%', titulo: 'Permanece' }, { tipo: 'frase', titulo: 'Crece 40% con nosotros' }, { tipo: 'frase', titulo: '¡Contrata ya!' }, { tipo: 'frase', titulo: 'Elegir bien 🚀' }, { tipo: 'frase', titulo: 'Contáctenos hoy' }, { tipo: 'frase', titulo: 'Buscamos gerencias' }, { tipo: 'lista', titulo: 'Uno', puntos: ['a'] }, { tipo: 'persona', titulo: 'Sin foto' }, { tipo: 'frase', titulo: 'a'.repeat(81) }]
  for (const p of mal) assert.ok(revisar(p).length > 0, JSON.stringify(p))
  assert.deepEqual(revisar({ tipo: 'frase', titulo: 'Direcciones funcionales y alta gerencia' }), [])
})

test('los textos de cada post cumplen la guía en las tres redes', async () => {
  const { revisar } = await import('../marca/post.js')
  const dir = new URL('../marca/posts/enero-2027/', import.meta.url), REGLA = { linkedin: [120, 200, 3], instagram: [40, 90, 5], facebook: [40, 90, 2] }
  for (const a of readdirSync(dir)) {
    const p = JSON.parse(readFileSync(new URL(a, dir), 'utf8'))
    assert.ok(p.textos.alt.length > 40 && p.textos.alt.length < 250, `${a}: texto alternativo`)
    for (const l of p.laminas) for (const f of p.formatos) assert.deepEqual(revisar(l, f), [], a)
    for (const [red, [min, max, tags]] of Object.entries(REGLA)) {
      const v = p.textos[red], cuerpo = v.replace(/#\S+/g, '').trim(), n = cuerpo.split(/\s+/).length
      assert.ok(n >= min && n <= max, `${a} ${red}: ${n} palabras, van de ${min} a ${max}`)
      assert.ok(v.match(/#\S+/g).length <= tags, `${a} ${red}: hashtags de más`)
      assert.deepEqual(revisar({ tipo: 'frase', titulo: 'x', apoyo: cuerpo }).filter(m => !/caracteres/.test(m)), [], `${a} ${red}`)
      assert.doesNotMatch(v, /—|garant[ií]a/i, `${a} ${red}`)
    }
  }
})

test('lenguaje: los niveles y las palabras de la guía en todo el sitio', () => {
  const todo = f => visible(lee(f)) + (lee(f).match(/content="[^"]*"/g) || []).join(' ') + lee(f).match(/<title>[^<]*/)[0]
  assert.deepEqual(paginas.filter(f => !f.startsWith('marca/') && /capital humano/i.test(todo(f))), [])
  assert.deepEqual(paginas.filter(f => /gerencial(es)?(,| y) directiv|gerenciales, directivas|directivo y gerencial|Gerencias y especialistas|en dirección, gerencia y/i.test(todo(f))), [])
  assert.deepEqual(paginas.filter(f => !f.startsWith('insights/') && /mandos? medios?/i.test(todo(f))), [])
  assert.deepEqual(paginas.filter(f => /\bInsights\b/.test(todo(f))), [], 'el menú dice Artículos')
})

test('proceso: uno solo, el de la portada, y el estudio socioeconómico va aparte', () => {
  assert.equal(PROCESO.length, 5)
  const puesto = paginas.filter(f => /^reclutamiento\/.+-en-.+\.html$/.test(f))
  assert.equal(puesto.length, 120)
  for (const f of ['index.html', 'reclutamiento-y-seleccion-monterrey.html', ...puesto]) for (const [h, p] of PROCESO) assert.ok(lee(f).includes(`<h3>${h}</h3><p>${p}</p>`), `${f}: ${h}`)
  for (const f of puesto) {
    assert.doesNotMatch(lee(f), /<strong>Estudio socioeconómico|psicometría, estudio socioeconómico/, f)
    assert.match(lee(f), /estudio socioeconómico<\/a> es un servicio aparte/, f)
  }
})

test('sueldos: las páginas por puesto dicen lo mismo que /sueldos', () => {
  const celdas = f => [...lee(f).matchAll(/<td[^>]*>(\$[\d,]+ – \$[\d,]+)<\/td>/g)].map(m => m[1])
  const con = paginas.filter(f => /^sueldos\/.+-monterrey\.html$/.test(f)).map(f => f.match(/^sueldos\/(.+)-monterrey/)[1])
    .filter(s => existsSync(join(RAIZ, `reclutamiento/${s}-en-monterrey.html`)))
  assert.ok(con.length >= 11, `${con.length} puestos en común`)
  for (const s of con) for (const f of paginas.filter(x => x.startsWith(`reclutamiento/${s}-en-`))) {
    const c = celdas(`sueldos/${s}-monterrey.html`)
    assert.equal(c.length, 3); assert.deepEqual(celdas(f), c, f)
    assert.ok(lee(f).includes(`href="/sueldos/${s}-monterrey.html"`), `${f}: enlaza su propia guía`)
  }
  for (const f of paginas.filter(x => /^reclutamiento\/.+-en-/.test(x))) assert.match(visible(lee(f)), /Estimación de mercado de Estratego Talent/, f)
  assert.doesNotMatch(lee('sueldos/index.html').split('<footer')[0], /Guía salarial|Datos de mercado/i, 'no se confunde con la Guía Salarial 2027')
})

test('puestos: agrupados por los niveles de la guía', () => {
  const h = lee('reclutamiento/index.html')
  assert.deepEqual([...h.matchAll(/<h2[^>]*>([^<]+)/g)].map(m => m[1]), ['C-Level y direcciones funcionales', 'Alta gerencia', 'Alta especialidad'])
  for (const s of ['analista-de-datos', 'ingeniero-de-procesos', 'jefe-de-mantenimiento', 'project-manager']) assert.match(lee(`reclutamiento/${s}-en-monterrey.html`), /<span class="tag">Alta especialidad · Monterrey/, s)
})

test('pie: los mismos enlaces en todas las páginas interiores', () => {
  const rutas = ENLACES_PIE.map(([r]) => r)
  for (const r of ['/reclutamiento-ti-tecnologia-monterrey.html', '/guia-salarial/', '/#servicios']) assert.ok(rutas.includes(r), r)
  for (const f of paginas.filter(x => /^(reclutamiento|sueldos|insights|vacantes|calculadoras)\/|^(reclutamiento|estudios|pruebas)-/.test(x))) {
    const s = lee(f), pie = s.slice(s.lastIndexOf('<footer'))
    for (const [r, n] of ENLACES_PIE) assert.match(pie, new RegExp(`href="${r}"[^>]*>${n}<`), `${f}: ${n}`)
  }
})
