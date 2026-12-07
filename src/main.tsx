import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      // El registro offline es progresivo; la app sigue funcionando sin
      // bloquear la carga principal. Se avisa en consola en vez de tragar
      // el error en silencio, para poder diagnosticar fallos del SW.
      console.warn("No se pudo registrar el service worker; la app sigue funcionando sin soporte offline.", error);
    });
  });
}
