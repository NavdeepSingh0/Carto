import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, ServerCrash } from 'lucide-react';
import Header from './components/Header';
import SetupTile from './components/SetupTile';
import BrowseTile from './components/BrowseTile';
import CartTile from './components/CartTile';
import RecommendRail from './components/RecommendRail';
import ShowcaseTile from './components/ShowcaseTile';
import InsightsTile from './components/InsightsTile';
import { useBootstrap } from './hooks/useBootstrap';
import { useCart } from './hooks/useCart';
import { useFetch } from './hooks/useFetch';
import { useRecommendations } from './hooks/useRecommendations';

function ServerBanner({ status, onRetry }) {
  if (status === 'ready' || status === 'loading') return null;
  const failed = status === 'error';
  return (
    <div role="status"
      className={`mx-auto mt-4 flex w-full max-w-[1480px] items-center gap-3 rounded-2xl px-5 py-3.5 text-sm ${
        failed ? 'bg-brand-soft text-brand-strong' : 'bg-[#fff3d6] text-[#6e4300]'
      }`}>
      {failed ? <ServerCrash size={18} aria-hidden /> : <Loader2 size={18} className="animate-spin" aria-hidden />}
      <p className="flex-1">
        {failed
          ? 'The demo server isn’t responding.'
          : <><strong>The demo server is waking up.</strong> Free hosting can take up to a minute on the first visit — retrying automatically.</>}
      </p>
      {failed && (
        <button type="button" onClick={onRetry} className="h-9 rounded-full bg-ink px-4 font-semibold text-white">Retry</button>
      )}
    </div>
  );
}

function Toast({ toast }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.p key={toast.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-lift">
            {toast.msg}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const boot = useBootstrap();
  const ready = boot.status === 'ready';

  // ── who is ordering ──
  const [cityChoice, setCityChoice] = useState(null);
  const [segment, setSegment] = useState('mid');
  const [isVeg, setIsVeg] = useState(false);
  const [mealTime, setMealTime] = useState('dinner');
  const city = cityChoice ?? (boot.cities.includes('Mumbai') ? 'Mumbai' : boot.cities[0] ?? 'Mumbai');
  const persona = boot.profiles.find((p) => p.city === city && p.segment === segment);

  // ── where / what ──
  const [restaurantId, setRestaurantId] = useState(null);   // restaurant being browsed
  const [cartRid, setCartRid] = useState(null);             // restaurant the cart belongs to
  const cart = useCart();
  const cartRestaurantId = cart.lines.length ? cartRid : null;

  const restaurants = useFetch(ready ? `/api/restaurants?city=${encodeURIComponent(city)}` : null);
  const menu = useFetch(restaurantId ? `/api/menu/${restaurantId}` : null);
  const restaurantsState = { ...restaurants, loading: !ready || restaurants.loading };

  // ── recommendations for the cart ──
  const profile = useMemo(
    () => ({ segment, is_veg: isVeg, city, meal_time: mealTime, user_id: persona?.user_id ?? null }),
    [segment, isVeg, city, mealTime, persona?.user_id],
  );
  const cartIds = useMemo(() => cart.lines.map((l) => l.item_id), [cart.lines]);
  const recs = useRecommendations({ restaurantId: cartRestaurantId, cartIds, profile });
  const picks = recs.data?.recommendations ?? [];
  const nodesUsed = new Set(picks.map((r) => r.hexagon_node)).size;

  // ── tiny toast ──
  const [toast, setToast] = useState(null);
  const notify = useCallback((msg) => setToast({ id: Date.now(), msg }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  // ── handlers: the rules of the demo live here ──
  const changeCity = (c) => {
    if (c === city) return;
    if (cart.lines.length) { cart.clear(); notify(`Cart cleared — switched to ${c}.`); }
    setCityChoice(c);
    setRestaurantId(null);
  };

  const changeVeg = (v) => {
    setIsVeg(v);
    if (v) {
      const dropped = cart.lines.filter((l) => !l.is_veg).length;
      if (dropped) { cart.keepVeg(); notify(`Removed ${dropped} non-veg item${dropped > 1 ? 's' : ''} from your cart.`); }
    }
  };

  const selectRestaurant = (id) => {
    if (cart.lines.length && id !== cartRid) { cart.clear(); notify('Cart cleared — one restaurant per order.'); }
    setRestaurantId(id);
  };

  // Remember which restaurant the cart belongs to when its first item goes in.
  const browseCart = useMemo(() => ({
    ...cart,
    add: (item, source) => { if (!cart.lines.length) setCartRid(restaurantId); cart.add(item, source); },
  }), [cart, restaurantId]);

  const step = cart.lines.length ? 3 : restaurantId ? 2 : 1;

  return (
    <div className="min-h-screen px-4 pb-16 pt-5 sm:px-6 lg:px-8">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
      <Header step={step} latencyMs={recs.data?.latency_ms ?? null} />
      <ServerBanner status={boot.status} onRetry={boot.retry} />

      {/* Bento grid: three rows × two columns on desktop; one column in reading order on mobile. */}
      <main id="main" className="mx-auto mt-6 grid w-full max-w-[1480px] grid-cols-1 gap-5 lg:grid-cols-12 lg:[&>div>section]:h-full">
        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1">
          <SetupTile
            cities={boot.cities} profiles={boot.profiles}
            city={city} segment={segment} isVeg={isVeg} mealTime={mealTime}
            onCity={changeCity} onSegment={setSegment} onVeg={changeVeg} onMeal={setMealTime}
          />
        </div>

        <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1">
          <BrowseTile
            city={city} restaurantId={restaurantId}
            restaurantsState={restaurantsState} menuState={menu}
            isVeg={isVeg} cart={browseCart} cartRestaurantId={cartRestaurantId}
            onSelect={selectRestaurant} onBack={() => setRestaurantId(null)}
          />
        </div>

        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-2">
          <CartTile cart={cart} aov={persona?.historical_aov ?? recs.data?.user_aov ?? null} />
        </div>

        <div className="lg:col-span-8 lg:col-start-5 lg:row-start-2">
          <RecommendRail
            recs={picks} status={recs.status} error={recs.error} onRetry={recs.retry}
            cart={cart} onAddRec={(rec) => cart.add(rec, 'ai')} nodesUsed={nodesUsed}
          />
        </div>

        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-3">
          <ShowcaseTile />
        </div>

        <div className="lg:col-span-8 lg:col-start-5 lg:row-start-3">
          <InsightsTile recs={picks} latencyMs={recs.data?.latency_ms ?? null} engineLog={recs.data?.engine_log ?? []} />
        </div>
      </main>

      <Toast toast={toast} />
    </div>
  );
}
