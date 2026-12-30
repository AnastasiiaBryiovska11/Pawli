import "./NameTag.css";

/** Жетон з іменем, як на нашийнику. */
export function NameTag({ name }: { name: string }) {
  return (
    <span className="name-tag">
      <span className="name-tag-hole" aria-hidden="true" />
      {name}
    </span>
  );
}
