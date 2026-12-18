# Espacio Juntos Sushi (Coronel): documento de requisitos

## 1. Contexto
Hoy la carta, los pedidos y las reservas se manejan a mano y por WhatsApp.
El objetivo es tener una página web que muestre la carta y ordene los pedidos y las reservas.

## 2. Usuarios
| Usuario | Qué necesita |
|---------|--------------|
| Cliente | Ver la carta, precios y promociones; pedir y reservar desde el celular |
| Dueño o personal | Recibir pedidos y reservas claros y completos, sin tener que preguntar cada detalle |

## 3. Requisitos funcionales (qué hace el sistema)
- **RF1:** Mostrar la carta por categorías (rolls, handrolls, gohan, promociones, bebidas, etc.) con foto, descripción y precio.
- **RF2:** Filtrar la carta por categoría.
- **RF3:** Sección de promociones destacadas.
- **RF4:** Carrito de compras: agregar y quitar productos, cambiar cantidades y ver el total.
- **RF5:** Enviar el pedido por WhatsApp con un mensaje ya armado (productos, total, nombre, delivery o retiro, dirección, forma de pago).
- **RF6:** Pedido agendado: al confirmar el pedido, el cliente elige "Lo antes posible" o "Agendar" (fecha y hora).
  El local no tiene mesas, así que lo que antes llamábamos "reserva" es un pedido programado.
- **RF6b:** Sección "Eventos" (teppanyaki y show en vivo a domicilio) con un botón que abre WhatsApp con una consulta ya escrita.
- **RF10:** El horario elegido para agendar debe caer dentro del horario de atención.
- **RF7:** Sección "Nosotros" con historia y fotos.
- **RF8:** Contacto: dirección con mapa, teléfono, redes sociales y horarios.
- **RF9:** Mostrar si el local está abierto o cerrado según el horario.

## 4. Requisitos no funcionales (cómo debe ser)
- **RNF1 Responsive:** diseñada primero para celular (mobile-first).
- **RNF2 Rendimiento:** carga en menos de 3 segundos con 4G; imágenes optimizadas (WebP).
- **RNF3 Accesibilidad:** buen contraste, textos alternativos en imágenes y navegación con teclado.
- **RNF4 SEO local:** que aparezca al buscar "sushi Coronel" (metadatos y Google Business Profile).
- **RNF5 Mantenibilidad:** la carta vive en un archivo de datos (`menu.js` o JSON), así cambiar un precio no obliga a tocar el HTML.
- **RNF6 Costo:** hosting gratuito.

## 5. Tecnología
- HTML5, CSS3 y JavaScript puro, sin frameworks.
- Git y GitHub para el control de versiones.
- Despliegue en Netlify o GitHub Pages.

## 6. Alcance por versiones
- **v1.0:** sitio informativo + carta + carrito + pedido (inmediato o agendado) por WhatsApp.
- **v2.0 (futuro):** base de datos para pedidos (inmediatos y agendados), panel de administración y pagos online.

> **Decisión de diseño:** en la v1 no hay backend. El pedido "viaja" por WhatsApp, que es lo que el
> negocio ya usa. El cambio para el local es mínimo y los mensajes llegan completos y ordenados.
