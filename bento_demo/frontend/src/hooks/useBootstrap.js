import { useEffect, useState } from 'react';
import { api, isAbort } from '../lib/api';

const WAKE_NOTICE_MS = 3500;   // show "server is waking up" after this long
const RETRY_MS = 3000;
const MAX_ATTEMPTS = 20;       // ~60s, enough for a Render free-tier cold start

/**
 * Loads cities + sample users once, retrying while the backend wakes up.
 * status: 'loading' | 'waking' | 'ready' | 'error'
 */
export function useBootstrap() {
  const [state, setState] = useState({ status: 'loading', cities: [], profiles: [] });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let retryTimer;
    const ctrl = new AbortController();
    const wakeTimer = setTimeout(
      () => setState((s) => (s.status === 'loading' ? { ...s, status: 'waking' } : s)),
      WAKE_NOTICE_MS,
    );

    async function load(attempt) {
      try {
        const [cities, profiles] = await Promise.all([
          api('/api/cities', { signal: ctrl.signal }),
          api('/api/profiles', { signal: ctrl.signal }),
        ]);
        if (!cancelled) setState({ status: 'ready', cities, profiles });
      } catch (e) {
        if (cancelled || isAbort(e)) return;
        if (attempt >= MAX_ATTEMPTS) {
          setState((s) => ({ ...s, status: 'error' }));
          return;
        }
        setState((s) => (s.status === 'ready' ? s : { ...s, status: attempt >= 1 ? 'waking' : s.status }));
        retryTimer = setTimeout(() => load(attempt + 1), RETRY_MS);
      }
    }
    load(0);

    return () => {
      cancelled = true;
      clearTimeout(wakeTimer);
      clearTimeout(retryTimer);
      ctrl.abort();
    };
  }, [nonce]);

  const retry = () => { setState({ status: 'loading', cities: [], profiles: [] }); setNonce((n) => n + 1); };
  return { ...state, retry };
}
