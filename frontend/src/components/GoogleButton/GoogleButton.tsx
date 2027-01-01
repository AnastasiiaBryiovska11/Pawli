import "./GoogleButton.css";

/** Кнопка входу через Google. Дію onClick передає сторінка. */
export function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="button google-button">
      <img src="/google.svg" alt="" className="google-button-logo" />
      Google
    </button>
  );
}
