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

/** Formulario «Cuéntanos tu vacante». Lo envía assets/vacante.js. */
export const formVacante = pagina => `<form class="fv" data-pagina="${pagina}" novalidate>
  <div class="fv-g">
    <label>Empresa<input name="empresa" autocomplete="organization" maxlength="160" required></label>
    <label>Nombre<input name="nombre" autocomplete="name" maxlength="160" required></label>
    <label>Correo<input name="correo" type="email" autocomplete="email" maxlength="200" required></label>
    <label>Teléfono <span data-opcional>(opcional)</span><input name="telefono" type="tel" autocomplete="tel" maxlength="40"></label>
    <label class="fv-a">Puesto que necesitas cubrir<input name="puesto" maxlength="200" placeholder="Por ejemplo, director de operaciones" required></label>
    <label>¿Cómo prefieres que te respondamos?<select name="medio"><option>Correo</option><option>Llamada</option><option>WhatsApp</option></select></label>
    <label data-horario hidden>Día y hora que te acomodan<input name="horario" maxlength="120" placeholder="Por ejemplo, martes por la tarde"></label>
  </div>
  <label class="fv-x" aria-hidden="true">No llenes este campo<input name="sitio" tabindex="-1" autocomplete="off"></label>
  <label class="fv-c"><input type="checkbox" name="privacidad" required><span>Acepto el <a href="${PRIVACIDAD}" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
  <p class="fv-e" role="alert" hidden></p>
  <button type="submit">Enviar</button>
</form>`

/** Registro previo a la Guía Salarial. Lo envía assets/guia.js. */
export const formGuia = t => `<form class="fv" data-guia data-ok="${t.confirmacion}" novalidate>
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
