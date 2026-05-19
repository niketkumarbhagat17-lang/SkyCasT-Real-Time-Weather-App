import { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, RefreshCw, TrendingUp, Cloud, Sun, CloudRain, AlertCircle } from 'lucide-react';
import './WeatherNews.css';

function WeatherNews({ weather }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('general');

  // Weather-related news topics based on current weather
  const getWeatherBasedTopics = () => {
    if (!weather) return ['weather', 'climate'];
    
    const temp = weather.main.temp;
    const condition = weather.weather[0].main;
    
    if (temp > 30) return ['heatwave', 'summer', 'climate'];
    if (temp < 0) return ['coldwave', 'winter', 'snow'];
    if (condition === 'Rain') return ['flood', 'rain', 'weather'];
    if (condition === 'Thunderstorm') return ['storm', 'lightning', 'weather'];
    return ['weather', 'climate', 'forecast'];
  };

  // Mock news data (in production, use a real news API)
  const mockNewsData = {
    general: [
      { 
        title: "Global temperatures continue to rise, breaking records", 
        source: "Climate Central",
        time: "2 hours ago",
        url: "#",
        icon: <TrendingUp size={16} />
      },
      { 
        title: "New weather satellite launched to improve forecasts", 
        source: "Space News",
        time: "5 hours ago",
        url: "#",
        icon: <Cloud size={16} />
      },
      { 
        title: "Study reveals impact of climate change on extreme weather", 
        source: "Science Daily",
        time: "1 day ago",
        url: "#",
        icon: <AlertCircle size={16} />
      },
      { 
        title: "Tips for staying safe during extreme weather events", 
        source: "Weather Safety",
        time: "2 days ago",
        url: "#",
        icon: <Sun size={16} />
      }
    ],
    heatwave: [
      { 
        title: "Heatwave alert: Record temperatures expected this week", 
        source: "Weather Watch",
        time: "1 hour ago",
        url: "#",
        icon: <Sun size={16} />
      },
      { 
        title: "How to stay cool during extreme heat", 
        source: "Health News",
        time: "3 hours ago",
        url: "#",
        icon: <AlertCircle size={16} />
      }
    ],
    storm: [
      { 
        title: "Thunderstorm warnings issued for multiple regions", 
        source: "Storm Tracker",
        time: "30 mins ago",
        url: "#",
        icon: <CloudRain size={16} />
      },
      { 
        title: "Lightning safety: What you need to know", 
        source: "Safety First",
        time: "4 hours ago",
        url: "#",
        icon: <AlertCircle size={16} />
      }
    ]
  };

  const fetchNews = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const topics = getWeatherBasedTopics();
      const newsData = mockNewsData[category] || mockNewsData.general;
      setNews(newsData);
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    fetchNews();
  }, [category, weather]);

  const categories = [
    { id: 'general', name: 'General', icon: <Newspaper size={16} /> },
    { id: 'heatwave', name: 'Heat', icon: <Sun size={16} /> },
    { id: 'storm', name: 'Storms', icon: <CloudRain size={16} /> },
  ];

  return (
    <div className="weather-news">
      <div className="news-header">
        <div className="news-title">
          <Newspaper size={22} />
          <h3>Weather News</h3>
        </div>
        <button onClick={fetchNews} className="refresh-news" disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spinning' : ''} />
        </button>
      </div>

      <div className="news-categories">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`news-category ${category === cat.id ? 'active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.icon}
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="news-loading">
          <div className="skeleton-text"></div>
          <div className="skeleton-text"></div>
          <div className="skeleton-text"></div>
        </div>
      ) : (
        <div className="news-list">
          {news.map((item, idx) => (
            <a 
              key={idx} 
              href={item.url} 
              className="news-item"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="news-icon">
                {item.icon}
              </div>
              <div className="news-content">
                <h4>{item.title}</h4>
                <div className="news-meta">
                  <span className="news-source">{item.source}</span>
                  <span className="news-time">{item.time}</span>
                </div>
              </div>
              <ExternalLink size={14} className="news-link-icon" />
            </a>
          ))}
        </div>
      )}

      <div className="news-footer">
        <p>📡 Powered by Weather Data | Updates every hour</p>
      </div>
    </div>
  );
}

export default WeatherNews;