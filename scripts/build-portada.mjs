// Pinta en index.html el formulario, la prueba social y el equipo (contenido/*.json).
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { formVacante } from './sitio.mjs'
import { rellena, pruebaSocial, equipo } from './portada.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const json = async f => JSON.parse(await readFile(join(RAIZ, 'contenido', f), 'utf8'))
const ruta = join(RAIZ, 'index.html')

let html = await readFile(ruta, 'utf8')
html = rellena(html, 'FORM-VACANTE', formVacante('portada'))
html = rellena(html, 'PRUEBA-SOCIAL', pruebaSocial(await json('prueba-social.json')))
const personas = equipo(await json('equipo.json'))
html = rellena(html, 'EQUIPO', personas)
html = rellena(html, 'NAV-EQUIPO', personas && '<a href="#equipo" onclick="closeMenu()">Equipo</a>')
await writeFile(ruta, html)
console.log('✓ Portada')
