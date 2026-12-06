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
    waGuardar: function (x) { return put("wa", x); },
    // memoria aparte (p. ej. cómo venían los datos de la PC, para mandar luego solo lo cambiado)
    kv: { get: function (k) { return get("x:" + k).catch(function () { return null; }); }, put: function (k, v) { return put("x:" + k, v); } }
  };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  // abierto en Chrome (no en la app de Android): ofrecer descargar la app
  var APK = "https://github.com/MarcoD3V3/pasteleria-celular/releases/latest/download/Pasteleria.apk";
  try {
    if (/^android-app:\/\//.test(document.referrer)) sessionStorage.setItem("enApp", "1");
    var enApp = sessionStorage.getItem("enApp") === "1" || matchMedia("(display-mode: standalone)").matches;
    if (/Android/i.test(navigator.userAgent) && !enApp) window.addEventListener("load", function () {
      var d = document.createElement("div");
      d.id = "apk-bar";
      d.style.cssText = "position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:500;background:#2b5c6e;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 14px/1.35 system-ui,sans-serif;display:flex;gap:10px;align-items:center";
      d.innerHTML = '<span style="font-size:26px">📲</span><span style="flex:1"><b>App de Android</b><br><small>Descárgala e instálala. Si ya la tienes, abre la app «Pastelería».</small></span>'
        + '<a href="' + APK + '" style="background:#fff;color:#2b5c6e;padding:9px 12px;border-radius:10px;font-weight:700;text-decoration:none">Descargar</a>'
        + '<button type="button" aria-label="Cerrar" style="background:none;border:0;color:#fff;font-size:20px;padding:4px">✕</button>';
      d.querySelector("button").onclick = function () { d.remove(); };
      document.body.appendChild(d);
    });
  } catch (e) {}
  // funciona sin internet: la app se guarda en el celular
  // cuando llega una versión nueva, se recarga sola (una vez) para que la veas al toque
  if ("serviceWorker" in navigator) {
    var habia = !!navigator.serviceWorker.controller, recargo = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!habia || recargo) return; recargo = true;
      setTimeout(function () { location.reload(); }, 600);
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (r) { try { r.update(); } catch (e) {} }).catch(function () {});
    });
  }
})();
