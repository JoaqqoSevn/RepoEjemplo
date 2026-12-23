# Cubo en parejas

Aplicación web para aprender a resolver el cubo de Rubik 3x3 con **CFOP** (cruz, F2L, OLL y PLL), el método que viene después del de principiantes. Se centra en el F2L y explica cada giro con una frase corta.

## Abrirla

No hay que instalar nada: abre `index.html` en el navegador. Funciona sin conexión.

## Qué incluye

- **Aprende**: 10 lecciones cortas con demostraciones en un cubo 3D.
- **Casos**: los 41 casos de F2L y los 16 de la última capa en dos vistazos, giro a giro.
- **Resuelve**: resuelve cualquier mezcla, o tu propio cubo si pintas sus colores.
- **Practica**: casos al azar para hacerlos tú, con pistas.

Teclado: `←` y `→` cambian de giro y `espacio` reproduce. En Practica, `R U F L D B M Y` giran, con `Mayús` al contrario, y `Retroceso` deshace.

## Código

| Archivo | Qué hace |
| --- | --- |
| `js/cubo.js` | Estado del cubo, giros, lectura de algoritmos y validación de un cubo pintado |
| `js/solucion.js` | Cruz casi óptima, F2L solo con gatillos y los 41 casos |
| `js/algoritmos.js` | OLL y PLL en dos vistazos, con sus frases |
| `js/frases.js` | Genera las explicaciones comparando el cubo antes y después de cada giro |
| `js/guia.js` | Une todo en una solución por fases |
| `js/escena.js`, `js/dibujo.js` | Cubo 3D (three.js) y miniaturas SVG |
| `js/lecciones.js`, `js/app.js` | Contenido de las lecciones e interfaz |

## Pruebas

Necesitan Node 18 o posterior, sin dependencias:

```bash
node --test tests/*.test.js
```

Comprueban, entre otras cosas, que toda mezcla se resuelve y que cada frase es cierta en el momento en que aparece.

Incluye three.js r128 (MIT) y la tipografía Rubik (OFL), con sus licencias en `vendor/` y `fonts/`.
