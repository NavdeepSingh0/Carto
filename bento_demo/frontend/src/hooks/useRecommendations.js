import { useEffect, useMemo, useState } from 'react';
import { api, isAbort } from '../lib/api';

/**
 * Fetches recommendations for the current cart.
 *  - debounced, and the previous request is aborted → no out-of-order overwrites
 *  - keeps the previous picks on screen while refreshing (stale-while-revalidate)
 *    but never shows picks that belong to a different restaurant
 * status: 'idle' | 'loading' | 'ok' | 'error'
 */
export function useRecommendations({ restaurantId, cartIds, profile }) {
  const active = Boolean(restaurantId) && cartIds.length > 0;
  const key = JSON.stringify([restaurantId, cartIds, profile]);
  const request = useMemo(() => JSON.parse(key), [key]);

  const [result, setResult] = useState({ key: null, restaurantId: null, data: null, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const [rid, ids, prof] = request;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await api('/api/recommend', {
          method: 'POST',
          body: { restaurant_id: rid, cart_item_ids: ids, profile: prof },
          signal: ctrl.signal,
        });
        setResult({ key, restaurantId: rid, data, error: null });
      } catch (error) {
        if (!isAbort(error)) setResult((r) => ({ ...r, key, error }));
      }
    }, 120);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [active, key, request, nonce]);

  let status = 'idle';
  if (active) {
    if (result.key === key) status = result.error ? 'error' : 'ok';
    else status = 'loading';
  }
  const sameRestaurant = result.restaurantId === restaurantId;
  return {
    status,
    data: active && sameRestaurant ? result.data : null,
    error: status === 'error' ? result.error : null,
    retry: () => setNonce((n) => n + 1),
  };
}
