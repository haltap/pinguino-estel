# ¡Feliz Navidad!

En línea: https://haltap.github.io/pinguino-estel/ · Tarjeta QR: https://haltap.github.io/pinguino-estel/qr/

Una isla nevada en pixel y vector: se gira con el dedo, los pingüinos se pelean con bolas de nieve y al tocarlos saltan.
Es un sitio estático, sin compilación ni instalación.

```
index.html    la isla
styles/       estilos
scripts/      isla, pingüinos, chistes, montañas, nieve y giro
assets/       icono y muñeco de nieve
qr/           generador de la tarjeta con código QR
```

## Probarlo en tu computadora

```
python -m http.server 8000
```

Abre http://localhost:8000 (la isla) o http://localhost:8000/qr/ (la tarjeta).

## Publicar

**GitHub Pages:** sube el repositorio y en *Settings → Pages* elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
Pages en el plan gratuito necesita que el repositorio sea público.

**AWS Lightsail:** crea una instancia con Nginx o Apache y copia estos archivos a la carpeta web. Activa HTTPS con un dominio propio.

**Netlify:** arrastra la carpeta a https://app.netlify.com/drop

## Cambiar la dirección del código QR

Abre `qr/` en el sitio ya publicado: la dirección se llena sola. Para fijar otra, edita `qr/config.js`:

```js
window.URL_DESTINO = "https://tu-sitio.ejemplo/";
```

Después pulsa **Descargar PNG** o **Imprimir**, y escanea la tarjeta con un teléfono antes de repartirla.
