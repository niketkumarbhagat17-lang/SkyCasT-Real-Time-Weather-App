import { Lightbulb, Umbrella, Sun, Snowflake, Wind } from 'lucide-react';
import './WeatherTips.css';

function WeatherTips({ weather }) {
  if (!weather) return null;

  const temp = weather.main.temp;
  const condition = weather.weather[0].main;
  const humidity = weather.main.humidity;
  const windSpeed = weather.wind.speed;

  const getTips = () => {
    const tips = [];

    if (temp > 30) {
      tips.push({ icon: <Sun size={20} />, text: "Stay hydrated and avoid direct sunlight" });
    } else if (temp < 10) {
      tips.push({ icon: <Snowflake size={20} />, text: "Wear warm clothes and a jacket" });
    }

    if (condition === 'Rain') {
      tips.push({ icon: <Umbrella size={20} />, text: "Don't forget your umbrella!" });
    }

    if (humidity > 70) {
      tips.push({ icon: <Wind size={20} />, text: "High humidity - stay in cool places" });
    }

    if (windSpeed > 10) {
      tips.push({ icon: <Wind size={20} />, text: "Strong winds - secure outdoor items" });
    }

    if (tips.length === 0) {
      tips.push({ icon: <Lightbulb size={20} />, text: "Perfect weather to go outside!" });
    }

    return tips;
  };

  const tips = getTips();

  return (
    <div className="weather-tips">
      <h3>💡 Weather Tips</h3>
      <div className="tips-list">
        {tips.map((tip, idx) => (
          <div key={idx} className="tip-card">
            {tip.icon}
            <span>{tip.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WeatherTips;