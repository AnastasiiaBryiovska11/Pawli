// Відкриває сайт на потрібній сторінці від імені гостя, людини, притулку чи адміна.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { App } from "../../../frontend/src/App";
import { saveSession } from "../../../frontend/src/api/client";
import { AuthProvider } from "../../../frontend/src/hooks/useAuth";
import type { Account, Animal, Application, MatchAnswers, Who } from "../../../frontend/src/types";
import { type Answers, startFakeApi } from "./fakeApi";

const base: Account = {
  id: "user-1", role: "user", name: "Марта", email: "marta@example.com", phone: "+380 67 123 45 67", city: "Львів",
  photo_url: null, avatar_url: null, address: null, description: null, shelter_status: null,
};
export const user = base;
export const shelter: Account = {
  ...base, id: "shelter-1", role: "shelter", name: "Теплий дім", address: "вул. Прикладна, 1", description: "", shelter_status: "approved",
};
export const admin: Account = { ...base, id: "admin-1", role: "admin", name: "Адмін" };

export const animal: Animal = {
  id: 7, name: "Мурка", breed: null, sex: "female", birth_date: "2020-05-10", color: "Сіра", size: "small", vaccinated: true,
  sterilized: true, description: "Лагідна", activity_level: "low", indoor: true, trained: null, good_with_children: false,
  good_with_pets: null, has_special_needs: false, transfer_terms: null, status: "available", species: { code: "cat", name: "Кіт" },
  owner: { id: "shelter-1", name: "Теплий дім", city: "Львів", role: "shelter" }, photos: [],
};

export const application: Application = {
  id: 5, match_percent: 92, meeting_at: null, owner_comment: null, created_at: "2026-12-20T10:00:00Z",
  status: { id: 1, name: "Новий" }, cancel_reason: null, user: { id: "user-1", name: "Марта" }, animal, reports: [],
};

export const answers: MatchAnswers = {
  housing: "flat", home_time: "evenings", care_time: "1_2h", activity_level: "low", experience_level: "had_before",
  has_children: false, has_pets: false, preferred_species: "cat", preferred_age: "any", special_needs: false,
};

/** Показує адресу поточної сторінки, щоб тест міг її перевірити. */
function Address() {
  const { pathname, search } = useLocation();
  return <output data-testid="address">{pathname + decodeURIComponent(search)}</output>;
}
export const address = () => screen.getByTestId("address").textContent;

/** Дані, які потрібні багатьом сторінкам. Тест може замінити будь-які. */
const common: Answers = {
  "GET /account/notifications": [], "GET /account/applications": [], "GET /account/animals": [], "GET /account/answers": null,
  "GET /account/requests": [], "GET /animals": [], "GET /shelters": [], "GET /species": [animal.species, { code: "dog", name: "Собака" }],
  "GET /animals/cities": ["Київ", "Львів"], "GET /shelters/shelter-1": { ...shelter, phone: "+380 50 000 00 00" },
  "GET /admin/stats": { users: 2, shelters: 1, pending_shelters: 0, animals: 5, applications: 3, adopted: 1 },
};

/**
 * Відкриває сторінку url. who - хто ввійшов: акаунт, null для гостя
 * або готова відповідь backend для того, хто ще не завершив реєстрацію.
 */
export function openSite(url: string, who: Account | Who | null = null, api: Answers = {}) {
  const me: Who | null = who && "role" in who ? { account: who, new_user: null } : who;
  startFakeApi({ ...common, "GET /auth/me": me, ...api });
  if (who) saveSession({ access_token: "token", refresh_token: "refresh" });
  render(
    <MemoryRouter initialEntries={[url]} useTransitions={false}>
      <AuthProvider>
        <App />
        <Address />
      </AuthProvider>
    </MemoryRouter>,
  );
  return userEvent.setup();
}
