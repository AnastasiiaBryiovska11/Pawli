import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Спільні стилі йдуть першими, щоб CSS сторінок міг їх уточнити
import "./index.css";
import { App } from "./App";
import { AuthProvider } from "./hooks/useAuth";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Без переходів React адреса оновлюється одразу: інакше в каталозі, де фільтри лежать в адресі,
        галочки вмикалися б із запізненням, а курсор у пошуку стрибав би в кінець */}
    <BrowserRouter useTransitions={false}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
