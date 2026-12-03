/*
 * Punto de entrada: carga el estado guardado, dibuja la interfaz y conecta los botones.
 * Los scripts son clásicos (no módulos) para que la página funcione abriendo
 * index.html directamente, sin servidor.
 */
(function (App) {
  "use strict";

  function dibujarTodo() {
    App.Catalogo.render();
    App.Horario.render();
    App.Resumen.render();
  }

  function iniciar() {
    App.Estado.cargar();
    App.Catalogo.iniciar();
    App.Horario.iniciar();
    App.Estado.suscribir(dibujarTodo);
    dibujarTodo();

    document.getElementById("btn-restablecer").addEventListener("click", () => {
      if (window.confirm("¿Volver al horario predefinido? Se perderán los cambios que hayas hecho.")) {
        App.Estado.restablecer();
        App.Util.anunciar("Horario restablecido al predefinido.");
      }
    });

    document.getElementById("btn-vaciar").addEventListener("click", () => {
      if (window.confirm("¿Dejar todas las franjas libres?")) {
        App.Estado.vaciar();
        App.Util.anunciar("Horario vaciado.");
      }
    });

    document.getElementById("btn-imprimir").addEventListener("click", () => window.print());

    // Esc suelta la herramienta activa
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && App.Estado.obtener().pincel !== null) {
        App.Estado.setPincel(null);
        App.Util.anunciar("Herramienta soltada.");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})(window.App = window.App || {});
