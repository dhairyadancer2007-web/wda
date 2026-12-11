import React, { useEffect, useState } from "react";
import { CITY_WEATHER } from "../data/weather";
import { WMO_WEATHER_MAP } from "../utils/travelLogic";
import { fetchLiveWeather } from "../services/api-service";
import LocationSearchInput from "./LocationSearchInput";

const DEFAULT_WEATHER = {
  temperature: 26,
  windspeed: 10,
  weathercode: 1,
  bestSeason: "Oct - Mar",
  advisory: "Comfortable weather for sightseeing and local walks."
};

export default function SeasonalWeather({ destinations, selectedCity, onSelectCity }) {
  const matchedKnown = destinations.find(
    (d) =>
      d.id === selectedCity?.id ||
      d.city.toLowerCase() === (selectedCity?.city || selectedCity?.name || "").toLowerCase()
  );
  const activeCityObj = matchedKnown || selectedCity || destinations[0];

  const baseWeather = (activeCityObj && CITY_WEATHER[activeCityObj.id]) || DEFAULT_WEATHER;
  const [liveWeather, setLiveWeather] = useState(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  useEffect(() => {
    if (!activeCityObj || !Number.isFinite(Number(activeCityObj.lat)) || !Number.isFinite(Number(activeCityObj.lng))) {
      setLiveWeather(null);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoadingWeather(true);
    setLiveWeather(null);

    fetchLiveWeather({
      lat: activeCityObj.lat,
      lng: activeCityObj.lng,
      signal: controller.signal
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setLiveWeather(result);
        setIsLoadingWeather(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setIsLoadingWeather(false);
      });

    return () => controller.abort();
  }, [activeCityObj?.id, activeCityObj?.lat, activeCityObj?.lng]);

  const weather = liveWeather
    ? {
        ...baseWeather,
        temperature: liveWeather.temperature,
        windspeed: liveWeather.windspeed,
        weathercode: liveWeather.weathercode
      }
    : baseWeather;

  const wmoInfo = WMO_WEATHER_MAP[weather.weathercode] || { label: "Pleasant", icon: "🌤️" };

  return (
    <div className="card gt-surface-card p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
          <h5 className="fw-bold mb-0">Seasonal Weather Guide</h5>
          <LocationSearchInput
            mode="city"
            items={destinations}
            selectedValue={activeCityObj}
            onSelect={(next) => {
              if (next) onSelectCity(next);
            }}
            placeholder="Search any city..."
            ariaLabel="Search city for weather guide"
            testId="weather-city-select"
          />
        </div>

        <div className="gt-weather-hero d-flex justify-content-between align-items-center mb-3">
          <div>
            <div className="display-5 fw-bold mb-0" data-testid="weather-temp-readout">
              {weather.temperature}°C
            </div>
            <div className="fw-semibold fs-5" data-testid="weather-city-name">
              {activeCityObj?.name || activeCityObj?.city}
            </div>
            <small className="opacity-75">
              {wmoInfo.label} • Wind {weather.windspeed} km/h
            </small>
          </div>
          <div className="display-3" aria-hidden="true">
            {wmoInfo.icon}
          </div>
        </div>

        <div className="row g-2 mb-3">
          <div className="col-6">
            <div className="p-3 rounded border h-100" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
              <small className="text-secondary d-block">Condition</small>
              <strong className="text-primary">{wmoInfo.label}</strong>
            </div>
          </div>
          <div className="col-6">
            <div className="p-3 rounded border h-100" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
              <small className="text-secondary d-block">Best Season</small>
              <strong className="text-primary">{weather.bestSeason}</strong>
            </div>
          </div>
        </div>

        <div className="p-3 rounded border mb-3" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
          <small className="text-secondary fw-semibold d-block mb-1">Travel Climate Advisory</small>
          <p className="small mb-0">{weather.advisory}</p>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
        <small className="text-secondary">
          {isLoadingWeather
            ? "Fetching live forecast..."
            : liveWeather
            ? `Source: ${liveWeather.source}`
            : "Source: Local Static Climate Dataset"}
        </small>
        <span className={`badge border ${liveWeather ? "text-bg-success" : "text-bg-light"}`}>
          {isLoadingWeather ? "Syncing..." : liveWeather ? "Live API" : "Offline Fallback"}
        </span>
      </div>
    </div>
  );
}
