// Portada de la Guía Salarial según marca/GUIA.md. Uso: node marca/portada-guia.mjs
// Genera en guia-salarial/ el PNG 2550×3300, el PDF carta y el WebP 1200×1553. La imagen para compartir sale de marca/posts/guia-salarial.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
let chromium; try { ({ chromium } = await import('playwright')) } catch { ({ chromium } = createRequire(import.meta.url)('playwright')) }
const AQUI = dirname(fileURLToPath(import.meta.url)), SALE = join(AQUI, '..', 'guia-salarial'), c = JSON.parse(readFileSync(join(AQUI, 'tokens.json'), 'utf8')).color
const C = n => { const v = c[n]; if (!v) throw new Error(`Falta el color ${n} en tokens.json`); return v }
const logo = readFileSync(join(AQUI, 'logo-color.png')).toString('base64')
// Carta a 96 ppp: 816 × 1056. Símbolo cortado por la derecha y abajo; el aro queda libre de texto. Fondo crema: se distingue del encabezado marino de la página.
const html = `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Inter:wght@400;500&display=block" rel="stylesheet">
<style>@page{size:816px 1056px;margin:0}*{margin:0;box-sizing:border-box}body{width:816px;height:1056px;position:relative;overflow:hidden;background:${C('crema')};color:${C('azul')};font:400 24px/1.5 Inter;-webkit-print-color-adjust:exact}
svg{position:absolute;left:330px;top:490px;width:760px;height:760px}.l{position:absolute;left:72px;top:72px;height:52px}
main{position:absolute;left:72px;top:216px;width:690px}.a{font:500 22px/1.3 Inter;color:${C('agua-oscuro')}}
h1{font:600 90px/1.05 "Plus Jakarta Sans";letter-spacing:-.026em;margin:20px 0 30px}p.t{width:560px;text-wrap:balance;color:${C('tinta')}}
footer{position:absolute;left:72px;bottom:72px;font:500 20px/1.5 Inter}footer b{display:block;font:600 24px/1.4 "Plus Jakarta Sans";letter-spacing:-.01em}</style>
<svg viewBox="0 0 100 100"><path fill="${C('arena')}" d="M50 4 93 27V73L50 96 7 73V27Z"/><path fill="#F4F0EA" d="M24 24H76V76H24Z"/><circle cx="50" cy="50" r="16" fill="none" stroke="${C('agua-oscuro')}" stroke-width=".3"/></svg>
<img class="l" src="data:image/png;base64,${logo}" alt="">
<main><div class="a">Estimación de mercado</div><h1>Guía Salarial<br>del Norte 2027</h1><p class="t">Para decidir sueldos con criterio: rangos por puesto y por nivel, de C-Level a alta gerencia.</p></main>
<footer><b>Elegir bien a quien dirige.</b>estratego.com.mx</footer>`
const b = await chromium.launch()
try {
  const abre = async escala => { const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: escala }); await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); if (!await p.evaluate(() => document.fonts.check('600 90px "Plus Jakarta Sans"') && document.fonts.check('400 24px Inter') && document.fonts.size > 0)) throw new Error('No cargaron las tipografías de marca.'); return p }
  const g = await abre(3.125), png = await g.screenshot(); writeFileSync(join(SALE, 'guia-salarial-portada-2550x3300.png'), png)
  await g.pdf({ path: join(SALE, 'guia-salarial-portada.pdf'), width: '816px', height: '1056px', printBackground: true, pageRanges: '1' })
  const w = await b.newPage(), d = await w.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement('canvas'); k.width = 1200; k.height = 1553; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 1200, 1553); return k.toDataURL('image/webp', .9) }, 'data:image/png;base64,' + png.toString('base64'))
  writeFileSync(join(SALE, 'guia-salarial-portada-1200x1553.webp'), Buffer.from(d.split(',')[1], 'base64'))
  console.log('✓ Portada de la Guía Salarial')
} finally { await b.close() }
