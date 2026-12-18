// Carta de Espacio Juntos Sushi (transcrita de docs/CARTA OFICIAL.pdf).
// Para cambiar un precio o agregar un producto, edita solo este archivo.
// Los precios van en pesos chilenos, como números enteros (sin $ ni puntos).

const NEGOCIO = {
  nombre: "Espacio Juntos Sushi",
  ciudad: "Coronel",
  direccion: "Calle Mangin, sector Villa La Posada, Escuadrón, Coronel",
  whatsapp: "56994339425",               // formato internacional, sin + ni espacios
  telefonoVisible: "+56 9 9433 9425",
  servicios: ["Delivery", "Retiro en local"],

  // Horario por día. El índice coincide con Date.getDay() de JavaScript:
  // 0 = domingo, 1 = lunes, ..., 6 = sábado.
  // Si "cierra" es menor que "abre" (ej. 01:30 < 14:00), el local cierra
  // pasada la medianoche, o sea, al día siguiente.
  horarios: [
    { dia: "Domingo",   abre: "18:00", cierra: "01:00" },
    { dia: "Lunes",     abre: "14:00", cierra: "01:30" },
    { dia: "Martes",    abre: "14:00", cierra: "01:30" },
    { dia: "Miércoles", abre: "14:00", cierra: "01:30" },
    { dia: "Jueves",    abre: "14:00", cierra: "01:30" },
    { dia: "Viernes",   abre: "14:00", cierra: "01:30" },
    { dia: "Sábado",    abre: "14:00", cierra: "01:30" },
  ],
};

const CATEGORIAS = [
  // enCarta: false = esta categoría se muestra solo en la sección Promociones, no se repite en la carta.
  { id: "promos", nombre: "Promos", enCarta: false },
  { id: "sugerencias", nombre: "Sugerencias del chef" },
  { id: "eleccion", nombre: "Elección del cliente" },
  { id: "autor", nombre: "Rolls de autor" },
  { id: "premium", nombre: "Sin arroz y premium" },
  { id: "hot", nombre: "Hot panko" },
  { id: "barcos", nombre: "Barcos" },
  { id: "handrolls", nombre: "Handrolls" },
  { id: "burgers", nombre: "Sushi burgers" },
  { id: "ceviche", nombre: "Ceviche" },
  { id: "menus", nombre: "Menús" },
  { id: "extras", nombre: "Extras" },
];

// Ayuda para productos de un solo precio.
const unico = (precio) => [{ nombre: "", precio }];

const PRODUCTOS = [
  // ---------- PROMOS ----------
  { id: "promo-20", categoria: "promos", nombre: "20 mixta", descripcion: "Elección del chef.", foto: null, destacado: true, variantes: unico(7990) },
  { id: "promo-30", categoria: "promos", nombre: "30 mixta", descripcion: "Elección del chef.", foto: "assets/img/promo-30-cortes-premium.jpeg", destacado: true, variantes: unico(10990) },
  { id: "promo-50", categoria: "promos", nombre: "50 mixta", descripcion: "Elección del chef.", foto: null, destacado: true, variantes: unico(17990) },
  { id: "promo-100", categoria: "promos", nombre: "100 mixta", descripcion: "Elección del chef.", foto: null, destacado: true, variantes: unico(33990) },

  // ---------- SUGERENCIAS DEL CHEF ----------
  { id: "sug-25", categoria: "sugerencias", nombre: "25 mixtas", descripcion: "10 cortes pollo palta queso, panko. 10 cortes camarón palmito cebollín, envoltura duo queso palta. 5 arrollados primavera.", foto: null, destacado: false, variantes: unico(9990) },
  { id: "sug-30", categoria: "sugerencias", nombre: "30 mixtas", descripcion: "10 cortes pollo palta queso, panko. 10 cortes camarón palmito cebollín, envoltura queso merkén. 10 cortes pollo morrón, envoltura palta.", foto: null, destacado: false, variantes: unico(13990) },
  { id: "sug-50", categoria: "sugerencias", nombre: "50 mixtas", descripcion: "20 cortes pollo palta queso, panko. 10 cortes camarón cebollín queso, envoltura panko. 10 cortes camarón choclo baby palta, envoltura queso. 10 cortes vegetarianos, envoltura sésamo.", foto: null, destacado: false, variantes: unico(20990) },
  { id: "sug-60", categoria: "sugerencias", nombre: "60 mixta o hot", descripcion: "20 cortes pollo palta queso. 10 cortes pollo choclo queso. 10 cortes vegetariano. 10 cortes camarón cebollín palta. 10 hosomaki camarón queso.", foto: null, destacado: false, variantes: unico(22990) },

  // ---------- ELECCIÓN DEL CLIENTE ----------
  {
    id: "eleccion", categoria: "eleccion", nombre: "Elección del cliente",
    descripcion: "Arma tus rolls. Proteínas: pollo teriyaki, pollo apanado, camarón, kanikama, camarón apanado, carne o salmón (+$2.000). Vegetales: cebollín, morrón, palta, choclo grano, choclo baby, palmito, champiñón, pepinillo, aceituna. Envolturas: queso, palta, sésamo, duo palta queso, salmón palta (+$1.000), salmón (+$1.000), panko, queso merkén, queso maní mix confitado, palta sésamo.",
    foto: null, destacado: false,
    variantes: [
      { nombre: "1 roll", precio: 5490 },
      { nombre: "30 cortes", precio: 14990 },
      { nombre: "50 cortes", precio: 23990 },
      { nombre: "70 cortes", precio: 33990 },
    ],
  },

  // ---------- ROLLS DE AUTOR ($9.990 c/u) ----------
  { id: "autor-fit-veg", categoria: "autor", nombre: "Fit vegetariano", descripcion: "Palmito, cebollín, palta, morrón. Sin arroz, envoltura camarón. Queso opcional.", foto: null, destacado: false, variantes: unico(9990) },
  { id: "autor-furai", categoria: "autor", nombre: "Furai sin arroz", descripcion: "Camarón ecuatoriano, láminas de salmón, queso crema, cebollín, champiñón. Envoltura panko.", foto: null, destacado: false, variantes: unico(9990) },
  { id: "autor-sake-vapor", categoria: "autor", nombre: "Sake al vapor", descripcion: "Sin arroz, sin nori. Envoltura salmón y tortilla de huevo. Relleno filete de salmón, camarón apanado y palta.", foto: null, destacado: false, variantes: unico(9990) },
  { id: "autor-sake-furai", categoria: "autor", nombre: "Sake furai", descripcion: "Envuelto en salmón apanado. Relleno camarón, pollo, palta, aceitunas descarozadas, queso crema y palmito.", foto: null, destacado: false, variantes: unico(9990) },
  { id: "autor-avocado", categoria: "autor", nombre: "Avocado maguro acevichado", descripcion: "Envuelto en palta. Relleno camarón apanado, palta y queso crema. Con topping de camarón, salmón y atún.", foto: null, destacado: false, variantes: unico(9990) },

  // ---------- SIN ARROZ Y PREMIUM ----------
  { id: "prem-mar-tierra", categoria: "premium", nombre: "Mar y tierra", descripcion: "8 cortes frío o panko. Camarón, pollo teriyaki, palmito, cebollín, palta, queso.", foto: null, destacado: false, variantes: unico(7990) },
  {
    id: "prem-sin-arroz", categoria: "premium", nombre: "Sin arroz", descripcion: "8 cortes frío o panko. Pollo teriyaki o camarón, cebollín, palta, morrón, queso.", foto: null, destacado: false,
    variantes: [{ nombre: "Pollo", precio: 7490 }, { nombre: "Camarón", precio: 7490 }],
  },
  { id: "prem-fit-rolls", categoria: "premium", nombre: "Fit rolls", descripcion: "8 cortes frío o panko. Camarón, salmón, cebollín, palta, morrón, queso.", foto: "assets/img/fit-rolls-camaron-cebollin-palta-morron.jpeg", destacado: false, variantes: unico(7990) },
  { id: "prem-salmon", categoria: "premium", nombre: "Salmón", descripcion: "10 cortes rellenos de camarón apanado, palta y queso. Envoltura salmón.", foto: null, destacado: false, variantes: unico(7990) },
  { id: "prem-ceviche-rolls", categoria: "premium", nombre: "Ceviche rolls", descripcion: "10 cortes blancos rellenos de camarón, cebollín y palta. Cubiertos de ceviche, salsa acevichada y merkén.", foto: "assets/img/ceviche-rolls-camaron-cebollin-palta.jpeg", destacado: false, variantes: unico(6290) },
  { id: "prem-fit-acevichado", categoria: "premium", nombre: "Fit acevichado", descripcion: "8 cortes rellenos de camarón, salmón, cebollín, morrón y palta. Envoltura palta cubierta con ceviche mixto, salsa acevichada y merkén.", foto: null, destacado: false, variantes: unico(8990) },
  { id: "prem-tartaro", categoria: "premium", nombre: "Tártaro", descripcion: "10 cortes rellenos de camarón, cebollín, palta y queso. Envoltura duo palta queso, cubiertos con cubos frescos de salmón, salsa acevichada y merkén.", foto: null, destacado: false, variantes: unico(7990) },

  // ---------- HOT PANKO ----------
  { id: "hot-30", categoria: "hot", nombre: "30 hot", descripcion: "10 cortes pollo palta, 10 cortes pollo cebollín, 10 cortes pollo morrón.", foto: "assets/img/30-cortes-hot-pollo-vegetales.jpeg", destacado: false, variantes: unico(12990) },
  { id: "hot-50", categoria: "hot", nombre: "50 hot", descripcion: "10 cortes pollo palta, 10 pollo cebollín, 10 pollo morrón, 10 pollo choclo, 10 pollo pepinillo.", foto: null, destacado: false, variantes: unico(21490) },
  { id: "hot-70", categoria: "hot", nombre: "70 hot", descripcion: "20 cortes pollo palta, 10 pollo cebollín, 20 pollo morrón, 10 pollo choclo, 10 pollo pepinillo.", foto: null, destacado: false, variantes: unico(29990) },

  // ---------- BARCOS ----------
  { id: "barco-acevichado", categoria: "barcos", nombre: "Acevichado 30 cortes", descripcion: "Fit acevichado + ceviche rolls + gunkan de ceviche.", foto: null, destacado: false, variantes: unico(19990) },
  { id: "barco-salmon", categoria: "barcos", nombre: "Especial salmón 30 cortes", descripcion: "Rolls salmón + tártaro rolls + nigiri salmón + gunkan + sashimi salmón.", foto: null, destacado: false, variantes: unico(24990) },
  { id: "barco-30", categoria: "barcos", nombre: "Barco 30 piezas", descripcion: "10 cortes panko pollo palta choclo queso. 10 cortes sin arroz envoltura palta, camarón, cebollín, palta, morrón, queso. 10 cortes ceviche rolls blanco.", foto: "assets/img/barco-30-piezas.jpeg", destacado: false, variantes: unico(18990) },
  { id: "barco-50", categoria: "barcos", nombre: "Barco 50 piezas", descripcion: "10 cortes panko pollo palta choclo queso. 10 cortes queso maní pollo apanado choclo baby queso. 10 cortes sin arroz envoltura palta, camarón, cebollín, palta, morrón, queso. 10 cortes ceviche rolls blanco. 10 arrollados primavera.", foto: "assets/img/barco-premium-50-cortes.jpeg", destacado: false, variantes: unico(26990) },
  { id: "barco-70", categoria: "barcos", nombre: "Barco 70 piezas", descripcion: "20 cortes panko pollo palta choclo queso. 10 cortes queso maní pollo apanado choclo baby queso. 10 cortes palta camarón palmito cebollín queso. 10 cortes sin arroz panko camarón morrón palta queso. 10 cortes sin arroz envoltura palta camarón cebollín palta morrón queso. 10 cortes ceviche rolls blanco.", foto: null, destacado: false, variantes: unico(36990) },
  { id: "barco-100", categoria: "barcos", nombre: "Barco 100 piezas", etiqueta: "Más vendido", descripcion: "6 rolls básicos a elección del chef, 10 hosomaki, 1 ceviche rolls, 1 sin arroz, 10 arrollados primavera.", foto: null, destacado: true, variantes: unico(39990) },

  // ---------- HANDROLLS ----------
  {
    id: "handrolls", categoria: "handrolls", nombre: "Handrolls", descripcion: "Sin nori: +$500 c/u.", foto: "assets/img/handrolls.jpeg", destacado: false,
    variantes: [
      { nombre: "1 unidad", precio: 3790 },
      { nombre: "3 unidades", precio: 10990 },
      { nombre: "5 unidades", precio: 15990 },
    ],
  },

  // ---------- SUSHI BURGERS (+$1.490 con papitas fritas) ----------
  { id: "burger-casa", categoria: "burgers", nombre: "Sushi burger de la casa", descripcion: "Pollo, camarón, palta, choclo, cebollín, queso.", foto: null, destacado: false, variantes: [{ nombre: "Sola", precio: 8990 }, { nombre: "Con papitas fritas", precio: 10480 }] },
  { id: "burger-marina", categoria: "burgers", nombre: "Sushi burger marina", descripcion: "Salmón, camarón, palta, cebollín, morrón, queso.", foto: null, destacado: false, variantes: [{ nombre: "Sola", precio: 9990 }, { nombre: "Con papitas fritas", precio: 11480 }] },
  { id: "burger-eleccion", categoria: "burgers", nombre: "Sushi burger a elección", descripcion: "1 proteína + 2 vegetales + queso.", foto: null, destacado: false, variantes: [{ nombre: "Sola", precio: 7490 }, { nombre: "Con papitas fritas", precio: 8980 }] },
  { id: "burger-chef", categoria: "burgers", nombre: "Sushi burger elección del chef", descripcion: "1 proteína + 1 vegetal + queso.", foto: null, destacado: false, variantes: [{ nombre: "Sola", precio: 5990 }, { nombre: "Con papitas fritas", precio: 7480 }] },

  // ---------- CEVICHE ----------
  {
    id: "ceviche-peruano", categoria: "ceviche", nombre: "Ceviche peruano mixto", descripcion: "", foto: "assets/img/ceviche-peruano-mixto.jpeg", destacado: false,
    variantes: [{ nombre: "220 a 250 g", precio: 3990 }, { nombre: "500 a 520 g", precio: 7990 }],
  },
  { id: "ceviche-salmon", categoria: "ceviche", nombre: "Ceviche especial salmón", descripcion: "450 a 500 gramos.", foto: null, destacado: false, variantes: unico(10990) },
  {
    id: "palta-acevichada", categoria: "ceviche", nombre: "Palta acevichada", descripcion: "", foto: null, destacado: false,
    variantes: [{ nombre: "Sola", precio: 5490 }, { nombre: "Con papitas", precio: 6990 }],
  },

  // ---------- MENÚS (acompañamiento: papas fritas, arroz o puré) ----------
  { id: "menu-hipocalorico", categoria: "menus", nombre: "Hipocalórico acevichado", descripcion: "Base de lechuga, choclo grano, aceitunas, tomate y láminas de palta. Cubierto con ceviche mixto y salsa acevichada.", foto: null, destacado: false, variantes: unico(6490) },
  { id: "menu-mongoliano", categoria: "menus", nombre: "Pollo mongoliano o saltado", descripcion: "Pechuga deshuesada en tiras salteada con mix de verduras.", foto: null, destacado: false, variantes: unico(7990) },
  { id: "menu-pechuga", categoria: "menus", nombre: "Pechuga a la plancha", descripcion: "Pechuga deshuesada a la plancha.", foto: null, destacado: false, variantes: unico(6990) },
  { id: "menu-milanesa", categoria: "menus", nombre: "Milanesa de pollo", descripcion: "Pechuga deshuesada aliñada y apanada.", foto: null, destacado: false, variantes: unico(5490) },
  { id: "menu-asado", categoria: "menus", nombre: "Asado mixto a la olla", descripcion: "Pollo, carne y longaniza con verduras cocinadas a la olla.", foto: null, destacado: false, variantes: unico(7490) },

  // ---------- EXTRAS (6 unidades por porción) ----------
  { id: "extra-arrollados", categoria: "extras", nombre: "Arrollados primavera", descripcion: "6 unidades.", foto: null, destacado: false, variantes: unico(2990) },
  { id: "extra-gunkan", categoria: "extras", nombre: "Gunkan acevichado", descripcion: "6 unidades.", foto: null, destacado: false, variantes: unico(5990) },
  { id: "extra-empanadas", categoria: "extras", nombre: "Empanadas de queso", descripcion: "6 unidades.", foto: null, destacado: false, variantes: unico(2990) },
  { id: "extra-sashimi", categoria: "extras", nombre: "Sashimi salmón", descripcion: "6 unidades.", foto: null, destacado: false, variantes: unico(7990) },
  { id: "extra-shot", categoria: "extras", nombre: "Shot ceviche", descripcion: "100 gramos.", foto: null, destacado: false, variantes: unico(990) },
];
