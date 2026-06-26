// DOM Elements
        const cityInput = document.getElementById('cityInput');
        const searchBtn = document.getElementById('searchBtn');
        const currentLocationBtn = document.getElementById('currentLocationBtn');
        const locationButtons = document.querySelectorAll('.location-btn');
        const weatherDisplay = document.getElementById('weatherDisplay');
        const loading = document.getElementById('loading');
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        const themeToggle = document.getElementById('themeToggle');
        
        // Weather Data Elements
        const locationName = document.getElementById('locationName');
        const currentDateTime = document.getElementById('currentDateTime');
        const currentTemp = document.getElementById('currentTemp');
        const weatherDescription = document.getElementById('weatherDescription');
        const maxTemp = document.getElementById('maxTemp');
        const minTemp = document.getElementById('minTemp');
        const feelsLike = document.getElementById('feelsLike');
        const humidity = document.getElementById('humidity');
        const windSpeed = document.getElementById('windSpeed');
        const pressure = document.getElementById('pressure');
        const visibility = document.getElementById('visibility');
        const uvIndex = document.getElementById('uvIndex');
        const weatherMainIcon = document.getElementById('weatherMainIcon');
        const weatherBigIcon = document.getElementById('weatherBigIcon');
        const forecastDays = document.getElementById('forecastDays');
        
        // Map
        let map;
        let marker;
        
        // Initialize Map
        function initMap(lat = 23.2599, lon = 77.4126) { // Bhopal coordinates
            if (!map) {
                map = L.map('weatherMap').setView([lat, lon], 10);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors'
                }).addTo(map);
            } else {
                map.setView([lat, lon], 10);
            }
            
            // Remove existing marker
            if (marker) {
                map.removeLayer(marker);
            }
            
            // Add new marker
            marker = L.marker([lat, lon]).addTo(map)
                .bindPopup(`<b>${locationName.textContent}</b><br>Current Location`)
                .openPopup();
        }
        
        // Format Date
        function formatDate(timestamp) {
            const date = new Date(timestamp * 1000);
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            return date.toLocaleDateString('en-IN', options);
        }
        
        // Format Day
        function formatDay(timestamp) {
            const date = new Date(timestamp * 1000);
            return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
        }
        
        // Get Weather Icon
        function getWeatherIcon(weatherId, isBig = false) {
            if (weatherId >= 200 && weatherId < 300) {
                return isBig ? 'fas fa-bolt' : 'fas fa-bolt';
            } else if (weatherId >= 300 && weatherId < 500) {
                return isBig ? 'fas fa-cloud-rain' : 'fas fa-cloud-rain';
            } else if (weatherId >= 500 && weatherId < 600) {
                return isBig ? 'fas fa-cloud-showers-heavy' : 'fas fa-cloud-showers-heavy';
            } else if (weatherId >= 600 && weatherId < 700) {
                return isBig ? 'fas fa-snowflake' : 'fas fa-snowflake';
            } else if (weatherId >= 700 && weatherId < 800) {
                return isBig ? 'fas fa-smog' : 'fas fa-smog';
            } else if (weatherId === 800) {
                return isBig ? 'fas fa-sun' : 'fas fa-sun';
            } else if (weatherId > 800) {
                return isBig ? 'fas fa-cloud' : 'fas fa-cloud';
            }
            return 'fas fa-cloud';
        }
        
        // Get Weather Class
        function getWeatherClass(weatherId) {
            if (weatherId >= 200 && weatherId < 600) return 'rainy';
            if (weatherId >= 600 && weatherId < 700) return 'snow';
            if (weatherId === 800) return 'sunny';
            if (weatherId > 800) return 'cloudy';
            return 'cloudy';
        }
        
        // Show Loading
        function showLoading() {
            loading.classList.add('active');
            weatherDisplay.classList.remove('active');
            errorMessage.classList.remove('active');
        }
        
        // Hide Loading
        function hideLoading() {
            loading.classList.remove('active');
        }
        
        // Show Error
        function showError(message) {
            errorText.textContent = message;
            errorMessage.classList.add('active');
            weatherDisplay.classList.remove('active');
            hideLoading();
        }
        
        // Hide Error
        function hideError() {
            errorMessage.classList.remove('active');
        }
        
        // Fetch Weather Data
        async function fetchWeather(city) {
            showLoading();
            hideError();
            
            try {
                // Current Weather
                const currentResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${'4d5d9fae1cfd97c7dba507ddc247c8e0'}`
                );
                
                if (!currentResponse.ok) {
                    throw new Error('City not found');
                }
                
                const currentData = await currentResponse.json();
                
                // Forecast
                const forecastResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${'4d5d9fae1cfd97c7dba507ddc247c8e0'}`
                );

                if (!forecastResponse.ok) {
                    throw new Error('Forecast data not available');
                }

                const forecastData = await forecastResponse.json();
                
                // Update UI
                updateWeatherUI(currentData, forecastData);
                
                // Update Map
                initMap(currentData.coord.lat, currentData.coord.lon);
                
            } catch (error) {
                showError(error.message);
            } finally {
                hideLoading();
            }
        }
        
        // Fetch Weather by Coordinates
        async function fetchWeatherByCoords(lat, lon) {
            showLoading();
            hideError();
            
            try {
                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${'4d5d9fae1cfd97c7dba507ddc247c8e0'}`
                );
                
                if (!response.ok) {
                    throw new Error('Location not found');
                }
                
                const data = await response.json();
                
                // Get forecast
                const forecastResponse = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${'4d5d9fae1cfd97c7dba507ddc247c8e0'}`
                );

                if (!forecastResponse.ok) {
                    throw new Error('Forecast data not available');
                }

                const forecastData = await forecastResponse.json();
                
                // Update UI
                updateWeatherUI(data, forecastData);
                
                // Update Map
                initMap(lat, lon);
                
            } catch (error) {
                showError(error.message);
            } finally {
                hideLoading();
            }
        }
        
        // Update Weather UI
        function updateWeatherUI(currentData, forecastData) {
            // Current Weather
            locationName.textContent = `${currentData.name}, ${currentData.sys.country}`;
            currentDateTime.textContent = formatDate(currentData.dt);
            currentTemp.textContent = Math.round(currentData.main.temp);
            weatherDescription.textContent = currentData.weather[0].description;
            maxTemp.textContent = Math.round(currentData.main.temp_max);
            minTemp.textContent = Math.round(currentData.main.temp_min);
            feelsLike.textContent = `${Math.round(currentData.main.feels_like)}°C`;
            humidity.textContent = `${currentData.main.humidity}%`;
            windSpeed.textContent = `${Math.round(currentData.wind.speed * 3.6)} km/h`;
            pressure.textContent = `${currentData.main.pressure} hPa`;
            visibility.textContent = `${(currentData.visibility / 1000).toFixed(1)} km`;
            uvIndex.textContent = '5'; // Mock data - real API needs premium
            
            // Weather Icons
            const weatherId = currentData.weather[0].id;
            const weatherClass = getWeatherClass(weatherId);
            const iconClass = getWeatherIcon(weatherId);
            const bigIconClass = getWeatherIcon(weatherId, true);
            
            weatherMainIcon.className = iconClass;
            weatherBigIcon.className = `weather-icon ${weatherClass}`;
            weatherBigIcon.innerHTML = `<i class="${bigIconClass}"></i>`;
            
            // Update Forecast
            updateForecast(forecastData);
            
            // Show Weather Display
            weatherDisplay.classList.add('active');
        }
        
        // Update Forecast
        function updateForecast(forecastData) {
            forecastDays.innerHTML = '';
            
            // Get one forecast per day (every 24 hours)
            for (let i = 0; i < 40; i += 8) {
                const forecast = forecastData.list[i];
                if (!forecast) break;
                
                const dayElement = document.createElement('div');
                dayElement.className = 'forecast-day';
                dayElement.innerHTML = `
                    <h4>${formatDay(forecast.dt)}</h4>
                    <div class="forecast-icon">
                        <i class="${getWeatherIcon(forecast.weather[0].id)}"></i>
                    </div>
                    <div class="forecast-temp">${Math.round(forecast.main.temp)}°C</div>
                    <p>${forecast.weather[0].description}</p>
                `;
                forecastDays.appendChild(dayElement);
            }
        }
        
        // Get Current Location
        function getCurrentLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        fetchWeatherByCoords(latitude, longitude);
                    },
                    (error) => {
                        showError('Unable to get your location. Please enable location services.');
                    }
                );
            } else {
                showError('Geolocation is not supported by your browser.');
            }
        }
        
        // Event Listeners
        searchBtn.addEventListener('click', () => {
            const city = cityInput.value.trim();
            if (city) {
                fetchWeather(city);
                cityInput.value = '';
            }
        });
        
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const city = cityInput.value.trim();
                if (city) {
                    fetchWeather(city);
                    cityInput.value = '';
                }
            }
        });
        
        currentLocationBtn.addEventListener('click', getCurrentLocation);
        
        locationButtons.forEach(button => {
            button.addEventListener('click', () => {
                const city = button.dataset.city;
                if (city) {
                    fetchWeather(city);
                }
            });
        });
        
        // Theme Toggle
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const icon = themeToggle.querySelector('i');
            if (document.body.classList.contains('dark-mode')) {
                icon.className = 'fas fa-sun';
            } else {
                icon.className = 'fas fa-moon';
            }
        });
        
        // Initialize with default city (Bhopal)
        window.addEventListener('DOMContentLoaded', () => {
            fetchWeather('Bhopal');
        });
        
        // Initialize Map
        window.addEventListener('load', () => {
            initMap();
        });