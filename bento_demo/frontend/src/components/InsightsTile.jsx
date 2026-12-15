import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Cpu, Terminal, Zap } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { featureLabel, nodeInfo } from '../lib/food';

function groupByNode(recs) {
  const groups = [];
  for (const r of recs) {
    const g = groups.find((x) => x.node === r.hexagon_node);
    if (g) g.items.push(r.item_name); else groups.push({ node: r.hexagon_node, items: [r.item_name] });
  }
  return groups;
}

export default function InsightsTile({ recs, latencyMs, engineLog }) {
  const importance = useFetch('/api/model/importance?top=6');
  const [showLog, setShowLog] = useState(false);
  const groups = groupByNode(recs);
  const overBudget = latencyMs != null && latencyMs >= 100;

  return (
    <section className="tile p-5 sm:p-6" aria-labelledby="insights-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-white"><Cpu size={18} aria-hidden /></span>
          <div>
            <h2 id="insights-title" className="font-display text-xl font-bold leading-tight">Under the hood</h2>
            <p className="text-sm text-muted">Why these picks, and what the model looks at.</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 rounded-2xl px-4 py-2 ${overBudget ? 'bg-brand-soft' : 'bg-[#e3f6ea]'}`}
          title="Whole request: candidates → features → LightGBM → ranking. Budget is 100 ms.">
          <Zap size={16} fill="currentColor" className={overBudget ? 'text-brand-strong' : 'text-[#17703c]'} aria-hidden />
          <span className="font-display text-2xl font-extrabold tabular-nums">{latencyMs != null ? Math.round(latencyMs) : '–'}</span>
          <span className="text-sm font-semibold text-muted">ms · budget 100</span>
        </div>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <p className="eyebrow mb-2.5">Where the picks came from</p>
          {groups.length === 0 ? (
            <p className="rounded-2xl bg-sunken p-4 text-sm leading-relaxed text-muted">
              Add a dish to the cart. Six candidate generators each propose items; this lists which one proposed each pick.
            </p>
          ) : (
            <ul className="space-y-2">
              {groups.map((g) => {
                const n = nodeInfo(g.node);
                return (
                  <li key={g.node} className="rounded-2xl border border-line px-3.5 py-2.5" style={{ borderLeft: `4px solid ${n.hue}` }}>
                    <p className="text-sm font-bold" style={{ color: n.hue }}>{n.label}</p>
                    <p className="text-sm text-muted">{n.detail}</p>
                    <p className="mt-0.5 text-sm font-semibold">{g.items.join(' · ')}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <p className="eyebrow mb-2.5">What the ranking model weighs</p>
          {importance.loading && <div className="shimmer h-40 rounded-2xl" />}
          {importance.error && <p className="text-sm text-muted">Model details are unavailable right now.</p>}
          {importance.data && (
            <ul className="space-y-3">
              {importance.data.map((f, i) => (
                <li key={f.feature}>
                  <div className="mb-1 flex justify-between gap-2 text-sm">
                    <span className="font-medium">{featureLabel(f.feature)}</span>
                    <span className="tabular-nums text-muted">{Math.round(f.importance * 100)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-line">
                    <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }}
                      animate={{ width: `${Math.max(2, f.importance * 100)}%` }} transition={{ delay: i * 0.05, duration: 0.5 }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2.5 text-xs text-muted">Share of the top feature’s total split gain, read from the loaded LightGBM model.</p>
        </div>
      </div>

      {engineLog.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <button type="button" onClick={() => setShowLog((s) => !s)} aria-expanded={showLog}
            className="flex w-full items-center gap-2 text-left">
            <Terminal size={14} className="text-muted" aria-hidden />
            <span className="eyebrow">Engine log</span>
            <ChevronDown size={15} className={`ml-auto text-muted transition-transform ${showLog ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {showLog && (
              <motion.pre initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                className="scroll-soft mt-3 max-h-72 overflow-auto rounded-2xl bg-night p-4 font-mono text-xs leading-relaxed text-[#cfd3dc]">
                {engineLog.join('\n')}
              </motion.pre>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
