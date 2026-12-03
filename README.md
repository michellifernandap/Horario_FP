# Horario FP · Generador de horarios DAW y DAM

Web estática para construir el horario de mañana de los ciclos de Grado Superior
DAW (Desarrollo de Aplicaciones Web) y DAM (Desarrollo de Aplicaciones Multiplataforma),
Comunidad de Madrid. Por defecto muestra el horario de la captura de referencia.

## Cómo usarlo

Abre `src/index.html` en el navegador (no necesita servidor). Para servirlo:

```
npx serve src
```

1. Elige una materia de la lista (o la goma).
2. Haz clic en las franjas del horario, o arrastra la materia hasta ellas.
3. Para quitar: goma, o el botón × de cada bloque.

Además: filtros por ciclo, curso y texto; resumen de horas semanales frente a las oficiales;
materias propias; restablecer el horario predefinido; imprimir. Los cambios se guardan en el navegador.

## Estructura

```
src/
├── index.html
└── assets/
    ├── css/                 # main.css importa base/, layout/ y components/
    ├── img/favicon.svg
    └── js/
        ├── data/
        │   ├── materias.js  # ← catálogo de materias (array editable)
        │   └── horario.js   # días, franjas, recreo y horario predefinido
        ├── modules/         # utilidades, estado, catalogo, horario, resumen
        └── main.js          # arranque
```

Los scripts son clásicos (no ES modules) para que funcione con doble clic sobre `index.html`.

## Editar las materias

Cada materia de `data/materias.js` tiene `nombre`, `curso` (1, 2 o `null` para actividades),
`ciclos`, `horasSemanales`, `color` y `plan` (`actual` o `anterior`). El horario predefinido
de `data/horario.js` usa los `id` de esas materias.

## Fuentes de los datos

Currículo de la Comunidad de Madrid (Decreto 3/2011 modificado por el Decreto 103/2024):
IES Laguna de Joatzel, IES Pío Baroja, Prometeo FP y Educaweb.
Las horas semanales de 2.º de DAW (plan actual) se calcularon a partir de las horas anuales.
