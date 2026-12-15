import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, Clock, Search, SearchX } from 'lucide-react';
import {
  CATEGORY_ORDER, FOR_TWO, PRICE_LABEL, avatarGradient, etaMinutes, foodVisual, initials, rupee,
} from '../lib/food';
import { AddControl, RatingPill, Skeleton, VegMark } from './ui';

/* ── Screen 1: restaurants ─────────────────────────────────────────────────── */
function RestaurantsScreen({ city, restaurants, loading, error, onSelect, cartRestaurantId }) {
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState('All');

  const cuisines = useMemo(
    () => ['All', ...[...new Set((restaurants || []).map((r) => r.cuisine_primary))].sort()],
    [restaurants],
  );
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (restaurants || [])
      .filter((r) => (cuisine === 'All' || r.cuisine_primary === cuisine))
      .filter((r) => !q || `${r.name} ${r.cuisine_primary} ${r.cuisine_secondary || ''}`.toLowerCase().includes(q))
      .sort((a, b) => b.avg_rating - a.avg_rating);
  }, [restaurants, query, cuisine]);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Step 2</p>
            <h2 className="font-display text-2xl font-bold">Restaurants in {city}</h2>
          </div>
          <span className="whitespace-nowrap pb-1 text-sm text-muted">{restaurants ? `${shown.length} places` : ''}</span>
        </div>

        <div className="relative mt-4">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants or cuisines" aria-label="Search restaurants"
            className="h-11 w-full rounded-2xl border border-line bg-sunken pl-10 pr-4 text-[15px] outline-none transition placeholder:text-faint focus:border-brand-strong focus:bg-white"
          />
        </div>
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6" role="group" aria-label="Filter by cuisine">
          {cuisines.map((c) => (
            <button key={c} type="button" onClick={() => setCuisine(c)} aria-pressed={cuisine === c}
              className={`h-9 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
                cuisine === c ? 'bg-ink text-white' : 'bg-sunken text-muted hover:text-ink'
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-soft mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-4 sm:px-4">
        {loading && Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="mx-2 mb-2.5 h-[84px]" />)}
        {error && <p className="m-4 rounded-2xl bg-brand-soft p-4 text-sm text-brand-strong">Couldn’t load restaurants. {error.message}</p>}
        {!loading && !error && shown.length === 0 && (
          <div className="grid place-items-center gap-2 py-16 text-center text-muted">
            <SearchX size={32} aria-hidden /> <p>No restaurants match your search.</p>
          </div>
        )}
        <ul>
          {shown.map((r) => (
            <li key={r.restaurant_id}>
              <button
                type="button" onClick={() => onSelect(r.restaurant_id)}
                className="group flex w-full items-center gap-4 rounded-2xl px-2.5 py-3 text-left transition hover:bg-sunken"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-bold text-white"
                  style={{ background: avatarGradient(r.restaurant_id) }} aria-hidden>
                  {initials(r.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-base font-bold">{r.name}</span>
                    {r.restaurant_id === cartRestaurantId && (
                      <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-strong">Your cart</span>
                    )}
                  </span>
                  <span className="block truncate text-sm text-muted">
                    {r.cuisine_primary} · {PRICE_LABEL[r.price_range] || '₹₹'} · {rupee(FOR_TWO[r.price_range] || 500)} for two
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <Clock size={12} aria-hidden /> {etaMinutes(r.restaurant_id)} min
                  </span>
                </span>
                <RatingPill rating={r.avg_rating} />
                <ChevronRight size={18} className="text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Screen 2: dishes ──────────────────────────────────────────────────────── */
function DishCard({ item, qty, onAdd, onDec }) {
  const { emoji, gradient } = foodVisual(item);
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative grid h-28 place-items-center" style={{ background: gradient }}>
        <span className="text-5xl drop-shadow-sm" aria-hidden>{emoji}</span>
        <span className="absolute left-3 top-3"><VegMark veg={item.is_veg} /></span>
        <span className="absolute right-3 top-3 rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold text-muted backdrop-blur">
          {item.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <h3 className="line-clamp-2 min-h-[2.5rem] font-sans text-[15px] font-semibold leading-snug">{item.item_name}</h3>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="text-base font-bold tabular-nums">{rupee(item.price)}</span>
          <AddControl compact qty={qty} name={item.item_name} onAdd={onAdd} onDec={onDec} />
        </div>
      </div>
    </article>
  );
}

function MenuScreen({ restaurant, menu, loading, error, isVeg, cart, onBack }) {
  const [category, setCategory] = useState('All');

  const items = useMemo(() => (menu || []).filter((i) => !isVeg || i.is_veg), [menu, isVeg]);
  const categories = useMemo(() => {
    const present = new Set(items.map((i) => i.category));
    return ['All', ...CATEGORY_ORDER.filter((c) => present.has(c))];
  }, [items]);
  // Fall back to "All" if the chosen category disappeared (e.g. switching to veg).
  const active = categories.includes(category) ? category : 'All';
  const shown = active === 'All' ? items : items.filter((i) => i.category === active);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <nav aria-label="Breadcrumb">
          <button type="button" onClick={onBack}
            className="-ml-2 mb-3 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition hover:bg-sunken hover:text-ink">
            <ArrowLeft size={16} aria-hidden /> All restaurants
          </button>
        </nav>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Step 3 · Add dishes</p>
            <h2 className="truncate font-display text-2xl font-bold">{restaurant?.name || 'Menu'}</h2>
            {restaurant && (
              <p className="mt-0.5 text-sm text-muted">
                {restaurant.cuisine_primary} · {PRICE_LABEL[restaurant.price_range]} · {etaMinutes(restaurant.restaurant_id)} min
              </p>
            )}
          </div>
          {restaurant && <RatingPill rating={restaurant.avg_rating} />}
        </div>

        <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6" role="tablist" aria-label="Menu categories">
          {categories.map((c) => {
            const n = c === 'All' ? items.length : items.filter((i) => i.category === c).length;
            return (
              <button key={c} type="button" role="tab" aria-selected={active === c} onClick={() => setCategory(c)}
                className={`h-9 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
                  active === c ? 'bg-ink text-white' : 'bg-sunken text-muted hover:text-ink'
                }`}>
                {c} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="scroll-soft mt-3 min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">
        {loading && (
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 rounded-3xl" />)}
          </div>
        )}
        {error && <p className="rounded-2xl bg-brand-soft p-4 text-sm text-brand-strong">Couldn’t load the menu. {error.message}</p>}
        {!loading && !error && (
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
            {shown.map((item) => (
              <DishCard key={item.item_id} item={item} qty={cart.qtyOf(item.item_id)}
                onAdd={() => cart.add(item, 'menu')} onDec={() => cart.dec(item.item_id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── The tile: two screens that slide into each other ──────────────────────── */
export default function BrowseTile({
  city, restaurantId, restaurantsState, menuState, isVeg, cart, cartRestaurantId, onSelect, onBack,
}) {
  const restaurant = (restaurantsState.data || []).find((r) => r.restaurant_id === restaurantId);
  const onMenu = Boolean(restaurantId);

  return (
    <section className="tile relative h-[600px] overflow-hidden lg:h-full lg:min-h-[500px]" aria-label="Browse restaurants and menu">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={onMenu ? `menu-${restaurantId}` : 'restaurants'}
          className="absolute inset-0"
          initial={{ opacity: 0, x: onMenu ? 36 : -36 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: onMenu ? -36 : 36 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {onMenu ? (
            <MenuScreen
              restaurant={restaurant} menu={menuState.data} loading={menuState.loading} error={menuState.error}
              isVeg={isVeg} cart={cart} onBack={onBack}
            />
          ) : (
            <RestaurantsScreen
              city={city} restaurants={restaurantsState.data} loading={restaurantsState.loading}
              error={restaurantsState.error} onSelect={onSelect} cartRestaurantId={cartRestaurantId}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
