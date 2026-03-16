// WeenieWeather — Wasaga Beach, ON
// Weather data: Open-Meteo (free, no API key)

const LAT = 44.467718;
const LON = -80.095607;

const WMO_CODES = {
  0:  { label: "Clear skies",        emoji: "☀️" },
  1:  { label: "Mostly clear",        emoji: "🌤️" },
  2:  { label: "Partly cloudy",       emoji: "⛅" },
  3:  { label: "Overcast",            emoji: "☁️" },
  45: { label: "Foggy",               emoji: "🌫️" },
  48: { label: "Icy fog",             emoji: "🌫️❄️" },
  51: { label: "Light drizzle",       emoji: "🌦️" },
  53: { label: "Drizzle",             emoji: "🌦️" },
  55: { label: "Heavy drizzle",       emoji: "🌧️" },
  61: { label: "Light rain",          emoji: "🌧️" },
  63: { label: "Rain",                emoji: "🌧️" },
  65: { label: "Heavy rain",          emoji: "🌧️" },
  71: { label: "Light snow",          emoji: "🌨️" },
  73: { label: "Snowing",             emoji: "❄️" },
  75: { label: "Heavy snow",          emoji: "🌨️❄️" },
  77: { label: "Snow grains",         emoji: "❄️" },
  80: { label: "Light showers",       emoji: "🌦️" },
  81: { label: "Showers",             emoji: "🌧️" },
  82: { label: "Heavy showers",       emoji: "⛈️" },
  85: { label: "Snow showers",        emoji: "🌨️" },
  86: { label: "Heavy snow showers",  emoji: "🌨️❄️" },
  95: { label: "Thunderstorm",        emoji: "⛈️" },
  96: { label: "Thunderstorm + hail", emoji: "⛈️" },
  99: { label: "Thunderstorm + hail", emoji: "⛈️🌨️" },
};

function getWeatherInfo(code) {
  return WMO_CODES[code] || { label: "Unknown", emoji: "🌡️" };
}

function fmt(c) { return `${Math.round(c)}°`; }

function dayLabel(dateStr, i) {
  const d = new Date(dateStr + "T12:00:00");
  if (i === 0) return "Today";
  if (i === 1) return "Tomorrow";
  return d.toLocaleDateString("en-CA", { weekday: "short" });
}

function shortDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}

async function fetchWeather() {
  const url = `https://api.open-meteo.com/v1/forecast?` +
    `latitude=${LAT}&longitude=${LON}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=America%2FToronto` +
    `&forecast_days=14` +
    `&temperature_unit=celsius` +
    `&wind_speed_unit=kmh`;

  const res = await fetch(url);
  const data = await res.json();

  // ---- Today card ----
  const c = data.current;
  const { label, emoji } = getWeatherInfo(c.weather_code);

  document.getElementById("weatherEmoji").textContent = emoji;
  document.getElementById("tempDisplay").textContent = fmt(c.temperature_2m);
  document.getElementById("conditionDisplay").textContent = label;
  document.getElementById("feelsDisplay").textContent = fmt(c.apparent_temperature);
  document.getElementById("humidityDisplay").textContent = `💧 ${c.relative_humidity_2m}%`;
  document.getElementById("windDisplay").textContent = `💨 ${Math.round(c.wind_speed_10m)} km/h`;

  // ---- 14-day forecast ----
  const d = data.daily;
  const grid = document.getElementById("forecastGrid");
  grid.innerHTML = "";

  for (let i = 0; i < d.time.length; i++) {
    const { label: fl, emoji: fe } = getWeatherInfo(d.weather_code[i]);
    const row = document.createElement("div");
    row.className = "forecast-row" + (i === 0 ? " today-row" : "");
    row.innerHTML = `
      <div class="f-emoji">${fe}</div>
      <div class="f-date-wrap">
        <span class="f-day">${dayLabel(d.time[i], i)}</span>
        <span class="f-date">${shortDate(d.time[i])}</span>
      </div>
      <div class="f-icon">
        ${d.temperature_2m_max[i] < 0 ? "❄️" : d.temperature_2m_max[i] > 25 ? "☀️" : ""}
      </div>
      <div class="f-temps">
        <span class="f-high">${fmt(d.temperature_2m_max[i])}</span>
        <span class="f-low">${fmt(d.temperature_2m_min[i])}</span>
      </div>
    `;
    grid.appendChild(row);
  }
}

function showForecast() {
  document.getElementById("todayPage").classList.add("hidden");
  document.getElementById("forecastPage").classList.remove("hidden");
}

function showToday() {
  document.getElementById("forecastPage").classList.add("hidden");
  document.getElementById("todayPage").classList.remove("hidden");
}

// Init
fetchWeather().catch(err => {
  console.error("Weather fetch failed:", err);
  document.getElementById("conditionDisplay").textContent = "couldn't reach the cloud ☁️";
  document.getElementById("weatherEmoji").textContent = "🌭";
});
