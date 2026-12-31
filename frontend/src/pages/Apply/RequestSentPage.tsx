import { Link } from "react-router-dom";
import { AnimalsHill } from "../../components/AnimalsHill/AnimalsHill";
import { Wave } from "../../components/Wave/Wave";
import "./ApplyPages.css";

/** «Запит надіслано» після форми. */
export function RequestSentPage() {
  return (
    <section className="request-sent">
      <Wave className="wave-sand" />
      <div className="sand-background">
        <h1>Запит надіслано</h1>
        <p className="large-text request-sent-text">
          Відповідь і час знайомства з’являться у <Link to="/account" className="text-link">твоєму кабінеті</Link>.
        </p>
        <AnimalsHill />
      </div>
      <div className="brown-background request-sent-actions">
        <Link to="/animals" className="button-light">Повернутися до каталогу</Link>
      </div>
    </section>
  );
}
