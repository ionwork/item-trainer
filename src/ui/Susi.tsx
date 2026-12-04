import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { compare, type SusiStep } from "../engine/susi";

interface Question {
  title: string;
  min: number;
  max: number;
  step: number;
  start: number;
  target: number;
  unit: string;
  digits: number;
}

const QUESTIONS: Record<SusiStep, Question> = {
  funny: {
    title: "Wie funny fandest du das?",
    min: 1,
    max: 10,
    step: 0.1,
    start: 5,
    target: 6.7,
    unit: "/ 10",
    digits: 1,
  },
  man: {
    title: "Wie groß muss ein Mann mindestens sein, um ein Mann zu sein?",
    min: 1.5,
    max: 2.1,
    step: 0.01,
    start: 1.7,
    target: 1.8,
    unit: "m",
    digits: 2,
  },
  alex: {
    title: "Größe vom Alex",
    min: 1.5,
    max: 2.1,
    step: 0.01,
    start: 1.7,
    target: 1.75,
    unit: "m",
    digits: 2,
  },
};

/** Clicks needed when Susi sets the bar above 1,80: accepted, but she has to earn it. */
const EXTRA_CLICKS = 10;

const fmt = (v: number, digits: number) => v.toFixed(digits).replace(".", ",");

export function SusiScreen({
  step,
  onStep,
  onFail,
  onDone,
}: {
  step: SusiStep;
  onStep: (s: SusiStep) => void;
  onFail: () => void;
  onDone: () => void;
}) {
  const q = QUESTIONS[step];
  const [value, setValue] = useState(q.start);
  const [clicks, setClicks] = useState(0);
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const [warn, setWarn] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const say = (text: string) => setToast({ text, n: (toast?.n ?? 0) + 1 });
  const set = (v: number) => {
    setValue(Math.min(q.max, Math.max(q.min, Math.round(v / q.step) * q.step)));
    setClicks(0);
  };

  const next = () => {
    const c = compare(value, q.target);
    if (step === "funny") return c === 0 ? onStep("man") : onFail();
    if (step === "man") {
      if (c < 0) return say("girl sybau be honest");
      if (c === 0) return onStep("alex");
      const left = EXTRA_CLICKS - clicks - 1;
      if (left <= 0) return onStep("alex");
      setClicks(clicks + 1);
      return say(`Akzeptiert. Noch ${left}× klicken`);
    }
    if (c > 0) return say("girl please stop playin");
    if (c < 0) return say("ok so klein ist er auch nicht");
    setWarn(true);
  };

  const left =
    step === "man" && compare(value, q.target) > 0 ? EXTRA_CLICKS - clicks : 0;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-8 py-10 text-center [animation:card-in_500ms_cubic-bezier(.2,.8,.2,1)_both] sm:py-16">
      <span className="text-xs font-semibold uppercase tracking-[0.32em] text-accent">
        Susi
      </span>
      <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
        {q.title}
      </h1>
      <div className="w-full rounded-[var(--radius-outer)] bg-surface p-6">
        <div className="num text-5xl font-bold text-accent sm:text-6xl">
          {fmt(value, q.digits)}{" "}
          <span className="text-xl text-muted">{q.unit}</span>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            aria-label="Weniger"
            onClick={() => set(value - q.step)}
            className="h-10 w-10 shrink-0 rounded-[var(--radius-inner)] bg-surface-2 text-xl hover:bg-line"
          >
            −
          </button>
          <input
            type="range"
            min={q.min}
            max={q.max}
            step={q.step}
            value={value}
            onChange={(e) => set(Number(e.target.value))}
            aria-label={q.title}
            className="h-2 w-full cursor-pointer accent-accent"
          />
          <button
            type="button"
            aria-label="Mehr"
            onClick={() => set(value + q.step)}
            className="h-10 w-10 shrink-0 rounded-[var(--radius-inner)] bg-surface-2 text-xl hover:bg-line"
          >
            +
          </button>
        </div>
        <div className="num mt-2 flex justify-between text-xs text-muted">
          <span>{fmt(q.min, q.digits)}</span>
          <span>{fmt(q.max, q.digits)}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={next}
        className="rounded-[var(--radius-inner)] bg-accent px-8 py-3 font-semibold text-accent-ink transition hover:brightness-110 active:scale-95"
      >
        Weiter
        {left > 0 && clicks > 0 && <span className="num"> ({left}×)</span>}
      </button>
      {warn &&
        createPortal(
          <div
            role="alertdialog"
            aria-modal
            aria-labelledby="susi-warn"
            className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-sm [animation:rise_200ms_ease-out_both]"
          >
            <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-[var(--radius-outer)] bg-surface p-6 [animation:card-in_400ms_cubic-bezier(.2,.8,.2,1)_both,glow_1.6s_ease-in-out_infinite]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-2xl font-black text-accent [animation:glow_1.6s_ease-in-out_infinite]">
                !
              </span>
              <h2
                id="susi-warn"
                className="gold-text text-2xl font-black uppercase tracking-wide [animation:shimmer_2.4s_linear_infinite]"
              >
                Warnung
              </h2>
              <p className="text-lg font-semibold">
                Sicher, dass du weiter willst?
              </p>
              <p className="text-muted">
                Laut deinen aktuellen Einstellungen wird Alex{" "}
                <span className="font-semibold text-text">
                  nicht als Mann gezählt
                </span>
                . Das ist echt heavy, aber mach wie du meinst.
              </p>
              <div className="mt-2 flex w-full gap-3">
                <button
                  type="button"
                  onClick={() => setWarn(false)}
                  className="flex-1 rounded-[var(--radius-inner)] bg-surface-2 px-4 py-3 hover:bg-line"
                >
                  Abbrechen
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={onDone}
                  className="flex-1 rounded-[var(--radius-inner)] bg-accent px-4 py-3 font-semibold text-accent-ink transition hover:brightness-110 active:scale-95"
                >
                  Ja, weiter
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
      {toast &&
        createPortal(
          <div
            key={toast.n}
            role="status"
            className="pointer-events-none fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-[var(--radius-inner)] bg-surface-2 px-4 py-3 font-semibold shadow-[0_0_0_1px_var(--color-accent),0_12px_40px_-8px_rgb(0_0_0/0.6)] [animation:card-in_300ms_cubic-bezier(.2,.8,.2,1)_both]"
          >
            {toast.text}
          </div>,
          document.body,
        )}
    </div>
  );
}
