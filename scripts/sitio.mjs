// Piezas compartidas por los generadores: garantía, enlaces legales y formulario corto.

export const PRIVACIDAD = 'https://portal.estratego.com.mx/aviso-de-privacidad'
export const ARCO = 'https://portal.estratego.com.mx/arco'

const GERENCIAL = new Set(['contralor'])
export const NIVEL_PUESTO = slug =>
  /^director-/.test(slug) ? 'direccion' : /^gerente-/.test(slug) || GERENCIAL.has(slug) ? 'gerencial' : 'especialista'

/** Texto de la garantía de reposición. Única fuente: si cambian los meses, se cambia aquí. */
export function garantia(nivel) {
  if (nivel === 'direccion') return 'Sí. En posiciones de dirección y C-suite, la garantía de reposición es de 12 meses, sin costo adicional.'
  if (nivel === 'gerencial') return 'Sí. En posiciones gerenciales, la garantía de reposición es de 6 meses, sin costo adicional.'
  if (nivel === 'especialista') return 'Sí. La búsqueda incluye reposición sin costo adicional si la persona contratada no concluye su periodo de prueba.'
  return 'Sí. La garantía de reposición es de 6 meses en posiciones gerenciales y de 12 meses en dirección y C-suite, sin costo adicional. En los demás niveles cubre el periodo de prueba.'
}

export const DOMICILIO = 'Plutarco Elías Calles 140, San Pedro Garza García, Nuevo León'

export const LEGAL = `<div style="margin-bottom:12px">${DOMICILIO}</div>
  <div style="margin-bottom:12px">
    <a href="${PRIVACIDAD}" style="color:#B8D3D8;margin:0 8px">Aviso de privacidad</a> ·
    <a href="${ARCO}" style="color:#B8D3D8;margin:0 8px">Derechos ARCO</a>
  </div>`

/** Formulario «Cuéntanos a quién buscas». Lo envía assets/vacante.js. */
// Si el archivo que envía el formulario no llega, se ofrece otra vía y los datos nunca pasan a la dirección web.
const RESPALDO = `method="post" onsubmit="event.preventDefault();var a=this.querySelector('.fv-e');a.hidden=false;a.innerHTML='No pudimos enviar tus datos. Escríbenos por &lt;a href=&quot;https://wa.me/5218183663346&quot;&gt;WhatsApp&lt;/a&gt; o a &lt;a href=&quot;mailto:contacto@estratego.com.mx&quot;&gt;contacto@estratego.com.mx&lt;/a&gt;.'"`

export const formVacante = pagina => `<form class="fv" data-pagina="${pagina}" novalidate ${RESPALDO}>
  <div class="fv-g">
    <label>Empresa<input name="empresa" autocomplete="organization" maxlength="160" required></label>
    <label>Nombre<input name="nombre" autocomplete="name" maxlength="160" required></label>
    <label>Correo<input name="correo" type="email" autocomplete="email" maxlength="200" required></label>
    <label>Teléfono <span data-opcional>(opcional)</span><input name="telefono" type="tel" autocomplete="tel" maxlength="40"></label>
    <label class="fv-a">¿A quién buscas?<input name="puesto" maxlength="200" placeholder="Por ejemplo, director de operaciones" required></label>
    <label>¿Cómo prefieres que te respondamos?<select name="medio"><option>Correo</option><option>Llamada</option><option>WhatsApp</option></select></label>
    <label data-horario hidden>Día y hora que te acomodan<input name="horario" maxlength="120" placeholder="Por ejemplo, martes por la tarde"></label>
  </div>
  <label class="fv-x" aria-hidden="true">No llenes este campo<input name="sitio" tabindex="-1" autocomplete="off"></label>
  <label class="fv-c"><input type="checkbox" name="privacidad" required><span>Acepto el <a href="${PRIVACIDAD}" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
  <p class="fv-e" role="alert" hidden></p>
  <button type="submit">Enviar</button>
</form>`

/** Registro previo a la Guía Salarial. Lo envía assets/guia.js. */
export const formGuia = t => `<form class="fv" data-guia data-ok="${t.confirmacion}" novalidate ${RESPALDO}>
  <div class="fv-g" style="grid-template-columns:minmax(0,1fr)">
    <label>Nombre<input name="nombre" autocomplete="name" maxlength="160" required></label>
    <label>Empresa<input name="empresa" autocomplete="organization" maxlength="160" required></label>
    <label>Correo<input name="correo" type="email" autocomplete="email" maxlength="200" required></label>
  </div>
  <label class="fv-x" aria-hidden="true">No llenes este campo<input name="sitio" tabindex="-1" autocomplete="off"></label>
  <label class="fv-c"><input type="checkbox" name="privacidad" required><span>Acepto el <a href="${PRIVACIDAD}" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
  <p class="fv-e" role="alert" hidden></p>
  <button type="submit">${t.boton}</button>
</form>`

/** Configuración pública del formulario (la llave anónima ya es pública en el portal). */
export const configJs = ({ url, key }) => `window.ESTRATEGO=${JSON.stringify({ url: url || '', key: key || '' })}\n`

/** Menú y pie comunes de las páginas interiores. */
export const BASE_CSS = `body{font-family:'Inter',-apple-system,'Segoe UI',sans-serif;font-size:17px;line-height:1.65;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-weight:600;text-wrap:balance}
h1{font-size:clamp(34px,4.6vw,56px);line-height:1.08;letter-spacing:-.024em}
h2{font-size:clamp(25px,2.6vw,32px);line-height:1.2;letter-spacing:-.018em;margin-top:44px}
h3,h2.h3{font-size:19px;line-height:1.35}
h2.h3{letter-spacing:0;margin:6px 0;color:#1B3A5C}
.hero{background:#0F2540;padding:clamp(48px,7vw,88px) 24px}
.hero p{font-size:clamp(17px,1.4vw,19px);line-height:1.6;color:rgba(255,255,255,.86);margin-top:20px}
.tag{font-size:15px;font-weight:500;letter-spacing:0;text-transform:none;color:#B8D3D8;margin-bottom:18px}
.chip{font-size:12px}
.btn{min-height:52px;border-radius:4px;font-size:16px}
.card{border-radius:4px;box-shadow:none}
.cross a{border-radius:4px;font-size:15px}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid #7BA7B0;outline-offset:3px;border-radius:4px}
.nv{display:flex;align-items:center;justify-content:space-between;gap:12px;height:72px;padding:0 max(24px,calc((100vw - 1200px)/2));background:#0F2540;border-bottom:1px solid rgba(255,255,255,.1);position:sticky;top:0;z-index:100}
.nv a{text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.nv .nv-m{gap:12px;line-height:1.2;white-space:nowrap}
.nv-m b,.nv-m i{display:block;font:700 14px/1.2 'Plus Jakarta Sans','Inter',sans-serif;letter-spacing:.18em;color:#fff;text-transform:uppercase}
.nv-m i{font-weight:500;font-size:12px;letter-spacing:.14em;color:#B8D3D8;margin-top:2px}
.nv div{display:flex;gap:26px;align-items:center}
.nv .nv-v{font-size:15px;color:rgba(255,255,255,.86)}
.nv .nv-c{font-size:15px;font-weight:600;background:#E8B4A0;color:#0F2540;padding:0 18px;border-radius:4px;white-space:nowrap}
@media(max-width:600px){.nv{height:64px}.nv .nv-v{display:none}.nv .nv-c{padding:0 14px;font-size:14px}}
@media(max-width:359px){.nv{padding:0 16px}.nv .nv-m{gap:8px}.nv-m b{letter-spacing:.1em}.nv .nv-c{padding:0 11px;font-size:13px}}
footer a{display:inline-block;padding:3px 0}
.pbt{margin-top:14px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;color:rgba(255,255,255,.7);flex-wrap:wrap}
.pbt a{display:inline-flex;align-items:center;gap:5px;color:#fff;text-decoration:none;font-weight:600;letter-spacing:.14em}
.wf{position:fixed;right:20px;bottom:20px;z-index:90;width:54px;height:54px;border-radius:50%;background:#1B3A5C;border:1px solid rgba(255,255,255,.35);color:#fff;display:flex;align-items:center;justify-content:center}
.wf:hover{background:#091929}
`

export const nav = ({ href = 'https://portal.estratego.com.mx/contacto-empresas', texto = 'Hablemos' } = {}) => `
<nav class="nv" aria-label="Principal">
  <a class="nv-m" href="/" aria-label="Estratego Talent, inicio"><svg width="34" height="34" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="#E8B4A0"/><rect x="24" y="24" width="52" height="52" fill="#7BA7B0" rx="3"/><circle cx="50" cy="50" r="16" fill="#1B3A5C"/></svg><span><b>Estratego</b><i>Talent</i></span></a>
  <div>
    <a class="nv-v" href="/vacantes/">Vacantes</a>
    <a class="nv-c" href="${href}">${texto}</a>
  </div>
</nav>`

export const POWERED = `<div class="pbt">
    <span>Powered by</span>
    <a href="https://trapecio.io" target="_blank" rel="noopener"><svg width="15" height="15" viewBox="0 0 80 80" fill="none" aria-hidden="true"><path d="M4 14 L50 14 L43 38 L13 38 Z" fill="#00E6A4"/><path d="M30 44 L72 44 L66 68 L37 68 Z" fill="#00E6A4" opacity="0.5"/></svg>TRAPECIO</a>
    <span>· Tecnología que transforma</span>
  </div>`

export const FUENTES = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">`
