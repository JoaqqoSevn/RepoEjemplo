/* Última capa en dos vistazos: 3 + 7 casos de OLL y 2 + 4 de PLL.
   Cada algoritmo va partido en trozos con sentido y una frase por giro. */
(function (g) {
  'use strict';

  const caso = (c) => ({ ...c, alg: c.trozos.map((t) => t.alg).join(' ') });
  const t = (alg, nombre, ...frases) => ({ alg, nombre, frases });

  const OLL_ARISTAS = [
    caso({
      id: 'linea', nombre: 'Línea', colocar: 'Gira arriba hasta que la línea amarilla quede horizontal.',
      ver: 'Tres amarillos en fila, contando el centro.',
      idea: 'Abres el frente, haces el gatillo de siempre y cierras. Al pasar por el lado, la arista se da la vuelta.',
      trozos: [
        t('F', 'Abrir', 'Gira el frente: la arista de delante pasa al lado derecho.'),
        t("R U R' U'", 'Gatillo', 'Súbela por la derecha: ya enseña el amarillo.', 'Apártala para que no vuelva a bajar.',
          'Baja la derecha y recupera la otra arista.', 'Vuelve atrás: ya hay tres aristas amarillas listas.'),
        t("F'", 'Cerrar', 'Cierra el frente: sale la cruz amarilla.'),
      ],
    }),
    caso({
      id: 'ele', nombre: 'Forma de L', colocar: 'Gira arriba hasta que la L quede detrás a la izquierda.',
      ver: 'Dos aristas amarillas vecinas forman una esquina.',
      idea: 'Es el mismo abrir y cerrar, pero el gatillo empieza por arriba.',
      trozos: [
        t('F', 'Abrir', 'Gira el frente: la arista de delante pasa al lado derecho.'),
        t("U R U' R'", 'Gatillo al revés', 'Mueve arriba para hacerle sitio.', 'Súbela por la derecha: ya enseña el amarillo.',
          'Llévala atrás, fuera de peligro.', 'Baja la derecha: ya hay tres aristas amarillas.'),
        t("F'", 'Cerrar', 'Cierra el frente: sale la cruz amarilla.'),
      ],
    }),
    caso({
      id: 'punto', nombre: 'Punto', colocar: 'Con el punto da igual cómo lo coloques.',
      ver: 'Ninguna arista amarilla arriba, solo el centro.',
      idea: 'Haces la línea para conseguir una L, y luego resuelves la L. No hay nada nuevo que memorizar.',
      trozos: [
        t("F R U R' U' F'", 'La de la línea', 'Gira el frente: la arista de delante pasa al lado derecho.', 'Súbela por la derecha: ya enseña el amarillo.',
          'Apártala para que no vuelva a bajar.', 'Baja la derecha.', 'Vuelve atrás con la capa de arriba.', 'Cierra el frente: del punto ha salido una L.'),
        t('U2', 'Colocar', 'Lleva la L detrás a la izquierda.'),
        t("F U R U' R' F'", 'La de la L', 'Abre el frente otra vez.', 'Mueve arriba para hacer sitio.', 'Sube la arista por la derecha.',
          'Llévala atrás, fuera de peligro.', 'Baja la derecha: ya hay tres aristas amarillas.', 'Cierra el frente: sale la cruz amarilla.'),
      ],
    }),
  ];

  const OLL_ESQUINAS = [
    caso({
      id: 'sune', nombre: 'Sune', colocar: 'Pon la esquina amarilla delante a la izquierda.',
      ver: 'Una sola esquina amarilla arriba, y la de delante a la derecha enseña amarillo al frente.',
      idea: 'Sacas la pareja de la derecha, le das la vuelta entera a la capa y la guardas. El paseo gira tres esquinas.',
      trozos: [
        t("R U R'", 'Sacar la pareja', 'Sube la pareja de la derecha.', 'Apártala hacia la izquierda.', 'Baja la derecha sin ella.'),
        t("U R U2 R'", 'Guardarla', 'La pareja sigue su paseo hacia atrás.', 'Abre su hueco otra vez.', 'La pareja llega por detrás y queda encima.',
          'Bájala: F2L intacto y tres esquinas giradas.'),
      ],
    }),
    caso({
      id: 'antisune', nombre: 'Antisune', colocar: 'Pon la esquina amarilla detrás a la derecha.',
      ver: 'Una sola esquina amarilla arriba, y la de delante a la izquierda enseña amarillo al frente.',
      idea: 'Es el Sune en sentido contrario: la pareja da el paseo al revés.',
      trozos: [
        t("R U2 R'", 'Sacar la pareja', 'Sube la pareja de la derecha.', 'Llévala al lado opuesto.', 'Baja la derecha sin ella.'),
        t("U' R U' R'", 'Guardarla', 'La pareja vuelve hacia el frente.', 'Abre su hueco.', 'Un paso más y queda encima.', 'Bájala: F2L intacto y tres esquinas giradas.'),
      ],
    }),
    caso({
      id: 'hache', nombre: 'H', colocar: 'Pon los amarillos mirando a izquierda y derecha.',
      ver: 'Ninguna esquina amarilla arriba; miran por parejas a dos lados opuestos.',
      idea: 'Un Sune con un paso atrás en medio. Ese desvío hace que giren las cuatro esquinas.',
      trozos: [
        t("R U R'", 'Sacar la pareja', 'Sube la pareja de la derecha.', 'Apártala hacia la izquierda.', 'Baja la derecha sin ella.'),
        t("U R U' R'", 'Paso atrás', 'La pareja sigue hacia atrás.', 'Abre la derecha.', 'La pareja retrocede un paso.', 'Cierra: la pareja sigue fuera.'),
        t("U R U2 R'", 'Guardarla', 'Avanza de nuevo hacia atrás.', 'Abre su hueco.', 'La pareja llega por detrás y queda encima.', 'Bájala: las cuatro esquinas han girado.'),
      ],
    }),
    caso({
      id: 'pi', nombre: 'Pi', colocar: 'Pon los dos faros amarillos a la izquierda.',
      ver: 'Ninguna esquina amarilla arriba, y solo un lado enseña dos faros amarillos.',
      idea: 'Aquí pasean dos parejas a la vez: la delantera y la trasera de la derecha.',
      trozos: [
        t('R U2 R2', 'Sacar las dos', 'Sube la pareja delantera.', 'Llévala al lado opuesto.', 'Media vuelta: sube la pareja trasera.'),
        t("U' R2 U'", 'Pasearlas', 'Las dos parejas avanzan juntas un paso.', 'La derecha gira media vuelta sin ellas.', 'Otro paso: la delantera llega a la derecha.'),
        t('R2 U2 R', 'Guardarlas', 'Media vuelta: baja la delantera.', 'La trasera llega a la derecha.', 'Cierra: las dos en casa y todo amarillo arriba.'),
      ],
    }),
    caso({
      id: 'faros', nombre: 'Faros', colocar: 'Pon los faros amarillos mirando hacia ti.',
      ver: 'Dos esquinas amarillas arriba; las otras dos miran juntas al mismo lado.',
      idea: 'Haces dos veces el mismo pase, con la base movida solo en la primera. La diferencia gira dos esquinas.',
      trozos: [
        t('R2 D', 'Preparar', 'Media vuelta a la derecha.', 'Mueve la base: es el único cambio entre los dos pases.'),
        t("R' U2 R", 'Primer pase', 'Gira la derecha hacia ti.', 'Media vuelta arriba.', 'La derecha regresa.'),
        t("D'", 'Base en su sitio', 'Devuelve la base a su sitio.'),
        t("R' U2 R'", 'Segundo pase', 'Repite el pase: la derecha hacia ti.', 'Media vuelta arriba, como antes.', 'Cierra la derecha: los faros ya miran arriba.'),
      ],
    }),
    caso({
      id: 'te', nombre: 'T', colocar: 'Pon las dos esquinas amarillas a la derecha.',
      ver: 'Dos esquinas amarillas juntas; las otras miran una al frente y otra atrás.',
      idea: 'El gatillo de siempre, moviendo dos capas a la vez, y un remate con el frente.',
      trozos: [
        t("r U R' U'", 'Gatillo ancho', 'Sube dos capas juntas: la derecha y la central.', 'Desvía arriba.', 'Baja solo la derecha.', 'Vuelve atrás con la capa de arriba.'),
        t("r' F R F'", 'Remate', 'Baja las dos capas: casi todo el F2L vuelve.', 'Gira el frente.', 'La pareja trasera entra en casa.', 'Cierra el frente: todo amarillo arriba.'),
      ],
    }),
    caso({
      id: 'lazo', nombre: 'Lazo', colocar: 'Pon la esquina que enseña amarillo al frente delante a la derecha.',
      ver: 'Dos esquinas amarillas en diagonal.',
      idea: 'Es la T empezando por el frente: mismas piezas, otro punto de partida.',
      trozos: [
        t("F'", 'Abrir', 'Abre el frente al revés.'),
        t("r U R' U'", 'Gatillo ancho', 'Sube dos capas juntas: la derecha y la central.', 'Desvía arriba.', 'Baja solo la derecha.', 'Vuelve atrás con la capa de arriba.'),
        t("r' F R", 'Remate', 'Baja las dos capas.', 'Cierra el frente.', 'La derecha encaja: todo amarillo arriba.'),
      ],
    }),
  ];

  const PLL_ESQUINAS = [
    caso({
      id: 'vecinas', nombre: 'Vecinas (T)', colocar: 'Pon a la izquierda el lado con dos esquinas del mismo color.',
      ver: 'Un solo lado tiene sus dos esquinas del mismo color.',
      idea: 'Dos gatillos que se pisan: el primero saca la pareja y el segundo la devuelve con dos esquinas cambiadas.',
      trozos: [
        t("R U R' U'", 'Gatillo', 'Sube la pareja de la derecha.', 'Apártala hacia la izquierda.', 'Baja la derecha sin ella.', 'La pareja vuelve encima de su hueco.'),
        t("R' F", 'Enganche', 'Entra la pareja delantera y se mueve la trasera.', 'Gira el frente: empieza el intercambio.'),
        t("R2 U' R'", 'Cruce', 'Media vuelta a la derecha.', 'Desliza arriba.', 'La pareja trasera vuelve a casa.'),
        t("U' R U R' F'", 'Cerrar', 'Desliza arriba otra vez.', 'Abre la derecha.', 'Pasa las piezas por encima.', 'Baja la derecha: solo falta el frente.',
          'Cierra el frente: esquinas cambiadas.'),
      ],
    }),
    caso({
      id: 'diagonal', nombre: 'Diagonal (Y)', colocar: 'Sin lados iguales da igual cómo lo coloques.',
      ver: 'Ningún lado tiene sus dos esquinas del mismo color.',
      idea: 'Dos mitades que ya conoces. En medio el F2L queda entero: aprovecha para respirar.',
      trozos: [
        t("F R U' R'", 'Primera mitad', 'Abre el frente.', 'Sube la derecha.', 'Desvía arriba.', 'Baja la derecha: vuelve la pareja trasera.'),
        t("U' R U R' F'", 'Cierre', 'Otro paso en el mismo sentido.', 'Sube la derecha otra vez.', 'Vuelve un paso.', 'Baja la derecha.', 'Cierra el frente: F2L entero a mitad de camino.'),
        t("R U R' U'", 'Gatillo', 'Sube la pareja de la derecha.', 'Apártala hacia la izquierda.', 'Baja la derecha sin ella.', 'La pareja vuelve encima de su hueco.'),
        t("R' F R F'", 'Remate', 'Entra la pareja delantera y se mueve la trasera.', 'Gira el frente.', 'La pareja trasera vuelve a casa.', 'Cierra: la diagonal ya está cambiada.'),
      ],
    }),
  ];

  const ciclo = (id, nombre, u, ver) => caso({
    id, nombre, ver, colocar: 'Pon detrás el lado que ya está entero.',
    idea: 'Solo capa central y capa de arriba. Escondes dos aristas abajo, cambias las otras y las recuperas.',
    trozos: [
      t(`M2 ${u}`, 'Esconder', 'Media vuelta al centro: esconde abajo las aristas de delante y de detrás.', 'Trae a la columna las dos laterales.'),
      t("M U2 M'", 'Cambiar', 'Una lateral baja y la de delante vuelve a subir.', 'Cruza las dos que están arriba en la columna.', 'Deshaz la bajada: dos aristas ya han cambiado de sitio.'),
      t(`${u} M2`, 'Recuperar', 'Devuélvelas a los lados y alinea la capa.', 'Suben las dos escondidas y se cierra la base blanca.'),
    ],
  });
  const PLL_ARISTAS = [
    ciclo('ua', 'Ciclo a la derecha (Ua)', 'U', 'Un lado entero. La arista de delante tiene el color de la derecha.'),
    ciclo('ub', 'Ciclo a la izquierda (Ub)', "U'", 'Un lado entero. La arista de delante tiene el color de la izquierda.'),
    caso({
      id: 'h', nombre: 'Opuestas (H)', colocar: 'Vale cualquier posición.', ver: 'Cada arista tiene el color del lado opuesto.',
      idea: 'Cruzas delante con detrás y derecha con izquierda, siempre con medias vueltas del centro.',
      trozos: [
        t('M2 U', 'Esconder', 'Media vuelta al centro: esconde abajo las aristas de delante y de detrás.', 'Trae a la columna las dos laterales.'),
        t('M2 U2 M2', 'Cruzar', 'Suben las primeras y bajan las laterales.', 'Cruza delante con detrás.', 'Vuelven a subir las laterales.'),
        t('U M2', 'Recuperar', 'Las laterales quedan en el lado contrario: ya están cambiadas.', 'Suben las otras dos y se cierra la base.'),
      ],
    }),
    caso({
      id: 'z', nombre: 'Contiguas (Z)', colocar: 'Coloca las parejas que se cambian como en el dibujo.', ver: 'Las aristas se cambian de dos en dos con su vecina.',
      idea: 'La columna central hace de ascensor: guarda aristas abajo mientras las otras cambian de lado.',
      trozos: [
        t("M' U", 'Guardar', 'Sube el centro: la arista de detrás se esconde abajo.', 'Trae a la columna las dos laterales.'),
        t('M2 U M2', 'Cambiar', 'Guárdalas abajo y sube la que escondiste.', 'Aparta a un lado la que acaba de subir.', 'Rescata las laterales: vuelven a la columna.'),
        t("U M' U2 M2", 'Recuperar', 'Devuélvelas a los lados.', 'Baja por detrás la arista que queda en la columna.', 'Cruza las dos blancas que asoman.', 'Suben las últimas y se cierra la base blanca.'),
      ],
    }),
  ];

  g.Algoritmos = { OLL_ARISTAS, OLL_ESQUINAS, PLL_ESQUINAS, PLL_ARISTAS };
})(globalThis);
