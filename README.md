# Della Torre &amp; Co — Digital Automation Studio

Sitio institucional del estudio. HTML, CSS y JavaScript puros: sin build, sin frameworks, sin dependencias.

**Diseño original:** Claude Design → `Della Torre & Co v2.dc.html`
**Implementación:** convertido de la plantilla `x-dc` (React runtime) a HTML/CSS/JS estático.

---

## Estructura

```
della-torre-co/
├── index.html              ← página completa (una sola página, anclas por sección)
├── assets/
│   ├── css/styles.css      ← tokens de diseño + todos los estilos
│   └── js/main.js          ← comportamiento (sin dependencias)
└── README.md
```

## Correr localmente

Abrí `index.html` directamente en el navegador, o levantá un servidor estático:

```bash
python3 -m http.server 4173
# → http://localhost:4173
```

## Secciones

| Sección | Ancla | Contenido |
|---|---|---|
| Hero | `#top` | Titular con rotador de palabras, CTAs |
| Services | `#services` | 4 servicios con íconos SVG |
| Process | `#process` | 4 pasos con timeline animada |
| Work | `#work` | Contadores, caso flagship (SampleFlow CRM), 2 proyectos, testimonios |
| About | `#about` | Los dos fundadores |
| Contact | `#contact` | Canales de contacto + formulario |

## Interacciones implementadas

- Barra de progreso de scroll y sombra dinámica en el nav
- Link activo del nav según la sección visible
- Reveal escalonado con `IntersectionObserver`
- Rotador tipeado en el titular (`work → follow-ups → reports → busywork`)
- Marquee infinito de stack tecnológico
- Contadores animados al entrar en viewport
- Timeline del proceso que se dibuja secuencialmente
- Tilt 3D en tarjetas (solo en dispositivos con mouse)
- Carrusel de testimonios con autoplay y pausa al hover/focus
- Reloj en vivo Buenos Aires / Nueva York
- Menú mobile bajo 860px
- Todo respeta `prefers-reduced-motion: reduce`

## Formulario de contacto

El formulario está listo para conectarse a un webhook de **n8n** (o cualquier endpoint que acepte un POST JSON).

En [assets/js/main.js](assets/js/main.js) definí la constante:

```js
var FORM_ENDPOINT = 'https://tu-n8n.com/webhook/della-torre-contacto';
```

El payload que envía es:

```json
{
  "name": "...",
  "email": "...",
  "company": "...",
  "message": "...",
  "needs": ["Custom CRM", "Automation"],
  "source": "dellatorreco.com",
  "submittedAt": "2026-08-15T12:00:00.000Z"
}
```

**Si `FORM_ENDPOINT` queda vacío**, el formulario abre el cliente de correo del visitante con el mensaje ya armado hacia `hello@dellatorreco.com`. Así el sitio nunca simula un envío exitoso que no ocurrió.

## Datos a reemplazar antes de salir a producción

| Dónde | Valor actual | Reemplazar por |
|---|---|---|
| `index.html` — canal WhatsApp | `https://wa.me/5491100000000` | número real |
| `index.html` — Calendly | `https://calendly.com/dellatorreco` | link real |
| `index.html` — redes | `linkedin.com` / `instagram.com` / `github.com` | perfiles reales |
| `index.html` — `<link rel="canonical">` y `og:` | `dellatorreco.com` | dominio final |
| `main.js` — `FORM_ENDPOINT` | vacío | webhook de n8n |

## Deploy

Sitio estático: se puede publicar tal cual en GitHub Pages, Netlify, Vercel o cualquier hosting.
No requiere paso de build.
