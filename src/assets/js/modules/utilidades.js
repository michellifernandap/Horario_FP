/*
 * Utilidades compartidas: creación de elementos DOM, texto y avisos accesibles.
 */
(function (App) {
  "use strict";

  /**
   * Crea un elemento DOM.
   * opciones: { clase, texto, attrs: {}, datos: {}, estilo: {} }
   * Los hijos pueden ser nodos, textos o arrays (se ignoran los valores vacíos).
   */
  function crear(etiqueta, opciones, ...hijos) {
    const nodo = document.createElement(etiqueta);
    const o = opciones || {};
    if (o.clase) nodo.className = o.clase;
    if (o.texto !== undefined && o.texto !== null) nodo.textContent = o.texto;
    if (o.attrs) {
      Object.entries(o.attrs).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== null) nodo.setAttribute(clave, valor);
      });
    }
    if (o.datos) Object.assign(nodo.dataset, o.datos);
    if (o.estilo) {
      Object.entries(o.estilo).forEach(([clave, valor]) => nodo.style.setProperty(clave, valor));
    }
    hijos.flat().forEach((hijo) => {
      if (hijo) nodo.append(hijo);
    });
    return nodo;
  }

  // Minúsculas y sin tildes, para buscar sin importar los acentos.
  function normalizar(texto) {
    return String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function textoCurso(materia) {
    return materia.curso ? `${materia.curso}.º curso` : "";
  }

  function textoCiclos(materia) {
    return materia.ciclos.join(" · ");
  }

  // Anuncia un mensaje a los lectores de pantalla (región aria-live).
  let temporizador;
  function anunciar(mensaje) {
    const region = document.getElementById("estado-vivo");
    if (!region) return;
    region.textContent = "";
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      region.textContent = mensaje;
    }, 50);
  }

  App.Util = { crear, normalizar, textoCurso, textoCiclos, anunciar };
})(window.App = window.App || {});
