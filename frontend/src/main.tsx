import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AdminApp from "./AdminApp";
import App from "./App";
import { isAdminRoute } from "./lib/openAdmin";
import "./styles/global.css";

const Root = isAdminRoute() ? AdminApp : App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
