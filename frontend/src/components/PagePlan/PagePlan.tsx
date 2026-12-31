import "./PagePlan.css";

interface Props {
  title: string;
  stage: number;
  items: string[];
}

/** Тимчасова заглушка: що буде на сторінці. Прибираємо, коли сторінка готова. */
export function PagePlan({ title, stage, items }: Props) {
  return (
    <section className="page-plan">
      <h1>{title}</h1>
      <p className="page-plan-text">Сторінку зробимо на етапі {stage}. Тут буде:</p>
      <ul className="page-plan-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
