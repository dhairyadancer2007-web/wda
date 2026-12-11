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
import { fetchCityAttractions, getApiConfig, searchLiveCities } from "./services/api-service";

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
  const [tripDays, setTripDays] = useState(() => {
    const stored = readStoredList(ITINERARY_STORAGE_KEY);
    return stored.reduce((max, item) => Math.min(20, Math.max(max, Number(item.day) || 1)), 1);
  });
  const [landmarkImages, setLandmarkImages] = useState({});
  const [dynamicAttractions, setDynamicAttractions] = useState([]);
  const [isLoadingAttractions, setIsLoadingAttractions] = useState(false);
  const [apiConfig] = useState(() => getApiConfig());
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

  const mergedDestinations = (() => {
    if (dynamicAttractions.length === 0) return DESTINATIONS;
    const seenKeys = new Set(
      DESTINATIONS.map(
        (item) => `${(item.name || "").toLowerCase().trim()}|${(item.city || "").toLowerCase().trim()}`
      )
    );
    const extra = dynamicAttractions.filter((item) => {
      const key = `${(item.name || "").toLowerCase().trim()}|${(item.city || "").toLowerCase().trim()}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });
    return [...DESTINATIONS, ...extra];
  })();

  const filteredPlaces = filterAndSortDestinations(mergedDestinations, {
    searchText,
    category: selectedCategory,
    maxBudget
  });

  useEffect(() => {
    const cityName = (selectedCity?.city || selectedCity?.name || "").trim();
    const lat = Number(selectedCity?.lat);
    const lng = Number(selectedCity?.lng);
    if (!cityName || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setDynamicAttractions([]);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoadingAttractions(true);
    fetchCityAttractions({
      cityName,
      stateName: selectedCity?.state || selectedCity?.region || "India",
      lat,
      lng,
      signal: controller.signal
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setDynamicAttractions(result?.attractions || []);
        setIsLoadingAttractions(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setIsLoadingAttractions(false);
      });

    return () => controller.abort();
  }, [selectedCity?.city, selectedCity?.name, selectedCity?.lat, selectedCity?.lng]);

  useEffect(() => {
    const query = searchText.trim();
    if (query.length < 2) return undefined;

    const matchedCity =
      findCityByQuery(CITIES, query) ||
      (filteredPlaces.length > 0 ? findCityByQuery(CITIES, filteredPlaces[0].city) : null);

    if (matchedCity) {
      setSelectedCity(matchedCity);
      setHotelCityFilter(matchedCity.city);
      return undefined;
    }

    if (filteredPlaces.length > 0 || query.length < 3) return undefined;

    const currentCityName = (selectedCity?.city || selectedCity?.name || "").toLowerCase();
    if (currentCityName === query.toLowerCase()) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchLiveCities(query, CITIES, controller.signal)
        .then((matches) => {
          if (controller.signal.aborted || !Array.isArray(matches) || matches.length === 0) return;
          const best = matches[0];
          const bestName = best.city || best.name || "";
          if (!bestName) return;
          setSelectedCity(best);
          setHotelCityFilter(bestName);
        })
        .catch(() => {});
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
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
      } else if (filteredPlaces.length === 0) {
        setIsLoadingAttractions(true);
        searchLiveCities(trimmed, CITIES)
          .then((matches) => {
            const best = matches?.[0];
            if (!best) {
              setIsLoadingAttractions(false);
              return;
            }
            const bestName = best.city || best.name || "";
            setSelectedCity(best);
            if (bestName) {
              setHotelCityFilter(bestName);
              setSearchText(bestName);
            }
          })
          .catch(() => setIsLoadingAttractions(false));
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

  const handleSelectGlobalCity = (cityObj) => {
    if (!cityObj) return;
    const cityName = cityObj.city || cityObj.name || "";
    setSelectedCity(cityObj);
    if (cityName) {
      setHotelCityFilter(cityName);
      setSearchText(cityName);
    }
    setSelectedCategory("All");
  };

  const handleSelectHeroCity = (cityObj) => {
    handleSelectGlobalCity(cityObj);
    openSection("explore");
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
    setTripDays((prev) => Math.max(prev, safeDay));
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

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onGoHome={handleGoHome}
        onOpenSection={openSection}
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
          onSelectHeroCity={handleSelectHeroCity}
          onOpenHotels={() => handleOpenHotelsForCity(selectedCity?.city || selectedCity?.name)}
          onOpenSection={openSection}
          knownCities={CITIES}
          showcaseDestinations={showcaseDestinations}
          onSelectShowcase={handleSelectShowcaseCity}
        />

        {isWorkspaceOpen && (
          <>
            <DestinationExplorer
              places={filteredPlaces}
              knownCities={CITIES}
              searchText={searchText}
              onSearchChange={setSearchText}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              maxBudget={maxBudget}
              onMaxBudgetChange={setMaxBudget}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectCity={handleSelectCitySync}
              onSelectGlobalCity={handleSelectGlobalCity}
              onAddToItinerary={handleAddToItinerary}
              onOpenHotelsForCity={handleOpenHotelsForCity}
              isLoadingAttractions={isLoadingAttractions}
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
                      allPlaces={mergedDestinations}
                      filteredPlaces={filteredPlaces}
                      selectedCity={selectedCity}
                      onSelectCity={handleSelectCitySync}
                      onAddToItinerary={handleAddToItinerary}
                    />
                  </div>
                  <div className="col-12 col-lg-5">
                    <SeasonalWeather
                      destinations={CITIES}
                      selectedCity={selectedCity}
                      onSelectCity={handleSelectGlobalCity}
                    />
                  </div>
                </div>
              </div>
            </section>

            <CommuteAndScamGuard
              destinations={CITIES}
              selectedCity={selectedCity}
              onSelectCity={handleSelectGlobalCity}
            />

            <ItineraryPlanner
              destinations={mergedDestinations}
              selectedCity={selectedCity}
              itinerary={itinerary}
              tripDays={tripDays}
              onTripDaysChange={setTripDays}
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
              selectedCity={selectedCity}
              onCityChange={setHotelCityFilter}
              onSelectGlobalCity={handleSelectGlobalCity}
              apiConfig={apiConfig}
            />

            <WalletAndSosPass selectedCity={selectedCity} />
          </>
        )}
      </main>

      <footer className="gt-footer py-3">
        <div className="container d-flex align-items-center">
          <div className="d-flex align-items-center gap-3">
            <img
              src="/images/gotrip-logo.svg"
              alt="GoTrip Logo"
              className="gt-logo-img"
              style={{ height: "34px" }}
            />
            <div>
              <div className="fw-bold">GoTrip (by Smart Travel)</div>
              <small className="text-white-50">
                Your gateway to Smarter Journey
              </small>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
