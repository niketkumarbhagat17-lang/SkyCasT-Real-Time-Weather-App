import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader, Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer, History, X, Share2, Camera, Mic, MicOff, Palette, Globe, Newspaper } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import './App.css';

// Custom Components
import WeatherEffects from './components/WeatherEffects';
import HourlyForecast from './components/HourlyForecast';
import SunTimes from './components/SunTimes';
import WeatherTips from './components/WeatherTips';
import WeatherMap from './components/WeatherMap';
import WeatherNews from './components/WeatherNews';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('metric');
  const [recentCities, setRecentCities] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [theme, setTheme] = useState('default');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  // ⚠️ YOUR API KEY - Replace with your actual key
  const API_KEY = 'a941fed0fb6f947ce129d54826fcc21f';

  // Theme configurations
  const themes = {
    default: { start: '#667eea', end: '#764ba2', name: 'Default' },
    sunset: { start: '#f093fb', end: '#f5576c', name: 'Sunset' },
    ocean: { start: '#1e3c72', end: '#2a5298', name: 'Ocean' },
    forest: { start: '#134e5e', end: '#71b280', name: 'Forest' },
    midnight: { start: '#0f0c29', end: '#302b63', name: 'Midnight' },
    aurora: { start: '#11998e', end: '#38ef7d', name: 'Aurora' },
    cherry: { start: '#eb3349', end: '#f45c43', name: 'Cherry' },
    lavender: { start: '#a8edea', end: '#fed6e3', name: 'Lavender' }
  };

  // Load recent cities from localStorage on startup
  useEffect(() => {
    const saved = localStorage.getItem('recentCities');
    if (saved) {
      setRecentCities(JSON.parse(saved));
    }
    const savedTheme = localStorage.getItem('weather-theme');
    if (savedTheme && themes[savedTheme]) {
      setTheme(savedTheme);
    }
  }, []);

  // Save theme to localStorage
  useEffect(() => {
    localStorage.setItem('weather-theme', theme);
    document.body.className = `theme-${theme}`;
  }, [theme]);

  // Save recent cities to localStorage
  const saveRecentCity = (cityName) => {
    const updated = [cityName, ...recentCities.filter(c => c !== cityName)].slice(0, 5);
    setRecentCities(updated);
    localStorage.setItem('recentCities', JSON.stringify(updated));
  };

  const getWeatherIcon = (condition) => {
    const iconMap = {
      Clear: <Sun size={64} color="#FFD700" />,
      Clouds: <Cloud size={64} color="#9CA3AF" />,
      Rain: <CloudRain size={64} color="#60A5FA" />,
      Snow: <CloudSnow size={64} color="#E5E7EB" />,
      Drizzle: <CloudRain size={64} color="#60A5FA" />,
      Thunderstorm: <Cloud size={64} color="#FBBF24" />,
      Mist: <Cloud size={64} color="#9CA3AF" />,
      Smoke: <Cloud size={64} color="#9CA3AF" />,
      Haze: <Cloud size={64} color="#9CA3AF" />,
      default: <Sun size={64} color="#FFD700" />
    };
    return iconMap[condition] || iconMap.default;
  };

  const fetchWeather = async (searchCity) => {
    if (!searchCity) return;
    
    setLoading(true);
    setError('');
    
    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&appid=${API_KEY}&units=${unit}`
      );
      
      if (!weatherRes.ok) {
        if (weatherRes.status === 401) {
          throw new Error('API key is activating. Please wait 1-2 hours or check your email verification.');
        } else if (weatherRes.status === 404) {
          throw new Error('City not found. Please check the spelling.');
        } else {
          throw new Error('Unable to fetch weather. Please try again.');
        }
      }
      
      const weatherData = await weatherRes.json();
      setWeather(weatherData);
      saveRecentCity(weatherData.name);

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&appid=${API_KEY}&units=${unit}`
      );
      const forecastData = await forecastRes.json();
      setForecast(forecastData);
      setError('');
      
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
      setWeather(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    setError('');
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const weatherRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=${unit}`
          );
          
          if (!weatherRes.ok) throw new Error('Failed to fetch weather');
          
          const weatherData = await weatherRes.json();
          setWeather(weatherData);
          saveRecentCity(weatherData.name);

          const forecastRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=${unit}`
          );
          const forecastData = await forecastRes.json();
          setForecast(forecastData);
          setError('');
          
        } catch (err) {
          setError('Unable to get weather for your location');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Please allow location access to use this feature');
        setLoading(false);
      }
    );
  };

  // Voice Search Function
  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setVoiceError('Voice search not supported in this browser');
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    setIsListening(true);
    setVoiceError('');
    
    recognition.onresult = (event) => {
      const cityName = event.results[0][0].transcript;
      console.log('Voice recognized:', cityName);
      fetchWeather(cityName);
      setIsListening(false);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setVoiceError('Could not recognize. Please try again.');
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.start();
  };

  // Share Weather Function
  const shareWeather = () => {
    if (!weather) return;
    
    const tempUnitSymbol = unit === 'metric' ? '°C' : '°F';
    const text = `🌤️ Current weather in ${weather.name}, ${weather.sys.country}: ${Math.round(weather.main.temp)}${tempUnitSymbol}, ${weather.weather[0].description}. Humidity: ${weather.main.humidity}%. Check out WeatherWise!`;
    
    if (navigator.share) {
      navigator.share({
        title: 'SkyCast',
        text: text,
        url: window.location.href
      }).catch(() => console.log('Share cancelled'));
    } else {
      navigator.clipboard.writeText(text);
      alert('📋 Weather info copied to clipboard!');
    }
  };

  // Download Weather as Image
  const downloadWeatherImage = async () => {
    const element = document.querySelector('.current-weather');
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: null,
        logging: false
      });
      const link = document.createElement('a');
      const date = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      link.download = `weather-${weather.name}-${date}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Please try again.');
    }
  };

  // Check for Weather Alerts
  const checkWeatherAlerts = () => {
    if (!weather) return null;
    
    const temp = weather.main.temp;
    const condition = weather.weather[0].main;
    const windSpeed = weather.wind.speed;
    const humidity = weather.main.humidity;
    
    if (temp > 35) {
      return { type: 'heat', message: '🔥 Extreme heat warning! Stay hydrated and avoid direct sunlight.' };
    } else if (temp < -5) {
      return { type: 'cold', message: '❄️ Extreme cold warning! Dress warmly and limit time outdoors.' };
    } else if (temp < 0) {
      return { type: 'cold', message: '❄️ Freezing temperatures! Be careful on roads.' };
    } else if (condition === 'Thunderstorm') {
      return { type: 'storm', message: '⚡ Thunderstorm alert! Stay indoors and avoid electronic devices.' };
    } else if (condition === 'Rain' && weather.rain && weather.rain['1h'] > 5) {
      return { type: 'rain', message: '🌧️ Heavy rain expected! Carry umbrella and drive carefully.' };
    } else if (windSpeed > 15) {
      return { type: 'wind', message: '💨 Strong winds! Secure outdoor items and drive carefully.' };
    } else if (humidity > 80) {
      return { type: 'humidity', message: '💧 Very high humidity! Stay in cool, air-conditioned places.' };
    }
    return null;
  };

  useEffect(() => {
    if (weather && weather.name) {
      fetchWeather(weather.name);
    }
  }, [unit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeather(city);
      setCity('');
      setShowSuggestions(false);
    }
  };

  const handleThemeChange = (themeId) => {
    setTheme(themeId);
    setShowThemeMenu(false);
  };

  const tempUnit = unit === 'metric' ? '°C' : '°F';
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph';
  const weatherAlert = checkWeatherAlerts();

  const getBackgroundClass = () => {
    if (!weather) return `app theme-${theme}`;
    const condition = weather.weather[0].main;
    const bgMap = {
      Clear: `app theme-${theme}-clear`,
      Clouds: `app theme-${theme}-clouds`,
      Rain: `app theme-${theme}-rain`,
      Snow: `app theme-${theme}-snow`,
      Drizzle: `app theme-${theme}-rain`,
      Thunderstorm: `app theme-${theme}-rain`,
      Mist: `app theme-${theme}-clouds`,
      Haze: `app theme-${theme}-clouds`,
      default: `app theme-${theme}`
    };
    return bgMap[condition] || bgMap.default;
  };

  return (
    <div className={getBackgroundClass()}>
      {/* Weather Effects Animation */}
      {weather && <WeatherEffects condition={weather.weather[0].main} />}
      
      <div className="container">
        <motion.h1 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="title"
        >
          <Cloud size={32} />
          SkyCast
        </motion.h1>

        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="search-section"
        >
          <form onSubmit={handleSubmit} className="search-form">
            <div className="search-input-wrapper">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                className="search-input"
              />
              {city && (
                <button type="button" onClick={() => setCity('')} className="clear-btn">
                  <X size={16} />
                </button>
              )}
            </div>
            <button type="submit" className="search-btn">Search</button>
          </form>
          
          <button onClick={fetchWeatherByLocation} className="location-btn">
            <MapPin size={18} />
            Current Location
          </button>

          {/* Voice Search Button */}
          <button 
            onClick={startVoiceSearch} 
            className={`voice-btn ${isListening ? 'listening' : ''}`}
            title="Search by voice"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            Voice
          </button>

          {/* Weather Map Button */}
          {weather && (
            <WeatherMap weather={weather} city={weather.name} lat={weather.coord?.lat} lon={weather.coord?.lon} />
          )}

          {/* Theme Switcher - MODAL STYLE (Always works) */}
          <button 
            className="theme-toggle-btn"
            onClick={() => setShowThemeMenu(true)}
            data-tooltip="Change Theme"
          >
            <Palette size={18} />
            Theme
          </button>

          <div className="unit-toggle">
            <button 
              className={unit === 'metric' ? 'active' : ''} 
              onClick={() => setUnit('metric')}
            >
              °C
            </button>
            <button 
              className={unit === 'imperial' ? 'active' : ''} 
              onClick={() => setUnit('imperial')}
            >
              °F
            </button>
          </div>
        </motion.div>

        {/* Theme Modal - Full Screen Overlay */}
        {showThemeMenu && (
          <div 
            className="theme-modal-overlay"
            onClick={() => setShowThemeMenu(false)}
          >
            <div 
              className="theme-modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="theme-modal-header">
                <Palette size={20} />
                <h3>Choose Theme</h3>
                <button 
                  className="theme-modal-close"
                  onClick={() => setShowThemeMenu(false)}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="theme-modal-grid">
                {Object.entries(themes).map(([key, value]) => (
                  <button
                    key={key}
                    className={`theme-modal-option ${theme === key ? 'active' : ''}`}
                    onClick={() => handleThemeChange(key)}
                  >
                    <div 
                      className="theme-modal-preview" 
                      style={{ background: `linear-gradient(135deg, ${value.start}, ${value.end})` }} 
                    />
                    <span>{value.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Voice Status */}
        {isListening && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="listening-status"
          >
            🎤 Listening... Say a city name
          </motion.div>
        )}
        
        {voiceError && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="voice-error-banner"
          >
            ⚠️ {voiceError}
          </motion.div>
        )}

        {/* Recent Cities */}
        {recentCities.length > 0 && showSuggestions && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="recent-cities"
          >
            <div className="recent-header">
              <History size={16} />
              <span>Recent Cities</span>
            </div>
            {recentCities.map((recentCity) => (
              <button
                key={recentCity}
                onClick={() => {
                  fetchWeather(recentCity);
                  setShowSuggestions(false);
                }}
                className="recent-city-btn"
              >
                {recentCity}
              </button>
            ))}
          </motion.div>
        )}

        <AnimatePresence>
          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-container"
            >
              <Loader className="spinner" size={48} />
              <p>Fetching weather data...</p>
              <small>API key activating? Wait 1-2 hours after signup</small>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="error-container"
            >
              <p>⚠️ {error}</p>
              <button onClick={fetchWeatherByLocation} className="retry-btn">
                Try Again
              </button>
            </motion.div>
          )}

          {weather && !loading && !error && (
            <>
              {/* Weather Alert Banner */}
              {weatherAlert && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`weather-alert ${weatherAlert.type}-alert`}
                >
                  <h4>
                    {weatherAlert.type === 'heat' ? '🔥 Heat Warning' : 
                     weatherAlert.type === 'cold' ? '❄️ Freeze Warning' : 
                     weatherAlert.type === 'rain' ? '🌧️ Rain Alert' : 
                     weatherAlert.type === 'storm' ? '⚡ Storm Alert' : 
                     weatherAlert.type === 'wind' ? '💨 Wind Alert' : 
                     '💧 Humidity Alert'}
                  </h4>
                  <p>{weatherAlert.message}</p>
                </motion.div>
              )}

              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="current-weather"
              >
                <div className="weather-location">
                  <h2>{weather.name}, {weather.sys.country}</h2>
                  <p className="weather-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                
                <div className="weather-main">
                  <div className="weather-icon">
                    {getWeatherIcon(weather.weather[0].main)}
                  </div>
                  <div className="weather-temp">
                    <span className="temp-value">{Math.round(weather.main.temp)}</span>
                    <span className="temp-unit">{tempUnit}</span>
                  </div>
                  <div className="weather-condition">
                    {weather.weather[0].description}
                  </div>
                </div>

                <div className="weather-details">
                  <div className="detail-card">
                    <Thermometer size={24} />
                    <div>
                      <p>Feels like</p>
                      <h3>{Math.round(weather.main.feels_like)}{tempUnit}</h3>
                    </div>
                  </div>
                  <div className="detail-card">
                    <Droplets size={24} />
                    <div>
                      <p>Humidity</p>
                      <h3>{weather.main.humidity}%</h3>
                    </div>
                  </div>
                  <div className="detail-card">
                    <Wind size={24} />
                    <div>
                      <p>Wind Speed</p>
                      <h3>{weather.wind.speed} {speedUnit}</h3>
                    </div>
                  </div>
                </div>

                {/* Share & Download Buttons */}
                <div className="weather-actions">
                  <button onClick={shareWeather} className="share-btn">
                    <Share2 size={18} />
                    Share Weather
                  </button>
                  <button onClick={downloadWeatherImage} className="download-btn">
                    <Camera size={18} />
                    Save as Image
                  </button>
                </div>
              </motion.div>

              {/* Sunrise/Sunset Component */}
              <SunTimes weather={weather} />

              {/* Hourly Forecast Component */}
              <HourlyForecast forecast={forecast} unit={unit} />

              {/* Weather Tips Component */}
              <WeatherTips weather={weather} />

              {/* Weather News Component */}
              <WeatherNews weather={weather} />
            </>
          )}

          {!weather && !loading && !error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="welcome-container"
            >
              <Sun size={64} color="#FFD700" />
              <h2>Welcome to SkyCast</h2>
              <p>Search for a city, use voice search, or your current location to see weather information</p>
              <div className="example-cities">
                <button onClick={() => fetchWeather('London')}>London</button>
                <button onClick={() => fetchWeather('New York')}>New York</button>
                <button onClick={() => fetchWeather('Tokyo')}>Tokyo</button>
                <button onClick={() => fetchWeather('Paris')}>Paris</button>
                <button onClick={() => fetchWeather('Dubai')}>Dubai</button>
                <button onClick={() => fetchWeather('Sydney')}>Sydney</button>
                <button onClick={() => fetchWeather('Mumbai')}>Mumbai</button>
                <button onClick={() => fetchWeather('Singapore')}>Singapore</button>
              </div>
              
            </motion.div>
          )}
        </AnimatePresence>

        {forecast && forecast.list && weather && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="forecast"
          >
            <h3>5-Day Forecast</h3>
            <div className="forecast-list">
              {forecast.list.filter((_, idx) => idx % 8 === 0).slice(0, 5).map((item, idx) => (
                <motion.div 
                  key={idx} 
                  className="forecast-card"
                  whileHover={{ scale: 1.05 }}
                >
                  <p className="forecast-day">
                    {new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <div className="forecast-icon">
                    {getWeatherIcon(item.weather[0].main)}
                  </div>
                  <p className="forecast-temp">{Math.round(item.main.temp)}{tempUnit}</p>
                  <p className="forecast-condition">{item.weather[0].description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default App;