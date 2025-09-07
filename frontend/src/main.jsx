import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

import { ThemeProvider } from "./context/themeContext.jsx";
import { AuthProvider } from "./context/authContext.jsx";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  
);
