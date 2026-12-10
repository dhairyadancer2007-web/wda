import React from "react";

export default function WalletAndSosPass({ selectedCity }) {
  const cityName = selectedCity?.city || selectedCity?.name || "India";

  const osmHospitalUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `hospital near ${cityName}`
  )}`;
  const osmPoliceUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `police station near ${cityName}`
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
            <div className="card gt-surface-card p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
              <div>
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

                <div className="p-3 rounded border mb-3" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
                  <div className="fw-bold small mb-2">Find Nearby Aid in {cityName}</div>
                  <div className="d-flex flex-wrap gap-2">
                    <a
                      href={osmHospitalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Nearest Hospitals in {cityName} ↗
                    </a>
                    <a
                      href={osmPoliceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-secondary"
                    >
                      Police Stations ↗
                    </a>
                  </div>
                </div>
              </div>

              <div className="alert alert-danger mb-0 small">
                <strong>Offline Safety Checklist:</strong> Safety Tip: Save your hotel address, blood group, and
                emergency contact number on your phone lock screen before heading out.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
