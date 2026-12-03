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

- La web de prueba lleva `noindex` (en `index.html` y en la cabecera del servidor). Quitarlo al pasar al dominio definitivo.
- El formulario de contacto abre el correo del visitante con el mensaje dirigido a info@invtotalmining.com, porque la web es estática.
