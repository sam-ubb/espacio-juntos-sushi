// =====================================================================
// Espacio Juntos Sushi: lógica de la página
// Usa los datos de menu.js (NEGOCIO, CATEGORIAS, PRODUCTOS), que se carga antes.
//
// Organización:
//   PARTE 1. Utilidades (formato de precios y horas)
//   PARTE 2. Horario: ¿está abierto? (RF9 y RF10)
//   PARTE 3. Mensaje de WhatsApp (RF5)
//   PARTE 4. Dibujar la carta, el índice de categorías y las promos (RF1, RF2 y RF3)
//   PARTE 5. Carrito (RF4)
//   PARTE 6. Formulario de pedido (RF5, RF6 y RF10)
//   PARTE 7. Detalles: menú del celular, logo por temporada, año, horarios
//   PARTE 8. Arranque
//
// Las partes 1 a 3 son "funciones puras": reciben datos y devuelven un resultado,
// sin tocar la página. Así se pueden probar solas (incluso fuera del navegador)
// y, si hay un error, se sabe que está en la lógica y no en el HTML.
// =====================================================================


// ---------------------------------------------------------------------
// PARTE 1. UTILIDADES
// ---------------------------------------------------------------------

// Intl.NumberFormat es el formateador de números que trae el navegador.
// Con "es-CL" y CLP, 3790 se muestra como "$3.790", con el punto de miles chileno.
const formatoCLP = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
});

function formatearPrecio(numero) {
  return formatoCLP.format(numero);
}

// "14:30" → 870 (minutos desde la medianoche). Comparar números es mucho
// más fácil que comparar textos de hora.
function aMinutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

// Iconos SVG que JS inserta en la página (mismo estilo que los del HTML).
const ICONOS = {
  mas: `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>`,
  menos: `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>`,
  check: `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
};

// Busca un producto por su id. find() devuelve el primer elemento que cumple la condición.
function buscarProducto(id) {
  return PRODUCTOS.find((p) => p.id === id);
}


// ---------------------------------------------------------------------
// PARTE 2. HORARIO
// ---------------------------------------------------------------------
// El problema: el local abre a las 14:00 y cierra a la 01:30 del día SIGUIENTE.
// Entonces, un martes a la 01:00 el local está abierto, pero por el turno del LUNES.
// Por eso, para saber si está abierto hay que revisar DOS turnos:
//   a) el turno de hoy, que empezó hoy;
//   b) el turno de ayer, si cruza la medianoche y todavía no termina.

// Devuelve el turno activo en ese momento ({ dia, abre, cierra }) o null si está cerrado.
function turnoActivo(fecha, horarios = NEGOCIO.horarios) {
  const ahora = fecha.getHours() * 60 + fecha.getMinutes();
  const hoy = fecha.getDay();          // 0 = domingo ... 6 = sábado
  const ayer = (hoy + 6) % 7;          // +6 y módulo 7 = "restar 1" sin quedar en -1 el domingo

  // a) Turno de hoy
  const turnoHoy = horarios[hoy];
  const abreHoy = aMinutos(turnoHoy.abre);
  const cierraHoy = aMinutos(turnoHoy.cierra);
  const cruzaMedianoche = cierraHoy < abreHoy;
  if (cruzaMedianoche ? ahora >= abreHoy : ahora >= abreHoy && ahora < cierraHoy) {
    return turnoHoy;
  }

  // b) Turno de ayer que sigue después de medianoche
  const turnoAyer = horarios[ayer];
  const abreAyer = aMinutos(turnoAyer.abre);
  const cierraAyer = aMinutos(turnoAyer.cierra);
  if (cierraAyer < abreAyer && ahora < cierraAyer) {
    return turnoAyer;
  }

  return null;
}

function estaAbierto(fecha) {
  return turnoActivo(fecha) !== null;
}

// Texto para la portada: "Abierto hasta las 01:30" o "Cerrado · abre hoy a las 14:00".
function textoEstado(fecha, horarios = NEGOCIO.horarios) {
  const turno = turnoActivo(fecha, horarios);
  if (turno) {
    return { abierto: true, texto: `Abierto hasta las ${turno.cierra}` };
  }
  const ahora = fecha.getHours() * 60 + fecha.getMinutes();
  const turnoHoy = horarios[fecha.getDay()];
  if (ahora < aMinutos(turnoHoy.abre)) {
    return { abierto: false, texto: `Cerrado · abre hoy a las ${turnoHoy.abre}` };
  }
  const manana = horarios[(fecha.getDay() + 1) % 7];
  return { abierto: false, texto: `Cerrado · abre mañana a las ${manana.abre}` };
}


// Resume el horario juntando días seguidos con el mismo horario:
// ["Lunes a sábado: 14:00 – 01:30", "Domingo: 18:00 – 01:00"]
function resumirHorarios(horarios = NEGOCIO.horarios) {
  const orden = [1, 2, 3, 4, 5, 6, 0]; // de lunes a domingo
  const grupos = []; // cada grupo: { desde, hasta, abre, cierra }
  for (const i of orden) {
    const h = horarios[i];
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.abre === h.abre && ultimo.cierra === h.cierra) {
      ultimo.hasta = h.dia; // mismo horario que el día anterior: se suma al grupo
    } else {
      grupos.push({ desde: h.dia, hasta: h.dia, abre: h.abre, cierra: h.cierra });
    }
  }
  return grupos.map((g) => {
    const dias = g.desde === g.hasta ? g.desde : `${g.desde} a ${g.hasta.toLowerCase()}`;
    return `${dias}: ${g.abre} – ${g.cierra}`;
  });
}


// ---------------------------------------------------------------------
// PARTE 3. MENSAJE DE WHATSAPP
// ---------------------------------------------------------------------
// Recibe los items del carrito y los datos del formulario y devuelve el texto.
// En WhatsApp, *texto* se ve en negrita.

function armarMensaje(items, datos) {
  const lineas = [];
  lineas.push(`Hola, quiero hacer un pedido.`);
  lineas.push("");
  lineas.push(`*Pedido:*`);

  let total = 0;
  for (const item of items) {
    const producto = buscarProducto(item.id);
    const variante = producto.variantes[item.variante];
    const subtotal = variante.precio * item.cantidad;
    total += subtotal;
    const nombre = variante.nombre ? `${producto.nombre} (${variante.nombre})` : producto.nombre;
    lineas.push(`• ${item.cantidad} x ${nombre}: ${formatearPrecio(subtotal)}`);
  }

  lineas.push("");
  lineas.push(`*Total: ${formatearPrecio(total)}*`);
  lineas.push("");
  lineas.push(`*Nombre:* ${datos.nombre}`);
  lineas.push(`*Entrega:* ${datos.entrega}`);
  if (datos.entrega === "Delivery") {
    lineas.push(`*Dirección:* ${datos.direccion}`);
  }
  lineas.push(`*Pago:* ${datos.pago}`);
  if (datos.cuando === "agendado") {
    lineas.push(`*Para:* ${formatearFechaCorta(datos.fecha)} a las ${datos.hora}`);
  } else {
    lineas.push(`*Para:* lo antes posible`);
  }
  if (datos.comentarios) {
    lineas.push(`*Comentarios:* ${datos.comentarios}`);
  }
  return lineas.join("\n");
}

// "2026-12-24" → "jueves 24/12"
function formatearFechaCorta(fechaISO) {
  const [a, m, d] = fechaISO.split("-").map(Number);
  const fecha = new Date(a, m - 1, d); // los meses en JS parten en 0 (enero = 0)
  const dia = NEGOCIO.horarios[fecha.getDay()].dia.toLowerCase();
  return `${dia} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

function totalCarrito(items) {
  // reduce() recorre la lista acumulando un valor: aquí, la suma de los subtotales.
  return items.reduce((suma, item) => {
    const precio = buscarProducto(item.id).variantes[item.variante].precio;
    return suma + precio * item.cantidad;
  }, 0);
}


// ---------------------------------------------------------------------
// PARTE 4. DIBUJAR LA CARTA
// ---------------------------------------------------------------------

// Funciones que devuelven HTML. Usamos "template literals" (texto entre `comillas invertidas`)
// con ${...} para insertar datos.
// Ojo: insertar texto con innerHTML es seguro aquí porque los datos son NUESTROS (menu.js).
// Con texto escrito por usuarios habría que usar textContent para evitar inyección de código (XSS).

// Botón redondo "+". Lo usan la carta y las promos: escribirlo UNA vez evita que se desincronicen.
function htmlBotonAgregar(producto) {
  return `
    <button class="boton-agregar" type="button" data-agregar>
      <span class="visualmente-oculto">Agregar ${producto.nombre}</span>${ICONOS.mas}
    </button>`;
}

// Chips de variantes (1 unidad / 3 unidades / ...). Solo si hay más de una.
// Cada chip es un radio real, oculto a la vista pero usable con teclado,
// seguido de un <span> que es lo que se ve (el CSS le da estilo con "input:checked + span").
function htmlVariantes(producto) {
  if (producto.variantes.length < 2) return "";
  const opciones = producto.variantes
    .map((v, i) => `
      <label>
        <input class="visualmente-oculto" type="radio" name="variante-${producto.id}" value="${i}" ${i === 0 ? "checked" : ""}>
        <span>${v.nombre}</span>
      </label>`)
    .join("");
  return `
    <fieldset class="variantes">
      <legend class="visualmente-oculto">Opciones de ${producto.nombre}</legend>
      ${opciones}
    </fieldset>`;
}

// Un plato de la carta (estilo "carta impresa"): [nombre .... precio] [foto con +] o [+]
// data-id guarda el id del producto en el HTML para leerlo después desde JS.
function htmlPlato(producto) {
  // Con foto: la foto es un botón que la abre en grande, y el + va montado en su esquina.
  const lateral = producto.foto
    ? `<div class="plato__media">
         <button class="plato__ampliar" type="button" data-ampliar>
           <span class="visualmente-oculto">Ver foto de ${producto.nombre}</span>
           <img class="plato__foto" src="${producto.foto}" alt="" loading="lazy">
         </button>
         ${htmlBotonAgregar(producto)}
       </div>`
    : htmlBotonAgregar(producto);
  const sello = producto.etiqueta ? `<span class="plato__sello">${producto.etiqueta}</span>` : "";
  const descripcion = producto.descripcion
    ? `<p class="plato__descripcion">${producto.descripcion}</p>`
    : "";

  return `
    <li class="plato" data-id="${producto.id}">
      <div>
        <div class="plato__linea">
          <h4>${producto.nombre}${sello}</h4>
          <span class="plato__puntos" aria-hidden="true"></span>
          <span class="plato__precio">${formatearPrecio(producto.variantes[0].precio)}</span>
        </div>
        ${descripcion}
        ${htmlVariantes(producto)}
      </div>
      ${lateral}
    </li>`;
}

// Una promoción (estilo "editorial"): foto de fondo o bloque de color, nombre grande y precio en sello.
function htmlPromo(producto, esGrande) {
  const clases = [
    "promo",
    producto.foto ? "promo--con-foto" : "promo--sin-foto",
    esGrande ? "promo--grande" : "",
  ].join(" ");
  const precio = producto.variantes.length > 1
    ? `desde ${formatearPrecio(producto.variantes[0].precio)}`
    : formatearPrecio(producto.variantes[0].precio);

  return `
    <article class="${clases}" data-id="${producto.id}">
      ${producto.foto ? `<img class="promo__foto" src="${producto.foto}" alt="" loading="lazy">` : ""}
      ${producto.etiqueta ? `<span class="promo__sello">${producto.etiqueta}</span>` : ""}
      <span class="promo__precio">${precio}</span>
      <h3>${producto.nombre}</h3>
      ${producto.descripcion ? `<p class="promo__descripcion">${producto.descripcion}</p>` : ""}
      <div class="promo__pie">${htmlBotonAgregar(producto)}</div>
    </article>`;
}

// Categorías que van en la carta (todas menos las que dicen enCarta: false).
function categoriasDeLaCarta() {
  return CATEGORIAS.filter((c) => c.enCarta !== false);
}

// Dibuja la carta completa, agrupada por categoría y numerada: 01, 02, 03...
// Cada categoría va en un bloque con id (por ejemplo "cat-hot") para poder saltar a ella.
function dibujarCarta() {
  document.getElementById("lista-productos").innerHTML = categoriasDeLaCarta()
    .map((c, indice) => {
      const platos = PRODUCTOS.filter((p) => p.categoria === c.id);
      if (platos.length === 0) return "";
      const numero = String(indice + 1).padStart(2, "0");
      return `
        <div class="bloque-categoria" id="cat-${c.id}" data-categoria="${c.id}">
          <div class="categoria">
            <span class="categoria__numero" aria-hidden="true">${numero}</span>
            <h3>${c.nombre}</h3>
          </div>
          <ul class="platos">${platos.map(htmlPlato).join("")}</ul>
        </div>`;
    })
    .join("");
}

function dibujarPromos() {
  // Las promos con foto van primero: la primera se muestra en grande y luce mejor con imagen.
  // sort() ordena; restar booleanos da 1, 0 o -1 (true vale 1 y false vale 0).
  const destacados = PRODUCTOS
    .filter((p) => p.destacado)
    .sort((a, b) => Boolean(b.foto) - Boolean(a.foto));
  document.getElementById("lista-promos").innerHTML =
    destacados.map((p, i) => htmlPromo(p, i === 0)).join("");
}

// Índice de categorías: un enlace por categoría (href="#cat-hot") que lleva a su bloque.
// No hace falta JS para saltar: es un enlace normal, y el CSS (scroll-behavior: smooth) lo hace suave.
function dibujarIndice() {
  const indice = document.getElementById("indice-categorias");
  indice.innerHTML = categoriasDeLaCarta()
    .map((c) => `<a href="#cat-${c.id}" data-categoria="${c.id}">${c.nombre}</a>`)
    .join("");
}

// Marca en el índice la categoría actual y desliza la barra para que su chip quede a la vista.
let categoriaActual = null;
function marcarCategoriaActual(id) {
  if (id === categoriaActual) return; // ya estaba marcada: no hacemos nada (evita trabajo en cada scroll)
  categoriaActual = id;

  const indice = document.getElementById("indice-categorias");
  let activo = null;
  indice.querySelectorAll("a").forEach((enlace) => {
    if (enlace.dataset.categoria === id) {
      enlace.setAttribute("aria-current", "true");
      activo = enlace;
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
  if (activo && indice.scrollWidth > indice.clientWidth) {
    // Centra el chip activo dentro de la barra (solo scroll horizontal, la página no se mueve).
    indice.scrollTo({
      left: activo.offsetLeft - indice.clientWidth / 2 + activo.clientWidth / 2,
      behavior: "smooth",
    });
  }
}

// "SCROLLSPY": saber qué categoría se está viendo mientras se hace scroll.
// La regla: la categoría actual es la ÚLTIMA cuyo título ya pasó por debajo del índice.
// Ejemplo: si "Hot panko" ya subió hasta el índice y "Barcos" todavía no, estamos en "Hot panko".
function activarScrollspy() {
  const bloques = [...document.querySelectorAll(".bloque-categoria")];
  const indice = document.getElementById("indice-categorias");
  if (bloques.length === 0) return;

  function revisar() {
    esperando = false;
    // getBoundingClientRect() da la posición de un elemento respecto a la pantalla.
    // El límite es el borde de abajo del índice (que está fijo), más un pequeño margen.
    const limite = indice.getBoundingClientRect().bottom + 24;
    let actual = bloques[0];
    for (const bloque of bloques) {
      if (bloque.getBoundingClientRect().top <= limite) actual = bloque;
      else break; // los bloques están en orden: si este no llegó, los siguientes tampoco
    }
    marcarCategoriaActual(actual.dataset.categoria);
  }

  // El evento "scroll" se dispara muchísimas veces por segundo. requestAnimationFrame
  // agrupa esos avisos y ejecuta revisar() como máximo una vez por cuadro de pantalla (~60 por segundo).
  let esperando = false;
  window.addEventListener(
    "scroll",
    () => {
      if (esperando) return;
      esperando = true;
      requestAnimationFrame(revisar);
    },
    { passive: true } // le avisa al navegador que no vamos a bloquear el scroll: lo mantiene fluido
  );

  revisar(); // estado inicial
}

// Cuando el cliente cambia de variante (por ejemplo, 1x a 3x), se actualiza el precio de ese plato.
function escucharCambiosDeVariante() {
  document.addEventListener("change", (evento) => {
    if (!evento.target.matches(".variantes input")) return;
    const plato = evento.target.closest("[data-id]");
    const producto = buscarProducto(plato.dataset.id);
    const precio = producto.variantes[Number(evento.target.value)].precio;
    plato.querySelector(".plato__precio").textContent = formatearPrecio(precio);
  });
}


// Visor de fotos: al tocar la foto de un plato, se abre en grande dentro de un <dialog>.
function escucharVisor() {
  const visor = document.getElementById("visor");
  const foto = document.getElementById("visor-foto");
  const nombre = document.getElementById("visor-nombre");

  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-ampliar]");
    if (!boton) return;
    const producto = buscarProducto(boton.closest("[data-id]").dataset.id);
    foto.src = producto.foto;
    foto.alt = producto.nombre;
    nombre.textContent = producto.nombre;
    visor.showModal();
  });

  document.getElementById("cerrar-visor").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (evento) => {
    if (evento.target === visor) visor.close(); // tocar el fondo oscuro cierra
  });
}


// ---------------------------------------------------------------------
// PARTE 5. CARRITO
// ---------------------------------------------------------------------
// El "estado" del carrito es una lista de objetos { id, variante, cantidad }.
// La regla de oro: primero se cambia el ESTADO y después se vuelve a DIBUJAR todo a partir de él.
// Así la pantalla nunca queda desincronizada de los datos.
//
// localStorage guarda el carrito en el navegador: si el cliente recarga la página
// o la cierra sin querer, no pierde su pedido.

const CLAVE_STORAGE = "ejs-carrito";
let carrito = cargarCarrito();

function cargarCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || [];
    // Si cambiamos la carta y un producto guardado ya no existe, lo descartamos.
    return guardado.filter((item) => {
      const p = buscarProducto(item.id);
      return p && p.variantes[item.variante];
    });
  } catch {
    return []; // si el dato guardado está dañado, partimos de cero en vez de romper la página
  }
}

function guardarCarrito() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(carrito));
}

function agregarAlCarrito(id, variante) {
  const existente = carrito.find((i) => i.id === id && i.variante === variante);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ id, variante, cantidad: 1 });
  }
  actualizarCarrito();
}

function cambiarCantidad(indice, cambio) {
  carrito[indice].cantidad += cambio;
  if (carrito[indice].cantidad <= 0) {
    carrito.splice(indice, 1); // splice(posición, cuántos) borra elementos de la lista
  }
  actualizarCarrito();
}

function actualizarCarrito() {
  guardarCarrito();
  dibujarCarrito();
}

function dibujarCarrito() {
  const lista = document.getElementById("items-carrito");
  const cantidadTotal = carrito.reduce((suma, i) => suma + i.cantidad, 0);

  const contador = document.getElementById("contador-carrito");
  contador.textContent = cantidadTotal;
  contador.hidden = cantidadTotal === 0; // el globito solo aparece si hay algo en el carrito
  const total = formatearPrecio(totalCarrito(carrito));
  document.getElementById("total-carrito").textContent = total;
  document.getElementById("total-boton").textContent = total; // el total también va en el botón de enviar

  // Barra inferior: solo visible si hay productos.
  const barra = document.getElementById("barra-pedido");
  barra.hidden = cantidadTotal === 0;
  document.body.classList.toggle("con-barra", cantidadTotal > 0); // toggle(clase, condición) la pone o la quita
  document.getElementById("barra-cantidad").textContent = cantidadTotal;
  document.getElementById("barra-total").textContent = total;
  // Lo que lee el lector de pantalla: una frase completa en vez de "3 Ver pedido $34.970".
  barra.setAttribute("aria-label", `Ver pedido: ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}, total ${total}`);

  if (carrito.length === 0) {
    lista.innerHTML = `
      <li class="carrito__vacio">
        <img src="${logoDeTemporada(new Date())}" alt="">
        <strong>Tu pedido está vacío</strong>
        <span>Agrega algo rico de la carta y aparecerá aquí.</span>
      </li>`;
    return;
  }

  lista.innerHTML = carrito
    .map((item, indice) => {
      const producto = buscarProducto(item.id);
      const variante = producto.variantes[item.variante];
      const nombre = variante.nombre ? `${producto.nombre} · ${variante.nombre}` : producto.nombre;
      return `
        <li class="item-carrito">
          <span>${nombre}</span>
          <strong>${formatearPrecio(variante.precio * item.cantidad)}</strong>
          <div class="item-carrito__cantidad">
            <button type="button" data-indice="${indice}" data-cambio="-1" aria-label="Quitar uno de ${nombre}">${ICONOS.menos}</button>
            <span aria-live="polite">${item.cantidad}</span>
            <button type="button" data-indice="${indice}" data-cambio="1" aria-label="Agregar uno de ${nombre}">${ICONOS.mas}</button>
          </div>
        </li>`;
    })
    .join("");
}

function escucharCarrito() {
  const dialogo = document.getElementById("carrito");

  // Botones "+" de la carta y las promos (delegación de eventos otra vez).
  // closest("[data-id]") sube desde el botón hasta el plato o la promo que lo contiene.
  document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-agregar]");
    if (!boton) return;
    const contenedor = boton.closest("[data-id]");
    const elegido = contenedor.querySelector(".variantes input:checked");
    const variante = elegido ? Number(elegido.value) : 0;
    agregarAlCarrito(contenedor.dataset.id, variante);

    // Confirmación visual: el botón se pone verde con un check por un momento...
    const contenidoOriginal = boton.innerHTML;
    boton.classList.add("agregado");
    boton.innerHTML = `<span class="visualmente-oculto">Agregado</span>${ICONOS.check}`;
    setTimeout(() => {
      boton.classList.remove("agregado");
      boton.innerHTML = contenidoOriginal;
    }, 900);

    // ...y el carrito del header da un salto. Quitar la clase, forzar un "reflow" (offsetWidth)
    // y volver a ponerla es el truco para que la animación se repita cada vez.
    const iconoCarrito = document.getElementById("btn-carrito");
    iconoCarrito.classList.remove("salto");
    void iconoCarrito.offsetWidth;
    iconoCarrito.classList.add("salto");
  });

  // Botones + y − dentro del carrito.
  document.getElementById("items-carrito").addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-cambio]");
    if (!boton) return;
    cambiarCantidad(Number(boton.dataset.indice), Number(boton.dataset.cambio));
  });

  // Abrir y cerrar el panel. showModal() es parte de <dialog>.
  // Dos botones abren el mismo carrito: el icono del header y la barra inferior.
  document.getElementById("btn-carrito").addEventListener("click", () => dialogo.showModal());
  document.getElementById("barra-pedido").addEventListener("click", () => dialogo.showModal());
  document.getElementById("cerrar-carrito").addEventListener("click", () => dialogo.close());

  // Clic en el fondo oscuro = cerrar. El fondo (::backdrop) cuenta como el propio <dialog>.
  dialogo.addEventListener("click", (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
}


// ---------------------------------------------------------------------
// PARTE 6. FORMULARIO DE PEDIDO
// ---------------------------------------------------------------------

function escucharFormulario() {
  const form = document.getElementById("form-pedido");
  const campoDireccion = document.getElementById("campo-direccion");
  const inputDireccion = document.getElementById("direccion");
  const camposAgenda = document.getElementById("campos-agenda");
  const inputFecha = document.getElementById("fecha");
  const inputHora = document.getElementById("hora");
  const error = document.getElementById("error-pedido");

  // La fecha mínima para agendar es hoy. toISOString() usa la hora UTC, por eso armamos la fecha a mano.
  const hoy = new Date();
  inputFecha.min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

  // Mostrar u ocultar campos según lo que elija el cliente.
  // "required" se activa solo cuando el campo está visible: no tiene sentido exigir dirección para un retiro.
  function actualizarCampos() {
    const esDelivery = form.entrega.value === "Delivery";
    campoDireccion.hidden = !esDelivery;
    inputDireccion.required = esDelivery;

    const esAgendado = form.cuando.value === "agendado";
    camposAgenda.hidden = !esAgendado;
    inputFecha.required = esAgendado;
    inputHora.required = esAgendado;
  }
  form.addEventListener("change", actualizarCampos);
  actualizarCampos();

  form.addEventListener("submit", (evento) => {
    // Por defecto, enviar un formulario recarga la página. Lo evitamos para armar el mensaje nosotros.
    evento.preventDefault();
    error.textContent = "";

    if (carrito.length === 0) {
      error.textContent = "Agrega al menos un producto antes de enviar.";
      return;
    }

    // FormData lee todos los campos del formulario de una vez, usando su atributo "name".
    const datos = Object.fromEntries(new FormData(form));

    if (datos.cuando === "agendado") {
      const [a, m, d] = datos.fecha.split("-").map(Number);
      const [h, min] = datos.hora.split(":").map(Number);
      const fechaElegida = new Date(a, m - 1, d, h, min);
      if (fechaElegida < new Date()) {
        error.textContent = "Esa hora ya pasó. Elige una fecha y hora futuras.";
        return;
      }
      if (!estaAbierto(fechaElegida)) { // RF10: reutilizamos la lógica de la PARTE 2
        error.textContent = "A esa hora el local está cerrado. Revisa los horarios en Contacto.";
        return;
      }
    } else if (!estaAbierto(new Date())) {
      error.textContent = "Ahora estamos cerrados. Elige \"Agendar\" para dejar tu pedido programado.";
      return;
    }

    // encodeURIComponent convierte espacios, saltos de línea, tildes y emojis
    // a un formato válido para una URL (por ejemplo, un espacio pasa a ser %20).
    const mensaje = armarMensaje(carrito, datos);
    const url = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank", "noopener");
    mostrarAvisoEnviado(url);
  });

  // Aviso después de enviar. No vaciamos el carrito solos: el cliente podría volver sin haber
  // tocado "Enviar" en WhatsApp. Que decida él con "Listo, vaciar carrito".
  const dialogo = document.getElementById("carrito");
  const aviso = document.getElementById("pedido-enviado");

  function mostrarAvisoEnviado(url) {
    document.getElementById("reabrir-whatsapp").href = url;
    dialogo.classList.add("carrito--enviado");
    aviso.hidden = false;
    dialogo.scrollTop = 0;
  }
  function ocultarAvisoEnviado() {
    dialogo.classList.remove("carrito--enviado");
    aviso.hidden = true;
  }

  document.getElementById("volver-pedido").addEventListener("click", ocultarAvisoEnviado);
  document.getElementById("nuevo-pedido").addEventListener("click", () => {
    carrito = [];
    actualizarCarrito();
    form.comentarios.value = ""; // nombre y dirección se mantienen: sirven para el próximo pedido
    ocultarAvisoEnviado();
    dialogo.close();
  });
  // Si cierra el panel con el aviso abierto, la próxima vez que lo abra ve su pedido normal.
  dialogo.addEventListener("close", ocultarAvisoEnviado);
}


// ---------------------------------------------------------------------
// PARTE 7. DETALLES
// ---------------------------------------------------------------------

function iniciarMenuCelular() {
  const header = document.querySelector(".header");
  const boton = document.querySelector(".header__menu-btn");
  boton.addEventListener("click", () => {
    const abierto = header.classList.toggle("menu-abierto"); // toggle agrega o quita y devuelve si quedó puesta
    boton.setAttribute("aria-expanded", abierto);
  });
  // Al elegir una sección, el menú se cierra solo.
  header.querySelectorAll("nav a").forEach((enlace) =>
    enlace.addEventListener("click", () => {
      header.classList.remove("menu-abierto");
      boton.setAttribute("aria-expanded", "false");
    })
  );
}

function logoDeTemporada(fecha) {
  const mes = fecha.getMonth() + 1;
  const dia = fecha.getDate();
  if (mes === 12 && dia <= 25) return "assets/logo/logo-navidad.jpeg";
  if ((mes === 12 && dia >= 26) || (mes === 1 && dia <= 2)) return "assets/logo/logo-anonuevo.jpeg";
  return "assets/logo/logo1.jpeg";
}

function dibujarHorarios(fecha) {
  // Orden de lunes a domingo, que es como lo lee la gente en Chile.
  const orden = [1, 2, 3, 4, 5, 6, 0];
  document.getElementById("tabla-horarios").innerHTML = orden
    .map((i) => {
      const h = NEGOCIO.horarios[i];
      const esHoy = i === fecha.getDay();
      return `<tr class="${esHoy ? "hoy" : ""}">
                <th scope="row">${h.dia}${esHoy ? " (hoy)" : ""}</th>
                <td>${h.abre} – ${h.cierra}</td>
              </tr>`;
    })
    .join("");
}

function actualizarEstado() {
  const { abierto, texto } = textoEstado(new Date()); // "desestructuración": saca las dos propiedades de una vez
  const elemento = document.getElementById("estado-local");
  elemento.textContent = texto;
  elemento.className = `estado ${abierto ? "estado--abierto" : "estado--cerrado"}`;
}


// ---------------------------------------------------------------------
// PARTE 8. ARRANQUE
// ---------------------------------------------------------------------

function iniciar() {
  const ahora = new Date();
  dibujarCarta();
  dibujarIndice();
  activarScrollspy();
  dibujarPromos();
  escucharCambiosDeVariante();
  escucharVisor();
  dibujarCarrito();
  escucharCarrito();
  escucharFormulario();
  iniciarMenuCelular();
  dibujarHorarios(ahora);
  document.getElementById("horario-resumen").innerHTML = resumirHorarios().join("<br>");
  actualizarEstado();
  setInterval(actualizarEstado, 60 * 1000); // revisa el estado cada minuto
  // Todas las imágenes con data-logo (el header y la mascota de la portada) usan el logo de temporada.
  const logo = logoDeTemporada(ahora);
  document.querySelectorAll("[data-logo]").forEach((img) => (img.src = logo));
  document.getElementById("anio").textContent = ahora.getFullYear();
}

// Solo arranca si hay una página (en las pruebas con Node no hay "document").
if (typeof document !== "undefined") {
  iniciar();
}
