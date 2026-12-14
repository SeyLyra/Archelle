"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { QUESTIONS, scoreQuiz } from "@/lib/archetypes";
import { ILLUSTRATIONS, type IllustrationId } from "@/components/Illustrations";

const PROGRESS_KEY = "ba-quiz-progress";
export const RESULT_KEY = "ba-quiz-result";
const ADVANCE_MS = 400;
const READING_MS = 2400;

type Progress = { index: number; answers: (number | null)[] };

const emptyProgress = (): Progress => ({ index: 0, answers: QUESTIONS.map(() => null) });

function loadProgress(): Progress {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as Progress;
    if (p.answers?.length !== QUESTIONS.length || p.index < 0 || p.index >= QUESTIONS.length) {
      return emptyProgress();
    }
    return p;
  } catch {
    return emptyProgress();
  }
}

export function Quiz() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [pending, setPending] = useState<number | null>(null);
  const [phase, setPhase] = useState<"question" | "reading" | "error">("question");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const firstRender = useRef(true);
  const timer = useRef<number | undefined>(undefined);

  // Restore progress if the page was refreshed mid-quiz.
  useEffect(() => {
    setProgress(loadProgress());
    setReady(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      /* private mode: progress simply isn't kept */
    }
  }, [progress, ready]);

  // Move focus to each new question so screen readers announce it.
  useEffect(() => {
    if (!ready) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [progress.index, ready]);

  const { index, answers } = progress;
  const question = QUESTIONS[index];
  const total = QUESTIONS.length;

  function finish(final: number[]) {
    setPhase("reading");
    try {
      const archetype = scoreQuiz(final);
      try {
        const result = JSON.stringify({ answers: final, archetype: archetype.slug, finishedAt: new Date().toISOString() });
        sessionStorage.setItem(RESULT_KEY, result);
        // Also kept in this browser, so her answers (like how red lipstick suits her) still count for a report made later.
        localStorage.setItem(RESULT_KEY, result);
        sessionStorage.removeItem(PROGRESS_KEY);
      } catch {
        /* storage unavailable: result page still works from the URL */
      }
      router.prefetch(`/result/${archetype.slug}`);
      timer.current = window.setTimeout(() => router.push(`/result/${archetype.slug}`), READING_MS);
    } catch {
      setPhase("error");
    }
  }

  function choose(optionIndex: number) {
    if (pending !== null) return;
    const nextAnswers = answers.map((a, i) => (i === index ? optionIndex : a));
    setPending(optionIndex);
    setProgress({ index, answers: nextAnswers });

    timer.current = window.setTimeout(() => {
      setPending(null);
      if (index === total - 1) {
        finish(nextAnswers as number[]);
      } else {
        setProgress({ index: index + 1, answers: nextAnswers });
      }
    }, ADVANCE_MS);
  }

  function goBack() {
    if (pending !== null || index === 0) return;
    setProgress({ index: index - 1, answers });
  }

  function startOver() {
    setProgress(emptyProgress());
    setPhase("question");
  }

  // Radio-group keyboard pattern: arrows move focus, Enter/Space chooses.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const buttons = optionRefs.current.filter(Boolean) as HTMLButtonElement[];
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const next = (current + step + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }

  // Before saved progress is read, show question 1: visitors (and search engines) see the quiz at once.

  if (phase === "reading") {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center" aria-live="polite">
        <p className="fade-in font-serif text-[30px] italic leading-snug">Reading your answers…</p>
        <p className="fade-in mt-1 font-serif text-[30px] italic leading-snug" style={{ ["--delay" as string]: "1000ms" }}>
          finding your archetype…
        </p>
        <div className="mt-10 h-px w-40 overflow-hidden bg-line" aria-hidden="true">
          <div className="reading-line h-full w-1/3 bg-gold" />
        </div>
      </main>
    );
  }

  if (phase === "error") {
    return (
      <main className="mx-auto flex min-h-svh max-w-[560px] flex-col justify-center px-6" role="alert">
        <h1 className="font-serif text-[36px] font-medium leading-tight">Something went wrong.</h1>
        <p className="mt-3 text-[17px] text-taupe">We couldn&apos;t read your answers. Please take the quiz again; it only takes two minutes.</p>
        <button
          type="button"
          onClick={startOver}
          className="mt-8 flex min-h-[52px] items-center justify-center rounded-card bg-gold px-8 font-medium text-espresso"
        >
          Start again
        </button>
      </main>
    );
  }

  const selected = pending ?? answers[index];

  return (
    <div className="flex min-h-svh flex-col">
      {/* Thin gold progress line */}
      <div className="h-[2px] w-full bg-line" aria-hidden="true">
        <div
          className="h-full bg-gold transition-[width] duration-[400ms] ease-out"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <header className="mx-auto grid h-16 w-full max-w-[640px] grid-cols-[48px_1fr_48px] items-center px-3 sm:px-6">
        {index === 0 ? (
          <Link href="/" aria-label="Back to the start" className="flex size-12 items-center justify-center text-taupe hover:text-espresso">
            <BackArrow />
          </Link>
        ) : (
          <button
            type="button"
            onClick={goBack}
            aria-label="Previous question"
            className="flex size-12 items-center justify-center text-taupe hover:text-espresso"
          >
            <BackArrow />
          </button>
        )}
        <p className="label-caps text-center text-gold-deep" aria-live="polite">
          Question {index + 1} of {total}
        </p>
        <span />
      </header>

      <main key={index} className="rise mx-auto w-full max-w-[640px] flex-1 px-6 pt-6 pb-12 sm:pt-12">
        <h1
          ref={headingRef}
          tabIndex={-1}
          id={`prompt-${question.id}`}
          className="font-serif text-[30px] font-medium leading-[1.15] text-balance outline-none sm:text-[36px]"
        >
          {question.prompt}
        </h1>
        {question.note && <p className="mt-3 text-[15px] text-taupe">{question.note}</p>}

        <div
          role="radiogroup"
          aria-labelledby={`prompt-${question.id}`}
          onKeyDown={onKeyDown}
          className={question.layout === "tiles" ? "mt-8 grid grid-cols-2 gap-3 sm:gap-4" : "mt-8 grid gap-3"}
        >
          {question.options.map((option, i) => {
            const isSelected = selected === i;
            const tabbable = selected === null || selected === undefined ? i === 0 : isSelected;
            const common = {
              ref: (el: HTMLButtonElement | null) => {
                optionRefs.current[i] = el;
              },
              type: "button" as const,
              role: "radio",
              "aria-checked": isSelected,
              tabIndex: tabbable ? 0 : -1,
              onClick: () => choose(i),
            };
            const border = isSelected ? "border-gold" : "border-line hover:border-gold/60";

            if (question.layout === "tiles") {
              const Art = option.illustration ? ILLUSTRATIONS[option.illustration as IllustrationId] : null;
              return (
                <button
                  key={option.label}
                  {...common}
                  className={`relative flex flex-col overflow-hidden rounded-card border-[1.5px] bg-ivory text-left transition-colors duration-200 ease-out ${border}`}
                >
                  <span className="flex aspect-[6/5] w-full items-center justify-center bg-cream px-3 py-2">
                    {Art && <Art />}
                  </span>
                  <span className="flex min-h-[64px] items-center px-3 py-3 text-[15px] font-medium leading-snug sm:px-4 sm:text-[16px]">
                    {option.label}
                  </span>
                  {isSelected && (
                    <span className="absolute top-2.5 right-2.5">
                      <Check selected />
                    </span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={option.label}
                {...common}
                className={`flex min-h-[64px] w-full items-center gap-4 rounded-card border-[1.5px] bg-ivory px-5 py-4 text-left transition-colors duration-200 ease-out ${border}`}
              >
                {option.swatches && (
                  <span className="flex shrink-0 flex-col gap-1.5" aria-hidden="true">
                    {option.swatches.map(([hair, skin, eyes], k) => (
                      <ColourChip key={k} hair={hair} skin={skin} eyes={eyes} />
                    ))}
                  </span>
                )}
                <span className="flex-1">
                  <span className="block text-[17px] font-medium leading-snug">{option.label}</span>
                  {option.hint && <span className="mt-0.5 block text-[15px] leading-snug text-taupe">{option.hint}</span>}
                </span>
                <Check selected={isSelected} />
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function Check({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition-[opacity,background-color,border-color] duration-200 ${
        selected ? "border-gold bg-gold text-espresso" : "border-line bg-ivory"
      }`}
    >
      {selected && (
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

function BackArrow() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A colour chip for the contrast question: hair, skin and eye colour side by side, so the contrast shows at a glance. */
function ColourChip({ hair, skin, eyes }: { hair: string; skin: string; eyes: string }) {
  return (
    <span className="flex h-5 w-[66px] overflow-hidden rounded-full border border-espresso/15">
      <span className="flex-1" style={{ backgroundColor: hair }} />
      <span className="flex-1" style={{ backgroundColor: skin }} />
      <span className="flex-1" style={{ backgroundColor: eyes }} />
    </span>
  );
}
