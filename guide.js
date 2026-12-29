// Textos de la guía. "sve:1" marca lo que solo existe con Stardew Valley Expanded.
const FESTIVALS = [
  { 13: 'Festival del Huevo', 15: 'Festival del Desierto', 16: 'Festival del Desierto', 17: 'Festival del Desierto', 24: 'Baile de las Flores' },
  { 11: 'Luau', 20: 'Derbi de la Trucha', 21: 'Derbi de la Trucha', 28: 'Baile de las Medusas' },
  { 16: 'Feria de Stardew Valley', 27: 'Víspera de los Espíritus' },
  { 8: 'Festival del Hielo', 12: 'Festival del Calamar', 13: 'Festival del Calamar', 15: 'Mercado Nocturno', 16: 'Mercado Nocturno', 17: 'Mercado Nocturno', 25: 'Estrella Invernal' },
];

const PLANS = [
  { lead: 'El dinero de primavera se decide el día 13: cuantas más fresas compres en el Festival del Huevo, más fuerte entras en verano.', steps: [
    ['Día 1', 'Planta las 15 chirivías del regalo. Vende lo que recojas y compra más semillas con ese dinero.'],
    ['Días 2 a 4', 'Desde el día 2 Willy te da la caña. Pesca siempre que te sobre energía: al principio rinde más que cualquier cultivo.'],
    ['Día 5', 'Cosecha chirivías (cinco sirven para el Centro Cívico) y reinvierte en patatas o col rizada. Abren las minas.'],
    ['Días 5 a 12', 'Baja a la mina para conseguir cobre y carbón: necesitas aspersores y mejorar la regadera. Planta para que todo esté cosechado el 12.'],
    ['Día 13', 'Festival del Huevo. Gasta casi todo en fresas a 100 g y plántalas esa misma noche: dan dos cosechas, el 21 y el 25.'],
    ['Días 15 a 18', 'Temporada de bayas de salmón: recoge todas las que puedas, son energía gratis para la mina.'],
    ['Día 22', 'Último día para sembrar patata o col rizada. Guarda dinero para las semillas de verano.'],
    ['Con Expanded', 'El pepino (150 g en Pierre) es lo más rentable de su tienda en primavera: tarda 12 días y luego da 2 o 3 unidades cada 2 días. Planta los que puedas los primeros días; a partir del 13, mejor fresas.', 1],
    ['Año 2 o más', 'Guarda fresas en la máquina de semillas en el año 1 y plántalas el día 1: son cinco cosechas en lugar de dos.'],
  ] },
  { lead: 'Verano es la estación con mejores cultivos de tienda. Entra con dinero y siembra el día 1, porque los buenos tardan 12 o 13 días.', steps: [
    ['Día 1', 'Arándanos en cuanto puedas: maduran el 14 y repiten cada 4 días. Melón en las casillas que quieras para calidad y cultivos gigantes.'],
    ['Días 1 a 3', 'Planta algo de lúpulo solo si ya tienes barriles: fresco vale 25 g, en cerveza pálida 300 g.'],
    ['Día 11', 'Luau. Lleva un ingrediente de calidad oro para subir amistad con todo el pueblo.'],
    ['Días 12 a 14', 'La playa se llena de recolectables. Buen momento para vender conchas y corales.'],
    ['Día 15', 'Última siembra de carambola y de arándano. En verano puedes hacer dos tandas de carambola si siembras el 1 y el 14.'],
    ['Día 16', 'Última siembra de melón, justo a tiempo para cosechar el 28.'],
    ['Autobús', 'Repáralo cuanto antes (42.500 g en el Centro Cívico). La carambola de Sandy es el mejor cultivo de verano que se compra sin límite.'],
    ['Con Expanded', 'La calabaza moscada cuesta 60 g, tarda 12 días y se vende a 200 g. Es una alternativa barata al melón.', 1],
    ['Con Expanded, avanzado', 'La fruta monstruosa necesita 25 días: hay que sembrarla el 1, 2 o 3. En vino vale más de 4.500 g por unidad.', 1],
  ] },
  { lead: 'Otoño es la última cosecha grande al aire libre. Lo que ganes aquí paga el invierno, los barriles y los edificios.', steps: [
    ['Día 1', 'Arándano rojo por todas partes: madura el 8 y repite cada 5 días, con cinco cosechas. Es caro (240 g), así que llega con ahorros.'],
    ['Día 1', 'Calabaza en cuadros de 3 × 3 si buscas cultivos gigantes. Dos tandas: día 1 y día 14.'],
    ['Días 8 a 11', 'Temporada de moras: energía gratis otra vez.'],
    ['Día 15', 'Última siembra de calabaza. Compra también varias para la Víspera de los Espíritus y las misiones.'],
    ['Día 16', 'Feria: prepara nueve artículos de calidad y categorías distintas para el puesto.'],
    ['Día 18', 'Última siembra de ñame. Aún da tiempo a la alcachofa hasta el 20 y al amaranto hasta el 21.'],
    ['Con Expanded', 'El boniato cuesta 90 g, tarda 12 días y se vende a 280 g. Permite dos tandas: día 1 y día 13.', 1],
    ['Con Expanded, avanzado', 'La seta monstruosa vale 850 g y tarda 13 días: siembra el 1 y el 14.', 1],
    ['Días 25 a 28', 'Cosecha todo antes de dormir el 28. Guarda fruta para tener los barriles llenos todo el invierno.'],
  ] },
  { lead: 'Sin apenas cultivos fuera, el invierno se gana con barriles, minas y animales. Es el momento de construir.', steps: [
    ['Día 1', 'Llena todos los barriles con lo que guardaste en otoño. Lleva las herramientas a mejorar: no tienes nada que regar.'],
    ['Días 1 a 28', 'Caverna de la Calavera con bombas y escaleras: el iridio se convierte en aspersores para todo el año que viene.'],
    ['Todo el mes', 'Planta semillas de invierno: se fabrican con lo que desentierras y dejan un beneficio pequeño pero constante.'],
    ['Día 8', 'Festival del Hielo: concurso de pesca.'],
    ['Días 15 a 17', 'Mercado Nocturno. El submarino permite pescar peces caros que no salen en otro sitio.'],
    ['Edificios', 'Encarga el granero de lujo, el gallinero de lujo y la bodega. En invierno no estorban las obras.'],
    ['Con Expanded', 'La raíz del vacío es un cultivo de invierno de verdad: 8 días, 235 g fresca y 528 g en zumo. Hasta tres cosechas.', 1],
    ['Día 28', 'Ten preparados los aspersores, el abono y el dinero para la primavera.'],
  ] },
  { lead: 'El invernadero y la Isla Jengibre no dependen de la estación. Aquí se gana el dinero de verdad a partir del segundo año.', steps: [
    ['Conseguirlo', 'Invernadero: lotes de la despensa del Centro Cívico, o 35.000 g por la vía Joja. Tiene 120 casillas cultivables.'],
    ['Qué plantar', 'Fruta ancestral en todas las casillas: siembras una vez y cosechas cada 7 días, justo lo que tarda un barril en hacer vino.'],
    ['Multiplicar', 'Mete las primeras frutas ancestrales en la máquina de semillas hasta llenar el invernadero.'],
    ['Alrededor', 'Los árboles frutales caben en los bordes y dan fruta todo el año.'],
    ['Isla Jengibre', 'Mismo plan a mayor escala. La casa de la isla se consigue con nueces doradas.'],
    ['Con Expanded', 'Cobertizo del Abuelo: entrega 150 de madera noble, 600 de piedra, 50 lingotes de hierro y 20 baterías, y tendrás un segundo invernadero.', 1],
    ['Con Expanded, vía Joja', 'La baya Joja cuesta 6.500 g por planta y repite cada 4 días. En un invernadero se amortiza y supera a la fruta ancestral.', 1],
  ] },
];

const YEARS = [
  ['Año 1: arrancar', 'Del dinero inicial a los primeros barriles', [
    ['y1a', 'Regar poco y pescar mucho las dos primeras semanas'],
    ['y1b', 'Comprar todas las fresas posibles el 13 de primavera'],
    ['y1c', 'Mejorar la regadera y el pico a cobre, luego a acero'],
    ['y1d', 'Tener aspersores de calidad para el campo de verano'],
    ['y1e', 'Agricultura nivel 5: elegir Agricultor (Tiller), +10 % a los cultivos'],
    ['y1f', 'Agricultura nivel 8: fabricar barriles sin parar; sangra robles para la resina'],
    ['y1g', 'Agricultura nivel 10: elegir Artesano, +40 % a los productos artesanales'],
    ['y1h', 'Terminar la despensa para tener el invernadero en invierno'],
  ]],
  ['Año 2: escalar', 'De vender fruta a vender vino', [
    ['y2a', 'Llenar el invernadero de fruta ancestral o carambola'],
    ['y2b', 'Pasar a aspersores de iridio y campos de 200 casillas o más'],
    ['y2c', 'Construir cobertizos grandes: 137 barriles por cobertizo dejando un pasillo'],
    ['y2d', 'Cerdos en un granero de lujo: las trufas se buscan fuera y no salen en invierno'],
    ['y2e', 'Comprar la bodega de la casa (100.000 g) y envejecer el mejor vino'],
    ['y2f', 'Desbloquear Isla Jengibre'],
    ['y2g', 'Reparar el Cobertizo del Abuelo: segundo invernadero', 1],
    ['y2h', 'Enviar 500 vinos para que Robin pueda construir la Bodega de Expanded', 1],
  ]],
  ['Año 3 o más: maximizar', 'Todo automatizado', [
    ['y3a', 'Un barril por cada fruta que cosechas a la semana'],
    ['y3b', 'Isla Jengibre completa de fruta ancestral o carambola'],
    ['y3c', 'Junimos cosechando y máquinas cerca de la caja de envíos'],
    ['y3d', 'Barricas llenas: 56 días hasta vino de iridio, que vale el doble'],
    ['y3e', 'Bodega de Expanded: 500.000 g, 30 barriles, 25 lingotes de iridio y 200 de madera noble; el vino envejece un 15 % más rápido', 1],
    ['y3f', 'Granero y gallinero prémium: 16 animales y todo automático', 1],
    ['y3g', 'Comprar el Viñedo Aurora por 5.000.000 g', 1],
  ]],
];

// Precio en Pierre, valor de la fruta, estación (4 = todas)
const TREES = [
  ['Albaricoquero', 2000, 50, 0], ['Cerezo', 3400, 80, 0], ['Melocotonero', 6000, 140, 1], ['Naranjo', 4000, 100, 1],
  ['Manzano', 4000, 100, 2], ['Granado', 6000, 140, 2],
  ['Peral', 3200, 90, 0, 1], ['Nectarino', 6000, 150, 1, 1], ['Caqui', 8000, 200, 2, 1], ['Árbol del dinero', 0, 1000, 4, 1],
];

// nombre, producto, valor vendido, días entre productos, nota
const ANIMALS = [
  ['Gallina', 'Mayonesa', 190, 1, 'Huevo normal. El huevo grande da mayonesa de calidad oro.'],
  ['Pato', 'Mayonesa de pato', 375, 2, ''],
  ['Vaca', 'Queso', 230, 1, 'La leche grande da queso de calidad oro.'],
  ['Cabra', 'Queso de cabra', 400, 2, ''],
  ['Oveja', 'Tela', 470, 3, 'Con la profesión Pastor produce antes.'],
  ['Cerdo', 'Aceite de trufa', 1065, 1, 'Calculado con una trufa al día. No busca con lluvia ni en invierno.'],
  ['Oca', 'Mayonesa de oca', 700, 2, 'Cuesta 6.000 g. Necesita gallinero prémium. 1 % de huevo dorado (6.000 g).', 1],
  ['Camello', 'Hilo', 900, 2, 'Cuesta 12.000 g. Necesita granero prémium y la hiladora.', 1],
];

const UNLOCKS = [
  ['Cobertizo del Abuelo', 'Segundo invernadero', 'Encargo de Robin: 150 de madera noble, 600 de piedra, 50 lingotes de hierro y 20 baterías.'],
  ['Semillas de fibra y de salal', 'Cultivos gratis', 'Se desentierran en el Bosque Secreto todos los días y en cualquier estación. Pasa con la azada.'],
  ['Semillas de monstruo', 'Los cultivos más caros', 'En las Tierras Altas: los limos sueltan la de limo, los gólems la de tallo y los duendes del polvo la de hongo. Las sombras de su caverna sueltan la del vacío.'],
  ['Zanahoria dorada', '1.000 g en 6 días', 'El mercader del desierto cambia 3 lingotes de oro por semilla, con un máximo de 2. También sale en puntos de excavación.'],
  ['Emporio Joja', 'Baya y verdura Joja', 'Solo por la vía Joja: se abre con la amistad de Morris (evento de 10 corazones). Zoey vende las semillas.'],
  ['Árbol del dinero', '1.000 g al día todo el año', 'Santuario oscuro tras la casa del Secuaz, una vez reparada: ofrece 20 de sustancia sobrenatural. Tarda 28 días en crecer.'],
  ['Edificios prémium', '16 animales automáticos', 'Gallinero 200.000 g y granero 250.000 g, más cera de abeto, madera noble y piedra. Traen acariciador y recolector.'],
  ['Bodega', 'Vino un 15 % más rápido', 'Envía 500 vinos. Después, 500.000 g, 30 barriles, 25 lingotes de iridio y 200 de madera noble.'],
  ['Viñedo Aurora', 'Un objetivo final', 'Cuesta 5.000.000 g. Es más un capricho que una inversión.'],
];
