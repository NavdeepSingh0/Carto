import { Minus, Plus, Star } from 'lucide-react';

/** Indian packaged-food convention: green = veg, red = non-veg. */
export function VegMark({ veg, size = 14 }) {
  const color = veg ? 'var(--color-veg)' : 'var(--color-nonveg)';
  return (
    <span
      role="img"
      aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
      style={{ width: size, height: size, borderColor: color }}
      className="inline-flex shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white"
    >
      <span style={{ width: size * 0.5, height: size * 0.5, background: color }} className="rounded-full" />
    </span>
  );
}

export function RatingPill({ rating }) {
  const good = rating >= 4.0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold ${
        good ? 'bg-[#e3f6ea] text-[#17703c]' : 'bg-[#fdf1cf] text-[#8a5a00]'
      }`}
    >
      {rating.toFixed(1)} <Star size={11} fill="currentColor" aria-hidden />
    </span>
  );
}

/** "Add" pill that turns into a − qty + stepper once the item is in the cart. */
export function AddControl({ qty, onAdd, onDec, name, compact = false }) {
  const h = compact ? 'h-9' : 'h-10';
  if (!qty) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add ${name} to cart`}
        className={`${h} inline-flex items-center gap-1.5 rounded-full border border-brand-strong/30 bg-white px-4 text-sm font-semibold text-brand-strong transition hover:bg-brand-strong hover:text-white active:scale-95`}
      >
        <Plus size={16} strokeWidth={2.5} aria-hidden /> Add
      </button>
    );
  }
  return (
    <div className={`${h} inline-flex items-center rounded-full bg-brand-strong text-white`}>
      <button
        type="button"
        onClick={onDec}
        aria-label={`Remove one ${name}`}
        className="grid h-full w-9 place-items-center rounded-full transition hover:bg-black/15 active:scale-90"
      >
        <Minus size={16} strokeWidth={2.5} aria-hidden />
      </button>
      <span className="min-w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{qty}</span>
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add another ${name}`}
        className="grid h-full w-9 place-items-center rounded-full transition hover:bg-black/15 active:scale-90"
      >
        <Plus size={16} strokeWidth={2.5} aria-hidden />
      </button>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`shimmer rounded-xl ${className}`} aria-hidden />;
}
