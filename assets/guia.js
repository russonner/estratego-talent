// Registro previo a la Guía Salarial: queda en el portal, en Encuestas de sueldos (tipo guia_2027).
(function () {
  const f = document.querySelector('form[data-guia]')
  if (!f) return
  f.onsubmit = null // ya no hace falta el respaldo de la página
  const c = f.elements, aviso = f.querySelector('.fv-e'), boton = f.querySelector('button'), texto = boton.textContent
  const v = k => c[k].value.trim()
  const error = (html, campo) => { aviso.innerHTML = html; aviso.hidden = false; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus() } }

  // Si config.js no llegó con la página, se pide otra vez al enviar.
  const conexion = async () => {
    if (!window.ESTRATEGO) await new Promise(r => {
      const s = document.createElement('script')
      s.src = `/assets/config.js?r=${Date.now()}`; s.onload = s.onerror = r; document.head.append(s)
    })
    return window.ESTRATEGO || {}
  }

  const listo = () => {
    const ok = document.createElement('div'), p = document.createElement('p')
    ok.className = 'fv-ok'; ok.tabIndex = -1; ok.setAttribute('role', 'status')
    p.textContent = f.dataset.ok; ok.append(p); f.replaceWith(ok); ok.focus()
  }

  f.addEventListener('submit', async e => {
    e.preventDefault()
    aviso.hidden = true
    f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'))
    for (const [k, t] of [['nombre', 'Escribe tu nombre.'], ['empresa', 'Escribe el nombre de tu empresa.'], ['correo', 'Escribe tu correo.']]) if (!v(k)) return error(t, c[k])
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('correo'))) return error('Revisa tu correo: parece incompleto.', c.correo)
    if (!c.privacidad.checked) return error('Para enviar, acepta el aviso de privacidad.', c.privacidad)
    if (v('sitio')) return listo() // campo trampa: solo lo llenan los robots

    boton.disabled = true; boton.textContent = 'Enviando…'
    try {
      const { url, key } = await conexion()
      if (!url || !key) throw new Error('sin configuración')
      const r = await fetch(`${url}/rest/v1/rpc/submit_encuesta`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_inscripcion: { tipo: 'guia_2027', empresa: v('empresa'), contacto: v('nombre'), email: v('correo').toLowerCase(), mensaje: `Registro previo a la Guía Salarial 2027. Aceptó el aviso de privacidad: ${new Date().toISOString()}` } }),
      })
      if (!r.ok || !(await r.json()).ok) throw new Error(r.status)
      // Aviso interno; si falla, el registro ya quedó guardado.
      fetch('/api/enviar-notificacion', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'inscripcion_encuesta', empresa: v('empresa'), contacto: v('nombre'), tipoEncuesta: 'Guía Salarial 2027 (registro previo)' }) }).catch(() => {})
      if (window.gtag) window.gtag('event', 'generate_lead', { event_category: 'guia_salarial', event_label: 'guia_2027' })
      listo()
    } catch {
      boton.disabled = false; boton.textContent = texto
      error('No pudimos guardar tu registro. Escríbenos por <a href="https://wa.me/5218183663346" target="_blank" rel="noopener">WhatsApp</a> o a <a href="mailto:contacto@estratego.com.mx">contacto@estratego.com.mx</a>.')
    }
  })
})()
