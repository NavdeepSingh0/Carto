import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PartyPopper, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { foodVisual, rupee } from '../lib/food';
import { AddControl, VegMark } from './ui';

/** How much of a typical order is already used, in plain words. */
function BudgetMeter({ total, aov }) {
  if (!aov) return null;
  const used = total / aov;
  const left = aov - total;
  const over = left < 0;
  const tone = over ? 'bg-brand-strong' : used > 0.8 ? 'bg-gold' : 'bg-veg';

  return (
    <div className="rounded-2xl bg-sunken p-3.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">Usual order ≈ {rupee(aov)}</span>
        <span className={`font-bold tabular-nums ${over ? 'text-brand-strong' : 'text-[#17703c]'}`}>
          {over ? `${rupee(-left)} over` : `${rupee(left)} room`}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        role="progressbar" aria-label="Share of a typical order used"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(used * 100))}>
        <motion.div className={`h-full rounded-full ${tone}`}
          animate={{ width: `${Math.min(100, used * 100)}%` }} transition={{ type: 'spring', stiffness: 140, damping: 20 }} />
      </div>
      <p className="mt-2 text-xs text-muted">
        The engine uses this room to decide how pricey an add-on it can suggest.
      </p>
    </div>
  );
}

function CartLine({ line, cart }) {
  const { emoji, gradient } = foodVisual(line);
  return (
    <motion.li layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.18 }} className="flex items-center gap-3 py-2.5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl" style={{ background: gradient }} aria-hidden>
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <VegMark veg={line.is_veg} size={12} />
          <span className="truncate text-[15px] font-semibold">{line.item_name}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-sm text-muted">
          <span className="tabular-nums">{rupee(line.price * line.qty)}</span>
          {line.source === 'ai' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3d6] px-2 py-0.5 text-xs font-semibold text-[#9a5b00]">
              <Sparkles size={11} aria-hidden /> AI add-on
            </span>
          )}
        </div>
      </div>
      <AddControl compact qty={line.qty} name={line.item_name} onAdd={() => cart.add(line, line.source)} onDec={() => cart.dec(line.item_id)} />
    </motion.li>
  );
}

function OrderPlaced({ order, onReset }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white p-8 text-center">
      <motion.div initial={{ scale: 0.5, rotate: -12 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        className="grid h-16 w-16 place-items-center rounded-full bg-[#e3f6ea] text-[#17703c]">
        <PartyPopper size={30} aria-hidden />
      </motion.div>
      <h3 className="mt-4 font-display text-2xl font-bold">Order placed (demo)</h3>
      <p className="mt-1 text-sm text-muted">{order.count} item{order.count > 1 ? 's' : ''} · {rupee(order.total)}</p>
      {order.aiTotal > 0 ? (
        <p className="mt-4 rounded-2xl bg-[#fff3d6] px-4 py-3 text-sm font-medium text-[#6e4300]">
          <Sparkles size={14} className="mr-1 inline" aria-hidden />
          AI pairings contributed <strong>{rupee(order.aiTotal)}</strong> ({Math.round((order.aiTotal / order.total) * 100)}% of this order).
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">Tip: add one of the “pairs well” picks to see the uplift.</p>
      )}
      <button type="button" onClick={onReset}
        className="mt-6 h-11 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black active:scale-95">
        Start a new order
      </button>
    </motion.div>
  );
}

export default function CartTile({ cart, aov }) {
  const [order, setOrder] = useState(null);
  const empty = cart.lines.length === 0;

  const checkout = () => setOrder({ total: cart.total, count: cart.count, aiTotal: cart.aiTotal });
  const reset = () => { setOrder(null); cart.clear(); };

  return (
    <section className="tile relative flex min-h-[340px] flex-col overflow-hidden p-5 sm:p-6" aria-labelledby="cart-title">
      <div className="mb-1 flex items-center justify-between">
        <h2 id="cart-title" className="font-display text-xl font-bold">Your cart</h2>
        {!empty && (
          <button type="button" onClick={cart.clear}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted transition hover:bg-sunken hover:text-brand-strong">
            <Trash2 size={14} aria-hidden /> Clear
          </button>
        )}
      </div>

      <div className="scroll-soft -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {empty ? (
          <div className="grid h-full min-h-40 place-items-center text-center">
            <div>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sunken text-faint"><ShoppingBag size={24} aria-hidden /></span>
              <p className="mt-3 font-semibold">Nothing here yet</p>
              <p className="mt-0.5 text-sm text-muted">Pick a restaurant and add a dish to get started.</p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false} mode="popLayout">
              {cart.lines.map((l) => <CartLine key={l.item_id} line={l} cart={cart} />)}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {!empty && (
        <div className="mt-3 space-y-3">
          <BudgetMeter total={cart.total} aov={aov} />
          {cart.aiTotal > 0 && (
            <p className="flex items-center justify-between rounded-2xl bg-[#fff3d6] px-3.5 py-2.5 text-sm font-semibold text-[#6e4300]">
              <span className="inline-flex items-center gap-1.5"><Sparkles size={14} aria-hidden /> Added via AI picks</span>
              <span className="tabular-nums">+{rupee(cart.aiTotal)}</span>
            </p>
          )}
        </div>
      )}

      <button type="button" disabled={empty} onClick={checkout}
        className="mt-4 flex h-13 w-full items-center justify-between rounded-2xl bg-brand-strong px-5 py-3.5 text-base font-bold text-white shadow-[0_10px_24px_-10px_rgba(207,42,57,0.7)] transition hover:bg-[#b82432] active:scale-[0.99] disabled:bg-line disabled:text-faint disabled:shadow-none">
        <span>Proceed to checkout</span>
        <span className="tabular-nums">{empty ? '' : rupee(cart.total)}</span>
      </button>

      <AnimatePresence>{order && <OrderPlaced order={order} onReset={reset} />}</AnimatePresence>
    </section>
  );
}
