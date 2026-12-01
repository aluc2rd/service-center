import { useMemo, useState } from 'react';

export interface SearchOption {
  value: string;
  label: string;
  meta?: string;
  searchText?: string;
}

interface Props {
  options: SearchOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  disabled?: boolean;
  ariaLabel: string;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  disabled = false,
  ariaLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = options.find((option) => option.value === value);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return options;
    }

    return options.filter((option) =>
      `${option.label} ${option.meta ?? ''} ${option.searchText ?? ''}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, query]);

  const openPicker = () => {
    if (disabled) {
      return;
    }

    setQuery('');
    setOpen(true);
  };

  const closePicker = () => {
    setOpen(false);
    setQuery('');
  };

  const select = (option: SearchOption) => {
    onChange(option.value);
    closePicker();
  };

  const inputValue = open ? query : (selected?.label ?? '');

  return (
    <div className="new-request-combobox">
      <input
        className="new-request-control new-request-combobox-input"
        value={inputValue}
        placeholder={open ? searchPlaceholder : placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onFocus={() => {
          if (!open) {
            openPicker();
          }
        }}
        onClick={() => {
          if (!open) {
            openPicker();
          }
        }}
        onChange={(event) => {
          setOpen(true);
          setQuery(event.target.value);
        }}
        onBlur={() => window.setTimeout(closePicker, 150)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            closePicker();
          }
        }}
      />
      <span className="new-request-combobox-chevron" aria-hidden="true">⌄</span>

      {open ? (
        <div className="new-request-combobox-menu" role="listbox" aria-label={ariaLabel}>
          {filtered.length === 0 ? (
            <p className="new-request-combobox-empty">Ничего не найдено</p>
          ) : (
            filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={`new-request-combobox-option${option.value === value ? ' new-request-combobox-option--selected' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option)}
              >
                <span>{option.label}</span>
                {option.meta ? <span className="new-request-combobox-meta">{option.meta}</span> : null}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
