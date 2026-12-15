import { useEffect, useRef, useState } from 'react';
import { Check, Info, Utensils, Zap } from 'lucide-react';

const STEPS = ['Pick a persona', 'Choose a restaurant', 'Add dishes', 'See what pairs well'];

function Stepper({ current }) {
  return (
    <ol className="hidden items-center gap-1.5 xl:flex" aria-label="How this demo works">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-1.5" aria-current={active ? 'step' : undefined}>
            <span
              className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-medium transition-colors ${
                active ? 'bg-ink text-white' : done ? 'text-ink' : 'text-muted'
              }`}
            >
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                  active ? 'bg-white text-ink' : done ? 'bg-veg text-white' : 'bg-line text-muted'
                }`}
              >
                {done ? <Check size={13} strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="h-px w-4 bg-line" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function AboutPopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-muted transition hover:text-ink"
      >
        <Info size={16} aria-hidden /> <span className="hidden sm:inline">Synthetic demo</span>
      </button>
      {open && (
        <div role="dialog" aria-label="About this demo"
          className="absolute right-0 top-12 z-30 w-[min(360px,90vw)] rounded-2xl border border-line bg-white p-4 text-sm leading-relaxed text-muted shadow-lift">
          <p className="mb-1 font-display text-base font-bold text-ink">A reference prototype</p>
          This is a conceptual demo of the CSAO recommendation system, built on a synthetic dataset
          (1,000 users · 500 restaurants · 9,114 items). It is <strong className="text-ink">not Zomato’s production
          infrastructure</strong>, and every user, restaurant and order is generated.
          <a className="mt-2 block font-semibold text-brand-strong underline" target="_blank" rel="noreferrer"
            href="https://kaggle.com/datasets/navdeepdhunna/csao-dataset-2">View the dataset on Kaggle</a>
        </div>
      )}
    </div>
  );
}

export default function Header({ step, latencyMs }) {
  return (
    <header className="mx-auto flex w-full max-w-[1480px] items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-strong text-white shadow-[0_8px_20px_-6px_rgba(207,42,57,0.55)]">
          <Utensils size={22} strokeWidth={2.4} aria-hidden />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-2xl font-extrabold">Carto</h1>
          <p className="hidden text-xs font-medium text-muted sm:block">Cart Super Add-On · recommendation demo</p>
        </div>
      </div>

      <Stepper current={step} />

      <div className="flex items-center gap-2">
        {latencyMs != null && (
          <span className="flex h-10 items-center gap-1.5 rounded-full bg-[#e3f6ea] px-4 text-sm font-bold text-[#17703c]"
            title="Server-side time for the last recommendation request (target: under 100ms)">
            <Zap size={15} fill="currentColor" aria-hidden /> {Math.round(latencyMs)} ms
          </span>
        )}
        <AboutPopover />
      </div>
    </header>
  );
}
