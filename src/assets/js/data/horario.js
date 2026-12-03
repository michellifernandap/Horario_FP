/*
 * Estructura del horario: días, franjas horarias, recreo y horario predefinido.
 */
(function (App) {
  "use strict";

  App.DIAS = [
    { id: "lunes", nombre: "Lunes" },
    { id: "martes", nombre: "Martes" },
    { id: "miercoles", nombre: "Miércoles" },
    { id: "jueves", nombre: "Jueves" },
    { id: "viernes", nombre: "Viernes" }
  ];

  // Franjas lectivas del turno de mañana (el recreo no es una franja).
  App.FRANJAS = [
    { inicio: "08:30", fin: "09:25" },
    { inicio: "09:25", fin: "10:20" },
    { inicio: "10:20", fin: "11:15" },
    { inicio: "11:45", fin: "12:40" },
    { inicio: "12:40", fin: "13:35" },
    { inicio: "13:35", fin: "14:30" }
  ];

  // Recreo: va justo después de la franja con este índice (0 = primera franja).
  App.RECREO = { inicio: "11:15", fin: "11:45", despuesDeFranja: 2 };

  // Horario predefinido (el de la captura). Cada día tiene una entrada por franja:
  // el id de una materia de MATERIAS, o null si la franja está libre.
  App.HORARIO_DEFECTO = {
    lunes: ["sistemas-informaticos", "sistemas-informaticos", "sistemas-informaticos", "sistemas-informaticos", null, null],
    martes: ["bases-de-datos", "bases-de-datos", "bases-de-datos", "entornos-de-desarrollo", "entornos-de-desarrollo", "ceo"],
    miercoles: ["lenguajes-de-marcas", "lenguajes-de-marcas", "lenguajes-de-marcas", "diseno-interfaces-web", "fct", null],
    jueves: ["diseno-interfaces-web", "diseno-interfaces-web", "diseno-interfaces-web", "guardia", "fct", null],
    viernes: ["sistemas-informaticos", "sistemas-informaticos", "bases-de-datos", "bases-de-datos", "bases-de-datos", "ceo"]
  };
})(window.App = window.App || {});
