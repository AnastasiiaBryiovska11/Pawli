import { Link } from "react-router-dom";
import { AnimalSlider } from "../../components/AnimalSlider/AnimalSlider";
import { AnimalsHill } from "../../components/AnimalsHill/AnimalsHill";
import { type Head, HeadShape } from "../../components/HeadShape/HeadShape";
import { Message } from "../../components/Message/Message";
import { ShelterCard } from "../../components/ShelterCard/ShelterCard";
import { Slider } from "../../components/Slider/Slider";
import { Wave } from "../../components/Wave/Wave";
import { useApi } from "../../hooks/useApi";
import type { ShelterListItem } from "../../types";
import "./HomePage.css";

const steps: { title: string; text: string; head: Head }[] = [
  {
    title: "Знайди",
    text: "Переглянь каталог або пройди підбір.",
    head: "cat",
  },
  {
    title: "Познайомся",
    text: "Надішли заявку, і притулок призначить зустріч.",
    head: "dog",
  },
  {
    title: "Забери додому",
    text: "Після схвалення тварина переїжджає до тебе.",
    head: "rabbit",
  },
  {
    title: "Розкажи, як справи",
    text: "Додавай фото й короткі звіти про адаптацію.",
    head: "bird",
  },
];

export function HomePage() {
  return (
    <>
      <Hero />
      <WaitingAnimals />
      <MatchBanner />
      <Steps />
      <Shelters />
      <FinalCall />
    </>
  );
}

function Hero() {
  return (
    <section>
      <Wave className="wave-sand" />
      <div className="sand-background">
        <div className="container-page hero">
          <div>
            <h1 className="hero-title">У кожного серця має бути свій дім</h1>
            <p className="hero-text">
              Познайомся з тваринами з притулків і знайди ту, з якою вам буде добре разом.
            </p>
            <div className="hero-buttons">
              <Link to="/animals" className="button-light">Знайти свого</Link>
              <Link to="/match" className="button-light">Хто мені підійде?</Link>
            </div>
          </div>
          <HeroAnimals />
        </div>
      </div>
      <Wave className="wave-sand-white" />
    </section>
  );
}

/** Чотири тварини праворуч на першому екрані. Це малюнки, а не тварини з бази. */
function HeroAnimals() {
  return (
    <div className="hero-animals" aria-hidden="true">
      <HeadShape head="dog" className="hero-animal hero-dog">
        <img src="/animals/dog.svg" alt="" />
      </HeadShape>
      <HeadShape head="cat" className="hero-animal hero-cat">
        <img src="/animals/cat.svg" alt="" />
      </HeadShape>
      <HeadShape head="rabbit" className="hero-animal hero-rabbit">
        <img src="/animals/rabbit.svg" alt="" />
      </HeadShape>
      <HeadShape head="bird" className="hero-animal hero-bird">
        <img src="/animals/parrot.svg" alt="" />
      </HeadShape>
    </div>
  );
}

function WaitingAnimals() {
  return (
    <section className="container-page waiting">
      <div className="waiting-top">
        <h2>Вони вже чекають на тебе</h2>
        <Link to="/animals" className="text-link">Усі тварини</Link>
      </div>
      <AnimalSlider />
    </section>
  );
}

function MatchBanner() {
  return (
    <section>
      <Wave className="wave-brown" />
      <div className="brown-background">
        <div className="container-page match-banner">
          <HeadShape head="cat" className="match-banner-head">
            <span className="match-banner-percent">? %</span>
            <span className="match-banner-label">збіг із Муркою</span>
          </HeadShape>
          <div>
            <h2 className="match-banner-title">Не вгадуй. Порівняй</h2>
            <p className="large-text match-banner-text">
              Розкажи про житло, вільний час і досвід. Ми порахуємо сумісність із кожною твариною.
            </p>
            <Link to="/match" className="button-light home-button">Пройти підбір</Link>
          </div>
        </div>
      </div>
      <Wave className="wave-brown-white" />
    </section>
  );
}

function Steps() {
  return (
    <section className="container-page steps">
      <h2>Шлях додому</h2>
      <ol className="steps-list">
        {steps.map((step, i) => (
          <li key={step.title} className="step">
            <div className="step-top">
              <HeadShape head={step.head} className={`step-head step-${step.head}`}>{i + 1}</HeadShape>
            </div>
            {i < steps.length - 1 && <DottedPath down={i % 2 === 1} />}
            <h3 className="step-title">{step.title}</h3>
            <p className="step-text">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Пунктир від кроку до наступного. Видно лише тоді, коли всі кроки в один ряд. */
function DottedPath({ down }: { down: boolean }) {
  return (
    <svg
      viewBox="0 0 160 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="step-path"
    >
      <path
        d={down ? "M4 20Q80 48 156 34" : "M4 32Q80 4 156 14"}
        strokeLinecap="round"
        strokeDasharray="3 18"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Shelters() {
  const { data, error } = useApi<ShelterListItem[]>("/shelters");

  return (
    <section>
      <Wave className="wave-sand" />
      <div className="sand-background home-shelters">
        <div className="container-page">
          <h2>Хто про них дбає</h2>
          {error && <Message>{error}</Message>}
          {!data && !error && <Message>Завантажуємо притулки…</Message>}
          {data?.length === 0 && (
            <Message>
              Тут з'являться притулки, щойно їх затвердить адміністратор.{" "}
              <Link to="/register" className="text-link">Зареєструвати притулок</Link>
            </Message>
          )}
          <Slider className="home-shelters-slider">
            {data?.map((shelter) => (
              <ShelterCard key={shelter.id} shelter={shelter} />
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}

function FinalCall() {
  return (
    <section className="sand-background final-call">
      <AnimalsHill />
      <div className="brown-background final-call-text">
        <h2>Хтось із них чекає саме на тебе</h2>
        <Link to="/animals" className="button-light home-button">Знайти свого</Link>
      </div>
    </section>
  );
}
