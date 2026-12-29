# Web de Savertia

Web corporativa de **Savertia**, publicada en Netlify desde la rama `main`.

- **Web publicada:** https://www.savertia.com
- **Formulario de diagnóstico:** https://www.savertia.com/diagnostico.html (para colaboradores: `?ref=nombre-del-colaborador`, y opcionalmente `&sector=inmobiliaria`)
- **Respuestas de formularios:** Netlify > Forms (`diagnostico` y `contacto`), con aviso a admin@savertia.com
- **Última actualización:** 29 de diciembre de 2026
- **Responsables:** Aleix y Fran (los dos, al 50 %)

---

## Estructura de archivos

| Archivo | Qué contiene | Qué se toca aquí |
|---|---|---|
| `index.html` | Portada: textos, secciones, preguntas frecuentes y datos estructurados para Google | Títulos, párrafos, secciones, enlaces |
| `diagnostico.html` + `gracias.html` | Formulario de diagnóstico y página de confirmación | Preguntas del formulario |
| `aviso-legal.html`, `privacidad.html`, `cookies.html` | Textos legales | Datos de los titulares y fecha de actualización |
| `css/savertia.css`, `css/formulario.css` | Diseño de la portada y del formulario | Colores, tipografías, tamaños, espaciados |
| `js/savertia.js`, `js/formulario.js` | Funcionamiento: calculadora, efectos, formularios | Lógica de la web |
| `img/`, `fonts/` | Logos, imagen para compartir (`og-savertia.png`) y tipografías | Imágenes |
| `sitemap.xml`, `robots.txt`, `netlify.toml` | SEO y cabeceras del servidor | Actualizar `lastmod` del sitemap al cambiar una página |

Los archivos `css/estilos.css`, `js/app.js`, `img/logo-icono.png` e `img/logo-texto.png` son de la versión anterior y ya no se usan.

Separar la web en archivos permite que uno cambie textos mientras el otro toca el diseño sin pisarse.

---

## Normas para trabajar sin solaparnos

1. **Nadie modifica `main` directamente.** Lo que está en `main` es lo que se publica.
2. **Cada cambio se hace en una rama nueva**, con nombre `nombre/que-cambia`.
   Ejemplos: `aleix/aviso-legal`, `fran/formulario-contacto`.
3. **Al terminar, se abre un Pull Request** y el otro socio lo revisa.
4. **Cuando el otro lo aprueba, se pulsa "Merge"**. La web se actualiza sola en 1–2 minutos.
5. **Antes de empezar algo, se crea una tarea en _Issues_** con su responsable, para saber siempre quién está tocando qué.
6. **Nunca se suben al repositorio** contraseñas, datos de clientes, el contrato ni documentos internos. Este repositorio es **público**. Lo interno va en el repositorio privado `SAVERTIA`.

---

## Cómo hacer un cambio

### Opción A: desde el navegador (cambios pequeños)
1. Entra en el repositorio y pulsa la tecla **`.`** (punto). Se abre un editor en el navegador.
2. Abre el archivo y haz el cambio.
3. En el panel de la izquierda (icono de ramas), escribe un mensaje que explique el cambio y elige **crear una rama nueva**.
4. Vuelve a GitHub y pulsa **"Compare & pull request"** → **"Create pull request"**.
5. Avisa al otro socio para que lo revise y lo apruebe.

### Opción B: con GitHub Desktop (cambios grandes)
1. Instala **GitHub Desktop** y **VS Code** (gratis).
2. En GitHub Desktop: *File → Clone repository → PROYECTO-VERTICE/savertia-web*.
3. Antes de empezar, pulsa siempre **"Fetch origin" / "Pull"** para tener la última versión.
4. *Current branch → New branch* → ponle nombre (`aleix/lo-que-sea`).
5. Edita los archivos en VS Code. Para ver el resultado, abre `index.html` con doble clic.
6. En GitHub Desktop: escribe el mensaje → **Commit** → **Push origin** → **Create Pull Request**.

### Revisar el cambio del otro
1. Pestaña **Pull requests** → abre el cambio.
2. En **"Files changed"** se ve, línea a línea, qué ha cambiado.
3. Si está bien: **Review changes → Approve** y después **Merge pull request**.
4. Si no: deja un comentario en la línea concreta explicando qué cambiarías.

---

## Pendiente antes de difundir la web

- [ ] Aviso legal (identidad, NIF y contacto del titular)
- [ ] Política de privacidad y de cookies
- [ ] Conectar el formulario de contacto al correo corporativo
- [ ] Conectar el dominio propio (*Settings → Pages → Custom domain*)
