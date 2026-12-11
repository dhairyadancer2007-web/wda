import React, { useEffect, useState } from "react";
import {
  fetchLandmarkImage,
  getCachedLandmarkImage,
  getCleanLandmarkFallback,
  getLandmarkFallbackUrl
} from "../utils/landmarkImages";
import LocationSearchInput from "./LocationSearchInput";

const CATEGORIES = ["All", "Beach", "Heritage", "Adventure"];
const QUICK_CITIES = ["Jaipur", "Mumbai", "Manali", "South Goa", "New Delhi", "Udaipur", "Kolkata", "Varanasi"];
const PAGE_SIZE = 20;

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(sorted[i]);
  }
  return items;
}

function DestinationCard({
  place,
  resolvedImage,
  onResolveImage,
  isSaved,
  onToggleWishlist,
  customDay,
  onCustomDayChange,
  onAddToItinerary,
  onSelectCity
}) {
  const svgFallback = getCleanLandmarkFallback(place);
  const photoFallback = getLandmarkFallbackUrl(place);
  const cachedImg = resolvedImage || getCachedLandmarkImage(place.id);
  const imageSrc = cachedImg || photoFallback;
  const locationLabel = place.state ? `${place.city}, ${place.state}` : place.region;

  useEffect(() => {
    if (cachedImg) return undefined;

    const controller = new AbortController();
    let started = false;
    let observer = null;

    const loadAccuratePhoto = () => {
      if (started) return;
      started = true;
      fetchLandmarkImage(place, controller.signal)
        .then((url) => {
          if (!controller.signal.aborted && url) {
            onResolveImage(place.id, url);
          }
        })
        .catch(() => {});
    };

    const imgEl = document.getElementById(`dest-img-${place.id}`);
    if (imgEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadAccuratePhoto();
            observer?.disconnect();
          }
        },
        { rootMargin: "320px 0px" }
      );
      observer.observe(imgEl);
    } else {
      loadAccuratePhoto();
    }

    return () => {
      observer?.disconnect();
      controller.abort();
    };
  }, [place.id, place.name, place.city, cachedImg]);

  const fatigueTone =
    place.fatiguePoints <= 20
      ? "text-bg-success"
      : place.fatiguePoints <= 35
      ? "text-bg-warning"
      : "text-bg-danger";

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <article className="card h-100 gt-surface-card gt-dest-card" data-testid={`dest-card-${place.id}`}>
        <div className="gt-card-img-wrap">
          <img
            id={`dest-img-${place.id}`}
            src={imageSrc}
            alt={`${place.name} in ${place.city}`}
            className="gt-card-img"
            loading="lazy"
            onError={(e) => {
              const el = e.currentTarget;
              if (!el.dataset.photoFallbackApplied && photoFallback !== svgFallback && el.src !== photoFallback) {
                el.dataset.photoFallbackApplied = "1";
                el.src = photoFallback;
                onResolveImage(place.id, photoFallback);
              } else if (!el.dataset.svgFallbackApplied) {
                el.dataset.svgFallbackApplied = "1";
                el.src = svgFallback;
                onResolveImage(place.id, svgFallback);
              }
            }}
          />

          <span className="badge text-bg-dark position-absolute top-0 start-0 m-2">
            {place.category}
          </span>
          <span className="badge text-bg-warning position-absolute top-0 end-0 m-2">
            ★ {place.rating.toFixed(1)}
          </span>

          <button
            type="button"
            className={`gt-wish-icon-btn ${isSaved ? "saved" : ""}`}
            onClick={() => onToggleWishlist(place)}
            aria-label={`Save ${place.name} to Wishlist`}
            aria-pressed={isSaved}
          >
            ♥
          </button>
        </div>

        <div className="card-body d-flex flex-column">
          <div className="mb-1">
            <h5 className="card-title fw-bold mb-0">{place.name}</h5>
            <small className="text-secondary">{locationLabel}</small>
          </div>

          <p className="card-text small text-secondary mt-2 mb-2">
            {place.description || place.tagline}
          </p>

          {place.bestTime && (
            <div className="small fw-semibold text-primary mb-2">
              🕒 {place.bestTime}
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-auto mb-3 pt-1">
            <span className={`badge ${fatigueTone}`}>Fatigue: {place.fatiguePoints} pts</span>
            <small className="text-secondary">
              {place.lat.toFixed(2)}°N, {place.lng.toFixed(2)}°E
            </small>
          </div>

          <div className="d-flex gap-2 align-items-center">
            <div className="input-group input-group-sm flex-grow-1">
              <span className="input-group-text">Day</span>
              <input
                type="number"
                min="1"
                max="20"
                aria-label={`Target day number for ${place.name}`}
                className="form-control"
                style={{ minWidth: "68px", maxWidth: "74px" }}
                value={customDay}
                onChange={(e) => {
                  const val = Math.min(20, Math.max(1, Number(e.target.value) || 1));
                  onCustomDayChange(place.id, val);
                }}
              />
              <button
                type="button"
                className="btn gt-btn-primary"
                onClick={() => onAddToItinerary(place, Number(customDay) || 1)}
              >
                + Add
              </button>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary text-nowrap"
              onClick={() => {
                onSelectCity(place);
                document.getElementById("map-weather")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Map
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function DestinationExplorer({
  places,
  knownCities = [],
  searchText,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  maxBudget,
  onMaxBudgetChange,
  wishlistIds,
  onToggleWishlist,
  onSelectCity,
  onSelectGlobalCity,
  onAddToItinerary,
  onOpenHotelsForCity,
  isLoadingAttractions = false,
  activeDay,
  landmarkImages = {},
  onResolveImage = () => {}
}) {
  const [cardDays, setCardDays] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, selectedCategory, maxBudget]);

  const totalPages = Math.max(1, Math.ceil(places.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, places.length);
  const paginatedPlaces = places.slice(startIndex, endIndex);
  const pageItems = getPageItems(safePage, totalPages);

  const handlePageChange = (page) => {
    const nextPage = Math.min(totalPages, Math.max(1, page));
    if (nextPage === safePage) return;
    setCurrentPage(nextPage);
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="explore" className="gt-section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="gt-section-kicker">India Landmarks &amp; Attractions Explorer</span>
            <h2 className="fw-bold mb-1">Pick the Perfect Place</h2>
            <p className="text-secondary mb-0">
              Search any Indian city (e.g., Mumbai, Jaipur, Manali, South Goa) or landmark name to explore its famous
              places with visiting hours, costs, and itinerary tools.
            </p>
          </div>
          {searchText.trim() && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm gt-btn-accent rounded-pill"
                onClick={() => onOpenHotelsForCity(places[0]?.city || searchText.trim())}
              >
                Hotels in {places[0]?.city || searchText.trim()} &rarr;
              </button>
            </div>
          )}
        </div>

        <div className="card gt-surface-card p-3 p-md-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <label htmlFor="explorer-search" className="form-label fw-semibold small mb-1">
                Search Any Indian City or Landmark
              </label>
              <LocationSearchInput
                mode="city"
                size="md"
                inputId="explorer-search"
                items={knownCities}
                selectedValue={{ name: searchText, city: searchText }}
                onInputChange={(val) => onSearchChange(val)}
                onSelect={(cityObj) => {
                  if (onSelectGlobalCity) {
                    onSelectGlobalCity(cityObj);
                  } else {
                    onSelectCity(cityObj);
                  }
                }}
                placeholder="Search any city or town in India (e.g. Mysuru, Ooty, Jaipur)..."
                ariaLabel="Live Destination Search"
              />
            </div>

            <div className="col-12 col-md-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label htmlFor="budget-slider" className="form-label fw-semibold small mb-0">
                  Max Visit Cost
                </label>
                <strong className="text-primary">₹{maxBudget.toLocaleString("en-IN")}</strong>
              </div>
              <input
                id="budget-slider"
                type="range"
                className="form-range"
                min="500"
                max="5000"
                step="250"
                value={maxBudget}
                onChange={(e) => onMaxBudgetChange(Number(e.target.value))}
              />
            </div>

            <div
              className="col-12 col-md-3 d-flex flex-wrap gap-1 justify-content-md-end"
              role="group"
              aria-label="Category filter"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`btn btn-sm rounded-pill ${
                    selectedCategory === cat ? "gt-btn-primary" : "btn-outline-secondary"
                  }`}
                  onClick={() => onCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="col-12 d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top">
              <div className="d-flex flex-wrap align-items-center gap-1">
                <small className="text-secondary fw-semibold me-1">Popular Cities:</small>
                <button
                  type="button"
                  className={`btn btn-sm rounded-pill ${
                    !searchText.trim() ? "gt-btn-primary" : "btn-outline-secondary"
                  }`}
                  onClick={() => onSearchChange("")}
                >
                  All Curated
                </button>
                {QUICK_CITIES.map((cityLabel) => {
                  const isActive = searchText.trim().toLowerCase() === cityLabel.toLowerCase();
                  return (
                    <button
                      key={cityLabel}
                      type="button"
                      className={`btn btn-sm rounded-pill ${isActive ? "gt-btn-accent" : "btn-outline-secondary"}`}
                      onClick={() => {
                        const matched = knownCities.find(
                          (c) => (c.city || c.name || "").toLowerCase() === cityLabel.toLowerCase()
                        );
                        if (matched && onSelectGlobalCity) {
                          onSelectGlobalCity(matched);
                        } else {
                          onSearchChange(cityLabel);
                        }
                      }}
                    >
                      {cityLabel}
                    </button>
                  );
                })}
              </div>

              {isLoadingAttractions && (
                <div className="small text-primary d-flex align-items-center gap-2">
                  <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                  <span>Loading attractions across India...</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {places.length === 0 ? (
          <div className="alert alert-info text-center py-4" role="status">
            <h5 className="fw-bold mb-1">No landmarks found</h5>
            <p className="mb-3">Try increasing your max visit cost or searching another Indian city or spot.</p>
            <button
              type="button"
              className="btn btn-sm gt-btn-primary"
              onClick={() => {
                onSearchChange("");
                onCategoryChange("All");
                onMaxBudgetChange(5000);
              }}
            >
              Show All Curated Landmarks
            </button>
          </div>
        ) : (
          <>
            <div className="row g-4" data-testid="destination-cards-grid">
              {paginatedPlaces.map((place) => (
                <DestinationCard
                  key={place.id}
                  place={place}
                  resolvedImage={landmarkImages[place.id]}
                  onResolveImage={onResolveImage}
                  isSaved={wishlistIds.includes(place.id)}
                  onToggleWishlist={onToggleWishlist}
                  customDay={cardDays[place.id] ?? activeDay}
                  onCustomDayChange={(id, val) =>
                    setCardDays((prev) => ({ ...prev, [id]: val }))
                  }
                  onAddToItinerary={onAddToItinerary}
                  onSelectCity={onSelectCity}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4 pt-3 border-top"
                aria-label="Attractions pagination"
                data-testid="explorer-pagination"
              >
                <span className="small text-secondary">
                  Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> &bull; Showing{" "}
                  <strong>
                    {startIndex + 1}–{endIndex}
                  </strong>{" "}
                  of <strong>{places.length}</strong> attractions
                </span>

                <div className="d-flex flex-wrap align-items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                    disabled={safePage === 1}
                    onClick={() => handlePageChange(safePage - 1)}
                  >
                    &larr; Prev
                  </button>

                  {pageItems.map((item, idx) =>
                    item === "ellipsis" ? (
                      <span key={`ellipsis-${idx}`} className="px-2 text-secondary small">
                        &hellip;
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className={`btn btn-sm rounded-pill px-3 ${
                          safePage === item ? "gt-btn-primary" : "btn-outline-secondary"
                        }`}
                        aria-current={safePage === item ? "page" : undefined}
                        onClick={() => handlePageChange(item)}
                      >
                        {item}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                    disabled={safePage === totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                  >
                    Next &rarr;
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}
