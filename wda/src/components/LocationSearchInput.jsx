import React, { useEffect, useId, useRef, useState } from "react";
import { searchLiveCities, searchLivePlaces } from "../services/api-service";

export default function LocationSearchInput({
  mode = "city",
  items = [],
  selectedValue = null,
  onSelect,
  onInputChange,
  placeholder = "Search city or location...",
  ariaLabel = "Search location",
  inputId,
  testId,
  size = "sm",
  className = "",
  formatOptionSubtext,
  clearOnSelect = false
}) {
  const generatedId = useId();
  const resolvedInputId = inputId || `loc-search-${generatedId}`;
  const listboxId = `${resolvedInputId}-listbox`;

  const displayName = selectedValue?.name || selectedValue?.city || "";
  const [query, setQuery] = useState(displayName);
  const [isEditing, setIsEditing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setIsEditing(false);
      setQuery(displayName);
    }
  }, [displayName]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const searchFn = mode === "place" ? searchLivePlaces : searchLiveCities;
    const searchTerm = isEditing ? query : "";
    const controller = new AbortController();

    const timer = setTimeout(() => {
      setIsSearching(searchTerm.trim().length >= 2);
      searchFn(searchTerm, items, controller.signal)
        .then((rows) => {
          if (controller.signal.aborted) return;
          setSuggestions(Array.isArray(rows) ? rows : []);
          setIsSearching(false);
          setHighlightIndex(-1);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setIsSearching(false);
        });
    }, searchTerm.trim().length >= 2 ? 220 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, isEditing, query, mode, items]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        if (!onInputChange) {
          setIsEditing(false);
          setQuery(displayName);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [displayName, onInputChange]);

  const handleSelectItem = (item) => {
    if (!item) return;
    setIsEditing(false);
    setIsOpen(false);
    setQuery(clearOnSelect ? "" : item.name || item.city || "");
    if (onSelect) onSelect(item);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => (suggestions.length === 0 ? -1 : (prev + 1) % suggestions.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        suggestions.length === 0 ? -1 : (prev - 1 + suggestions.length) % suggestions.length
      );
    } else if (e.key === "Enter") {
      if (suggestions.length > 0) {
        e.preventDefault();
        const chosen = highlightIndex >= 0 ? suggestions[highlightIndex] : suggestions[0];
        handleSelectItem(chosen);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      if (!onInputChange) {
        setIsEditing(false);
        setQuery(displayName);
      }
    }
  };

  const inputSizeClass = size === "sm" ? "form-control-sm" : "";

  return (
    <div ref={containerRef} className={`gt-location-search position-relative ${className}`}>
      <div className="input-group">
        <input
          id={resolvedInputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-label={ariaLabel}
          data-testid={testId}
          className={`form-control ${inputSizeClass}`}
          placeholder={placeholder}
          value={query}
          onFocus={(e) => {
            setIsOpen(true);
            if (!isEditing) {
              e.target.select();
            }
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setIsEditing(true);
            setIsOpen(true);
            setQuery(nextVal);
            if (onInputChange) onInputChange(nextVal);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={`${ariaLabel} suggestions`}
          className="gt-location-dropdown shadow-lg rounded border mt-1"
        >
          {isSearching && (
            <div className="px-3 py-2 small text-secondary d-flex align-items-center gap-2 border-bottom">
              <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true"></span>
              <span>Searching live locations...</span>
            </div>
          )}

          {suggestions.length === 0 && !isSearching ? (
            <div className="px-3 py-2 small text-secondary">
              No matching locations found. Try another city or spot in India.
            </div>
          ) : (
            suggestions.map((item, idx) => {
              const isHighlighted = idx === highlightIndex;
              const subtext = formatOptionSubtext
                ? formatOptionSubtext(item)
                : item.state || item.region || item.city || "India";

              return (
                <button
                  key={item.id || `${item.name}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  className={`gt-location-option w-100 text-start px-3 py-2 border-0 d-flex justify-content-between align-items-center gap-2 ${
                    isHighlighted ? "active" : ""
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectItem(item);
                  }}
                >
                  <div className="min-w-0 w-100">
                    <div className="fw-semibold small text-truncate">{item.name}</div>
                    {subtext && (
                      <div className="text-secondary text-truncate" style={{ fontSize: "0.73rem" }}>
                        {subtext}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
