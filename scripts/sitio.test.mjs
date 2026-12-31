// Revisa el sitio ya generado. Uso: npm run build && npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { garantia, NIVEL_PUESTO, DOMICILIO } from './sitio.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const lee = f => readFileSync(join(RAIZ, f), 'utf8')
const visible = s => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const paginas = readdirSync(RAIZ, { recursive: true }).map(String)
  .filter(f => f.endsWith('.html') && !/node_modules|\.git\/|\.vercel/.test(f))

test('garantía: 6 meses gerencial, 12 dirección; en lo demás no promete meses', () => {
  assert.match(garantia('gerencial'), /6 meses/); assert.doesNotMatch(garantia('gerencial'), /12 meses/)
  assert.match(garantia('direccion'), /12 meses/); assert.doesNotMatch(garantia('direccion'), /\b6 meses/)
  assert.doesNotMatch(garantia('especialista'), /\d+ meses/)
  assert.match(garantia(), /6 meses[\s\S]*12 meses/)
  assert.equal(NIVEL_PUESTO('director-general'), 'direccion'); assert.equal(NIVEL_PUESTO('gerente-de-ventas'), 'gerencial')
  assert.equal(NIVEL_PUESTO('analista-de-datos'), 'especialista')
  assert.match(visible(lee('reclutamiento/director-general-en-monterrey.html')), /12 meses/)
})

test('portada: cifras arriba, sin relleno ni frase suelta en inglés', () => {
  const h = lee('index.html'), hero = h.slice(h.indexOf('id="hero"'), h.indexOf('</section>', h.indexOf('id="hero"')))
  for (const c of ['30 días', '95%', '6 y 12 meses']) assert.ok(hero.includes(c), c)
  assert.doesNotMatch(h, /100%<\/div><div class="l">Búsqueda|We manage the entire process/)
  assert.ok(h.indexOf('id="vacante"') < h.indexOf('id="empresas-talento"'), 'el formulario va antes que el portal')
  assert.ok(h.indexOf('id="metodologia"') < h.indexOf('id="empresas-talento"'), 'la búsqueda va antes que el portal')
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

// Lo dirigido a empresas va de usted. Candidatos (únete, vacantes, calculadoras) y artículos quedan fuera.
test('todo el sitio tutea: nadie recibe trato de usted', () => {
  const usted = /(?<![\wáéíóúñ])([Uu]sted(es)?|[Cc]uéntenos|[Ee]scríbanos|[Cc]ontáctenos|[Ll]lámenos|[Dd]íganos|[Rr]egístrese|[Ss]olicite|[Ii]ngrese|[Cc]onsulte|[Ss]eleccione|[Ee]scriba|[Rr]evise|[Cc]otice|[Pp]ruebe|[Vv]erifique|[Ee]valúe|[Ee]ncuentre|Compita|Conozca|No (llene|necesita|encuentra)|(su|sus) (empresa(?! actual)|vacantes?|búsqueda|equipo de RH|Comité|cuenta|necesidades|solicitud|registro|correo|decisión|compañía|contrato)|[Ll]e (responde\w*|damos|ayudamos|enviamos|decimos|armamos|entregamos|devolvemos|asigna|atiende|respondamos))(?![\wáéíóúñ])/
  const mal = []
  for (const f of [...paginas, 'assets/vacante.js', 'assets/guia.js', 'contenido/guia-salarial.json']) {
    const t = f.endsWith('.html') ? visible(lee(f)) + (lee(f).match(/content="[^"]*"|data-ok="[^"]*"/g) || []).join(' ') : lee(f)
    const m = t.match(usted); if (m) mal.push(`${f}: …${t.slice(Math.max(0, m.index - 30), m.index + 40)}…`)
  }
  assert.deepEqual(mal, [])
})

test('portada sin repeticiones: un solo bloque de portal, sin panel interno, una sola explicación de la garantía', () => {
  const h = lee('index.html'), v = visible(h), veces = x => v.split(x).length - 1
  assert.ok(!/Panel de administración|equipo interno/i.test(v), 'panel interno visible')
  assert.equal(veces('también es nuestro cliente'), 1)
  assert.equal(veces('Dirección y C-suite'), 0)
  for (const id of ['portal', 'garantia', 'nosotros', 'contacto', 'metodologia', 'servicios', 'insights', 'benchmark', 'talento', 'vacante']) assert.equal(h.split(`id="${id}"`).length, 2, id)
})

test('prueba social y equipo: sin material no hay sección; con material, escapa el texto', async () => {
  const { pruebaSocial, equipo, rellena } = await import('./portada.mjs')
  assert.equal(pruebaSocial({ logos: [], testimonios: [], casos: [] }), ''); assert.equal(equipo([]), '')
  assert.equal(pruebaSocial({ testimonios: [{ texto: 'Sin firma' }] }), '')
  const s = pruebaSocial({ testimonios: [{ texto: '<b>x</b>', puesto: 'Dirección' }] })
  assert.ok(s.includes('&lt;b&gt;x') && !s.includes('<b>x'))
  assert.doesNotMatch(equipo([{ nombre: 'A', puesto: 'B', trayectoria: 'C', linkedin: 'javascript:alert(1)' }]), /javascript:/)
  assert.equal(rellena('<!-- X -->viejo<!-- /X -->', 'X', 'n'), '<!-- X -->n<!-- /X -->')
  assert.throws(() => rellena('nada', 'X', ''))
})

test('guía salarial: registro previo, con imagen para compartir y sin descarga', () => {
  const h = lee('guia-salarial/index.html'), t = JSON.parse(lee('contenido/guia-salarial.json')), v = visible(h)
  for (const x of [t.titulo, t.bajada, t.boton, ...t.incluye]) assert.ok(v.includes(x), x)
  assert.ok(h.includes(`data-ok="${t.confirmacion}"`))
  assert.match(h, /og:image" content="https:\/\/estratego\.com\.mx\/guia-salarial\/guia-salarial-og-1200x630\.png"/)
  assert.match(h, /twitter:card" content="summary_large_image"/)
  for (const c of ['nombre', 'empresa', 'correo', 'privacidad']) assert.ok(h.includes(`name="${c}"`), c)
  assert.doesNotMatch(h, /href="[^"]*\.pdf"|\sdownload[\s=>]/)
  assert.ok(lee('sitemap.xml').includes('<loc>https://estratego.com.mx/guia-salarial/</loc>'))
})

test('headhunting Monterrey: propuesta, cinco pasos, tiempos y garantía de 12 meses', () => {
  const h = lee('headhunting-monterrey.html')
  assert.equal([...h.matchAll(/<li><h3>/g)].length, 5)
  for (const x of ['Búsqueda directa, confidencial y desde cero', 'Tiempos de una búsqueda directiva', 'Garantía de reposición de 12 meses']) assert.ok(h.includes(`<h2>${x}</h2>`), x)
  assert.ok(h.indexOf('Garantía de reposición de 12 meses</h2>') < h.indexOf('id="vacante"'))
})

test('domicilio: el mismo en portada, servicios y páginas por puesto', () => {
  for (const f of ['index.html', 'headhunting-monterrey.html', 'guia-salarial/index.html', 'reclutamiento/director-general-en-monterrey.html']) assert.ok(visible(lee(f)).includes(DOMICILIO), f)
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

test('30 días es el plazo para presentar finalistas, no el de cierre', () => {
  assert.deepEqual(paginas.filter(f => /cierre promedio(<\/strong>)? (es )?de (<strong>)?30 días/i.test(lee(f))), [])
})

test('headhunting: el botón del menú lleva al formulario de la misma página', () => {
  for (const f of ['headhunting-monterrey.html', 'headhunting-san-pedro-garza-garcia.html']) assert.doesNotMatch(lee(f), /contacto-empresas/, f)
})

test('sueldos: nadie dice que salen de cierres propios, y el benchmark va por empresa mediana y corporativo', () => {
  const datos = /(posiciones|vacantes) (cerradas por|que cerramos)|cierres reales|datos reales/i
  assert.deepEqual([...paginas, 'contenido/guia-salarial.json'].filter(f => datos.test(lee(f))), [])
  const h = lee('index.html')
  assert.match(visible(h), /Estimación de mercado de Estratego Talent/)
  assert.doesNotMatch(h, /pyme/i)
  assert.match(lee('contenido/guia-salarial.json'), /estimación de mercado/i)
})

test('servicios: sin empresas reales en ejemplos inventados y pie sin páginas ajenas al alto perfil', () => {
  assert.doesNotMatch(visible(lee('triage-ia/index.html')), /Cemex|FEMSA/i)
  const enlaza = /href="\/(agencia-de-empleo|reclutamiento-de-personal-operativo)-monterrey\.html"/
  assert.deepEqual(paginas.filter(f => enlaza.test(lee(f))), [])
  for (const s of ['agencia-de-empleo', 'reclutamiento-de-personal-operativo']) assert.ok(lee('sitemap.xml').includes(`/${s}-monterrey`), s)
})

test('Talent Sprints y Embedded retirados: sin páginas, enlaces ni menciones, y con redirección', () => {
  assert.deepEqual(paginas.filter(f => /talent.?sprint|embedded.?recruit|>Embedded</i.test(lee(f))), [])
  assert.doesNotMatch(lee('sitemap.xml'), /talent-sprints|embedded-recruiting/)
  const { redirects } = JSON.parse(lee('vercel.json'))
  for (const s of ['/talent-sprints', '/embedded-recruiting']) {
    const r = redirects.find(x => x.source === s)
    assert.equal(r?.destination, '/reclutamiento-y-seleccion-monterrey.html', s); assert.equal(r.permanent, true)
  }
})
