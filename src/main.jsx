import React from "react";
import { createRoot } from "react-dom/client";
import Attune from "./Attune.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Attune />
  </React.StrictMode>
);
