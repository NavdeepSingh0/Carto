import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Search } from 'lucide-react';
import { rupee } from '../lib/food';
import { VegMark } from './ui';

const PERSONAS = [
  { key: 'budget', label: 'Budget', emoji: '🪙', hint: 'Watches every rupee' },
  { key: 'mid', label: 'Everyday', emoji: '🍽️', hint: 'Balanced orders' },
  { key: 'premium', label: 'Premium', emoji: '👑', hint: 'Happy to splurge' },
];

const MEALS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'snacks', label: 'Snacks' },
  { key: 'dinner', label: 'Dinner' },
];

function CityPicker({ cities, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const matches = cities.filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const choose = (c) => { onChange(c); setOpen(false); setQuery(''); };

  return (
    <div className="relative" ref={ref}>
      <label htmlFor="city-search" className="eyebrow mb-2 block">City</label>
      <div className="relative">
        <MapPin size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-strong" aria-hidden />
        <input
          id="city-search"
          role="combobox"
          aria-expanded={open}
          aria-controls="city-options"
          aria-autocomplete="list"
          autoComplete="off"
          value={open ? query : value}
          placeholder="Search your city"
          onFocus={() => { setOpen(true); setQuery(''); }}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key === 'Enter' && matches[0]) { e.preventDefault(); choose(matches[0]); }
          }}
          className="h-12 w-full rounded-2xl border border-line bg-sunken pl-10 pr-10 text-[15px] font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-faint focus:border-brand-strong focus:bg-white"
        />
        {open
          ? <Search size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
          : <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-faint" aria-hidden />}
      </div>
      {open && (
        <ul id="city-options" role="listbox"
          className="scroll-soft absolute z-20 mt-2 max-h-56 w-full overflow-auto rounded-2xl border border-line bg-white p-1.5 shadow-lift">
          {matches.length === 0 && <li className="px-3 py-3 text-sm text-muted">No city matches “{query}”</li>}
          {matches.map((c) => (
            <li key={c} role="option" aria-selected={c === value}>
              <button type="button" onClick={() => choose(c)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition hover:bg-sunken">
                {c} {c === value && <Check size={16} className="text-brand-strong" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SetupTile({
  cities, profiles, city, segment, isVeg, mealTime,
  onCity, onSegment, onVeg, onMeal,
}) {
  const inCity = (key) => profiles.find((p) => p.city === city && p.segment === key);

  return (
    <section className="tile p-5 sm:p-6" aria-labelledby="setup-title">
      <h2 id="setup-title" className="mb-4 font-display text-xl font-bold">Who’s ordering?</h2>

      {/* Persona */}
      <div role="radiogroup" aria-label="Persona" className="grid grid-cols-3 gap-2.5">
        {PERSONAS.map((p) => {
          const selected = segment === p.key;
          const profile = inCity(p.key);
          return (
            <button
              key={p.key} type="button" role="radio" aria-checked={selected}
              onClick={() => onSegment(p.key)}
              className={`group flex flex-col items-center rounded-2xl border-2 px-2 pb-3 pt-3.5 text-center transition ${
                selected ? 'border-brand-strong bg-brand-soft' : 'border-transparent bg-sunken hover:border-line'
              }`}
            >
              <span className="text-2xl transition-transform group-hover:scale-110" aria-hidden>{p.emoji}</span>
              <span className="mt-1 text-sm font-bold">{p.label}</span>
              <span className="text-xs text-muted">
                {profile ? `avg ${rupee(profile.historical_aov)}` : p.hint}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 min-h-5 text-sm text-muted">
        {inCity(segment) ? <>Ordering as <strong className="font-semibold text-ink">{inCity(segment).name}</strong></> : ' '}
      </p>

      <div className="mt-4"><CityPicker cities={cities} value={city} onChange={onCity} /></div>

      {/* Diet */}
      <div className="mt-5">
        <span className="eyebrow mb-2 block" id="diet-label">Diet</span>
        <div role="radiogroup" aria-labelledby="diet-label" className="grid grid-cols-2 gap-1 rounded-2xl bg-sunken p-1">
          {[{ v: true, label: 'Veg' }, { v: false, label: 'Non-veg' }].map(({ v, label }) => (
            <button key={label} type="button" role="radio" aria-checked={isVeg === v} onClick={() => onVeg(v)}
              className={`flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                isVeg === v ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}>
              <VegMark veg={v} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Meal time */}
      <div className="mt-5">
        <span className="eyebrow mb-2 block" id="meal-label">Meal</span>
        <div role="radiogroup" aria-labelledby="meal-label" className="flex flex-wrap gap-2">
          {MEALS.map((m) => (
            <button key={m.key} type="button" role="radio" aria-checked={mealTime === m.key} onClick={() => onMeal(m.key)}
              className={`h-9 rounded-full px-4 text-sm font-semibold transition ${
                mealTime === m.key ? 'bg-ink text-white' : 'bg-sunken text-muted hover:text-ink'
              }`}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
