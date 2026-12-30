import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPut } from "../../api/client";
import { questions } from "../../lib/questions";
import type { MatchAnswers } from "../../types";
import { EarCard } from "../EarCard/EarCard";
import { HeadShape } from "../HeadShape/HeadShape";
import "./MatchQuestions.css";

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
  const cardWidth = question.options.length === 4 ? "question-card-quarter" : "question-card-third";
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
    <form onSubmit={handleSubmit} className="container-page questions">
      <div className="questions-progress" aria-hidden="true">
        {questions.map(({ name }, i) => (
          <HeadShape key={name} head="cat" className={i <= step ? "questions-mark questions-mark-done" : "questions-mark"} />
        ))}
      </div>
      <p className="questions-count">Питання {step + 1} з {questions.length}</p>
      <h1 ref={title} id="question" tabIndex={-1} className="questions-title">{question.text}</h1>

      <div role="radiogroup" aria-labelledby="question" className="questions-options">
        {question.options.map(({ value, label }) => {
          const checked = answers[question.name] === value;
          return (
            <label key={value} className={`focus-frame question-card ${cardWidth}`}>
              {/* Справжній перемикач прозорий і лежить на всій картці: працюють клавіатура і перевірка required */}
              <input
                type="radio"
                name={question.name}
                value={value}
                checked={checked}
                onChange={() => setAnswers({ ...answers, [question.name]: value })}
                required
                className="radio-cover question-card-input"
              />
              <EarCard color={checked ? "brown" : "white"}>
                <span className={checked ? "question-card-text question-card-text-checked" : "question-card-text"}>{label}</span>
              </EarCard>
            </label>
          );
        })}
      </div>

      <div className="questions-buttons">
        <button type="submit" disabled={sending} className="button button-medium questions-next">
          {sending ? "Рахуємо…" : isLast ? "Показати збіг" : "Далі"}
        </button>
        <div className="questions-back">
          {step === 0 ? (
            <Link to="/" className="text-link">На головну</Link>
          ) : (
            <button type="button" onClick={() => setStep(step - 1)} className="text-link">Назад</button>
          )}
        </div>
      </div>
      <p role="status">{message && <span className="form-message">{message}</span>}</p>
    </form>
  );
}
