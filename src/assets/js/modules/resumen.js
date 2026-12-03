/*
 * Resumen de horas semanales por materia, comparadas con las horas oficiales.
 */
(function (App) {
  "use strict";

  const { crear } = App.Util;

  function contarFranjas() {
    const conteo = new Map();
    const { horario } = App.Estado.obtener();
    Object.values(horario).forEach((franjas) => {
      franjas.forEach((id) => {
        if (id) conteo.set(id, (conteo.get(id) || 0) + 1);
      });
    });
    return conteo;
  }

  function estadoDeHoras(materia, usadas) {
    if (materia.horasSemanales === null) return null;
    const diferencia = usadas - materia.horasSemanales;
    if (diferencia === 0) return { clase: "ok", texto: "Completa" };
    if (diferencia < 0) return { clase: "falta", texto: `Faltan ${-diferencia} h` };
    return { clase: "sobra", texto: `Sobran ${diferencia} h` };
  }

  function render() {
    const lista = document.getElementById("resumen-lista");
    const total = document.getElementById("resumen-total");
    if (!lista || !total) return;

    const conteo = contarFranjas();
    const ocupadas = Array.from(conteo.values()).reduce((suma, n) => suma + n, 0);
    const disponibles = App.DIAS.length * App.FRANJAS.length;
    total.textContent = `${ocupadas} de ${disponibles} franjas ocupadas`;

    lista.replaceChildren();
    if (conteo.size === 0) {
      lista.append(crear("li", { clase: "vacio", texto: "Todavía no hay materias en el horario." }));
      return;
    }

    const filas = Array.from(conteo.entries())
      .map(([id, usadas]) => ({ materia: App.Estado.materia(id), usadas }))
      .filter((fila) => fila.materia)
      .sort((a, b) => (a.materia.curso || 9) - (b.materia.curso || 9) || a.materia.nombre.localeCompare(b.materia.nombre, "es"));

    filas.forEach(({ materia, usadas }) => {
      const estado = estadoDeHoras(materia, usadas);
      const oficial = materia.horasSemanales !== null ? ` de ${materia.horasSemanales}` : "";
      lista.append(
        crear(
          "li",
          { clase: "resumen__item" },
          crear("span", { clase: "resumen__color", estilo: { background: materia.color }, attrs: { "aria-hidden": "true" } }),
          crear(
            "span",
            { clase: "resumen__cuerpo" },
            crear("span", { clase: "resumen__nombre", texto: materia.nombreCorto }),
            crear("span", {
              clase: "resumen__curso",
              texto: materia.curso ? `${materia.curso}.º curso` : "Actividad"
            })
          ),
          crear("span", { clase: "resumen__horas", texto: `${usadas}${oficial} h` }),
          estado ? crear("span", { clase: `resumen__estado resumen__estado--${estado.clase}`, texto: estado.texto }) : null
        )
      );
    });
  }

  App.Resumen = { render };
})(window.App = window.App || {});
