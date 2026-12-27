const form = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const message = document.getElementById('message');
const weatherContent = document.getElementById('weatherContent');

const weatherTypes = {
  0:['Clear sky','☀️'],1:['Mainly clear','🌤️'],2:['Partly cloudy','⛅'],3:['Overcast','☁️'],
  45:['Fog','🌫️'],48:['Rime fog','🌫️'],51:['Light drizzle','🌦️'],53:['Drizzle','🌦️'],55:['Dense drizzle','🌧️'],
  56:['Freezing drizzle','🌧️'],57:['Freezing drizzle','🌧️'],61:['Light rain','🌧️'],63:['Rain','🌧️'],65:['Heavy rain','🌧️'],
  66:['Freezing rain','🌧️'],67:['Heavy freezing rain','🌧️'],71:['Light snow','🌨️'],73:['Snow','❄️'],75:['Heavy snow','❄️'],
  77:['Snow grains','🌨️'],80:['Rain showers','🌦️'],81:['Rain showers','🌧️'],82:['Heavy showers','⛈️'],
  85:['Snow showers','🌨️'],86:['Heavy snow showers','❄️'],95:['Thunderstorm','⛈️'],96:['Thunderstorm with hail','⛈️'],99:['Thunderstorm with hail','⛈️']
};

function showMessage(text, type='') {
  message.textContent = text;
  message.className = `message ${type}`;
}
function weatherInfo(code) { return weatherTypes[code] || ['Unknown conditions','🌡️']; }
function formatDay(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
}

async function getWeather(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) throw new Error('Could not search for this city. Please try again.');
  const geoData = await geoResponse.json();
  if (!geoData.results || geoData.results.length === 0) throw new Error('City not found. Check the spelling and try again.');

  const place = geoData.results[0];
  const params = new URLSearchParams({
    latitude: place.latitude, longitude: place.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto', forecast_days: '6'
  });
  const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!weatherResponse.ok) throw new Error('Weather service is unavailable. Please try again later.');
  const data = await weatherResponse.json();
  renderWeather(place, data);
}

function renderWeather(place, data) {
  const current = data.current;
  const [description, icon] = weatherInfo(current.weather_code);
  document.getElementById('cityName').textContent = `${place.name}, ${place.country}`;
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
  document.getElementById('condition').textContent = description;
  document.getElementById('weatherIcon').textContent = icon;
  document.getElementById('feelsLike').textContent = `${Math.round(current.apparent_temperature)}°C`;
  document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${current.wind_speed_10m} km/h`;

  const todayMax = Math.round(data.daily.temperature_2m_max[0]);
  const todayMin = Math.round(data.daily.temperature_2m_min[0]);
  document.getElementById('highLow').textContent = `H: ${todayMax}°  ·  L: ${todayMin}°`;

  const forecast = document.getElementById('forecast');
  forecast.innerHTML = '';
  data.daily.time.slice(1,6).forEach((date,index) => {
    const i = index + 1;
    const [desc, emoji] = weatherInfo(data.daily.weather_code[i]);
    const card = document.createElement('article');
    card.className = 'day';
    card.innerHTML = `<div class="date">${formatDay(date)}</div><div class="icon" aria-hidden="true">${emoji}</div><div class="desc">${desc}</div><div class="temps">${Math.round(data.daily.temperature_2m_max[i])}° <span class="low">${Math.round(data.daily.temperature_2m_min[i])}°</span></div>`;
    forecast.appendChild(card);
  });
  weatherContent.classList.remove('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) { showMessage('Please enter a city name.','error'); cityInput.focus(); return; }
  if (!/^[\p{L}\p{M} .'-]+$/u.test(city)) { showMessage('Use letters only for the city name.','error'); cityInput.focus(); return; }
  searchBtn.disabled = true;
  searchBtn.textContent = 'Loading…';
  showMessage(`Fetching live weather for ${city}…`);
  try {
    await getWeather(city);
    showMessage(`Weather updated for ${city}.`,'success');
  } catch (error) {
    showMessage(error.message || 'Something went wrong. Please try again.','error');
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = 'Search';
  }
});
cityInput.value = 'Bhopal';
getWeather('Bhopal').then(() => showMessage('Showing live weather for Bhopal.','success'))
  .catch(() => showMessage('Enter a city to load its weather.',''));
