import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Phông chữ tự lưu trữ (không dùng Google Fonts, để mở tốt ở Trung Quốc)
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/latin-ext-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/latin-ext-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/latin-ext-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/lora/latin-600.css";
import "@fontsource/lora/latin-ext-600.css";
import "@fontsource/lora/vietnamese-600.css";
import "./styles/theme.css";
import "./styles/globals.css";
import { App } from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
