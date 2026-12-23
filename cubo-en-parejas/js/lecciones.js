/* Recorridos de aprendizaje, uno por método. Cada demo apunta a un caso del catálogo o a una mezcla fija. */
(function (g) {
  'use strict';
  const M0 = "U2 D' R B' D2 U' R D' R' F'";
  const M1 = "D2 F U' R2 B L' U F2 R D' L2 B' U2 R' F";
  g.Lecciones = {
    principiante: [
      {
        id: 'b-notacion', titulo: 'Leer los giros',
        texto: ['Cada letra es una cara: R derecha, L izquierda, U arriba, D abajo, F frente y B atrás. La letra sola gira como el reloj, mirando esa cara de frente.',
          'Con apóstrofo (R′) gira al revés, y con un 2 (R2) da media vuelta. Una y minúscula gira el cubo entero. Aquí tienes siempre el amarillo arriba y el blanco abajo.'],
        demos: [{ caso: 'b-esq1', t: 'Ver R U R′ U′' }],
      },
      {
        id: 'b-margarita', titulo: 'La margarita',
        texto: ['Rodea el centro amarillo con las cuatro aristas blancas. Todavía no importa su otro color, así que puedes ir a tu aire.',
          'Si al subir un pétalo ibas a echar a otro, gira antes la capa de arriba para dejar el sitio libre.'],
        demos: [{ mezcla: M0, solo: 'margarita', t: 'Hacer la margarita' }], practica: 'margarita',
      },
      {
        id: 'b-cruz', titulo: 'La cruz blanca',
        texto: ['Mira el color lateral de un pétalo y gira arriba hasta que case con el centro de ese color. Entonces baja la arista con media vuelta de esa cara.',
          'Haz lo mismo con los cuatro. La cruz queda abajo y cada brazo coincide con su lado.'],
        demos: [{ mezcla: M0, solo: 'bajar', t: 'Bajar los cuatro pétalos' }],
      },
      {
        id: 'b-esquinas', titulo: 'Las esquinas blancas',
        texto: ['Pon una esquina con blanco encima de su hueco, delante a la derecha, y repite R U R′ U′ hasta que encaje. Ese grupo de giros se llama gatillo y lo usarás siempre.',
          'Si el blanco mira a la derecha, basta una vez. Si mira al frente, hazlo por el frente. Si mira arriba, son tres veces.'],
        demos: [{ caso: 'b-esq1', t: 'Blanco a la derecha' }, { caso: 'b-esq2', t: 'Blanco al frente' }, { caso: 'b-esq3', t: 'Blanco arriba' }], practica: 'primera',
      },
      {
        id: 'b-medio', titulo: 'La segunda capa',
        texto: ['Busca arriba una arista sin amarillo y casa su color lateral con el centro. El color de arriba te dice si va a la derecha o a la izquierda.',
          'Fíjate en la mitad del algoritmo: la esquina sube, se une a la arista y bajan juntas. Eso mismo es el F2L, que verás en Fridrich.'],
        demos: [{ caso: 'b-med1', t: 'Hacia la derecha' }, { caso: 'b-med2', t: 'Hacia la izquierda' }], practica: 'segunda',
      },
      {
        id: 'b-amarilla', titulo: 'La cruz amarilla',
        texto: ['Un solo algoritmo sirve para todo: F R U R′ U′ F′. Del punto pasas a la L, de la L a la línea y de la línea a la cruz.',
          'Lo único que cambia es cómo colocas el dibujo antes de empezar: la L detrás a la izquierda y la línea en horizontal.'],
        demos: [{ caso: 'b-ama1', t: 'Desde la línea' }, { caso: 'b-ama2', t: 'Desde la L' }, { caso: 'b-ama3', t: 'Desde el punto' }], practica: 'cruz',
      },
      {
        id: 'b-lados', titulo: 'Cada brazo con su lado',
        texto: ['La cruz amarilla ya está, pero sus lados quizá no casan con los centros. Este algoritmo, el Sune, cambia tres aristas de sitio y no toca nada de abajo.',
          'Si después de una vez no casan todos, gira arriba y repítelo.'],
        demos: [{ caso: 'b-cas1', t: 'Una vez' }, { caso: 'b-cas2', t: 'Dos veces' }], practica: 'lados',
      },
      {
        id: 'b-esqam', titulo: 'Las esquinas amarillas',
        texto: ['Primero coloca cada esquina en su sitio, aunque esté torcida. Después gíralas una a una con R′ D′ R D, repetido dos o cuatro veces.',
          'Mientras las giras, el cubo parece deshecho. Es normal: no lo muevas entero, gira solo la capa de arriba y sigue. Al terminar la última, todo vuelve.'],
        demos: [{ caso: 'b-col1', t: 'Colocarlas' }, { caso: 'b-gir1', t: 'Girarlas' }], practica: 'esquinas',
      },
    ],
    fridrich: [
      {
        id: 'salto', titulo: 'Qué cambia después del principiante',
        texto: ['Hasta ahora colocabas las cuatro esquinas blancas y después las cuatro aristas de en medio. En F2L unes cada esquina con su arista y entran juntas.',
          'El método Fridrich también se llama CFOP: cruz, F2L, OLL y PLL. F2L son las siglas en inglés de «dos primeras capas», y es la parte que más cambia tu forma de resolver.'],
        barras: [['Principiante', 8, '4 esquinas y 4 aristas: 8 viajes'], ['F2L', 4, '4 parejas: 4 viajes']],
        demos: [{ caso: 'f3', t: 'Mira entrar una pareja' }],
      },
      {
        id: 'cruz', titulo: 'La cruz se hace abajo',
        texto: ['Olvida la margarita y construye la cruz blanca directamente en la base, con cada arista casando con su centro. Al terminar no das la vuelta al cubo y ya ves todas las parejas.',
          'Cualquier cruz sale en 8 giros o menos. Tómate tu tiempo para planear los primeros antes de mover.'],
        demos: [{ mezcla: "R' F' B L B2 D'", solo: 'cruz', t: 'Una cruz paso a paso' }], practica: 'cruzf',
      },
      {
        id: 'buscar', titulo: 'Encuentra la pareja',
        texto: ['Busca arriba una esquina con blanco y mira sus otros dos colores. Su arista es la que tiene esos mismos dos colores y nada de blanco ni amarillo.',
          'Su hueco está entre los dos centros de esos colores. En el cubo lo verás enmarcado.'],
        demos: [{ caso: 'f7', t: 'Pareja separada' }, { caso: 'f3', t: 'Pareja unida' }],
      },
      {
        id: 'gatillo', titulo: 'El gatillo: abrir, mover, cerrar',
        texto: ['Todo el F2L se hace con grupos de tres giros. Abres el hueco con una cara, mueves la capa de arriba y cierras con la misma cara.',
          'Al abrir se rompe la cruz y al cerrar vuelve sola. Compruébalo en el plano de la esquina mientras avanzas.'],
        demos: [{ caso: 'f1', t: 'Por la derecha' }, { caso: 'f2', t: 'Por el frente' }, { caso: 'f3', t: 'Unida, por la derecha' }, { caso: 'f4', t: 'Unida, por el frente' }], practica: 'directos',
      },
      {
        id: 'unir', titulo: 'Si no están listas, sepáralas',
        texto: ['Cuando la esquina y la arista se estorban, guarda una fuera de la capa de arriba y mueve la otra sola. Al cerrar quedan unidas o a un gatillo de entrar.',
          'Fíjate en lo que enseñan arriba: colores distintos suelen acabar en el gatillo directo, y el mismo color, en unirlas primero.'],
        demos: [{ caso: 'f7', t: 'Guardar la esquina' }, { caso: 'f10', t: 'Unirlas' }, { caso: 'f5', t: 'Guardar la arista' }], practica: 'lado',
      },
      {
        id: 'blanco', titulo: 'El blanco mira arriba',
        texto: ['Una esquina con el blanco arriba no puede entrar bien. El primer gatillo solo sirve para tumbarla.',
          'Cuando el blanco mire a un lado, ya es un caso que conoces.'],
        demos: [{ caso: 'f17', t: 'Tumbar la esquina' }, { caso: 'f19', t: 'Traerla y tumbarla' }, { caso: 'f21', t: 'Tumbar y unir' }], practica: 'arriba',
      },
      {
        id: 'atascadas', titulo: 'Piezas atascadas',
        texto: ['Si una pieza está metida en un hueco pero mal, sácala con un gatillo. No pierdes nada: la cruz vuelve y la pareja queda arriba.',
          'Intenta que al salir ya quede cerca de su compañera.'],
        demos: [{ caso: 'f25', t: 'Sacar la esquina' }, { caso: 'f31', t: 'Sacar la arista' }, { caso: 'f41', t: 'Sacar las dos' }], practica: 'dentro',
      },
      {
        id: 'cuatro', titulo: 'Las cuatro parejas seguidas',
        texto: ['Empieza por la pareja más fácil que veas, no por un color fijo. Cada hueco que llenas deja menos sitio, así que lo difícil se simplifica solo.',
          'Ve despacio y sin pausas: mientras metes una pareja, busca con la vista la siguiente.'],
        demos: [{ mezcla: M1, solo: 'f2l', t: 'Un F2L completo' }],
      },
      {
        id: 'oll', titulo: 'OLL en dos vistazos',
        texto: ['OLL significa orientar la última capa: todo amarillo arriba. En dos vistazos son 10 algoritmos: 3 para la cruz amarilla y 7 para las esquinas.',
          'Mira la pareja de la derecha: sale, da un paseo y vuelve a su hueco. Así funcionan casi todos los algoritmos de la última capa.'],
        demos: [{ caso: 'linea', t: 'Línea' }, { caso: 'ele', t: 'L' }, { caso: 'sune', t: 'Sune' }, { caso: 'antisune', t: 'Antisune' }], practica: 'dos',
      },
      {
        id: 'pll', titulo: 'PLL en dos vistazos',
        texto: ['PLL significa permutar la última capa: cada pieza a su sitio. En dos vistazos son 6: 2 para las esquinas y 4 para las aristas.',
          'Con estos 16 algoritmos ya resuelves siempre. Lo que viene después solo ahorra giros.'],
        demos: [{ caso: 'vecinas', t: 'Esquinas vecinas' }, { caso: 'ua', t: 'Ciclo de tres aristas' }, { caso: 'h', t: 'Aristas opuestas' }], practica: 'dos',
      },
      {
        id: 'pllfull', titulo: 'Los 21 PLL',
        texto: ['Empieza por los PLL completos: son 21 y ya sabes 6. Para reconocerlos mira los lados: unos faros son dos esquinas iguales, y un bloque, dos piezas vecinas iguales.',
          'Apréndelos por familias. El Jb es la T empezando por el final, el Ja es su espejo y la F es la T con una preparación.'],
        demos: [{ caso: 'pJb', t: 'Jb' }, { caso: 'pJa', t: 'Ja, su espejo' }, { caso: 'pF', t: 'F' }, { caso: 'pRa', t: 'Ra' }], practica: 'pll',
      },
      {
        id: 'ollfull', titulo: 'Los 57 OLL',
        texto: ['Un solo vistazo para toda la cara amarilla. Son muchos, pero gran parte combina tres piezas que ya conoces: el gatillo (R U R′ U′), el martillo (R′ F R F′) y el Sune.',
          'Ve grupo a grupo. Los cuadrados, las T y las P son los más cortos; los puntos se pueden dejar para el final.'],
        demos: [{ caso: 'o33', t: 'Gatillo y martillo' }, { caso: 'o37', t: 'El mismo al revés' }, { caso: 'o48', t: 'Dos gatillos' }, { caso: 'o7', t: 'Sune ancho' }], practica: 'oll',
      },
    ],
  };
  g.Familias = {
    directos: ['A un gatillo', 'Entran con tres o cuatro giros. Todos los demás casos acaban en uno de estos.'],
    lado: ['Las dos arriba, blanco a un lado', 'Se estorban: guarda una y mueve la otra.'],
    arriba: ['Las dos arriba, blanco arriba', 'Primero hay que tumbar la esquina.'],
    esquinaDentro: ['Esquina en el hueco', 'La arista espera arriba.'],
    aristaDentro: ['Arista en el hueco', 'La esquina espera arriba.'],
    ambasDentro: ['Las dos en el hueco', 'Están en casa, pero mal puestas.'],
  };
})(globalThis);
