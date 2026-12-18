# Espacio Juntos Sushi: documento de diseño

## 1. Mapa del sitio
Es una sola página (*one-page*) con anclas. El menú lleva a cada sección sin recargar,
que es lo más cómodo en el celular.

```
index.html
├── #inicio        Portada: foto a todo el ancho, mascota, frase, estado Abierto/Cerrado y botones
├── #promociones   Promos en estilo editorial sobre fondo de olas (seigaiha)
├── #carta         Índice de categorías fijo (marca la categoría visible) + carta impresa por categorías
├── #nosotros      Historia y fotos del local
├── #eventos       Teppanyaki y show en vivo a domicilio → botón "Cotizar por WhatsApp"
└── #contacto      Dirección con mapa, teléfono, redes y horarios

Elementos fijos en toda la página:
- Header con logo y menú (hamburguesa en el celular)
- Botón flotante del carrito con la cantidad de productos
- Panel lateral del carrito → formulario de pedido → WhatsApp
```

## 2. Wireframes (celular, mobile-first)

```
┌──────────────────────────┐   ┌──────────────────────────┐   ┌──────────────────────────┐
│ [logo]  Espacio Juntos ≡ │   │ CARTA                    │   │ TU PEDIDO             X  │
├──────────────────────────┤   │ ◀ Promos│Barcos│Hot│... ▶│   ├──────────────────────────┤
│                          │   │  (chips con scroll)      │   │ 30 hot        x1 $12.990 │
│   [foto grande roll]     │   ├──────────────────────────┤   │          [-] 1 [+] [del] │
│                          │   │ ┌──────────────────────┐ │   │ Handroll x3   x2 $21.980 │
│  Sushi hecho para        │   │ │ [foto]               │ │   │          [-] 2 [+] [del] │
│  compartir               │   │ │ Ceviche rolls        │ │   ├──────────────────────────┤
│  ● Abierto hasta 00:30   │   │ │ 10 cortes blancos... │ │   │ Total         $34.970    │
│                          │   │ │ $6.290   [Agregar +] │ │   ├──────────────────────────┤
│ [Ver carta] [Agendar]    │   │ └──────────────────────┘ │   │ Nombre  [____________]   │
├──────────────────────────┤   │ ┌──────────────────────┐ │   │ (•) Delivery ( ) Retiro  │
│ PROMOS                   │   │ │ Handrolls            │ │   │ Dirección [__________]   │
│ ┌────┐ ┌────┐ ┌────┐ →   │   │ │ (•)1x ( )3x ( )5x    │ │   │ Pago  [Efectivo     ▾]   │
│ │20  │ │30  │ │50  │     │   │ │ $3.790   [Agregar +] │ │   │ (•) Lo antes posible     │
│ └────┘ └────┘ └────┘     │   │ └──────────────────────┘ │   │ ( ) Agendar [fecha][hora]│
│                          │   │                          │   │ [ Enviar por WhatsApp ]  │
└──────────────────────────┘   └───────────── [bolsa: 2] ┘   └──────────────────────────┘
        Inicio                          Carta                    Carrito y pedido
```

En el computador la misma página se reorganiza: las tarjetas pasan de 1 columna a 2 o 3
(CSS Grid) y el menú hamburguesa se convierte en un menú horizontal.

## 3. Paleta de colores (sacada del logo y la carta)

| Uso | Color | Hex | De dónde sale |
|-----|-------|-----|---------------|
| Primario (botones, títulos) | Naranjo quemado | `#C2410C` | El salmón del nigiri, más oscuro para que el texto blanco se lea |
| Acento (precios sobre negro) | Naranjo claro | `#F59E5B` | El salmón del nigiri |
| Errores y "Cerrado" | Rojo | `#B42318` | Se reserva el rojo para lo que significa "atención" |
| Fondo | Arroz | `#F6EFE3` | El fondo crema con olas del logo |
| Texto | Café palillo | `#3B2418` | Los palillos y las letras del logo |
| Tarjetas oscuras | Negro carta | `#141414` | Los recuadros negros de la carta |
| Éxito ("Abierto") | Verde | `#2E7D32` | — |

Contraste (RNF3): el naranjo `#C2410C` con texto blanco da 5,2:1 y cumple el nivel AA (mínimo 4,5:1).
Un naranjo más claro se vería más "alegre", pero el texto blanco encima no se leería bien.

**Iconos:** no se usan emojis. Los iconos son SVG dentro del HTML, en estilo de trazo (como Lucide):
se ven iguales en todos los celulares y toman el color del texto.

## 4. Tipografía
- **Títulos:** *Lilita One* (Google Fonts). Es gruesa y redondeada, parecida a los títulos de la carta.
- **Texto:** *Nunito*. Es redonda, se lee bien en pantallas chicas y combina con el logo, que es "amigable".

## 5. Logos por temporada
Hay tres versiones: `logo1` (normal), `logo-navidad` y `logo-anonuevo`. La página puede elegir
el logo según la fecha (por ejemplo, del 1 al 25 de diciembre el de Navidad y del 26 de diciembre
al 2 de enero el de Año Nuevo). Es un detalle chico que da vida al sitio y cuesta pocas líneas de JS.

## 6. Modelo de datos de la carta
La carta vive en [`js/menu.js`](../js/menu.js) (RNF5). Cada producto tiene esta forma:

```js
{
  id: "handrolls",              // identificador único (sin espacios)
  categoria: "handrolls",       // para el filtro
  nombre: "Handrolls",
  descripcion: "...",
  foto: "assets/img/handrolls.jpeg",   // o null si no hay foto
  destacado: false,             // true = aparece en Promociones
  etiqueta: "Más vendido",      // opcional: sello que se muestra junto al nombre
  variantes: [                  // siempre al menos una
    { nombre: "1 unidad", precio: 3790 },
    { nombre: "3 unidades", precio: 10990 }
  ]
}
```

**¿Por qué variantes?** Muchos productos cambian de precio según el tamaño (handrolls 1x/3x/5x,
ceviche 250 g/500 g, elección del cliente 30/50/70 cortes). Si todo producto tiene una lista de
variantes, aunque sea de una sola, el código del carrito trata a todos igual y no hay casos especiales.

Los precios se guardan como **números enteros** (`3790`) y no como texto (`"$3.790"`).
Así se pueden sumar, y el formato chileno se aplica solo al mostrarlos.
