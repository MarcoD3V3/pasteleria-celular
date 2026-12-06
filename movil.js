// App del celular: la misma app de la PC, con lo que en la PC hace el programa de escritorio
// cambiado por cosas que funcionan en el celular (sin internet).
// - Tus datos: en la memoria del navegador del celular (como en la PC).
// - Lo leído de FBH y de WhatsApp: llega en el archivo que mandas desde la PC y se guarda aquí.
// - Leer FBH y los asistentes de requisición / tandas: solo en la PC.
(function () {
  "use strict";
  var DBN = "inventario-pasteleria", ST = "kv";
  function db() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DBN, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function get(k) {
    return db().then(function (d) { return new Promise(function (res, rej) { var q = d.transaction(ST).objectStore(ST).get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); });
  }
  function put(k, v) {
    return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction(ST, "readwrite"); t.objectStore(ST).put(v, k); t.oncomplete = function () { res(true); }; t.onerror = function () { rej(t.error); }; }); });
  }
  var SOLO_PC = "eso se hace en la PC";
  function no() { return Promise.resolve({ ok: false, err: SOLO_PC }); }
  function nada() {}
  // imprimir: se abre la hoja y Chrome deja imprimir o guardar en PDF
  function imprimir(html) {
    try {
      var w = window.open("", "_blank");
      if (!w) return Promise.resolve({ ok: false, err: "Chrome bloqueó la ventana" });
      w.document.open(); w.document.write(html); w.document.close();
      setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
      return Promise.resolve({ ok: true });
    } catch (e) { return Promise.resolve({ ok: false, err: String(e) }); }
  }
  window.desktop = {
    movil: true,
    confirmar: function (m) { return window.confirm(m); },
    avisar: function (m) { window.alert(m); },
    hojaPdf: function () { return Promise.resolve({ ok: false }); },
    hojaImprimir: imprimir,
    fbh: {
      datos: function () { return get("fbh").then(function (x) { return x || null; }, function () { return null; }); },
      actualizar: no, estado: function () { return Promise.resolve({ ok: false, err: SOLO_PC }); },
      verRequi: no, requi: no, leerRequi: no, leerInv: no, diagVentas: no, diagForm: no, tandas: no,
      abierta: function () { return Promise.resolve(null); }, abiertaOk: no, abrirNum: no, seguir: no,
      alRequi: nada, alTandas: nada, alAbierta: nada, alLlegar: nada
    },
    wa: {
      datos: function () { return get("wa").then(function (x) { return x || null; }, function () { return null; }); },
      leer: no, qr: no, grupo: no, candidatos: no, mostrar: no, ocultar: function () { return Promise.resolve(); }, apagar: no, alNuevo: nada
    },
    // lo que manda la PC (FBH y WhatsApp) se guarda en el celular
    fbhGuardar: function (raw) { return put("fbh", raw); },
    waGuardar: function (x) { return put("wa", x); }
  };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  // funciona sin internet: la app se guarda en el celular
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
