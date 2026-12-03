/*
 * Estado de la aplicación: horario, materias propias, filtros y herramienta activa.
 * El horario y las materias propias se guardan en localStorage.
 */
(function (App) {
  "use strict";

  const CLAVE = "horario-fp:v1";
  const NUM_FRANJAS = App.FRANJAS.length;
  const PRIMERA_TRAS_RECREO = App.RECREO.despuesDeFranja + 1;
  const CICLOS_VALIDOS = ["DAW", "DAM"];
  const COLORES_PROPIOS = ["#fcd5ce", "#bee1e6", "#e2ece9", "#cddafd", "#fad2e1", "#eddcd2", "#dfe7fd", "#fff1e6"];

  // Convierte cualquier horario (incluso incompleto o corrupto) en uno con la forma correcta.
  function normalizarHorario(origen) {
    const resultado = {};
    App.DIAS.forEach((dia) => {
      const fila = origen && Array.isArray(origen[dia.id]) ? origen[dia.id] : [];
      resultado[dia.id] = Array.from({ length: NUM_FRANJAS }, (_, i) =>
        typeof fila[i] === "string" ? fila[i] : null
      );
    });
    return resultado;
  }

  const estado = {
    horario: normalizarHorario(App.HORARIO_DEFECTO),
    personalizadas: [],
    filtros: { ciclo: "todos", curso: "todos", texto: "" },
    // Herramienta activa: id de una materia, "goma" o null.
    pincel: null
  };

  const oyentes = [];

  function suscribir(funcion) {
    oyentes.push(funcion);
  }

  function emitir() {
    oyentes.forEach((funcion) => funcion(estado));
  }

  function guardar() {
    try {
      localStorage.setItem(
        CLAVE,
        JSON.stringify({ horario: estado.horario, personalizadas: estado.personalizadas })
      );
    } catch (error) {
      // Sin almacenamiento disponible (modo privado, etc.): la app sigue funcionando.
    }
  }

  function esPersonalizadaValida(m) {
    return (
      m &&
      typeof m.id === "string" &&
      /^custom-[a-z0-9]+$/.test(m.id) &&
      typeof m.nombre === "string" &&
      m.nombre.trim() !== "" &&
      (m.curso === 1 || m.curso === 2 || m.curso === null) &&
      Array.isArray(m.ciclos) &&
      m.ciclos.length > 0 &&
      m.ciclos.every((c) => CICLOS_VALIDOS.includes(c)) &&
      /^#[0-9a-f]{6}$/i.test(m.color)
    );
  }

  function materias() {
    return App.MATERIAS.concat(estado.personalizadas);
  }

  function materia(id) {
    return materias().find((m) => m.id === id) || null;
  }

  // Elimina del horario ids de materias que ya no existen.
  function limpiarHuerfanas() {
    App.DIAS.forEach((dia) => {
      estado.horario[dia.id] = estado.horario[dia.id].map((id) => (id && materia(id) ? id : null));
    });
  }

  function cargar() {
    try {
      const bruto = localStorage.getItem(CLAVE);
      if (!bruto) return;
      const datos = JSON.parse(bruto);
      if (Array.isArray(datos.personalizadas)) {
        estado.personalizadas = datos.personalizadas.filter(esPersonalizadaValida);
      }
      if (datos.horario) {
        estado.horario = normalizarHorario(datos.horario);
        limpiarHuerfanas();
      }
    } catch (error) {
      // Datos guardados ilegibles: se mantiene el horario predefinido.
    }
  }

  /**
   * Agrupa las franjas consecutivas con la misma materia de un día.
   * Un bloque nunca cruza el recreo. Devuelve [{ id, inicio, longitud }].
   */
  function bloques(diaId) {
    const franjas = estado.horario[diaId];
    const resultado = [];
    let i = 0;
    while (i < franjas.length) {
      const id = franjas[i];
      let longitud = 1;
      if (id !== null) {
        while (
          i + longitud < franjas.length &&
          franjas[i + longitud] === id &&
          i + longitud !== PRIMERA_TRAS_RECREO
        ) {
          longitud += 1;
        }
      }
      resultado.push({ id, inicio: i, longitud });
      i += longitud;
    }
    return resultado;
  }

  function colocar(diaId, franja, id) {
    const fila = estado.horario[diaId];
    if (!fila || franja < 0 || franja >= NUM_FRANJAS) return false;
    if (id !== null && !materia(id)) return false;
    if (fila[franja] === id) return false;
    fila[franja] = id;
    guardar();
    emitir();
    return true;
  }

  function quitarBloque(diaId, franja) {
    const bloque = bloques(diaId).find((b) => franja >= b.inicio && franja < b.inicio + b.longitud);
    if (!bloque || bloque.id === null) return false;
    for (let i = bloque.inicio; i < bloque.inicio + bloque.longitud; i += 1) {
      estado.horario[diaId][i] = null;
    }
    guardar();
    emitir();
    return true;
  }

  function restablecer() {
    estado.horario = normalizarHorario(App.HORARIO_DEFECTO);
    guardar();
    emitir();
  }

  function vaciar() {
    estado.horario = normalizarHorario(null);
    guardar();
    emitir();
  }

  function agregarPersonalizada({ nombre, curso, ciclos }) {
    const limpio = String(nombre).trim().slice(0, 50);
    if (!limpio) return null;
    const ciclosOk = (ciclos || []).filter((c) => CICLOS_VALIDOS.includes(c));
    const nueva = {
      id: `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      nombre: limpio,
      nombreCorto: limpio,
      ciclos: ciclosOk.length ? ciclosOk : CICLOS_VALIDOS.slice(),
      curso: curso === 1 || curso === 2 ? curso : null,
      horasSemanales: null,
      horas: null,
      color: COLORES_PROPIOS[estado.personalizadas.length % COLORES_PROPIOS.length],
      tipo: curso === 1 || curso === 2 ? "personalizada" : "actividad",
      plan: "actual"
    };
    estado.personalizadas.push(nueva);
    guardar();
    emitir();
    return nueva;
  }

  function eliminarPersonalizada(id) {
    const antes = estado.personalizadas.length;
    estado.personalizadas = estado.personalizadas.filter((m) => m.id !== id);
    if (estado.personalizadas.length === antes) return false;
    App.DIAS.forEach((dia) => {
      estado.horario[dia.id] = estado.horario[dia.id].map((valor) => (valor === id ? null : valor));
    });
    if (estado.pincel === id) estado.pincel = null;
    guardar();
    emitir();
    return true;
  }

  function setFiltro(clave, valor) {
    estado.filtros[clave] = valor;
    emitir();
  }

  function setPincel(valor) {
    estado.pincel = valor;
    emitir();
  }

  App.Estado = {
    obtener: () => estado,
    materias,
    materia,
    bloques,
    cargar,
    suscribir,
    colocar,
    quitarBloque,
    restablecer,
    vaciar,
    agregarPersonalizada,
    eliminarPersonalizada,
    setFiltro,
    setPincel
  };
})(window.App = window.App || {});
