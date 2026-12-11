import React, { useEffect, useState } from "react";
import {
  computeDayMetrics,
  getItineraryDaysList,
  getLightRecommendations,
  MAX_TRIP_DAYS
} from "../utils/travelLogic";
import LocationSearchInput from "./LocationSearchInput";

export default function ItineraryPlanner({
  destinations,
  selectedCity,
  itinerary,
  tripDays = 1,
  onTripDaysChange,
  activeDay,
  onSelectDay,
  onAddItem,
  onRemoveItem,
  onReorderItem
}) {
  const [selectedSpot, setSelectedSpot] = useState(
    () => destinations.find((d) => d.id === selectedCity?.id) || destinations[0] || null
  );
  const [localTripDays, setLocalTripDays] = useState(tripDays);

  const effectiveTripDays = onTripDaysChange ? tripDays : localTripDays;
  const updateTripDays = (val) => {
    const clamped = Math.min(MAX_TRIP_DAYS, Math.max(1, Number(val) || 1));
    if (onTripDaysChange) {
      onTripDaysChange(clamped);
    } else {
      setLocalTripDays(clamped);
    }
  };

  useEffect(() => {
    const maxItemDay = itinerary.reduce((max, item) => Math.max(max, Number(item.day) || 1), 1);
    const highestNeeded = Math.min(MAX_TRIP_DAYS, Math.max(maxItemDay, Number(activeDay) || 1));
    if (highestNeeded > effectiveTripDays) {
      updateTripDays(highestNeeded);
    }
  }, [itinerary, activeDay]);

  useEffect(() => {
    const exactMatch = destinations.find((d) => d.id === selectedCity?.id);
    const cityFirstMatch = destinations.find(
      (d) => (d.city || "").toLowerCase() === (selectedCity?.city || selectedCity?.name || "").toLowerCase()
    );
    const targetSpot = exactMatch || cityFirstMatch;
    if (targetSpot) {
      setSelectedSpot(targetSpot);
    } else if (selectedCity?.name) {
      setSelectedSpot({
        ...selectedCity,
        price: selectedCity.price || 800,
        fatiguePoints: selectedCity.fatiguePoints || 25,
        category: selectedCity.category || "Heritage"
      });
    } else if (destinations.length > 0 && !selectedSpot) {
      setSelectedSpot(destinations[0]);
    }
  }, [selectedCity?.id, selectedCity?.city, selectedCity?.name, destinations]);

  const daysList = getItineraryDaysList(itinerary, effectiveTripDays, activeDay);
  const metrics = computeDayMetrics(itinerary, activeDay);
  const lightSpots = getLightRecommendations(destinations).slice(0, 4);

  const progressBarClass =
    metrics.fatigueScore > 80
      ? "bg-danger"
      : metrics.fatigueScore >= 71
      ? "bg-warning"
      : "bg-success";

  return (
    <section id="itinerary" className="gt-section gt-section-alt">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="gt-section-kicker">Fatigue-Aware Multi-Day Trip Planner</span>
            <h2 className="fw-bold mb-1">Day-by-Day Itinerary Builder</h2>
            <p className="text-secondary mb-0">
              Monitor cumulative walking intensity per day and swap strenuous stops for relaxing spots.
            </p>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="input-group input-group-sm" style={{ width: "auto" }}>
              <label htmlFor="trip-days-input" className="input-group-text fw-semibold">
                Trip Days (1–{MAX_TRIP_DAYS})
              </label>
              <input
                id="trip-days-input"
                type="number"
                min="1"
                max={MAX_TRIP_DAYS}
                className="form-control"
                style={{ minWidth: "68px", maxWidth: "74px" }}
                value={effectiveTripDays}
                data-testid="trip-days-input"
                onChange={(e) => {
                  const next = Math.min(MAX_TRIP_DAYS, Math.max(1, Number(e.target.value) || 1));
                  updateTripDays(next);
                  if (activeDay > next) onSelectDay(next);
                }}
              />
            </div>
            <span className="badge rounded-pill text-bg-dark fs-6 px-3 py-2" data-testid="itinerary-total-cost">
              Total Trip Cost: ₹{metrics.totalTripCost.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <div className="card gt-surface-card p-3 p-md-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom">
            <ul className="nav nav-tabs border-0 flex-wrap gap-1" role="tablist">
              {daysList.map((day) => {
                const count = itinerary.filter((i) => i.day === day).length;
                return (
                  <li key={day} className="nav-item" role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeDay === day}
                      className={`nav-link fw-bold ${activeDay === day ? "active bg-primary text-white rounded-pill" : ""}`}
                      onClick={() => onSelectDay(day)}
                    >
                      Day {day} ({count})
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="d-flex flex-wrap gap-2 align-items-center">
              <select
                className="form-select form-select-sm w-auto"
                aria-label="Target itinerary day"
                data-testid="itinerary-day-select"
                value={activeDay}
                onChange={(e) => {
                  const chosenDay = Math.min(MAX_TRIP_DAYS, Math.max(1, Number(e.target.value) || 1));
                  if (chosenDay > effectiveTripDays) updateTripDays(chosenDay);
                  onSelectDay(chosenDay);
                }}
              >
                {daysList.map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
              <LocationSearchInput
                mode="place"
                items={destinations}
                selectedValue={selectedSpot}
                onSelect={(place) => setSelectedSpot(place)}
                placeholder="Search any spot or landmark..."
                ariaLabel="Search destination to add"
                testId="itinerary-spot-select"
                formatOptionSubtext={(d) =>
                  `${d.city || d.state || "India"} • ${d.fatiguePoints || 25} pts • ₹${(
                    d.price || 800
                  ).toLocaleString("en-IN")}`
                }
              />
              <button
                type="button"
                className="btn btn-sm gt-btn-primary"
                disabled={!selectedSpot}
                onClick={() => {
                  if (selectedSpot) onAddItem(selectedSpot, activeDay);
                }}
              >
                + Add to Day {activeDay}
              </button>
            </div>
          </div>

          <div className="p-3 rounded my-3" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <span className="fw-semibold">
                Day {activeDay} ({metrics.dayItems.length} item{metrics.dayItems.length === 1 ? "" : "s"}) &bull; Fatigue Score:{" "}
                <strong data-testid="fatigue-score-value">{metrics.fatigueScore}</strong> / 100 &bull; Day Cost:{" "}
                <strong>₹{metrics.dayCost.toLocaleString("en-IN")}</strong>
              </span>
              <span
                className={`badge ${
                  metrics.isHighFatigue
                    ? "text-bg-danger"
                    : metrics.isGreenZone
                    ? "text-bg-success"
                    : "text-bg-secondary"
                }`}
              >
                {metrics.isHighFatigue
                  ? "Overpacked (> 80 pts)"
                  : metrics.isGreenZone
                  ? "Green Zone (30–75 pts)"
                  : "Light Pace"}
              </span>
            </div>

            <div className="progress" style={{ height: "14px" }}>
              <div
                className={`progress-bar ${progressBarClass}`}
                role="progressbar"
                data-testid="fatigue-progress-bar"
                style={{ width: `${metrics.progressPercent}%` }}
                aria-valuenow={metrics.fatigueScore}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                {metrics.progressPercent}%
              </div>
            </div>

            {metrics.isHighFatigue && (
              <div className="alert alert-danger mt-3 mb-0" role="alert" data-testid="high-fatigue-warning">
                <strong>High Fatigue Warning!</strong> Day {activeDay} exceeds 80 fatigue points. Consider
                swapping a strenuous activity for a relaxing low-fatigue spot (≤ 20 pts):
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {lightSpots.map((spot) => (
                    <button
                      key={spot.id}
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onAddItem(spot, activeDay)}
                    >
                      + {spot.name} ({spot.fatiguePoints} pts)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {metrics.dayItems.length === 0 ? (
            <div className="text-center text-secondary py-4" data-testid="itinerary-empty-state">
              No places added yet. Search any spot above or click + Add on any Explore card.
            </div>
          ) : (
            <ul className="list-group">
              {metrics.dayItems.map((item, idx) => (
                <li
                  key={item.instanceId}
                  className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2"
                >
                  <div>
                    <div className="fw-bold">{item.name}</div>
                    <small className="text-secondary">{item.category}</small>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span className="badge text-bg-info">{item.fatiguePoints} pts</span>
                    <span className="fw-bold">₹{item.price.toLocaleString("en-IN")}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={idx === 0}
                      onClick={() => onReorderItem(item.instanceId, -1)}
                      aria-label={`Move ${item.name} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={idx === metrics.dayItems.length - 1}
                      onClick={() => onReorderItem(item.instanceId, 1)}
                      aria-label={`Move ${item.name} down`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onRemoveItem(item.instanceId)}
                      aria-label={`Remove ${item.name}`}
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
