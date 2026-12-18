"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

interface SearchableSelectProps {
  id: string;
  options: readonly string[];
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Pilih opsi...",
  searchPlaceholder = "Cari pilihan...",
  emptyText = "Pilihan tidak ditemukan.",
  disabled = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [...options];
    return options.filter((opt) => opt.toLowerCase().includes(normalized));
  }, [options, query]);

  const safeHighlight =
    filteredOptions.length === 0
      ? -1
      : Math.min(highlightedIndex, filteredOptions.length - 1);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      // Fokuskan kolom pencarian saat dropdown terbuka
      const frame = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [isOpen]);

  function openDropdown() {
    if (disabled) return;
    setQuery("");
    const currentIndex = options.indexOf(value);
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    setIsOpen(true);
  }

  function closeDropdown() {
    setIsOpen(false);
    setQuery("");
  }

  function selectOption(option: string) {
    onChange(option);
    closeDropdown();
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
      closeDropdown();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredOptions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredOptions.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredOptions.length > 0) {
        setHighlightedIndex(
          (prev) =>
            (prev - 1 + filteredOptions.length) % filteredOptions.length,
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (safeHighlight >= 0 && filteredOptions[safeHighlight]) {
        selectOption(filteredOptions[safeHighlight]);
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => (isOpen ? closeDropdown() : openDropdown())}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-brand-ink/20 bg-brand-bg px-3.5 py-2.5 text-left text-sm transition focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          className={`truncate ${
            value ? "font-semibold text-brand-ink" : "text-brand-ink/45"
          }`}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-brand-ink/60 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-2xl border border-brand-ink/15 bg-brand-bg shadow-xl">
          {/* Kolom Pencarian */}
          <div className="border-b border-brand-ink/10 bg-brand-surface/70 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/45" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full rounded-xl border border-brand-ink/15 bg-brand-bg py-2 pl-9 pr-8 text-sm text-brand-ink placeholder:text-brand-ink/45 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setHighlightedIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-brand-ink/60 hover:bg-brand-surface hover:text-brand-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Daftar Pilihan */}
          <ul
            id={`${id}-listbox`}
            role="listbox"
            className="max-h-56 overflow-y-auto p-1.5"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs font-semibold text-brand-ink-muted">
                {emptyText}
              </li>
            ) : (
              filteredOptions.map((option, idx) => {
                const isSelected = option === value;
                const isHighlighted = idx === safeHighlight;

                return (
                  <li
                    key={option}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => selectOption(option)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                        isSelected
                          ? "bg-brand-peach/45 font-bold text-brand-ink"
                          : isHighlighted
                            ? "bg-brand-surface font-semibold text-brand-ink"
                            : "text-brand-ink hover:bg-brand-surface"
                      }`}
                    >
                      <span>{option}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-brand-orange-text" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
