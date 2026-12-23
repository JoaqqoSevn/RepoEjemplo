# Cubo en parejas

Aplicación web para aprender a resolver el cubo de Rubik 3x3 con dos métodos: el de **principiantes**, capa a capa, y **Fridrich completo** (CFOP: cruz, F2L, OLL y PLL). Cada giro se explica con una frase corta.

## Abrirla

No hay que instalar nada: abre `index.html` en el navegador. Funciona sin conexión.

## Qué incluye

- **Aprende**: 8 lecciones de principiante y 12 de Fridrich, con demostraciones en un cubo 3D.
- **Casos**: las 13 situaciones del método de principiantes, los 41 casos de F2L, los 57 OLL y los 21 PLL, giro a giro. También la última capa en dos vistazos, con 16 algoritmos.
- **Resuelve**: resuelve cualquier mezcla, o tu propio cubo si pintas sus colores, y compara los giros de cada método.
- **Practica**: casos al azar para hacerlos tú, con pistas.

En Practica también puedes girar las capas arrastrando las piezas con el ratón o el dedo.

Teclado: `←` y `→` cambian de giro y `espacio` reproduce. En Practica, `R U F L D B M Y` giran, con `Mayús` al contrario, y `Retroceso` deshace.

## Código

| Archivo | Qué hace |
| --- | --- |
| `js/cubo.js` | Estado del cubo, giros, lectura de algoritmos y validación de un cubo pintado |
| `js/solucion.js` | Cruz casi óptima, F2L solo con gatillos y los 41 casos |
| `js/principiante.js` | Solucionador capa a capa: margarita, cruz, esquinas, aristas y última capa |
| `js/algoritmos.js` | OLL y PLL en dos vistazos, con sus frases |
| `js/fridrich.js` | Los 57 OLL y los 21 PLL, por grupos y con la idea de cada uno |
| `js/frases.js` | Genera las explicaciones comparando el cubo antes y después de cada giro |
| `js/guia.js` | Une todo en una solución por fases |
| `js/foco.js` | Qué pieza señalar en cada giro y para qué sirve cada grupo de giros |
| `js/colores.js` | Los seis colores pastel del cubo |
| `js/escena.js`, `js/dibujo.js` | Cubo 3D (three.js), animaciones y arrastre, y miniaturas SVG |
| `js/vidrio.js` | Brillo y refracción de los controles de vidrio |
| `js/lecciones.js`, `js/app.js` | Contenido de las lecciones e interfaz |

## Pruebas

Necesitan Node 18 o posterior, sin dependencias:

```bash
node --test tests/*.test.js
```

Comprueban, entre otras cosas, que toda mezcla se resuelve y que cada frase es cierta en el momento en que aparece.

La numeración de OLL y PLL se comprueba contra la clasificación de [SpeedCubeDB](https://speedcubedb.com/a/3x3/OLL), guardada en `tests/referencia.json`.

Los colores de la interfaz son los de NIA en su versión oscura; están como variables al principio de `css/estilos.css`. Los del cubo están en `js/colores.js`, y una prueba comprueba que ninguno se confunda con otro.

Incluye three.js r128 (MIT) y la tipografía Rubik (OFL), con sus licencias en `vendor/` y `fonts/`.
