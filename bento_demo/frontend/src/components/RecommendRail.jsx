import { AnimatePresence, motion } from 'framer-motion';
import { Check, RefreshCw, Sparkles, WifiOff } from 'lucide-react';
import { foodVisual, nodeInfo, rupee } from '../lib/food';
import { Skeleton, VegMark } from './ui';

function PickCard({ rec, index, qty, onAdd }) {
  const { emoji, gradient } = foodVisual(rec);
  const node = nodeInfo(rec.hexagon_node);
  const match = Math.min(99, Math.round((rec.score || 0) * 100));
  const added = qty > 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 220, damping: 22 }}
      className="flex w-[188px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-lift sm:w-auto"
    >
      <div className="relative grid h-28 place-items-center" style={{ background: gradient }}>
        <span className="text-5xl drop-shadow-sm" aria-hidden>{emoji}</span>
        <span className="absolute left-3 top-3"><VegMark veg={rec.is_veg} /></span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/85 px-2 py-0.5 text-xs font-bold text-white backdrop-blur"
          title="Model score for this item, given your cart and persona">
          {match}% match
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
          style={{ background: node.soft, color: node.hue }} title={node.detail}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: node.hue }} aria-hidden /> {node.label}
        </span>
        <h3 className="line-clamp-2 min-h-[2.5rem] font-sans text-[15px] font-semibold leading-snug">{rec.item_name}</h3>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-base font-bold tabular-nums">{rupee(rec.price)}</span>
          <button type="button" onClick={onAdd}
            aria-label={added ? `${rec.item_name}: ${qty} in cart, add another` : `Add ${rec.item_name} to cart`}
            className={`grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-bold transition active:scale-90 ${
              added ? 'bg-[#e3f6ea] text-[#17703c]' : 'bg-brand-strong text-white hover:bg-[#b82432]'
            }`}>
            {added ? <span className="inline-flex items-center gap-1"><Check size={15} strokeWidth={3} aria-hidden /> {qty}</span> : '+'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function Placeholder({ status, error, onRetry, hasCart, noResults }) {
  if (status === 'error') {
    return (
      <div className="grid place-items-center gap-3 rounded-3xl bg-brand-soft px-6 py-10 text-center">
        <WifiOff size={28} className="text-brand-strong" aria-hidden />
        <p className="font-semibold">Couldn’t fetch recommendations</p>
        <p className="max-w-md text-sm text-muted">{error?.message || 'The server did not respond.'}</p>
        <button type="button" onClick={onRetry}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-black">
          <RefreshCw size={15} aria-hidden /> Try again
        </button>
      </div>
    );
  }
  return (
    <div className="relative">
      {/* ghost cards so the tile keeps its shape and hints at what's coming */}
      <div className="grid grid-cols-2 gap-4 opacity-60 md:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className={`rounded-3xl border border-dashed border-line p-3.5 ${i === 2 || i === 3 ? 'hidden md:block' : i === 4 ? 'hidden xl:block' : ''}`}>
            <Skeleton className="h-28 rounded-2xl" /><Skeleton className="mt-3 h-5 w-24 rounded-full" /><Skeleton className="mt-3 h-4 w-3/4" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <p className="rounded-2xl bg-white/95 px-5 py-3 text-center text-[15px] font-semibold shadow-sm">
          {noResults ? 'No add-ons to suggest for this cart.' : hasCart ? 'Finding what pairs well…' : 'Add a dish and the engine will suggest what goes with it.'}
        </p>
      </div>
    </div>
  );
}

export default function RecommendRail({ recs, status, error, onRetry, cart, onAddRec, nodesUsed }) {
  const refreshing = status === 'loading' && recs.length > 0;
  const showCards = recs.length > 0 && status !== 'error';

  return (
    <section className="tile p-5 sm:p-6" aria-labelledby="rail-title" aria-busy={status === 'loading'}>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 id="rail-title" className="font-display text-xl font-bold sm:text-2xl">Pairs well with your order</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#f7c04a] to-[#f59e4b] px-2.5 py-1 text-xs font-bold text-[#3b2400]">
          <Sparkles size={12} aria-hidden /> AI picks
        </span>
        {refreshing && <span className="inline-flex items-center gap-1.5 text-sm text-muted"><RefreshCw size={13} className="animate-spin" aria-hidden /> Updating…</span>}
        {showCards && !refreshing && nodesUsed > 0 && (
          <span className="text-sm text-muted">Chosen from {nodesUsed} candidate source{nodesUsed > 1 ? 's' : ''}, ranked by LightGBM</span>
        )}
      </div>

      {showCards ? (
        <div className={`no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-1 transition-opacity sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 xl:grid-cols-5 ${refreshing ? 'opacity-60' : ''}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {recs.map((rec, i) => (
              <PickCard key={rec.item_id} rec={rec} index={i} qty={cart.qtyOf(rec.item_id)} onAdd={() => onAddRec(rec)} />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Placeholder status={status} error={error} onRetry={onRetry}
          hasCart={cart.lines.length > 0} noResults={status === 'ok' && recs.length === 0} />
      )}
    </section>
  );
}
