import './style.css';


const WEATHER_API_KEY = 'MQYS4DQ4NRFW4HYW2TE956EZE';
const GIPHY_API_KEY = 'AuRhYtWMQVwPfXxrY8fv2gHyEcTMKz8a';


const appContainer = document.getElementById('app-container');
const weatherForm = document.getElementById('weather-form');
const locationInput = document.getElementById('location-input');
const loadingSpinner = document.getElementById('loading-spinner');
const weatherInfo = document.getElementById('weather-info');
const cityName = document.getElementById('city-name');
const weatherCondition = document.getElementById('weather-condition');
const tempValue = document.getElementById('temp-value');
const toggleUnitBtn = document.getElementById('toggle-unit-btn');


let currentTempInFahrenheit = null;

async function getWeatherData(location) {
  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?key=${WEATHER_API_KEY}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Location not found (${response.status})`);
  }
  
  const rawData = await response.json();
  
 
  return {
    resolvedAddress: rawData.resolvedAddress,
    condition: rawData.currentConditions.conditions,
    temp: rawData.currentConditions.temp 
  };
}

async function getGiphyUrl(searchQuery) {
  
  const url = `https://api.giphy.com/v1/gifs/translate?api_key=${GIPHY_API_KEY}&s=${searchQuery} weather`;
  
  const response = await fetch(url);
  if (!response.ok) return null; 
  
  const giphyData = await response.json();
  return giphyData.data.images.original.url;
}


function fahrenheitToCelsius(fahrenheit) {
  return ((fahrenheit - 32) * 5) / 9;
}


function updateWeatherDisplay(data) {
  cityName.textContent = data.resolvedAddress;
  weatherCondition.textContent = data.condition;
  currentTempInFahrenheit = data.temp;

  
  const currentUnit = toggleUnitBtn.getAttribute('data-unit');
  if (currentUnit === 'celsius') {
    const celsius = fahrenheitToCelsius(currentTempInFahrenheit);
    tempValue.textContent = `${Math.round(celsius)}°C`;
  } else {
    tempValue.textContent = `${Math.round(currentTempInFahrenheit)}°F`;
  }
}


weatherForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 
  
  const targetLocation = locationInput.value.trim();
  if (!targetLocation) return;

  
  loadingSpinner.classList.remove('hidden');
  weatherInfo.classList.add('hidden');

  try {
   
    const weatherData = await getWeatherData(targetLocation);
    
   
    const gifUrl = await getGiphyUrl(weatherData.condition);
    console.log("GIF LINK:", gifUrl);
    
    if (gifUrl) {
      appContainer.style.backgroundImage = `url('${gifUrl}')`;
    }

   
    updateWeatherDisplay(weatherData);
    weatherInfo.classList.remove('hidden');

  } catch (error) {
    alert(`Error: ${error.message}. Please try again.`);
    appContainer.style.backgroundImage = 'none'; // Resets the background on error
  } finally {
   
    loadingSpinner.classList.add('hidden');
  }
});


toggleUnitBtn.addEventListener('click', () => {
  if (currentTempInFahrenheit === null) return; 

  const currentUnit = toggleUnitBtn.getAttribute('data-unit');

  if (currentUnit === 'celsius') {
    toggleUnitBtn.setAttribute('data-unit', 'fahrenheit');
    toggleUnitBtn.textContent = '°F';
    tempValue.textContent = `${Math.round(currentTempInFahrenheit)}°F`;
  } else {
    toggleUnitBtn.setAttribute('data-unit', 'celsius');
    toggleUnitBtn.textContent = '°C';
    const celsius = fahrenheitToCelsius(currentTempInFahrenheit);
    tempValue.textContent = `${Math.round(celsius)}°C`;
  }
});
