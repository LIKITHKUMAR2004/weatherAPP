# WeatherStack — Weather SaaS Web Application

A production-ready Weather SaaS dashboard built with **React** and the **Weatherstack API**. Glassmorphism UI, current/forecast/historical/marine weather, dark/light mode, favorites, and search history.

## Features

- **Current Weather** — Temperature, feels like, humidity, wind, conditions, location details
- **Forecast** — 5–14 day forecast with daily range and icons
- **Historical Weather** — Date selector and past conditions
- **Marine Weather** — Wave height, wind speed, water temperature (when coordinates available)
- **Search** — City, region, or ZIP; optional location suggestions
- **Filters** — Temperature unit (°C / °F), forecast days, historical date
- **Dark / Light mode** — Toggle with persisted preference
- **Favorites** — Save cities for quick access
- **Recent search history** — Quick re-search

## Setup

1. **Clone and install**

   ```bash
   cd weatherApp
   npm install
   ```

2. **API key**

   - Copy `.env.example` to `.env`
   - Get an API key from [Weatherstack](https://weatherstack.com/)
   - Set in `.env`:

   ```env
   VITE_WEATHERSTACK_API_KEY=your_api_key_here
   ```

   Do **not** commit `.env` or hardcode the key.

3. **Run**

   ```bash
   npm run dev
   ```

   Open the URL shown (e.g. http://localhost:5173).

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run preview` — Preview production build

## Tech Stack

- React 19 (Vite)
- Weatherstack API (current, forecast, historical, marine, autocomplete)
- CSS (glassmorphism, CSS variables, responsive layout)

## Project Structure

```
src/
  components/     # Reusable UI (Card, Button, SearchBar, weather cards)
  services/       # weatherService.js — all API calls
  hooks/          # useWeather, useTheme, useFavorites, useSearchHistory
  styles/         # variables.css, global.css
  pages/          # Dashboard
  utils/          # constants, dateHelpers
```

## API Reference

- [Weatherstack API Documentation](https://docs.apilayer.com/weatherstack/docs/api-documentation)
