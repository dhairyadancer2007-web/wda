import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import LocationSearchInput from "./LocationSearchInput";

function getValidCoords(place) {
  const lat = Number(place?.lat);
  const lng = Number(place?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng };
  }
  return null;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createPinIcon() {
  return L.divIcon({
    className: "gt-map-pin-wrap",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -30],
    html: `<div class="gt-map-pin active"><span>●</span></div>`
  });
}

export default function DestinationMap({
  allPlaces = [],
  filteredPlaces = [],
  selectedCity,
  onSelectCity,
  onAddToItinerary
}) {
  const searchableItems = allPlaces.length > 0 ? allPlaces : filteredPlaces;
  const [mapNotice, setMapNotice] = useState("");

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const focusedCoords = getValidCoords(selectedCity) || { lat: 26.9124, lng: 75.7873 };
  const activeOsmUrl = `https://www.openstreetmap.org/?mlat=${focusedCoords.lat}&mlon=${focusedCoords.lng}#map=12/${focusedCoords.lat}/${focusedCoords.lng}`;

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return undefined;

    const map = L.map(container, {
      center: [focusedCoords.lat, focusedCoords.lng],
      zoom: 12,
      zoomControl: true
    });

    const tileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    });

    tileLayer.on("tileerror", () => {
      setMapNotice("Map tiles could not load (check network). Coordinates remain available above.");
    });
    tileLayer.on("tileload", () => {
      setMapNotice("");
    });

    tileLayer.addTo(map);
    mapInstanceRef.current = map;

    const resizeTimer = setTimeout(() => map.invalidateSize(), 150);
    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(container);
    }

    return () => {
      clearTimeout(resizeTimer);
      observer?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const target = getValidCoords(selectedCity) || { lat: 26.9124, lng: 75.7873 };
    const placeName = selectedCity?.name || selectedCity?.city || "Jaipur";
    const locationText = selectedCity?.state || selectedCity?.region || selectedCity?.city || "India";
    const osmPinUrl = `https://www.openstreetmap.org/?mlat=${target.lat}&mlon=${target.lng}#map=14/${target.lat}/${target.lng}`;

    if (markerRef.current) {
      markerRef.current.remove();
    }

    const marker = L.marker([target.lat, target.lng], {
      icon: createPinIcon()
    }).addTo(map);

    marker.bindPopup(
      `<div style="min-width:170px;">
        <div style="font-weight:700;font-size:14px;margin-bottom:2px;">${escapeHtml(placeName)}</div>
        <div style="color:#64748b;font-size:12px;margin-bottom:6px;">${escapeHtml(locationText)}</div>
        <div style="font-size:11px;margin-bottom:6px;">${target.lat.toFixed(4)}°N, ${target.lng.toFixed(4)}°E</div>
        <a href="${osmPinUrl}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:600;text-decoration:none;">Open in OpenStreetMap ↗</a>
      </div>`
    );

    markerRef.current = marker;
    map.flyTo([target.lat, target.lng], 12, { duration: 0.65 });
    marker.openPopup();
  }, [selectedCity?.id, selectedCity?.name, selectedCity?.lat, selectedCity?.lng]);

  return (
    <div className="card gt-surface-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
        <div>
          <h5 className="fw-bold mb-0">Interactive Destination Map</h5>
          <small className="text-secondary" data-testid="map-focused-coords">
            Focused: <strong>{selectedCity?.name || selectedCity?.city || "Jaipur"}</strong> (
            {focusedCoords.lat.toFixed(4)}°N, {focusedCoords.lng.toFixed(4)}°E)
          </small>
        </div>
        <a
          href={activeOsmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm gt-btn-primary"
          data-testid="active-osm-link"
        >
          Open in Map ↗
        </a>
      </div>

      <div className="mb-3">
        <LocationSearchInput
          mode="place"
          size="md"
          items={searchableItems}
          selectedValue={selectedCity}
          onSelect={(place) => {
            if (place && getValidCoords(place) && onSelectCity) {
              onSelectCity(place);
            }
          }}
          placeholder="Search any place on map (e.g. Taj Mahal, Jaipur, Manali, Goa)..."
          ariaLabel="Search places on map"
          testId="map-place-search"
          formatOptionSubtext={(p) =>
            [p.city, p.state || p.region].filter(Boolean).join(" • ") || "India"
          }
        />
      </div>

      {mapNotice && (
        <div className="alert alert-warning py-2 px-3 small mb-2">{mapNotice}</div>
      )}

      <div
        ref={mapContainerRef}
        className="gt-leaflet-map mb-3"
        data-testid="interactive-leaflet-map"
        aria-label="Interactive map of searched place"
      />

      {selectedCity && (
        <div
          className="p-2 px-3 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2 mt-auto"
          style={{ backgroundColor: "var(--gt-surface-muted)" }}
          data-testid="selected-location-card"
        >
          <div className="flex-grow-1 min-w-0">
            <div className="fw-bold small text-truncate">
              {selectedCity.name || selectedCity.city}
            </div>
            <small className="text-secondary d-block text-truncate">
              {selectedCity.state || selectedCity.region || "India"}
            </small>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary flex-shrink-0"
            onClick={() => onAddToItinerary(selectedCity)}
          >
            + Add to Trip
          </button>
        </div>
      )}
    </div>
  );
}
