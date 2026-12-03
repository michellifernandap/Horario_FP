/*
 * Catálogo de materias (módulos profesionales) de los ciclos
 *   - DAW: Desarrollo de Aplicaciones Web
 *   - DAM: Desarrollo de Aplicaciones Multiplataforma
 * FP de Grado Superior, Comunidad de Madrid.
 *
 * Campos de cada materia:
 *   id             identificador único (sin espacios)
 *   nombre         nombre oficial del módulo
 *   nombreCorto    texto que se muestra dentro del horario
 *   ciclos         ciclos en los que se imparte: "DAW", "DAM" o ambos
 *   curso          1 = primer curso, 2 = segundo curso, null = actividad sin curso
 *   horasSemanales horas lectivas por semana (null si no aplica)
 *   horas          horas totales del módulo en el curso (null si no aplica)
 *   color          color del bloque en el horario
 *   tipo           "modulo" | "actividad"
 *   plan           "actual" (Decreto 103/2024) | "anterior" (Decreto 3/2011)
 *
 * Para añadir o quitar materias del catálogo basta con editar esta lista.
 *
 * Fuentes: educa2.madrid.org (IES El Lago, IES Laguna de Joatzel, IES Pío Baroja),
 * educaweb.com y prometeo-fp.com (plan vigente en Madrid).
 * Nota: las horas semanales de 2.º de DAW (plan actual) se han calculado
 * a partir de las horas anuales; el resto vienen publicadas por los centros.
 */
(function (App) {
  "use strict";

  App.MATERIAS = [
    // ───────── PRIMER CURSO · común a DAW y DAM ─────────
    { id: "programacion", nombre: "Programación", nombreCorto: "Programación", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 8, horas: 270, color: "#a9cdfb", tipo: "modulo", plan: "actual" },
    { id: "bases-de-datos", nombre: "Bases de datos", nombreCorto: "Base de datos", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 6, horas: 205, color: "#e29fdc", tipo: "modulo", plan: "actual" },
    { id: "sistemas-informaticos", nombre: "Sistemas informáticos", nombreCorto: "Sistema informático", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 6, horas: 205, color: "#b5e6a2", tipo: "modulo", plan: "actual" },
    { id: "lenguajes-de-marcas", nombre: "Lenguajes de marcas y sistemas de gestión de información", nombreCorto: "Lenguaje de marcas", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 3, horas: 110, color: "#ffa3d7", tipo: "modulo", plan: "actual" },
    { id: "entornos-de-desarrollo", nombre: "Entornos de desarrollo", nombreCorto: "Entorno de desarrollo", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 2, horas: 60, color: "#ffbd9b", tipo: "modulo", plan: "actual" },
    { id: "itinerario-empleabilidad-1", nombre: "Itinerario personal para la empleabilidad I", nombreCorto: "Empleabilidad I", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 3, horas: 100, color: "#d9c7ff", tipo: "modulo", plan: "actual" },
    { id: "optativo-1", nombre: "Módulo optativo (1.º)", nombreCorto: "Optativo 1.º", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 2, horas: 50, color: "#e5e7eb", tipo: "modulo", plan: "actual" },
    { id: "fol", nombre: "Formación y orientación laboral", nombreCorto: "FOL", ciclos: ["DAW", "DAM"], curso: 1, horasSemanales: 3, horas: 90, color: "#f5d0a9", tipo: "modulo", plan: "anterior" },

    // ───────── SEGUNDO CURSO · solo DAW ─────────
    { id: "desarrollo-web-cliente", nombre: "Desarrollo web en entorno cliente", nombreCorto: "Web entorno cliente", ciclos: ["DAW"], curso: 2, horasSemanales: 6, horas: 205, color: "#a5e3f0", tipo: "modulo", plan: "actual" },
    { id: "desarrollo-web-servidor", nombre: "Desarrollo web en entorno servidor", nombreCorto: "Web entorno servidor", ciclos: ["DAW"], curso: 2, horasSemanales: 8, horas: 265, color: "#f7b2b2", tipo: "modulo", plan: "actual" },
    { id: "despliegue-aplicaciones-web", nombre: "Despliegue de aplicaciones web", nombreCorto: "Despliegue web", ciclos: ["DAW"], curso: 2, horasSemanales: 3, horas: 90, color: "#a8e6cf", tipo: "modulo", plan: "actual" },
    { id: "diseno-interfaces-web", nombre: "Diseño de interfaces web", nombreCorto: "Diseño de interfaces", ciclos: ["DAW"], curso: 2, horasSemanales: 4, horas: 120, color: "#c3d6cf", tipo: "modulo", plan: "actual" },
    { id: "proyecto-daw", nombre: "Proyecto de desarrollo de aplicaciones web", nombreCorto: "Proyecto DAW", ciclos: ["DAW"], curso: 2, horasSemanales: null, horas: 50, color: "#e9d5a1", tipo: "modulo", plan: "actual" },

    // ───────── SEGUNDO CURSO · solo DAM ─────────
    { id: "acceso-a-datos", nombre: "Acceso a datos", nombreCorto: "Acceso a datos", ciclos: ["DAM"], curso: 2, horasSemanales: 5, horas: 165, color: "#d7b8f3", tipo: "modulo", plan: "actual" },
    { id: "desarrollo-de-interfaces", nombre: "Desarrollo de interfaces", nombreCorto: "Desarrollo de interfaces", ciclos: ["DAM"], curso: 2, horasSemanales: 5, horas: 150, color: "#c3d6cf", tipo: "modulo", plan: "actual" },
    { id: "programacion-servicios-procesos", nombre: "Programación de servicios y procesos", nombreCorto: "Servicios y procesos", ciclos: ["DAM"], curso: 2, horasSemanales: 4, horas: 135, color: "#f6c28b", tipo: "modulo", plan: "actual" },
    { id: "programacion-multimedia-moviles", nombre: "Programación multimedia y dispositivos móviles", nombreCorto: "Multimedia y móviles", ciclos: ["DAM"], curso: 2, horasSemanales: 4, horas: 135, color: "#ffd6e0", tipo: "modulo", plan: "actual" },
    { id: "sistemas-gestion-empresarial", nombre: "Sistemas de gestión empresarial", nombreCorto: "Gestión empresarial", ciclos: ["DAM"], curso: 2, horasSemanales: 3, horas: 95, color: "#d2e3a1", tipo: "modulo", plan: "actual" },
    { id: "proyecto-dam", nombre: "Proyecto de desarrollo de aplicaciones multiplataforma", nombreCorto: "Proyecto DAM", ciclos: ["DAM"], curso: 2, horasSemanales: null, horas: 50, color: "#e9d5a1", tipo: "modulo", plan: "actual" },

    // ───────── SEGUNDO CURSO · común a DAW y DAM ─────────
    { id: "itinerario-empleabilidad-2", nombre: "Itinerario personal para la empleabilidad II", nombreCorto: "Empleabilidad II", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 2, horas: 70, color: "#d9c7ff", tipo: "modulo", plan: "actual" },
    { id: "ingles-profesional", nombre: "Inglés profesional", nombreCorto: "Inglés profesional", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 2, horas: 50, color: "#ffcfa8", tipo: "modulo", plan: "actual" },
    { id: "digitalizacion-sectores-productivos", nombre: "Digitalización aplicada a los sectores productivos", nombreCorto: "Digitalización", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 1, horas: 30, color: "#bfe3ff", tipo: "modulo", plan: "actual" },
    { id: "sostenibilidad-sistema-productivo", nombre: "Sostenibilidad aplicada al sistema productivo", nombreCorto: "Sostenibilidad", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 1, horas: 30, color: "#c8f0c0", tipo: "modulo", plan: "actual" },
    { id: "optativo-2", nombre: "Módulo optativo (2.º)", nombreCorto: "Optativo 2.º", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 3, horas: 90, color: "#e5e7eb", tipo: "modulo", plan: "actual" },
    { id: "empresa-iniciativa-emprendedora", nombre: "Empresa e iniciativa emprendedora", nombreCorto: "Empresa e iniciativa", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 3, horas: 65, color: "#f0e0a0", tipo: "modulo", plan: "anterior" },
    { id: "ingles-tecnico", nombre: "Inglés técnico para grado superior", nombreCorto: "Inglés técnico", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: 2, horas: 40, color: "#ffcfa8", tipo: "modulo", plan: "anterior" },
    { id: "fct", nombre: "Formación en centros de trabajo (FCT)", nombreCorto: "Prácticas (FCT)", ciclos: ["DAW", "DAM"], curso: 2, horasSemanales: null, horas: 370, color: "#cdfaff", tipo: "modulo", plan: "anterior" },

    // ───────── OTRAS ACTIVIDADES (no pertenecen a un curso) ─────────
    { id: "guardia", nombre: "Guardia", nombreCorto: "Guardia", ciclos: ["DAW", "DAM"], curso: null, horasSemanales: null, horas: null, color: "#c5cbff", tipo: "actividad", plan: "actual" },
    { id: "ceo", nombre: "CEO", nombreCorto: "CEO", ciclos: ["DAW", "DAM"], curso: null, horasSemanales: null, horas: null, color: "#fff2b3", tipo: "actividad", plan: "actual" }
  ];
})(window.App = window.App || {});
