# GoTrip (by Smart Travel)

**GoTrip** is a responsive Single Page Application (SPA) for planning trips across **any city or town in India**. Built with **React 18, Bootstrap 5, Leaflet, Vite, and ES6+ JavaScript**, it combines pan-India city autocomplete, real-time tourist attractions, landmark photography, an interactive map, live weather, hyper-local bus stop lookups, a 1–20 day fatigue-aware itinerary builder, star-tiered hotel discovery, a persistent wishlist drawer, and one-tap emergency SOS aid — all with graceful offline/static fallbacks.

---

## Key Features

### 1. Unified Hero & Scroll-Adaptive Navigation (`Navbar.jsx`, `HeroSection.jsx`)
- **Transparent-to-Glass Navbar:** Sits transparently over the coastline hero at the top of the page (`scrollY < 40`) and transitions smoothly to a frosted dark glass header (`scrollY >= 40`) while scrolling.
- **Pan-India Hero Search:** Integrated `LocationSearchInput` autocomplete bar for searching any Indian city or town, paired with **Explore Now**, **Compare Hotel Deals**, and **Plan Itinerary** actions.
- **Featured Showcase Cards:** Interactive quick-launch cards for highlighted destinations (**Jaipur**, **Manali**, **South Goa**).
- **Theme & Wishlist Controls:** Live Light/Dark theme switcher (`data-bs-theme`) and an offcanvas Wishlist trigger with a real-time item counter badge.

### 2. Pan-India Destination & Attractions Explorer (`DestinationExplorer.jsx`, `LocationSearchInput.jsx`, `landmarkImages.js`)
- **Any Indian City or Town:** Searches live across India using the **Geoapify Address Autocomplete API** (`countrycode:in`, `type=city`), falling back cleanly to curated cities, **Open-Meteo Geocoding**, and **OpenStreetMap Nominatim**.
- **Curated + Live Attractions:** Combines **21 curated Indian cities** and **87 landmarks** with up to **20 live attractions per searched city** fetched dynamically from the **Geoapify Places API** (`tourism.sights`, `tourism.attraction`, `heritage`, `natural`, `leisure.park`).
- **Location-Accurate Landmark Imagery:** Lazy-loads photos via `IntersectionObserver` using a multi-source accuracy pipeline: **Wikipedia PageImages → Wikimedia Commons → Google Place Photos → Unsplash → clean SVG fallback**, cached per `place.id`.
- **Filtering, Pagination & Quick Trip Actions:**
  - Category filters (`All`, `Beach`, `Heritage`, `Adventure`), max visit cost slider (`₹500 – ₹5,000`), and quick-select popular city chips.
  - 20-card pagination, Wishlist heart toggles, and per-card `Day 1–20 + Add` controls.

### 3. Interactive Destination Map & Seasonal Weather (`DestinationMap.jsx`, `SeasonalWeather.jsx`)
- **Interactive Leaflet Map:** Displays OpenStreetMap tiles, clickable markers for filtered attractions and cities, custom popups, live place search (`LocationSearchInput`), active coordinates readout (`°N, °E`), direct external OpenStreetMap links, and one-click `+ Add to Trip`.
- **Seasonal Weather Guide:** Automatically syncs with the selected city and fetches live temperature, wind speed, and WMO weather conditions from the **Open-Meteo Forecast API**, falling back to local static seasonal advisories and best-time-to-visit guides when offline.

### 4. Hyper-Local Commute Finder (`CommuteAndScamGuard.jsx`)
- **City Bus Terminals & Map Links:** Displays primary local bus terminals/stops for the selected city with direct OpenStreetMap search links and a city-specific **Hyper-Local Commute Hack** tip.
- **Live Bus Stop Lookup:** Queries **OpenStreetMap Overpass** for nearby public transit stops with walking distance (in meters) and estimated walk time (`80 m/min`), backed by curated local stop lists.

### 5. Fatigue-Aware 1–20 Day Itinerary Builder (`ItineraryPlanner.jsx`, `travelLogic.js`)
- **Flexible Trip Duration (1–20 Days):** Starts at **Day 1** by default and dynamically adds day tabs (`Day 1` through `Day 20`) when adjusted or when items are added to later days.
- **Cumulative Fatigue Meter:** Tracks daily walking intensity (`0–100`) with a color-coded Bootstrap progress bar:
  - **Light Pace** (`< 30 pts`)
  - **Green Zone** (`30–75 pts`)
  - **Overpacked / High Fatigue Warning** (`> 80 pts`), suggesting relaxing low-fatigue spots (`≤ 20 pts`) to balance the day.
- **Schedule Management:** Add places via search or Explore cards, reorder stops (`↑` / `↓`), remove items (`✕`), monitor daily and total estimated trip cost (`₹`), and persist plans automatically via `localStorage`.

### 6. Star-Tiered Hotel Search & Details Modal (`HotelComparator.jsx`, `api-service.js`)
- **Real Property Discovery:** Fetches real stays for any searched city from **Google Places API (New)**, **Geoapify Places** (enriched with **Unsplash** hotel photography), and **OpenStreetMap Overpass**, plus optional **LiteAPI** and **Amadeus** live hotel integrations and curated fallbacks.
- **Star Category Extraction & Two-Level Default Sorting:**
  - Resolves each hotel's `starCategory` (`5-Star Hotel`, `4-Star Hotel`, `3-Star Stay`, `2-Star Stay`) from explicit Geoapify/OSM/LiteAPI star tags, Google `priceLevel`, hospitality brand tiers (e.g., Taj, Oberoi, Marriott, ITC, Hyatt, Radisson, Novotel), and accommodation categories (`hotel`, `guest_house`, `hostel`).
  - Defaults to **Star Category & Rating** sorting (`5-Star` → `4-Star` → `3-Star`), then guest `rating` descending within each tier, with `reviewCount` as the tie-breaker. Also supports sorting by **Highest Guest Rating**, **Most Reviewed**, and **Free Cancellation First**.
- **Combined Filters & Booking Controls:**
  - Filter simultaneously by **Star Category** (`All Stars`, `5-Star`, `4-Star`, `3-Star`) and **Guest Rating** (`All Ratings`, `4.5★+`, `4.0★+`), alongside **Check-In / Check-Out** dates and **Guest count (1–4)**.
  - **Hotel Details Modal:** Shows property photo, full address, star badge, guest rating & review count, room category, truncated `Offer Ref`, cancellation & check-in/out policies, amenities, coordinates with OpenStreetMap link, and **Book on Partner Site ↗** (Google Travel Hotels or LiteAPI checkout URL when configured).

### 7. Offline Emergency SOS & Medical Aid (`WalletAndSosPass.jsx`)
- **One-Tap National Helplines:** Instant `tel:` action cards for **112 (Police SOS)**, **108 (Ambulance)**, and **1363 (Tourist Aid)**.
- **Nearby Medical & Police Aid:** Queries nearby hospitals and police stations around the active city's coordinates, displaying Haversine distances (`km`) and direct OpenStreetMap map links.

### 8. Saved Wishlist Drawer & Cross-Tab Synchronization (`WishlistOffcanvas.jsx`, `App.jsx`)
- **Wishlist Drawer:** Slide-over Bootstrap Offcanvas panel synced to `localStorage` where saved landmarks can be reviewed, added directly to the active itinerary day, or removed.
- **Global City Sync:** Choosing or searching a city in Hero, Explore, Map, Weather, Commute, or Hotels synchronizes the active city, coordinates, attractions, map view, climate guide, bus stops, hotels, and emergency aid across the entire app.

---

## Tech Stack

- **Frontend:** React `18.3.1` (functional components, `useState`, `useEffect`, props & lifted state)
- **UI & Styling:** Bootstrap `5.3.3` + custom CSS3 theme tokens (`src/styles/theme.css`) with Light/Dark mode support
- **Mapping:** Leaflet `1.9.4` with OpenStreetMap tiles
- **Build Tool:** Vite `5.4.11` (`@vitejs/plugin-react` `4.3.4`)

---

## External APIs & Fallbacks

| Capability | Primary Provider(s) | Fallback |
| --- | --- | --- |
| City Autocomplete & Geocoding | Geoapify Address Autocomplete | Curated 21 cities, Open-Meteo Geocoding, OSM Nominatim |
| City Attractions | Geoapify Places API (`25 km` radius, up to 20 results) | Curated 87 Indian landmarks (`src/data/destinations.js`) |
| Landmark Photos | Wikipedia PageImages → Wikimedia Commons → Google Place Photos → Unsplash | Curated photo fallback / inline SVG card |
| Weather Forecast | Open-Meteo Forecast API | Static seasonal climate dataset (`src/data/weather.js`) |
| Bus Stops & Emergency Aid | OpenStreetMap Overpass API | Curated local stops (`src/data/tariffs.js`) & OSM search links |
| Hotel Discovery & Photos | Google Places API (New), Geoapify Places + Unsplash, OSM Overpass (+ optional LiteAPI / Amadeus) | Curated hotel dataset (`src/data/hotels.js`) |

---

## Project Structure

```text
wda/wda/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── gotrip-logo.jpg
│       └── gotrip-logo.svg
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── CommuteAndScamGuard.jsx
    │   ├── DestinationExplorer.jsx
    │   ├── DestinationMap.jsx
    │   ├── HeroSection.jsx
    │   ├── HotelComparator.jsx
    │   ├── ItineraryPlanner.jsx
    │   ├── LocationSearchInput.jsx
    │   ├── Navbar.jsx
    │   ├── SeasonalWeather.jsx
    │   ├── WalletAndSosPass.jsx
    │   └── WishlistOffcanvas.jsx
    ├── data/
    │   ├── destinations.js
    │   ├── hotels.js
    │   ├── tariffs.js
    │   └── weather.js
    ├── services/
    │   └── api-service.js
    ├── styles/
    │   └── theme.css
    └── utils/
        ├── landmarkImages.js
        └── travelLogic.js
```

---

## Prerequisites

- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0`

---

## Setup & Run Commands

1. Navigate to the app directory:
   ```bash
   cd wda/wda
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server (includes the `/liteapi` dev proxy configured in `vite.config.js`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview the production bundle locally:
   ```bash
   npm run preview
   ```

---

## Browser Storage Keys

- `gotrip_wishlist_v2` — Persists user-saved Wishlist landmarks across reloads (starts empty by default).
- `gotrip_itinerary_v2` — Persists Day 1–20 itinerary items across reloads (starts empty by default).
