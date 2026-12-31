import { useState } from "react";
import { AccountIcon } from "./AccountIcon";

interface Props {
  url: string | null;
  /** Велике фото для кабінету. Без цього маленьке, для шапки сайту. */
  large?: boolean;
}

/** Фото з Google. Якщо фото немає або воно не завантажилося, показує іконку людини. */
export function AccountPhoto({ url, large = false }: Props) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    if (!large) return <AccountIcon />;
    return (
      <div className="grid h-61 w-67 place-items-center rounded-[50%] bg-sky text-white">
        <div className="scale-200"><AccountIcon /></div>
      </div>
    );
  }

  return (
    <img
      // Google дає посилання на фото 96 пікселів (=s96-c). Для великого просимо 536, щоб не було розмитим.
      src={large ? url.replace(/=s\d+-c$/, "=s536-c") : url}
      alt=""
      width={large ? 268 : 56}
      height={large ? 244 : 56}
      // Без цього Google інколи відмовляється віддати фото іншому сайту
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-[50%] object-cover ${large ? "h-61 w-67" : "size-14"}`}
    />
  );
}
