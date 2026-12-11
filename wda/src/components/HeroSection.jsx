import React from "react";
import LocationSearchInput from "./LocationSearchInput";

export default function HeroSection({
  isLandingOnly,
  searchText,
  onSearchChange,
  onExploreNow,
  onSelectHeroCity,
  onOpenHotels,
  onOpenSection,
  knownCities = [],
  showcaseDestinations,
  onSelectShowcase
}) {
  return (
    <section id="hero" className={`gt-hero ${isLandingOnly ? "gt-hero-landing" : ""}`}>
      <span className="gt-hero-dots gt-hero-dots-top d-none d-lg-block" aria-hidden="true" />
      <span className="gt-hero-dots gt-hero-dots-bottom d-none d-lg-block" aria-hidden="true" />
      <div className="container">
        <div className="row align-items-center g-4">
          <div className="col-lg-6">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="gt-hero-chevrons d-none d-sm-inline-block" aria-hidden="true">
                &rsaquo;&rsaquo;&rsaquo;&rsaquo;&rsaquo;
              </span>
              <span className="gt-hero-eyebrow">
                ✈ Smart Travel India • All-in-One Trip Workspace
              </span>
            </div>
            <h1 className="gt-hero-title mb-3">
              Explore <span>The World</span>
            </h1>
            <p className="lead gt-hero-subtitle mb-4">
              Search any city in India to discover local attractions, view seasonal weather guides,
              locate transit hubs &amp; bus stops, track trip fatigue, and compare live hotel room rates
              across verified stays.
            </p>

            <form
              className="gt-hero-search mb-4"
              onSubmit={(e) => {
                e.preventDefault();
                onExploreNow();
              }}
            >
              <LocationSearchInput
                mode="city"
                size="md"
                items={knownCities}
                selectedValue={{ name: searchText, city: searchText }}
                onInputChange={(val) => onSearchChange(val)}
                onSelect={(cityObj) => {
                  if (onSelectHeroCity) {
                    onSelectHeroCity(cityObj);
                  } else {
                    onSearchChange(cityObj?.city || cityObj?.name || "");
                    onExploreNow();
                  }
                }}
                placeholder="Search any Indian city or town (e.g. Mysuru, Ooty, Mumbai, Jaipur)..."
                ariaLabel="Hero destination search"
              />
              <button type="submit" className="btn rounded-pill px-4 gt-btn-hero">
                Explore Now
              </button>
            </form>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn rounded-pill px-4 fw-semibold gt-hero-secondary-btn"
                onClick={onOpenHotels}
              >
                Compare Hotel Deals
              </button>
              <button
                type="button"
                className="btn rounded-pill px-4 fw-semibold gt-hero-secondary-btn"
                onClick={() => onOpenSection("itinerary")}
              >
                Plan Itinerary
              </button>
              <span className="gt-hero-chevrons ms-auto d-none d-md-inline-block" aria-hidden="true">
                &rsaquo;&rsaquo;&rsaquo;&rsaquo;&rsaquo;
              </span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="gt-showcase-stack">
              {showcaseDestinations.map((place, idx) => (
                <button
                  key={place.id}
                  type="button"
                  className={`gt-showcase-card ${idx === 1 ? "featured" : ""}`}
                  onClick={() => onSelectShowcase(place)}
                >
                  <img src={place.image} alt={place.name} loading="lazy" />
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="badge text-bg-success bg-opacity-75">{place.category}</span>
                    <small className="fw-bold text-warning">★ {place.rating}</small>
                  </div>
                  <h6 className="fw-bold mb-1 text-truncate">{place.name}</h6>
                  <small className="text-secondary d-block text-truncate">{place.region}</small>
                  <span className="gt-showcase-pill">Explore Spot &rsaquo;</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
