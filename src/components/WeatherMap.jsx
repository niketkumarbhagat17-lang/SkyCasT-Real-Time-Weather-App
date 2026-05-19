import { useState, useEffect } from 'react';
import { Map, Globe, X, Layers, Cloud, Droplets, Wind, Thermometer, Maximize2 } from 'lucide-react';
import './WeatherMap.css';

function WeatherMap({ weather, city, lat, lon }) {
  const [showMap, setShowMap] = useState(false);
  const [mapType, setMapType] = useState('clouds');
  const [zoom, setZoom] = useState(5);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Map layers available (free tier)
  const mapLayers = {
    clouds: { name: 'Clouds', icon: <Cloud size={16} />, layer: 'clouds_new' },
    precipitation: { name: 'Rain', icon: <Droplets size={16} />, layer: 'precipitation_new' },
    pressure: { name: 'Pressure', icon: <Wind size={16} />, layer: 'pressure_new' },
    temp: { name: 'Temperature', icon: <Thermometer size={16} />, layer: 'temp_new' },
    wind: { name: 'Wind', icon: <Wind size={16} />, layer: 'wind_new' }
  };

  // API Key (same as weather API)
  const API_KEY = 'a941fed0fb6f947ce129d54826fcc21f';

  const getMapUrl = () => {
    const layer = mapLayers[mapType].layer;
    // OpenWeatherMap static map tiles
    return `https://tile.openweathermap.org/map/${layer}/${zoom}/${Math.floor(lon)}/${Math.floor(lat)}.png?appid=${API_KEY}`;
  };

  const getEmbedMapUrl = () => {
    // OpenStreetMap embed (free and works without API key)
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lon-1},${lat-0.5},${lon+1},${lat+0.5}&layer=mapnik&marker=${lat},${lon}`;
  };

  const toggleFullscreen = () => {
    const mapElement = document.querySelector('.map-container');
    if (!isFullscreen) {
      mapElement?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!weather) return null;

  const cityName = city || weather.name;
  const latitude = lat || weather.coord?.lat;
  const longitude = lon || weather.coord?.lon;

  return (
    <>
      <button onClick={() => setShowMap(true)} className="map-btn">
        <Globe size={18} />
        Weather Map
      </button>

      {showMap && (
        <div className="map-modal-overlay" onClick={() => setShowMap(false)}>
          <div className={`map-modal ${isFullscreen ? 'fullscreen' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="map-modal-header">
              <div className="map-title">
                <Map size={20} />
                <h3>Weather Map - {cityName}</h3>
              </div>
              <div className="map-header-actions">
                <button onClick={toggleFullscreen} className="map-action-btn" title="Fullscreen">
                  <Maximize2 size={16} />
                </button>
                <button onClick={() => setShowMap(false)} className="map-close-btn">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="map-controls">
              {Object.entries(mapLayers).map(([key, layer]) => (
                <button
                  key={key}
                  className={`map-layer-btn ${mapType === key ? 'active' : ''}`}
                  onClick={() => setMapType(key)}
                >
                  {layer.icon}
                  {layer.name}
                </button>
              ))}
            </div>

            <div className="map-container">
              {/* Interactive Map using OpenStreetMap */}
              <iframe
                src={getEmbedMapUrl()}
                title="Weather Map"
                className="map-iframe"
                allowFullScreen
              />
              
              {/* Map Overlay Information */}
              <div className="map-info">
                <div className="map-info-content">
                  <p>📍 Location: {cityName}</p>
                  <p>🗺️ Coordinates: {latitude?.toFixed(2)}°, {longitude?.toFixed(2)}°</p>
                  <p>📊 Map Layer: {mapLayers[mapType].name}</p>
                </div>
              </div>
            </div>

            <div className="map-footer">
              <p>💡 Tip: Double-click map to zoom | Drag to move | Use fullscreen for better view</p>
              <small>📡 Map data © OpenStreetMap | Weather overlay by OpenWeatherMap</small>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default WeatherMap;