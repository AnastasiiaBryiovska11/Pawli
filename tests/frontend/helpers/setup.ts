// Готує кожен тест сторінки: порожній браузер без збереженого входу.
import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "node:util";

// Цього jsdom (браузер без екрана) не має, а сайт або React Router використовують
Object.assign(globalThis, { TextEncoder, TextDecoder });
window.scrollTo = () => {};
URL.createObjectURL = () => "blob:photo";
URL.revokeObjectURL = () => {};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
