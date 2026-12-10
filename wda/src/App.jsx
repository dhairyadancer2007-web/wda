import React, { useEffect, useState } from "react";
import { CITIES, DESTINATIONS } from "./data/destinations";
import { HOTELS } from "./data/hotels";
import {
  filterAndSortDestinations,
  findCityByQuery
} from "./utils/travelLogic";
import { fetchLandmarkImage } from "./utils/landmarkImages";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import DestinationExplorer from "./components/DestinationExplorer";
import WishlistOffcanvas from "./components/WishlistOffcanvas";
import DestinationMap from "./components/DestinationMap";
import SeasonalWeather from "./components/SeasonalWeather";
import CommuteAndScamGuard from "./components/CommuteAndScamGuard";
import ItineraryPlanner from "./components/ItineraryPlanner";
import HotelComparator from "./components/HotelComparator";
import WalletAndSosPass from "./components/WalletAndSosPass";
import ApiConfigModal from "./components/ApiConfigModal";
import {
  clearApiConfig,
  getActiveProviderCount,
  getApiConfig,
  saveApiConfig
} from "./services/api-service";

const WISHLIST_STORAGE_KEY = "gotrip_wishlist_v2";
const ITINERARY_STORAGE_KEY = "gotrip_itinerary_v2";
const LEGACY_STORAGE_KEYS = ["gotrip_wishlist", "gotrip_itinerary", "wishlist", "itinerary"];

function readStoredList(storageKey) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    LEGACY_STORAGE_KEYS.forEach((legacyKey) => window.localStorage.removeItem(legacyKey));
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && !String(item.instanceId || "").startsWith("seed-"));
  } catch {
    return [];
  }
}

function writeStoredList(storageKey, items) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    return;
  }
}

function createInstanceId() {
  return `item-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export default function App() {
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [maxBudget, setMaxBudget] = useState(5000);
  const [selectedCity, setSelectedCity] = useState(CITIES[1]);
  const [hotelCityFilter, setHotelCityFilter] = useState("Jaipur");
  const [wishlist, setWishlist] = useState(() => readStoredList(WISHLIST_STORAGE_KEY));
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [activeDay, setActiveDay] = useState(1);
  const [itinerary, setItinerary] = useState(() => readStoredList(ITINERARY_STORAGE_KEY));
  const [landmarkImages, setLandmarkImages] = useState({});
  const [apiConfig, setApiConfig] = useState(() => getApiConfig());
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    writeStoredList(WISHLIST_STORAGE_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStoredList(ITINERARY_STORAGE_KEY, itinerary);
  }, [itinerary]);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const timer = setTimeout(() => setToastMsg(""), 2800);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const filteredPlaces = filterAndSortDestinations(DESTINATIONS, {
    searchText,
    category: selectedCategory,
    maxBudget
  });

  useEffect(() => {
    const query = searchText.trim();
    if (query.length < 2) return;

    const matchedCity =
      findCityByQuery(CITIES, query) ||
      (filteredPlaces.length > 0 ? findCityByQuery(CITIES, filteredPlaces[0].city) : null);

    if (matchedCity) {
      setSelectedCity(matchedCity);
      setHotelCityFilter(matchedCity.city);
    }
  }, [searchText]);

  const showcaseDestinations = ["jaipur", "manali", "south-goa"]
    .map((id) => CITIES.find((c) => c.id === id))
    .filter(Boolean);

  const wishlistIds = wishlist.map((item) => item.id);

  const openSection = (sectionId) => {
    setIsWorkspaceOpen(true);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleHeroExploreNow = () => {
    const trimmed = searchText.trim();
    setSelectedCategory("All");
    if (trimmed.length >= 2) {
      const matchedCity = findCityByQuery(CITIES, trimmed);
      if (matchedCity) {
        setSelectedCity(matchedCity);
        setHotelCityFilter(matchedCity.city);
      }
    }
    openSection("explore");
  };

  const handleGoHome = () => {
    setIsWorkspaceOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCitySync = (place) => {
    setSelectedCity(place);
    if (place?.city || place?.name) {
      setHotelCityFilter(place.city || place.name);
    }
  };

  const handleSelectShowcaseCity = (cityObj) => {
    setSelectedCity(cityObj);
    setHotelCityFilter(cityObj.city || cityObj.name);
    setSearchText(cityObj.city || cityObj.name);
    setSelectedCategory("All");
    openSection("explore");
  };

  const handleOpenHotelsForCity = (cityName) => {
    if (cityName) {
      setHotelCityFilter(cityName);
    }
    openSection("hotels");
  };

  const handleToggleWishlist = (place) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === place.id);
      const next = exists ? prev.filter((item) => item.id !== place.id) : [...prev, place];
      setToastMsg(exists ? `Removed ${place.name} from Wishlist` : `Saved ${place.name} to Wishlist`);
      return next;
    });
  };

  const handleRemoveWishlist = (id) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddToItinerary = (place, targetDay = activeDay) => {
    const safeDay = Math.max(1, Math.min(20, Number(targetDay) || 1));
    const entry = {
      instanceId: createInstanceId(),
      day: safeDay,
      id: place.id,
      name: place.name,
      category: place.category || "Heritage",
      price: place.price || 800,
      fatiguePoints: place.fatiguePoints || 20
    };
    setItinerary((prev) => [...prev, entry]);
    setActiveDay(safeDay);
    setToastMsg(`Added ${place.name} to Day ${safeDay}`);
  };

  const handleRemoveItineraryItem = (instanceId) => {
    setItinerary((prev) => prev.filter((item) => item.instanceId !== instanceId));
  };

  const handleResolveLandmarkImage = (placeId, url) => {
    if (!placeId || !url) return;
    setLandmarkImages((prev) => (prev[placeId] === url ? prev : { ...prev, [placeId]: url }));
  };

  useEffect(() => {
    if (!isWishlistOpen || wishlist.length === 0) return undefined;
    const controller = new AbortController();
    wishlist.forEach((place) => {
      if (!landmarkImages[place.id]) {
        fetchLandmarkImage(place, controller.signal)
          .then((url) => {
            if (!controller.signal.aborted && url) {
              handleResolveLandmarkImage(place.id, url);
            }
          })
          .catch(() => {});
      }
    });
    return () => controller.abort();
  }, [isWishlistOpen, wishlist]);

  useEffect(() => {
    if (!selectedCity?.id || landmarkImages[selectedCity.id]) return undefined;
    const controller = new AbortController();
    fetchLandmarkImage(selectedCity, controller.signal)
      .then((url) => {
        if (!controller.signal.aborted && url) {
          handleResolveLandmarkImage(selectedCity.id, url);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [selectedCity?.id]);

  const handleReorderItineraryItem = (instanceId, delta) => {
    setItinerary((prev) => {
      const dayIndices = [];
      prev.forEach((item, idx) => {
        if (item.day === activeDay) dayIndices.push(idx);
      });
      const pos = dayIndices.findIndex((i) => prev[i].instanceId === instanceId);
      const targetPos = pos + delta;
      if (pos < 0 || targetPos < 0 || targetPos >= dayIndices.length) return prev;
      const next = [...prev];
      const a = dayIndices[pos];
      const b = dayIndices[targetPos];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const handleSaveApiConfig = (nextCfg) => {
    const saved = saveApiConfig(nextCfg);
    setApiConfig(saved);
    setToastMsg("Hotel API configuration updated for this session");
  };

  const handleClearApiConfig = () => {
    const cleared = clearApiConfig();
    setApiConfig(cleared);
    setToastMsg("API keys cleared; using live OpenStreetMap + Google Hotels directory");
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onGoHome={handleGoHome}
        onOpenSection={openSection}
        apiKeyCount={getActiveProviderCount(apiConfig)}
        onOpenApiConfig={() => setIsApiModalOpen(true)}
      />

      <ApiConfigModal
        isOpen={isApiModalOpen}
        config={apiConfig}
        onSave={handleSaveApiConfig}
        onClear={handleClearApiConfig}
        onClose={() => setIsApiModalOpen(false)}
      />

      <WishlistOffcanvas
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        landmarkImages={landmarkImages}
        onRemove={handleRemoveWishlist}
        onAddToItinerary={(place) => {
          handleAddToItinerary(place, activeDay);
          setIsWishlistOpen(false);
          openSection("itinerary");
        }}
      />

      {toastMsg && (
        <div
          className="position-fixed bottom-0 end-0 p-3"
          style={{ zIndex: 1080 }}
          role="status"
          aria-live="polite"
        >
          <div className="toast show align-items-center text-bg-dark border-0 shadow-lg">
            <div className="d-flex">
              <div className="toast-body fw-semibold">{toastMsg}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close notification"
                onClick={() => setToastMsg("")}
              ></button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow-1">
        <HeroSection
          isLandingOnly={!isWorkspaceOpen}
          searchText={searchText}
          onSearchChange={setSearchText}
          onExploreNow={handleHeroExploreNow}
          onOpenHotels={() => handleOpenHotelsForCity(selectedCity?.city || selectedCity?.name)}
          onOpenSection={openSection}
          showcaseDestinations={showcaseDestinations}
          onSelectShowcase={handleSelectShowcaseCity}
        />

        {isWorkspaceOpen && (
          <>
            <DestinationExplorer
              places={filteredPlaces}
              searchText={searchText}
              onSearchChange={setSearchText}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              maxBudget={maxBudget}
              onMaxBudgetChange={setMaxBudget}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectCity={handleSelectCitySync}
              onAddToItinerary={handleAddToItinerary}
              onOpenHotelsForCity={handleOpenHotelsForCity}
              onBackToHero={handleGoHome}
              activeDay={activeDay}
              landmarkImages={landmarkImages}
              onResolveImage={handleResolveLandmarkImage}
            />

            <section id="map-weather" className="gt-section gt-section-alt">
              <div className="container">
                <div className="mb-4">
                  <span className="gt-section-kicker">Coordinates Preview &amp; Seasonal Weather</span>
                  <h2 className="fw-bold mb-1">Destination Coordinates &amp; Weather Guide</h2>
                  <p className="text-secondary mb-0">
                    Inspect Indian landmark coordinates with OpenStreetMap links and view seasonal climate guides for
                    your selected destination.
                  </p>
                </div>

                <div className="row g-4">
                  <div className="col-12 col-lg-7">
                    <DestinationMap
                      filteredPlaces={filteredPlaces}
                      selectedCity={selectedCity}
                      onSelectCity={handleSelectCitySync}
                      onAddToItinerary={handleAddToItinerary}
                      landmarkImages={landmarkImages}
                    />
                  </div>
                  <div className="col-12 col-lg-5">
                    <SeasonalWeather
                      destinations={CITIES}
                      selectedCity={selectedCity}
                      onSelectCity={handleSelectCitySync}
                    />
                  </div>
                </div>
              </div>
            </section>

            <CommuteAndScamGuard
              destinations={CITIES}
              selectedCity={selectedCity}
              onSelectCity={handleSelectCitySync}
            />

            <ItineraryPlanner
              destinations={DESTINATIONS}
              selectedCity={selectedCity}
              itinerary={itinerary}
              activeDay={activeDay}
              onSelectDay={setActiveDay}
              onAddItem={handleAddToItinerary}
              onRemoveItem={handleRemoveItineraryItem}
              onReorderItem={handleReorderItineraryItem}
            />

            <HotelComparator
              hotels={HOTELS}
              knownCities={CITIES}
              activeCity={hotelCityFilter}
              onCityChange={setHotelCityFilter}
              apiConfig={apiConfig}
              onOpenApiConfig={() => setIsApiModalOpen(true)}
            />

            <WalletAndSosPass selectedCity={selectedCity} />
          </>
        )}
      </main>

      <footer className="gt-footer py-4">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <span className="gt-logo-wrap">
              <img src="/images/gotrip-logo.jpg" alt="GoTrip Logo" style={{ height: "28px" }} />
            </span>
            <div>
              <div className="fw-bold">GoTrip (by Smart Travel)</div>
              <small className="text-white-50">
                Web Design &amp; Application Development - I • India Smart Travel Workspace
              </small>
            </div>
          </div>
          <div className="d-flex flex-wrap gap-3 small text-white-50">
            <span>HTML5 &bull; CSS3 &bull; Bootstrap 5 &bull; ES6+ React</span>
            <span>Static Local JS Dataset &bull; External Links via OpenStreetMap</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
