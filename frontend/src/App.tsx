import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { RequireAccount } from "./components/RequireAccount/RequireAccount";
import { AccountAnimalsPage } from "./pages/Account/AccountAnimalsPage";
import { AccountPage } from "./pages/Account/AccountPage";
import { AddAnimalPage } from "./pages/Account/AddAnimalPage";
import { AdminAnimalsPage } from "./pages/Admin/AdminAnimalsPage";
import { AdminPage } from "./pages/Admin/AdminPage";
import { AdminSheltersPage } from "./pages/Admin/AdminSheltersPage";
import { AnimalPage } from "./pages/Animal/AnimalPage";
import { ApplyPage } from "./pages/Apply/ApplyPage";
import { CatalogPage } from "./pages/Catalog/CatalogPage";
import { EditAccountPage } from "./pages/Account/EditAccountPage";
import { EditAnimalPage } from "./pages/Account/EditAnimalPage";
import { GoogleCallbackPage } from "./pages/Auth/GoogleCallbackPage";
import { HomePage } from "./pages/Home/HomePage";
import { LoginPage } from "./pages/Auth/LoginPage";
import { MatchPage } from "./pages/Match/MatchPage";
import { MatchQuestionsPage } from "./pages/Match/MatchQuestionsPage";
import { NotFoundPage } from "./pages/NotFound/NotFoundPage";
import { RegisterPage } from "./pages/Auth/RegisterPage";
import { ReportPage } from "./pages/Account/ReportPage";
import { RequestPage } from "./pages/Account/RequestPage";
import { RequestSentPage } from "./pages/Apply/RequestSentPage";
import { ShelterPage } from "./pages/Shelters/ShelterPage";
import { SheltersPage } from "./pages/Shelters/SheltersPage";
import { UserPage } from "./pages/Users/UserPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="animals" element={<CatalogPage />} />
        <Route path="animals/:id" element={<AnimalPage />} />
        {/* Запит на усиновлення теж лише після входу */}
        <Route path="animals/:id/apply" element={<RequireAccount />}>
          <Route index element={<ApplyPage />} />
        </Route>
        <Route path="request-sent" element={<RequestSentPage />} />
        <Route path="match" element={<MatchPage />} />
        <Route path="match/questions" element={<MatchQuestionsPage />} />
        <Route path="shelters" element={<SheltersPage />} />
        <Route path="shelters/:id" element={<ShelterPage />} />
        <Route path="users/:id" element={<UserPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="auth/callback" element={<GoogleCallbackPage />} />
        {/* Кабінет: усі ці сторінки відкриваються лише після входу */}
        <Route path="account" element={<RequireAccount />}>
          <Route index element={<AccountPage />} />
          <Route path="edit" element={<EditAccountPage />} />
          <Route path="animals" element={<AccountAnimalsPage />} />
          <Route path="animals/new" element={<AddAnimalPage />} />
          <Route path="animals/:id" element={<EditAnimalPage />} />
          <Route path="applications/:id/report" element={<ReportPage />} />
          <Route path="requests/:id" element={<RequestPage />} />
        </Route>
        {/* Кабінет адміна: лише для акаунта з роллю admin */}
        <Route path="admin" element={<RequireAccount role="admin" />}>
          <Route index element={<AdminPage />} />
          <Route path="shelters" element={<AdminSheltersPage />} />
          <Route path="animals" element={<AdminAnimalsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
