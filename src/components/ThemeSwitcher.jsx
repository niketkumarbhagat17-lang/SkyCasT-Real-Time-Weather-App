import { useState, useEffect } from 'react';
import { Palette, Sun, Moon, Cloud, Sunset, Check } from 'lucide-react';
import './ThemeSwitcher.css';

function ThemeSwitcher({ onThemeChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('default');

  // Theme configurations
  const themes = [
    { 
      id: 'default', 
      name: 'Default', 
      icon: <Palette size={16} />,
      colors: ['#667eea', '#764ba2'],
      gradient: 'linear-gradient(135deg, #667eea, #764ba2)'
    },
    { 
      id: 'sunset', 
      name: 'Sunset', 
      icon: <Sunset size={16} />,
      colors: ['#f093fb', '#f5576c'],
      gradient: 'linear-gradient(135deg, #f093fb, #f5576c)'
    },
    { 
      id: 'ocean', 
      name: 'Ocean', 
      icon: <Cloud size={16} />,
      colors: ['#1e3c72', '#2a5298'],
      gradient: 'linear-gradient(135deg, #1e3c72, #2a5298)'
    },
    { 
      id: 'forest', 
      name: 'Forest', 
      icon: <Sun size={16} />,
      colors: ['#134e5e', '#71b280'],
      gradient: 'linear-gradient(135deg, #134e5e, #71b280)'
    },
    { 
      id: 'midnight', 
      name: 'Midnight', 
      icon: <Moon size={16} />,
      colors: ['#0f0c29', '#302b63'],
      gradient: 'linear-gradient(135deg, #0f0c29, #302b63)'
    },
    { 
      id: 'aurora', 
      name: 'Aurora', 
      icon: <Palette size={16} />,
      colors: ['#11998e', '#38ef7d'],
      gradient: 'linear-gradient(135deg, #11998e, #38ef7d)'
    },
    { 
      id: 'cherry', 
      name: 'Cherry', 
      icon: <Sun size={16} />,
      colors: ['#eb3349', '#f45c43'],
      gradient: 'linear-gradient(135deg, #eb3349, #f45c43)'
    },
    { 
      id: 'lavender', 
      name: 'Lavender', 
      icon: <Palette size={16} />,
      colors: ['#a8edea', '#fed6e3'],
      gradient: 'linear-gradient(135deg, #a8edea, #fed6e3)'
    }
  ];

  // Load saved theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('weather-theme');
    if (savedTheme && themes.find(t => t.id === savedTheme)) {
      setCurrentTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  // Apply theme to document
  const applyTheme = (themeId) => {
    const theme = themes.find(t => t.id === themeId);
    if (!theme) return;

    // Remove existing theme classes
    document.body.classList.remove(...themes.map(t => `theme-${t.id}`));
    
    // Add new theme class
    document.body.classList.add(`theme-${themeId}`);
    
    // Set CSS variables for dynamic styling
    document.documentElement.style.setProperty('--theme-primary-start', theme.colors[0]);
    document.documentElement.style.setProperty('--theme-primary-end', theme.colors[1]);
    document.documentElement.style.setProperty('--theme-gradient', theme.gradient);
    
    // Save to localStorage
    localStorage.setItem('weather-theme', themeId);
    
    // Call parent callback if provided
    if (onThemeChange) {
      onThemeChange(themeId);
    }
  };

  const handleThemeChange = (themeId) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest('.theme-switcher')) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const currentThemeObj = themes.find(t => t.id === currentTheme);

  return (
    <div className="theme-switcher">
      <button 
        className="theme-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Change Theme"
      >
        <Palette size={18} />
        <span>{currentThemeObj?.name || 'Theme'}</span>
        <span className="theme-indicator" style={{ background: currentThemeObj?.gradient }} />
      </button>

      {isOpen && (
        <div className="theme-dropdown">
          <div className="theme-dropdown-header">
            <Palette size={16} />
            <h4>Choose Theme</h4>
          </div>
          <div className="theme-grid">
            {themes.map((theme) => (
              <button
                key={theme.id}
                className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
                onClick={() => handleThemeChange(theme.id)}
              >
                <div 
                  className="theme-preview" 
                  style={{ background: theme.gradient }}
                />
                <div className="theme-info">
                  {theme.icon}
                  <span>{theme.name}</span>
                </div>
                {currentTheme === theme.id && <Check size={14} className="theme-check" />}
              </button>
            ))}
          </div>
          <div className="theme-dropdown-footer">
            <small>🎨 Customize your experience</small>
          </div>
        </div>
      )}
    </div>
  );
}

export default ThemeSwitcher;