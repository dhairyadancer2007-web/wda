import React, { useEffect, useState } from "react";
import { fetchNearbyEmergencyAid } from "../services/api-service";

function formatShortAddress(address, name) {
  const raw = String(address || "").trim();
  if (!raw) return "";
  const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const nameLower = String(name || "").trim().toLowerCase();
  if (parts.length > 1 && parts[0].toLowerCase() === nameLower) {
    parts.shift();
  }
  return parts.slice(0, 3).join(", ");
}

function AidListColumn({ title, badgeLabel, badgeClass, items, fallbackMsg }) {
  return (
    <div className="col-12 col-md-6">
      <div className="d-flex align-items-center gap-2 mb-2">
        <span className={`badge ${badgeClass}`}>{badgeLabel}</span>
        <span className="small fw-semibold text-secondary">{title}</span>
      </div>
      {items.length === 0 ? (
        <div className="small text-secondary p-2 px-3 rounded border" style={{ backgroundColor: "var(--gt-surface)" }}>
          {fallbackMsg}
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {items.map((item) => {
            const shortAddr = formatShortAddress(item.address, item.name);
            return (
              <div
                key={item.id}
                className="p-2 px-3 rounded border d-flex justify-content-between align-items-center gap-2 overflow-hidden"
                style={{ backgroundColor: "var(--gt-surface)" }}
              >
                <div className="flex-grow-1 min-w-0">
                  <div className="fw-semibold small text-truncate" title={item.name}>
                    {item.name}
                  </div>
                  <small className="text-secondary d-block text-truncate" title={item.address}>
                    {item.distanceKm.toFixed(1)} km away{shortAddr ? ` • ${shortAddr}` : ""}
                  </small>
                </div>
                <a
                  href={item.osmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-outline-primary py-1 px-2 flex-shrink-0 text-nowrap"
                >
                  Map ↗
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function WalletAndSosPass({ selectedCity }) {
  const cityName = selectedCity?.city || selectedCity?.name || "India";
  const hasCoords =
    Number.isFinite(Number(selectedCity?.lat)) && Number.isFinite(Number(selectedCity?.lng));

  const [nearbyAid, setNearbyAid] = useState({ police: [], hospitals: [] });
  const [isLoadingAid, setIsLoadingAid] = useState(false);

  useEffect(() => {
    if (!hasCoords) {
      setNearbyAid({ police: [], hospitals: [] });
      return undefined;
    }

    const controller = new AbortController();
    setIsLoadingAid(true);

    fetchNearbyEmergencyAid({
      lat: selectedCity.lat,
      lng: selectedCity.lng,
      cityName,
      signal: controller.signal
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setNearbyAid(res);
        setIsLoadingAid(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setIsLoadingAid(false);
      });

    return () => controller.abort();
  }, [selectedCity?.lat, selectedCity?.lng, cityName, hasCoords]);

  const osmHospitalUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `hospital ${cityName}`
  )}`;
  const osmPoliceUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `police ${cityName}`
  )}`;

  return (
    <section id="sos-safety" className="gt-section gt-section-alt">
      <div className="container">
        <div className="mb-4">
          <span className="gt-section-kicker">Offline Traveler Safety &amp; Instant Aid</span>
          <h2 className="fw-bold mb-1">Offline Emergency SOS &amp; Medical Aid</h2>
          <p className="text-secondary mb-0">
            Access one-tap national emergency helplines and nearby hospital or police station map searches.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-12">
            <div className="card gt-surface-card p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                <h5 className="fw-bold mb-0">One-Tap Emergency Helplines</h5>
                <span className="badge text-bg-danger">24x7 Active</span>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-12 col-sm-4">
                  <a href="tel:112" className="btn btn-danger w-100 py-2">
                    <div className="fs-4 fw-bold">112</div>
                    <small>Police SOS</small>
                  </a>
                </div>
                <div className="col-12 col-sm-4">
                  <a href="tel:108" className="btn btn-danger w-100 py-2">
                    <div className="fs-4 fw-bold">108</div>
                    <small>Ambulance</small>
                  </a>
                </div>
                <div className="col-12 col-sm-4">
                  <a href="tel:1363" className="btn btn-danger w-100 py-2">
                    <div className="fs-4 fw-bold">1363</div>
                    <small>Tourist Aid</small>
                  </a>
                </div>
              </div>

              <div className="p-3 rounded border mb-0" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <div className="fw-bold small">Find Nearby Aid in {cityName}</div>
                  <div className="d-flex flex-wrap gap-2">
                    <a
                      href={osmHospitalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Hospitals on Map ↗
                    </a>
                    <a
                      href={osmPoliceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Police Stations on Map ↗
                    </a>
                  </div>
                </div>

                {isLoadingAid ? (
                  <div className="small text-secondary py-2">
                    Finding nearby hospitals and police stations in {cityName}...
                  </div>
                ) : (
                  (nearbyAid.hospitals.length > 0 || nearbyAid.police.length > 0) && (
                    <div className="row g-3">
                      <AidListColumn
                        title="Nearby Hospitals"
                        badgeLabel="Medical"
                        badgeClass="text-bg-primary"
                        items={nearbyAid.hospitals}
                        fallbackMsg="No tagged hospitals returned nearby. Use Hospitals on Map above."
                      />
                      <AidListColumn
                        title="Nearby Police Stations"
                        badgeLabel="Police"
                        badgeClass="text-bg-danger"
                        items={nearbyAid.police}
                        fallbackMsg="No tagged police stations returned nearby. Use Police Stations on Map above."
                      />
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
