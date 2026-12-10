import React, { useEffect, useState } from "react";
import { analyzeHotelOffers, sortAndFilterHotels } from "../utils/travelLogic";
import {
  buildGoogleHotelsUrl,
  fetchLiveHotels,
  getHotelArchitecturePhoto,
  prebookLiteApiOffer
} from "../services/api-service";
import BookingVoucherModal from "./BookingVoucherModal";

function formatOfferRef(offerId) {
  const raw = String(offerId || "").trim();
  if (!raw) return "N/A";
  return raw.length > 12 ? `${raw.slice(0, 12)}...` : raw;
}

function formatIsoOffsetDays(days) {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);
}

function computeStayNights(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
  return Number.isFinite(diff) && diff >= 1 ? diff : 1;
}

export default function HotelComparator({
  hotels = [],
  knownCities = [],
  activeCity = "",
  onCityChange,
  apiConfig = {}
}) {
  const [cityInput, setCityInput] = useState(activeCity || "Jaipur");
  const [checkIn, setCheckIn] = useState(() => formatIsoOffsetDays(7));
  const [checkOut, setCheckOut] = useState(() => formatIsoOffsetDays(10));
  const [guests, setGuests] = useState(2);
  const [sortBy, setSortBy] = useState("rating-desc");
  const [minRating, setMinRating] = useState(0);

  const [liveHotels, setLiveHotels] = useState([]);
  const [resolvedLocation, setResolvedLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [activeBooking, setActiveBooking] = useState(null);
  const [bookingLoadingId, setBookingLoadingId] = useState("");

  useEffect(() => {
    if (activeCity && activeCity !== cityInput) {
      setCityInput(activeCity);
    }
  }, [activeCity]);

  const queryCity = cityInput.trim() || "Jaipur";
  const nights = computeStayNights(checkIn, checkOut);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      fetchLiveHotels({
        cityName: queryCity,
        knownCities,
        curatedHotels: hotels,
        checkIn,
        checkOut,
        guests,
        nights,
        config: apiConfig,
        signal: controller.signal
      })
        .then((result) => {
          if (controller.signal.aborted) return;
          setLiveHotels(result.hotels || []);
          setResolvedLocation(result.location || null);
          setIsLoading(false);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setIsLoading(false);
        });
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    queryCity,
    checkIn,
    checkOut,
    guests,
    nights,
    apiConfig.amadeusClientId,
    apiConfig.amadeusClientSecret,
    apiConfig.amadeusBearerToken,
    apiConfig.liteApiKey,
    apiConfig.googlePlacesKey,
    apiConfig.geoapifyKey
  ]);

  const displayedHotels = sortAndFilterHotels(liveHotels, { sortBy, minRating });

  const handleBookHotel = async (hotel) => {
    setBookingLoadingId(hotel.id);
    let prebookData = null;

    if (hotel.providerType === "liteapi" && apiConfig.liteApiKey) {
      prebookData = await prebookLiteApiOffer({
        offerId: hotel.offerId,
        liteApiKey: apiConfig.liteApiKey
      });
    }

    setBookingLoadingId("");

    const finalCheckoutUrl = prebookData?.checkoutUrl || hotel.checkoutUrl;
    if (finalCheckoutUrl) {
      window.open(finalCheckoutUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setActiveBooking({
      hotel,
      offerId: hotel.offerId,
      prebookId: prebookData?.prebookId || "",
      checkoutUrl: "",
      checkIn,
      checkOut,
      nights,
      guests
    });
  };

  return (
    <section id="hotels" className="gt-section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="gt-section-kicker">Verified Hotel Rates &amp; Booking</span>
            <h2 className="fw-bold mb-1">
              {queryCity ? `Hotels in ${resolvedLocation?.cityName || queryCity}` : "Explore Verified Stays"}
            </h2>
            <p className="text-secondary mb-0">
              Compare live room rates and instant booking options across verified stays.
            </p>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="badge rounded-pill text-bg-primary px-3 py-2" data-testid="hotel-count-badge">
              {displayedHotels.length} Propert{displayedHotels.length === 1 ? "y" : "ies"}
            </span>
          </div>
        </div>

        <div className="card gt-surface-card p-3 p-md-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-4">
              <label htmlFor="hotel-city-search" className="form-label small fw-semibold mb-1">
                Destination Indian City
              </label>
              <input
                id="hotel-city-search"
                type="search"
                className="form-control"
                value={cityInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setCityInput(val);
                  if (onCityChange) onCityChange(val);
                }}
                placeholder="Type any Indian city (e.g. Mumbai, Jaipur, Manali)..."
              />
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="hotel-checkin" className="form-label small fw-semibold mb-1">
                Check-In
              </label>
              <input
                id="hotel-checkin"
                type="date"
                className="form-control"
                value={checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckIn(nextIn);
                  if (nextIn >= checkOut) {
                    const nextOut = new Date(nextIn);
                    nextOut.setDate(nextOut.getDate() + 1);
                    setCheckOut(nextOut.toISOString().slice(0, 10));
                  }
                }}
              />
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="hotel-checkout" className="form-label small fw-semibold mb-1">
                Check-Out ({nights}N)
              </label>
              <input
                id="hotel-checkout"
                type="date"
                className="form-control"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="hotel-guests" className="form-label small fw-semibold mb-1">
                Guests
              </label>
              <select
                id="hotel-guests"
                className="form-select"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value) || 2)}
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="hotel-sort-select" className="form-label small fw-semibold mb-1">
                Sort By
              </label>
              <select
                id="hotel-sort-select"
                className="form-select"
                data-testid="hotel-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="price-asc">Rate: Low to High</option>
                <option value="price-desc">Rate: High to Low</option>
                <option value="refundable">Free Cancellation First</option>
              </select>
            </div>

            <div className="col-12 d-flex flex-wrap justify-content-end align-items-center gap-2 pt-2 border-top">
              <div className="d-flex flex-wrap gap-1 align-items-center">
                {[
                  { label: "All Ratings", value: 0 },
                  { label: "4.0★+", value: 4.0 },
                  { label: "4.5★+", value: 4.5 }
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`btn btn-sm rounded-pill ${
                      minRating === opt.value ? "gt-btn-primary" : "btn-outline-secondary"
                    }`}
                    onClick={() => setMinRating(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-2" role="status" aria-hidden="true"></div>
            <div className="small text-secondary fw-semibold">
              Querying live hotel rates for {queryCity} ({nights} night{nights > 1 ? "s" : ""})...
            </div>
          </div>
        ) : displayedHotels.length === 0 ? (
          <div className="alert alert-info text-center py-4" role="status" data-testid="no-hotels-msg">
            <div className="mb-2">
              No hotels match the selected criteria in <strong>{queryCity}</strong>.
            </div>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <button
                type="button"
                className="btn btn-sm gt-btn-primary"
                onClick={() => setMinRating(0)}
              >
                Reset Rating Filter
              </button>
              <a
                href={buildGoogleHotelsUrl({
                  hotelName: "hotels",
                  city: queryCity,
                  checkIn,
                  checkOut
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-primary"
              >
                Search Stays in {queryCity} ↗
              </a>
            </div>
          </div>
        ) : (
          <div className="row g-4" data-testid="hotels-grid">
            {displayedHotels.map((hotel, idx) => {
              const stats = analyzeHotelOffers(hotel);
              if (!stats.perNightInr) return null;

              const badgeTone =
                hotel.providerType === "amadeus"
                  ? "text-bg-success"
                  : hotel.providerType === "liteapi"
                  ? "text-bg-primary"
                  : "text-bg-info";

              const isBookingBusy = bookingLoadingId === hotel.id;
              const fallbackPhoto = getHotelArchitecturePhoto(idx);
              const cardPhoto = hotel.image || fallbackPhoto;

              return (
                <div key={hotel.id} className="col-12 col-md-6 col-lg-4">
                  <article className="card h-100 gt-surface-card overflow-hidden" data-testid={`hotel-card-${hotel.id}`}>
                    <img
                      src={cardPhoto}
                      alt={hotel.name}
                      className="card-img-top"
                      style={{ height: "180px", objectFit: "cover" }}
                      loading="lazy"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fallbackApplied) {
                          e.currentTarget.dataset.fallbackApplied = "1";
                          e.currentTarget.src = fallbackPhoto;
                        }
                      }}
                    />

                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                        <span className={`badge ${badgeTone}`} data-testid={`hotel-provider-${hotel.id}`}>
                          {stats.providerBadge}
                        </span>
                        <span className="badge text-bg-warning">
                          ★ {Number(hotel.rating).toFixed(1)} ({hotel.reviewCount})
                        </span>
                      </div>

                      <h5 className="card-title fw-bold mb-1">{hotel.name}</h5>
                      <small className="text-secondary d-block mb-2">{hotel.city}</small>

                      <div
                        className="p-2 rounded border small mb-2"
                        style={{ backgroundColor: "var(--gt-surface-muted)" }}
                      >
                        <div className="fw-semibold">{stats.roomCategory}</div>
                        <div
                          className="text-secondary font-monospace text-truncate"
                          style={{ fontSize: "0.75rem" }}
                          title={String(hotel.offerId || "")}
                          data-testid={`hotel-offer-ref-${hotel.id}`}
                        >
                          Offer Ref: {formatOfferRef(hotel.offerId)}
                        </div>
                      </div>

                      {Array.isArray(hotel.amenities) && hotel.amenities.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mb-3">
                          {hotel.amenities.map((perk) => (
                            <span key={perk} className="gt-nearby-pill">
                              {perk}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-2 border-top mb-3">
                        <div className="d-flex justify-content-between align-items-baseline">
                          <div>
                            <small className="text-secondary d-block">Nightly Rate</small>
                            <span className="fs-5 fw-bold text-primary">
                              ₹{stats.perNightInr.toLocaleString("en-IN")}
                            </span>
                            <small className="text-secondary">/night</small>
                          </div>
                          <div className="text-end">
                            <small className="text-secondary d-block">
                              Total ({nights}N, {guests}G)
                            </small>
                            <strong className="text-success">
                              ₹{stats.totalStayInr.toLocaleString("en-IN")}
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="d-grid gap-2">
                        {hotel.providerType === "google_hotels" && hotel.googleHotelsUrl ? (
                          <>
                            <a
                              href={hotel.googleHotelsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn gt-btn-primary w-100"
                              data-testid={`book-hotel-${hotel.id}`}
                            >
                              Book at Exact Rate &rarr;
                            </a>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary w-100"
                              onClick={() =>
                                setActiveBooking({
                                  hotel,
                                  offerId: hotel.offerId,
                                  prebookId: "",
                                  checkoutUrl: "",
                                  checkIn,
                                  checkOut,
                                  nights,
                                  guests
                                })
                              }
                            >
                              View Rate Summary Voucher
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn gt-btn-primary w-100"
                              disabled={isBookingBusy}
                              onClick={() => handleBookHotel(hotel)}
                              data-testid={`book-hotel-${hotel.id}`}
                            >
                              {isBookingBusy ? "Preparing Rate Checkout..." : "Book at Exact Rate →"}
                            </button>
                            {hotel.googleHotelsUrl && (
                              <a
                                href={hotel.googleHotelsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-outline-secondary w-100"
                              >
                                View Partner Rates ↗
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BookingVoucherModal bookingData={activeBooking} onClose={() => setActiveBooking(null)} />
    </section>
  );
}
