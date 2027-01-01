# SAVERTIA · Mantenimiento web (02/01/2027)
- Este repositorio es público y la web está en main, publicada en Netlify. No introducir datos de clientes, documentación interna ni secretos.
- Para un cambio puntual, leer solo el archivo relevante y sus referencias. No migrar plataformas, duplicar builds, reconfigurar servicios ni añadir dependencias de pago.
- Portada: index.html; diseño: css/savertia.css y css/formulario.css; diagnóstico: diagnostico.html y js/formulario.js; confirmación: gracias.html; enlaces/SEO: sitemap.xml y robots.txt; catálogo: catalogo-520-intervenciones.pdf (mantener URL).
- Preservar campos Netlify, parámetros `ref` y `via`, e integración existente de derivaciones. No tocar el formulario al cambiar una frase comercial.
- Abrir una rama desde main y un PR, con las reglas de revisión del README. El workflow de comprobaciones web valida referencias locales, formularios, catálogo, sitemap y sintaxis JS sin usar secretos ni despliegues. Revisar el resultado antes de fusionar. Conservar el despliegue existente de Netlify; no publicar otra vez manualmente si ya está activo el cambio.
- Para cambios frecuentes de texto, usar el editor de GitHub directamente. Agrupar modificaciones relacionadas. Evitar previews de cambios de documentación (título de PR con [skip netlify]); no omitir validaciones necesarias.
- No contratar servicios o ampliar cuotas sin autorización. Si una cuota falla, informar y detenerse.
- Los módulos privados del portal se mantienen en el repositorio privado correspondiente, no en esta web.
