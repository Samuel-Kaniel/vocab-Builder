import React from "react";
import { createRoot } from "react-dom/client";
import UnitTestAgent from "./test";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <UnitTestAgent />
  </React.StrictMode>
);
