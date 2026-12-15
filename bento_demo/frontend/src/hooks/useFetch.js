import { useEffect, useState } from 'react';
import { api, isAbort } from '../lib/api';

/**
 * GET `path` whenever it changes. Pass null to stay idle.
 * Responses for an old path are never returned, and in-flight requests are aborted,
 * so a slow reply can't overwrite a newer one.
 */
export function useFetch(path) {
  const [state, setState] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    if (!path) return undefined;
    const ctrl = new AbortController();
    api(path, { signal: ctrl.signal })
      .then((data) => setState({ path, data, error: null }))
      .catch((error) => { if (!isAbort(error)) setState({ path, data: null, error }); });
    return () => ctrl.abort();
  }, [path]);

  const current = state.path === path;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: Boolean(path) && !current,
  };
}
