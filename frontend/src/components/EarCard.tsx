import type { ReactNode } from "react";

function Ear({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 98 112"
      aria-hidden="true"
      className={`h-28 w-[98px] shrink-0 fill-current ${flipped ? "-scale-x-100" : ""}`}
    >
      <path d="M0 112C0 68 8 28 16 12C22 0 36 -1 46 8L98 54V112Z" />
    </svg>
  );
}

/** Картка з котячими вушками. Розтягується під будь-який вміст. */
export function EarCard({ className = "text-white", children }: { className?: string; children: ReactNode }) {
  return (
    <div className="relative isolate h-full">
      <div className={`absolute inset-0 -z-10 flex flex-col ${className}`}>
        <div className="flex">
          <Ear />
          <div className="-mx-px mt-[54px] flex-1 bg-current" />
          <Ear flipped />
        </div>
        <div className="-mt-px flex-1 rounded-b-[52px] bg-current" />
      </div>
      <div className="px-9 pt-21 pb-14">{children}</div>
    </div>
  );
}
