// Formulario «Cuéntanos a quién buscas»: guarda el prospecto donde ya lo hace el portal y avisa al equipo.
(function () {
  const CONTACTO = 'Escríbenos por <a href="https://wa.me/5218183663346" target="_blank" rel="noopener">WhatsApp</a> o a <a href="mailto:contacto@estratego.com.mx">contacto@estratego.com.mx</a>.'
  const evento = (n, p) => window.gtag && window.gtag('event', n, p)

  // Si config.js no llegó con la página, se pide otra vez al enviar.
  const conexion = async () => {
    if (!window.ESTRATEGO) await new Promise(r => {
      const s = document.createElement('script')
      s.src = `/assets/config.js?r=${Date.now()}`; s.onload = s.onerror = r; document.head.append(s)
    })
    return window.ESTRATEGO || {}
  }

  document.querySelectorAll('form.fv').forEach(f => {
    f.onsubmit = null // ya no hace falta el respaldo de la página
    const c = f.elements, aviso = f.querySelector('.fv-e'), boton = f.querySelector('button')
    const conTelefono = () => c.medio.value !== 'Correo'
    const alCambiar = () => {
      f.querySelector('[data-horario]').hidden = c.medio.value !== 'Llamada'
      f.querySelector('[data-opcional]').hidden = conTelefono()
      c.telefono.required = conTelefono()
    }
    c.medio.addEventListener('change', alCambiar); alCambiar()

    const error = (html, campo) => { aviso.innerHTML = html; aviso.hidden = false; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus() } }

    f.addEventListener('submit', async e => {
      e.preventDefault()
      aviso.hidden = true
      f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'))
      const v = k => c[k].value.trim()
      for (const [k, t] of [['empresa', 'Escribe el nombre de tu empresa.'], ['nombre', 'Escribe tu nombre.'], ['correo', 'Escribe tu correo.'], ['telefono', 'Escribe tu teléfono para poder contactarte.'], ['puesto', 'Escribe a quién buscas, por ejemplo director de operaciones.']])
        if (c[k].required && !v(k)) return error(t, c[k])
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('correo'))) return error('Revisa tu correo: parece incompleto.', c.correo)
      if (!c.privacidad.checked) return error('Para enviar, acepta el aviso de privacidad.', c.privacidad)

      const listo = () => {
        const ok = document.createElement('div')
        ok.className = 'fv-ok'; ok.tabIndex = -1; ok.setAttribute('role', 'status')
        ok.innerHTML = '<h3>Recibimos tu solicitud</h3><p>Un consultor te responde en menos de 24 horas.</p>'
        f.replaceWith(ok); ok.focus()
      }
      if (v('sitio')) return listo() // campo trampa: solo lo llenan los robots

      const falla = () => error(`No pudimos enviar tu solicitud. ${CONTACTO}`)
      const mensaje = [`Prefiere respuesta por: ${v('medio')}`, v('medio') === 'Llamada' && v('horario') && `Horario: ${v('horario')}`, `Página: ${f.dataset.pagina}`].filter(Boolean).join('. ')
      boton.disabled = true; boton.textContent = 'Enviando…'
      try {
        const { url, key } = await conexion()
        if (!url || !key) throw new Error('sin configuración')
        const r = await fetch(`${url}/rest/v1/clientes`, {
          method: 'POST',
          headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({
            company_name: v('empresa'), contact_name: v('nombre'), contact_email: v('correo').toLowerCase(), contact_phone: v('telefono') || null,
            tipo_vacante_interes: v('puesto'), mensaje, tipo: 'prospecto', origen: 'web', aviso_privacidad_at: new Date().toISOString(),
          }),
        })
        if (!r.ok) throw new Error(r.status)
        // El correo al equipo es aparte: si falla, la solicitud ya quedó guardada.
        fetch('/api/enviar-notificacion', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'nuevo_prospecto', empresa: v('empresa'), contacto: `${v('nombre')} · ${v('correo')} ${v('telefono')}`.trim(), mensaje: `${v('puesto')}. ${mensaje}` }) }).catch(() => {})
        evento('generate_lead', { event_category: 'vacante', event_label: f.dataset.pagina })
        listo()
      } catch { boton.disabled = false; boton.textContent = 'Enviar'; falla() }
    })
  })

  // «Hablemos en privado» lleva al formulario con la llamada ya elegida.
  document.querySelectorAll('[data-llamada]').forEach(b => b.addEventListener('click', () => {
    const f = document.querySelector('form.fv'); if (!f) return
    f.elements.medio.value = 'Llamada'; f.elements.medio.dispatchEvent(new Event('change'))
  }))
})()
