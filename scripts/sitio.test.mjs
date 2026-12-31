// Revisa el sitio ya generado. Uso: npm run build && npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { garantia, NIVEL_PUESTO } from './sitio.mjs'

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
test('páginas de servicio: trato de usted', () => {
  const aCandidato = /^(unete|vacantes|calculadoras|insights|sueldos|agencia-de-empleo)/
  const tuteo = /(?<![\wáéíóúñ])([Tt]us?|[Tt]ú|[Tt]e|ti|contigo|[Cc]uéntanos|[Ee]scríbenos|[Nn]ecesitas|[Tt]ienes|[Qq]uieres|[Bb]uscas|[Pp]uedes|Solicita|Conoce|Verifica|Evalúa|Encuentra|Consulta|Compite)(?![\wáéíóúñ])/
  const mal = []
  for (const f of paginas.filter(f => !aCandidato.test(f))) {
    let t = lee(f); if (f === 'index.html') t = t.replace(/<!-- TALENTO PROFESIONAL[\s\S]*?<\/section>/, '')
    const m = visible(t).match(tuteo); if (m) mal.push(`${f}: …${visible(t).slice(Math.max(0, m.index - 30), m.index + 40)}…`)
  }
  assert.deepEqual(mal, [])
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
