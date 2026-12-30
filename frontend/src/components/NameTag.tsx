/** Жетон з іменем, як на нашийнику. */
export function NameTag({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-tag py-1.5 pr-4 pl-2.5 font-display font-semibold">
      <span className="size-2.5 rounded-full bg-white" aria-hidden="true" />
      {name}
    </span>
  );
}
