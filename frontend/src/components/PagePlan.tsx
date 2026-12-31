interface Props {
  title: string;
  stage: number;
  items: string[];
}

/** Тимчасова заглушка: що буде на сторінці. Прибираємо, коли сторінка готова. */
export function PagePlan({ title, stage, items }: Props) {
  return (
    <section className="max-w-2xl">
      <h1>{title}</h1>
      <p className="mt-4 text-lg text-muted">Сторінку зробимо на етапі {stage}. Тут буде:</p>
      <ul className="mt-4 list-disc space-y-2 pl-6 marker:text-leash">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
