import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAccount } from "./components/RequireAccount";
import { AccountAnimalsPage } from "./pages/AccountAnimalsPage";
import { AccountPage } from "./pages/AccountPage";
import { AddAnimalPage } from "./pages/AddAnimalPage";
import { AnimalFormPage } from "./pages/AnimalFormPage";
import { AnimalPage } from "./pages/AnimalPage";
import { CatalogPage } from "./pages/CatalogPage";
import { EditAccountPage } from "./pages/EditAccountPage";
import { GoogleCallbackPage } from "./pages/GoogleCallbackPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { MatchPage } from "./pages/MatchPage";
import { MatchQuestionsPage } from "./pages/MatchQuestionsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ReportPage } from "./pages/ReportPage";
import { RequestPage } from "./pages/RequestPage";
import { ShelterPage } from "./pages/ShelterPage";
import { SheltersPage } from "./pages/SheltersPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="animals" element={<CatalogPage />} />
        <Route path="animals/:id" element={<AnimalPage />} />
        <Route path="match" element={<MatchPage />} />
        <Route path="match/questions" element={<MatchQuestionsPage />} />
        <Route path="shelters" element={<SheltersPage />} />
        <Route path="shelters/:id" element={<ShelterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="auth/callback" element={<GoogleCallbackPage />} />
        {/* Кабінет: усі ці сторінки відкриваються лише після входу */}
        <Route path="account" element={<RequireAccount />}>
          <Route index element={<AccountPage />} />
          <Route path="edit" element={<EditAccountPage />} />
          <Route path="animals" element={<AccountAnimalsPage />} />
          <Route path="animals/new" element={<AddAnimalPage />} />
          <Route path="animals/:id" element={<AnimalFormPage />} />
          <Route path="requests/:id" element={<RequestPage />} />
          <Route path="report" element={<ReportPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
