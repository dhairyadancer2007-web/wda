import React, { useEffect, useState } from "react";

export default function Navbar({
  isDark,
  onToggleTheme,
  wishlistCount,
  onOpenWishlist,
  onGoHome,
  onOpenSection
}) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed-top gt-navbar ${isScrolled ? "gt-navbar-scrolled" : ""}`}
      data-testid="main-navbar"
    >
      <nav className="navbar navbar-dark navbar-expand-lg container py-2" aria-label="Primary navigation">
        <a
          className="navbar-brand d-flex align-items-center gap-2"
          href="#hero"
          aria-label="GoTrip Home"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
        >
          <img
            src="/images/gotrip-logo.svg"
            alt="GoTrip Travel & Adventure Logo"
            className="gt-logo-img"
          />
        </a>

        <div className="d-flex align-items-center gap-2 order-lg-3">
          <button
            type="button"
            className="btn btn-sm rounded-pill d-flex align-items-center gap-1 gt-nav-pill-btn"
            onClick={onOpenWishlist}
            aria-label="Open Wishlist Drawer"
          >
            <span aria-hidden="true">♥</span>
            <span className="d-none d-sm-inline">Wishlist</span>
            <span className="badge rounded-pill text-bg-danger" data-testid="wishlist-badge">
              {wishlistCount}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-sm rounded-pill gt-btn-primary"
            onClick={onToggleTheme}
            aria-label="Toggle Light and Dark Mode"
            data-testid="theme-toggle-btn"
          >
            {isDark ? "☀ Light" : "☾ Dark"}
          </button>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#gotripNavbarCollapse"
            aria-controls="gotripNavbarCollapse"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        <div className="collapse navbar-collapse order-lg-2" id="gotripNavbarCollapse">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#explore"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("explore");
                }}
              >
                Explore
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#map-weather"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("map-weather");
                }}
              >
                Map &amp; Weather
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#commute"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("commute");
                }}
              >
                Commute
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#itinerary"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("itinerary");
                }}
              >
                Itinerary
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#hotels"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("hotels");
                }}
              >
                Hotels
              </a>
            </li>
            <li className="nav-item">
              <a
                className="nav-link gt-nav-link"
                href="#sos-safety"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSection("sos-safety");
                }}
              >
                SOS &amp; Safety
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
