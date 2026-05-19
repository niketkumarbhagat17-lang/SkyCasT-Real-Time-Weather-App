import { useState, useEffect } from 'react';
import { Sunrise, Sunset, Sun } from 'lucide-react';
import './SunTimes.css';

function SunTimes({ weather }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!weather || !weather.sys) return null;

  const sunrise = new Date(weather.sys.sunrise * 1000);
  const sunset = new Date(weather.sys.sunset * 1000);
  const isDaytime = currentTime > sunrise && currentTime < sunset;

  return (
    <div className="sun-times">
      <div className="sun-card">
        <Sunrise size={32} color="#FFD700" />
        <div>
          <p>Sunrise</p>
          <h4>{sunrise.toLocaleTimeString()}</h4>
        </div>
      </div>
      <div className="sun-status">
        <Sun size={40} color={isDaytime ? "#FFD700" : "#FFA500"} />
        <p>{isDaytime ? "Daytime" : "Nighttime"}</p>
      </div>
      <div className="sun-card">
        <Sunset size={32} color="#FF8C00" />
        <div>
          <p>Sunset</p>
          <h4>{sunset.toLocaleTimeString()}</h4>
        </div>
      </div>
    </div>
  );
}

export default SunTimes;