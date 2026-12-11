"use client";

import { useState } from "react";
import { ARCHETYPES } from "@/lib/archetypes";

/** A slow horizontal strip of the 12 archetype names (DESIGN.md §6.1). */
export function NameStrip() {
  const [paused, setPaused] = useState(false);
  const names = ARCHETYPES.map((a) => a.title);

  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4 motion-reduce:px-4"
    >
      {names.map((name) => (
        <li key={name} className="group flex items-center">
          <span className="whitespace-nowrap px-6 font-serif text-[30px] italic leading-none text-espresso sm:text-[40px]">
            {name}
          </span>
          <span aria-hidden="true" className="size-[5px] rounded-full bg-gold motion-reduce:group-last:hidden" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="strip" data-paused={paused}>
      <h2 className="sr-only">The 12 archetypes</h2>
      <div
        className="overflow-hidden border-y border-line py-7"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="strip-track flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4">
          {row(false)}
          <div className="contents motion-reduce:hidden">{row(true)}</div>
        </div>
      </div>
      <div className="mx-6 mt-3 flex justify-end motion-reduce:hidden sm:mx-12">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="label-caps min-h-[44px] px-2 text-taupe underline-offset-4 hover:text-espresso hover:underline"
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    </div>
  );
}
