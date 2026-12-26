'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { MapPin, MagnifyingGlass, Check } from '@phosphor-icons/react';

interface PostalCodeEntry {
  code: string;
  city: string;
  department: string;
}

interface PostalCodeSelectProps {
  value: string;
  cityValue: string;
  onSelect: (code: string, city: string) => void;
  error?: string;
}

/** Minimum characters before the API is queried. */
const MIN_QUERY_LENGTH = 2;
const EMPTY: PostalCodeEntry[] = [];

/** Type a postal code or a town; a complete code with a single town picks itself. */
export default function PostalCodeSelect({ value, cityValue, onSelect, error }: PostalCodeSelectProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [found, setFound] = useState<{ q: string; list: PostalCodeEntry[] }>({ q: '', list: EMPTY });
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<(e: PostalCodeEntry) => void>(() => {});

  const query = search.trim();
  const ready = query.length >= MIN_QUERY_LENGTH;
  const loading = ready && found.q !== query;
  // The previous results stay while the next ones load, so the list never blinks.
  const results = ready ? found.list : EMPTY;

  const close = () => { setIsOpen(false); setSearch(''); setFound({ q: '', list: EMPTY }); };
  const pick = (e: PostalCodeEntry) => { onSelect(e.code, e.city); close(); inputRef.current?.blur(); };
  useEffect(() => { pickRef.current = pick; });

  useEffect(() => {
    if (query.length < MIN_QUERY_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/postal-codes?q=${encodeURIComponent(query)}&limit=40`, { signal: controller.signal })
        .then((res) => res.json())
        .then((list: PostalCodeEntry[]) => {
          if (/^\d{5}$/.test(query) && list.length === 1) return pickRef.current(list[0]);
          setFound({ q: query, list });
          setActive(0);
        })
        .catch(() => { if (!controller.signal.aborted) setFound({ q: query, list: EMPTY }); });
    }, 120);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);

  useEffect(() => {
    if (isOpen) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    // Phones: bring the field to the top so the list has the room under it.
    if (window.matchMedia('(max-width: 767px)').matches) boxRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    const outside = (e: PointerEvent) => { if (!boxRef.current?.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [isOpen]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = results.length || 1;
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n);
    } else if (e.key === 'Enter' && query) {
      e.preventDefault(); e.stopPropagation();
      if (!loading && results[active]) pick(results[active]);
    } else if (e.key === 'Escape' && isOpen) {
      e.stopPropagation(); close();
    } else if (e.key === 'Tab') {
      if (!loading && results[active]) onSelect(results[active].code, results[active].city);
      close();
    }
  };

  const chosen = value && cityValue ? `${value} — ${cityValue}` : '';
  const Lead = chosen && !isOpen ? MapPin : MagnifyingGlass;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-brand-navy">Code Postal & Ville</label>
      <div ref={boxRef} className={`combo combo--lead ${isOpen ? 'is-open' : ''} ${loading ? 'is-loading' : ''}`}>
        <Lead size={18} weight={chosen && !isOpen ? 'fill' : 'bold'} className="combo__lead" aria-hidden="true" />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={isOpen && results[active] ? `${id}-${active}` : undefined}
          aria-invalid={!!error}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          value={isOpen ? search : chosen}
          placeholder={(isOpen && chosen) || 'Tapez un code postal ou nom de ville...'}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={(e) => { setIsOpen(true); setSearch(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          className="w-full pr-11 text-brand-navy outline-none"
        />
        {isOpen && (results.length > 0 ? (
          <div ref={listRef} id={`${id}-list`} role="listbox" aria-label="Code Postal & Ville" className="combo__list">
            {results.map((entry, i) => {
              const selected = entry.code === value && entry.city === cityValue;
              return (
                <button
                  key={`${entry.code}-${entry.city}-${i}`}
                  id={`${id}-${i}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={selected}
                  data-option
                  className={i === active ? 'is-active' : ''}
                  onPointerDown={(e) => { if (e.pointerType === 'mouse') e.preventDefault(); }}
                  onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active) setActive(i); }}
                  onClick={() => pick(entry)}
                >
                  <span><strong>{entry.code}</strong> {entry.city}</span>
                  <small>{entry.department}</small>
                  {selected && <Check size={18} weight="bold" />}
                </button>
              );
            })}
          </div>
        ) : !loading && (
          <p className="combo__list combo__note" role="status">
            {ready ? <>Aucun résultat pour &quot;{query}&quot;</> : 'Tapez au moins 2 caractères'}
          </p>
        ))}
      </div>
      {error && <p role="alert" className="text-xs text-brand-red font-semibold">{error}</p>}
    </div>
  );
}
