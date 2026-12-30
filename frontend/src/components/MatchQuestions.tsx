import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPut } from "../api/client";
import { questions } from "../lib/questions";
import type { MatchAnswers } from "../types";
import { EarCard } from "./EarCard";
import { HeadShape } from "./HeadShape";

/** Питання підбору, по одному на екрані. Якщо людина вже відповідала, її відповіді вибрано. */
export function MatchQuestions({ saved }: { saved: MatchAnswers | null }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  // Відповіді за назвою колонки: { housing: "flat", has_children: "true" }
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(saved ?? {}).map(([name, value]) => [name, String(value)])),
  );
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(0);

  // Після «Далі» і «Назад» переводимо фокус на нове питання, щоб його прочитав екранний диктор
  useEffect(() => {
    if (shownStep.current !== step) title.current?.focus();
    shownStep.current = step;
  }, [step]);

  const question = questions[step];
  // Чотири варіанти стають в один ряд, решта по три
  const width = question.options.length === 4 ? "lg:w-[calc((100%-6rem)/4)]" : "lg:w-[calc((100%-4rem)/3)]";
  const isLast = step === questions.length - 1;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // щоб браузер не перезавантажив сторінку
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    setMessage("");
    setSending(true);
    try {
      await apiPut<MatchAnswers>("/account/answers", answers);
      navigate("/match");
    } catch (error) {
      setMessage((error as Error).message);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="container-page pt-6 pb-12 text-center">
      <div className="flex justify-center gap-2.5" aria-hidden="true">
        {questions.map(({ name }, i) => (
          <HeadShape key={name} head="cat" className={`h-8 w-7 ${i <= step ? "bg-brown" : "bg-beige"}`} />
        ))}
      </div>
      <p className="mt-3 font-extrabold">Питання {step + 1} з {questions.length}</p>
      <h1 ref={title} id="question" tabIndex={-1} className="mx-auto mt-2 max-w-4xl outline-none">{question.text}</h1>

      <div role="radiogroup" aria-labelledby="question" className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-6">
        {question.options.map(({ value, label }) => {
          const checked = answers[question.name] === value;
          return (
            <label
              key={value}
              className={`relative w-full max-w-90 rounded-[52px] transition-transform hover:scale-[1.03] has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-brown motion-reduce:transition-none sm:w-[calc(50%-1rem)] ${width}`}
            >
              {/* Справжній перемикач прозорий і лежить на всій картці: працюють клавіатура і перевірка required */}
              <input
                type="radio"
                name={question.name}
                value={value}
                checked={checked}
                onChange={() => setAnswers({ ...answers, [question.name]: value })}
                required
                className="absolute inset-0 z-10 cursor-pointer opacity-0"
              />
              <EarCard className={checked ? "text-brown" : "text-white"}>
                <span className={`block text-xl font-extrabold ${checked ? "text-white" : ""}`}>{label}</span>
              </EarCard>
            </label>
          );
        })}
      </div>

      <div className="mt-10 grid items-center gap-5 sm:grid-cols-[1fr_auto_1fr]">
        <button type="submit" disabled={sending} className="button px-9 text-xl disabled:opacity-60 sm:col-start-2">
          {sending ? "Рахуємо…" : isLast ? "Показати збіг" : "Далі"}
        </button>
        <div className="sm:col-start-1 sm:row-start-1 sm:text-left">
          {step === 0 ? (
            <Link to="/" className="text-link">На головну</Link>
          ) : (
            <button type="button" onClick={() => setStep(step - 1)} className="text-link cursor-pointer">Назад</button>
          )}
        </div>
      </div>
      <p role="status">{message && <span className="mt-4 block">{message}</span>}</p>
    </form>
  );
}
