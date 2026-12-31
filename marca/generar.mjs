// Genera las imágenes de un post o carrusel.  Uso: node marca/generar.mjs marca/posts/mi-post.json [carpeta]
// El JSON lleva { "nombre", "formatos": ["post","historia","enlace"], "laminas": [ {tipo, titulo, ...} ] }. Con 2 o más láminas también sale el PDF para LinkedIn.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { join, dirname, extname, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
let chromium; try { ({ chromium } = await import('playwright')) } catch { ({ chromium } = createRequire(import.meta.url)('playwright')) }
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), [entrada, salida = 'salida'] = process.argv.slice(2)
if (!entrada) { console.error('Falta el archivo JSON del post.'); process.exit(1) }
const spec = JSON.parse(readFileSync(entrada, 'utf8')), n = spec.laminas.length
const MIME = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }
const srv = createServer((q, r) => { const u = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[/\\])+/, ''); if (u === '/') return r.writeHead(200, { 'content-type': MIME['.html'] }).end('<!doctype html><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Inter:wght@400;500;600&display=block" rel="stylesheet">'); try { const b = readFileSync(join(RAIZ, u)); r.writeHead(200, { 'content-type': MIME[extname(u)] || 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end() } })
await new Promise(ok => srv.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${srv.address().port}`, b = await chromium.launch()
try {
  const p = await b.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' }); mkdirSync(salida, { recursive: true })
  for (const f of spec.formatos || ['post']) {
    const hechas = []
    for (let i = 0; i < n; i++) {
      const datos = { ...spec.laminas[i], ...(n > 1 ? { pagina: [i + 1, n] } : {}) }
      const url = await p.evaluate(async ([d, f]) => { const { dibujar } = await import('/marca/post.js'); if (typeof d.foto === 'string') { const im = new Image(); im.src = d.foto; await im.decode(); d.foto = im } return (await dibujar(document.createElement('canvas'), d, f)).toDataURL('image/png') }, [datos, f]).catch(e => { throw new Error(`Lámina ${i + 1} (${f}): ${e.message.split('\n')[0]}`) })
      const ruta = join(salida, `${spec.nombre}-${f}${n > 1 ? '-' + (i + 1) : ''}.png`); writeFileSync(ruta, Buffer.from(url.split(',')[1], 'base64')); hechas.push(url); console.log(ruta)
    }
    if (n > 1 && f === 'post') { const q = await b.newPage(); await q.setContent(`<style>@page{size:1080px 1350px;margin:0}body{margin:0}img{display:block;width:1080px;height:1350px;break-after:page}img:last-child{break-after:auto}</style>${hechas.map(u => `<img src="${u}">`).join('')}`); const ruta = join(salida, `${spec.nombre}-linkedin.pdf`); await q.pdf({ path: ruta, width: '1080px', height: '1350px', printBackground: true }); console.log(ruta) }
  }
} catch (e) { console.error(e.message); process.exitCode = 1 } finally { await b.close(); srv.close() }
