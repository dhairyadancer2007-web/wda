import React, { useEffect, useRef, useState } from "react";
import { CITY_BUS_STOPS, CITY_PICKUP_POINTS } from "../data/tariffs";
import { fetchLiveBusStops } from "../services/api-service";
import LocationSearchInput from "./LocationSearchInput";

export default function CommuteAndScamGuard({
  destinations,
  selectedCity,
  onSelectCity
}) {
  const [busStops, setBusStops] = useState([]);
  const [transitMode, setTransitMode] = useState("idle");
  const [isCheckingTransit, setIsCheckingTransit] = useState(false);
  const transitAbortRef = useRef(null);

  const matchedKnown = destinations.find(
    (d) =>
      d.id === selectedCity?.id ||
      d.city.toLowerCase() === (selectedCity?.city || selectedCity?.name || "").toLowerCase()
  );
  const activeCityObj = matchedKnown || selectedCity || destinations[0];

  const activeCityName = activeCityObj?.city || activeCityObj?.name || "Jaipur";
  const [transitMessage, setTransitMessage] = useState(
    () => `Look up public bus stops in ${activeCityName}.`
  );

  useEffect(() => {
    transitAbortRef.current?.abort();
    setBusStops([]);
    setTransitMode("idle");
    setIsCheckingTransit(false);
    setTransitMessage(`Look up public bus stops in ${activeCityName}.`);
  }, [activeCityObj?.id, activeCityName]);

  useEffect(() => () => transitAbortRef.current?.abort(), []);

  const handleCheckTransit = async () => {
    if (!activeCityObj) return;
    transitAbortRef.current?.abort();
    const controller = new AbortController();
    transitAbortRef.current = controller;

    setIsCheckingTransit(true);
    setTransitMessage(`Searching live bus stops near ${activeCityName}...`);

    try {
      const localStops = CITY_BUS_STOPS[activeCityName] || [];
      const result = await fetchLiveBusStops({
        lat: activeCityObj.lat,
        lng: activeCityObj.lng,
        cityName: activeCityName,
        knownStops: localStops,
        signal: controller.signal
      });

      if (controller.signal.aborted) return;

      if (!result.stops || result.stops.length === 0) {
        setBusStops([]);
        setTransitMode("fallback");
        setTransitMessage(
          `No scheduled local bus stops found near ${activeCityName}. Use the Bus Stop map link above.`
        );
      } else {
        setBusStops(result.stops);
        setTransitMode("stops");
        setTransitMessage(
          `Showing ${result.stops.length} public bus stop(s) in ${activeCityName} (${result.source}):`
        );
      }
      setIsCheckingTransit(false);
    } catch (err) {
      if (err?.name === "AbortError") return;
      setIsCheckingTransit(false);
      setTransitMode("fallback");
      setTransitMessage(
        `Unable to reach live transit API for ${activeCityName}. Use the Bus Stop map link above.`
      );
    }
  };

  const pickupInfo = CITY_PICKUP_POINTS[activeCityName]?.busStop || {
    name: `${activeCityName} Main Bus Terminal / City Bus Stop`,
    statusBadge: "City Transit Stop"
  };

  const busMapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `bus ${activeCityName}`
  )}`;

  return (
    <section id="commute" className="gt-section">
      <div className="container">
        <div className="mb-4">
          <span className="gt-section-kicker">Last-Mile Transit Lookup</span>
          <h2 className="fw-bold mb-1">Hyper-Local Commute Finder</h2>
          <p className="text-secondary mb-0">
            Locate public bus stops and city bus terminals across any searched Indian city.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-12">
            <div className="card gt-surface-card p-3 p-md-4 h-100">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                <h5 className="fw-bold mb-0">Local Bus Stops &amp; Terminals</h5>
                <LocationSearchInput
                  mode="city"
                  items={destinations}
                  selectedValue={activeCityObj}
                  onSelect={(next) => {
                    if (next) onSelectCity(next);
                  }}
                  placeholder="Search any city..."
                  ariaLabel="Search city for transit lookup"
                  testId="commute-city-select"
                />
              </div>

              <div className="row g-2 mb-3" data-testid="pickup-points-grid">
                <div className="col-12">
                  <div
                    className="p-3 rounded border d-flex flex-wrap justify-content-between align-items-center gap-2"
                    style={{ backgroundColor: "var(--gt-surface-muted)" }}
                  >
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="badge text-bg-success">Bus Stop</span>
                        <small className="fw-semibold text-primary">
                          {pickupInfo.statusBadge || "City Transit Stop"}
                        </small>
                      </div>
                      <div className="fw-bold small">{pickupInfo.name}</div>
                    </div>
                    <a
                      href={busMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Open on Map ↗
                    </a>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                <button
                  type="button"
                  className="btn btn-sm gt-btn-primary"
                  disabled={isCheckingTransit}
                  onClick={handleCheckTransit}
                >
                  {isCheckingTransit ? "Searching Live Bus Stops..." : "Find Local Bus Stops"}
                </button>
              </div>

              <p className="small text-secondary mb-3" data-testid="transit-status-msg">
                {transitMessage}
              </p>

              {transitMode === "stops" && busStops.length > 0 && (
                <div className="d-flex flex-column gap-2 mb-3" data-testid="bus-stops-list">
                  {busStops.map((stop) => (
                    <div
                      key={stop.id}
                      className="p-2 px-3 rounded border d-flex justify-content-between align-items-center gap-2"
                      style={{ backgroundColor: "var(--gt-surface-muted)" }}
                    >
                      <div className="flex-grow-1 min-w-0">
                        <div className="fw-semibold text-truncate">{stop.name}</div>
                        <small className="text-secondary">
                          {stop.meters} m away &bull; ~{stop.walkMinutes} min walk (80 m/min)
                        </small>
                      </div>
                      <span className="badge text-bg-success flex-shrink-0">Bus Transit</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="alert alert-info mb-0 small mt-auto">
                <strong>Hyper-Local Commute Hack:</strong>{" "}
                {activeCityObj?.commuteHack || `Check local city bus depots and public transit stands in ${activeCityName}.`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
