import { Link } from "react-router-dom";
import { AnimalGrid } from "../components/AnimalGrid";
import { EarCard } from "../components/EarCard";
import { type Head, HeadShape } from "../components/HeadShape";
import { Message } from "../components/Message";
import { Wave } from "../components/Wave";
import { useApi } from "../hooks/useApi";
import type { Shelter } from "../types";

const steps: { title: string; text: string; head: Head; shape: string }[] = [
  {
    title: "Знайди",
    text: "Переглянь каталог або пройди підбір.",
    head: "cat",
    shape: "h-31 w-31 bg-[#ffe0bf] pt-7",
  },
  {
    title: "Познайомся",
    text: "Надішли заявку, і притулок призначить зустріч.",
    head: "dog",
    shape: "h-31 w-33 bg-beige pt-6",
  },
  {
    title: "Забери додому",
    text: "Після схвалення тварина переїжджає до тебе.",
    head: "rabbit",
    shape: "h-39 w-33 bg-[#cfab82] pt-10",
  },
  {
    title: "Розкажи, як справи",
    text: "Додавай фото й короткі звіти про адаптацію.",
    head: "bird",
    shape: "h-33 w-32 bg-[#ffcf9c] pt-7",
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
      <Wave className="text-sand" />
      <div className="bg-sand">
        <div className="container-page grid items-center gap-12 pt-6 pb-10 lg:grid-cols-2">
          <div>
            <h1 className="sm:text-7xl xl:text-[80px]">У кожного серця має бути свій дім</h1>
            <p className="mt-7 max-w-md text-xl sm:text-2xl">
              Познайомся з тваринами з притулків і знайди ту, з якою вам буде добре разом.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 sm:gap-6">
              <Link to="/animals" className="button-light">Знайти свого</Link>
              <Link to="/match" className="button-light">Хто мені підійде?</Link>
            </div>
          </div>
          <HeroAnimals />
        </div>
      </div>
      <Wave className="bg-sand text-white" />
    </section>
  );
}

/** Чотири тварини праворуч на першому екрані. Це малюнки, а не тварини з бази. */
function HeroAnimals() {
  const base = "absolute flex animate-nod items-end justify-center origin-bottom motion-reduce:animate-none";
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[580px]" aria-hidden="true">
      <HeadShape head="dog" className={`${base} top-[23%] left-[12%] aspect-[1.08] w-[65%] bg-beige [--tilt:-2deg]`}>
        <img src="/animals/dog.svg" alt="" className="w-[74%]" />
      </HeadShape>
      <HeadShape head="cat" className={`${base} top-0 left-0 aspect-[.88] w-[31%] bg-[#ffe0bf] [animation-delay:-2s]`}>
        <img src="/animals/cat.svg" alt="" className="w-[74%]" />
      </HeadShape>
      <HeadShape head="rabbit" className={`${base} top-0 right-0 aspect-[.82] w-[34%] bg-[#cfab82] [--tilt:-3deg] [animation-delay:-3s]`}>
        <img src="/animals/rabbit.svg" alt="" className="w-[80%]" />
      </HeadShape>
      <HeadShape head="bird" className={`${base} right-0 bottom-0 aspect-[.94] w-[30%] bg-[#ffcf9c] [animation-delay:-4s]`}>
        <img src="/animals/parrot.svg" alt="" className="w-[78%]" />
      </HeadShape>
    </div>
  );
}

function WaitingAnimals() {
  return (
    <section className="container-page pt-6 pb-16">
      <div className="mb-9 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2>Вони вже чекають на тебе</h2>
        <Link to="/animals" className="text-link">Усі тварини</Link>
      </div>
      <AnimalGrid limit={4} columns={4} />
    </section>
  );
}

function MatchBanner() {
  return (
    <section>
      <Wave className="text-brown" />
      <div className="bg-brown text-white">
        <div className="container-page grid items-center gap-12 py-10 md:grid-cols-[minmax(0,340px)_1fr] md:gap-20">
          <HeadShape
            head="cat"
            className="mx-auto flex aspect-[.9] w-full max-w-[340px] flex-col items-center justify-center bg-sand pt-14 text-brown"
          >
            <span className="text-8xl leading-none font-black">? %</span>
            <span className="mt-2 text-xl font-extrabold">збіг із Муркою</span>
          </HeadShape>
          <div>
            <h2 className="sm:text-6xl">Не вгадуй. Порівняй</h2>
            <p className="mt-5 max-w-lg text-xl sm:text-[22px]/[1.5]">
              Розкажи про житло, вільний час і досвід. Ми порахуємо сумісність із кожною твариною та
              пояснимо, звідки взявся відсоток.
            </p>
            <Link to="/match" className="button-light mt-8">Пройти підбір</Link>
          </div>
        </div>
      </div>
      <Wave className="bg-brown text-white" />
    </section>
  );
}

function Steps() {
  return (
    <section className="container-page pt-6 pb-14">
      <h2>Шлях додому</h2>
      <ol className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="relative">
            <div className="flex h-39 items-end">
              <HeadShape
                head={step.head}
                className={`flex items-center justify-center text-5xl font-black ${step.shape}`}
              >
                {i + 1}
              </HeadShape>
            </div>
            {i < steps.length - 1 && <DottedPath down={i % 2 === 1} />}
            <h3 className="mt-5 text-2xl leading-tight font-black">{step.title}</h3>
            <p className="mt-1.5 max-w-64">{step.text}</p>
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
      className="absolute top-14 -right-8 left-34 hidden h-10 w-[calc(100%-6.5rem)] overflow-visible fill-none stroke-sand stroke-[7] lg:block"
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
  const { data, error } = useApi<Shelter[]>("/shelters");

  return (
    <section>
      <Wave className="text-sand" />
      <div className="bg-sand pt-6 pb-24">
        <div className="container-page">
          <h2>Хто про них дбає</h2>
          {error && <Message>{error}</Message>}
          <div className="mt-9 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {data?.slice(0, 3).map((shelter) => (
              <EarCard key={shelter.id}>
                <h3 className="text-3xl leading-tight font-black">{shelter.name}</h3>
                <p className="mt-1 font-extrabold">{shelter.city}</p>
                <p className="mt-1">{shelter.description}</p>
                <Link to={`/shelters/${shelter.id}`} className="text-link mt-4 inline-block">
                  Переглянути притулок
                </Link>
              </EarCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCall() {
  return (
    <section className="bg-sand text-center">
      <div className="flex items-end justify-center gap-4 sm:gap-8" aria-hidden="true">
        <img src="/animals/cat.svg" alt="" className="-mb-8 w-24 sm:-mb-4 sm:w-34" />
        <img src="/animals/dog.svg" alt="" className="-mb-4 w-32 sm:w-45" />
        <img src="/animals/rabbit.svg" alt="" className="-mb-8 w-24 sm:-mb-4 sm:w-34" />
      </div>
      {/* Пагорб, з-за якого визирають тварини */}
      <svg
        viewBox="0 0 1280 75"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="relative -mb-px block h-10 w-full fill-brown sm:h-19"
      >
        <path d="M0 75Q640 -75 1280 75Z" />
      </svg>
      <div className="bg-brown px-5 pt-3 pb-10 text-white">
        <h2>Хтось із них чекає саме на тебе</h2>
        <Link to="/animals" className="button-light mt-8">Знайти свого</Link>
      </div>
    </section>
  );
}
