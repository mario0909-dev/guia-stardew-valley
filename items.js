// Objetos de los lotes: [nombre, estaciones en que se consigue ('' = todo el año; 0 primavera … 3 invierno), cómo, icono si no es su propio número]
const ITEMS = {
  '-1': ['Oro', '', 'Págalo en la cámara'],
  // cultivos
  24: ['Chirivía', '0', 'Cultivo, 4 días', 472], 188: ['Judía verde', '0', 'Cultivo, 10 días. Siembra antes del 18', 473], 190: ['Coliflor', '0', 'Cultivo, 12 días. Siembra antes del 16', 474], 192: ['Patata', '0', 'Cultivo, 6 días', 475],
  256: ['Tomate', '1', 'Cultivo, 11 días', 480], 260: ['Pimiento picante', '1', 'Cultivo, 5 días', 482], 258: ['Arándano', '1', 'Cultivo, 13 días. Siembra antes del 15', 481], 254: ['Melón', '1', 'Cultivo, 12 días. Siembra antes del 16', 479],
  270: ['Maíz', '12', 'Cultivo, 14 días. Plántalo en verano', 487], 272: ['Berenjena', '2', 'Cultivo, 5 días', 488], 276: ['Calabaza', '2', 'Cultivo, 13 días. Siembra antes del 15', 490], 280: ['Ñame', '2', 'Cultivo, 10 días. Siembra antes del 18', 492],
  262: ['Trigo', '12', 'Cultivo, 4 días', 483], 266: ['Lombarda', '1', 'Pierre desde el año 2; en el año 1, carro ambulante', 485], 376: ['Amapola', '1', 'Cultivo, 7 días', 453], 421: ['Girasol', '12', 'Cultivo, 8 días', 431], 454: ['Fruta ancestral', '012', 'Cultivo, 28 días, o todo el año en invernadero', 499],
  Cucumber: ['Pepino', '0', 'Cultivo, 12 días. Siembra antes del 16', 'Cucumber_Seed'], Butternut_Squash: ['Calabaza moscada', '1', 'Cultivo, 12 días. Siembra antes del 16', 'Butternut_Squash_Seed'], Sweet_Potato: ['Boniato', '2', 'Cultivo, 12 días. Siembra antes del 16', 'Sweet_Potato_Seed'],
  // granja
  186: ['Leche grande', '', 'Vaca con mucha amistad'], 182: ['Huevo grande moreno', '', 'Gallina marrón con amistad'], 174: ['Huevo grande', '', 'Gallina blanca con amistad'], 438: ['Leche de cabra grande', '', 'Cabra con mucha amistad'], 440: ['Lana', '', 'Oveja o conejo'], 442: ['Huevo de pato', '', 'Pato, gallinero grande'],
  444: ['Pluma de pato', '', 'Pato con mucha amistad'], 446: ['Pata de conejo', '', 'Conejo con amistad. A veces, en el carro ambulante'], 430: ['Trufa', '012', 'Cerdos al aire libre, sin lluvia'], 178: ['Heno', '', 'Silo o tienda de Marnie, 50 g'],
  432: ['Aceite de trufa', '', 'Trufa en la aceitera'], 428: ['Tela', '', 'Lana en el telar'], 426: ['Queso de cabra', '', 'Leche de cabra en la quesera'], 424: ['Queso', '', 'Leche en la quesera'], 340: ['Miel', '012', 'Colmena, cada 4 días'], 344: ['Mermelada', '', 'Cualquier fruta en la conservera'],
  348: ['Vino', '', 'Cualquier fruta en el barril, 7 días'], 445: ['Caviar', '', 'Hueva de esturión en la conservera (estanque de peces)'], 807: ['Mayonesa de dinosaurio', '', 'Huevo de dinosaurio en la máquina de mayonesa'], Butter: ['Mantequilla', '', 'Leche en la mantequera'],
  // fruta de árbol
  613: ['Manzana', '2', 'Manzano, o cueva con murciélagos'], 634: ['Albaricoque', '0', 'Albaricoquero, o cueva con murciélagos'], 635: ['Naranja', '1', 'Naranjo, o cueva con murciélagos'], 636: ['Melocotón', '1', 'Melocotonero, o cueva con murciélagos'], 637: ['Granada', '2', 'Granado, o cueva con murciélagos'], 638: ['Cereza', '0', 'Cerezo, o cueva con murciélagos'],
  Nectarine: ['Nectarina', '1', 'Nectarino de Pierre'], Pear: ['Pera', '0', 'Peral de Pierre'], Persimmon: ['Caqui', '2', 'Árbol de Pierre. Plántalo en verano'],
  // recolección
  16: ['Rábano picante silvestre', '0', 'Por el suelo en todo el valle'], 18: ['Narciso', '0', 'Por el suelo en todo el valle'], 20: ['Puerro', '0', 'Por el suelo, sobre todo en la montaña'], 22: ['Diente de león', '0', 'Por el suelo en todo el valle'],
  396: ['Baya picante', '1', 'Por el suelo en todo el valle'], 398: ['Uva', '12', 'Silvestre en verano, cultivo en otoño', 301], 402: ['Guisante de olor', '1', 'Por el suelo, sobre todo en el pueblo'], 259: ['Helecho', '1', 'Bosque Secreto'],
  404: ['Seta común', '2', 'Por el suelo, o cueva con setas'], 406: ['Ciruela silvestre', '2', 'Por el suelo en todo el valle'], 408: ['Avellana', '2', 'Por el suelo; también sacudiendo arces'], 410: ['Mora', '2', 'Arbustos, del 8 al 11 de otoño'],
  412: ['Raíz invernal', '3', 'Cavando en la tierra o en la mina'], 414: ['Fruta de cristal', '3', 'Por el suelo; también de los duendes del polvo'], 416: ['Ñame nival', '3', 'Cavando en la tierra'], 418: ['Azafrán', '3', 'Por el suelo en todo el valle'],
  88: ['Coco', '', 'Desierto o Isla Jengibre'], 90: ['Fruta de cactus', '', 'Desierto'], 78: ['Zanahoria de cueva', '', 'Mina: cavando o en cajas'], 420: ['Seta roja', '12', 'Bosque Secreto, mina o cueva con setas'], 422: ['Seta morada', '', 'Mina profunda o cueva con setas'], 257: ['Colmenilla', '0', 'Bosque Secreto, o cueva con setas'],
  724: ['Sirope de arce', '', 'Sangrador en un arce, 9 días'], 725: ['Resina de roble', '', 'Sangrador en un roble, 7 días'], 726: ['Alquitrán de pino', '', 'Sangrador en un pino, 5 días'],
  392: ['Concha de nautilo', '3', 'Playa'], 397: ['Erizo de mar', '', 'Playa este, tras reparar el puente con 300 de madera'], 297: ['Semilla de césped', '', 'Pierre, 100 g'],
  Red_Baneberry: ['Baya venenosa roja', '1', 'Bosque Secreto'], Mushroom_Colony: ['Colonia de setas', '2', 'Bosque Secreto y bosque oeste'], Bearberrys: ['Gayuba', '3', 'Bosque Secreto'], Poison_Mushroom: ['Seta venenosa', '12', 'Bosque Secreto'], Lucky_Four_Leaf_Clover: ['Trébol de la suerte', '01', 'Bosque Secreto y bosque oeste'],
  Fir_Wax: ['Cera de abeto', '', 'Sangrador en un abeto, 11 días'], Birch_Water: ['Agua de abedul', '', 'Sangrador en un abedul, 3 días'],
  // peces
  145: ['Pez luna', '01', 'Río, con sol, de 6:00 a 19:00'], 143: ['Siluro', '02', 'Río, con lluvia'], 706: ['Sábalo', '012', 'Río, con lluvia, desde las 9:00'], 699: ['Trucha tigre', '23', 'Río, de 6:00 a 19:00'],
  136: ['Lubina', '', 'Lago de la montaña, de 6:00 a 19:00'], 142: ['Carpa', '', 'Lago de la montaña'], 700: ['Pez cabeza de toro', '', 'Lago de la montaña'], 698: ['Esturión', '13', 'Lago de la montaña, de 6:00 a 19:00'],
  131: ['Sardina', '023', 'Mar, de 6:00 a 19:00'], 130: ['Atún', '13', 'Mar, de 6:00 a 19:00'], 150: ['Pargo rojo', '123', 'Mar, con lluvia, de 6:00 a 19:00'], 701: ['Tilapia', '12', 'Mar, de 6:00 a 14:00'],
  140: ['Lucioperca', '23', 'Río o lago, con lluvia, desde las 12:00'], 132: ['Besugo', '', 'Río, desde las 18:00'], 148: ['Anguila', '02', 'Mar, con lluvia, desde las 16:00'],
  128: ['Pez globo', '1', 'Mar, con sol, de 12:00 a 16:00'], 156: ['Pez fantasma', '', 'Mina, plantas 20 y 60'], 164: ['Pez de arena', '', 'Desierto, de 6:00 a 20:00'], 734: ['Pez del bosque', '', 'Bosque Secreto'], 702: ['Cacho', '', 'Río o lago de la montaña'], 795: ['Salmón del vacío', '', 'Pantano de la Bruja'],
  Minnow: ['Pececillo', '012', 'Aguas de tu granja, con sol, de 6:00 a 18:00'], Goldfish: ['Pez dorado', '0', 'Río del pueblo, con sol, de 10:00 a 17:00'], Tadpole: ['Renacuajo', '0', 'Lago de la montaña'], Starfish: ['Estrella de mar', '013', 'Playa, de 6:00 a 22:00. Pesca nivel 5'], Frog: ['Rana', '01', 'Lago de la montaña, con lluvia, desde las 18:00. Pesca nivel 5'],
  King_Salmon: ['Salmón real', '01', 'Bosque oeste, de 6:00 a 20:00. Pesca nivel 8'], Butterfish: ['Pez mantequilla', '01', 'Puente de Shearwater (en verano, también bosque oeste), con sol'], Shark: ['Tiburón', '', 'Isla Jengibre y Arrecife de la Fábula'], Shiny_Lunaloo: ['Lunaloo brillante', '', 'Isla Jengibre, desde las 17:00. Pesca nivel 8'],
  715: ['Langosta', '', 'Nasa en el mar'], 716: ['Cangrejo de río', '', 'Nasa en agua dulce'], 717: ['Cangrejo', '', 'Nasa en el mar, o cangrejos de la mina'], 718: ['Berberecho', '', 'Playa o nasa en el mar'], 719: ['Mejillón', '', 'Playa o nasa en el mar'], 720: ['Camarón', '', 'Nasa en el mar'], 721: ['Caracol', '', 'Nasa en agua dulce'], 722: ['Bígaro', '', 'Nasa en agua dulce'], 723: ['Ostra', '', 'Playa o nasa en el mar'], 372: ['Almeja', '', 'Playa'],
  // minerales y materiales
  334: ['Lingote de cobre', '', '5 minerales de cobre y carbón en el horno'], 335: ['Lingote de hierro', '', '5 minerales de hierro y carbón en el horno'], 336: ['Lingote de oro', '', '5 minerales de oro y carbón en el horno'], 80: ['Cuarzo', '', 'Mina, en cualquier planta'], 86: ['Cristal de tierra', '', 'Mina, plantas 1 a 39'], 84: ['Lágrima congelada', '', 'Mina, plantas 40 a 79'], 82: ['Cuarzo de fuego', '', 'Mina, plantas 80 en adelante'],
  62: ['Aguamarina', '', 'Mina, planta 40 en adelante'], 74: ['Fragmento prismático', '', 'Caverna de la Calavera, muy raro'], 536: ['Geoda congelada', '', 'Mina, plantas 40 a 79'], 766: ['Limo', '', 'Limos'], 767: ['Ala de murciélago', '', 'Murciélagos de la mina'], 768: ['Esencia solar', '', 'Fantasmas y calamares de la mina; Krobus la vende'], 769: ['Esencia del vacío', '', 'Sombras de la mina; Krobus la vende'],
  388: ['Madera', '', 'Talando árboles'], 390: ['Piedra', '', 'Rocas de la mina y la granja'], 709: ['Madera noble', '', 'Tocones grandes del Bosque Secreto, hacha de cobre'], 330: ['Arcilla', '', 'Cavando con la azada'], Amber: ['Ámbar', '', 'Excavando en el bosque, la montaña o el camino de detrás de la granja'],
  // cocina
  228: ['Rollo maki', '', 'Cocinar, o cuando lo venda el Salón de la Estrella'], 194: ['Huevo frito', '', 'Cocinar un huevo'], Candy: ['Caramelo', '', 'Receta de Gus, 10.000 g: sirope y agua de abedul, y azúcar'],
  Mixed_Berry_Pie: ['Tarta de bayas', '', 'Receta de Gus, 5.000 g'], Big_Bark_Burger: ['Hamburguesa Big Bark', '', 'Receta de Gus, 3.000 g'], Glazed_Butterfish: ['Pez mantequilla glaseado', '', 'Receta de Gus, 6.000 g'],
};

const BNAMES = {
  0: 'Cultivos de primavera', 1: 'Cultivos de verano', 2: 'Cultivos de otoño', 3: 'Cultivos de calidad', 4: 'Animales', 5: 'Artesano', 13: 'Recolección de primavera', 14: 'Recolección de verano', 15: 'Recolección de otoño', 16: 'Recolección de invierno', 17: 'Construcción', 19: 'Recolección exótica',
  6: 'Peces de río', 7: 'Peces de lago', 8: 'Peces de mar', 9: 'Pesca nocturna', 10: 'Peces especiales', 11: 'Nasas', 20: 'Herrero', 21: 'Geólogo', 22: 'Aventurero', 23: 'Primer pago', 24: 'Segundo pago', 25: 'Tercer pago', 26: 'Cuarto pago', 31: 'Chef', 32: 'Investigación', 33: 'Encantador', 34: 'Tintes', 35: 'Forraje', 36: 'El lote perdido',
};
const ROOMS = [
  ['Crafts Room', 'Sala de manualidades', 'Arregla el puente de la cantera', 'spring'],
  ['Pantry', 'Despensa', 'Repara tu invernadero', '472'],
  ['Fish Tank', 'Acuario', 'Quita la roca brillante de la mina y da la batea', 'fishui'],
  ['Boiler Room', 'Sala de calderas', 'Pone en marcha las vagonetas', 'flame'],
  ['Bulletin Board', 'Tablón de anuncios', 'Sube la amistad con todo el pueblo', 'scroll'],
  ['Vault', 'Cámara', 'Repara el autobús del desierto', '-1'],
  ['Abandoned Joja Mart', 'Joja abandonado', 'Abre el cine. Aparece después de terminar el Centro Cívico', '74'],
];
const REWARDS = {
  465: 'acelerador', 621: 'aspersor de calidad', '10:BO': 'colmena', '15:BO': 'conservera', '16:BO': 'quesera', 'Butter_Churner:BO': 'mantequera', '12:BO': 'barril', 495: 'semillas de primavera', 496: 'semillas de verano', 497: 'semillas de otoño', 498: 'semillas de invierno', '114:BO': 'carbonera', 235: 'bondad otoñal',
  DeluxeBait: 'cebo de lujo', 687: 'anzuelo adornado', 690: 'tótem de la playa', 516: 'anillo de brillo pequeño', 517: 'anillo de brillo', 242: 'plato marinero', 710: 'nasa', '13:BO': 'horno', 749: 'omnigeoda', 518: 'anillo imán pequeño', 220: 'tarta de chocolate', 369: 'abono de calidad', '9:BO': 'pararrayos', '21:BO': 'cristalario',
  221: 'tarta rosa', '20:BO': 'máquina de reciclaje', 336: 'lingote de oro', '25:BO': 'máquina de semillas', '104:BO': 'calefactor',
};
const BCOLORS = ['#4f9f45', '#8a55c4', '#d9762b', '#c79a1e', '#cc4238', '#3f78cc', '#2f9a94'];
