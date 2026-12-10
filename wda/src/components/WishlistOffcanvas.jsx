import React from "react";
import {
  getCachedLandmarkImage,
  getCleanLandmarkFallback,
  getLandmarkFallbackUrl
} from "../utils/landmarkImages";

export default function WishlistOffcanvas({
  isOpen,
  onClose,
  wishlist,
  landmarkImages = {},
  onRemove,
  onAddToItinerary
}) {
  return (
    <>
      <div
        className={`offcanvas offcanvas-end ${isOpen ? "show" : ""}`}
        tabIndex="-1"
        id="wishlistOffcanvas"
        aria-labelledby="wishlistOffcanvasLabel"
        style={{ visibility: isOpen ? "visible" : "hidden" }}
      >
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title fw-bold" id="wishlistOffcanvasLabel">
            ♥ Saved Wishlist ({wishlist.length})
          </h5>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
        </div>

        <div className="offcanvas-body d-flex flex-column gap-3">
          {wishlist.length === 0 ? (
            <div className="text-center text-secondary py-5">
              <p className="mb-1 fw-semibold">Your Wishlist is empty</p>
              <small>Click the heart button on any landmark card to save it here for your trip session.</small>
            </div>
          ) : (
            wishlist.map((place) => {
              const svgFallback = getCleanLandmarkFallback(place);
              const photoFallback = getLandmarkFallbackUrl(place);
              const thumbSrc =
                landmarkImages[place.id] || getCachedLandmarkImage(place.id) || photoFallback;
              return (
              <div key={place.id} className="card gt-surface-card p-2">
                <div className="d-flex gap-2 align-items-center">
                  <img
                    src={thumbSrc}
                    alt={`${place.name} in ${place.city}`}
                    width="64"
                    height="64"
                    className="rounded object-fit-cover flex-shrink-0"
                    loading="lazy"
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (!el.dataset.photoFallbackApplied && photoFallback !== svgFallback && el.src !== photoFallback) {
                        el.dataset.photoFallbackApplied = "1";
                        el.src = photoFallback;
                      } else if (!el.dataset.svgFallbackApplied) {
                        el.dataset.svgFallbackApplied = "1";
                        el.src = svgFallback;
                      }
                    }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-bold text-truncate">{place.name}</div>
                    <small className="text-secondary d-block">
                      ₹{place.price.toLocaleString("en-IN")} • ★ {place.rating}
                    </small>
                    <div className="d-flex gap-2 mt-1">
                      <button
                        type="button"
                        className="btn btn-sm gt-btn-primary py-0 px-2"
                        onClick={() => onAddToItinerary(place)}
                      >
                        + Add to Trip
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        onClick={() => onRemove(place.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>
      {isOpen && <div className="offcanvas-backdrop fade show" onClick={onClose}></div>}
    </>
  );
}

