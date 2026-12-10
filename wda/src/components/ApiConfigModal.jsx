import React, { useEffect, useState } from "react";

export default function ApiConfigModal({ isOpen, config, onSave, onClear, onClose }) {
  const [formState, setFormState] = useState(config);

  useEffect(() => {
    setFormState(config);
  }, [config, isOpen]);

  if (!isOpen) return null;

  const updateField = (key, value) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <div
        className="modal fade show d-block"
        id="apiConfigModal"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apiConfigModalLabel"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content gt-surface-card border">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSave(formState);
                onClose();
              }}
            >
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold" id="apiConfigModalLabel">
                  Live Hotel API Configuration
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={onClose}
                ></button>
              </div>

              <div className="modal-body row g-3">
                <div className="col-12">
                  <div className="alert alert-info py-2 mb-0 small">
                    All API keys are optional and kept only in active session memory. When left blank, GoTrip queries real OpenStreetMap hotel properties with live Google Hotels rate links automatically.
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="amadeusClientIdInput">
                    Amadeus Client ID
                  </label>
                  <input
                    id="amadeusClientIdInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Amadeus Self-Service Client ID"
                    value={formState.amadeusClientId || ""}
                    onChange={(e) => updateField("amadeusClientId", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="amadeusClientSecretInput">
                    Amadeus Client Secret
                  </label>
                  <input
                    id="amadeusClientSecretInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Amadeus Client Secret"
                    value={formState.amadeusClientSecret || ""}
                    onChange={(e) => updateField("amadeusClientSecret", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="amadeusBearerTokenInput">
                    Amadeus Bearer Token (Optional Alternative)
                  </label>
                  <input
                    id="amadeusBearerTokenInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Paste OAuth Bearer Token directly"
                    value={formState.amadeusBearerToken || ""}
                    onChange={(e) => updateField("amadeusBearerToken", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="liteApiKeyInput">
                    LiteAPI / Nuitee Key (Direct Checkout)
                  </label>
                  <input
                    id="liteApiKeyInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="sand_... or prod_..."
                    value={formState.liteApiKey || ""}
                    onChange={(e) => updateField("liteApiKey", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="googlePlacesKeyInput">
                    Google Places API Key (Optional Directory)
                  </label>
                  <input
                    id="googlePlacesKeyInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Google Places (New) Key"
                    value={formState.googlePlacesKey || ""}
                    onChange={(e) => updateField("googlePlacesKey", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="geoapifyKeyInput">
                    Geoapify Places Key (Optional Directory)
                  </label>
                  <input
                    id="geoapifyKeyInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Geoapify Free-Tier API Key"
                    value={formState.geoapifyKey || ""}
                    onChange={(e) => updateField("geoapifyKey", e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label fw-semibold small" htmlFor="unsplashKeyInput">
                    Unsplash Access Key (Attraction Photos)
                  </label>
                  <input
                    id="unsplashKeyInput"
                    type="password"
                    className="form-control form-control-sm"
                    placeholder="Unsplash Client ID / Access Key"
                    value={formState.unsplashKey || ""}
                    onChange={(e) => updateField("unsplashKey", e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger me-auto"
                  onClick={() => {
                    onClear();
                    onClose();
                  }}
                >
                  Clear All Keys
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-sm gt-btn-primary">
                  Save &amp; Fetch Live Rates
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  );
}
