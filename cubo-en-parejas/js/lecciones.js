/* Recorrido de aprendizaje. Cada demo apunta a un caso, a un algoritmo o a una mezcla fija. */
(function (g) {
  'use strict';
  g.Lecciones = [
    {
      id: 'salto', titulo: 'Qué cambia después del principiante',
      texto: ['Hasta ahora colocabas las cuatro esquinas blancas y después las cuatro aristas de en medio. En F2L unes cada esquina con su arista y entran juntas.',
        'El método completo se llama CFOP: cruz, F2L, OLL y PLL. F2L son las siglas en inglés de «dos primeras capas», y es la parte que más cambia tu forma de resolver.'],
      barras: [['Principiante', 8, '4 esquinas y 4 aristas: 8 viajes'], ['F2L', 4, '4 parejas: 4 viajes']],
      demos: [{ caso: 3, t: 'Mira entrar una pareja' }],
    },
    {
      id: 'cruz', titulo: 'La cruz se hace abajo',
      texto: ['Construye la cruz blanca directamente en la base, con cada arista casando con su centro. Al terminar no das la vuelta al cubo y ya ves todas las parejas.',
        'Cualquier cruz sale en 8 giros o menos. Tómate tu tiempo para planear los primeros antes de mover.'],
      demos: [{ mezcla: "R' F' B L B2 D'", solo: 'cruz', t: 'Una cruz paso a paso' }],
    },
    {
      id: 'buscar', titulo: 'Encuentra la pareja',
      texto: ['Busca arriba una esquina con blanco y mira sus otros dos colores. Su arista es la que tiene esos mismos dos colores y nada de blanco ni amarillo.',
        'Su hueco está entre los dos centros de esos colores. En el cubo lo verás enmarcado en rosa.'],
      demos: [{ caso: 7, t: 'Pareja separada' }, { caso: 3, t: 'Pareja unida' }],
    },
    {
      id: 'gatillo', titulo: 'El gatillo: abrir, mover, cerrar',
      texto: ['Todo el F2L se hace con grupos de tres giros. Abres el hueco con una cara, mueves la capa de arriba y cierras con la misma cara.',
        'Al abrir se rompe la cruz y al cerrar vuelve sola. Compruébalo en el plano de la esquina mientras avanzas.'],
      demos: [{ caso: 1, t: 'Por la derecha' }, { caso: 2, t: 'Por el frente' }, { caso: 3, t: 'Unida, por la derecha' }, { caso: 4, t: 'Unida, por el frente' }],
      practica: 'directos',
    },
    {
      id: 'unir', titulo: 'Si no están listas, sepáralas',
      texto: ['Cuando la esquina y la arista se estorban, guarda una fuera de la capa de arriba y mueve la otra sola. Al cerrar quedan unidas o a un gatillo de entrar.',
        'Fíjate en lo que enseñan arriba: colores distintos suelen acabar en el gatillo directo, y el mismo color, en unirlas primero.'],
      demos: [{ caso: 7, t: 'Guardar la esquina' }, { caso: 10, t: 'Unirlas' }, { caso: 5, t: 'Guardar la arista' }],
      practica: 'lado',
    },
    {
      id: 'blanco', titulo: 'El blanco mira arriba',
      texto: ['Una esquina con el blanco arriba no puede entrar bien. El primer gatillo solo sirve para tumbarla.',
        'Cuando el blanco mire a un lado, ya es un caso que conoces.'],
      demos: [{ caso: 17, t: 'Tumbar la esquina' }, { caso: 19, t: 'Traerla y tumbarla' }, { caso: 21, t: 'Tumbar y unir' }],
      practica: 'arriba',
    },
    {
      id: 'atascadas', titulo: 'Piezas atascadas',
      texto: ['Si una pieza está metida en un hueco pero mal, sácala con un gatillo. No pierdes nada: la cruz vuelve y la pareja queda arriba.',
        'Intenta que al salir ya quede cerca de su compañera.'],
      demos: [{ caso: 25, t: 'Sacar la esquina' }, { caso: 31, t: 'Sacar la arista' }, { caso: 41, t: 'Sacar las dos' }],
      practica: 'dentro',
    },
    {
      id: 'cuatro', titulo: 'Las cuatro parejas seguidas',
      texto: ['Empieza por la pareja más fácil que veas, no por un color fijo. Cada hueco que llenas deja menos sitio, así que lo difícil se simplifica solo.',
        'Ve despacio y sin pausas: mientras metes una pareja, busca con la vista la siguiente.'],
      demos: [{ mezcla: "D2 F U' R2 B L' U F2 R D' L2 B' U2 R' F", solo: 'f2l', t: 'Un F2L completo' }],
    },
    {
      id: 'oll', titulo: 'Última capa: todo amarillo arriba',
      texto: ['OLL significa orientar la última capa. En dos vistazos son 10 algoritmos: 3 para la cruz amarilla y 7 para las esquinas.',
        'Empieza por la línea y el Sune. Con repetirlos ya puedes terminar cualquier cubo.'],
      demos: [{ ll: 'linea', t: 'Línea' }, { ll: 'ele', t: 'L' }, { ll: 'sune', t: 'Sune' }, { ll: 'antisune', t: 'Antisune' }],
    },
    {
      id: 'pll', titulo: 'Última capa: cada pieza en su sitio',
      texto: ['PLL significa permutar la última capa. En dos vistazos son 6: 2 para las esquinas y 4 para las aristas.',
        'Más adelante podrás aprender los 57 de OLL y los 21 de PLL completos. Con estos 16 ya resuelves siempre.'],
      demos: [{ ll: 'vecinas', t: 'Esquinas vecinas' }, { ll: 'ua', t: 'Ciclo de tres aristas' }, { ll: 'h', t: 'Aristas opuestas' }],
    },
  ];
  g.Familias = {
    directos: ['A un gatillo', 'Entran con tres o cuatro giros. Todos los demás casos acaban en uno de estos.'],
    lado: ['Las dos arriba, blanco a un lado', 'Se estorban: guarda una y mueve la otra.'],
    arriba: ['Las dos arriba, blanco arriba', 'Primero hay que tumbar la esquina.'],
    esquinaDentro: ['Esquina en el hueco', 'La arista espera arriba.'],
    aristaDentro: ['Arista en el hueco', 'La esquina espera arriba.'],
    ambasDentro: ['Las dos en el hueco', 'Están en casa, pero mal puestas.'],
  };
})(globalThis);
