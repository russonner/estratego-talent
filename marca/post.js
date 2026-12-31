// Motor único de posts de Estratego Talent. Lo usan /marca (navegador) y marca/generar.mjs (IAs).
export const C = { marino: '#0F2540', azul: '#1B3A5C', medio: '#16314F', salmon: '#E8B4A0', agua: '#7BA7B0', aguaClaro: '#B8D3D8', aguaOscuro: '#3F6F7A', crema: '#FAF8F6', arena: '#ECE7DF', linea: '#DDD6CB', tinta: '#2C3340', blanco: '#FFFFFF' }
export const FORMATOS = {
  post: { w: 1080, h: 1350, m: 96, arriba: 96, abajo: 96, min: 34 },
  historia: { w: 1080, h: 1920, m: 96, arriba: 270, abajo: 410, min: 38 },
  enlace: { w: 1200, h: 630, m: 80, arriba: 72, abajo: 64, min: 26 },
}
export const TIPOS = {
  frase: 'Una idea', dato: 'Un dato con fuente', lista: 'Pasos o puntos', persona: 'Una persona', busqueda: 'Una búsqueda abierta', cierre: 'Cierre con contacto',
}
const FONDOS = {
  marino: { f: C.marino, hex: C.azul, cua: C.medio, t: C.blanco, p: 'rgba(255,255,255,.88)', e: C.aguaClaro, a: C.salmon, l: 'rgba(255,255,255,.28)', n: C.aguaClaro },
  azul: { f: C.azul, hex: C.medio, cua: C.marino, t: C.blanco, p: 'rgba(255,255,255,.9)', e: C.aguaClaro, a: C.salmon, l: 'rgba(255,255,255,.3)', n: C.aguaClaro },
  crema: { f: C.crema, hex: C.arena, cua: '#F4F0EA', t: C.azul, p: C.tinta, e: C.aguaOscuro, a: C.aguaOscuro, l: C.linea, n: C.aguaOscuro },
}
const POR_TIPO = { frase: 'marino', dato: 'crema', lista: 'crema', persona: 'marino', busqueda: 'marino', cierre: 'azul' }
const T = '"Plus Jakarta Sans"', I = 'Inter'

// Revisión automática: lo que devuelve impide publicar.
export function revisar(p, formato = 'post') {
  const x = [], todo = [p.apoyo, p.titulo, p.texto, p.dato, p.fuente, ...(p.puntos || []).flatMap(q => [q.titulo ?? q, q.texto])].filter(Boolean).join(' · ')
  if (!TIPOS[p.tipo]) return [`Tipo desconocido: ${p.tipo}. Usa ${Object.keys(TIPOS).join(', ')}.`]
  if (!FORMATOS[formato]) return [`Formato desconocido: ${formato}. Usa ${Object.keys(FORMATOS).join(', ')}.`]
  if (p.fondo && !FONDOS[p.fondo]) x.push(`Fondo desconocido: ${p.fondo}. Usa ${Object.keys(FONDOS).join(', ')}.`)
  if (!p.titulo) x.push('Falta el título.')
  if ((p.titulo || '').length > 80) x.push('Título de más de 80 caracteres: una sola idea por imagen.')
  if ((p.texto || '').length > 190) x.push('Texto de más de 190 caracteres: el detalle va en la descripción del post.')
  if (p.tipo === 'dato' && !(p.dato && p.fuente)) x.push('Un dato necesita la cifra y su fuente. Sin fuente no se publica.')
  if (p.tipo !== 'dato' && /\d+ ?%|\$ ?\d/.test(todo) && !p.fuente) x.push('Hay una cifra sin fuente.')
  if (['lista', 'busqueda'].includes(p.tipo) && !((p.puntos || []).length >= 2 && p.puntos.length <= 5)) x.push('Van de 2 a 5 puntos.')
  if (p.tipo === 'persona' && !p.foto && !p.muestra) x.push('Falta la foto: una lámina de persona no se publica sin ella.')
  if (formato === 'enlace' && !['frase', 'dato'].includes(p.tipo)) x.push('La imagen de enlace solo admite «frase» o «dato».')
  if (/\p{Extended_Pictographic}/u.test(todo)) x.push('Sin emojis en la imagen.')
  if (/[!¡]/.test(todo)) x.push('Sin signos de exclamación.')
  if (/#\w/.test(todo)) x.push('Los hashtags van en la descripción, no en la imagen.')
  if (/\b(usted(es)?|cu[eé]ntenos|cont[aá]ctenos|escr[ií]banos)\b/i.test(todo)) x.push('Se habla de tú, nunca de usted.')
  if (/(?<!alta |altas )\bgerencias?\b(?! general)/i.test(todo)) x.push('Se dice «alta gerencia», nunca «gerencias» a secas.')
  if (/soluciones de talento|capital humano|mandos medios|l[ií]der(es)? en|n[uú]mero uno|los mejores|garantizad/i.test(todo)) x.push('Frase genérica o promesa sin respaldo.')
  return x
}

const fuente = (g, peso, px, fam, esp = 0) => { g.font = `${peso} ${px}px ${fam}, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = `${(esp * px).toFixed(2)}px` }
function partir(g, texto, ancho) {
  const corta = w => { const L = []; let l = ''; for (const p of texto.split(/\s+/)) { const n = l ? l + ' ' + p : p; if (g.measureText(n).width > w && l) { L.push(l); l = p } else l = n } L.push(l); return L }
  const base = corta(ancho); if (base.length < 2 || base.length > 5) return base
  let a = ancho * .5, b = ancho; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; corta(m).length > base.length || corta(m).some(l => g.measureText(l).width > ancho) ? a = m : b = m }
  return corta(b)
}
function simbolo(g, cx, cy, lado, c) {
  const X = v => cx + (v - 50) / 100 * lado, Y = v => cy + (v - 50) / 100 * lado
  g.beginPath(); [[50, 4], [93, 27], [93, 73], [50, 96], [7, 73], [7, 27]].forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); g.fillStyle = c.hex; g.fill()
  g.fillStyle = c.cua; g.beginPath(); g.roundRect(X(24), Y(24), .52 * lado, .52 * lado, c.radio ? .03 * lado : 0); g.fill()
  g.beginPath(); g.arc(cx, cy, .16 * lado, 0, 7)
  if (c.anillo) { g.strokeStyle = c.anillo; g.lineWidth = Math.max(2, lado * .0028); g.stroke() } else { g.fillStyle = c.cir; g.fill() }
}
export function logo(g, x, y, k, claro) {
  simbolo(g, x + 33 * k, y + 33 * k, 74 * k, { hex: C.salmon, cua: C.agua, cir: C.azul, radio: 1 })
  const letras = (t, x0, y0, px, peso, esp, col) => { g.font = `${peso} ${px}px ${T}, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = '0px'; g.fillStyle = col; let q = x0; for (const l of t) { g.fillText(l, q, y0); q += g.measureText(l).width + esp * px } }
  letras('ESTRATEGO', x + 84 * k, y + 29 * k, 28 * k, 700, .18, claro ? C.blanco : C.azul)
  letras('TALENT', x + 84 * k, y + 58 * k, 22 * k, 500, .14, claro ? C.aguaClaro : C.aguaOscuro)
}

// Dibuja un post en un canvas. post = { tipo, titulo, apoyo?, texto?, dato?, fuente?, puntos?, inicio?, foto?, fondo?, pagina?, muestra? }
export async function dibujar(canvas, p, formato = 'post') {
  const mal = revisar(p, formato); if (mal.length) throw new Error(mal.join(' '))
  const F = FORMATOS[formato], { w, h, m } = F, k = formato === 'enlace' ? .86 : 1, c = FONDOS[p.fondo || POR_TIPO[p.tipo]], claro = (p.fondo || POR_TIPO[p.tipo]) !== 'crema'
  await Promise.all([[600, T], [700, T], [500, T], [400, I], [500, I], [600, I]].map(([q, f]) => document.fonts.load(`${q} 60px ${f}`, 'Áñ¿')))
  if (!document.fonts.check(`600 60px ${T}`) || !document.fonts.check(`400 60px ${I}`)) throw new Error('No cargaron las tipografías de marca; no se genera con otra letra.')
  canvas.width = w; canvas.height = h
  const g = canvas.getContext('2d'); g.textBaseline = 'alphabetic'
  g.fillStyle = c.f; g.fillRect(0, 0, w, h)

  const ancho = w - 2 * m, tope = F.arriba + 66 * k + (formato === 'enlace' ? 56 : 92), pie = h - F.abajo
  const conSimbolo = ['frase', 'dato', 'cierre', 'busqueda'].includes(p.tipo)
  // Símbolo: siempre cortado por el borde y con el aro libre de texto.
  let aro = null
  if (conSimbolo) {
    const s = formato === 'enlace' ? { x: 1140, y: 315, l: 1000 } : p.tipo === 'busqueda' ? { x: w + 10, y: F.arriba - 90, l: 900 } : { x: 980, y: pie - (formato === 'historia' ? 250 : 214), l: 950 }
    simbolo(g, s.x, s.y, s.l, { hex: c.hex, cua: c.cua, anillo: C.salmon }); aro = { x: s.x - .16 * s.l, y: s.y - .16 * s.l, }
  }
  if (p.tipo === 'persona') {
    const y0 = tope - 20, hf = (formato === 'historia' ? 560 : 580)
    g.save(); g.beginPath(); g.roundRect(m, y0, ancho, hf, 6); g.clip(); g.fillStyle = C.azul; g.fillRect(m, y0, ancho, hf)
    if (p.foto) { const im = p.foto, e = Math.max(ancho / im.width, hf / im.height); g.drawImage(im, m + (ancho - im.width * e) / 2, y0 + (hf - im.height * e) * .25, im.width * e, im.height * e) } else simbolo(g, m + ancho / 2, y0 + hf / 2, hf * .8, { hex: C.salmon, cua: C.azul, cir: C.azul })
    g.restore()
  }
  logo(g, m, F.arriba, k, claro)

  // Bloques de texto, de arriba a abajo; si no caben, bajan de tamaño hasta el mínimo legible.
  const arma = s => {
    const B = [], pon = (t, o) => { if (!t) return; fuente(g, o.peso, o.px, o.fam, o.esp); const L = partir(g, t, o.ancho || ancho); B.push({ ...o, L, alto: L.length * o.px * o.il }) }
    const px = v => Math.max(F.min, Math.round(v * s * k)), tit = { peso: 600, fam: T, esp: -.026, il: 1.07, col: c.t }, par = { peso: 400, fam: I, il: 1.48, col: c.p }
    const lim = formato === 'enlace' ? 700 : ancho
    if (p.apoyo) pon(p.apoyo, { peso: 500, fam: I, px: px(formato === 'enlace' ? 38 : 36), il: 1.3, col: c.e, sep: 0, ancho: lim })
    const s0 = p.apoyo ? 34 * k : 0
    if (p.tipo === 'dato') { pon(p.dato, { ...tit, px: Math.round((String(p.dato).length > 5 ? 220 : 300) * s * k), il: 1, sep: s0, esp: -.045, ras: 1 }); pon(p.titulo, { ...tit, px: px(58), il: 1.18, sep: 26 * k, ancho: lim }) }
    else pon(p.titulo, { ...tit, px: px({ frase: formato === 'enlace' ? 124 : 116, cierre: 116, lista: 80, persona: 76, busqueda: 92 }[p.tipo]), sep: s0, ancho: lim })
    if (p.tipo === 'persona' && p.puesto) pon(p.puesto, { peso: 500, fam: I, px: px(36), il: 1.35, col: c.a, sep: 14 })
    pon(p.texto, { ...par, px: px(40), sep: 34 * k, ancho: formato === 'enlace' ? 640 : Math.min(ancho, 800) })
    if (p.tipo === 'dato') pon('Fuente: ' + p.fuente, { ...par, px: F.min, sep: 30 * k, ancho: formato === 'enlace' ? 640 : Math.min(ancho, 800) })
    if (p.puntos && ['lista', 'busqueda'].includes(p.tipo)) p.puntos.forEach((q, i) => {
      const t = q.titulo ?? q, num = p.tipo === 'lista', x = num ? 92 : 0, tp = px(num ? 44 : 38), sp = px(38)
      fuente(g, num ? 600 : 400, tp, num ? T : I, num ? -.012 : 0); const L1 = partir(g, t, ancho - x); fuente(g, 400, sp, I); const L2 = q.texto ? partir(g, q.texto, ancho - x) : []
      const aire = (num ? 34 : 24) * s
      B.push({ punto: 1, i, num, x, tp, sp, L1, L2, aire, sep: i ? 0 : 52 * k, alto: aire * 2 + L1.length * tp * 1.25 + (L2.length ? 10 + L2.length * sp * 1.42 : 0) })
    })
    return { B, alto: B.reduce((a, b) => a + b.sep + b.alto, 0) }
  }
  const y0 = p.tipo === 'persona' ? tope + (formato === 'historia' ? 560 : 580) + 30 : tope
  const fin = formato === 'enlace' ? pie : conSimbolo && p.tipo !== 'busqueda' ? aro.y - 36 : pie - 34 - 44
  let s = 1, R = arma(s); while (y0 + R.alto > fin && s > .5) R = arma(s -= .03)
  // Sin palabra sola en el último renglón del título: baja un poco la letra si con eso se arregla.
  const viuda = q => { const L = q.B.find(b => b.esp === -.026)?.L || []; return L.length > 1 && L.at(-1).replace(/\W/g, '').length < 7 && !L.at(-1).includes(' ') }
  if (viuda(R)) for (let z = s; z > s * .72; z -= .02) { const q = arma(z); if (!viuda(q)) { R = q; break } }
  if (y0 + R.alto > fin) throw new Error('El texto no cabe con letra legible: recórtalo.')
  let y = y0 + (p.tipo === 'lista' && formato === 'historia' ? (fin - y0 - R.alto) * .3 : 0)
  for (const b of R.B) {
    y += b.sep
    if (b.punto) {
      g.fillStyle = c.l; g.fillRect(m, y, ancho, 2); let q = y + b.aire
      if (b.num) { fuente(g, 500, b.tp * 1.15, T); g.fillStyle = c.n; g.fillText(String(b.i + (p.inicio || 1)), m, q + b.tp * .98) }
      fuente(g, b.num ? 600 : 400, b.tp, b.num ? T : I, b.num ? -.012 : 0); g.fillStyle = b.num ? c.t : c.p
      b.L1.forEach((l, i) => g.fillText(l, m + b.x, q + b.tp * (.98 + i * 1.25))); q += b.L1.length * b.tp * 1.25 + 10
      fuente(g, 400, b.sp, I); g.fillStyle = c.p; b.L2.forEach((l, i) => g.fillText(l, m + b.x, q + b.sp * (1.02 + i * 1.42)))
    } else { fuente(g, b.peso, b.px, b.fam, b.esp); g.fillStyle = b.col; const mx = b.ras ? m + g.measureText(b.L[0]).actualBoundingBoxLeft : m; b.L.forEach((l, i) => g.fillText(l, mx, y + b.px * (.5 + b.il / 2 - .14 + i * b.il))) }
    y += b.alto
  }
  // Pie: dominio a la izquierda; página y flecha a la derecha en carruseles.
  fuente(g, 500, F.min, I); g.fillStyle = claro ? C.blanco : C.azul; if (formato !== 'enlace') g.fillText('estratego.com.mx', m, pie)
  if (p.tipo === 'cierre') { g.fillStyle = C.salmon; g.fillRect(m, pie + 12, g.measureText('estratego.com.mx').width, 3) }
  if (p.pagina) { const sigue = p.pagina[0] < p.pagina[1], x = w - m; g.fillStyle = claro ? C.blanco : C.azul; g.textAlign = 'right'; g.fillText(`${p.pagina[0]} de ${p.pagina[1]}`, sigue ? x - 58 : x, pie); g.textAlign = 'left'
    if (sigue) { g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 38, pie - 12); g.lineTo(x - 1, pie - 12); g.moveTo(x - 13, pie - 24); g.lineTo(x - 1, pie - 12); g.lineTo(x - 13, pie); g.stroke() } }
  if (p.muestra) { g.fillStyle = C.salmon; g.fillRect(0, h - 44, w, 44); fuente(g, 600, 24, I); g.fillStyle = C.marino; g.textAlign = 'center'; g.fillText('MUESTRA · NO PUBLICAR', w / 2, h - 14); g.textAlign = 'left' }
  return canvas
}
