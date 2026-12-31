// Bloques de la portada que dependen de datos. Sin material, la sección no aparece.
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const lista = x => (Array.isArray(x) ? x : [])
const enlace = u => (/^https:\/\//.test(u || '') ? esc(u) : '')

/** Cambia lo que hay entre <!-- NOMBRE --> y <!-- /NOMBRE -->. */
export function rellena(html, nombre, contenido) {
  const a = `<!-- ${nombre} -->`, b = `<!-- /${nombre} -->`, i = html.indexOf(a), j = html.indexOf(b)
  if (i < 0 || j < i) throw new Error(`Falta la marca ${nombre}`)
  return html.slice(0, i + a.length) + contenido + html.slice(j)
}

/** logos {nombre, imagen} · testimonios {texto, persona, puesto, empresa} · casos {sector, puesto, reto, resultado} */
export function pruebaSocial({ logos, testimonios, casos } = {}) {
  const l = lista(logos).filter(x => x.nombre && x.imagen), t = lista(testimonios).filter(x => x.texto && (x.persona || x.puesto)), c = lista(casos).filter(x => x.sector && x.resultado)
  if (!l.length && !t.length && !c.length) return ''
  return `
<section class="sc sa" id="clientes">
  <div class="la">Clientes</div>
  <h2>Quienes ya eligieron con nosotros</h2>
  ${l.length ? `<ul class="ps-l">${l.map(x => `<li><img src="${esc(x.imagen)}" alt="${esc(x.nombre)}" loading="lazy" height="40"></li>`).join('')}</ul>` : ''}
  ${t.length ? `<div class="ps-t">${t.map(x => `<figure><blockquote>${esc(x.texto)}</blockquote><figcaption>${[x.persona, x.puesto, x.empresa].filter(Boolean).map(esc).join(', ')}</figcaption></figure>`).join('')}</div>` : ''}
  ${c.length ? `<div class="ps-t">${c.map(x => `<article><h3>${esc(x.puesto || x.sector)}</h3><p class="ps-s">${esc(x.sector)}</p>${x.reto ? `<p>${esc(x.reto)}</p>` : ''}<p><strong>${esc(x.resultado)}</strong></p></article>`).join('')}</div>` : ''}
</section>
`
}

/** personas {nombre, puesto, trayectoria, foto, linkedin}. Sin foto o semblanza, la persona no aparece. */
export function equipo(personas) {
  const p = lista(personas).filter(x => x.nombre && x.puesto && x.trayectoria && x.foto)
  if (!p.length) return ''
  return `
<section class="eq-s" id="equipo">
  <h2>Quién lleva tu búsqueda.</h2>
  <ul class="eq">${p.map(x => `<li><img src="${esc(x.foto)}" alt="${esc(x.nombre)}" loading="lazy" width="640" height="800"><h3>${esc(x.nombre)}</h3><p class="eq-p">${esc(x.puesto)}</p><p>${esc(x.trayectoria)}</p>${enlace(x.linkedin) ? `<a class="ln" href="${enlace(x.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn de ${esc(x.nombre)}">LinkedIn</a>` : ''}</li>`).join('')}</ul>
</section>
`
}
