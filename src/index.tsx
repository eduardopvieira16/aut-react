import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import "./styles/resetGlobal.css";

const container = document.getElementById("root");

if (!container) {
  throw new Error("Elemento #root não encontrado.");
}

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>, 
);
