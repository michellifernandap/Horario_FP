/*
 * Cuadrícula del horario semanal: dibujo de bloques, recreo e interacción
 * (clic con la herramienta activa, arrastrar y soltar, quitar bloques).
 */
(function (App) {
  "use strict";

  const { crear, anunciar } = App.Util;
  const DESPUES_RECREO = App.RECREO.despuesDeFranja;

  // Fila de la cuadrícula CSS para cada franja (la fila 1 es la cabecera).
  const filaDeFranja = (franja) => (franja <= DESPUES_RECREO ? franja + 2 : franja + 3);
  const FILA_RECREO = DESPUES_RECREO + 3;

  let focoPendiente = null;

  const nombreDia = (diaId) => App.DIAS.find((d) => d.id === diaId).nombre;
  const rango = (franja) => `${App.FRANJAS[franja].inicio} a ${App.FRANJAS[franja].fin}`;

  function botonCelda(dia, franja, materia) {
    const descripcion = materia
      ? `${dia.nombre}, ${rango(franja)}: ${materia.nombre}`
      : `${dia.nombre}, ${rango(franja)}: libre`;
    return crear("button", {
      clase: "celda",
      datos: { dia: dia.id, franja: String(franja) },
      attrs: { type: "button", "aria-label": descripcion, title: descripcion }
    });
  }

  function bloqueMateria(dia, indiceDia, bloque) {
    const materia = App.Estado.materia(bloque.id);
    const detalle = [materia.curso ? `${materia.curso}.º` : null, materia.curso ? materia.ciclos.join("·") : null]
      .filter(Boolean)
      .join(" · ");

    const celdas = crear("div", {
      clase: "bloque__celdas",
      estilo: { "grid-template-rows": `repeat(${bloque.longitud}, 1fr)` }
    });
    for (let k = 0; k < bloque.longitud; k += 1) {
      celdas.append(botonCelda(dia, bloque.inicio + k, materia));
    }

    return crear(
      "div",
      {
        clase: "bloque",
        estilo: {
          "grid-column": String(indiceDia + 2),
          "grid-row": `${filaDeFranja(bloque.inicio)} / span ${bloque.longitud}`,
          "--color-bloque": materia.color
        }
      },
      crear(
        "div",
        { clase: "bloque__texto" },
        crear("span", { clase: "bloque__nombre", texto: materia.nombreCorto }),
        detalle ? crear("span", { clase: "bloque__meta", texto: detalle }) : null
      ),
      celdas,
      crear("button", {
        clase: "bloque__quitar",
        texto: "×",
        datos: { dia: dia.id, franja: String(bloque.inicio) },
        attrs: {
          type: "button",
          "aria-label": `Quitar ${materia.nombre} del ${dia.nombre} (${rango(bloque.inicio)})`,
          title: "Quitar este bloque"
        }
      })
    );
  }

  function huecoLibre(dia, indiceDia, franja) {
    return crear(
      "div",
      {
        clase: "hueco",
        estilo: { "grid-column": String(indiceDia + 2), "grid-row": String(filaDeFranja(franja)) }
      },
      botonCelda(dia, franja, null)
    );
  }

  function render() {
    const cont = document.getElementById("horario");
    if (!cont) return;

    const activo = document.activeElement;
    let foco = focoPendiente;
    if (!foco && activo && activo.classList && activo.classList.contains("celda")) {
      foco = { dia: activo.dataset.dia, franja: activo.dataset.franja };
    }
    focoPendiente = null;

    const { pincel } = App.Estado.obtener();
    const materiaPincel = pincel && pincel !== "goma" ? App.Estado.materia(pincel) : null;

    cont.replaceChildren();
    cont.classList.toggle("horario--con-herramienta", pincel !== null);
    cont.style.setProperty("--color-pincel", pincel === "goma" ? "#fecaca" : materiaPincel ? materiaPincel.color : "transparent");

    // Cabecera
    cont.append(
      crear("div", { clase: "horario__esquina", texto: "Hora", estilo: { "grid-row": "1", "grid-column": "1" } })
    );
    App.DIAS.forEach((dia, i) => {
      cont.append(
        crear("div", { clase: "horario__dia", texto: dia.nombre, estilo: { "grid-row": "1", "grid-column": String(i + 2) } })
      );
    });

    // Columna de horas
    App.FRANJAS.forEach((franja, i) => {
      cont.append(
        crear(
          "div",
          { clase: "horario__hora", estilo: { "grid-row": String(filaDeFranja(i)), "grid-column": "1" } },
          crear("span", { clase: "horario__hora-num", texto: `${i + 1}.ª hora` }),
          crear("span", { texto: `${franja.inicio} – ${franja.fin}` })
        )
      );
    });

    // Recreo
    cont.append(
      crear("div", {
        clase: "horario__recreo",
        texto: `Recreo · ${App.RECREO.inicio} – ${App.RECREO.fin}`,
        estilo: { "grid-row": String(FILA_RECREO), "grid-column": "1 / -1" }
      })
    );

    // Bloques de cada día
    App.DIAS.forEach((dia, indiceDia) => {
      App.Estado.bloques(dia.id).forEach((bloque) => {
        cont.append(
          bloque.id === null ? huecoLibre(dia, indiceDia, bloque.inicio) : bloqueMateria(dia, indiceDia, bloque)
        );
      });
    });

    if (foco) {
      const nodo = cont.querySelector(`.celda[data-dia="${foco.dia}"][data-franja="${foco.franja}"]`);
      if (nodo) nodo.focus();
    }
  }

  // Aplica la herramienta activa (materia o goma) a una franja.
  function aplicar(diaId, franja) {
    const { pincel, horario } = App.Estado.obtener();
    const donde = `${nombreDia(diaId)} de ${rango(franja)}`;
    focoPendiente = { dia: diaId, franja: String(franja) };

    if (pincel === null) {
      App.Catalogo.resaltarHerramienta();
      anunciar("Primero elige una materia de la lista o la goma.");
      return;
    }
    if (pincel === "goma") {
      if (horario[diaId][franja] === null) {
        anunciar(`${donde}: ya estaba libre.`);
        return;
      }
      App.Estado.colocar(diaId, franja, null);
      anunciar(`Franja liberada: ${donde}.`);
      return;
    }
    const materia = App.Estado.materia(pincel);
    if (materia && App.Estado.colocar(diaId, franja, pincel)) {
      anunciar(`${materia.nombre} colocada: ${donde}.`);
    }
  }

  function iniciar() {
    const cont = document.getElementById("horario");

    cont.addEventListener("click", (e) => {
      const quitar = e.target.closest(".bloque__quitar");
      if (quitar) {
        const { dia, franja } = quitar.dataset;
        const materia = App.Estado.materia(App.Estado.obtener().horario[dia][Number(franja)]);
        focoPendiente = { dia, franja };
        if (App.Estado.quitarBloque(dia, Number(franja)) && materia) {
          anunciar(`${materia.nombre} quitada del ${nombreDia(dia)}.`);
        }
        return;
      }
      const celda = e.target.closest(".celda");
      if (celda) aplicar(celda.dataset.dia, Number(celda.dataset.franja));
    });

    // Arrastrar y soltar desde la lista de materias
    cont.addEventListener("dragover", (e) => {
      const celda = e.target.closest(".celda");
      if (!celda) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      celda.classList.add("celda--sobre");
    });
    cont.addEventListener("dragleave", (e) => {
      const celda = e.target.closest(".celda");
      if (celda) celda.classList.remove("celda--sobre");
    });
    cont.addEventListener("drop", (e) => {
      const celda = e.target.closest(".celda");
      if (!celda) return;
      e.preventDefault();
      celda.classList.remove("celda--sobre");
      const materia = App.Estado.materia(e.dataTransfer.getData("text/plain"));
      if (!materia) return;
      const { dia, franja } = celda.dataset;
      focoPendiente = { dia, franja };
      if (App.Estado.colocar(dia, Number(franja), materia.id)) {
        anunciar(`${materia.nombre} colocada: ${nombreDia(dia)} de ${rango(Number(franja))}.`);
      }
    });
  }

  App.Horario = { iniciar, render };
})(window.App = window.App || {});
