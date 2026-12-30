import "./AnimalsHill.css";

/** Кіт, собака і кролик визирають з-за пагорба. Під ним має йти блок із brown-background. */
export function AnimalsHill() {
  return (
    <>
      <div className="animals-hill" aria-hidden="true">
        <img src="/animals/cat.svg" alt="" />
        <img src="/animals/dog.svg" alt="" className="animals-hill-dog" />
        <img src="/animals/rabbit.svg" alt="" />
      </div>
      <svg
        viewBox="0 0 1280 75"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="animals-hill-ground"
      >
        <path d="M0 75Q640 -75 1280 75Z" />
      </svg>
    </>
  );
}
