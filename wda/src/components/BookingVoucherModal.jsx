import React, { useEffect, useState } from "react";

function formatOfferRef(offerId) {
  const raw = String(offerId || "").trim();
  if (!raw) return "N/A";
  return raw.length > 12 ? `${raw.slice(0, 12)}...` : raw;
}

export default function BookingVoucherModal({
  bookingData,
  onClose
}) {
  const [guestName, setGuestName] = useState("Traveler Guest");
  const [guestEmail, setGuestEmail] = useState("traveler@gotrip.in");
  const [confirmedRef, setConfirmedRef] = useState("");

  useEffect(() => {
    setConfirmedRef("");
  }, [bookingData?.hotel?.id, bookingData?.offerId]);

  if (!bookingData || !bookingData.hotel) return null;

  const {
    hotel,
    offerId,
    checkIn,
    checkOut,
    nights,
    guests,
    checkoutUrl,
    prebookId
  } = bookingData;

  const badgeTone =
    hotel.providerType === "amadeus"
      ? "text-bg-success"
      : hotel.providerType === "liteapi"
      ? "text-bg-primary"
      : "text-bg-info";

  return (
    <>
      <div
        className="modal fade show d-block"
        id="bookingVoucherModal"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookingVoucherModalLabel"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content gt-surface-card border">
            <div className="modal-header border-bottom">
              <div>
                <span className={`badge ${badgeTone} mb-1`}>{hotel.providerBadge}</span>
                <h5 className="modal-title fw-bold mb-0" id="bookingVoucherModalLabel">
                  Verified Rate Booking Summary &amp; Voucher
                </h5>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
              ></button>
            </div>

            <div className="modal-body">
              <div className="p-3 rounded border mb-3" style={{ backgroundColor: "var(--gt-surface-muted)" }}>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h6 className="fw-bold mb-0">{hotel.name}</h6>
                    <small className="text-secondary">{hotel.city}</small>
                  </div>
                  <span className="badge text-bg-warning">★ {Number(hotel.rating || 4.4).toFixed(1)}</span>
                </div>

                <div className="small mb-2">
                  <strong>Room &amp; Policy:</strong> {hotel.roomCategory}
                </div>

                <div className="row g-2 small">
                  <div className="col-6">
                    <span className="text-secondary d-block">Offer Ref</span>
                    <strong className="font-monospace d-block text-truncate" title={String(prebookId || offerId || "")}>
                      {formatOfferRef(prebookId || offerId)}
                    </strong>
                  </div>
                  <div className="col-6">
                    <span className="text-secondary d-block">Guests &amp; Stay</span>
                    <strong>
                      {guests} Guest{guests > 1 ? "s" : ""} &bull; {nights} Night{nights > 1 ? "s" : ""}
                    </strong>
                  </div>
                  <div className="col-6">
                    <span className="text-secondary d-block">Check-In</span>
                    <strong>{checkIn}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-secondary d-block">Check-Out</span>
                    <strong>{checkOut}</strong>
                  </div>
                </div>

                <hr className="my-2" />

                <div className="d-flex justify-content-between align-items-center">
                  <span className="small text-secondary">
                    ₹{Number(hotel.perNightInr).toLocaleString("en-IN")} / night
                  </span>
                  <div className="text-end">
                    <small className="text-secondary d-block">Exact Quoted Total</small>
                    <strong className="fs-5 text-primary">
                      ₹{Number(hotel.totalStayInr).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>

              {confirmedRef ? (
                <div className="alert alert-success mb-0 small" role="status">
                  <div className="fw-bold mb-1">Reservation Voucher Generated: {confirmedRef}</div>
                  <div>
                    Guest: <strong>{guestName}</strong> ({guestEmail}) &bull; Locked Rate:{" "}
                    <strong>₹{Number(hotel.totalStayInr).toLocaleString("en-IN")}</strong> for {nights} night
                    {nights > 1 ? "s" : ""}.
                  </div>
                </div>
              ) : (
                <form
                  id="voucherConfirmForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setConfirmedRef(`GT-${String(offerId || Date.now()).slice(-6).toUpperCase()}`);
                  }}
                >
                  <div className="row g-2">
                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold mb-1" htmlFor="voucherGuestName">
                        Primary Guest Name
                      </label>
                      <input
                        id="voucherGuestName"
                        type="text"
                        className="form-control form-control-sm"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold mb-1" htmlFor="voucherGuestEmail">
                        Voucher Email
                      </label>
                      <input
                        id="voucherGuestEmail"
                        type="email"
                        className="form-control form-control-sm"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            <div className="modal-footer border-top d-flex flex-wrap gap-2">
              {checkoutUrl ? (
                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm gt-btn-primary me-auto"
                >
                  Continue to Checkout ↗
                </a>
              ) : (
                hotel.googleHotelsUrl && (
                  <a
                    href={hotel.googleHotelsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline-primary me-auto"
                  >
                    View Partner Rates ↗
                  </a>
                )
              )}

              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>
                Close
              </button>
              {!confirmedRef && (
                <button type="submit" form="voucherConfirmForm" className="btn btn-sm gt-btn-primary">
                  Confirm Rate Voucher
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  );
}
