import type { ReactNode } from "react";
import "./HeadShape.css";

export type Head = "cat" | "dog" | "rabbit" | "bird";

// Силуети голів. Координати від 0 до 1, тому фігура підлаштовується під будь-який розмір.
const paths: Record<Head, string> = {
  cat: "M.12 .5C.09 .35 .08 .15 .11 .05 .12 0 .18 -.01 .22 .03L.38 .16C.46 .14 .54 .14 .62 .16L.78 .03C.82 -.01 .88 0 .89 .05 .92 .15 .91 .35 .88 .5 1.03 .8 .8 1 .5 1 .2 1 -.03 .8 .12 .5Z",
  dog: "M.5 .04C.62 .04 .7 .06 .76 .1 .9 .03 1 .2 1 .42 1 .6 .95 .7 .87 .67 .87 .89 .7 1 .5 1 .3 1 .13 .89 .13 .67 .05 .7 0 .6 0 .42 0 .2 .1 .03 .24 .1 .3 .06 .38 .04 .5 .04Z",
  rabbit:
    "M.27 .4C.16 .28 .16 .04 .26 .01 .36 -.02 .43 .17 .44 .32 .48 .31 .52 .31 .56 .32 .57 .17 .64 -.02 .74 .01 .84 .04 .84 .28 .73 .4 .9 .5 .97 .62 .95 .74 .92 .92 .72 1 .5 1 .28 1 .08 .92 .05 .74 .03 .62 .1 .5 .27 .4Z",
  bird: "M.44 .14C.39 .05 .45 -.01 .53 .01 .5 .04 .52 .07 .56 .08 .6 .03 .67 .04 .69 .09 .65 .09 .62 .12 .63 .15 .86 .2 .99 .4 .97 .6 .94 .86 .73 1 .5 1 .27 1 .06 .86 .03 .6 .01 .36 .2 .16 .44 .14Z",
};

/** Описи силуетів для браузера. Достатньо додати один раз на сторінку (є в Layout). */
export function HeadShapeDefs() {
  return (
    <svg width="0" height="0" className="head-shape-defs" aria-hidden="true">
      <defs>
        {Object.entries(paths).map(([head, d]) => (
          <clipPath key={head} id={`head-${head}`} clipPathUnits="objectBoundingBox">
            <path d={d} />
          </clipPath>
        ))}
      </defs>
    </svg>
  );
}

interface Props {
  head: Head;
  /** Розмір і колір задає клас із CSS-файлу сторінки */
  className?: string;
  children?: ReactNode;
}

/** Блок у формі голови тварини: логотип, перший екран, кроки, відсоток. */
export function HeadShape({ head, className = "", children }: Props) {
  return (
    <div className={className} style={{ clipPath: `url(#head-${head})` }}>
      {children}
    </div>
  );
}
