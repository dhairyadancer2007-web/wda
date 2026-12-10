import React from "react";
import {
  getCachedLandmarkImage,
  getCleanLandmarkFallback,
  getLandmarkFallbackUrl
} from "../utils/landmarkImages";

export default function DestinationMap({
  filteredPlaces,
  selectedCity,
  onSelectCity,
  onAddToItinerary,
  landmarkImages = {}
}) {
  const activeOsmUrl = selectedCity
    ? `https://www.openstreetmap.org/?mlat=${selectedCity.lat}&mlon=${selectedCity.lng}#map=12/${selectedCity.lat}/${selectedCity.lng}`
    : "https://www.openstreetmap.org/#map=5/22.5937/78.9629";

  const selectedSvgFallback = selectedCity ? getCleanLandmarkFallback(selectedCity) : "";
  const selectedPhotoFallback = selectedCity ? getLandmarkFallbackUrl(selectedCity) : "";
  const selectedImgSrc = selectedCity
    ? landmarkImages[selectedCity.id] || getCachedLandmarkImage(selectedCity.id) || selectedPhotoFallback
    : "";

  return (
    <div className="card gt-surface-card p-3 p-md-4 h-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
        <div>
          <h5 className="fw-bold mb-0">Destination Location &amp; Coordinates Preview</h5>
          <small className="text-secondary" data-testid="map-focused-coords">
            Focused: <strong>{selectedCity?.name}</strong> ({selectedCity?.lat.toFixed(4)}°N,{" "}
            {selectedCity?.lng.toFixed(4)}°E)
          </small>
        </div>
        <a
          href={activeOsmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm gt-btn-primary"
          data-testid="active-osm-link"
        >
          View on OpenStreetMap ↗
        </a>
      </div>

      {selectedCity && (
        <div
          className="p-3 rounded border mb-3"
          style={{ backgroundColor: "var(--gt-surface-muted)" }}
          data-testid="selected-location-card"
        >
          {selectedImgSrc && (
            <img
              src={selectedImgSrc}
              alt={`${selectedCity.name} in ${selectedCity.city || selectedCity.region || "India"}`}
              className="w-100 rounded mb-3 object-fit-cover"
              style={{ height: "160px" }}
              loading="lazy"
              onError={(e) => {
                const el = e.currentTarget;
                if (
                  !el.dataset.photoFallbackApplied &&
                  selectedPhotoFallback !== selectedSvgFallback &&
                  el.src !== selectedPhotoFallback
                ) {
                  el.dataset.photoFallbackApplied = "1";
                  el.src = selectedPhotoFallback;
                } else if (!el.dataset.svgFallbackApplied) {
                  el.dataset.svgFallbackApplied = "1";
                  el.src = selectedSvgFallback;
                }
              }}
            />
          )}
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
            <div>
              <span className="badge text-bg-primary me-2">{selectedCity.category}</span>
              <span className="badge text-bg-warning">★ {selectedCity.rating.toFixed(1)}</span>
              <h5 className="fw-bold mt-2 mb-0">{selectedCity.name}</h5>
              <small className="text-secondary">
                {selectedCity.state ? `${selectedCity.city}, ${selectedCity.state}` : selectedCity.region}
              </small>
            </div>
            <div className="text-md-end">
              <div className="small fw-semibold">Latitude: {selectedCity.lat.toFixed(4)}° N</div>
              <div className="small fw-semibold">Longitude: {selectedCity.lng.toFixed(4)}° E</div>
            </div>
          </div>
          <p className="small mb-2">{selectedCity.description || selectedCity.tagline}</p>
          {selectedCity.bestTime && (
            <div className="small text-primary fw-semibold mb-2">🕒 {selectedCity.bestTime}</div>
          )}
          {selectedCity.commuteHack && (
            <div className="small text-secondary mb-2">
              <strong>Local Commute Tip:</strong> {selectedCity.commuteHack}
            </div>
          )}
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => onAddToItinerary(selectedCity)}
            >
              + Add {selectedCity.name} to Trip
            </button>
          </div>
        </div>
      )}

      <div className="small fw-semibold text-secondary mb-2">
        Filtered Spots Preview ({filteredPlaces.length})
      </div>

      {filteredPlaces.length === 0 ? (
        <div className="alert alert-light border text-center small mb-0">
          No matching landmarks for current search or visit budget filters.
        </div>
      ) : (
        <div className="row g-2 gt-coord-grid" data-testid="coordinates-list">
          {filteredPlaces.slice(0, 12).map((place) => {
            const isSelected = selectedCity?.id === place.id;
            const placeOsmUrl = `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=12/${place.lat}/${place.lng}`;

            return (
              <div key={place.id} className="col-12 col-sm-6">
                <div
                  className={`p-2 px-3 rounded border h-100 d-flex flex-column justify-content-between ${
                    isSelected ? "border-primary bg-primary bg-opacity-10" : ""
                  }`}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-center gap-1">
                      <strong className="text-truncate">{place.name}</strong>
                      <span className="badge text-bg-warning">★ {place.rating.toFixed(1)}</span>
                    </div>
                    <small className="text-secondary d-block text-truncate">
                      {place.city}, {place.state || place.region}
                    </small>
                    <small className="text-secondary d-block">
                      {place.lat.toFixed(2)}°N, {place.lng.toFixed(2)}°E
                    </small>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mt-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary py-0 px-2"
                      onClick={() => onSelectCity(place)}
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary py-0 px-2"
                      onClick={() => onAddToItinerary(place)}
                    >
                      + Trip
                    </button>
                    <a
                      href={placeOsmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-link py-0 px-1 text-decoration-none ms-auto"
                    >
                      OSM ↗
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
