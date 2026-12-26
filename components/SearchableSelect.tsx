'use client';

import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { CaretDown, Check } from '@phosphor-icons/react';

export interface SelectHandle {
  /** Opens the list; the keyboard only comes up when `withKeyboard` is set. */
  open: (withKeyboard: boolean) => void;
}

interface SearchableSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Called after a choice, to move on to the next field. */
  onPicked?: (value: string) => void;
  placeholder?: string;
  label: string;
  error?: string;
  disabled?: boolean;
  /** Offered when nothing matches, so nobody is ever stuck. */
  fallback?: string;
  ref?: Ref<SelectHandle>;
}

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s-]+/g, '');

/** You type straight into the field; the list filters under it. */
export default function SearchableSelect({ options, value, onChange, onPicked, placeholder, label, error, disabled = false, fallback, ref }: SearchableSelectProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const q = plain(search);
  const starts = options.filter((o) => plain(o).startsWith(q));
  const matches = q ? [...starts, ...options.filter((o) => !starts.includes(o) && plain(o).includes(q))] : options;
  const shown = matches.length || !fallback ? matches : [fallback];

  const open = () => {
    if (disabled || isOpen) return;
    setSearch('');
    setActive(Math.max(0, options.indexOf(value)));
    setIsOpen(true);
  };
  const close = () => { setIsOpen(false); setSearch(''); };
  const pick = (v: string) => { onChange(v); close(); onPicked?.(v); };

  useImperativeHandle(ref, () => ({
    open: (withKeyboard) => { if (withKeyboard) inputRef.current?.focus(); open(); },
  }));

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
      if (!isOpen) return open();
      const n = shown.length || 1;
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n);
    } else if (e.key === 'Enter') {
      e.preventDefault(); e.stopPropagation();
      if (!isOpen) open(); else if (shown[active]) pick(shown[active]);
    } else if (e.key === 'Escape' && isOpen) {
      e.stopPropagation(); close();
    } else if (e.key === 'Tab') {
      if (isOpen && search && matches[active]) onChange(matches[active]);
      close();
    }
  };

  return (
    <div className="space-y-2 min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-brand-navy">{label}</label>
      <div ref={boxRef} className={`combo ${isOpen ? 'is-open' : ''}`}>
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={isOpen && shown[active] ? `${id}-${active}` : undefined}
          aria-invalid={!!error}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          disabled={disabled}
          value={isOpen ? search : value}
          placeholder={(isOpen && value) || placeholder}
          onFocus={open}
          onClick={open}
          onChange={(e) => { setIsOpen(true); setSearch(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          className="w-full px-4 pr-11 text-brand-navy outline-none"
        />
        <CaretDown size={16} weight="bold" className="combo__caret" aria-hidden="true" />
        {isOpen && shown.length > 0 && (
          <div ref={listRef} id={`${id}-list`} role="listbox" aria-label={label} className="combo__list">
            {shown.map((opt, i) => (
              <button
                key={opt}
                id={`${id}-${i}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={opt === value}
                data-option
                className={i === active ? 'is-active' : ''}
                onPointerDown={(e) => { if (e.pointerType === 'mouse') e.preventDefault(); }}
                onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active) setActive(i); }}
                onClick={() => pick(opt)}
              >
                <span>{opt}</span>
                {opt === value && <Check size={18} weight="bold" />}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <p role="alert" className="text-xs text-brand-red font-semibold">{error}</p>}
    </div>
  );
}
