# Web de Inversiones Total Mining C.A.

Réplica estática de la web de ITM tal como estaba en su versión de WordPress + Divi (dev.invtotalmining.com, diciembre de 2023). Es la base para los cambios que vienen.

- `public/`: la web (HTML, CSS, JS, imágenes y el catálogo PDF). No necesita compilación.
- `sitio.caddy`: configuración del servidor para `totalmining.faolab.es`.

## Publicar cambios

En el servidor de FAOLab:

```
cd /var/www/totalmining && git pull
```

## Notas

- La web de prueba lleva `noindex` solo en la cabecera del servidor (`sitio.caddy`). La definitiva no lo lleva.
- El formulario de contacto envía por FormSubmit a inversionestotalmining@gmail.com. Si falla, ofrece correo o WhatsApp.
- `tools/build.py` genera también `sitemap.xml` y `robots.txt` con el dominio definitivo.

## Idiomas (español / inglés)

- El texto en español se edita en `src/index.html`.
- La traducción al inglés está en `i18n/en.json` como pares `[texto en español, texto en inglés]`.
- Los textos del formulario y del mapa están en `public/js/web.js` (objeto `TXT`).
- Después de cambiar algo, ejecutar `python3 tools/build.py`. Genera `public/index.html` (ES) y `public/en/index.html` (EN) y avisa si algún texto del JSON ya no existe en el original.

## Publicación

- Vista previa: totalmining.faolab.es (Caddy, `sitio.caddy`). El encabezado `X-Robots-Tag: noindex` de Caddy evita que Google la indexe.
- Web definitiva: Netlify, plan gratis, conectado a este repositorio. `netlify.toml` publica `public/`. Cada push a `main` se publica solo.
