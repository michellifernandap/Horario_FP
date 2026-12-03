/*
 * Panel lateral: filtros, lista de materias, goma y formulario de materias propias.
 */
(function (App) {
  "use strict";

  const { crear, normalizar, textoCurso, textoCiclos, anunciar } = App.Util;

  const GRUPOS = [
    { titulo: "Primer curso", test: (m) => m.curso === 1 },
    { titulo: "Segundo curso", test: (m) => m.curso === 2 },
    { titulo: "Otras actividades", test: (m) => m.curso === null }
  ];

  function esVisible(m, filtros) {
    // Las actividades (guardia, etc.) no pertenecen a un curso ni a un ciclo concreto.
    if (m.curso !== null) {
      if (filtros.ciclo !== "todos" && !m.ciclos.includes(filtros.ciclo)) return false;
      if (filtros.curso !== "todos" && String(m.curso) !== filtros.curso) return false;
    }
    if (filtros.texto) {
      const pajar = normalizar(`${m.nombre} ${m.nombreCorto}`);
      if (!pajar.includes(normalizar(filtros.texto))) return false;
    }
    return true;
  }

  function etiquetas(m) {
    const lista = [];
    if (m.curso) {
      lista.push(crear("span", { clase: `etiqueta etiqueta--c${m.curso}`, texto: textoCurso(m) }));
    }
    lista.push(crear("span", { clase: "etiqueta", texto: textoCiclos(m) }));
    if (m.horasSemanales) {
      lista.push(crear("span", { clase: "etiqueta", texto: `${m.horasSemanales} h/sem` }));
    }
    if (m.plan === "anterior") {
      lista.push(crear("span", { clase: "etiqueta etiqueta--aviso", texto: "Plan anterior" }));
    }
    if (m.id.startsWith("custom-")) {
      lista.push(crear("span", { clase: "etiqueta etiqueta--propia", texto: "Propia" }));
    }
    return lista;
  }

  function itemMateria(m, activa) {
    const tarjeta = crear(
      "div",
      {
        clase: "materia",
        datos: { id: m.id },
        estilo: { "--color-materia": m.color },
        attrs: {
          role: "button",
          tabindex: "0",
          draggable: "true",
          "aria-pressed": activa ? "true" : "false",
          title: m.nombre
        }
      },
      crear("span", { clase: "materia__color", attrs: { "aria-hidden": "true" } }),
      crear(
        "span",
        { clase: "materia__cuerpo" },
        crear("span", { clase: "materia__nombre", texto: m.nombre }),
        crear("span", { clase: "materia__meta" }, etiquetas(m))
      )
    );

    const fila = crear("li", { clase: "catalogo__item" }, tarjeta);
    if (m.id.startsWith("custom-")) {
      fila.append(
        crear("button", {
          clase: "materia__borrar",
          texto: "×",
          datos: { borrar: m.id },
          attrs: { type: "button", "aria-label": `Eliminar la materia propia ${m.nombre}`, title: "Eliminar materia propia" }
        })
      );
    }
    return fila;
  }

  function renderLista() {
    const lista = document.getElementById("lista-materias");
    const { filtros, pincel } = App.Estado.obtener();
    const activo = document.activeElement;
    const idConFoco = activo && activo.classList.contains("materia") ? activo.dataset.id : null;

    const visibles = App.Estado.materias().filter((m) => esVisible(m, filtros));
    lista.replaceChildren();

    if (visibles.length === 0) {
      lista.append(crear("p", { clase: "vacio", texto: "No hay materias con esos filtros." }));
      return;
    }

    GRUPOS.forEach((grupo) => {
      const items = visibles.filter(grupo.test);
      if (items.length === 0) return;
      lista.append(
        crear(
          "section",
          { clase: "catalogo__grupo" },
          crear("h3", { clase: "catalogo__titulo-grupo", texto: `${grupo.titulo} (${items.length})` }),
          crear("ul", { clase: "catalogo__lista" }, items.map((m) => itemMateria(m, pincel === m.id)))
        )
      );
    });

    if (idConFoco) {
      const nodo = lista.querySelector(`.materia[data-id="${CSS.escape(idConFoco)}"]`);
      if (nodo) nodo.focus();
    }
  }

  function renderHerramienta() {
    const barra = document.getElementById("herramienta");
    const botonGoma = document.getElementById("btn-goma");
    const { pincel } = App.Estado.obtener();

    botonGoma.setAttribute("aria-pressed", pincel === "goma" ? "true" : "false");
    barra.classList.toggle("herramienta--activa", pincel !== null);
    barra.replaceChildren();

    if (pincel === null) {
      barra.append(
        crear("span", {
          texto: "Ninguna herramienta activa. Elige una materia de la lista o arrástrala hasta una franja."
        })
      );
      return;
    }

    const m = pincel === "goma" ? null : App.Estado.materia(pincel);
    const color = m ? m.color : "#fecaca";
    const mensaje = m
      ? `Materia activa: ${m.nombre}. Haz clic en las franjas donde quieras colocarla.`
      : "Goma activa: haz clic en una franja para dejarla libre.";

    barra.append(
      crear("span", { clase: "herramienta__color", estilo: { background: color }, attrs: { "aria-hidden": "true" } }),
      crear("span", { texto: mensaje }),
      crear("button", {
        clase: "boton boton--secundario boton--pequeno",
        texto: "Soltar (Esc)",
        attrs: { type: "button", id: "btn-soltar" }
      })
    );
  }

  function render() {
    renderLista();
    renderHerramienta();
  }

  // Resalta un momento la barra de herramienta (por ejemplo, si se pulsa una franja sin elegir nada).
  function resaltarHerramienta() {
    const barra = document.getElementById("herramienta");
    barra.classList.remove("herramienta--resaltada");
    void barra.offsetWidth; // reinicia la animación
    barra.classList.add("herramienta--resaltada");
  }

  function alternarPincel(valor) {
    const actual = App.Estado.obtener().pincel;
    App.Estado.setPincel(actual === valor ? null : valor);
    if (actual !== valor) {
      const m = valor === "goma" ? null : App.Estado.materia(valor);
      anunciar(m ? `Materia seleccionada: ${m.nombre}.` : "Goma seleccionada.");
    } else {
      anunciar("Herramienta soltada.");
    }
  }

  function iniciar() {
    const lista = document.getElementById("lista-materias");

    // Filtros
    document.querySelectorAll('input[name="ciclo"]').forEach((radio) =>
      radio.addEventListener("change", () => App.Estado.setFiltro("ciclo", radio.value))
    );
    document.querySelectorAll('input[name="curso-filtro"]').forEach((radio) =>
      radio.addEventListener("change", () => App.Estado.setFiltro("curso", radio.value))
    );
    document
      .getElementById("filtro-texto")
      .addEventListener("input", (e) => App.Estado.setFiltro("texto", e.target.value.trim()));

    // Goma y soltar
    document.getElementById("btn-goma").addEventListener("click", () => alternarPincel("goma"));
    document.getElementById("herramienta").addEventListener("click", (e) => {
      if (e.target.closest("#btn-soltar")) {
        App.Estado.setPincel(null);
        anunciar("Herramienta soltada.");
      }
    });

    // Lista: selección con clic o teclado
    lista.addEventListener("click", (e) => {
      const borrar = e.target.closest(".materia__borrar");
      if (borrar) {
        const m = App.Estado.materia(borrar.dataset.borrar);
        if (m && window.confirm(`¿Eliminar la materia propia "${m.nombre}"? También se quitará del horario.`)) {
          App.Estado.eliminarPersonalizada(m.id);
          anunciar(`Materia ${m.nombre} eliminada.`);
        }
        return;
      }
      const tarjeta = e.target.closest(".materia");
      if (tarjeta) alternarPincel(tarjeta.dataset.id);
    });

    lista.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const tarjeta = e.target.closest(".materia");
      if (!tarjeta || e.target !== tarjeta) return;
      e.preventDefault();
      alternarPincel(tarjeta.dataset.id);
    });

    // Lista: arrastrar hasta el horario
    lista.addEventListener("dragstart", (e) => {
      const tarjeta = e.target.closest ? e.target.closest(".materia") : null;
      if (!tarjeta) return;
      e.dataTransfer.setData("text/plain", tarjeta.dataset.id);
      e.dataTransfer.effectAllowed = "copy";
      tarjeta.classList.add("materia--arrastrando");
    });
    lista.addEventListener("dragend", () => {
      lista.querySelectorAll(".materia--arrastrando").forEach((n) => n.classList.remove("materia--arrastrando"));
      document.querySelectorAll(".celda--sobre").forEach((n) => n.classList.remove("celda--sobre"));
    });

    // Formulario de materia propia
    const formulario = document.getElementById("form-materia");
    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const datos = new FormData(formulario);
      const nombre = String(datos.get("nombre") || "").trim();
      if (!nombre) return;
      const cursoTexto = String(datos.get("curso"));
      const ciclo = String(datos.get("ciclo"));
      const nueva = App.Estado.agregarPersonalizada({
        nombre,
        curso: cursoTexto === "" ? null : Number(cursoTexto),
        ciclos: ciclo === "ambos" ? ["DAW", "DAM"] : [ciclo]
      });
      if (!nueva) return;
      formulario.reset();
      App.Estado.setPincel(nueva.id);
      anunciar(`Materia ${nueva.nombre} creada y seleccionada. Haz clic en las franjas para colocarla.`);
    });
  }

  App.Catalogo = { iniciar, render, resaltarHerramienta };
})(window.App = window.App || {});
