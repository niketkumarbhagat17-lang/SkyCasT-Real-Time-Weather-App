import { motion } from 'framer-motion';
import { Sun, Cloud, CloudRain, CloudSnow, Wind } from 'lucide-react';
import './HourlyForecast.css';

function HourlyForecast({ forecast, unit }) {
  if (!forecast || !forecast.list) return null;

  const hourlyData = forecast.list.slice(0, 8);
  const tempUnit = unit === 'metric' ? '°C' : '°F';

  const getWeatherIcon = (condition) => {
    const icons = {
      Clear: <Sun size={24} />,
      Clouds: <Cloud size={24} />,
      Rain: <CloudRain size={24} />,
      Snow: <CloudSnow size={24} />
    };
    return icons[condition] || <Sun size={24} />;
  };

  return (
    <div className="hourly-forecast">
      <h3>Next 24 Hours</h3>
      <div className="hourly-list">
        {hourlyData.map((item, idx) => (
          <motion.div 
            key={idx} 
            className="hourly-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <p className="hourly-time">
              {new Date(item.dt * 1000).toLocaleTimeString('en-US', { hour: 'numeric' })}
            </p>
            <div className="hourly-icon">
              {getWeatherIcon(item.weather[0].main)}
            </div>
            <p className="hourly-temp">{Math.round(item.main.temp)}{tempUnit}</p>
            <p className="hourly-condition">{item.weather[0].description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default HourlyForecast;