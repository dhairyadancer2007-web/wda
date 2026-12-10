export const WMO_WEATHER_MAP = {
  0: { label: "Clear Sky", icon: "☀️" },
  1: { label: "Mainly Clear", icon: "🌤️" },
  2: { label: "Partly Cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Foggy", icon: "🌫️" },
  48: { label: "Rime Fog", icon: "🌫️" },
  51: { label: "Light Drizzle", icon: "🌦️" },
  61: { label: "Light Rain", icon: "🌧️" },
  63: { label: "Moderate Rain", icon: "🌧️" },
  65: { label: "Heavy Rain", icon: "⛈️" },
  71: { label: "Light Snow", icon: "❄️" },
  80: { label: "Rain Showers", icon: "🌦️" },
  95: { label: "Thunderstorm", icon: "⛈️" }
};

const SEARCH_ALIASES = {
  delhi: "new delhi",
  bangalore: "bengaluru",
  bombay: "mumbai",
  calcutta: "kolkata",
  madras: "chennai",
  cochin: "kochi",
  baroda: "vadodara",
  goa: "south goa"
};

export function normalizeCityLookup(rawQuery) {
  const cleaned = String(rawQuery || "").trim().toLowerCase();
  return SEARCH_ALIASES[cleaned] || cleaned;
}

export function findCityByQuery(cities, rawQuery) {
  const normalized = normalizeCityLookup(rawQuery);
  if (!normalized) return null;

  const exact = cities.find(
    (c) => c.name.toLowerCase() === normalized || c.city.toLowerCase() === normalized
  );
  if (exact) return exact;

  return (
    cities.find(
      (c) =>
        c.name.toLowerCase().includes(normalized) ||
        (c.state || c.region || "").toLowerCase().includes(normalized)
    ) || null
  );
}

export function filterAndSortDestinations(places, { searchText = "", category = "All", maxBudget = Infinity }) {
  const query = normalizeCityLookup(searchText);
  const filtered = places.filter((place) => {
    const stateText = (place.state || place.region || "").toLowerCase();
    const descText = (place.description || place.tagline || "").toLowerCase();
    const matchesSearch =
      !query ||
      place.name.toLowerCase().includes(query) ||
      (place.city || "").toLowerCase().includes(query) ||
      stateText.includes(query) ||
      place.category.toLowerCase().includes(query) ||
      descText.includes(query);

    const matchesCategory = category === "All" || place.category === category;
    const matchesBudget = place.price <= Number(maxBudget);
    return matchesSearch && matchesCategory && matchesBudget;
  });

  return [...filtered].sort((a, b) => b.rating - a.rating);
}

export const MAX_TRIP_DAYS = 20;

export function getItineraryDaysList(itinerary, plannedDays = 3, activeDay = 1) {
  const safePlanned = Math.max(1, Math.min(MAX_TRIP_DAYS, Number(plannedDays) || 3));
  const safeActive = Math.max(1, Math.min(MAX_TRIP_DAYS, Number(activeDay) || 1));
  const daySet = new Set();
  for (let d = 1; d <= safePlanned; d += 1) {
    daySet.add(d);
  }
  daySet.add(safeActive);
  itinerary.forEach((item) => {
    const d = Number(item.day);
    if (d >= 1 && d <= MAX_TRIP_DAYS) daySet.add(d);
  });
  return Array.from(daySet).sort((a, b) => a - b);
}

export function calculateHaversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateWalkingMinutes(distanceKm) {
  return Math.max(1, Math.ceil((distanceKm * 1000) / 80));
}

export function computeDayMetrics(itinerary, activeDay) {
  const totalTripCost = itinerary.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const dayItems = itinerary.filter((item) => item.day === activeDay);
  const dayCost = dayItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const fatigueScore = dayItems.reduce((sum, item) => sum + (Number(item.fatiguePoints) || 0), 0);

  return {
    dayItems,
    dayCost,
    fatigueScore,
    totalTripCost,
    progressPercent: Math.min(fatigueScore, 100),
    isHighFatigue: fatigueScore > 80,
    isGreenZone: fatigueScore >= 30 && fatigueScore <= 75
  };
}

export function getLightRecommendations(places) {
  return places.filter((place) => place.fatiguePoints <= 20);
}

export function analyzeHotelOffers(hotel) {
  const perNight = Number(hotel?.perNightInr ?? hotel?.offers?.[0]?.price) || 0;
  if (!hotel || perNight <= 0) {
    return {
      perNightInr: null,
      totalStayInr: null,
      roomCategory: "",
      freeCancellation: false,
      providerBadge: "Google Hotels Live"
    };
  }
  return {
    perNightInr: perNight,
    totalStayInr: Number(hotel.totalStayInr) || perNight,
    roomCategory: hotel.roomCategory || "Deluxe Double Room • Standard Policy",
    freeCancellation: Boolean(hotel.freeCancellation),
    providerBadge: hotel.providerBadge || "Google Hotels Live"
  };
}

function deterministicHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) % 100000;
  }
  return h;
}

function buildDirectGoogleHotelsLink(hotelName, city, checkIn = "", checkOut = "") {
  const q = encodeURIComponent(`${hotelName} ${city}`.trim());
  if (checkIn && checkOut) {
    return `https://www.google.com/travel/hotels?q=${q}&dates=${checkIn}_${checkOut}`;
  }
  return `https://www.google.com/travel/hotels?q=${q}`;
}

export function generateHotelsForCity(cityQuery, curatedHotels = [], stayOptions = {}) {
  const normalized = normalizeCityLookup(cityQuery);
  const nights = Math.max(1, Number(stayOptions.nights) || 3);
  const checkIn = stayOptions.checkIn || "";
  const checkOut = stayOptions.checkOut || "";

  const enrichHotel = (h) => {
    const hash = deterministicHash(h.id || h.name);
    const perNightInr = Number(h.perNightInr) || 2850;
    const freeCancellation = h.freeCancellation !== false;
    return {
      ...h,
      reviewCount: h.reviewCount || 240 + (hash % 980),
      amenities: h.amenities || ["Free Breakfast", "Free Wi-Fi", "24/7 Support"],
      providerType: h.providerType || "google_hotels",
      providerBadge: h.providerBadge || "Verified Stay",
      offerId: h.offerId || `GHL-${10000 + (hash % 89999)}`,
      roomCategory:
        h.roomCategory ||
        `Deluxe Double Room • ${freeCancellation ? "Free Cancellation" : "Standard Policy"}`,
      freeCancellation,
      perNightInr,
      totalStayInr: perNightInr * nights,
      checkoutUrl: h.checkoutUrl || null,
      googleHotelsUrl: h.googleHotelsUrl || buildDirectGoogleHotelsLink(h.name, h.city, checkIn, checkOut)
    };
  };

  if (!normalized || normalized.length < 2) {
    return curatedHotels.map(enrichHotel);
  }

  return curatedHotels
    .filter(
      (h) =>
        h.city.toLowerCase().includes(normalized) ||
        h.name.toLowerCase().includes(normalized)
    )
    .map(enrichHotel);
}

export function sortAndFilterHotels(hotels, { sortBy = "rating-desc", minRating = 0 } = {}) {
  const minVal = Number(minRating) || 0;
  const filtered = hotels.filter((h) => Number(h.rating) >= minVal);

  return [...filtered].sort((a, b) => {
    const aStats = analyzeHotelOffers(a);
    const bStats = analyzeHotelOffers(b);
    const aPrice = aStats.perNightInr ?? Infinity;
    const bPrice = bStats.perNightInr ?? Infinity;

    if (sortBy === "price-asc") return aPrice - bPrice;
    if (sortBy === "price-desc") return bPrice - aPrice;
    if (sortBy === "refundable") {
      return Number(bStats.freeCancellation) - Number(aStats.freeCancellation) || aPrice - bPrice;
    }
    return (b.rating || 0) - (a.rating || 0) || aPrice - bPrice;
  });
}
